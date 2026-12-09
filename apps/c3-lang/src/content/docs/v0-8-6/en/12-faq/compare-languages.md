---
title: Comparisons With Other Languages
description: How C3 compares to other languages
order: 50
categoryOrder: 12
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/faq/compare-languages.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"},{"kind":"editorial","context":{"anchor":"source-c_1","label":"C++"},"html":"<p>C++20 includes language modules. <a href=\"https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2021/p2412r0.pdf\">WG21 paper P2412R0, section 1</a></p>"},{"kind":"editorial","context":{"anchor":"source-rust","label":"Rust"},"html":"<p>Rust spells the standard enum <code>Option&lt;T&gt;</code>. Rust also defines fixed-size arrays <code>[T; N]</code> and the string slice <code>str</code> as language types. <a href=\"https://doc.rust-lang.org/std/option/enum.Option.html\">Option</a> · <a href=\"https://doc.rust-lang.org/reference/types/array.html\">Array types</a> · <a href=\"https://doc.rust-lang.org/stable/reference/types/str.html\">String slice type</a></p>"}]
---
An important question to answer is "How does C3 compare to other similar programming languages?".
Here is an extremely brief (and not yet complete) overview.

<a id="source-c"></a>

## C

As C3 is an evolution of C, the languages are quite similar.
C3 adds features, but also removes a few.



> **In C but not in C3**
>
> - Qualified types (`const`, `volatile` etc)
> - Unsafe implicit conversions

> **In C3 but not in C**
>
> - Module system
> - Operator overloading
> - Generics
> - Compile time execution and semantic macros
> - Integrated build system
> - Error handling
> - Defer
> - Value methods
> - Associated enum data
> - Distinct types and subtypes
> - Gradual contracts
> - Built-in slices
> - Foreach for iteration over arrays and types
> - Dynamic calls and types



<a id="source-c_1"></a>

## C++

C++ is a complex object-oriented "almost superset" of C. It tries to be everything to everyone,
while squeezing this into a C syntax. The language is well known for its
many pitfalls and quirky corners – as well as its long compile times.

C3 is in many ways different from C++ in the same way that C is different from C++,
but the semantic macro system and the generics close the gap in terms of writing
reusable generic code. The C3 module system and error handling is also very
different from how C++ does things.



> **In C++ but not in C3**
>
> - Objects and classes
> - RAII
> - Exceptions

> **In C3 but not in C++**
>
> - Module system (yet)
> - Integrated build system
> - Semantic macros
> - Error handling
> - Defer
> - Associated enum data
> - Built-in slices
> - Dynamic calls



<a id="source-rust"></a>

## Rust

Rust is a safe systems programming language. While not quite as complex as C++,
it is still a feature rich programming language with semantic macros, traits and
pattern matching to mention a few.

Error handling is handled using `Result` and `Optional`, which is similar to how C3 works.

C3 compares to Rust much like C, although the presence of built-in slices and 
strings reduces the places where C3 is unsafe. Rust provides arrays and strings,
but they are not built in.



> **In Rust but not in C3**
>
> - RAII
> - Memory safety
> - Safe union types with functions
> - Different syntax from C
> - Pattern matching
> - Async built in

> **In C3 but not in Rust**
>
> - Same ease of programming as C
> - Gradual contracts
> - Familiar C syntax and behaviour
> - Dynamic calls



<a id="source-zig"></a>

## Zig

Zig is a systems programming language with extensive compile time execution to
enable polymorphic functions and parameterized types. It aims to be a C replacement.

Compared to C3, Zig tries to be a completely new language in terms of syntax and feel.
C3 uses macros to a modest degree, whereas it is more pervasive in Zig, and C3 does not depart from C to the same degree. 
Like Rust, it features slices as a first-class type. The standard library uses an explicit allocator 
to allow it to work
with many different allocation strategies.

Zig is a very ambitious project, aiming to support as many types of platforms as
possible.




> **In Zig but not in C3**
>
> - Pervasive compile time execution with type generation
> - Memory allocation failure is an error
> - Build toolchain is scripted using build files written in Zig
> - Different syntax and behaviour compared to C
> - Structs define namespace
> - Async primitives built in\*
> - Arbitrary integer sizes

> **Note**
>
> *Note that as of this writing, async is temporarily missing from Zig.




> **In C3 but not in Zig**
>
> - Module system.
> - Operator overloading
> - C ABI compatibility by default
> - First-class lambdas\*
> - Macros with lazy parameters and/or trailing bodies.
> - Gradual contracts
> - Dynamic interfaces
> - Familiar C syntax and behaviour
> - Declarative integrated build system
> - Built-in benchmarks

> **Note**
>
> *In Zig, you can achieve a similar result by creating an anonymous struct with a single function.





<a id="source-jai"></a>

## Jai

Jai is a programming language aimed at high performance game programming.
It has an extensive compile time meta programming functionality, even
to the point of being able to run programs at compile time. It also
has compile-time polymorphism, a powerful macro system and uses 
an implicit context system to switch allocation schemes.



> **In Jai but not in C3**
>
> - Pervasive compile time execution
> - Jai's compile time execution is the build system.
> - Different syntax and behaviour compared to C
> - More powerful macro system than C3
> - Implicit constructors

> **In C3 but not in Jai**
>
> - Module system
> - Declarative integrated build system
> - Gradual contracts
> - Familiar C syntax and behaviour
> - Fairly small language
> - Dynamic interfaces



<a id="source-odin"></a>

## Odin

Odin is a language built for high performance but tries to remain
a simple language to learn. Superficially the syntax shares much with
Jai, and some of Jai's features things – like an implicit context – also show up
in Odin. In contrast with both Jai and Zig, Odin uses only minimal compile time evaluation
and instead only relies on parametric polymorphism to ensure reuse.
It also contains conveniences, like maps and arrays built into
the language. For error handling it relies on Go style tuple returns.



> **In Odin but not in C3**
>
> - Different syntax and behaviour compared to C
> - Ad hoc parametric polymorphism
> - Multiple return values
> - Error handling through multiple returns
> - A rich built-in set of types for maths

> **In C3 but not in Odin**
>
> - Familiar C syntax and behaviour
> - Semantic macros
> - Value methods
> - Gradual contracts
> - Built-in error handling
> - Dynamic interfaces
> - Operator overloading



<a id="source-d"></a>

## D

D is an incredibly extensive language. It covers anything C++ does and adds much more.
D manages this with much fewer syntactic quirks than C++. It is a strong,
feature-rich language.



> **In D but not in C3**
>
> - Objects and classes
> - RAII
> - Exceptions
> - Optional GC
>
> - *+ Many, many more features.* 

> **In C3 but not in D**
>
> - Fairly small language


