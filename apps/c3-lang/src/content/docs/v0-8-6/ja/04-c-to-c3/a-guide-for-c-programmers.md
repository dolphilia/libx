---
title: C プログラマー向けガイド
description: C のコードを C3 に移すための入門
order: 8
categoryOrder: 4
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/c-to-c3/a-guide-for-c-programmers.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>同じ参照版の「契約」では、書き込み制限に @param の [in] と [&amp;in] を使うと説明しています。事後条件の指定には @ensure を使います。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/contracts.md#parameter-annotations\">固定版の契約</a></p>","context":{"anchor":"source-removal-of-the-const-type-qualifier","label":"型修飾子としての const の廃止"}}]
---

<a id="source-overview"></a>

## 概要

このガイドは、すでに C を使っているプログラマー向けです。

構文と、一部の言語仕様が C3 でどう変わるかを説明します。C のコードを読んで、手作業で C3 に置き換えるときに使えます。

<a id="source-functions"></a>

## 関数

関数の宣言は C と同様ですが、先頭に `fn` を付けます。

```c
// C:
int foo(Foo *b, int x, void *z) { ... }
```

```text
// C3
fn int foo(Foo* b, int x, void* z) { ... }
```

名前付き引数と既定の引数を含む詳しい説明は、[関数](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/functions/)を参照してください。

<a id="source-calling-c-functions"></a>

### C の関数を呼び出す

`extern` で関数や変数を宣言すると、C3 からアクセスできます。

```text
// To access puts:
extern fn int puts(char*);
...
puts("Hello world");
```

現時点でリンカーに自動で渡されるのは C の標準ライブラリだけです。他のライブラリをリンクするには、コンパイラに明示的に指定します。

C3 コード内で、関数や変数に外部名とは別の識別子を使うには、`@cname` 属性を使います。

```text
extern fn int _puts(char* message) @cname("puts");
...
_puts("Hello world"); // <- calls the puts function in libc
```

<a id="source-new-macro-system"></a>

## マクロの仕組み

C3 には C のマクロに代わる独自のマクロの仕組みがあります。

詳しくは[意味を持つマクロ](/docs/c3-lang/v0-8-6/ja/07-generic-programming/macros/)を参照してください。

<a id="source-identifiers"></a>

## 識別子

<a id="source-naming-standards"></a>

### 命名規則

C3 の文法を簡潔に保つため、命名規則は厳格に適用されます。

```text
// Starting with uppercase and followed somewhere by at least
// one lower case is a user defined type:
Foo x;
M____y y;

// Starting with lowercase is a variable or a function or a member name:

x.myval = 1;
int z = 123;
fn void fooBar(int x) { ... }

// Only upper case is a constant or an enum value:

const int FOOBAR = 123;
enum Test
{
    STATE_A,
    STATE_B
}
```

<a id="source-variable-declaration"></a>

## 変数宣言

<a id="source-multiple-declarations-are-restricted"></a>

### 複数宣言の制限

C3 では、初期化を伴う複数の変数をまとめて宣言できません。

```c
// C
int a, b = 4; // Not allowed in C3
```

```text
// C3
int a;
int b = 4;
```

条件式の中では、特別な形式で複数の変数を宣言できます。それぞれの型を指定する必要があります。

```text
for (int i = 0, int j = 1; i < 10; i++, j++) 
{  
    io::printfn("%d %d", i, j);
}
```

<a id="source-zero-initialization-by-default"></a>

### 既定のゼロ初期化

C ではグローバル変数が暗黙にゼロ初期化され、ローカル変数は初期化されません。C3 では、グローバル変数とローカル変数の両方を既定でゼロ初期化します。`@noinit` 属性を使うと、C と同様に、変数の値を明示的に未定義のままにできます。

```c
// C
int a = 0;
int b;
```

```text
// C3
int a;
int b @noinit;
```

<a id="source-removal-of-the-const-type-qualifier"></a>

### 型修飾子としての const の廃止

