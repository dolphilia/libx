---
title: 別名
description: alias 文と typedef による型の定義
order: 30
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/alias.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>C3 0.8.6 では、この節の <code>typedef Foo = int;</code> に続く <code>Foo f = 0;</code> はコンパイル時に拒否されます。<code>(Foo)0</code> と明示的に変換するか、型の宣言に <code>@constinit</code> を付けます。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/attributes.md#constinit\">固定原典</a></p>","context":{"anchor":"source-typedef-types","label":"typedef で作る型"}}]
---

<a id="source-the-alias-statement"></a>

# `alias` 文

C3 の `alias` 文は、関数ポインター、識別子、型、モジュールに別の名前を付けるために使います。

<a id="source-defining-a-type-alias"></a>

## 型の別名を定義する

`alias <型の別名> = <型>` で型の別名を作ります。型の別名はユーザー定義型の命名規則に従い、大文字で始まり、少なくとも 1 文字の小文字を含む必要があります。

```text
alias CharPtr = char*;
alias Numbers = int[10];
```

C3 の関数ポインターには*別名が必要です*。構文は C と少し異なります。

```text
alias Callback = fn void(int a, bool b);
```

これは、値を返さず `int` と `bool` の 2 つの引数を取る関数へのポインター型に、別名を定義します。使用例を示します。

```text
Callback cb = &my_callback;
cb(10, false);
```

<a id="source-typedef-types"></a>

## typedef で作る型

`typedef` は新しい型を作ります。型の `alias` とは異なり、`typedef` で作った型と他の型との間には、どちらの向きにも暗黙の変換がありません。リテラルを基になる型に変換できる場合、そのリテラルは `typedef` で作った型にも変換できます。

`typedef` で作った型は新しい型なので、他のユーザー定義型と同じく固有のメソッドを持てます。

```text
typedef Foo = int;
Foo f = 0; // Valid since 0 converts to an int.
f = f + 1;
int i = 1;
// f = f + i Error!
f = f + (Foo)i; // Valid
```

<a id="source-typedef-inline"></a>

## typedef inline

各種 API と組み合わせるときには、`typedef` で作った型から基になる型*への*暗黙の変換を許し、基になる型*からの*暗黙の変換は許さないようにすると便利なことがあります。

この動作は、構造体のサブタイプを作るときに `inline` を使うのと同様です。

```text
typedef CString = char*;
typedef ZString = inline char*;

//...

CString cstr = "cstr";
ZString zstr = "zstr";

//...

// char* from_cstr = cstr;  // Error!
char* from_zstr = zstr;  // Valid!
```

<a id="source-function-and-variable-aliases"></a>

## 関数と変数の別名

`alias` は関数や変数の別名を作るためにも使えます。

構文は `alias <別名> = <元の識別子>` です。

```text
fn void foo() { ... }
int foo_var;

alias bar = foo;
alias bar_var = foo_var;

fn void test()
{
  // These are the same:
  foo();
  bar();

  // These access the same variable:
  int x = foo_var;
  int y = bar_var;
}
```

<a id="source-module-aliases"></a>

#### モジュールの別名

`alias` でモジュールに別名を付けると、修飾名を短く書けます。

```text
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
> 他の別名と異なり、モジュールの別名は既定で `@local` です。現在のモジュールセクション内でのみ見えます。

<a id="source-using-alias-to-create-generic-types-functions-and-variables"></a>

## `alias` でジェネリックな型、関数、変数を作る

パラメーター化された型の別名を作るには `alias` の使用が推奨されます。`alias` は、パラメーター化された関数や変数にも使えます。

```text
import generic_foo;

// Parameterized function aliases
alias int_foo_call = generic_foo::foo_call {int};
alias double_foo_call = generic_foo::foo_call {double};

// Parameterized type aliases
alias IntFoo = Foo {int};
alias DoubleFoo = Foo {double};

// Parameterized global aliases
alias int_max_foo = generic_foo::max_foo {int};
alias double_max_foo = generic_foo::max_foo {double};
```

別名自体をジェネリックとして宣言することもできます。その場合は、別名の後ろにパラメーターリストを置きます。

```text
alias Pair<Type> = Type[2];

Pair{int} coords = { 10, 20 };
Pair{double} point = { 1.5, 2.5 };
```

<a id="source-conditional-aliases"></a>

## 条件付きの別名

コンパイル時に評価する三項演算式を使って、別名の参照先を条件で選べます。たとえば、`$feat(...)` の結果に基づいて選べます。

```text
alias FileHandle = $feat(WIN32) ? Win32Handle : PosixHandle;
alias open_file = $feat(WIN32) ? win32_open : posix_open;
```

三項演算子の条件はコンパイル時に評価され、選ばれた分岐が別名の参照先になります。

<a id="source-function-pointer-default-arguments-and-named-parameters"></a>

## 関数ポインターのデフォルト引数と名前付き引数

関数ポインターの別名にはデフォルト引数を指定できます。関数自体のデフォルト引数と一致する必要はなく、関数ポインターか関数自体の一方だけにデフォルト引数があっても構いません。関数を直接呼ぶと関数自体のデフォルト引数が使われ、関数ポインターを通じて呼ぶとその別名のデフォルト引数が使われます。

同様に、関数ポインターを通じて呼び出すときは、名前付き引数も別名の定義に従います。

```text
alias TestFn = fn void(int y = 123);

fn void test(int x = 5)
{
    io::printfn("X = %d", x);
}

fn void main()
{
    TestFn test2 = &test;
    test();         // Prints X = 5
    test2();        // Prints X = 123
    test(x: 3);     // Prints X = 3
    test2(y: 4);    // Prints X = 4
}
```
