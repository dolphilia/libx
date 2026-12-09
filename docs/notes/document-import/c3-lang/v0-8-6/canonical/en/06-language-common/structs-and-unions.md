---
title: Structs and unions
description: Learn how C3 structs and unions work
order: 20
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/structs-and-unions.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---

<a id="source-structs"></a>

## Structs

Structs are always named:

```text
struct Person
{
    char age;
    String name;
}
```

A struct's members may be accessed using dot notation, even for pointers to structs.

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
(One might wonder whether it's possible to take a `Person**` and use dot access. – It's not allowed, only one level of dereference is done.)

To change alignment and packing, [attributes](/docs/c3-lang/v0-8-6/en/06-language-common/attributes/) such as `@packed` may be used.

<a id="source-initializing-structs"></a>

### Initializing structs

Structs are typically initialized with an initializer list, which is a list of arguments inside of `{ }`. For example, we can initialize our `Person` struct above like this:

```text
Person p = { 21, "John Doe" };
```

But we can also use so-called designated initialization, where the explicit names of the members are assigned to, with a leading `.`:

```text
Person p = { .age = 21, .name = "John Doe" };
```

With designated initializers we do not need to initialize all fields. The rest of the fields will automatically be zeroed out:

```text
Person p = { .name = "John Doe" }; // p.age is 0
```

If a type contains members which in turn are structs or unions or arrays, then their members may be initialized using repeated `.name` syntax:

```text
struct Test
{
    Person owner;
    Person subscriber;
}

Test t = { .owner = { 21, "John Doe" }, .subscriber.age = 42, .subscriber.name = "Test Person" };
```

<a id="source-struct-initializer-splatting"></a>

#### Struct initializer splatting

It's possible to use the `...` operator together with designated initializers to provide defaults that are overwritten by later assignments:

```text
Person p = { 21, "John Doe" };
Person p_new = { ...p, .age = 22 };  // Same as { 22, "John Doe" }
```

<a id="source-struct-subtyping"></a>

### Struct subtyping

C3 allows creating struct subtypes using `inline`:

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

## Union types

Union types are defined just like structs and are fully compatible with C.

```text
union Integral
{
    char as_byte;
    short as_short;
    int as_int;
    long as_long;
}
```

As usual, unions are used to hold one of many possible values:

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

Note that unions only take up as much space as their largest member, so `Integral::size` is equivalent to `long::size`.


<a id="source-nested-sub-structs-unions"></a>

## Nested sub-structs / unions

Just like in C99 and later, nested anonymous sub-structs / unions are allowed. Note that
the placement of struct / union names is different to match the difference in declaration.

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

## Union and structs type properties

Structs and unions also support the `members` property, which returns a list of struct/union members.

