---
title: コンパイル時評価
description: コンパイル時の情報取得と実行
order: 33
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/compiletime.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","context":{"anchor":"source-conditional-compilation-at-the-top-level-using-if-082-and-earlier-deprecated","label":"最上位の条件付きコンパイル"},"html":"<p>C3 0.8.6 は、ジェネリックでない最上位宣言に付けた <code>@if</code> を非推奨の診断付きで受理します。機能フラグで宣言を選ぶ場合は <code>@feat</code> を使います。<a href=\"#source-conditional-compilation-at-the-top-level-using-if-082-and-earlier-deprecated\">該当する節</a></p>"}]
---
コンパイル中、定数式は自動的に定数へ畳み込まれます。コンパイル時の条件文 `$if` と `$switch`、反復文 `$for` と `$foreach` を組み合わせると、限られた処理をコンパイル時に実行できます。

<a id="source-compile-time-values"></a>

### コンパイル時の値

コンパイル中は、グローバル定数をコンパイル時の値と見なします。型名や型のサイズ、変数のアラインメントなど、そこから得られる定数値も同様です。

マクロや関数の中では、変更可能なコンパイル時変数を定義できます。このようなローカル変数には、`$foo` のように名前の先頭に `$` を付けます。ローカルの*型*変数も定義でき、`$MyType` や `$ParamType` のように同じ記号を付けます。

グローバルスコープでは、変更可能なコンパイル時変数を定義できません。

<a id="source-concatenation"></a>

### 連結

コンパイル時の連結演算子 `+++` を使うと、コンパイル時に配列や文字列を連結できます。

```text
macro int[3] @foo(int $y)
{
    int[2] $z = { 1, 2 };
    return $z +++ $y;
}

fn void main()
{
	io::printn(@foo(4)); // prints "{ 1, 2, 4 }"
}
```

<a id="source-compile-time-and"></a>

### コンパイル時の AND と OR

`&&&` と `|||` は、コンパイル時に `&&` と `||` に相当する演算を行います。実行時の演算子と異なり、`&&&` の左辺が `false`、または `|||` の左辺が `true` なら、右辺の型検査を行いません。

このため、次のマクロを安全に書けます。
```text
// Compiles even if @foo doesn't exist
$if $defined(@foo()) &&& @foo():
  ...
$endif
```

`@foo()` が存在しなくてもコンパイルできます。代わりに `&&` を使うとエラーになります。
```text
$if $defined(@foo()) && @foo(): // ERROR: '@foo' could not be found.
  ...
$endif
```

<a id="source-if-and-switch"></a>

### `$if` と `$switch`

`$if <定数式>:` はコンパイル時の定数値を取り、真か偽かを評価します。真なら成立時の分岐のコードを保持して意味検査し、`$else` があればその分岐を破棄します。偽なら成立時の分岐を破棄し、`$else` の分岐を保持します。基本的な使い方を次に示します。

```text
macro @foo($x, #y)
{
    $if $x > 3:
        #y += $x * $x;
    $else
        #y += $x;
    $endif
}

const int FOO = 10;

fn void test()
{
    int a = 5;
    int b = 4;
    @foo(1, a); // Allowed, expands to a += 1;
    // @foo(b, a); // Error: b is not a compile time constant.
    @foo(FOO, a); // Allowed, expands to a += FOO * FOO;
}
```

複数の候補から選ぶには `$switch` を使います。

```text
macro @foo($x, #y)
{
    $switch $x:
        $case 1:
            #y += $x * $x;
        $case 2:
            #y += $x;
        $case 3:
            #y *= $x;
        $default:
            #y -= $x;
    $endswitch
}
```

