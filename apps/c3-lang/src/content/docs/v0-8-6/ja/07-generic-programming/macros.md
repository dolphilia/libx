---
title: マクロ
description: マクロの宣言、展開とコンパイル時評価
order: 32
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/macros.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---
C3 のマクロ機能には、マクロ、[ジェネリック関数とジェネリックモジュール](/docs/c3-lang/v0-8-6/ja/07-generic-programming/generics/)、先頭に `$` を付けた[コンパイル時変数](/docs/c3-lang/v0-8-6/ja/07-generic-programming/compiletime/#source-compile-time-values)、`$if`、`$for`、`$foreach`、`$switch` を使うマクロのコンパイル時実行、属性などの構文が関わります。

<a id="source-a-quick-comparison-of-c-and-c3-macros"></a>

## C と C3 のマクロの比較

<a id="source-conditional-compilation"></a>

### 条件付きコンパイル

```c
// C Macro
#if defined(x) && Y > 3
int z;
#endif

#ifdef FOO
int w;
#endif
```

```text
// C3 Macro
$if $defined(x) && Y > 3:
    int z;
$endif

// or
int w @feat(FOO);
```

<a id="source-macros"></a>

### マクロ
```c
// C Macro
#define M(x) ((x) + 2)
#define Int32 int

// Use:
int y = M(foo() + 2);
Int32 b = y;
```

```text
// C3 Macro
macro m(x)
{
    return x + 2;
}
alias Int32 = int;

// Use:
int y = m(foo() + 2);
Int32 b = y;
```

<a id="source-dynamic-scoping"></a>

### 動的スコープ
```c
// C Macro
#define Z() ptr->x->y->z
int x = Z();
```

```text
// C3 Macro
... currently no corresponding functionality ...
```

<a id="source-expression-arguments"></a>

### 式の引数

```c
// C Macro
#define M(x, y) x = 2 * (y);
...
M(x, 3);
```

```text
// C3 Macro
macro @m(#x, y)
{
    #x = 2 * y;
}
...
@m(x, 3);
```

<a id="source-first-class-types"></a>

### ファーストクラスの型

```c
// C Macro
#define SIZE(T) (sizeof(T) + sizeof(int))
```

```text
// C3 Macro
macro size($Type)
{
    return $Type::size + int::size;
}
```

<a id="source-trailing-blocks-for-macros"></a>

### マクロの末尾ブロック

```c
// C Macro
#define FOR_EACH(x, list) \
for (x = (list); x; x = x->next)

// Use:
Foo *it;
FOR_EACH(it, list)
{
    if (!process(it)) return;
}
```

```text
// C3 Macro
macro @for_each(list; @body(it))
{
    for ($Typeof(list) x = list; x; x = x.next)
    {
        @body(x);
    }
}

// Use:
@for_each(list; Foo* x)
{
    if (!process(x)) return;
}
```

<a id="source-first-class-names"></a>

### ファーストクラスの名前

```c
// C Macro
#define offsetof(T, field) (size_t)(&((T*)0)->field)
```

```text
// C3 Macro
macro sz @offset($Type, #field)
{
    $Type* $t = null;
    return (sz)(iptr)&$t.$eval($stringify(#field));
}
```

<a id="source-declaration-attributes"></a>

### 宣言の属性

次の 2 つの例で、C と C3 の宣言属性の構文を比較します。

```c
// C Macro
#define DEPRECATED_INLINE __attribute__((deprecated)) __attribute__((always_inline))
int foo(int x) DEPRECATED_INLINE { ... }
```

```text
// C3 Macro
attrmacro @DeprecatedInline = @deprecated, @inline;
fn int foo(int) @DeprecatedInline { ... }
```

<a id="source-declaration-macros"></a>

### 宣言のマクロ
```c
// C Macro
#define DECLARE_LIST(name) List name = { .head = NULL };
// Use:
DECLARE_LIST(hello)
```

```text
// C3 Macro
... currently no corresponding functionality ...
```
<a id="source-stringification"></a>

### 文字列化

```c
// C Macro
#define CHECK(x) do { if (!x) abort(#x); } while(0)
```

```text
// C3 Macro
macro @check(#expr)
{
    if (!#expr) abort($stringify(#expr));
}
```

<a id="source-top-level-evaluation"></a>

## 最上位での評価

スクリプト言語では通常、最上位で制限なく評価できます。このメタプログラミングの手法は柔軟ですが、その分コードの理解が難しくなります。

C3 で最上位のコンパイル時評価に使えるのは、機能フラグに基づく `@feat`、ジェネリックモジュールのパラメーターに応じて宣言を選ぶ `@if`、`$assert` などの限られた機能です。この制約でコードが読みやすくなる一方、表現できることは減ります。

最上位で自由に評価できると、どこで作られたか分かりにくい宣言が大量に生まれることがあります。C や C++ のコードが時間とともに理解しづらくなる原因の 1 つです。C3 では `@feat` と、ジェネリックな文脈での `@if` を使い、定義済みの宣言を条件に応じて含めるか除外するだけに制限しています。これにより、条件付きコンパイルとマクロを利用しながら、コードの見通しを保てます。マクロ機能が充実していても、IDE が C3 のソースコードを扱いやすくなります。

C3 では、最上位の宣言がコンパイルに含まれるかどうかにかかわらず、宣言そのものはコード上で常に*見えます*。C や C++ では、コード上で直接見えない宣言を際限なく生成でき、変数や定数がどこから現れたか分かりにくくなることがあります。

一方、関数のローカルスコープでは、[C3 のコンパイル時評価機能](/docs/c3-lang/v0-8-6/ja/07-generic-programming/compiletime/)をすべて使えます。多くの用途では、C や C++ の相当する機能より記述しやすく、表現力も高いでしょう。

<a id="source-macro-declarations"></a>

## マクロ宣言

マクロは `macro <戻り値の型> <名前>(<仮引数>)` で定義します。戻り値の型は省略でき、その場合は型が推論されます。戻り値の型は常に一意に定まる必要があり、たとえば分岐ごとに異なる型を返すことはできません。

仮引数の種類に応じて、名前の先頭に記号を付けます。`$` はコンパイル時に評価する定数式または型を表します。`#` は、まだ評価していない式で、式を書いた場所の文脈に結び付いていることを表します。

式の仮引数（`#`）や末尾のマクロ本体（`@body(...)`）を使うマクロは、名前を `@` で始める必要があります。これらを使わないマクロは、関数に近い形で扱えます。式を遅延評価したり、末尾の本体を使って実質的に新しい種類の文を作ったりする場合は、呼び出しの意味が関数とは異なります。

名前の `@` は、その呼び出しに通常の関数とは異なる評価動作や、バグを招きやすい処理が含まれ得ることを読み手に伝えます。C3 では、安全に扱いやすいマクロと、より表現力のあるマクロを選び、その選択を呼び出し側から読み取れるようにしています。

`#` や `@body` の仮引数とは異なり、`$` の仮引数だけでマクロ名に `@` が必要になることはありません。`...` のマクロ可変長引数も同様です。引数は `#` の仮引数と同じく未評価の式ですが、名前に `@` は不要です。[マクロの可変長引数](#source-macro-vaargs)を参照してください。

たとえば、単純な値の交換をポインターではなくマクロで書けます。ポインターの間接参照の負荷を避けられるため、効率が上がる場合があります。

```text
<*
 @require $defined(#a = #b, #b = #a)
*>
macro void @swap(#a, #b)
{
    var temp = #a;
    #a = #b;
    #b = temp;
}
```

呼び出したときは次のように展開されます。

```text
fn void test()
{
    int a = 10;
    int b = 20;
    @swap(a, b);
}
// Equivalent to:
fn void test()
{
    int a = 10;
    int b = 20;
    {
        int __temp = a;
        a = b;
        b = __temp;
    }
}
```

`#` が必要であることに注意してください。次は誤った値の交換と、その展開結果です。

```text
macro void badswap(a, b)
{
    var temp = a;
    a = b;
    b = temp;
}

fn void test()
{
    int a = 10;
    int b = 20;
    badswap(a, b);
}
// Equivalent to:
fn void test()
{
    int a = 10;
    int b = 20;
    {
        int __a = a;
        int __b = b;
        int __temp = __a;
        __a = __b;
        __b = __temp;
    }
}
```

<a id="source-macro-methods"></a>

## マクロメソッド

通常の*メソッド*と同様に、マクロも特定の型に関連付けられます。

```text
struct Foo { ... }

macro Foo.generate(&self) { ... }
Foo f;
f.generate();
```

詳しくは[関数](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/functions/)を参照してください。

<a id="source-capturing-a-trailing-block"></a>

## 末尾ブロックを受け取る

マクロが、呼び出しの後ろに置いた複文を引数として受け取ると便利な場合があります。C++ ではこのパターンを通常ラムダで表します。C3 ではブロック全体がインライン展開されます。

末尾ブロックを受け取るには、通常のマクロ仮引数の宣言の後ろに `; @name(param1, ...)` を置きます。

次に使用例を示します。

```text
<*
 A macro looping through a list of values, executing the body once
 every pass.

 @require $defined(a.len) && $defined(a[0])
*>
macro @foreach(a; @body(index, value))
{
    for (int i = 0; i < a.len; i++)
    {
        @body(i, a[i]);
    }
}

fn void test()
{
    double[] a = { 1.0, 2.0, 3.0 };
    @foreach(a; int index, double value)
    {
        io::printfn("a[%d] = %f", index, value);
    };
}

// Expands to code similar to:
fn void test()
{
    double[] a = { 1.0, 2.0, 3.0 };
    {
        double[] __a = a;
        for (int __i = 0; __i < __a.len; __i++)
        {
            int __index = __i;
            double __value = __a[__i];
            io::printfn("a[%d] = %f", __index, __value);
        }
    }
}
```

<a id="source-macros-returning-values"></a>

## 値を返すマクロ

マクロは値を返せます。その場合、そのマクロは文ではなく式として扱われます。

```text
macro square(x)
{
    return x * x;
}

fn int getTheSquare(int x)
{
    return square(x);
}

fn double getTheSquare2(double x)
{
    return square(x);
}
```

<a id="source-calling-macros"></a>

## マクロを呼び出す

マクロは別のマクロや自分自身を呼び出せます。

```text
macro square(x) { return x * x; }

macro squarePlusOne(x)
{
    return square(x) + 1; // Expands to "return x * x + 1;"
}
```

再帰の最大深度はビルド設定 `macro-recursion-depth` で制限されます。

<a id="source-macro-vaargs"></a>

## マクロの可変長引数

マクロは `macro void foo(int... args)` や `macro void bar(args...)` のように、C3 の関数と同じ型付き可変長引数を使えます。さらに、`macro void baz(...)` のように、C 形式の可変長引数に似た独自のマクロ可変長引数にも対応します。

```text
macro compile_time_sum(...)
{
    var $x = 0;
    $for var $i = 0; $i < $vaarg.len; $i++:
        $x += $vaarg[$i];
    $endfor
    return $x;
}
$if compile_time_sum(1, 3) > 2: // Will compile to $if 4 > 2
    ...
$endif
```

<a id="source-vaarglen"></a>

#### `$vaarg.len`

マクロの可変長引数リストに渡された引数の個数を返します。

<a id="source-vaargidx"></a>

#### `$vaarg[idx]`

添字 `idx` の引数を未評価の式として返します。複数回使うとその式を複数回評価します。`#` の仮引数に相当しますが、この形式のマクロ可変長引数を使っても、マクロ名の先頭に `@` を付ける必要はありません。

```text
macro twice(...) => $vaarg[0] + $vaarg[0];

int i = 0;
int x = twice(i++); // x = 1, i = 2: i++ is evaluated twice
```

<a id="source-stringifyvaargidx"></a>

#### `$stringify($vaarg[idx])`

添字 `idx` の式を文字列として返します。`$stringify(#param)` と等価です。
```text
macro dbg(...)
{
    $for int $i = 0; $i < $vaarg.len; $i++:
        io::printfn("%s = %s", $stringify($vaarg[$i]), $vaarg[$i]);
    $endfor
}

int x = 111
double y = 22.98

dbg(x, y)
// Will print
// x = 111
// y = 22.98
```

<a id="source-typefromvaargidx"></a>

#### `$Typefrom($vaarg[idx])`

添字 `idx` の引数を型として扱います。以前の `$vatype` と等価で、`$Type` の仮引数に相当します。たとえば `$Typefrom($vaarg[2]) a = 2` と書けます。

<a id="source-vaarg-splatting"></a>

#### `...$vaarg` による展開

`...$vaarg` を使うと、呼び出し時に渡された可変長引数を別の呼び出しに展開できます。たとえばマクロに `"foo"` と `1` を渡すと、`foo(...$vaarg)` は `foo("foo", 1)` になります。

`...$vaarg[2..4]` のように、展開する引数の範囲も指定できます。この場合に展開するのは引数 2、3、4 です。

`...$vaarg` は関数の引数に加え、初期化子の中でも使えます。

```text
int[*] a = { 5, ...$vaarg[2..], 77 };
```

<a id="source-untyped-lists"></a>

## 型のないリスト

コンパイル時変数には型のないリストを格納できます。このようなリストは反復処理するか、初期化子リストに暗黙に変換できます。

```text
var $a = { 1, 2 };
$foreach $x : $a:
    io::printfn("%d", $x);
$endforeach
int[2] x = $a;
io::printfn("%s", x);
io::printfn("%s", $a[1]);
// Will print
// 1
// 2
// [1, 2]
// 2
```
