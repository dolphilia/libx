---
title: Undefined Behaviour
description: Undefined Behaviour
order: 41
categoryOrder: 9
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-rules/undefined-behaviour.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"},{"kind":"editorial","html":"<p>The C3 0.8.6 help lists <code>-O0</code> and <code>-O1</code> as safe and <code>-O2</code> as unsafe by default. <code>--safe=yes</code> or <code>--safe=no</code> selects safety checks explicitly. The table describes whether the checks can trap in safe builds.</p>","context":{"anchor":"source-list-of-undefined-behaviours","label":"List of undefined behaviours"}}]
---

Like C, C3 uses undefined behaviour. In contrast, C3 will *trap* - that is, print an error trace and abort – on undefined behaviour in debug builds. This is similar to using C with a UB sanitizer. It is only during release builds that actual undefined behaviour occurs.

In C3, undefined behaviour means that the compiler is free to interpret *undefined behaviour as if behaviour cannot occur*.

In the example below:

```text
uint x = foo();
uint z = 255 / x;
return x != 0;
```

The case of `x == 0` would invoke undefined behaviour for `255/x`. For that reason, 
the compiler may assume that `x != 0` and compile it into the following code: 

```text
foo();
return true;
```

As a contrast, the safe build will compile code equivalent to the following.

```text
uint x = foo();
if (x == 0) trap("Division by zero")
return true;
```

<a id="source-list-of-undefined-behaviours"></a>

## List of undefined behaviours

The following operations cause undefined behaviour in release builds of C3:

| operation | will trap in safe builds |
| --------- | :----------------------: |
| int / 0 | Yes |
| int % 0 | Yes |
| reading explicitly uninitialized memory | Possible\* |
| array index out of bounds | Yes |
| dereference `null` | Yes |
| dereferencing memory not allocated | Possible\* |
| dereferencing memory outside of its lifetime | Possible\* |
| casting pointer to the incorrect array | Possible\* |
| violating pre or post conditions | Yes |
| violating asserts | Yes |
| reaching `unreachable()` code | Yes |
| modifying a string literal through a slice or pointer | Possible\* |

\* "Possible" indicates trapping is implementation dependent.

<a id="source-list-of-implementation-dependent-behaviours"></a>

## List of implementation dependent behaviours

Some behaviour is allowed to differ between implementations and platforms.

| operation | will trap in safe builds | permitted behaviour |
| --------- | :----------------------: | :----------------: |
| comparing pointers of different provenance | Optional | Any result |
| subtracting pointers of different provenance | Optional | Any result |
| shifting by more or equal to the bit width | Yes | Any result |
| shifting by negative amount | Yes | Any result |
| conversion floating point <-> integer type is out of range | Optional | Any result |
| conversion between pointer types produces one with incorrect alignment | Optional | Any result / Error  |
| calling a function through a function pointer that does not match the function | Optional | Any result / Error |
| modifying a `const` variable | Optional | Partial modification / Error |

<a id="source-list-of-undefined-behaviour-in-c-which-is-defined-in-c3"></a>

## List of undefined behaviour in C, which is defined in C3

<a id="source-signed-integer-overflow"></a>

### Signed Integer Overflow

Signed integer is always wrapped using 2s complement.

<a id="source-modifying-the-intermediate-results-of-an-expression"></a>

### Modifying the intermediate results of an expression

Behaves as if the intermediate result was stored in a variable on the stack.
