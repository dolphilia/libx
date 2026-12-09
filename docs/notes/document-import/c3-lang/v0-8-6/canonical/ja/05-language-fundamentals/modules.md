---
title: モジュール
description: モジュール
order: 14
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/modules.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>親モジュールを暗黙に参照できる場合も、シンボルの可視性規則は適用されます。C3 0.8.6 では、子モジュールから親の <code>@private</code> 関数に直接アクセスする例はコンパイル時に拒否されます。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/modules.md#visibility\">固定版の可視性の説明</a></p>","context":{"anchor":"source-implicit-imports","label":"暗黙のインポート"}}]
---

C3 は関数、型、変数、マクロを、モジュールと呼ばれる名前空間にまとめます。ビルド時は、すべての C3 ファイルの先頭に `module` キーワードでモジュールを指定する必要があります。ファイルを単独でコンパイルするときは、モジュール宣言を省略できます。その場合はファイル名を小文字にし、無効な文字をアンダースコア（`_`）に置き換えたものをモジュール名と見なします。

モジュールは、たとえば次のように複数のファイルで構成できます。

`file_a.c3`

```text
module foo;

/* ... */
```

`file_b.c3`

```text
module foo;

/* ... */
```

`file_c.c3`

```text
module bar;

/* ... */
```

ここでは `file_a.c3` と `file_b.c3` は同じモジュール **foo** に属し、`file_c.c3` は **bar** に属します。

<a id="source-details"></a>

## モジュールの詳細

C3 のモジュールには次の規則があります。

- モジュールの入れ子の深さに制限はありません。たとえば `module foo::bar::baz;` は、モジュール `foo` のサブモジュール `bar` の下にサブモジュール `baz` を作ります。
- モジュール名に使えるのは小文字の英字と数字で、アンダースコア `_` も使えます。
- モジュール名は 31 文字までです。
- モジュールは複数ファイルに分けて記述できます。
- 1 ファイルに複数のモジュール宣言を記述できます。
- 個々のモジュール宣言による区切りを*モジュールセクション*と呼びます。

<a id="source-importing-modules"></a>

## モジュールのインポート