`const` は実際に定数となる変数にだけ使います。関数が入力の仮引数を変更しないことは、専用の[事後条件](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)で示します。

```text
<*
 This function ensures that foo is not changed in the function.
 @param [in] foo
 @param [out] bar
*>
fn void test(Foo* foo, Bar* bar)
{
    bar.y = foo.x;
    // foo.x = foo.x + 1 - compile time error, can't write to 'in' param.
    // int x = bar.y     - compile time error, can't read from an 'out' param.
}
```

<a id="source-expressions"></a>

## 式

<a id="source-bit-operator-precedence-changed"></a>

### ビット演算子の優先順位

ビット演算子は加減算の `+`・`-` と比較演算子より優先されます。たとえば `a & b == c` は、C3 では `(a & b) == c` として評価されます。C では `a & (b == c)` として評価されます。エルビス演算子 `?:` も三項演算子より強く結合します。詳しくは[演算子の優先順位](/docs/c3-lang/v0-8-6/ja/09-language-rules/precedence/)を参照してください。

<a id="source-0-prefix-octal-syntax-removed"></a>

### 0 を接頭辞とする8進表記の廃止

C で `0777` と書く8進数は、C3 では接頭辞 `0o` を使って `0o777` と書きます。文字列では `'\0'` を除き、8進エスケープシーケンスを使えません。

<a id="source-member-access-using-even-for-pointers"></a>

## ポインターのメンバーにもドットでアクセスする

C3 では `->` を使わず、直接アクセスする場合もポインターを介する場合も `.` を使います。ドットで暗黙に間接参照するのは1段だけです。`int**` のようにポインターがポインターを指す場合、それ以上たどるには明示的な間接参照が必要です。

配列へのポインターを間接参照し、その配列の要素にアクセスする場合は `.[]` 構文を使います。

```text
int[3] a;
int[3]* b = &a; // Different from C!
// b[1] = 3; ERROR: expected an int[3] but got an int.
(*b)[1] = 3; // Works
b.[1] = 3; // Same as the above
```

C では配列がポインターに変換されるため、この構文が必要になる場面はありません。

<a id="source-signed-overflow-is-well-defined"></a>

### 符号付き整数のオーバーフローの定義

符号付き整数のオーバーフローは、必ず2の補数の表現に従って折り返します。動作は常に定義されています。

<a id="source-restrictions-in-implicit-conversion-rules"></a>

### 暗黙の変換の制限

C3 では値の範囲を狭める暗黙の変換はできません。範囲を広げる暗黙の変換は、式の変換方法が一意に決まる場合に限ります。

`long x = int_val_1 + int_val_2` を考えます。C では `long x = (long)(int_val_1 + int_val_2)` のように、加算の結果を拡張します。ただし、`long x = (long)int_val_1 + (long)int_val_2` のように、加算の前に各値を拡張する方法もあります。そのため C3 では、この式の暗黙の拡張は許されません。`long x = int_val_1` は変換方法が一意に決まるため、C と同様に C3 でも有効です。詳しくは[変換](/docs/c3-lang/v0-8-6/ja/09-language-rules/conversion/)を参照してください。

<a id="source-evaluation-order-is-well-defined"></a>

### 評価順序の定義

優先順位を適用した後、優先順位が同じ演算子の評価順序（結合規則）は左から右です。代入式では式を評価した後に代入します。

```text
int a = foo() + bar(); // Always evaluates foo() before bar()
*(baz()) = foo(); // foo() evaluates before baz()
```

<a id="source-types"></a>

## 型

<a id="source-struct-enum-and-union-declarations"></a>

### 構造体・列挙型・共用体の宣言

列挙型、構造体、共用体の宣言の後ろに `;` は付きません。構造体の中に名前付き構造体を宣言する構文にも小さな違いがあります。

```c
// C
typedef struct
{
    int a;
    struct
    {
        double x;
    } bar;
} Foo;
```

```text
// C3
struct Foo
{
    int a;
    struct bar
    {
        double x;
    }
}
```

