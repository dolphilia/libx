---
title: 基本的な型と値
description: C3 の基本的な型と値の概要
order: 9
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/basic-types-and-values.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

C3 には、C と同様に整数、浮動小数点数、配列、ポインターという基本的なデータ型があります。さらに、スライスとベクトル、および高度な用途向けの `any` 型と `typeid` 型が用意されています。

<a id="source-integers"></a>

## 整数

C3 には符号付き整数型と符号なし整数型があります。組み込みの符号付き整数型は `ichar`、`short`、`int`、`long`、`int128`、`iptr`、`sz` です。`ichar` から `int128` までのビット幅はいずれも 2 のべき乗で、型ごとに決まっています。`iptr` のビット幅は `void*` と同じで、`sz` のビット幅は、2 つのポインターの差の最大値を表すのに必要なビット数と同じです。各符号付き整数型には、対応する符号なし整数型 `char`、`ushort`、`uint`、`ulong`、`uint128`、`uptr`、`usz` があります。

| 型     | 符号付き | 最小値 | 最大値    | ビット幅 |
|--------|----------|--------|-----------|----------|
| ichar  | はい     | -128   | 127       | 8        |
| short  | はい     | -32768 | 32767     | 16       |
| int    | はい     | -2^31  | 2^31 - 1  | 32       |
| long   | はい     | -2^63  | 2^63 - 1  | 64       |
| int128 | はい     | -2^127 | 2^127 - 1 | 128      |
| iptr   | はい     | 環境依存 | 環境依存 | 環境依存 |
| sz     | はい     | 環境依存 | 環境依存 | 環境依存 |
| char   | いいえ   | 0      | 255       | 8        |
| ushort | いいえ   | 0      | 65535     | 16       |
| uint   | いいえ   | 0      | 2^32 - 1  | 32       |
| ulong  | いいえ   | 0      | 2^64 - 1  | 64       |
| uint128| いいえ   | 0      | 2^128 - 1 | 128      |
| uptr   | いいえ   | 0      | 環境依存   | 環境依存 |
| usz    | いいえ   | 0      | 環境依存   | 環境依存 |

64 ビットマシンでは、通常 `iptr` と `uptr`、`sz` と `usz` は `long` や `ulong` と同じく 64 ビットです。
32 ビットマシンでは一般に `int` と `uint` に相当します。

<a id="source-integer-constants"></a>

### 整数定数

数値定数は通常 `234` のように 10 進数で書きます。`int a = 0x42edaa02;` のように `0x` または `0X` を付けると 16 進数で書けます。8 進数には `0o` または `0O`、2 進数には `0b` を付けます。

読みやすくするため、`1_000_000` のように桁の間にアンダースコア `_` を入れることもできます。

```text
a = -2_000;
b = 0o770;
c = 0x7f7f7f;
```

10 進数の値は符号付きの `int` と見なされます。`int` に収まらない場合は、その値が収まる最小の符号付き型（`long` または `int128`）になります。

16 進数、8 進数、2 進数でも、値はまず `int` と見なされます。収まらない場合は、C と同じように `uint`、`long`、`ulong`、`int128`、`uint128` の順に試し、最初に収まる型になります。
したがって `0x7FFFFFFF` は `int`、`0x80000000` は `uint` です。

整数リテラルは、値が変換先の型に収まれば、浮動小数点リテラルや別の型の整数へ*暗黙に*変換できます。

<a id="source-constant-suffixes"></a>

### 定数の接尾辞

定数の型を指定するには、`(ulong)345` のように明示的にキャストするか、`345ul` のように整数の接尾辞を付けます。

次の整数の接尾辞を使えます。C と同様、接尾辞はリテラルが取り得る最小の型を表します。値が収まらなければ、次に幅の広い型を使います。16 進数、8 進数、2 進数の場合は、先に同じ幅の符号なし型を試します。

| 接尾辞 | 型 |
|--------|:--------|
| l      |    long |
| ll     |  int128 |
| u      |    uint |
| ul     |   ulong |
| ull    | uint128 |

接尾辞には大文字と小文字のどちらも使えます。

<a id="source-booleans"></a>

## 真偽値

`bool` の値は `true` または `false` です。真偽値の情報量は 1 ビットで、格納には 1 バイトを使います。

```c
bool b = true;
bool f = false;
```

<a id="source-character-literals"></a>

### 文字リテラル

文字リテラルは `''` で囲んだ値です。1 文字の場合は、その文字の ASCII 値として解釈されます。