モジュールをインポートするには `import` 文を使います。通常はサブモジュールも*再帰的にインポート*されます。モジュールは親モジュールやサブモジュールのシンボルをインポートせずに使えます。同じ親を持つ別のモジュールを使うには、そのモジュールをインポートする必要があります（[暗黙のインポート](#source-implicit-imports)を参照）。

`foo.c3`

```text
module some::foo;
fn void test() {}
```

`bar.c3`

```text
module bar;
import some;
// import some::foo; <- not needed, as it is a sub module to "some"
fn void test()
{
    foo::test();
    // some::foo::test() also works.
}
```

名前が曖昧になる場合は、完全なパスを使って識別できます。

`abc.c3`

```text
module abc;
struct Context
{
    int a;
}
```

`de.c3`

```text
module de;
struct Context
{
    void* ptr;
}
```

`test.c3`

```text
module test1;
import de, abc;
// Context c = {} <- ambiguous
abc::Context c = {};
```

<a id="source-implicit-imports"></a>

## 暗黙のインポート

モジュールの仕組みでは、以下も暗黙にインポートされます。

1. `std::core` モジュールと、そのサブモジュール。
2. 親モジュールとサブモジュール。これらのシンボルはインポート文を書かなくても見えます。たとえば、`foo::abc` は `foo` と `foo::abc::x` のシンボルを使え、`foo` も `foo::abc` のシンボルを使えます。同じ親を持つ別のモジュールは見えないので、`foo::abc` が `foo::cde` を使うには `import foo::cde;` が必要です。

<a id="source-visibility"></a>

## 可視性

同じモジュールのファイルは、グローバル宣言の名前空間を共有します。既定ではシンボルは他のすべてのモジュールから見えます。
シンボルをモジュール内からだけ見えるようにするには、`@private` 属性を使います。

```text
module foo;

fn void init() { .. }

fn void open() @private { .. }
```

この例では、他のモジュールは `foo` をインポートすると `init()` を使えます。`open()` は `private` に指定しているため、`foo` モジュール内のファイルだけが使えます。

可視性をさらに制限することもできます。`@local` は `@private` と同様に働き、見える範囲をそのローカルな文脈だけに限定します。

```text
// File foo.c3
module foo;
fn void abc() @private { }
fn void de() @local { }

// File foo2.c3
module foo;
fn void test()
{
    abc(); // Access of private in the same module is ok
    // de(); <- Error: function is local to foo.c3
}
```

<a id="source-overriding-symbol-visibility-rules"></a>

## シンボルの可視性規則の上書き

`import <module> @public` を使うと、別のモジュールの非公開シンボルにアクセスできます。他の多くのモジュールシステムでは可視性の規則が階層的です。`import @public` では、厳格な階層規則を設けずに、用途に応じて可視性を調整できます。

たとえば、ライブラリに `mylib::net` と `mylib::file` という 2 つのモジュールがあり、どちらも共通の `mylib::internals` モジュールの関数と型を使うとします。この 2 つは `import mylib::internals @public` で、そのモジュールの非公開の関数や型にアクセスします。ライブラリの利用者には `mylib::internals` モジュールの存在が見えませんが、ライブラリ内部では共通の依存先として使えます。

簡単な例を示します。

```text
// File a.c3
module a;

fn void a_function() @private { ... }

// File b.c3
module b;

fn void b_function() @private { ... }

// File c.c3
module c;
import a;
import b @public;

fn void test()
{
    // Error! a_function() is private
    a::a_function();

    // Allowed since `import b @public` allowed `b`
    // to "public" in this context.
    b::b_function();
}
```

*注記。`@local` による可視性は、`@public` を付けたインポートで上書きできません。*

<a id="source-changing-the-default-visibility"></a>

## 既定の可視性の変更

通常のモジュールでは、グローバル宣言は既定で公開されます。可視性を変更するには、モジュール名の後ろに `@private` または `@local` を指定します。同じセクションにあるすべての宣言に適用されます。

```text
module foo @private;

fn void ab_private() { ... } // Private

module foo;

fn void ab_public() { ... } // Public

module bar;
import foo;

fn void test()
{
    foo::ab_public(); // Works
    // foo::ab_private(); <- Error, private method
}
```

既定の可視性が `@private` または `@local` の場合は、`@public` で個々の宣言を公開できます。

```text
module foo @private;

fn void ab_private() { ... }        // Private
fn void ab_public() @public { ... } // Public
```

<a id="source-linker-visibility-and-exports"></a>

## リンカーからの可視性とエクスポート

関数やグローバル変数に `extern` を付けると、後でリンクされるものと見なされます。`extern` 関数には本体を記述できず、グローバル変数には初期化式を記述できません。

`@export` 属性は、静的ライブラリや動的ライブラリを作成するときに関数を明示的にエクスポートします。関数のリンカーでの名前を変更することもできます。

<a id="source-using-functions-and-types-from-other-modules"></a>

## 他のモジュールの関数や型を使う

同じモジュールの関数、マクロ、定数、変数、型には、原則として名前空間の接頭辞は不要です。インポートしたモジュールには次の規則が適用されます。

1. 関数、マクロ、定数、変数には、*少なくとも*モジュール名またはサブモジュール名を付けます。
2. 型には、名前が曖昧な場合を除いてモジュール名は不要です。
3. 名前が曖昧な場合は、シンボルを一意に識別できる階層までモジュール名を付けます。

```text
// File a.c3

module a;

struct Foo { ... }
struct Bar { ... }
struct TheAStruct { ... }

fn void a_function() { ... }

// File b.c3

module b;

struct Foo { ... }
struct Bar { ... }
struct TheBStruct { ... }

fn void b_function() { ... }

// File c.c3
module c;
import a, b;

struct TheCStruct { ... }
struct Bar { ... }

fn void c_function() { ... }

fn void test()
{
    TheAStruct stA;
    TheBStruct stB;
    TheCStruct stC;
    // Name required to avoid ambiguity;
    b::Foo stBFoo;
    // Will always pick the current module's
    // name.
    Bar bar;
    // Namespace required:
    a::a_function();
    b::b_function();
    // A local symbol does not require it:
    c_function();
}
```

よくある場合の規則は、次のようにまとめられます。

> 型には接頭辞を付けません。関数、変数、マクロ、定数にはサブモジュール名を接頭辞として付けます。

<a id="source-module-sections"></a>

## モジュールセクション

1 つのファイルに複数のモジュール宣言を記述できます。同じモジュールをそのファイル内で再度宣言することもできます。たとえば次のように使えます。

```text
// File foo.c3
module foo;
fn int hello_world()
{
    return my_hello_world();
}

module foo @private;
import std::io;         // The import is only visible in this section.
fn int my_hello_world() // @private by default
{
    io::printn("Hello, world\n");
    return 0;
}

module foo @test;
fn void test_hello() // @test by default
{
    assert(hello_world() == 0);
}
```

<a id="source-versioning-and-dynamic-inclusion"></a>

## バージョン管理と動的な取り込み

*注記。この機能は大幅に変わる可能性があります。*

*動的*ライブラリを取り込むときは、存在しない可能性がある関数やグローバル変数を扱えます。そのために `@dynamic` 属性を使います。

ライブラリの例は次のとおりです。

`dynlib.c3i`

```text
module dynlib;
fn void do_something() @dynamic(4.0)
fn void do_something_else() @dynamic(0, 5.0)
fn void do_another_thing() @dynamic(0, 2.5)
```

動的ライブラリをインポートし、基準バージョンを 4.5、最小バージョンを 3.0 に設定すると、次のようになります。

`test.c3`

```text
import dynlib;
fn void test()
{
    if (@available(dynlib::do_something))
    {
        dynlib::do_something();
    }
    else
    {
        dynlib::do_something_else();
    }
}
```

この例では、`do_something` を利用できれば、つまり動的ライブラリが 4.0 以上であればそれを実行し、利用できなければ `do_something_else` に切り替えます。

コンパイル時点で利用できないものを条件付きで追加しようとすると、コンパイルエラーになります。

```text
if (@available(dynlib::do_another_thing))
{
    // Error: This function is not available with 3.0
    dynlib::do_another_thing();
}
```

バージョンを指定せずに動的に読み込むこともできます。

`maybe_dynlib.c3i`

```text
module maybe_dynlib;
fn void testme() @dynamic;
```

`test2.c3`

```text
import maybe_dynlib;
fn void testme2()
{
    if (@available(maybe_dynlib::testme))
    {
        dynlib::testme();
    }
}
```

この方法を使うと、対応するプラットフォームで、必要に応じて動的ライブラリを読み込めます。

<a id="source-textual-includes"></a>

## テキストのインクルード

<a id="source-include"></a>

### `$include`

ファイル全体を取り込むには、`$include` 関数を使います。インクルードは最上位でのみ有効です。

ファイル `Foo.c3`
```text
module foo;

$include("Foo.x");

fn void test()
{
    io::printf("%d", testX(2));
}
```

ファイル `Foo.x`
```text
fn testX(int i)
{
    return i + 1;
}
```

コンパイル時には、`Foo.c3` に次の内容を書いた場合と同じように扱われます。

```text
module foo;

fn testX(int i)
{
    return i + 1;
}

fn void test()
{
    io::printf("%d", testX(2));
}
```

インクルードには絶対パスまたは相対パスを使えます。相対パスは常に、インクルードを記述したソースファイルからの相対パスです。

使用するには `--trust` オプションで、コンパイラーの**信頼レベル**を 2 以上に設定する必要があります。コマンドラインでは `--trust=include` または `--trust=full` を指定します。

<a id="source-exec"></a>

### `$exec`

`$include` と似た機能に `$exec` があります。`$exec` は、外部プログラムの出力をテキストとして取り込みます。

次に例を示します。
```text
import std::io;

// On Linux or MacOS this will insert 'String a = "Hello world!";'
$exec("echo", { "String a = \\\"Hello world!\\\"\\;" });

fn void main()
{
	io::printn(a);
}
```

`$exec` には 1 個から 3 個の引数を渡せます。

- `command` / `scriptname`（`String`）
- `args`（`String[]`）。コマンドやスクリプトにコマンドラインで渡す引数。
- `stdin`（`String`）。コマンドやスクリプトが標準入力から読めるテキスト。

`$exec` を使うには**完全な信頼レベル**が必要です。コマンドラインで `--trust=full` を指定すると有効になります。

プロジェクトでは、`$exec` の既定の実行ディレクトリは `/scripts` です。プロジェクト外のビルドではカレントディレクトリが使われます。

<a id="source-exec-scripting"></a>

#### `$exec` によるスクリプト実行

`$exec` のスクリプトモードでは、1 つ以上の C3 ファイルをその場でコンパイルして実行できます。

```c
import std::io;

// Compile foo.c3 and bar.c3 in the /scripts directory, invoke the resulting binary
// with the argument 'test'
$exec("foo.c3;bar.c3", { "test" });

fn void main()
{
	...
}
```

<a id="source-non-recursive-imports"></a>

## 非再帰インポート

場合によっては、モジュールだけをインポートし、サブモジュールは含めないようにします。不要な名前の衝突が生じる場面では役立ちますが、通常は使いません。

非再帰インポートの構文は `import <module_name> @norecurse;` です。次に例を示します。
```text
// Non-recursive import
import mylib @norecurse;

// Normal import
import mylib;
```

たとえば、`my_code` に `mylib` だけをインポートし、`submod` は含めない場合です。

```text
my_code
└── mylib
    └── submod
```

```text
module mylib;
import std::io;
fn void only_want_this()
{
    io::printn("only_want_this");
}

module mylib::submod;
import std::io;
fn void undesired_fn()
{
    io::printn("undesired_fn");
}

module my_code;
// Using Non-recursive import undesired_fn not found
import mylib @norecurse;

// Using Recursive import undesired_fn is found
// import mylib;

fn void main()
{
    mylib::only_want_this();
    submod::undesired_fn(); // This should error
}
```

> **注記**
>
> 1 行で複数のモジュールをインポートできます。
> ```text
> import lib1, lib2;
> ```
> `@norecurse` は個々のインポートに適用できます。
>
> ```text
> import lib1 @norecurse, lib2;
> ```
> この例で非再帰的にインポートされるのは `lib1` だけです。`lib2` は通常どおり再帰的にインポートされます。

<a id="source-module-aliasing"></a>

## モジュールの別名

深い階層のモジュールパスを扱うときは、`alias` を使って修飾名を短くできます。

```text
module myapp;
import std::math::geometry::bounding_box;

alias bb = module std::math::geometry::bounding_box;

fn void main()
{
    // Without the alias, path-shortening already allows:
    bounding_box::BoundingBox{int} a;

    // The alias provides an even shorter custom name:
    bb::BoundingBox{int} b;
}
```

修飾名の式でモジュールパスを書く位置には、モジュールの別名を使えます。

> **注記**
>
> 他の別名と異なり、モジュールの別名の既定の可視性は `@local` です。現在のモジュールセクション内でのみ見えます。
