---
title: C との相互運用
description: C と C3 の相互呼び出しとライブラリのリンク
order: 26
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/cinterop.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>C の仮引数 <code>int b[4]</code> は <code>int*</code> に調整されます。固定長配列へのポインター <code>int[4]*</code> に対応する C の宣言は <code>int (*b)[4]</code> です。この2通りの宣言を clang と C3 0.8.6 で相互呼び出しして確認しました。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/cinterop.md#gotchas\">固定原典</a></p>","context":{"anchor":"source-gotchas","label":"注意点"}}]
---

C3 は C の ABI と互換です。特別な処理を加えなくても、C3 から C を、C から C3 を呼び出せます。C の関数を手軽に呼ぶには、先頭に `extern` を付けて C3 の関数として宣言します。その関数がリンクされていれば呼び出せます。

```text
extern fn void puts(char*); // C "puts"

fn void main()
{
    // This will call the "puts"
    // function in the standard c lib.
    puts("Hello, world!"); 
}
```

関数や変数の外部名と異なる識別子を C3 のコード内で使うには、`@cname` 属性を指定します。

```text
extern fn void foo_puts(char*) @cname("puts"); // C "puts"

fn void main()
{
    foo_puts("Hello, world!"); // Still calls C "puts"
}
```

macOS での先頭のアンダースコアなど、プラットフォーム固有のシンボル名の装飾を付けずに正確なシンボル名を指定するには、`@cname` の代わりに [`@asmname`](/docs/c3-lang/v0-8-6/ja/06-language-common/attributes/#source-asmname) を使います。

C から C3 の関数を外部名で利用できます。C 側の使い方に合わせるには、外部名を `@cname` や名前付きの `@export` で明示すると便利です。

```text
module foo;
fn int square(int x) @export // @export ensures external visibility
{
    return x * x;
}

fn int square2(int x) @export("square")
{
    return x * x;
}
```

C からは次のように呼び出します。

```c
extern int square(int);
int foo_square(int) __attribute__ ((weak, alias ("foo__square")));

void test()
{
    // This would call square2
    printf("%d\n", square(11));

    // This would call square
    printf("%d\n", foo_square(11));
}
```

<a id="source-linking-static-and-dynamic-libraries"></a>

## 静的ライブラリと動的ライブラリのリンク

ライブラリの種類や OS に応じて `foo.a`、`foo.so`、`foo.obj` などがあれば、コマンドラインに `-l foo` を追加するか、プロジェクトファイルの `linked-libraries` に追加します。例は `"linked-libraries" = ["foo"]` です。

ライブラリの検索パスを追加するには、コマンドラインで `-L <directory>` を使うか、プロジェクトファイルで `linker-search-paths` を指定します。例は `"linker-search-paths" = ["../mylibs/", "/extra-libs/"]` です。

<a id="source-gotchas"></a>

### 注意点

- C からビット構造体を使うと、その格納型として見えます。
- C のビットフィールドは、ターゲットプラットフォームごとに正しい配置を持つ C3 のビット構造体へ手動で変換する必要があります。
- C では列挙型が `CInt` と同じサイズであると想定します。
- C3 の整数型のサイズは固定なので、`int` と `CInt` のサイズが同じとは限りません。ただし、実際の 32 ビットや 64 ビットのマシンでは、C と C3 とで通常サイズが異なるのは `long` だけです。
- C と同じアトミック型は C3 ではサポートされません。
    - C3 にはジェネリックな Atomic 型が用意されています。
- C のような型*修飾子* `volatile` と `const` はありません。
    - C3 では `const` で[グローバル定数](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/naming/#source-global-constants)を宣言できます。
    - `volatile` 型修飾子に代わるものとして、標準ライブラリの `@volatile_load` と `@volatile_store` マクロがあります。
- C3 のように配列を値渡しするときは、配列をメンバーに持つ構造体の値渡しとして表します。
- C3 の固定長配列は、C と異なりポインターに自動変換されません。
    - 配列引数を持つ C の関数を C3 で定義する場合は、配列型をポインターに置き換えます。たとえば `void test(int[] a)` は `extern fn void test(int* a)` になります。`void test2(int[4] b)` のようにサイズを指定した配列を使う関数では、`extern fn void test2(int[4]* b);` のようにサイズ付き配列へのポインターに置き換えます。
    - 配列へのポインターは常に先頭要素へのポインターに暗黙に変換できます。たとえば `int[4]*` は `int*` に暗黙に変換できます。
- `@export` を付けた C3 関数の名前には、既定でモジュールの名前空間が付きます。C から使う関数を `@export` でエクスポートする場合は、`fn void myfunc() @export("myfunc") { ... }` のように明示的な外部名を指定してください。