[通常の `switch`](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/statements/#source-switch-cases-with-runtime-evaluation)と同様に、`$switch` 自体に値の引数を渡さずに分岐することもできます。この書き方は `if`–`else` の連鎖のように動作します。各 `case` に特定の定数を置く代わりに、任意の条件式を置けます。

```text
macro @foo($x, #y)
{
    $switch:
        $case $x > 10:
            #y += $x * $x;
        $case $x < 0:
            #y += $x;
        $default:
            #y -= $x;
    $endswitch
}
```

<a id="source-loops-using-foreach-and-for"></a>

### `$foreach` と `$for` による反復

`$for` … `$endfor` は `for` と同様に動作しますが、使えるのはコンパイル時変数だけです。`$foreach` … `$endforeach` は `foreach` に対応します。

コンパイル時の反復の例です。

```text
macro foo($a)
{
    $for var $x = 0; $x < $a; $x++:
        io::printfn("%d", $x);
    $endfor
}

fn void test()
{
    foo(2);
    // Expands to ->
    // io::printfn("%d", 0);
    // io::printfn("%d", 1);
}
```

列挙型を反復する例です。

```text
macro foo_enum($SomeEnum)
{
    $foreach $x : $SomeEnum::values:
        io::printfn("%d", (int)$x);
    $endforeach
}

enum MyEnum
{
    A,
    B,
}

fn void test()
{
    foo_enum(MyEnum);
    // Expands to ->
    // io::printfn("%d", (int)MyEnum.A);
    // io::printfn("%d", (int)MyEnum.B);
}
```

> **注記**
>
> `$foreach` や `$for` の本体には、少なくとも完全な文が必要です。文の一部だけをコンパイルすることはできません。

<a id="source-compile-time-macro-execution"></a>

### コンパイル時のマクロ実行

マクロが先頭に `$` を付けたコンパイル時仮引数だけを受け取り、戻り値を返す文以外の文を生成しなければ、マクロ全体がコンパイル時に実行されます。

```text
macro @test($abc)
{
    return $abc * 2;
}

const int MY_CONST = @test(2); // Will fold to "4"
```

この定数評価を利用すると、限られた処理をコンパイル時に書けます。たとえば次のマクロは、コンパイル時にフィボナッチ数を計算します。

```text
macro long @fib(long $n)
{
    $if $n <= 1:
        return $n;
    $else
        return @fib($n - 1) + @fib($n - 2);
    $endif
}
```

`$n` を `n` に置き換えるとコンパイルエラーになります。マクロに渡した実引数が定数であっても、`n <= 1` は定数式とみなされません。これは、どの処理をコンパイル時に済ませて実行時のコードから取り除くかを制御するための意図的な制約です。

<a id="source-conditional-compilation-at-the-top-level-using-feat-083"></a>

### `@feat` を使う最上位の条件付きコンパイル（0.8.3 以降）

関数や変数などのグローバル宣言を記述する最上位では、`@feat` 属性で条件付きコンパイルを制御します。

```text
fn void foo_win32() @feat(WIN32)
{
    // ...
}

module foo::os @feat(POSIX);

struct Config @feat(NO_LIBC)
{
    int b;
}
```

`@feat` の引数は、機能識別子を `&`、`|`、`!`、丸括弧で組み合わせた*機能リスト*です。最上位のコンマは `|` として扱われます。属性を複数回付けると、それぞれの式を `&` で組み合わせられます。

```text
fn void posix_or_wasm() @feat(POSIX, WASM)      { /* ... */ }
fn void posix_and_be() @feat(POSIX) @feat(BIG_ENDIAN)  { /* ... */ }
fn void posix_not_mac() @feat(POSIX | !MACOS)   { /* ... */ }
```

`@feat` の中で使えるのは、機能識別子と上記の演算子だけです。汎用のコンパイル時式は使えません。

<a id="source-feat-on-module-sections"></a>

#### モジュールセクションの `@feat`

モジュールセクションにも `@feat` を適用できます。この場合、そのセクションにあるすべての宣言に同じ機能リストの条件が適用されます。

```text
module network::linux @feat(LINUX);

// Every declaration in this section is compiled only when LINUX is set.
```

<a id="source-if-in-generic-declarations-083"></a>

#### ジェネリック宣言の `@if`（0.8.3 以降）

ジェネリックでは、`@if` 属性を使い、具体化するときに条件に応じて宣言を含められます。条件ではジェネリックパラメーターを参照できます。

```text
struct Container <Ty>
{
    Ty first;
    Ty last @if(Ty::kind == TypeKind.SIGNED_INT);
}
```

この例で `last` フィールドが存在するのは、`Container` を符号付き整数の要素型で具体化した場合だけです。

ジェネリックパラメーターのない通常の最上位宣言には `@if` を使えません。その場合は `@feat` を使います。

<a id="source-conditional-compilation-at-the-top-level-using-if-082-and-earlier-deprecated"></a>

### `@if` を使う最上位の条件付きコンパイル（0.8.2 以前、非推奨）

C3 0.8.2 以前では、最上位の条件付きコンパイルは宣言に `@if` 属性を付けて制御していました。0.8.3 以降では、パラメーター化されていない最上位の宣言には `@feat` を使います。`@if` はジェネリックな文脈に限られます。

```text
fn void foo_win32() @if(env::WIN32)
{
    /* .... */
}

struct Foo
{
    int a;
    int b @if(env::NO_LIBC);
}
```

`@if` の引数は、コンパイル時に定数として解決できる必要があります。したがって、コンパイル時に評価するマクロも引数に使えます。

```text
macro bool @foo($x) => $x > 2;

int x @if(@foo(5));  // Will be included
int y @if(@foo(0));  // Will not be included
```

一方、`$if` などの汎用のコンパイル時機能を最上位で使おうとすると、コンパイルエラーになります。次の例と比較してください。

```text
// Compiles:
fn void func_a() @if(true) 
{ 
	//...
}

// Doesn't compile:
$if true:
fn void func_b()
{ 
	//...
}
$endif
```

最上位で任意のコンパイル時評価を許す代わりに、宣言のための `@if` と `$assert` などの一部の構文を使う設計になっている理由は、[最上位の評価を扱うマクロの説明](/docs/c3-lang/v0-8-6/ja/07-generic-programming/macros/#source-top-level-evaluation)を参照してください。

<a id="source-evaluation-order-of-top-level-conditional-compilation"></a>

#### 最上位の条件付きコンパイルの評価順序

最上位の条件付きコンパイルは、とくに `$defined` と組み合わせると、評価順によって予期しない問題が起きる場合があります。大きく分けると、評価は次の 3 段階です。

1. 条件のない宣言を登録します。
2. 条件付きのモジュールセクションを破棄するか、セクションにある条件のない宣言をすべて登録します。
3. モジュールごとに、各モジュールセクションの `@if` 属性を評価します。

段階 2 と 3 におけるモジュールおよびモジュールセクションの評価順序は確定していません。`$defined` の使用時に、この順序に依存しないようにしてください。

<a id="source-compile-time-introspection"></a>

## コンパイル時の型情報の取得

コンパイル時には、完全な型情報を利用できます。これにより、シリアライズなどのためにコードを生成する、再利用可能なマクロを作れます。

```text
sz foo_alignment = Foo::alignment; 
sz foo_member_count = Foo::members.len;
String foo_name = Foo::name;
```

コンパイル時に利用できるすべてのフィールドについては、[リフレクション](/docs/c3-lang/v0-8-6/ja/07-generic-programming/reflection/)を参照してください。

<a id="source-compile-time-functions"></a>

## コンパイル時の関数

次の関数をコンパイル時に使えます。

<a id="source-assert"></a>

### `$assert`

コンパイル時に条件を検査します。

```text
$assert($arg > 3);
```

<a id="source-defined"></a>

### `$defined`

この汎用のコンパイル時関数は、型や識別子が定義済みであれば真を返します。式にも使え、その最外部の式が有効なら真を返します。宣言にも使用できます。たとえば `$defined(int a = foo)` は、その引数で変数を宣言できるかを調べます。

`$defined` が扱うのは、構文として成立する式です。構文が不正なコードを渡すと、偽が返るのではなくコンパイルエラーになります。

[リフレクション](/docs/c3-lang/v0-8-6/ja/07-generic-programming/reflection/#source-defined)を参照してください。

<a id="source-echo"></a>

### `$echo`

コードのコンパイル時に、標準出力へメッセージを出力します。

<a id="source-embed"></a>

### `$embed`

ファイルからバイナリデータを埋め込みます。複数の使用例は、式のページの[バイナリデータの取り込み](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/expressions/#source-including-binary-data)を参照してください。

必要なデータを実行ファイルやライブラリそのものにまとめておくと、プログラムを再配布するときに別ファイルとして管理する必要がなくなります。埋め込まれるデータはコンパイル時に確定するため、作業文書やゲームのセーブデータなど、実行をまたいで変更を残す必要があるファイルには `$embed` は適していません。読み込んだ後の `$embed` のデータは通常の実行時データとして扱えるため、実行するたびに、そのデータをもとに別のデータを作成したり変更したりすることは可能です。

次に例を示します。

```
char[*] img_data = $embed("some_image.png");

import std::io;

fn void main()
{
    io::printn(img_data);
    // Prints an image's raw data
    // as an array of unsigned bytes.
}
```

<a id="source-error"></a>

### `$error`

コンパイル時にエラーを発生させます。

<a id="source-eval"></a>

### `$eval`

コンパイル時の文字列を、対応する変数または関数に変換します。[リフレクション](/docs/c3-lang/v0-8-6/ja/07-generic-programming/reflection/#source-eval)を参照してください。

```text
fn void main()
{
    int x;
    var $s = "x";
    $eval($s) = 3;
    io::printn(x);  // Prints 3
}
```

<a id="source-exec"></a>

### `$exec`

コンパイル時にスクリプトを実行し、結果をソースコードに取り込みます。[詳細](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/modules/#source-exec)を参照してください。

<a id="source-expand"></a>

### `$expand`

任意のコンパイル時文字列を、コンパイル時にコードへ変換します。

<a id="source-feat"></a>

### `$feat`

指定した機能が有効かどうかを調べます。機能はコマンドラインで `-D <FEATURE_NAME>` を使って渡します。

**注記。0.8.2 以前では `$feature` を使います。**

<a id="source-include"></a>

### `$include`

ファイルを、現在のファイルの最上位に生のテキストとして取り込みます。そのテキストは `$include` の位置に直接書かれたものとしてコンパイルされます。

取り込むテキストには `module` 文を含められません。

データだけを取り込みたい場合は `$embed` が、動的なデータが必要な場合は `$exec` が適していることがあります。

<a id="source-vaarg"></a>

### `$vaarg`

マクロの未評価の可変長引数にアクセスするための仕組みです。[マクロの可変長引数](/docs/c3-lang/v0-8-6/ja/07-generic-programming/macros/#source-macro-vaargs)を参照してください。

<a id="source-stringify"></a>

### `$stringify`

式を文字列に変換します。通常は、マクロの式の仮引数（名前の先頭に `#` を付けたもの）と合わせて使います。

この文字列化は、デバッグ出力やコード生成などに役立ちます。次に例を示します。

```text
import std::io;

macro @show(#expr)
{
    io::printfn("%s == %s", $stringify(#expr), #expr);
}
macro @announce(#expr)
{
    io::printn($stringify(#expr));
    #expr;
}

fn void main()
{
    int num = 0;
    @show(num);
    @announce(num += 5);
    @show(num);
}
```

この方法で、デバッグ出力に同じ式を何度も書く必要がなくなります。`@show` が [Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional) を正しく扱うように改良できますが、上の短い例の方が基本を理解しやすくなっています。`$stringify` を使う式マクロなら、一時的なデバッグ出力を簡単に追加できます。

<a id="source-typeof"></a>

### `$Typeof`

コンパイル時に式の型を取得します。その式を実行時に評価することはなく、副作用も発生しません。

たとえば、次の C3 のテストは成功します。

```
fn void typeof_has_no_side_effects() @test
{
    int minutes_left = 20;
    $assert($Typeof(minutes_left += 10)::name == "int");
    assert(minutes_left == 20);
    
    // The state of `minutes_left` above never changes.
}
```

<a id="source-typefrom"></a>

### `$Typefrom`

コンパイル時定数の `typeid` から型を取得します。また、コンパイル時の文字列を対応する型へ変換できます。

[リフレクション](/docs/c3-lang/v0-8-6/ja/07-generic-programming/reflection/#source-typefrom)を参照してください。
