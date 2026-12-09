---
title: Strings
description: Strings
order: 18
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/strings.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---
In C3, multiple string types are available, each suited to different use cases.

<a id="source-string"></a>

### `String`

```text
typedef String = inline char[];
```

- `String`s are usually the typical type to use, they can be sliced, compared etc ...
It is possible to access the length of a `String` instance through the  ` .len  `  operator.

> **Caution**
>
> A `String` or `ZString` created from a string literal, e.g. `String s = "abc";`, refers to constant data.
> Writing to it is undefined behaviour. Use an array, e.g. `char[4] s = "abc";`, to get a modifiable copy.
> See [Modifying string literals](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/basic-types-and-values/#source-modifying-string-literals).

<a id="source-zstring"></a>

### `ZString`

```text
typedef ZString = inline char*;
```

- `ZString` is used when working with C code, which expects null-terminated C-style strings of type `char*`.
It is a `typedef` so converting to a `ZString` requires an explicit cast. This helps to remind the user to check there is appropriate `\0` termination of the string data.


> **Caution**
>
> Ensure the terminal `\0` when converting from `String` to `ZString`.

<a id="source-wstring"></a>

#### `WString`

```text
typedef WString = inline Char16*;
```

- The `WString` type is similar to `ZString` but uses `Char16*`, typically for UTF-16 encoded strings. This type is useful for applications where 16-bit character encoding is required.

<a id="source-dstring"></a>

#### `DString`

```text
typedef DString (OutStream) = void*;
```

- `DString` is a dynamic string builder that supports various string operations at runtime, allowing for flexible manipulation without the need for manual memory allocation.
