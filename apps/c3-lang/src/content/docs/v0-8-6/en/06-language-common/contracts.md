---
title: Contracts
description: Contracts
order: 27
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/contracts.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"},{"kind":"editorial","html":"<p>The level 2 entry <code>@ensures</code> refers to the post-condition annotation spelled <code>@ensure</code>. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/contracts.md#post-conditions\">Fixed upstream source</a></p>","context":{"anchor":"source-contract-support","label":"Contract support"}}]
---

Contracts are optional pre- and post-condition checks that the compiler may 
use for static analysis, runtime checks and optimization. Note that 
_conforming C3 compilers are not obliged to use contracts_. 

However, violating either pre- or post-conditions is unspecified behaviour, 
and a compiler may optimize code as if they are always true – even if 
a potential bug may cause them to be violated.

In safe mode, pre- and post-conditions are checked using runtime asserts.

<a id="source-why-is-contract-analysis-optional-for-compilers"></a>

#### Why is contract analysis optional for compilers?

A frequent question is: "why are contracts opt-in rather than mandatory"? The answer to this is that it allows C3 compilers to be built for resource-constrained environments where it is challenging to fit static analysis. It also makes it simpler to build simple C3 compilers for learning purposes.

Conversely, it should be easy for advanced compilers to have enough information to do advanced static analysis as part of the regular compilation step, so it is important that the constraints are explicit and available. 

<a id="source-pre-conditions"></a>

# Pre-conditions

Pre-conditions are usually used to validate incoming arguments.
Each condition must be an expression that can be evaluated to a boolean.
Pre-conditions use the `@require` annotation, and optionally can have an
error message to display after them.

```text
<*
 @require foo > 0, foo < 1000 : "optional error msg"
*>
fn int test_foo(int foo)
{
    return foo * 10;
}
```

A `@require` clause may also be prefixed with a parameter name in brackets as a pinpoint contract:

```text
<*
 @require [a] a > 0 : "a must be greater than zero"
*>
fn int scale(int a, int b)
{
    return a * b;
}
```

If we now write the following code:

```text
fn void main()
{
    test_foo(0);
}
```

With *c3c* (the standard C3 compiler) we will get a compile time error, saying
that the contract is violated. However, expressions requiring more static analysis
are often only caught at runtime.

<a id="source-post-conditions"></a>

# Post conditions

Post-conditions are evaluated to make checks on the resulting state after passing through the function.
The post-condition uses the `@ensure` annotation. Where `return` is used to represent the return value from the function.

```text
<*
 @require foo != null
 @ensure return > foo.x
*>
fn uint check_foo(Foo* foo)
{
    uint y = abs(foo.x) + 1;
    // If we had row: foo.x = 0, then this would be a runtime contract error.
    return y * abs(foo.x);
}
```

<a id="source-return-value-documentation"></a>

# Return value documentation

The `@return` annotation documents the return value of a function:

```text
<*
 @return `The scaled value of foo.`
*>
fn int scale_foo(int foo)
{
    return foo * 10;
}
```

<a id="source-fault-documentation"></a>

## Fault documentation

The `@return?` annotation documents the faults that a function may return.
Specific faults can be listed, faults from another function can be referenced
using the `<func>!` syntax, or both can be combined:

```text
<*
 @return? check_triangle!, io::EOF
*>
fn TriangleKind? get_triangle_kind(Triangle* triangle)
{
    check_triangle(triangle)!;
    // ...
}
```

Using `@return? some_func!` will include all faults returned by `some_func`.
This can be combined with additional fault values.

<a id="source-parameter-annotations"></a>

## Parameter annotations

`@param` supports `[in]`, `[out]`, `[inout]`, `[own]`, `[drop]` and `[init]`.
These are only applicable for pointer arguments.

`[in]` disallows writing to the variable, `[out]` disallows reading from the
variable. Without an annotation, pointers may both be read from and written to
without checks. If an `&` is placed in front of the annotation (e.g. `[&in]`),
then this means the pointer must be non-null and is checked for `null`.

`[own]` signifies that the function will in some way retain the variable beyond
the scope of the function, `[drop]` means that the pointer and the data pointed
to will be invalid when the function returns, and `[init]` means that the data
pointed to will be initialized by the function.

