---
title: メモリ管理
description: ヒープ、一時領域、アロケーターによるメモリ管理
order: 23
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/memory.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

C3 では C と同様にメモリを手動で管理します。オブジェクトはスタック上の値として渡すか、別途メモリを割り当てて格納できます。

```text
fn void test()
{
    int a = 12;     // This variable is allocated on the stack.
    int b = a;      // This copies the value from a to the stack variable b.
    int[2] c = { 1, 2 };
    int[2] d = c;   // In C3 arrays are values and are copied by value.
    io::printn(d);  // Prints "{ 1, 2 }"
    c[0] = 10;
    io::printn(c);  // Prints "{ 10, 2 }"
    io::printn(d);  // Prints "{ 1, 2 }"
}
```

<a id="source-allocating-on-the-heap"></a>

### ヒープでの割り当て

スタックに割り当てるには、長さやサイズが事前に分かっている必要があります。たとえば `n` 個の要素を持つ配列を作って、スライスとして返したいとします。

最初は次のように書きたくなるかもしれません。

```text
const MAX_NUMBER = 100;
<* @require n >= 0 && n <= MAX_NUMBER *>
fn int[] create_array(int n)
{
    int[MAX_NUMBER] arr;
    for (int i = 0; i < n; i++)
    {
        arr[i] = i;
    }
    return arr[:n];  // Error: returns a pointer to a stack allocated variable
}
```

`MAX_NUMBER` を指定しなければならないことに加えて、この配列へのポインターを返せないという問題があります。スライスとしても返せません。`create_array` の呼び出しから戻ると、`arr` を格納していたメモリは解放されるためです。

通常は、次のようにヒープからメモリを割り当てます。

```text
<* @require n >= 0 *>
fn int[] create_array(int n)
{
    int* arr = malloc(n * int::size);
    for (int i = 0; i < n; i++)
    {
        arr[i] = i;
    }
    return arr[:n]; // Turn the pointer into a slice with length "n"
}
```

この例では `n` 個の `int` を格納するためのメモリを割り当て、結果を返します。

使い終わったら、そのメモリを解放する必要があります。

```text
fn void test()
{
    int[] array = create_array(3);
    do_things(array);
    free(array);                   // Release memory back to the OS
}
```

> **注記**
>
> 標準ライブラリにはヒープに配列を割り当てるための便利な関数があります。`malloc` を直接使う代わりに、ゼロ初期化する `mem::new_array(int, n)`、または初期化しない `mem::alloc_array(int, n)` を使えます。

<a id="source-temporary-allocations"></a>

### 一時的な割り当て

ヒープに割り当てたメモリを毎回解放するのが面倒な場合があります。たとえば次のような処理を考えます。

```text
fn void test_leak()
{
    do_things(create_array(3)); // What about releasing the memory?
}
```

この例では、`do_things` がデータを解放しなければメモリリークが起きます。毎回、作成直後の一時的な処理に使ってから解放するだけなので、より簡単な方法があると便利です。

C3 では一時アロケーターを使えます。割り当て方はヒープアロケーターと同様で、呼び出しツリーのより深い位置から行った一時割り当てを、`@pool` マクロでまとめて解放します。

```text
fn void some_function()
{
    @pool()
    {
        do_calculations();
    };
    // All temporary allocations inside of do_calculations
    // and deeper down are freed when exiting the `@pool` scope.
}
```

割り当てには `tmalloc` を使います。`malloc` と同様に動作し、一時アロケーターからメモリを確保します。

```text
<* @require n >= 0 *>
fn int[] create_temp_array(int n)
{
    int* arr = tmalloc(n * int::size);
    for (int i = 0; i < n; i++)
    {
        arr[i] = i;
    }
    return arr[:n];
}

fn void test_temp()
{
    do_things(create_temp_array(3)); // Creates a temporary array
}

fn void a_function()
{
    @pool()
    {
        test_temp();
        void* date = tmalloc(1000);
    };
    // All temporary memory is released when exiting `@pool()`
}
```

1 行の関数本体を記述する構文 `=>` を使うと、さらに短く書けます。

```text
fn void a_function() => @pool()
{
    test_temp();
    void* date = tmalloc(1000);
}
```

`@pool` は入れ子にもできます。

```text
fn void nested()
{
    @pool()
    {
        int* a = tmalloc(int::size);
        *a = 123;
        // Only 'a' is valid
        @pool()
        {
            int* b = tmalloc(int::size);
            *b = *a;
            // Both 'b' and 'a' are valid
        };
        // 'b' is released, only 'a' is valid
        io::printn(*a);
    };
    // 'a' is released
}
```

> **一時アロケーターの注意点**
>
> `@pool` で一時割り当てのメモリを解放するため、一時割り当てで得たデータを他のスレッドに渡したり、`@pool` のスコープより長く存続する変数に格納したりしてはいけません。
>
> コンパイラーは、解放後の一時データの使用を検出しようとします。検出できるかどうかは、セーフティチェックや AddressSanitizer を有効にしたビルドかどうかに左右されます。対応状況は OS やアーキテクチャによっても異なります。
>
> 一時割り当てのメモリは、対応する `@pool` のスコープの外で使わないでください。