ユーザー定義型を使うときは、C で `typedef` した名前を使うときと同様、`struct`、`union`、`enum` のキーワードを付けずに型名を書きます。

<a id="source-arrays"></a>

### 配列

配列の長さは型の隣に書きます。配列からポインターへの変換は明示的に行います。

```c
// C
int x[2] = { 1, 2 };
int *y = x;
```

```text
// C3
int[2] x = { 1, 2 };
int* y = &x;
```

データを渡すときは、ポインターよりスライスのほうが扱いやすい場合があります。

```c
// C
int x[100] = ...;
int y[30] = ...;
int z[15] = ...;
sort_my_array(x, 100);
sort_my_array(y, 30);
// Sort part of the array!
sort_my_array(z + 1, 10);
```

```text
// C3
int[100] x = {};
int[30] y = {};
sort_my_array(&x); // Implicit conversion from int[100]* -> int[]
sort_my_array(&y); // Implicit conversion from int[30]* -> int[]
sort_my_array(z[1..10]); // Inclusive ranges!
```

C3 でコンパイラに長さを推論させる配列宣言は、次のように書きます。

```c
// C
int x[] = { 1, 2, 3 }; // x is int[3]
```

```text
// C3
int[*] x = { 1, 2, 3 }; // x is int[3]
```

配列はそのままコピーできます。

```c
// C
int x[3] = { 1, 2, 3 };
int y[3];
for (int i = 0; i < 3; i++) y[i] = x[i];
```

```text
// C3
int[3] x = { 1, 2, 3 };
int[3] y = x; // Copy by value!
```

詳しくは[配列](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/)を参照してください。

<a id="source-cs-typedef-and-define-become-alias"></a>

### C の typedef と #define に相当する alias

C の `typedef` に相当するのは `alias` です。

```c
// C
typedef Foo* FooPtr;
```

```text
// C3
alias FooPtr = Foo*;
```

C で `#define` を使う処理にも、`alias` を使用できます。

```c
// C
#define println puts
#define my_excellent_string my_string

char *my_string = "Party on";
...
println(my_excellent_string);
```

```text
// C3
alias println = puts;
alias my_excellent_string = my_string;

char* my_string = "Party on";
...
println(my_excellent_string);
```

詳しくは [alias](/docs/c3-lang/v0-8-6/ja/06-language-common/alias/)を参照してください。

<a id="source-typedef-creates-new-types"></a>

### typedef で新しい型を作る

C3 の `typedef` は、固有のメソッドを持つ新しい型を作ります。元の型から新しい型へ変換するには、明示的にキャストします。

```c
typedef MyId = int;

fn void get_by_id(MyId id)
{
    return;
}

fn void test()
{
    MyId valid = (MyId)7; 
    int invalid = 7;
    get_by_id(valid); // allowed
    get_by_id(invalid); // not allowed
}
```

<a id="source-changes-to-enum-and-introducing-constset"></a>

### enum の変更と constset

C3 の列挙型では、実行時に列挙値の名前を取得できます。内部表現の値は常に0から連続して割り当てられます。C の列挙型に欠番がある場合は、C3 で `constset` を使います。

```c
// C 
enum Foo
{
    ABC,
    DEF,
    GHI
};
enum Bar
{
    OOPS = 4,
    HELLO,
    TESTME = 10
};       

void test(enum Bar b, enum Foo f)
{
printf("%d %d\n", b, f);
}

void testme()
{
// prints "4 1"
test(OOPS, DEF);
}
```

```text
// C3
import std::io;
enum Foo
{
    ABC,
    DEF,
    GHI
}
constset Bar
{
    OOPS = 4,
    HELLO,
    TESTME = 10
}

fn void test(Bar b, Foo f)
{
    io::printfn("%s %s", b, f);
}

fn void testme()
{
    // prints "4 DEF"
    test(OOPS, DEF);
}
```

詳しくは[列挙型](/docs/c3-lang/v0-8-6/ja/06-language-common/enums/)を参照してください。

<a id="source-bitfields-are-replaced-by-explicit-bitstructs"></a>

