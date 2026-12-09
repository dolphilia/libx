---
title: 配列
description: C3 の配列、スライスと反復処理
order: 17
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/arrays.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

配列はプログラミングの基本的なデータ構造です。C3 には組み込みの配列、[スライス](#source-slice)、[ベクトル](/docs/c3-lang/v0-8-6/ja/06-language-common/vectors/)があります。標準ライブラリにはさらに、可変長の配列やその他のコレクションがあります。

<a id="source-fixed-size-1d-arrays"></a>

## 固定長の一次元配列

固定長配列は `int[4]` のように `<型>[<サイズ>]` と宣言します。固定長配列は値として扱われ、引数として渡すとコピーされます。C と異なり、要素数は型の一部です。固定長配列のアドレスを取ると、`int[4]*` のような固定長配列へのポインターになります。

C の配列と異なり、固定長配列はポインターに自動変換されません。`int[4]*` は `int*` に暗黙に変換できます。

```text
// C
int foo(int *a) { ... }

int x[3] = { 1, 2, 3 };
foo(x);

// C3
fn int foo(int* a) { ... }

int[3] x = { 1, 2, 3 };
foo(&x);
```

サイズを指定せずに固定長配列を初期化するには、配列の `[*]` 構文を使います。
```text
int[3] a = { 1, 2, 3 };
int[*] b = { 4, 5, 6 }; // Type inferred to be int[3]
```

配列の長さは `.len` プロパティで取得できます。

```text
int len1 = int[4].len; // 4
int[3] a = { 1, 2, 3 };
int len2 = a.len; // 3
int[*] b = { 1, 2 };
int len3 = b.len; // 2
```

<a id="source-indexing-into-pointers-of-arrays"></a>

### 配列へのポインターを添字で参照する

C から C3 に移行するときに混乱しやすい点として、たとえば `int[3]*` 型のポインターに添字を使うと、`int` ではなく `int[3]` が得られます。ポインターが指す配列の整数を取得するには、間接参照を行います。

```text
int[3] a = { 1, 2, 3 };
int[3]* b = &a;
int x = (*b)[1]; // Correctly returns 2
// Broken: int x = b[1]
```

`(*b)[1]` は、添字で暗黙に間接参照する `b.[1]` と短く書けます。ここで `.` が間接参照するのは、変数がポインターの場合だけです。上の例では次のようになります。
```text
a[1];    // Returns 2
a.[1];   // Returns 2
b[1];    // BROKEN! Out of bounds access
(*b)[1]; // Returns 2
b.[1];   // Returns 2
```

この機能は主にジェネリックモジュールやマクロで役立ちます。

<a id="source-slice"></a>

## スライス

スライスは `int[]` のように `<型>[]` と書きます。固定長配列または可変長配列の一部を参照するビューです。内部では、ポインターとサイズを持つ構造体で表されます。固定長配列も可変長配列もスライスに変換でき、スライスはポインターに暗黙に変換できます。

```text
fn void test()
{
    int[4] arr = { 1, 2, 3, 4 };
    int[4]* ptr = &arr;

    // Assignments to slices
    int[] slice1 = &arr;                // Implicit conversion
    int[] slice2 = ptr;                 // Implicit conversion

    // Assignments from slices
    int[] slice3 = slice1;              // Assign slices from other slices
    int* int_ptr = slice1;              // Assign from slice
    int[4]* arr_ptr = (int[4]*)slice1;  // Cast from slice
}
```

<a id="source-slicing-arrays"></a>

### 配列からスライスを作る

範囲を指定する構文を使うと、ポインター、配列、別のスライスからスライスを作成できます。

`arr[<開始添字> .. <終了添字>]` と書くと、終了添字の要素も*含みます*。
```text
fn void test()
{
    int[5] a = { 1, 20, 50, 100, 200 };

    int[] b = a[0 .. 4]; // The whole array as a slice.
    int[] c = a[2 .. 3]; // { 50, 100 }
}
```

`arr[<開始添字> : <スライスの長さ>]` と書くこともできます。
```text
fn void test()
{
    int[5] a = { 1, 20, 50, 100, 200 };

    int[] b2 = a[0 : 5]; // { 1, 20, 50, 100, 200 } start-index 0, slice-length 5
    int[] c2 = a[2 : 2]; // { 50, 100 } start-index 2, slice-length 2
}
```

範囲の最初や最後の添字は省略できます。

- `arr[..<終了添字>]` のように開始添字を省略すると、0 が使われます。
- `arr[<開始添字>..]` のように終了添字を省略すると、`arr.len-1` が使われます。ポインターには使えません。

長さを指定する書き方でも、`arr[:<スライスの長さ>]` のように開始添字を省略できます。

次の例はいずれも等しく、配列全体のスライスを作ります。

```text
fn void test()
{
    int[5] a = { 1, 20, 50, 100, 200 };

    int[] b = a[0 .. 4];
    int[] c = a[..4];
    int[] d = a[0..];
    int[] e = a[..];

    int[] f = a[0 : 5];
    int[] g = a[:5];
}
```

`^i` を使うと、末尾から数えてスライスできます。添字は `len-i` になります。

- `^1` は `len-1` を表します。
- `^2` は `len-2` を表します。
- `^3` は `len-3` を表します。

ポインターでは長さが分からないので、この指定も使えません。

```text
fn void test()
{
    int[5] a = { 1, 20, 50, 100, 200 };

    int[] b1 = a[1 .. ^1];  // { 20, 50, 100, 200 } a[1 .. (a.len-1)]
    int[] b2 = a[1 .. ^2];  // { 20, 50, 100 }      a[1 .. (a.len-2)]
    int[] b3 = a[1 .. ^3];  // { 20, 50 }           a[1 .. (a.len-3)]

    int[] c1 = a[^1..];     // { 200 }              a[(a.len-1)..]
    int[] c2 = a[^2..];     // { 100, 200 }         a[(a.len-2)..]
    int[] c3 = a[^3..];     // { 50, 100, 200 }     a[(a.len-3)..]

    int[] d = a[^3 : 2];    // { 50, 100 }          a[(a.len-3) : 2]

    // Slicing a whole array, the inclusive index of : gives the difference
    int[] e = a[0 .. ^1];   // a[0 .. a.len-1]
    int[] f = a[0 : ^0];    // a[0 : a.len]

}
```

スライスへの代入もできます。
```text
int[3] a = { 1, 20, 50 };
a[1..2] = 0; // a = { 1, 0, 0 }
```

スライスからスライスへコピーすることもできます。
```text
int[3] a = { 1, 20, 50 };
int[3] b = { 2, 4, 5 };
a[1..2] = b[0..1]; // a = { 1, 2, 4 }
```

<a id="source-conversion-list"></a>

### 変換の一覧

| | `int[4]` | `int[]` | `int[4]*` | `int*` |
|:-:|:-:|:-:|:-:|:-:|
| `int[4]` | コピー | - | - | - |
| `int[]` | - | 代入 | 代入 | - |
| `int[4]*` | - | キャスト | 代入 | キャスト |
| `int*` | - | 代入 | 代入 | 代入 |

表のキャストはいずれも本質的に安全性が保証されず、キャストする型が実際に互換の場合にだけ正しく動作します。

次に例を示します。

```text
int[4] a;
int[4]* b = &a;
int* c = b;

// Safe cast:
int[4]* d = (int[4]*)c;
int e = 12;
int* f = &e;

// Incorrect, but not checked
int[4]* g = (int[4]*)f;

// Also incorrect but not checked.
int[] h = f[0..2];
```

<a id="source-internals"></a>

#### 内部表現

内部では、スライスのレイアウトが `struct { <型>* ptr; sz len; }` になることが保証されています。

組み込みの構造体 `std::core::runtime::SliceRaw` は、配列へのポインターと長さを組み合わせた内部表現と同じデータ配置を持ちます。次のように定義されています。

```text
struct SliceRaw
{
    void* ptr;
    sz len;
}
```

<a id="source-dynamically-allocated-slices"></a>

### 動的に割り当てたスライス

標準ライブラリには、複数の要素をまとめて割り当ててスライスにするための補助機能があります。

```text
// uses calloc under the hood (memory is zeroed out)
int[] arr1 = mem::new_array(int, 10);
defer mem::free(arr1);

// uses malloc under the hood (memory is undefined)
int[] arr2 = mem::alloc_array(int, 10);
defer mem::free(arr2);
```

<a id="source-iteration-over-arrays"></a>

## 配列の反復処理

<a id="source-foreach-element-by-copy"></a>

### `foreach` で要素のコピーを取得する

`foreach (Type x : array)` を使って、スライス、配列、ベクトルを反復処理できます。コンパイル時の型推論を利用すれば、たとえば `foreach (x : array)` と短く書けます。

```text
fn void test()
{
    int[4] arr = { 1, 2, 3, 5 };
    foreach (item : arr)
    {
        io::printfn("item: %s", item);
    }

    // Or equivalently, writing the type:
    foreach (int x : arr)
    {
        /* ... */
    }
}
```

<a id="source-foreach-element-by-reference"></a>

### `foreach` で要素への参照を取得する

`&` を使うと、要素のコピーの代わりに参照を取得できます。`foreach` に変数を 2 つ指定すると、最初の変数を添字、2 つ目の変数を値として扱います。

```text
fn void test()
{
    int[4] arr = { };
    foreach (idx, &item : arr)
    {
        *item = 7 + (int)idx; // Mutates the array element
        // index is sz when not specified, requiring an explicit
        // cast on platforms where sz is larger than int.
    }

    // Or equivalently, writing the types
    foreach (int idx, int* &item : arr)
    {
        *item = 7 + idx; // Mutates the array element
    }
}
```

<a id="source-foreach_r-reverse-iterating"></a>

### `foreach_r` による逆順の反復処理

`foreach_r` を使うと、配列やスライスを逆順に反復処理できます。

```text
fn void test()
{
    float[4] arr = { 1.0, 2.0 };
    foreach_r (idx, item : arr)
    {
        // Prints 2.0, 1.0
         io::printfn("item: %s", item);
    }

    // Or equivalently, writing the types
     foreach_r (int idx, float item : arr)
    {
        // Prints 2.0, 1.0
         io::printfn("item: %s", item);
    }
}
```

<a id="source-iteration-over-array-like-types"></a>

## 配列に似た型の反復処理

`.len` と `[]` のメソッドを実装し、`@operator` 属性を付けると、任意のユーザー定義型で `foreach` を使えるようになります。

```text
struct DynamicArray
{
    sz count;
    sz capacity;
    int* elements;
}

macro int DynamicArray.get(DynamicArray* arr, sz element) @operator([])
{
    return arr.elements[element];
}

macro sz DynamicArray.count(DynamicArray* arr) @operator(len)
{
    return arr.count;
}

fn void DynamicArray.push(DynamicArray* arr, int value)
{
    arr.ensure_capacity(arr.count + 1);  // Function not shown in example.
    arr.elements[arr.count++] = value;
}

fn void test()
{
    DynamicArray v;
    v.push(3);
    v.push(7);

    // Will print 3 and 7
    foreach (int i : v)
    {
        io::printfn("%d", i);
    }
}
```

詳しくは[演算子のオーバーロード](/docs/c3-lang/v0-8-6/ja/07-generic-programming/operator-overloading/)を参照してください。

<a id="source-dynamic-arrays-and-lists"></a>

## 動的配列とリスト

標準ライブラリの `std::collections` モジュールには、動的配列やその他のコレクションがあります。

```text
alias ListStr = List {String};

fn void test()
{
    ListStr list_str;

    // Initialize the list on the heap.
    list_str.init(mem);

    list_str.push("Hello");  // Add the string "Hello"
    list_str.push("World");

    foreach (str : list_str)
    {
        io::printn(str);   // Prints "Hello", then "World"
    }
    String str = list_str[1]; // str == "World"
    list_str.free();        // Free all memory associated with list.
}
```

<a id="source-fixed-size-multi-dimensional-arrays"></a>

## 固定長の多次元配列

固定長の二次元配列は、`int[4][2] arr` のように `<型>[<内側のサイズ>][<外側のサイズ>] arr` と宣言します。C と比較すると、次のようになります。
```c
// C
// Uses: name[<outer-size>][<inner-size>]
int array_in_c[4][2] = {
    {1, 2},
    {3, 4},
    {5, 6},
    {7, 8},
};

// C3
// Uses: <type>[<inner-size>][<outer-size>]
// C3 declares the dimensions, inner-most to outer-most
int[4][2] array = {
    {1, 2, 3, 4},
    {5, 6, 7, 8},
};

// To match C we must invert the order of the dimensions
int[2][4] array = {
    {1, 2},
    {3, 4},
    {5, 6},
    {7, 8},
};

// C3 also supports Irregular arrays, for example:
int[][4] array = {
    { 1 },
    { 2, 3 },
    { 4, 5, 6 },
    { 7, 8, 9, 10 },
};
```

> **注記**
>
> 固定長多次元配列にアクセスするときの添字の順序は、宣言時の添字に対応するサイズの順序と逆になります。

```text
// Uses: <type>[<inner-size>][<outer-size>]
int[2][4] array = {
    {1, 2},
    {3, 4},
    {5, 6},
    {7, 8},
};

// Access fixed array using: array[<outer-index>][<inner-index>]
int value = array[3][1]; // 8
```
