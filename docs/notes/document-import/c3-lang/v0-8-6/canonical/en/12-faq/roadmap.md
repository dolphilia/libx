---
title: Roadmap For C3
description: Roadmap For C3
order: 52
categoryOrder: 12
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/roadmap.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---


> **Want To Download C3?**
>
> [Download C3](/docs/c3-lang/v0-8-6/en/02-getting-started/prebuilt-binaries/), available on Mac, Windows and Linux.

<a id="source-c3-roadmap"></a>

## C3 Roadmap

<a id="source-c3-is-feature-stable"></a>

### C3 Is Feature Stable

The C3 `0.8.x` series can be run in production with the same general caveats for using any pre-`1.0` software.

While we strive to have zero bug count, there are still bugs being 
found. This means that anyone using it in production would need to stay
 updated with the latest fixes.

The focus of `0.8`–`0.9` will be fleshing out the cross-platform standard 
library and making sure the syntax and semantics are solid. Also, the 
toolchain will expand and improve. [Please refer to this issue for what's 
left in terms of features for `1.0`](https://github.com/c3lang/c3c/issues/1456).


The intended roadmap has one major `0.1` release per year:



| Date       |  Release  |
|------------|-----------|
| 2027-06-01 |    0.9    |
| 2028-06-01 |    1.0    |



<a id="source-compatibility"></a>

### Compatibility

Minor releases in the same major release series are compatible. 

For example `0.6.0`, `0.6.1`, ... `0.6.x` are compatible and `0.7.0`, `0.7.1`, ... `0.7.x` are compatible.


<a id="source-standard-library"></a>

### Standard library
The standard library is less mature than the compiler. It needs more 
functionality and more tests. The compiler reaching a `1.0` release only 
means a language freeze, the standard library will continue to evolve 
past the `1.0` release.
