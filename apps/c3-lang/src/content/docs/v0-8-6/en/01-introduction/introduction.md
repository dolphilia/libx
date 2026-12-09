---
title: What Is C3?
description: A guide to the C3 Programming Language
order: 1
categoryOrder: 1
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/introduction.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---

> **Want To Download C3?**
>
> [Download C3](/docs/c3-lang/v0-8-6/en/02-getting-started/prebuilt-binaries/), available on Mac, Windows and Linux.

C3 is a general-purpose systems programming language for building native software.

<a id="source-ergonomics-and-safety"></a>

### 🦺 Ergonomics **and** Safety
- Optionals to safely and quickly handle errors and null.
- Defer to clean up resources.
- Slices and foreach for safe iteration.
- Contracts in comments, to add constraints to your code.
- Automatically free memory after use in `@pool` context.

<a id="source-performance-by-default"></a>

### ⚡ Performance **by** default
- Write SIMD vectors to program the hardware directly.
- Access to different memory allocators to fine tune performance.
- Zero overhead errors.
- Fast compilation times.
- LLVM backend for industrial strength optimisations.
- Easy to use inline assembly.

<a id="source-batteries-included-standard-library"></a>

### 🔋Batteries **included** standard library
- Dynamic containers and strings.
- Cross-platform abstractions for ease of use.
- Access to the native platform when you need it.

<a id="source-leverage-existing-c-or-c-libraries"></a>

### 🔧 Leverage **existing** C or C++ libraries
- Full C ABI compatibility.
- C3 can link C code, C can link C3 code.

<a id="source-modules-are-simple"></a>

### 📦 Modules **are** simple
- Modules namespace code.
- Modules make encapsulation simple with explicit control.
- Interfaces define shared behaviour to write robust libraries.
- Generic modules make extending code easier.
- Simple struct composition and reuse with struct subtyping.

<a id="source-macros-without-a-phd"></a>

### 🎓 Macros **without** a PhD
- Macros can be similar to normal functions.
- Or write code that understands the types in your code.


⚠️ Warning: Docs may not reflect current language state.
The C3 standard library and compiler are still evolving.
Please verify examples against the compiler and standard library directly.
If you spot mismatches, open a GitHub issue or help us fix them!
