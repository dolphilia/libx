---
title: 式
description: 式の評価順序、複合リテラル、定数式とバイナリデータ
order: 13
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/expressions.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-temporary-address"></a>

## 一時オブジェクトのアドレス

式の動作はおおむね C と同じです。C3 では一時オブジェクトのアドレスも取得でき、その場合は `&` の代わりに演算子 `&&` を使います。

したがって、次のコードは有効です。

```text
fn void test(int* x) { ... }

test(&&1);

// In C:
// int x = 1;
// test(&x);
```

`&&` で作ったポインターは現在の関数が終了するまで有効です。関数から返した後は安全に使用できないため、このポインターを関数の戻り値にしてはいけません。

<a id="source-well-defined-evaluation-order"></a>

## 式の評価順序

式の評価順序は次のとおりです。

1. 二項演算式は左から右に評価します。
2. 代入は右から左に行います。そのため `a = a++` では `a` の値は変わりません。
3. 呼び出しの引数は仮引数の順に評価します。

<a id="source-compound-literals"></a>

## 複合リテラル

C3 は C と同様に複合リテラルを使えます。

```text
struct Foo
{
    int a;
    double b;
}

fn void test1(Foo x) { ... }

...

test1((Foo){ 1, 2.0 });
```

配列も同じ構文に従います。

```text
fn void test2(int[3] x) { ... }

...

test2((int[3]){ 1, 2, 3 });
```

型を推論できる場合は、その書き方が推奨されます。上の例は次のようになります。

```text
test1({ 1, 2.0 });
test2({ 1, 2, 3 });
```

一時オブジェクトのアドレスには `&&`、通常の変数には `&` を使います。これにより、次のように記述できます。

[スライス](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/#source-slice)を渡す場合

```text
fn void test(int[] y) { ... }

// Using &&
test(&&(int[3]){ 1, 2, 3 });

// Explicitly slicing:
test(((int[3]){ 1, 2, 3 })[..]);

// Using a slice directly as a temporary:
test((int[]){ 1, 2, 3 });

// Same as above but with inferred type:
test({ 1, 2, 3 });
```

[配列](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/)へのポインターを渡す場合

```text
fn void test1(int[3]* z) { ... }
fn void test2(int* z) { ... }

test1(&&(int[3]){ 1, 2, 3 });
test2(&&(int[3]){ 1, 2, 3 });
```

<a id="source-constant-expressions"></a>

## 定数式

C3 では、すべての*定数式*がコンパイル時に計算されます。次は定数式です。

1. `null` リテラル。
2. 真偽値、浮動小数点数、整数のリテラル。
3. 定数式を使った算術演算の結果。
4. `$` で始まるコンパイル時変数。
5. 定数式で初期化されるグローバル定数。
6. コードを生成せず、定数式だけを使うマクロの結果。
7. 定数式を真偽値型、浮動小数点型、整数型のいずれかにキャストした結果。
8. 文字列リテラル。
9. 定数値を含む初期化子のリスト。

次の例は定数式に含まれません。

1. `null` リテラル以外のポインター。定数式から得られたポインターも含みます。
2. キャストの結果。ただし、定数式を数値型にキャストした場合を除きます。
3. 複合リテラル。値が定数式でも対象外です。

<a id="source-including-binary-data"></a>

## バイナリデータを含める

`$embed(...)` を使うと、ファイルの内容を定数のバイト配列としてコンパイルに取り込めます。

```text
char[*] my_image = $embed("my_image.png");
```

`$embed` の結果は文字列リテラルに似た動作をし、`char*`、`void*`、`char[]`、`char[*]`、`String` に暗黙に変換できます。

<a id="source-limiting-length"></a>

##### 長さを制限する

省略可能な第2引数で、取り込む内容の長さを制限できます。

```text
char[4] my_data = $embed("foo.txt", 4);
```

<a id="source-failure-to-load-at-compile-time-and-defaults"></a>

##### コンパイル時に読み込めなかった場合と既定値

通常、ファイルを取り込めなければコンパイル時エラーになります。ファイルがある場合だけ取り込むには、代入の左辺を [Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional) として宣言します。

```text
char[]? my_image = $embed("my_image.png");
```

画像がなければ、`my_image` は `io::FILE_NOT_FOUND~` を含む Optional になります。

この仕組みを使い、[`??` で既定値を指定する](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-advanced/#source-return-a-default-value-if-optional-is-empty)こともできます。

```text
char[] my_image = $embed("my_image.png") ?? DEFAULT_IMAGE_DATA;
```