### ビットフィールドに相当する bitstruct

`bitstruct` では格納先の型を明示し、各フィールドに正確なビット範囲を指定します。

```text
bitstruct Foo : short
{
    int a : 0..2; // Exact bit ranges, bits 0-2
    uint b : 3..6;
    MyEnum c : 7..13;
}
```

真偽値だけで構成する `bitstruct` では、同じ構文から範囲の指定を省略できます。

```text
bitstruct Flags : char
{
    bool has_hyperdrive;
    bool has_tractorbeam;
    bool has_plasmatorpedoes;
}
```

詳しくは [bitstruct](/docs/c3-lang/v0-8-6/ja/06-language-common/bitstructs/)を参照してください。

<a id="source-fixed-size-basic-types"></a>

### サイズが固定された基本型

C でサイズが変わり得る基本型の一部は、C3 ではサイズが固定されています。名前が変わった型もあります。

```c
// C
int16_t a;
int32_t b;
int64_t c;
uint64_t d;
size_t e;
ssize_t f;
ptrdiff_t g;
intptr_t h;
```

```text
// C3
short a;    // Guaranteed 16 bits
int b;      // Guaranteed 32 bits
long c;     // Guaranteed 64 bits
ulong d;    // Guaranteed 64 bits
int128 e;   // Guaranteed 128 bits
uint128 f;  // Guaranteed 128 bits
sz g;       // Same as C ptrdiff_t, ssize_t, depends on target
usz h;      // Same as C size_t, depends on target 
iptr i;     // Same as intptr_t depends on target
uptr j;     // Same as uintptr_t depends on target
```

詳しくは[型](/docs/c3-lang/v0-8-6/ja/03-language-overview/types/)を参照してください。

<a id="source-type-qualifiers"></a>

### 型修飾子

C3 では `const` や `volatile` を型修飾子として使いません。定数の前に `const` を置くと、コンパイル時定数として扱われます。定数の型は省略できます。

```text
const A = false;

fn void example()
{
    // Compile-time branching uses $if:
    $if A:
        // This will not be compiled
    $else
        // This will be compiled
    $endif
}

// Top-level conditional compilation of declarations uses @feat:
fn void foo() @feat(MY_FEATURE)
{
    // ...
}
```

揮発性の読み込みと書き込みには、`volatile` に代わるマクロを使います。

<a id="source-modules"></a>

## モジュール

<a id="source-modules-and-import-instead-of-include"></a>

### #include に相当するモジュールと import

モジュール名の宣言は省略できます。省略した場合はファイル名がモジュール名になります。インポートは再帰的に行われます。

```text
module otherlib::foo;

fn void test() { ... }
struct FooStruct { ... }

module mylib::bar;
import otherlib;
fn void myCheck()
{
    foo::test(); // foo prefix is mandatory.
    mylib::foo::test(); // This also works;
    FooStruct x; // But user defined types don't need the prefix.
    otherlib::foo::FooStruct y; // But it is allowed.
}
```

<a id="source-no-mandatory-header-files"></a>

### ヘッダーファイルの省略

C3 にはライブラリのインターフェースを宣言するための交換用ヘッダー形式があります。使われるのは特別な場合だけです。

<a id="source-comments"></a>

## コメント

`/* */` で囲むコメントは入れ子にできます。

```text
/* This /* will all */ be commented out */
```

`<*` で始まり `*>` で終わる文書コメント内の契約には、専用の構文解析規則が適用されます。通常のコメントの構文規則は適用されません。詳しくは[契約](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)を参照してください。

C3 は1行目の `#!` も、`//` と同じ行コメントとして扱います。

<a id="source-statements"></a>

## 文

<a id="source-goto-removed"></a>

### goto の廃止

C で `goto` がよく使われる処理は、C3 ではラベル付きの `break` や `continue`、または `defer` で記述できます。

```c
// C
Foo *foo = malloc(sizeof(Foo));

if (tryFoo(foo)) goto FAIL;
if (modifyFoo(foo)) goto FAIL;

free(foo);
return true;

FAIL:
free(foo);
return false;
```

