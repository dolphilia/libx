---
title: 命名規則
description: 識別子の命名規則と推奨するC3コードスタイル
order: 15
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/naming.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

C3 は曖昧さを減らし、ツールによる構文解析を容易にするため、比較的厳格な命名規則を採用しています。

識別子に使える文字は基本的に a〜z、A〜Z、0〜9、`_` です。先頭に数字は使えません。識別子の長さは127文字までです。

モジュールパスの各部分は31文字まで、パス全体は63文字までです。

<a id="source-structs-unions-enums-typedefs-and-aliases"></a>

### 構造体・共用体・列挙型・typedef・alias

すべてのユーザー定義型の名前は、先頭の任意の `_` を除いて A〜Z で始まり、小文字を少なくとも1文字含まなければなりません。`Bar`、`_T_i12`、`TTi` は有効です。`_1`、`bAR`、`BAR` は無効です。C との互換性のために、`cname` 属性で外部名を指定できます。

```text
struct Foo @cname("foo")
{
    int x;
    Bar bar;
}

union Bar
{
    int i;
    double d;
}

enum Baz
{
    VALUE_1,
    VALUE_2
}
```

<a id="source-variables-and-parameters"></a>

### 変数と仮引数

グローバル定数を除き、すべての変数や仮引数の名前は、先頭の任意の `_` を除いて a〜z で始まります。`___a`、`fooBar`、`_test_` は有効です。`_`、`_Bar`、`X` は無効です。

```text
int theGlobal = 1;

fn void foo(int x)
{
    Foo foo = getFoo(x);
    theGlobal++;
}
```

<a id="source-global-constants"></a>

### グローバル定数

グローバル定数の名前は、先頭の任意の `_` を除いて A〜Z で始まります。`_FOO2`、`BAR_FOO`、`X` は有効です。`_`、`_bar`、`x` は無効です。

```text
const int A_VALUE = 12;
```

<a id="source-enum-members-faults"></a>

### 列挙型のメンバーと fault

`enum` のメンバーと `excuse` で定義した fault には、グローバル定数と同じ命名規則が適用されます。

```text
enum Baz
{
    VALUE_1,
    VALUE_2
}

excuse OOPS, LOTS_OF_OOPS;
```

<a id="source-struct-union-members"></a>

### 構造体・共用体のメンバー

構造体と共用体のメンバーには、変数と同じ命名規則が適用されます。

<a id="source-modules"></a>

### モジュール

モジュール名には a〜z、0〜9、`_` を使えます。大文字は使えません。

```
module foo;
```

<a id="source-functions-and-macros"></a>

### 関数とマクロ

関数やマクロの名前は、先頭の任意の `_` を除いて a〜z で始まります。

```text
fn int anotherFunction()
{
}

macro justDoIt(x)
{
    justDo(x);
}
```

<a id="source-c3-recommended-code-style"></a>

## 推奨する C3 コードスタイル

C3 は特定の命名スタイルを必須にしていません。標準ライブラリでは一定の慣習を使っており、公式バインディングや標準ライブラリへの貢献でも、その慣習に従うことを推奨します。

```text
alias MyInt = int;    // Types use PascalCase
struct SomeStructType
{
    int a_field;      // Members use snake_case
    double foo_baz;
}
int some_global = 1;  // Globals use snake_case
fn void some_function(int a_param) // Functions and parameters use snake_case
{
    int foo_bar = 4;  // Locals use snake_case
}
// Methods use snake_case, and the first parameter is usually called "self"
fn void SomeStructType.call_me(self, int a)
{
    some_function(self.a_field + a);
}
// Macros use snake_case
macro @some_macro(a)
{
    return a + a;
}
const MY_FOO = 123; // Constants use SCREAMING_SNAKE_CASE
```

命名スタイルをまとめると、次のようになります。

1. 型には `PascalCase` を使います。
2. 定数には `SCREAMING_SNAKE_CASE` を使います。
3. その他には `snake_case` を使います。

波括弧の置き方にはさまざまな意見があります。C3 の標準ライブラリでは Allman 形式を使います。

```text
fn int allman(int foo)
{
    if (foo > 2)
    {
        foo++;
    }
    else
    {
        foo *= foo;
    }
    return foo;
}
```

標準ライブラリおよび公式バインディングのリポジトリである vendor の外で C3 コードを書く場合は、Allman または K&R 形式を推奨します。

```text
fn int k_and_r(int foo)
{
    if (foo > 2) {
        foo++;
    } else {
        foo *= foo;
    }
    return foo;
}
```

C3 の標準ライブラリや vendor に貢献する場合、字下げにはタブ、字下げ以外の整形には空白を使います。
