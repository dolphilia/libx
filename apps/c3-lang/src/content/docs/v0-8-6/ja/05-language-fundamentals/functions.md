---
title: 関数
description: 関数
order: 11
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/functions.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>この節の説明で <code>result</code> と表記しているのは関数の戻り値です。C3 0.8.6 の <code>@ensure</code> では、例のとおり <code>return</code> と書きます。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/contracts.md#post-conditions\">固定版の契約</a></p>","context":{"anchor":"source-contracts","label":"契約"}}]
---

C3 には通常の関数とメソッドがあります。メソッドは型名を名前空間とする関数で、ドット構文で呼び出せます。

<a id="source-regular-functions"></a>

## 通常の関数

通常の関数は C と同じです。C3 ではキーワード `fn` に続けて、C と同じ形式の `<戻り値の型> <名前>(<仮引数リスト>)` で宣言します。

```text
fn void test(int times)
{
    for (int i = 0; i < times; i++)
    {
        io::printfn("Hello %d", i);
    }
}
```

<a id="source-function-arguments"></a>

### 関数の引数

C3 ではデフォルト引数と名前付き引数を使えます。名前を指定しない引数は、すべての名前付き引数より前に置く必要があります。

```text
fn int test_with_default(int foo = 1)
{
    return foo;
}

fn void test()
{
    test_with_default();
    test_with_default(100);
}
```

名前付き引数の例です。

```text
fn void test_named(int times, double data)
{
    for (int i = 0; i < times; i++)
    {
        io::printf("Hello %d\n", i + data);
    }
}

fn void test()
{
    // Named only
    test_named(times: 1, data: 3.0);

    // Unnamed only
    test_named(3, 4.0);

    // Mixing named and unnamed
    test_named(15, data: 3.141592);
}
```

名前付き引数とデフォルト引数を組み合わせた例です。

```text
fn void test_named_default(int times = 1, double data = 3.0, bool dummy = false)
{
    for (int i = 0; i < times; i++)
    {
        io::printfn("Hello %f", i + data);
    }
}

fn void test()
{
    // Named only
    test_named_default(times: 10, data: 3.5);

    // Unnamed and named
    test_named_default(3, dummy: false);

    // Overwriting an unnamed argument with a named argument is an error:
    // test_named_default(2, times: 3); ERROR!

    // Unnamed may not follow named arguments.
    // test_named_default(times: 3, 4.0); ERROR!
}
```

<a id="source-vaargs"></a>

#### 可変長引数

可変長引数には 4 種類あります。

1. 単一の型を指定する方式
2. 明示的に `any` 型を指定する方式。`any` でない引数は参照として渡します。
3. 暗黙に `any` 型を使う方式。引数は暗黙に参照へ変換されるため、使い方に注意してください。
4. 型指定のない C 形式

以下はそれぞれの例です。

```text
fn void va_singletyped(int... args)
{
    /* args has type int[] */
}

fn void va_variants_explicit(any... args)
{
    /* args has type any[] */
}

fn void va_variants_implicit(args...)
{
    /* args has type any[] */
}

extern fn void va_untyped(...); // only used for extern C functions

fn void test()
{
    va_singletyped(1, 2, 3);

    int x = 1;
    any v = &x;
    va_variants_explicit(&&1, &x, v); // pass references for non-any arguments

    va_variants_implicit(1, x, "foo"); // arguments are implicitly converted to anys

    va_untyped(1, x, "foo"); // extern C-function
}
```

型付きの可変長引数には、引数を一つずつ渡す代わりに、展開演算子 `...` を使ってスライスを渡せます。

```text
fn void test_splat()
{
   int[] x = { 1, 2, 3 };
   va_singletyped(...x);
}
```
<a id="source-splat"></a>

### 展開

- サイズが不明なスライスを `...` で展開できるのは、型付きの可変長引数の位置だけです。

```text
fn void va_singletyped(int... args) {
    io::printfn("%s", args);
}
fn void main()
{
    int[2] arr = {1, 2};
    va_singletyped(...arr); // arr is splatting two arguments
}
```

- 配列はどの位置でも `...` で展開できます。

```text
fn void foo(int a, int b, int c)
{
    io::printfn("%s, %s, %s", a, b, c);
}
fn void main()
{
    int[2] arr = {1, 2};
    foo(...arr, 7); // arr is splatting two arguments
}
```

- サイズが既知のスライスはどの位置でも `...` で展開できます。

```text
fn void foo(int a, int b, int c)
{
    io::printfn("%s, %s, %s", a, b, c);
}
fn void main()
{
    int[5] arr = {1, 2, 3, 4, 5};
    foo(...arr[:3]); // slice is splatting three arguments
}
```

- 構造体はどの位置でも `...` で展開できます。構造体のフィールドは関数の仮引数と同じ順序で並び、型が一致している必要があります。名前は一致しなくても構いません。

```text
struct Foo
{
    int x;
    double y;
}

fn void foo(int a, double b) 
{
    io::printfn("foo: a=%s, b=%s", a, b);
}

fn void bar(double b, int a)
{
    io::printfn("bar: b=%s, a=%s", a, b);
}

fn void main()
{
    Foo f = {.x = 12, .y = 2.2};

    foo(...f); // OK
    bar(...f); // ERROR, not in the same order
}
```