These annotations can be used by the compiler for static analysis and also
documents the function or macro.

| Type          | readable? | writable? | use as "in"? | use as "out"? | use as "inout"? |
|---------------|:---------:|:---------:|:------------:|:-------------:|:---------------:|
| no annotation |    Yes    |    Yes    |     Yes      |      Yes      |       Yes       |
| `in`          |    Yes    |    No     |     Yes      |      No       |        No       |
| `out`         |    No     |    Yes    |      No      |      Yes      |        No       |
| `inout`       |    Yes    |    Yes    |     Yes      |      Yes      |       Yes       |

However, it should be noted that the compiler might not detect whether the
annotation is correct or not! This program might compile, even though it's
strictly incorrect.

```text
<*
 @param [&in] i
*>
fn void lying_func(int* i)
{
    int* b = i;
    *b = 2; // Circumvent checks!
}

fn void test()
{
    int a = 1;
    lying_func(&a);
    io::printfn("%d", a); // Might print 2!
}
```

However, compilers detect this(\*)

```text
<*
 @param [&in] i
*>
fn void bad_func(int* i)
{
    *i = 2; // <- Compiler error: cannot write to "in" parameter
}
```

\* *The spec allows a barebones compiler to completely ignore contracts.
   Using such a compiler even this check might be ignored.*

<a id="source-pure-in-detail"></a>

### Pure in detail

The `pure` annotation allows a program to make assumptions in regard to how the function treats global variables.
Unlike for `const`, a pure function is not allowed to call a function which is known to be impure.

However, just like for `const` the compiler might not detect whether the annotation
is correct or not! This program might compile, but will behave strangely:

```text
int i = 0;

fn void bad_func()
{
    i = 2;
}

<*
 @pure
*>
fn void lying_func()
{
    bad_func() @pure; // Call bad_func by assuring it is pure!
}

fn void main()
{
    i = 1;
    lying_func();
    io::printfn("%d", i); // Might print 2!
}
```

Circumventing "pure" annotations will cause the compiler to optimize under the assumption
that globals are not affected, even if this isn't true.


<a id="source-pre-conditions-for-macros"></a>

# Pre-conditions for macros

In order to check macros, it's often useful to use the builtin `$defined`
function which returns true if the code inside would pass semantic checking.


```text
<*
 @require $defined(resource.open, resource.open()) : `Expected resource to have an "open" function`
 @require resource != null
 @require $defined(void* p = resource.open())
*>
macro open_resource(resource)
{
    return resource.open();
}
```

<a id="source-contract-support"></a>

# Contract support

A C3 compiler may have different levels of contract use:

| Level | Behaviour                                                                                                                                    |
|-------|----------------------------------------------------------------------------------------------------------------------------------------------|
| 0     | Contracts are only semantically checked                                                                                                      |
| 1     | `@require` may be compiled into asserts inside of the function. Compile time violations detected through constant folding should not compile |
| 2     | As Level 1, but `@ensures` are also checked                                                                                                  |
| 3     | `@require` is added at caller side as well                                                                                                   |
| 4     | Static analysis is extended beyond compile time folding |

The c3c compiler currently does level 3 checking.

<a id="source-annotations-quick-reference"></a>

# Annotations quick reference

| Name          | Format                                                                         |
|---------------|:-------------------------------------------------------------------------------|
| `@param     ` | `@param [<ref>]`[^1] `<param> [ : <description>]`[^3]                          |
| `@return    ` | `@return <description>`                                                        |
| `@return?   ` | `@return? [<func>!], [<fault1>, <fault2>, ..., [: <description>]]`[^3]         |
| `@require   ` | `@require [<param>]`[^2] `<expr1>, <expr2>, ..., [: <description>]`[^3]        |
| `@ensure    ` | `@ensure <expr1>, <expr2>, ..., [: <description>]`[^3]                         |
| `@deprecated` | `@deprecated [<description>]`[^3]                                              |
| `@pure      ` | `@pure`                                                                        |

[^1]: `[<ref>]` is an optional mutability description e.g. `[&in]`
[^2]: `[<param>]` is an optional pinpoint parameter target e.g. `@require [a] a > 0`
[^3]: `[<description>]` denotes that a description is optional
