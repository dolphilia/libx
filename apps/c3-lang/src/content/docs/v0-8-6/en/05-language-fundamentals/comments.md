---
title: Comments & Documentation
description: Comments & Documentation
order: 16
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/comments.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---
C3 has four distinct comment types:

1. The normal `//` single line comment.
2. The classic `/* ... */` multi-line C style comment, but unlike in C they are allowed to nest.
3. Documentation comments `<* ... *>` the text within these comments will be parsed as documentation and optional [Contracts](/docs/c3-lang/v0-8-6/en/06-language-common/contracts/) on the following code.
4. Shebang comment `#!`, which works like a single line comment, but is only valid as the first two characters in a file.

<a id="source-doc-contracts"></a>

## Doc contracts

Documentation contracts start with `<*` and must be terminated using `*>`.
Any initial text up until the first `@`-directive on a new line will be interpreted as
free text documentation.

For example:

```text
<*
 Here are some docs.
 @param num_foo : `The number of foos.`
 @require num_foo > 4
 @require num_foo <= 100 : "Prevent too many foos."
 @deprecated
 @mycustom "2"
*>
fn void bar(int num_foo)
{
    io::printfn("%d", num_foo);
}
```

<a id="source-doc-contracts-are-parsed"></a>

#### Doc Contracts Are Parsed

The following was extracted:

- The function description: *"Here are some docs."*
- The `num_foo` parameter has the description: *"The number of foos"*.
- A [Contract](/docs/c3-lang/v0-8-6/en/06-language-common/contracts/) annotation for the compiler: `@require num_foo > 4` which tells the compiler and a user of the function that a precondition is that `num_foo` must be greater than 4.
- A second contract annotation with the description: *"Prevent too many foos"*.
- A function [Attribute](/docs/c3-lang/v0-8-6/en/06-language-common/attributes/) marking it as `@deprecated`, which displays warnings.
- A custom function [Attribute](/docs/c3-lang/v0-8-6/en/06-language-common/attributes/) `@mycustom`. The compiler is free to silently ignore custom Attributes, they can be used to optionally emit warnings, but are otherwise ignored.

<a id="source-available-annotations"></a>

### Available annotations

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

See [Contracts](/docs/c3-lang/v0-8-6/en/06-language-common/contracts/) for information regarding `@require`, `@ensure`, `@return?`, `@const`, `@pure`.
