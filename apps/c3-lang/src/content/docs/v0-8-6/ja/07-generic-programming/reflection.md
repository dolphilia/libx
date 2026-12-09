---
title: リフレクション
description: コンパイル時と実行時に型や値の情報を取得する
order: 34
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/reflection.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

C3 ではコンパイル時リフレクションと実行時リフレクションを使えます。

コンパイル時には、一部の型情報をそれぞれの型に関連するコンパイル時定数として利用できます。

実行時のオブジェクトから `typeid` を取得して、実行時の型情報を調べることもできます。よくある取得方法は、`any` 型のオブジェクトに対する `<runtime_obj>.type` です。取得した実行時の `typeid` のプロパティを、コンパイル時の `<Type>::typeid` の対応するプロパティがあれば、それと比較できます。現時点で実行時の `typeid` に[用意されているプロパティ](/docs/c3-lang/v0-8-6/ja/03-language-overview/types/#source-typeid-fields)は、コンパイル時より大幅に少なくなっています。

実行時リフレクションについて詳しくは、[`any` 型の文書](/docs/c3-lang/v0-8-6/ja/03-language-overview/types/#source-the-any-type)を参照してください。この実行時の情報を `switch` に渡したり、`<runtime_obj>.type == <Type>::typeid` のように条件で調べたりすることで、実行時の多態性を実装できます。

型のコンパイル時情報には、`MyType::size` のように `::` を使ってアクセスします。

*値*については、`$reflect(<値>)` を使って元の値のリフレクションプロパティにアクセスします。

値の型から型を作る `$Typeof(<値>)` は例外です。また、`$reflect` を明示的に呼ばなくてもリフレクションの情報を直接取得できる `@sizeof(<値>)` や `@kindof(<値>)` などのマクロもあります。

<a id="source-type-properties-functions"></a>

### 型のプロパティと関数

次の型プロパティと関数を使えます。

- `alignment`（すべての実行時の型）
- `from_ordinal`（constset と列挙型のみ）
- `generic_args`（ジェネリック型）
- `generic_qname`（ジェネリック型）
- `has_equals`
- `is_generic`（ジェネリック型）
- `is_ordered`
- `is_substruct`（構造体のみ）
- `len`（配列、ベクトル、列挙型、constset。実行時も利用可能）
- `lookup_field`（列挙型）
- `max` / `min`（整数型と浮動小数点型）
- `members`（構造体、共用体、列挙型、ビット構造体）
- `methods`（Optional 以外のすべての実行時の型）
- `nan` / `inf`（浮動小数点型）
- `inner`（整数型、浮動小数点型、構造体、共用体を除く実行時の型）
- `kind`（実行時も利用可能）
- `name` / `qname` / `cname`（`cname` はユーザー定義型に限定）
- `param_struct`（関数型）
- `params`（関数型）
- `parent`（constset、構造体、typedef。実行時も利用可能）
- `returns`（関数型）
- `size`（実行時も利用可能）
- `typeid`（すべての実行時の型と型のないリスト）
- `get_tag` / `has_tag`（ユーザー定義型）
- `values`（constset、列挙型）

<a id="source-alignment"></a>

#### `alignment`

型に必要なアラインメントをバイト単位で返します。

```text
struct Foo @align(8)
{
    int a;
}

sz a = Foo::alignment; // 8
```

<a id="source-from_ordinal"></a>

#### `from_ordinal`

*constset と列挙型でのみ利用できます。*
整数を、その序数に対応する列挙値または constset の値に変換します。constset では、序数と実際の値が異なる場合があります。

<a id="source-has_equals"></a>

#### `has_equals`

`==` と `!=` が使えるかを調べます。

<a id="source-is_ordered"></a>

#### `is_ordered`

型がすべての比較演算に対応しているかを調べます。組み込みで対応している場合と、演算子オーバーロードで対応している場合を含みます。

<a id="source-is_substruct"></a>

#### `is_substruct`

*構造体でのみ利用できます。*

構造体が `inline` メンバーを持つ場合は真を返します。

<a id="source-len"></a>

#### `len`

配列やベクトルの長さを返します。列挙型と constset では、定数の個数を返します。

```text
enum Foo
{
    BAR,
    BAZ
}
sz len = int[4]::len; // 4
int foo_values = Foo::len; // 2
```

<a id="source-lookup_field"></a>

#### `lookup_field`

*列挙型でのみ利用できます。*

最初の関連値を照合して列挙値を検索します。

```text
enum Foo : (int val)
{
    ABC { 3 },
    LIFF { 42 }
}
...
Foo? foo = Foo::lookup_field(val, 42); // Returns Foo.LIFF
```

<a id="source-max-min"></a>

#### `max` / `min`

*整数型と浮動小数点型でのみ利用できます。*

型の最大値または最小値を返します。

```text
ushort max_ushort = ushort::max; // 65535
ichar min_ichar = ichar::min; // -128
```

<a id="source-members"></a>

#### `members`

*列挙型、ビット構造体、構造体、共用体でのみ利用できます。*

ビット構造体、構造体、共用体ではフィールドを、列挙型では関連値の宣言を含む*コンパイル時*のリストを返します。要素はそれぞれに `$reflect` を適用したかのように、`reflection_ref` 型になります。

*このリストは型のないリストなので、反復やアクセスはコンパイル時に限られます。*

```text
struct Baz
{
    int x;
    Foo* z;
}
String x = Baz::members[1].name; // "z"
```

<a id="source-methods"></a>

#### `methods`

型に関連付けられたメソッドを文字列の定数配列として返します。

> **注記**
>
>
> **警告**
>
> メソッドは通常、型の登録*後*に登録されるので、`methods` は名前解決のどの段階で呼ばれるかによって結果が異なることがあります。関数内で使う場合は常に安全です。

<a id="source-nan-inf"></a>

#### `nan` / `inf`

*浮動小数点型でのみ利用できます。*

浮動小数点の非数（NaN）または無限大を表す値を返します。

<a id="source-inner"></a>

#### `inner`

型の内部にある型の `typeid` を返します。対応する型は次のとおりです。

- 配列の場合は、要素型。
- ビット構造体の場合は、格納型。
- typedef の場合は、もとになる型。
- 列挙型の場合は、列挙型の基底型。
- ポインターの場合は、指す対象の型。
- ベクトルの場合は、要素型。

その他の型については定義されていません。

<a id="source-kind"></a>

#### `kind`

`std::core::types` で定義された `TypeKind` を返します。

```text
TypeKind kind = int::kind; // TypeKind.SIGNED_INT
```

<a id="source-name-qname-cname"></a>

#### `name` / `qname` / `cname`

型の名前を返します。`qname` は修飾名で、名前の前にモジュールパスを含みます。`cname` は外部名を返し、組み込み型には使えません。

<a id="source-generic_args"></a>

#### `generic_args`

*具体化済みのジェネリック型でのみ利用できます。*

ジェネリック型の具体化に使った引数を表す `typeid` のコンパイル時リストを返します。

```text
typeid t = List{String}::generic_args[0]; // String.typeid
```

<a id="source-generic_qname"></a>

#### `generic_qname`

*具体化済みのジェネリック型でのみ利用できます。*

ジェネリックのひな型の修飾名を返します。

```text
String name = List{int}::generic_qname; // "std::collections::list::List"
```

<a id="source-is_generic"></a>

#### `is_generic`

*具体化済みのジェネリック型でのみ利用できます。*

ジェネリック型のひな型を取り、そのひな型から具体化した型であれば `true` を返します。

```text
bool x = List{int}::is_generic(List); // true
bool y = int::is_generic(List);       // false
```

<a id="source-params"></a>

#### `params`

*関数ポインター型でのみ利用できます。*
関数ポインターの全仮引数に対応するリフレクション参照のコンパイル時リストを返します。各仮引数には `.name`、`.type`、`.default_value`、`.get_tag(...)`、`.has_tag(...)` があります。

```text
alias TestFunc = fn int(int x, double f = 1.0);
String s = TestFunc::params[1].name;          // "f"
typeid t = TestFunc::params[1].type;          // double.typeid
$echo TestFunc::params[1].default_value;       // 1.0
bool tagged = TestFunc::params[0].has_tag("foo");
```

<a id="source-param_struct"></a>

#### `param_struct`

*関数ポインター型でのみ利用できます。*
関数または関数ポインター型の仮引数リストに対応するメンバーを持つ構造体型を返します。名前付き関数 `foo` では `$reflect(foo).param_struct` で取得することもできます。

```text
alias Callback = fn void(int count, String name);
typeid ps = Callback::param_struct;
```

<a id="source-parent"></a>

#### `parent`

*typedef、constset、ビット構造体、構造体でのみ利用できます。*

`inline` フィールドの `typeid` を返します。

```text
struct Foo
{
    int a;
}

struct Bar
{
    inline Foo f;
}

String x = Bar::parent.name; // "Foo"
```

<a id="source-returns"></a>

#### `returns`

*関数型でのみ利用できます。*
戻り値の型の `typeid` を返します。

```text
alias TestFunc = fn int(int, double);
String s = TestFunc::returns.name; // "int"
```

<a id="source-size"></a>

#### `size`

C の `sizeof` と同様に、指定した型のサイズをバイト単位で返します。

```text
sz x = Foo::size;
```

<a id="source-get_tag-has_tag"></a>

#### `get_tag` / `has_tag`

`get_tag` は型に定義した `@tag` の値を取得し、`has_tag` はそのタグが存在するかどうかを調べます。

<a id="source-typeid"></a>

#### `typeid`

指定した型の `typeid` を返します。`alias` からは、もとになる型の `typeid` が得られます。`typeid` のサイズは `iptr` と同じです。

```text
typeid x = Foo::typeid;
```

<a id="source-values"></a>

#### `values`

列挙型または constset の値を含むスライスを返します。

```text
enum FooEnum
{
    BAR,
    BAZ
}
String x = FooEnum::values[1].description; // "BAZ"
```

<a id="source-compile-time-functions"></a>

## コンパイル時の関数

コンパイル時にコードを調べる組み込み関数がいくつかあります。

- `$defined`
- `$eval`
- `$stringify`
- `$Typeof`
- `$Typefrom`
- `$reflect`

<a id="source-defined"></a>

#### `$defined`

内部の式が定義され、その部分式もすべて有効なら `true` を返します。
```text
$defined(Foo);       // => true
$defined(Foo.x);     // => true
$defined(Foo.baz);   // => false

Foo foo = {};
// Check if a method exists:
$if $defined(foo.call):
    // Check what the method accepts:
    $switch :
       $case $defined(foo.call(1)) :
           foo.call(1);
       $default :
           // do nothing
    $endswitch
$endif

// Other way to write that:
$if $defined(foo.call, foo.call(1)):
    foo.call(1);
$endif
```

`$defined` で検査できるものは次のとおりです。

- `SomeType a = <expr>` は、`<expr>` で型 `SomeType` の変数を初期化できるかを調べます。
- `var $a = <expr>` は、`<expr>` をコンパイル時に評価できるかを調べます。
- `*<expr>` は、`<expr>` を間接参照できるかを調べます。`<expr>` 自体は有効である必要があります。
- `<expr>[<index>]` は、添字を使った参照が有効かを調べます。`<expr>` と `<index>` 自体は有効である必要があります。`<index>` が範囲外かどうかをコンパイル時に判定でき、範囲外と判定された場合は `false` になります。
- `<expr>[<index>] = <value>` は、上と同じ条件に加え、`<value>` を代入できるかを調べます。`<expr>`、`<index>`、`<value>` 自体は有効である必要があります。
- `<expr>.<ident1>.<ident2>` は、`.<ident2>` が有効かを調べます。`<expr>.<ident1>` 自体は有効である必要があります。`ident` は識別子を表します。
- `ident`、`#ident`、`@ident`、`IDENT`、`$$IDENT`、`$ident` は、識別子が存在するかを調べます。
- `Type` は、型が存在するかを調べます。
- `&<expr>` は、`<expr>` のアドレスを取得できるかを調べます。`<expr>` 自体は有効である必要があります。
- `&&<expr>` は、`<expr>` の[一時オブジェクトのアドレス](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/expressions/#source-temporary-address)を取得できるかを調べます。`<expr>` 自体は有効である必要があります。
- `$eval(<expr>)` は、[`$eval`](#source-eval) の評価結果が有効かを調べます。`<expr>` 自体は有効である必要があります。
- `<expr>(<arg0>, ...)` は、`<expr>` のマクロや関数に対して引数が有効かを調べます。`<expr>` とすべての引数自体は有効である必要があります。
- `<expr>!!` と `<expr>!` は、`<expr>` が [Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional) かを調べます。`<expr>` 自体は有効である必要があります。
- `<expr>?` は、`<expr>` が [fault](/docs/c3-lang/v0-8-6/ja/03-language-overview/types/#source-the-fault-type) かを調べます。`<expr>` 自体は有効である必要があります。
- `<expr1> binary_operator <expr2>` は、両方の式の間に二項演算子 `binary_operator`（`+`、`-` など）が定義されているかを調べます。両方の式自体は有効である必要があります。
- `(<Type>)<expr>` は、`<expr>` を `<Type>` にキャストできるかを調べます。`<Type>` と `<expr>` 自体は有効である必要があります。

たとえば `(<Type>)<expr>` を検査する際に `<expr>` が定義されていなければ、コンパイルエラーになります。

<a id="source-eval"></a>

#### `$eval`

コンパイル時の文字列を対応する変数に変換します。

```text
int a = 123;         // => a is now 123
$eval("a") = 222;    // => a is now 222
$eval("mymodule::fooFunc")(a); // => same as mymodule::fooFunc(a)
```

`$eval` に渡せるのは単一の識別子だけで、先頭にパスを付けることもできます。そのため、メソッドを直接評価することはできません。

```text
struct Foo { ... }
fn int Foo.test(Foo* f) { ... }

fn void test()
{
    void* test1 = &$eval("test"); // Works
    void* test2 = &Foo.$eval("test"); // Works
    // void* test3 = &$eval("Foo.test"); // Error
}
```

<a id="source-reflect"></a>

#### `$reflect`

式に対応する `reflection_ref` を返します。名前、サイズ、オフセット、アラインメントなどのプロパティを調べられます。

全プロパティの一覧は [`$reflect` による式の情報取得](#source-expression-values-through-reflect)を参照してください。

<a id="source-stringify"></a>

#### `$stringify`

式を文字列として返します。マクロの式の仮引数には特別な動作があります。`$stringify(#foo)` は単に `"#foo"` を返すのではなく、マクロを呼び出したときに引数として書いたそのままの式を文字列として返します。

次に例を示します。

```text
import std::io;

macro @describe(#expr)
{
	io::printfn("The value of `%s` is `%s`.", $stringify(#expr), #expr);
}

fn void main()
{
	@describe(sz::size);
  //Prints:
  //  The value of `sz::size` is `8`.
}
```

<a id="source-typeof"></a>

#### `$Typeof`

式や変数の型を返します。

```text
Foo f;
$Typeof(f) x = f;
```

<a id="source-typefrom"></a>

#### `$Typefrom`

コンパイル時定数の `typeid` から型を取得します。また、コンパイル時の文字列を対応する型に変換できます。

```text
$Typefrom("float") f = 12.0f;
$Typefrom(int::typeid) i = 12;
```

<a id="source-expression-values-through-reflect"></a>

## `$reflect` による式の情報取得

`$reflect` でアクセスできるプロパティは式によって異なります。特定の情報を取得できるかコンパイル時に判定するには、`$defined($reflect(x).some_property)` を使います。

<a id="source-alignment_1"></a>

### `alignment`

対象のアラインメントを取得します。[型の `alignment`](#source-alignment)を参照してください。

<a id="source-cname"></a>

### `cname`

シンボルの外部名を返します。

外部名は、実行ファイルやライブラリのバイナリのシンボルテーブルに記録される名前です。他のプログラムはこの名前でリンクし、そのバイナリの機能を呼び出せます。たとえば別の言語の外部関数インターフェース（FFI）から呼び出したり、C と C3 の ABI やライブラリの互換性を利用してバイナリインターフェースを直接使ったりできます。

ビルド済みのバイナリに含まれるシンボルの外部名は、`@export("<使用するシンボル名>")` 属性で設定できます。

Linux ではシェルコマンド `nm` で、バイナリのシンボルテーブルを直接表示できます。他のプログラムからどの名前が見えるかを調べられます。たとえば `nm path/to/binary &> nm_out.txt` を実行し、`nm_out.txt` を開きます。`&>` は標準出力（`stdout`）と標準エラー出力（`stderr`）の両方をファイルに書き込みます。`>` は標準出力だけをリダイレクトします。

Windows では、デバッグビルドに `dumpbin /SYMBOLS`、ライブラリに `dumpbin /EXPORTS`、実行ファイルに `dumpbin /IMPORTS` を試せます。ただし、シンボルテーブルの大部分が欠けているため、表示から判断しにくい場合があります。Visual Studio だけで入手できるツールや、Visual Studio に関連するツールもあります。こうした設計は、Microsoft が推奨する方法でのビルドを促すためです。

Mac では `otool`、`nm`、`objdump` を試せます。事前に `brew install binutils` を実行すると役立つ場合があります。

<a id="source-bitoffset"></a>

### `bitoffset`

ビット構造体のメンバーが、整数の格納型の中で始まるビット位置を取得します。

```text
sz offset = $reflect(MyBitstruct.field).bitoffset;
```

<a id="source-bitsize"></a>

### `bitsize`

ビット構造体のメンバーのサイズをビット単位で取得します。

```text
sz size = $reflect(MyBitstruct.field).bitsize;
```

<a id="source-name"></a>

### `name`

シンボルのローカル名を取得します。ローカル名は非修飾名とも呼び、シンボルへの完全な名前空間パスの末尾にある名前です。

たとえば `$reflect(io::printn).name` は `printn` です。

<a id="source-offset"></a>

### `offset`

メンバーのオフセットを取得します。

<a id="source-param_struct_1"></a>

### `param_struct`

関数の仮引数に対応する構造体型を返します。

```text
typeid ps = $reflect(my_function).param_struct;
```

<a id="source-qname"></a>

### `qname`

シンボルの修飾名を取得します。

修飾名は、シンボルを参照するために必要な完全な名前空間パスです。

たとえば `$reflect(io::printn).qname` は `std::io::printn` です。

<a id="source-size_1"></a>

### `size`

式のサイズをバイト単位で返します。
