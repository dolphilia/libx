---
title: Generics
description: Generics
order: 31
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/generics.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---

Generics allow you to create code that works with arbitrary types.

```text
// If the module section is generic,
// then all its declarations are as well
module my_module <Type>;

// Parameterized struct
struct MyStruct
{
    Type a, b;
}

// Parameterized function
fn Type square(Type t)
{
    return t * t;
}
```

We can rewrite this with individual generic declarations:

```text
module my_module;

struct MyStruct <Type>
{
    Type a, b;
}

fn Type square(Type t) <Type>
{
    return t * t;
}
```

Aliases can be individual generic declarations too:

```text
alias Pair<Type> = Type[2];
```

<a id="source-parameter-types"></a>

### Parameter types

Generic parameters may be types or int, bool and enum constants. In the case of types, they are written as if it was a regular type alias, e.g `Type`. Constant parameters are written as if they were constant aliases, e.g. `MY_CONST`, `COUNT` etc.

```text
// TypeA, TypeB, TypeC are generic parameters.
module vector <TypeA, TypeB, TypeC>;
```

An example parameterized by a constant as well as a type:
```text
module custom_type <Type, VALUE>;

struct Example
{
    Type[VALUE] arr;
}
```

<a id="source-using-generic-parameters"></a>

### Using generic parameters

The code in a generic declaration uses the parameters as if they were types / constant aliases in the scope:

```text
module foo_test <Type1, MY_CONST>;

struct Foo
{
   Type1 a;
}

fn Type1 test(Type1 b, Foo* foo)
{
   return foo.a + b + MY_CONST;
}
```

<a id="source-using-generics"></a>

### Using generics

To use a generic function or type, we can either define an alias for it, or invoke it directly with its parameters:

```text
import foo_test;

alias FooFloat = Foo {float, 3};
alias test_float = foo_test::test {float, 3};

...

FooFloat f;
Foo{int, 3} g;

...

test_float(1.0, &f);
foo_test::test{int, 3} (1, &g);
```

<a id="source-generics-are-grouped"></a>

### Generics are grouped

All generics that are defined in the same parameterized module section are instantiated together, but so are any other generics in the same module that has identical parameters:

```text
module abc <Test>;
// Belongs to generic 1
fn Test test1(Test a)
{
    return a + 1;
}

module abc;

// Belongs to generic 1
struct Foo <Test>
{
    Test a;
}

// Belongs to generic 1
fn Foo test2(Test b) <Test>
{
    return (Foo) { .a = b };
}

// Different parameter name, defines a new generic 2
fn Test2 test3(Test2 a) <Test2>
{
    return a * a;
}

fn void main()
{
    // This will instantiate Foo, test2 and test1, 
    // but not test3
    Foo{int} a;
}
```

<a id="source-generic-contracts"></a>

### Generic contracts

Just like for macros, optional constraints may be added to improve compile errors:

```text
<*
 @require $defined(TypeB b = 1, TypeC c = 1)
 @require $defined(TypeA a = (TypeB)1, TypeA a2 = (TypeC)1)
*>
module vector <TypeA, TypeB, TypeC>;

/* .. code  .. */
```

```text
alias test_function = vector::test_func {Bar, float, int};

// This would give the error
// --> Parameter(s) failed validation:
//     @require "$defined(TypeA a = (TypeB)1, TypeA a2 = (TypeC)1)" violated.
```

In general, contracts placed on types and identifiers will combine. However, contracts on generic functions and macros do not carry over to the aggregated generic contract:

```text
module foo;

<* @require Test::kind == TypeKind.SIGNED_INT *>
struct Foo <Test>
{
    Test a;
}

<* @require Test::size < 4 *>
fn Test testme(Test t) <Test>
{
    return t * 2;
}

fn void main()
{
    // This would trigger the generic contract, placed on Foo:
    // testme{float}(2.0f);
    // However this is fine, since
    // the function contract is not checked unless invoked:
    Foo{long} x;
}
```

<a id="source-methods-on-generic-types"></a>

### Methods on generic types

Methods can be added to generic types, extending all instantiations of the type and allowing the methods to access the type's generic parameters:

```text
module foo;

struct Foo <Type>
{
    Type a;
}

module bar;
import foo, std::io;

fn Type Foo.add(self, Type b) => self.a + b;

fn void main()
{
    Foo{int} f1 = { 3 };
    Foo{double} f2 = { 3.4 };
    io::printn(f1.add(5));
    io::printn(f2.add(5));
}
```

We can also extend a particular instance, but in that case we do not access the parameterization.

```text
module foo;
struct Foo <Type> { Type a; }

module bar;
import foo, std::io;

fn int Foo{int}.add(self, int b) => self.a + b;

// The below code would print "Error: 'Type' could not be found, did you spell it right?"
// fn Type Foo{int}.sub(self, Type b) => self.a - b; 

fn void main()
{
    Foo{int} f1 = { 3 };
    Foo{double} f2 = { 3.4 };
    io::printn(f1.add(5));
    // io::printn(f2.add(5)); ERROR - There is no field or method 'Foo{double}.add'
}
```