```text
// C3, direct translation:
do FAIL:
{
    Foo* foo = malloc(Foo::size);

    if (tryFoo(foo)) break FAIL;
    if (modifyFoo(foo)) break FAIL;

    free(foo);
    return true;
};
free(foo);
return false;

// C3, using defer:
Foo* foo = malloc(Foo::size);
defer free(foo);

if (tryFoo(foo)) return false;
if (modifyFoo(foo)) return false;

return true;
```

<a id="source-changes-to-switch"></a>

### switch の変更

- `case` の処理を終えると、自動で `switch` を抜けます。
- 次の分岐に進むには `nextcase` を使います。
- 空の `case` は暗黙に次の分岐へ進みます。

<a id="source-implicit-break-in-switches"></a>

#### switch における暗黙の break

C3 では空の `case` は暗黙に次の分岐へ進みます。処理がある `case` から進むには `nextcase` が必要です。`nextcase` は同じ `switch` の任意の `case` にジャンプするためにも使えます。

例を示します。

```c
// C
switch (a)
{
    case 1:       // Implicit fall-through
    case 2:
        doOne();
        break;    // Explicit break
    case 3:
        i = 0;    // Implicit fall-through
    case 4:
        doFour();
        break;    // Explicit break
    case 5:
        doFive(); // Implicit fall-through
    default:
        return false;
}
```

```text
// C3
switch (a)
{
    case 1:       // Empty case implicit fall-through
    case 2:
        doOne();  // Automatic break
    case 3:
        i = 0;
        nextcase; // Explicit fall-through
    case 4:
        doFour(); // Automatic break
    case 5:
        doFive();
        nextcase; // Explicit fall-through
    default:
        return false;
}
```

C3 では任意の `case` ラベルへジャンプできます。

```c
// C
switch (a)
{
    case 1:
        doOne();
        goto LABEL3;
    case 2:
        doTwo();
        break;
    case 3:
    LABEL3:
        doThree();
    default:
        return false;
}
```

```text
// C3
switch (a)
{
    case 1:
        doOne();
        nextcase 3;
    case 2:
        doTwo();
    case 3:
        doThree();
        nextcase;
    default:
        return false;
}
```

<a id="source-undefined-behaviour"></a>

## 未定義動作

C3 は C より未定義動作が少なく、特に整数には2の補数を使い、符号付き整数のオーバーフローは折り返すと定めています。詳しくは[未定義動作](/docs/c3-lang/v0-8-6/ja/09-language-rules/undefined-behaviour/)を参照してください。

<a id="source-other-changes"></a>

## その他の変更

次は C には同等の機能がない、C3 の拡張です。

- [defer](/docs/c3-lang/v0-8-6/ja/06-language-common/defer/)
- [メソッド](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/functions/#source-methods)
- [Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional)
- [ジェネリックモジュール](/docs/c3-lang/v0-8-6/ja/07-generic-programming/generics/)
- [契約](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)
- [コンパイル時評価](/docs/c3-lang/v0-8-6/ja/07-generic-programming/compiletime/)
- [リフレクション](/docs/c3-lang/v0-8-6/ja/07-generic-programming/reflection/)
- [演算子オーバーロード](/docs/c3-lang/v0-8-6/ja/07-generic-programming/operator-overloading/)
- [マクロメソッド](/docs/c3-lang/v0-8-6/ja/07-generic-programming/macros/#source-macro-methods)
- [静的な初期化関数と終了処理関数](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/functions/#source-static-initializer-and-finalizers)
- [動的インターフェース](/docs/c3-lang/v0-8-6/ja/07-generic-programming/anyinterfaces/)

新機能の全体は[機能一覧](/docs/c3-lang/v0-8-6/ja/12-faq/allfeatures/)を参照してください。

使い始めるときに生じやすい疑問は [FAQ](/docs/c3-lang/v0-8-6/ja/12-faq/faq/)でも確認できます。