2 文字、4 文字、8 文字の文字リテラルも使えます。それぞれ `ushort`、`uint`、`ulong` として解釈され、メモリに左から右へ並びます。このため、実際の値はターゲットの[エンディアン](https://en.wikipedia.org/wiki/Endianness)に依存します。

- `'C3'` のような 2 文字のリテラルは `ushort` に変換されます。
- `'TEST'` のような 4 文字のリテラルは `uint` に変換されます。
- `'FOOBAR11'` のような 8 文字のリテラルは `ulong` に変換されます。

4 文字のリテラルは [FourCC](https://en.wikipedia.org/wiki/FourCC) コードの配置に対応します。`Char32 smiley = '\U0001F603'` のような Unicode 文字もメモリ上に正しく配置されます。

<a id="source-floating-point-types"></a>

## 浮動小数点型

C3 には一般的な 2 つの浮動小数点型があり、`float` は 32 ビット、`double` は 64 ビットです。

<a id="source-floating-point-constants"></a>

### 浮動小数点定数

浮動小数点定数の精度は*少なくとも* 64 ビットです。整数定数と同様、読みやすくするために `_` を使えます。ただし、小数点や指数記号の直前・直後には置けません。

C3 の浮動小数点値は、10 進形式と 16 進形式のどちらでも書けます。指数記号には、10 進形式では `e` または `E`、16 進形式では `p` または `P` を使います。例は `-2.22e-21` と `-0x21.93p-10` です。

浮動小数点数の既定の型は `double` です。接尾辞で型を指定できます。

| 接尾辞       | 型         |
|--------------|-----------:|
| `f` *または* `F` | `float`  |
| `d` *または* `D` | `double` |

<a id="source-arrays"></a>

## 配列

[配列](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/)は `int[4]` のように `Type[size]` の形式で書きます。配列は同じ型の要素を複数並べた型です。たとえば `int[4]` は 4 つの `int` 値をまとめたものです。

初期化時に `Type[*]` と宣言すると、要素の数から長さを推論できて便利です。

```text
int[3] abc = { 1, 2, 3 }; // Explicit int[3]
int[*] bcd = { 1, 2, 3 }; // Implicit int[3]
```

<a id="source-slices"></a>

## スライス

[スライス](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/#source-slice)は `Type[]` の形式で書きます。スライスは値を保持する配列と異なり、元の配列やベクトルのデータを参照するビューです。

スライスには、参照先の配列を取得する `.ptr` と、スライスの長さ、つまり添字でアクセスできる要素数を取得する `.len` の 2 つのプロパティがあります。

通常は配列のアドレスを取るとスライスを取得できます。

```text
int[3] abc = { 1, 2, 3 };
int[] slice = &abc;       // A slice pointing to abc with length 3
```

セーフモードではスライスへの添字アクセスで範囲を検査するため、ポインターと長さを別々に渡す場合より安全です。

スライスの内部表現は、2 つのメンバーを持つ構造体です。
```text
struct SliceRaw
{
	void* ptr;
	sz len;
}
```
この定義は `std::core::runtime` モジュールにあります。

<a id="source-vectors"></a>

## ベクトル

[ベクトル](/docs/c3-lang/v0-8-6/ja/06-language-common/vectors/)は配列と似ており、`Type[<size>]` の形式で書きます。要素に使える型は整数、浮動小数点数、真偽値に限られます。配列と同様に、ワイルドカードを使ってベクトルのサイズを推論できます。

```text
int[<*>] a = { 1, 2 };
```

ベクトルはハードウェアの SIMD ベクトルに基づいており、算術演算を含め、すべての要素を並列に処理するさまざまな演算に対応します。

```text
int[<2>] b = { 3, 8 };
int[<2>] c = { 7, 2 };
int[<2>] d = b * c;    // d is { 21, 16 }
```

ベクトルの初期化とリテラルには配列と同じく `{ ... }` を使います。指示付き初期化ではスウィズル引数も使えます。

```text
int[<3>] v = { .xy = 3, .z = 100 }; // Same as { 3, 3, 100 }
```

<a id="source-string-literals"></a>

## 文字列リテラル

文字列リテラルは `String`、`char` と `ichar` の配列やスライス、`ichar*` と `char*` など、複数の型に変換できます。

文字列リテラルは C と同じく `" "` で囲んだテキストです。改行を表す `\n` などのエスケープシーケンスを使えます。文字列中の `"` は `\"` と書きます。

C3 では `` ` ` `` で囲む*生文字列*も使えます。生文字列は複数行にわたって書けます。内部ではエスケープが無効で、`` ` `` 自体を書くには同じ文字を 2 つ続けます。

```text
// Note: String is a typedef inline char[]
String three_lines =
`multi
line
string`;

String foo = `C:\foo\bar.dll`;
String bar = `"Say ``hello``"`;
// Same as
String foo = "C:\\foo\\bar.dll";
String bar = "\"Say `hello`\"";
```

<a id="source-modifying-string-literals"></a>

### 文字列リテラルの変更

C と同じく、文字列リテラルはゼロ終端の定数文字配列として格納されます。文字列リテラルをスライス（`String`、`char[]`）やポインター（`ZString`、`char*`）に代入すると、そのスライスやポインターは定数データを参照します。このデータは読み取り専用メモリに配置されることがあり、同じ内容のリテラル間で共有されることもあります。このデータへの書き込みは*未定義動作*です。

```text
String s = "AAA";
s[0] = 'B';      // Undefined behaviour
ZString z = "AAA";
z[0] = 'B';      // Undefined behaviour
```

文字列リテラルで配列を初期化すると、その配列には文字のコピーが入ります。配列自体が定数でなければ、他の配列と同じように変更できます。

```text
char[4] a = "AAA"; // { 'A', 'A', 'A', 0 }
a[0] = 'B';        // Ok, a is now "BAA"
char[*] b = "AAA"; // { 'A', 'A', 'A' }
b[0] = 'B';        // Ok
```

上の `b` のようにサイズが推論される配列の長さには、終端のゼロは*含まれません*。ゼロ終端の配列が必要なら、サイズを明示してください。文字列の末尾より後の要素はゼロになります。

`String` は `char[]` の [`typedef inline`](/docs/c3-lang/v0-8-6/ja/06-language-common/alias/#source-typedef-inline) で、必要に応じて `char[]` に暗黙に変換できます。

`ZString` は `char*` の [`typedef inline`](/docs/c3-lang/v0-8-6/ja/06-language-common/alias/#source-typedef-inline) です。`ZString` は C 互換のヌル終端文字列で、必要に応じて `char*` に暗黙に変換できます。

<a id="source-base64-and-hex-data-literals"></a>

## Base64 と 16 進データのリテラル

Base64 リテラルは、[Base64 でエンコードされた](https://en.wikipedia.org/wiki/Base64)データを含む文字列に接頭辞 `b64` を付けたものです。コンパイル時に `char` の配列に変換されます。

```text
// The array below contains the characters "Hello World!"
char[*] hello_world_base64 = b64"SGVsbG8gV29ybGQh";
```

対応する 16 進データリテラルでは、Base64 の代わりに 16 進文字列を変換します。

```text
// The array below contains the characters "Hello World!"
char[*] hello_world_hex = x"4865 6c6c 6f20 776f 726c 6421";
```
<a id="source-pointer-types"></a>

## ポインター型

ポインターは `Type*` の構文で書きます。ポインターは、1 つ以上の要素が格納されているメモリアドレスです。ポインターを重ねることもでき、`Foo*` はポインター、`Foo**` はポインターへのポインターになります。

ポインター型には、有効なアドレスを指さない空のポインターを表す特別なリテラル `null` があります。

<a id="source-void"></a>

### `void*`

`void*` は、任意のポインター型へ暗黙に変換できる特別なポインターです。`void` を指すという意味ではなく、どのポインター型にも対応するワイルドカードです。

<a id="source-printing-values"></a>

## 値の表示

値を表示するには `io::print`、`io::printn`、`io::printf`、`io::printfn` を使います。これらを使うには `std::io` モジュールをインポートします。

> **注記**
>
> 名前の末尾に `n` が付く出力関数は、表示後に改行を追加します。例ではこれらをよく使います。`print` と `printf` の使い方も同じです。

```text
import std::io; // Get the io functions.

fn void main()
{
    int a = 1234;
    ulong b = 0xFFAABBCCDDEEFF;
    double d = 13.03e-04;
    char[*] hex = x"4865 6c6c 6f20 776f 726c 6421";
    io::printn(a);
    io::printn(b);
    io::printn(d);
    io::printn(hex);
}
```

このプログラムを実行すると、次のように表示されます。

```
1234
71963842633920255
0.001303
[72, 101, 108, 108, 111, 32, 119, 111, 114, 108, 100, 33]
```

細かく出力を指定したいときは、`printf` と `printfn` で書式を指定できます。

```text
import std::io;
fn void main()
{
    int a = 1234;
    ulong b = 0xFFAABBCCDDEEFF;
    double d = 13.03e-04;
    char[*] hex = x"4865 6c6c 6f20 776f 726c 6421";
    io::printfn("a was: %d", a);
    io::printfn("b in hex was: %x", b);
    io::printfn("d in scientific notation was: %e", d);
    io::printfn("Bytes as string: %s", (String)&hex);
}
```

[標準の printf の書式指定](https://en.cppreference.com/w/c/io/fprintf)を使えます。C や C++ と異なり、`%d` に対して型を指定する必要はありません。`%d` で `int128` までの符号付き・符号なし整数を表示でき、`io::printf` は `%u` や `%lld` などに対応していません。`%s` は文字列を含む任意の型に使えます。

```text
import std::io;

enum Foo
{
    ABC,
    BCD,
    EFG,
}
fn void main()
{
    int a = 1234;
    uint128 b = 0xFFEEDDCC_BBAA9988_77665544_33221100;
    Foo foo = BCD;
    io::printfn("a: %s, b: %d, foo: %s", a, b, foo);
}
```

出力は次のとおりです。

```
a: 1234, b: 340193404210632335760508365704335069440, foo: BCD
```
