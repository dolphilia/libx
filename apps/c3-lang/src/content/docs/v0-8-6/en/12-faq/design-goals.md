---
title: Design Goals & Background
description: Design Goals & Background
order: 53
categoryOrder: 12
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/design-goals.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---

> **Want To Download C3?**
>
> [Download C3](/docs/c3-lang/v0-8-6/en/02-getting-started/prebuilt-binaries/), available on Mac, Windows and Linux.

<a id="source-design-goals"></a>

## Design goals

- Procedural language, with a pragmatic ethos to get work done.
- Minimalistic, no feature should be unnecessary or redundant.
- Stay close to C - only change where there is a significant need.
- Learning C3 should be easy for a C programmer.
- Seamless C integration.
- Ergonomic common patterns.
- Data is inert.
- Zero Is Initialization (ZII).<sup>*</sup>
- Avoid "big ideas".

<sup>*</sup> *"Zero Is Initialization" is an idiom where types and code
are written so that the zero value is a meaningful, initialized
state.*

<a id="source-features"></a>

## Features

- [Full C ABI compatibility](/docs/c3-lang/v0-8-6/en/06-language-common/cinterop/)
- [Module system](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/modules/) 
- [Operator overloading](/docs/c3-lang/v0-8-6/en/07-generic-programming/operator-overloading/)
- [Generic modules](/docs/c3-lang/v0-8-6/en/07-generic-programming/generics/)
- [Design by contract](/docs/c3-lang/v0-8-6/en/06-language-common/contracts/)
- [Zero overhead errors](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-what-is-an-optional)
- [Semantic macro system](/docs/c3-lang/v0-8-6/en/07-generic-programming/macros/)
- [First-class SIMD vector types](/docs/c3-lang/v0-8-6/en/06-language-common/vectors/)
- [Struct subtyping](/docs/c3-lang/v0-8-6/en/06-language-common/structs-and-unions/#source-struct-subtyping)
- [Safe array access using slices](/docs/c3-lang/v0-8-6/en/06-language-common/arrays/#source-slice)
- [Safe array iteration using foreach](/docs/c3-lang/v0-8-6/en/06-language-common/arrays/#source-iteration-over-arrays)
- [Easy to use inline assembly](/docs/c3-lang/v0-8-6/en/10-misc-advanced/asm/)
- [Cross-platform standard library which includes dynamic containers and strings](https://c3-lang.org/standard-library/docs.html)
- LLVM backend

<a id="source-c3-background"></a>

## C3 Background

C3 is an evolution of C, a general-purpose language designed for native software development. 
It preserves the paradigms and syntax of C as far as possible while adding modern features for building everything from systems software to applications.

C3 started as an experimental fork of the [C2 language](http://www.c2lang.org/) 
by [Bas van den Berg](https://github.com/bvdberg). 
It has evolved significantly, not just in syntax but also 
in regard to error handling, macros, generics and strings.

