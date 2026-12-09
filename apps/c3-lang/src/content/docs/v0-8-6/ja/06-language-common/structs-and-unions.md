---
title: 構造体と共用体
description: C3 の構造体と共用体の仕組み
order: 20
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/structs-and-unions.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-structs"></a>

## 構造体

構造体には名前を付けます。

```text
struct Person
{
    char age;
    String name;
}
```

構造体のメンバーにはドット記法でアクセスできます。構造体へのポインターでも同じ記法を使えます。

```text
fn void test()
{
    Person p;
    p.age = 21;
    p.name = "John Doe";

    io::printfn("%s is %d years old.", p.name, p.age);

    Person* p_ptr = &p;
    p_ptr.age = 20; // Ok!

    io::printfn("%s is %d years old.", p_ptr.name, p_ptr.age);
}
```
（`Person**` にドット記法を使うことはできません。自動的な間接参照は 1 段階だけです。）

アラインメントやパッキングは、`@packed` などの[属性](/docs/c3-lang/v0-8-6/ja/06-language-common/attributes/)で変更できます。

<a id="source-initializing-structs"></a>

### 構造体の初期化

構造体の初期化には通常、`{ }` で囲んだ値の並びである初期化子リストを使います。上の `Person` 構造体は次のように初期化できます。

```text
Person p = { 21, "John Doe" };
```

指示付き初期化では、先頭に `.` を付けたメンバー名を明示して値を割り当てます。

```text
Person p = { .age = 21, .name = "John Doe" };
```

指示付き初期化では、すべてのフィールドを初期化する必要はありません。省略したフィールドは自動的にゼロ初期化されます。

```text
Person p = { .name = "John Doe" }; // p.age is 0
```

型のメンバーに構造体、共用体、配列が含まれる場合は、`.name` 形式をつないでその内部を初期化できます。

```text
struct Test
{
    Person owner;
    Person subscriber;
}

Test t = { .owner = { 21, "John Doe" }, .subscriber.age = 42, .subscriber.name = "Test Person" };
```

<a id="source-struct-initializer-splatting"></a>

#### 構造体の初期化子の展開

指示付き初期化子と演算子 `...` を組み合わせると、既定値を与え、その後の指定で上書きできます。

```text
Person p = { 21, "John Doe" };
Person p_new = { ...p, .age = 22 };  // Same as { 22, "John Doe" }
```

<a id="source-struct-subtyping"></a>

### 構造体のサブタイプ

C3 では `inline` を使って構造体のサブタイプを作れます。

```text
struct ImportantPerson
{
    inline Person person;
    String title;
}

fn void print_person(Person p)
{
    io::printfn("%s is %d years old.", p.name, p.age);
}


fn void test()
{
    ImportantPerson important_person;
    important_person.age = 25;
    important_person.name = "Jane Doe";
    important_person.title = "Rockstar";

    // Only the first part of the struct is copied.
    print_person(important_person);
}
```

<a id="source-union-types"></a>

## 共用体型

共用体型の定義方法は構造体と同じで、C と完全に互換です。

```text
union Integral
{
    char as_byte;
    short as_short;
    int as_int;
    long as_long;
}
```

共用体には、メンバーのいずれかの値を格納します。

```text
fn void test()
{
    Integral i;
    i.as_byte = 40; // Setting the active member to as_byte

    i.as_int = 500; // Changing the active member to as_int

    // Undefined behaviour: as_byte is not the active member,
    // so this will probably print garbage.
    io::printfn("%d\n", i.as_byte);
}
```

共用体のサイズは最大のメンバーに合わせて決まるため、この例では `Integral::size` と `long::size` が等しくなります。

<a id="source-nested-sub-structs-unions"></a>

## 入れ子の構造体と共用体

C99 以降の C と同様に、名前のない構造体や共用体を入れ子にできます。構造体や共用体の名前の位置は、宣言構文の違いに合わせて C と変わります。

```text
struct Person
{
    char age;
    String name;
    union
    {
        int employee_nr;
        uint other_nr;
    }
    union subname
    {
        bool b;
        Callback cb;
    }
}
```

<a id="source-union-and-structs-type-properties"></a>

## 共用体型と構造体型のプロパティ

構造体と共用体は、メンバーのリストを返す `members` プロパティも持ちます。
