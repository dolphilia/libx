---
title: Alias
description: The `alias` statement
order: 30
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/alias.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"},{"kind":"editorial","html":"<p>In C3 0.8.6, the declaration <code>Foo f = 0;</code> shown here is rejected for <code>typedef Foo = int;</code>. An explicit cast <code>(Foo)0</code> works, as does declaring the type with <code>@constinit</code>. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/attributes.md#constinit\">Fixed upstream source</a></p>","context":{"anchor":"source-typedef-types","label":"typedef types"}}]
---

<a id="source-the-alias-statement"></a>

# The `alias` statement

The `alias` statement in C3 is intended for making new names for function pointers, identifiers, types and modules.

<a id="source-defining-a-type-alias"></a>

## Defining a type alias

`alias <type alias> = <type>` creates a type alias. A Type `alias` needs to follow the naming convention of user defined types (i.e. a capitalized
name with at least one lower case letter).

```text
alias CharPtr = char*;
alias Numbers = int[10];
```

Function pointers _must_ be aliased in C3. The syntax is somewhat different from C:

```text
alias Callback = fn void(int a, bool b);
```

This defines an alias to function pointer type of a function that returns nothing and requires two arguments: an int and a bool. Here is a sample to illustrate usage:

```text
Callback cb = &my_callback;
cb(10, false);
```

<a id="source-typedef-types"></a>

## typedef types

A `typedef` creates a new type.
A `typedef` does _not_ implicitly convert to or from any other type, unlike a type `alias`.
Literals will convert to the `typedef` types if they would convert to the underlying type.

Because a `typedef` type is a new type, it can have its own methods, like any other user-defined type.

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

When interacting with various APIs it is sometimes desirable for `typedef` types to implicitly convert *to*
its base type, but not *from* that type.

Behaviour here is analogous how structs may use `inline` to create struct subtypes.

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

## Function and variable aliases

`alias` can also be used to create aliases for functions and variables.

The syntax is `alias <alias> = <original identifier>`.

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

#### Module aliases

`alias` can create an alternate name for a module, providing a custom shorthand for qualified access:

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

A module alias may be used wherever a module path is expected in qualified-name expressions.

> **Note**
>
> Unlike other aliases, module aliases have `@local` visibility by default — they are only visible
> within the current module section.

<a id="source-using-alias-to-create-generic-types-functions-and-variables"></a>

## Using `alias` to create generic types, functions and variables

It is recommended to favour using alias to create aliases for parameterized types, but it can also be used for parameterized functions and variables:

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

An alias can also be declared as generic itself, with the parameter list placed after the alias name:

```text
alias Pair<Type> = Type[2];

Pair{int} coords = { 10, 20 };
Pair{double} point = { 1.5, 2.5 };
```

<a id="source-conditional-aliases"></a>

## Conditional aliases

An alias may use a compile-time ternary expression to conditionally select its target (for example, based on `$feat(...)`):

```text
alias FileHandle = $feat(WIN32) ? Win32Handle : PosixHandle;
alias open_file = $feat(WIN32) ? win32_open : posix_open;
```

The ternary condition is evaluated at compile time, and the selected branch becomes the alias target.

<a id="source-function-pointer-default-arguments-and-named-parameters"></a>

## Function pointer default arguments and named parameters

It is possible to attach default arguments to function pointer aliases. There is no requirement
that the function has the same default arguments. In fact, the function pointer may have
default arguments where the function doesn't have it and vice-versa. Calling the function
directly will then use the function's default arguments, whereas calling through the function pointer
will use the function pointer alias's default argument.

Similarly, named parameter arguments follow the alias definition when calling through the
function pointer:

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