<a id="source-named-arguments-and-vaargs"></a>

### 名前付き引数と可変長引数

可変長引数の後ろの仮引数には、通常の呼び出し方では値が渡りません。

```text
fn void testme(int a, double... x, double rate = 1.0) { /* ... */ }

fn void test()
{
    // x is { 2.0, 5.0, 6.0 } rate would be 1.0
    testme(3, 2.0, 5.0, 6.0);
}
```

名前付き引数を使うと、この仮引数にも値を渡せます。

```text
fn void testme(int a, double... x, double rate = 1.0) { /* ... */ }

fn void test()
{
    // x is { 2.0, 5.0 } rate would be 6.0
    testme(3, 2.0, 5.0, rate: 6.0);
}
```

<a id="source-functions-and-optional-returns"></a>

### 関数と Optional の戻り値

関数の戻り値には `<型>?` で表す *Optional* を使えます。この関数は、結果を含む Optional または失敗理由（Excuse）を含む Optional を返す可能性があります。

たとえば、次の関数は有効な値を生成できなければ `BAD_JOSS_ERROR` または `BAD_LUCK_ERROR` を返すことがあります。

```text
excuse BAD_LUCK_ERROR, BAD_JOSS_ERROR;

fn double? test_error()
{
    double val = random_value();
    if (val > 0.5) return BAD_LUCK_ERROR~;
    if (val >= 0.2) return BAD_JOSS_ERROR~;
    return val;
}
```

1 つ以上の *Optional* 引数を渡すと、すべての Optional に*結果*が含まれる場合に限り、*関数呼び出し*が実行されます。それ以外の場合は、最初に見つかった失敗理由が返ります。

```text
fn void test()
{
    // The following line either prints a value less than 0.2
    // or does not print at all. The (void) is needed
    // to let the compiler know we're deliberately
    // ignoring the Optional result.
    (void)io::printfn("%d", test_error());

    // ?? sets a default value if an Excuse is found
    double x = (test_error() + test_error()) ?? 100;

    // This prints either a value less than 0.4 or 100:
    io::printfn("%d", x);
}
```

この性質を使って関数呼び出しを連結できます。

```text
fn void print_input_with_explicit_checks()
{
    String? line = io::treadline();
    if (try line)
    {
        // line is a regular "string" here.
        int? val = line.to_int();
        if (try val)
        {
            io::printfn("You typed the number %d", val);
            return;
        }
    }
    io::printn("You didn't type an integer :/ ");
}

fn void print_input_with_chaining()
{
    if (try int val = io::treadline().to_int())
    {
        io::printfn("You typed the number %d", val);
        return;
    }
    io::printn("You didn't type an integer :/ ");
}
```

<a id="source-methods"></a>

## メソッド

メソッドは関数と同じ形で書き、名前の先頭に型名を付けます。通常はその型のインスタンスに対してドット構文で呼び出します。

```text
struct Point
{
    int x;
    int y;
}

fn void Point.add(Point* p, int x)
{
    p.x += x;
}

fn void example()
{
    Point p = { 1, 2 };

    // with struct-functions
    p.add(10);

    // Also callable as:
    Point.add(&p, 10);
}
```

呼び出し対象は値でもポインターでも渡せます。

```text
enum State
{
    STOPPED,
    RUNNING
}

fn bool State.may_open(State state)
{
    switch (state)
    {
        case STOPPED: return true;
        case RUNNING: return false;
    }
}
```

組み込み型を含むすべての実行時の型にメソッドを追加できます。

```text
fn int int.add(int i, int other)
{
    return i + other;
}

fn void test()
{
    int i = 3;
    int j = i.add(4);
}
```

<a id="source-implicit-first-parameters"></a>

### 暗黙の第 1 仮引数

第 1 引数の型は分かっているため、型を省略できます。ヌルを許容しないポインターは `&` で表します。

次の 4 通りがあります。

```text
fn void MyStruct.foo(MyStruct* self) {} // self by ref, may be null
fn void MyStruct.foo(MyStruct self) {}  // self by value
fn void MyStruct.foo(&self) {}          // self by ref, may not be null
fn void MyStruct.foo(self) {}           // self by value
```

`&self` はおおむね次の宣言に相当します。

```text
<* @param [&inout] self *> // ensures non-null
fn void MyStruct.foo(MyStruct* self) {}
```

したがって、第 1 仮引数にヌルを許容するには、型を省略した `&self` ではなく、`MyStruct* self` のように型を明記する必要があります。

第 1 仮引数には慣例として `self` という名前を使いますが、必須ではありません。

<a id="source-restrictions-on-methods"></a>

### メソッドの制約

- 構造体や共用体のメソッド名に、メンバーと同じ名前は使えません。
- 列挙型のメソッド名に、関連値と同じ名前は使えません。
- メソッドの関数ポインターを取得するときは、完全な名前を使います。
- サブタイプで関数名が重複すると、同名の関数が隠されます。

<a id="source-guidelines-on-method-use"></a>

