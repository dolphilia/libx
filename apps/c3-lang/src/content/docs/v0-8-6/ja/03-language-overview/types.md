---
title: 型
description: 基本型、組み込み型、ユーザー定義型と型のプロパティ
order: 7
categoryOrder: 3
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-overview/types.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-overview"></a>

## 概要

型には基本型とユーザー定義型（`enum`、`union`、`struct`、`typedef`、`bitstruct`）があります。すべての型はグローバルスコープで定義します。

<a id="source-naming"></a>

### 命名

C3 のユーザー定義型の名前は、すべて大文字で始まります。`MyStruct` や `Mystruct` は有効で、`mystruct_t` や `mystruct` は無効です。この命名規則により、ツールは C3 のコードを解析しやすくなります。

属性を使うと型の*外部名*を変更できます。

```text
struct Stat @cname("stat")
{
    // ...
}

fn CInt stat(char* pathname, Stat* buf);
```

この属性は生成される C ヘッダーに影響します。それ以外への影響はほとんどありません。

<a id="source-differences-from-c"></a>

### C との違い

C3 には型修飾子がありません。`const` は記憶域クラス修飾子です。揮発性の読み込みと書き込みはそれぞれ `@volatile_load` と `@volatile_store` で行います。関数の仮引数の使い方を制限するには、仮引数の[事前条件](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/#source-pre-conditions)を使います。

C の `typedef` に相当する C3 の構文は `alias` といい、書き方が少し異なります。C3 の `typedef` キーワードは*別個の型*を作ります。C と C3 の両方を使うときは、C3 の `alias` と `typedef` が作るものを区別してください。

C3 では、関数ポインターを使うには必ず `alias` が必要です。

```text
alias Callback = fn void();
Callback a = null; // Ok!
fn Callback getCallback() { /* ... */ } // Ok!

// fn fn void() getCallback() { /* ... */ } - ERROR!
// fn void() a = null; - ERROR!
```

<a id="source-compile-time-properties"></a>

### コンパイル時プロパティ

型には `<Type>::property` で参照できる組み込みプロパティがあります。以下は C3 のすべての実行時型に共通です。

1. `<Type>::alignment` は型の標準アラインメントをバイト数で返します。たとえば `int::alignment` は通常 4 です。
2. `<Type>::kind` は型の種類を返します。たとえば `TypeKind.POINTER`、`TypeKind.STRUCT` です（`std::core::types` を参照）。
3. `<Type>::cname` は型の外部名を文字列で返します。使用される機会はまれです。
4. `<Type>::name` は型の非修飾名を文字列で返します。
5. `<Type>::qname` は完全なパスを含む型の修飾名を文字列で返します。
6. `<Type>::size` は型を格納するのに必要なバイト数を返します。
7. `<Type>::typeid` は型の実行時 `typeid` を返します。
8. `<Type>::methods` は型に実装されているメソッドを返します。
9. `<Type>::has_tag(tagname)` は指定したタグが型にあれば真を返します。
10. `<Type>::get_tag(tagname)` はタグに対応する値を取り出します。
11. `<Type>::has_equals` は型が `==` を実装していれば真です。
12. `<Type>::is_ordered` は型が大小比較を実装していれば真です。
13. `<Type>::is_substruct` は型にインラインメンバーがあれば真です。

<a id="source-basic-types"></a>

## 基本型

基本型は浮動小数点型と整数型に分かれます。整数型には符号付きと符号なしがあります。

<a id="source-integer-types"></a>

### 整数型

| 名前 | ビット数 | 符号付き |
| :-- | --: | :--: |
| `bool`&dagger; | 1 | いいえ |
| `ichar` | 8 | はい |
| `char` | 8 | いいえ |
| `short` | 16 | はい |
| `ushort` | 16 | いいえ |
| `int` | 32 | はい |
| `uint` | 32 | いいえ |
| `long` | 64 | はい |
| `ulong` | 64 | いいえ |
| `int128` | 128 | はい |
| `uint128` | 128 | いいえ |
| `iptr`&Dagger; | 可変 | はい |
| `uptr`&Dagger; | 可変 | いいえ |
| `sz`&Dagger; | 可変 | はい |
| `usz`&Dagger; | 可変 | いいえ |

&dagger; `bool` は1バイトで格納されます。

&Dagger; サイズを表す型、ポインター型、ポインターと同じサイズの型は、ターゲットのプラットフォームに依存します。

<a id="source-integer-type-properties"></a>

#### 整数型のプロパティ

`bool` 以外の整数型には、次のプロパティもあります。

1. `<IntType>::max` は型が表せる最大値です。
2. `<IntType>::min` は型が表せる最小値です。

<a id="source-integer-arithmetics"></a>

#### 整数演算

符号付き整数の演算はすべて2の補数を使います。

<a id="source-integer-constants"></a>

### 整数定数

整数定数の例は `1293832` と `-918212` です。

整数は10進表記に加えて、次の基数でも記述できます。

- 2進数は接頭辞 `0b` を付けます。例は `0b0101000111011`、`0b011` です。
- 8進数は接頭辞 `0o` を付けます。例は `0o0770`、`0o12345670` です。
- 16進数は接頭辞 `0x` を付けます。例は `0xdeadbeef`、`0x7f7f7f` です。

数字の間をアンダースコア `_` で区切ると読みやすくなります。例は `0xFFFF_1234_4511_0000`、`123_000_101_100` です。

<a id="source-integer-literal-suffix-and-type"></a>

#### 整数リテラルの接尾辞と型

整数リテラルは C の規則に従います。

1. 10進リテラルの既定の型は `int` です。`int` の範囲に収まらない場合は `long`、`int128` のうち値を表せる最小の型を選びます。
2. 接尾辞 `u` または `U` があれば `uint` になります。その範囲に収まらない場合は、1と同様に `ulong`、`uint128` の順で収まる型を選びます。
3. 2進・8進・16進リテラルも既定では `int` です。収まらない場合は `uint`、`long`、`ulong`、`int128`、`uint128` の順に調べ、最初に収まる型を選びます。
4. 接尾辞 `l` または `L` があれば少なくとも `long`、`ll` または `LL` があれば少なくとも `int128` になります。C と同様、2進・8進・16進リテラルが符号なしになることもあります。`0xFFFFFFFFFFFFFFFFL` は `ulong` です。
5. `ul` または `UL` があれば `ulong` になり、収まらない場合は `uint128` になります。`ull` または `ULL` があれば `uint128` です。

```text
$Typeof(1);              // int
$Typeof(1u);             // uint
$Typeof(1L);             // long
$Typeof(0x11);           // int
$Typeof(0x80000000);     // uint, since it exceeds int.max but fits in a uint
$Typeof(0x1ULL);         // uint128
$Typeof(4000000000);     // long, since the number exceeds int.max
$Typeof(0x000000000000); // int: leading zeros do not affect the type
```

<a id="source-twocc-fourcc-and-eightcc-literals"></a>

### TwoCC、FourCC、EightCC リテラル

[FourCC](https://en.wikipedia.org/wiki/FourCC) コードは、バイナリ形式の種類を識別するためによく使われます。C3 は4文字のコードに加え、2文字と8文字のコードも直接扱えます。

- `'C3'` のような2文字の文字列は、`ushort` または `short` に変換されます。
- `'TEST'` のような4文字の文字列は、`uint` または `int` に変換されます。
- `'FOOBAR11'` のような8文字の文字列は、`ulong` または `long` に変換されます。

変換では、メモリ上で文字が意図した順に並ぶようにします。そのため、同じ文字列でもエンディアンの違いによって、アーキテクチャごとに異なる整数値になることがあります。

<a id="source-base64-and-hex-data-literals"></a>

### Base64 と16進のデータリテラル

Base64 で符号化された値は TwoCC、FourCC、EightCC と同様に、メモリにバイト順で並びます。書式は `b64'<base64>'` です。16進で符号化された値も同じ仕組みで、書式は `x'<hex>'` です。データリテラル内の空白は無視されるので、`x'00 00 11'` と `x'000011'` は同じ値になります。

たとえば `'FOOBAR11'` は `b64'Rk9PQkFSMTE='` と書けます。

Base64 と16進のデータリテラルで `char` 型の配列を初期化できます。

```text
char[*] hello_world_base64 = b64"SGVsbG8gV29ybGQh";
char[*] hello_world_hex = x"4865 6c6c 6f20 776f 726c 6421";
```

<a id="source-string-literals-and-raw-strings"></a>

### 文字列リテラルと生文字列

通常の文字列リテラルは C と同様に、テキストを `" ... "` で囲みます。C3 には*生文字列*もあります。

生文字列はテキストをバッククォートで囲みます。エスケープは使えず、複数行にまたがって書けます。バッククォートそのものを含めるには、2つ続けて書きます。

```text
String foo = `C:\foo\bar.dll`;
ZString bar = `"Say ``hello``"`;
String baz =
`pushq %rax;
addq $1, %rax;
popq %rax;`;
// Same as
String foo = "C:\\foo\\bar.dll";
String bar = "\"Say `hello`\"";
String baz = "pushq %rax;\naddq $1, %rax;\npopq %rax;";
```

<a id="source-floating-point-types"></a>

### 浮動小数点型

| 名前 | ビット数 |
| :-- | --: |
| `bfloat16`&dagger; | 16 |
| `float16`&dagger; | 16 |
| `float` | 32 |
| `double` | 64 |

&dagger; これらの型のサポートはまだ完全ではなく、ネイティブに対応していないシステムもあります。

<a id="source-floating-point-type-properties"></a>

#### 浮動小数点型のプロパティ

共通のプロパティに加え、浮動小数点型には次のプロパティがあります。

1. `<FloatingType>::max` は型が表せる最大値です。
2. `<FloatingType>::min` は型が表せる最小値です。
3. `<FloatingType>::inf` は無限大です。
4. `<FloatingType>::nan` は浮動小数点の NaN です。

<a id="source-floating-point-constants"></a>

### 浮動小数点定数

浮動小数点定数には*少なくとも*64ビットの精度を使います。整数定数と同様にアンダースコアを使えますが、小数点や指数表記の記号の直前または直後には置けません。

浮動小数点数は10進または16進で書けます。指数表記には10進で `e` または `E`、16進で `p` または `P` を使います。例は `-2.22e-21`、`-0x21.93p-10` です。

浮動小数点リテラルの既定の型は `double` です。`1.0f` のように接尾辞 `f` を付けると `float` 型になります。

<a id="source-c-compatibility"></a>

## C 互換性

C 互換のため、`std::core::cinterop` には次の型も定義されています。

| 名前 | C の型 |
| :-- | --: |
| `CChar` | `char` |
| `CShort` | `short int` |
| `CUShort` | `unsigned short int` |
| `CInt` | `int` |
| `CUInt` | `unsigned int` |
| `CLong` | `long int` |
| `CULong` | `unsigned long int` |
| `CLongLong` | `long long` |
| `CULongLong` | `unsigned long long` |
| `CLongDouble` | `long double` |

`float` と `double` は、常に C の同名の型と一致します。

C の `signed char` と `unsigned char` は、それぞれ C3 の `ichar` と `char` に対応します。`CChar` はそのプラットフォームで C の `char` に既定で符号が付くかどうかを一致させるための型です。

<a id="source-other-built-in-types"></a>

## その他の組み込み型

<a id="source-pointer-types"></a>

### ポインター型

ポインターは C と同様です。`Foo*` は `Foo` を指すポインターで、`Foo**` は `Foo` へのポインターを指すポインターです。

<a id="source-pointer-type-properties"></a>

#### ポインター型のプロパティ

共通のプロパティに加えて、ポインターには `::inner` プロパティがあります。指しているオブジェクトの型を `typeid` 型の値として返します。

<a id="source-optional"></a>

### Optional

型に `?` を付けると [Optional 型](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional)になります。Optional 型はタグ付き共用体のように振る舞い、結果（Result）と空（Empty）のいずれかを含みます。Empty には [fault](#source-the-fault-type) 型の値も入ります。

取り出した `fault` は別の `fault` に変換できます。

```text
excuse MISSING;   // define a fault

int? i;
i = 5;              // Assigning a real value to i.
i = io::EOF~;       // Assigning an optional result to i.
fault b = MISSING;  // Assign a fault to b
b = @catch(i);      // Assign the Excuse in i to b (EOF)
```

Optional にできるのは変数、式、関数の戻り値だけです。関数やマクロの定義にある仮引数には Optional を指定できません。

```text
fn Foo*? getFoo() { /* ... */ } // ✅ Ok!
int? x = 0; // ✅ Ok!
fn void processFoo(Foo*? f) { /* ... */ } // ❌ fn parameter
```

Optional 値には専用の `if-try` と `if-catch` を使い、結果または Empty の値を取り出せます。Empty の場合に `!` で暗黙に戻り、`!!` でパニックを起こすこともできます。

型やエラー処理の詳しい説明は [Optional とエラー処理](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/)を参照してください。

> **注記**
>
> 構造体のメンバーとして保持できる、通常の「値があるかもしれない」型が必要なら、`std::collections` のジェネリック型 `Maybe` を使えます。

<a id="source-the-fault-type"></a>

### `fault` 型

[Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional) に結果が入っていない場合は Empty であり、通常の値が得られなかった理由を表す `fault` を含みます。`fault` に接尾辞 `~` を付けると Empty 値を作れます。

```text
int? x = IO_ERROR~; // 'IO_ERROR~' is an Optional Empty.
fault y = IO_ERROR; // Here IO_ERROR is just a regular
                    // value, since it isn't followed by '~'
```

新しい `fault` 値を定義するには `excuse` 文を使います。

```text
excuse IO_ERROR, PARSE_ERROR, NOT_FOUND;
```

[`typeid` 型](#source-the-typeid-type)と同様に、`fault` はポインターと同じサイズです。`excuse` で定義した値は、別々にコンパイルした場合でも全体で一意になります。

> **注記**
>
> fault に割り当てられる内部の一意な値は、プログラムを実行するたびに変わることがあります。

<a id="source-fault-description"></a>

#### fault の説明

`fault` 型にあるフィールドは `<fault>.description` だけです。fault の名前を文字列リテラルで返し、モジュールのパスの末尾部分を名前空間として使います。例は `"io::EOF"` です。

<a id="source-the-typeid-type"></a>

### `typeid` 型

`typeid` 型は型の実行時表現を保持します。`<Type>::typeid` で型を一意な実行時 ID に変換できます。たとえば `typeid a = Foo::typeid;` です。この値はポインターと同じサイズです。

<a id="source-typeid-fields"></a>

#### typeid のフィールド

コンパイル時の typeid 値は、元の型のプロパティをすべて持っています。

```text
String a = int::name;        // "int"
String b = int::typeid.name; // "int"
```

実行時に使えるプロパティは限られます。

1. `<typeid>.size` は常に利用できます。
2. `<typeid>.kind` は常に利用できます。
3. `<typeid>.parent` は別個の型と構造体型で利用でき、インラインメンバーの型を返します。
4. `<typeid>.inner` はこのプロパティを備える型で利用できます。
5. `<typeid>.names` は列挙型で利用できます。
6. `<typeid>.len` は配列、ベクトル、列挙型で利用できます。

<a id="source-the-any-type"></a>

### `any` 型

C3 には組み込みのバリアント型があります。実質的には `typeid` と値を指す `void*` ポインターを持つ構造体です。`any` のポインターを任意のポインター型にキャストできますが、`anycast` マクロを使うか、先に型を明示的に確認することを推奨します。`anycast` マクロの戻り値は Optional で、型が一致しなければ Empty になります。

```text
fn void main()
{
    int x;
    any y = &x;
    int* w = (int*)y;                // Returns the pointer to x
    double* z_bad = (double*)y;      // Don't do this!
    double*? z = anycast(y, double); // The safe way to get a value
    if (y.type == int::typeid)
    {
        // Do something if y contains an int*
    }
    if (try v = anycast(y, int))
    {
        // same as above, but v holds the unwrapped int*
    }
}
```

`switch` でも `any` の型を確認できます。型を確認した後であれば、安全に参照先の値を読み出せます。

```text
fn void test(any z)
{
    // Switch
    switch (z.type)
    {
        case int:
            // This is safe here:
            int* y = (int*)z;
        case double:
            // This is safe here:
            double* y = (double*)z;
    }
    // Assignment switch
    switch (any y = z, y.type)
    {
        case int:
            // This is safe here:
            int* x = (int*)y;
    }
    // Finally, if we just want to deal with the case
    // where it is a single specific type:
    if (z.type == int::typeid)
    {
        // This is safe here:
        int* a = (int*)z;
    }
    if (try b = *anycast(z, int))
    {
        // b is an int:
        foo(b * 3);
    }
}
```

`switch` にサブ構造体型を渡したとき、親型の分岐が先に一致すると、その分岐が優先されます。

```text
fn void test(any z) 
{
    // Will always be seen as the parent type.
    switch (z.type) 
    {
        case Parent:
            // code...
        case Subtype:
            // code that will never execute...
    }
    // So order the subtypes first 
    // if you're comparing them against their parent.

    // Of course, this is still useful in cases
    // of inherited types where the parent isn't in the switch.
    switch (z.type) 
    {
        case Parent:
            // modify data both Parent and Subtype have
        case SomethingElse:
            // completely different type code
    }
}
```

子の型を親型として扱わせたくない場合は、`typedef` でデータを変えずに別個の型を作れます。

<a id="source-any-fields"></a>

#### `any` のフィールド

実行時に `any` から参照できるフィールドは2つあります。

1. `<some_any>.type` は格納した値のポインターが指す型の typeid を返します。
2. `<some_any>.ptr` は格納した値を指す生の `void*` ポインターを返します。

<a id="source-advanced-use-of-any"></a>

#### `any` の応用

標準ライブラリには `any` 型を操作するための補助マクロがいくつかあります。

1. `anycast(some_any, Type)` は `Type*` 型のポインターを返し、型が一致しなければ `TYPE_MISMATCH` を返します。
2. `any_make(ptr, some_typeid)` は `void*` を使い、指定した `typeid` を持つ `any` を作ります。
3. `some_any.retype_to(some_typeid)` は `any` の型を指定した `typeid` に変更します。
4. `some_any.as_inner()` は `any` の型を現在の型の内部型（型プロパティ `<Type>::inner` を参照）に変更します。

```text
void* some_ptr = foo();
// Essentially (any)(int*)(some_ptr)
any some_int = any_make(some_ptr, int::typeid);

// Same as any_make(some_int.ptr, uint::typeid)
any some_uint = some_int.retype_to(uint::typeid);   

typedef SomeType = int;

SomeType s = 3;
any any_val = &s;

// Result is same as (any)&s.a
any some_inner_int = any_val.as_inner();
```

<a id="source-array-types"></a>

### 配列型

配列は `int[4]` のように型の後ろに `[size]` を書きます。初期化にワイルドカード形式の `Type[*]` を使うと、初期化子から要素数を推論できます。[配列](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/)の章を参照してください。スライスは `Type[]` と書きます。C の `Type[]` は長さが不明か推論される配列を表します。

<a id="source-vector-types"></a>

### ベクトル型

ベクトルは `float[<3>]` のように型の後ろに `[<size>]` を書きます。要素にできる型は整数、浮動小数点、真偽値、ポインター、列挙型に限られます。配列と同様、`int[<*>] a = { 1, 2 }` のようにワイルドカードで要素数を推論できます。ベクトル型は通常、対応するスカラー型と同じ演算をサポートします。

<a id="source-array-and-vector-type-properties"></a>

#### 配列型とベクトル型のプロパティ

配列型とベクトル型では次のプロパティも利用できます。

1. `inner` は要素の型を返します。
2. `len` は型の要素数を返します。

<a id="source-user-defined-types"></a>

## ユーザー定義型

<a id="source-type-aliases-cs-typedef"></a>

### 型の別名（C の typedef）

C3 の `alias` は、C の `typedef` と基本的に同じ働きをします。宣言には `alias <new_name> = <old_name>` の構文を使います。

```text
alias Int32 = int;
alias Vector2 = float[<2>];

/* ... */

Int32 a = 1;
int b = a;
```

型の別名から独立した型は作られません。別名のプロパティを参照すると、その別名が指す型のプロパティが参照されます。

<a id="source-function-pointer-types"></a>

### 関数ポインター型

関数ポインターを使うには必ず `alias` を介します。

```text
alias Callback = fn void(int value);
Callback callback = &test;

fn void test(int a) { /* ... */ }
```

関数ポインター型を作るには、通常の関数宣言から関数名を省きます。たとえば `fn int foo(double x)` は `fn int(double x)` になります。

`alias Callback = fn void(int value = 0)` のように、関数ポインターにも既定の引数を指定できます。関数ポインターを代入できるかどうかの判定には、既定の引数と仮引数名は使われません。

```text
alias Callback = fn void(int value = 1);
fn void test(int a = 0) { /* ... */ }

Callback callback = &test; // Ok

fn void main()
{
    callback(); // Works, same as test(1);
    test(); // Works, same as test(0);
    callback(value: 3); // Works, same as test(3)
    test(a: 4); // Works, same as test(4)
    // callback(a: 3); // ERROR!
}
```

<a id="source-function-pointer-type-properties"></a>

#### 関数ポインター型のプロパティ

関数ポインター型には次のプロパティもあります。

1. `<FnType>::paramsof` は仮引数ごとの `ReflectedParam` の一覧を返します。
2. `<FnType>::returns` は戻り値の型を返します。

<a id="source-typedef-distinct-type-definitions"></a>

### typedef で別個の型を定義する

`typedef <name> = <type>` の構文で、元の型と同じプロパティを備えた別個の型を作ります。元の型への暗黙の変換はできません。

```text
typedef MyId = int;
typedef MyId2 @constinit = int;
fn void* get_by_id(MyId id) { ... }
fn void* get_by_id2(MyId2 id) { ... }

fn void test(MyId id)
{
    void* val = get_by_id(id); // Ok
    
    // void* val2 = get_by_id(1); // ERROR expected a MyId
    // Use `@constinit` to allow implicit conversion from 
    // literals
    void* val2 = get_by_id2(1); 
     
    int a = 1;        
    // void* val3 = get_by_id(a); // ERROR expected a MyId
    // `@constinit` doesn't work on non-literals
    // void* val3 = get_by_id2(a); // ERROR expected a MyId2
    void* val4 = get_by_id((MyId)a); // Works
    // a = id; // ERROR can't assign 'MyId' to 'int'
}
```

<a id="source-inline-typedef"></a>

#### インライン typedef

`typedef` の宣言に `inline` を使うと、新しく作った型から元の型への暗黙の変換が可能になります。

```text
typedef Abc @constinit = int;
typedef Bcd @constinit = inline int;

fn void test()
{
    Abc a = 1;
    Bcd b = 1;

    // int i = a; Error: Abc cannot be implicitly converted to 'int'
    int i = b; // This is valid

    // However, 'inline' does not allow implicit conversion from
    // the inline type to the typedef type:
    // a = i; Error: Can't implicitly convert 'int' to 'Abc'
    // b = i; Error: Can't implicitly convert 'int' to 'Bcd'
}
```

<a id="source-aligned-typedefs"></a>

#### アラインメントを指定する typedef

`typedef` ではアラインメントを小さくした型を作れます。たとえば `int` は通常4バイト境界に揃えますが、`typedef IntAlign2 = int @align(2);` と書くと2バイト境界に揃える型になります。

<a id="source-storage-simd-types"></a>

#### 格納用の SIMD 型

通常、SIMD のアラインメントによる負担を避けるため、ベクトルは配列として格納し、引数に渡します。C などの言語の SIMD 型と、格納と引数渡しの両方で厳密に一致する型も定義できます。アラインメントを指定する場合と同様、`typedef` と `@simd` 属性を使います。例は `typedef Float4 = float[<4>] @simd` です。

<a id="source-typedef-type-properties"></a>

#### typedef の型プロパティ

共通のプロパティに加え、typedef には次のプロパティがあります。

1. `<DefedType>::inner` は元の型を `typeid` として返します。
2. `<DefedType>::parent` はインライン typedef の場合に `::inner` と同じ値を返します。

<a id="source-generic-types"></a>

### ジェネリック型

```text
import generic_list; // Contains the generic MyList

struct Foo 
{
    int x;
}

// ✅ alias for each type used with a generic module.
alias MyListFoo = MyList {Foo};
MyListFoo working_example;

fn void main()
{
    // ❌ A nested inline type definition in a function context
    // will yield an error, it's only available on the top 
    // level or in macros. Prefer aliases.
    MyList {MyList {int}} failing_example;
}
```

詳しくは [ジェネリック型](/docs/c3-lang/v0-8-6/ja/07-generic-programming/generics/)を参照してください。

<a id="source-enum-and-constsets"></a>

### 列挙型と constset

C の列挙型に相当します。[列挙型と constset](/docs/c3-lang/v0-8-6/ja/06-language-common/enums/)を参照してください。

<a id="source-struct-types"></a>

### 構造体型

詳しくは [共用体と構造体](/docs/c3-lang/v0-8-6/ja/06-language-common/structs-and-unions/)と [bitstruct](/docs/c3-lang/v0-8-6/ja/06-language-common/bitstructs/)を参照してください。