<a id="source-functions-that-allocate"></a>

### メモリを割り当てる関数

メモリを割り当てる標準ライブラリの関数には、一般にアロケーターを渡す必要があります。標準のヒープアロケーター `mem`、一時アロケーター `tmem`、または使用中の別の `Allocator` を選べます。

```text
List{int} list;
list.init(mem);   // "list" will use the heap allocator
list.push(1);
list.push(42);
io::printn(list); // Prints "{ 1, 42 }"
list.free();      // Free the memory in the list
```

`mem` を使う場合は、通常、何らかの方法でメモリを解放する必要があります。上の `List` の例のように、解放処理が型に備わっている場合もあります。次のように、自分で処理が必要な場合もあります。

```text
String s = string::format(mem, "Hello %s", "World");
// The string "s" is allocated on the heap
io::printn(s);
// Prints "Hello World"
free(s);
// Frees the string
```

一時アロケーターを使う場合は、`@pool` で囲むだけです。

```text
@pool()
{
   List{int} list;
   list.init(tmem);   // "list" will use the temp allocator
   list.push(1);
   list.push(42);
   io::printn(list);

   String s = string::format(tmem, "Hello %s", "World");
   io::printn(s);
}; // s and list are freed here, because they used temp memory
```

一時アロケーターを使う書き方は便利なので、関数にはよく `t` や `temp_` を名前の先頭に付けた、一時アロケーター版が用意されています。

```text
@pool()
{
   List{int} list;
   list.tinit();                                          // Use the temp allocator
   list.push(1);
   list.push(42);

   String s = string::tformat("Hello %s", "World"); // Use the temp allocator
};
```

<a id="source-implicit-initialization"></a>

### 暗黙の初期化

`List`、`HashMap`、`DString` などの型は、初期化を指定しなければ既定で一時アロケーターを使います。

```text
@pool()
{
   List{int} list;
   list.push(1);   // Implicitly initialize with the temp allocator
   list.push(42);

   DString str;                      // DString is a dynamic string
   str.appendf("Hello %s", "World");
   // The "appendf" implicitly initializes "str" with the temp allocator
   str.insert_at(5, ",");
   str.append("!");
   io::printn(str);                  // Prints Hello, World!
}; // list and str are freed here
```

ローカル変数ではこの動作が便利ですが、グローバル変数ではコンテナーに既定でヒープアロケーターを使わせたいことがあります。大半のコンテナーには `ONHEAP` 定数があり、ヒープアロケーターを使うようにグローバル変数を静的に初期化できます。

```text
List {int} l = list::ONHEAP {int};
fn void main()
{
    l.push(1); // Implicitly allocates on the heap, not the temp allocator.
}
```

<a id="source-beyond-allocating-raw-memory"></a>

### 生のメモリの割り当て以外の機能

C では通常の `malloc` で未初期化のメモリを、`calloc` でゼロ初期化したメモリを割り当てます。C3 の標準ライブラリはこれらに加えて、次の補助機能を提供します。

<a id="source-new-and-alloc-macros"></a>

#### `new` と `alloc` マクロ

`new` と `alloc` マクロは型を受け取り、その型の値にちょうど必要なメモリを割り当てます。`Foo* f = malloc(Foo::size)` と書くより便利で分かりやすい場合が多くあります。

```text
Foo* f = mem::new(Foo);    // Returns a zero initialized pointer for a type
int* p = mem::alloc(int);  // Same as 'new' but memory is uninitialized
Foo* t = mem::tnew(Foo);   // Same as 'new' but using the temp allocator
```

`new` と `tnew` には初期化子も渡せます。1 回の呼び出しで割り当てと初期化を行えます。
```text
Foo* f = mem::new(Foo, { 1, 2 });
// Equivalent to:
Foo* f = mem::alloc(Foo);
*f = { 1, 2 };
```

`new_with_padding` や `new_aligned` など、用途に特化した関数もあります。`new_with_padding` は割り当ての末尾に追加のメモリが必要な場合に使い、`new_aligned` は通常より大きいアラインメントを要求する型に使います。後者の典型例は、アラインメントが 16 より大きいベクトルです。

<a id="source-new_array-and-alloc_array-for-creating-arrays"></a>

#### `new_array` と `alloc_array` で配列を作る

```text
// Returns a pointer to a Foo[3] array, zero initialized
Foo[] arr = mem::new_array(Foo, 3);
// Same but memory is uninitialized
Foo[] a2 = mem::alloc_array(Foo, 3);
// Same as new_array, but using the temp allocator
Foo[] tarr = mem::temp_array(Foo, 3);
```

<a id="source-clone"></a>

#### `@clone`

`@clone` は、値をコピーし、そのコピーへのポインターを作ります。

```text
// Creates an int pointer, initialized to 33
int* x = @clone(33);
// Same as @clone but using the temp allocator
int* y = @tclone(33);
int[] z = { 1, 2 };
// This clones the elements of a slice or array, in this case "z"
int[] a = @clone_slice(z);
// Same as @clone_slice, but using the temp allocator
int[] t = @tclone_slice(z);
```