### メソッドの使い方の指針

メソッドはしばしばオブジェクト指向プログラミングと結び付けて考えられます。このスタイルでは `some_object.run_everything()` のようなコードをよく見かけます。C3 では、このような場合は `task::run_everything(some_object)` という書き方が推奨されます。
標準ライブラリでも言語の設計でも、グローバルデータを書き換える場合は関数を使い、特定の値を書き換えたり、その値からデータを取り出したりする場合はメソッドを使うという原則に従っています。`foo.add(bar)`、`foo.to_list()`、`foo.push(x)` はいずれもメソッドの適切な使い方です。一方、`context.parse_data(data)`、`game.run(settings)`、`url.make_request()` のような使い方は強く非推奨です。

<a id="source-contracts"></a>

## 契約

C3 のエラー処理は、無効なデータの通知や、不変条件と事後条件の検査をエラーで行うための仕組みではありません。C3 では、関数に付けた注釈を、条件に応じてアサーションへコンパイルする方法を採ります。

たとえば、次のコードを考えます。

```text
<*
 @param foo `the number of foos`
 @require foo > 0, foo < 1000
 @return `number of foos x 10`
 @ensure return < 10000, return > 0
*>
fn int test_foo(int foo)
{
    return foo * 10;
}
```

デバッグビルドでは、次のようなコードにコンパイルされます。

```text
fn int test_foo(int foo)
{
    assert(foo > 0);
    assert(foo < 1000);
    int _return = foo * 10;
    assert(_return < 10000);
    assert(_return > 0);
    return _return;
}
```

コンパイラーは契約を最適化に利用できます。たとえば、次のコードは

```text
fn int test_example(int bar)
{
    // The following is always invalid due to the `@ensure`
    if (test_foo(bar) == 0) return -1;
    return 1;
}
```

次のように最適化される可能性があります。

```text
fn int test_example(int bar)
{
    return 1;
}
```

この場合、コンパイラーは `result > 0` という事後条件を見て、`testFoo(foo) == 0` が常に偽と判断できます。

このコードでは、`bar` が事前条件を満たす保証がありません。セーフビルドでは通常、実行時に検査します。十分に高度なコンパイラーなら、`bar` の検査が欠けていることを警告します。事前条件や事後条件に違反するコードを実行したときの動作は未規定です。

<a id="source-short-function-declaration-syntax"></a>

## 関数宣言の短縮構文

ごく短い関数には、`=>` を使う短縮宣言の構文があります。

```text
// Regular
fn int square(int x)
{
    return x * x;
}
// Short
fn int square_short(int x) => x * x;
```

<a id="source-lambdas"></a>

## ラムダ

通常の `fn` 構文で無名関数を作れます。無名関数は通常の関数と同じで、外側のスコープの変数をキャプチャーしません。

```text
alias IntTransform = fn int(int);
fn void apply(int[] arr, IntTransform t)
{
    foreach (&i : arr) *i = t(*i);
}
fn void main()
{
    int[] x = { 1, 2, 5 };
    // Short syntax with inference:
    apply(x, fn (i) => i * i);
    // Regular syntax without inference:
    // apply(x, fn int(int i) { return i * i; });
    // Prints [1, 4, 25]
    io::printfn("%s", x);
}
```

<a id="source-static-initializer-and-finalizers"></a>

## 静的初期化関数と終了処理関数

プログラムの起動時や終了時にコードを実行すると便利なことがあります。静的初期化関数と終了処理関数は、通常の関数にそれぞれ `@init` と `@finalizer` を付けたもので、起動時と終了時に実行されます。（オブジェクト指向言語のコンストラクターとデストラクターとは区別してください。）

```text
fn void run_at_startup() @init
{
    // Run at startup
    some_function.init(512);
}

fn void run_at_shutdown() @finalizer
{
    some_thing.shutdown();
}
```

`@finalizer` の呼び出しは OS が可能な範囲で試みるものであり、異常終了時には呼び出されない場合があります。

<a id="source-changing-priority-of-static-initializers-and-finalizers"></a>

### 静的初期化関数と終了処理関数の優先順位の変更

属性に引数を渡して優先順位を指定できます。プログラムでは 1024 以上を指定することが推奨されます。値が大きいほど後で呼び出されます。最も低い優先順位は 65535 です。

```text
// Print "Hello World" at startup.

fn void start_world() @init(3000)
{
    io::printn("World");
}
fn void start_hello() @init(2000)
{
    io::print("Hello ");
}
```

<a id="source-implementing-parameter-access-constraints"></a>

### 仮引数のアクセス制約を実装する

```text
<*
 A read-only function
 @param [in] value
*>
fn void read(int* value)
{
    io::printf("%d",*value);
    // (*value)++; <- Error: 'in' parameters may not be assigned to.
}

<*
 A write-only function
 @param [out] buffer
*>
fn void write(int* buffer)
{
    (*buffer)++;
    // int test = *buffer; <- Error: 'out' parameters may not be read.
}
```

詳細は[契約](/docs/c3-lang/v0-8-6/ja/12-faq/allfeatures/#source-contracts)を参照してください。
