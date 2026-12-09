---
title: ビット構造体
description: C3 のビット構造体の仕組み
order: 21
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/bitstructs.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-bitstructs"></a>

## ビット構造体

ビット構造体を使うと、フィールドを指定したビット配置で格納できます。フィールドに使えるのは整数型と真偽値型だけです。それ以外の点では、ほとんど構造体と同様に動作します。

主な違いは、ビット構造体には*格納型*があり、各フィールドが特定のビット範囲を占めることです。また、ビット構造体のフィールドの*アドレスは取得できません*。

```text
bitstruct Foo : char
{
    int a : 0..2;
    int b : 4..6;
    bool c : 7;
}

fn void test()
{
    Foo f;
    f.a = 2;

    io::printfn("%d", (char)f); // prints 2
    f.b = 1;
    io::printfn("%d", (char)f); // prints 18
    f.c = true;
    io::printfn("%d", (char)f); // prints 146
    
    // Normal designated initializers are supported
    f = { .a = 1, .b = 3, .c = false };
    
    // As a special case, boolean fields may drop
    // the initializer value, this implicitly sets them
    // to true. Below the '.c' is the same as '.c = true'
    f = { .a = 2, .b = 2, .c };
}
```

<a id="source-bitstruct-endianness"></a>

### ビット構造体のエンディアン

ビット構造体は格納型のエンディアンに従います。

```text
bitstruct Test : uint
{
    ushort a : 0..15;
    ushort b : 16..31;
}

fn void test()
{
    Test t;
    t.a = 0xABCD;
    t.b = 0x789A;
    char* c = (char*)&t;

    // Prints 789AABCD
    io::printfn("%X", (uint)t);

    for (int i = 0; i < 4; i++)
    {
        // Prints CDAB9A78
        io::printf("%X", c[i]);
    }
    io::printn();
}
```

異なるエンディアンを指定することもできます。次の例では、内部表現全体がビッグエンディアンの配置になります。

```text
bitstruct Test : uint @bigendian
{
    ushort a : 0..15;
    ushort b : 16..31;
}
```

この場合、同じ例でそれぞれ `CDAB9A78` と `789AABCD` が得られます。

<a id="source-bitstruct-backing-types"></a>

### ビット構造体の格納型

ビット構造体の格納型には整数型や `char` の配列を使えます。次の例では、ビット配置の細かな違いを示します。

```text
bitstruct Test1 : char[4]
{
    ushort a : 0..15;
    ushort b : 16..31;
}
bitstruct Test2 : char[4] @bigendian
{
    ushort a : 0..15;
    ushort b : 16..31;
}

fn void test()
{
    Test1 t1;
    Test2 t2;
    t1.a = t2.a = 0xABCD;
    t1.b = t2.b = 0x789A;

    char* c = (char*)&t1;
    for (int i = 0; i < 4; i++)
    {
        // Prints CDAB9A78 on x86
        io::printf("%X", c[i]);
    }
    io::printn();

    c = (char*)&t2;
    for (int i = 0; i < 4; i++)
    {
        // Prints ABCD789A
        io::printf("%X", c[i]);
    }
    io::printn();
}
```

<a id="source-bitstructs-with-overlapping-fields"></a>

### フィールドの範囲が重なるビット構造体

ビット構造体では、複数のビットフィールドの範囲を重ねることができます。フラグビットの値によって配置が変わるデータを表現する場合に便利です。

```text
bitstruct Foo : char @overlap
{
    int a : 2..5;
    // "b" is valid due to the @overlap attribute
    int b : 1..3;
}
```

<a id="source-boolean-only-bitstructs"></a>

### 真偽値フィールドだけを持つビット構造体

ビット構造体のフィールドがすべて `bool` の場合は、ビット位置を省略できます。ビット位置は宣言から推論されます。

```text
// The following produce exactly the same layout:
bitstruct Explicit : int
{
    bool a : 0;
    bool b : 1;
    bool c : 2;
}
bitstruct Implicit : int
{
    bool a;
    bool b;
    bool c;
}
```

<a id="source-bitstructs-as-bit-masks"></a>

### ビットマスクとしてのビット構造体

ビット構造体を使うと、マスクの値を明示せずにビットマスクを実装できます。

```text
constset BitMaskEnum : uint
{
    ABC = 1 << 0,
    DEF = 1 << 1,
    ACTIVE = 1 << 5,
}

bitstruct BitMask : uint
{
    bool abc : 0;
    bool def : 1;
    bool active: 5;
}

fn void test()
{
    // Classic bit mask:
    BitMaskEnum foo = BitMaskEnum.ABC | BitMaskEnum.DEF;
    BitMaskEnum bar = BitMaskEnum.ACTIVE | BitMaskEnum.ABC;
    BitMaskEnum baz = foo & bar;
    if (baz & BitMaskEnum.ACTIVE) { ... }
    
    // Using a bitstruct
    BitMask a = { .abc, .def }; // Just .abc is the same as .abc = true
    BitMask b = { .active, .abc };
    BitMask c = a & b;
    if (c.active) { ... }
    
    assert((uint)b == (uint)bar, "Layout is the same");
}
```

<a id="source-bitstruct-type-properties"></a>

### ビット構造体型のプロパティ

ビット構造体には次のプロパティもあります。

1. `members` はビット構造体の全メンバーのリストを返します。
2. `inner` はビット構造体の格納型を返します。
