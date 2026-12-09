---
title: Macros
description: Macros
order: 32
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/macros.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---
The macro capabilities of C3 reach across several constructs:
macros, [generic functions, generic modules](/docs/c3-lang/v0-8-6/en/07-generic-programming/generics/), [compile time variables](/docs/c3-lang/v0-8-6/en/07-generic-programming/compiletime/#source-compile-time-values)
(prefixed with `$`), macro compile time execution (using `$if`, `$for`, `$foreach`, `$switch`) and attributes.

<a id="source-a-quick-comparison-of-c-and-c3-macros"></a>

## A quick comparison of C and C3 macros

<a id="source-conditional-compilation"></a>

### Conditional compilation

```c
// C Macro
#if defined(x) && Y > 3
int z;
#endif

#ifdef FOO
int w;
#endif
```

```text
// C3 Macro
$if $defined(x) && Y > 3:
    int z;
$endif

// or
int w @feat(FOO);
```


<a id="source-macros"></a>

### Macros
```c
// C Macro
#define M(x) ((x) + 2)
#define Int32 int

// Use:
int y = M(foo() + 2);
Int32 b = y;
```

```text
// C3 Macro
macro m(x)
{
    return x + 2;
}
alias Int32 = int;

// Use:
int y = m(foo() + 2);
Int32 b = y;
```

<a id="source-dynamic-scoping"></a>

### Dynamic scoping
```c
// C Macro
#define Z() ptr->x->y->z
int x = Z();
```

```text
// C3 Macro
... currently no corresponding functionality ...
```

<a id="source-expression-arguments"></a>

### Expression arguments


```c
// C Macro
#define M(x, y) x = 2 * (y);
...
M(x, 3);
```

```text
// C3 Macro
macro @m(#x, y)
{
    #x = 2 * y;
}
...
@m(x, 3);
```

<a id="source-first-class-types"></a>

### First class types

```c
// C Macro
#define SIZE(T) (sizeof(T) + sizeof(int))
```

```text
// C3 Macro
macro size($Type)
{
    return $Type::size + int::size;
}
```

<a id="source-trailing-blocks-for-macros"></a>

### Trailing blocks for macros

```c
// C Macro
#define FOR_EACH(x, list) \
for (x = (list); x; x = x->next)

// Use:
Foo *it;
FOR_EACH(it, list)
{
    if (!process(it)) return;
}
```

```text
// C3 Macro
macro @for_each(list; @body(it))
{
    for ($Typeof(list) x = list; x; x = x.next)
    {
        @body(x);
    }
}

// Use:
@for_each(list; Foo* x)
{
    if (!process(x)) return;
}
```

<a id="source-first-class-names"></a>

### First class names

```c
// C Macro
#define offsetof(T, field) (size_t)(&((T*)0)->field)
```

```text
// C3 Macro
macro sz @offset($Type, #field)
{
    $Type* $t = null;
    return (sz)(iptr)&$t.$eval($stringify(#field));
}
```

<a id="source-declaration-attributes"></a>

### Declaration attributes

Consider these two examples comparing declaration attribute syntax in C vs C3:

```c
// C Macro
#define DEPRECATED_INLINE __attribute__((deprecated)) __attribute__((always_inline))
int foo(int x) DEPRECATED_INLINE { ... }
```

```text
// C3 Macro
attrmacro @DeprecatedInline = @deprecated, @inline;
fn int foo(int) @DeprecatedInline { ... }
```

<a id="source-declaration-macros"></a>

### Declaration macros
```c
// C Macro
#define DECLARE_LIST(name) List name = { .head = NULL };
// Use:
DECLARE_LIST(hello)
```

```text
// C3 Macro
... currently no corresponding functionality ...
```
<a id="source-stringification"></a>

### Stringification

```c
// C Macro
#define CHECK(x) do { if (!x) abort(#x); } while(0)
```

```text
// C3 Macro
macro @check(#expr)
{
    if (!#expr) abort($stringify(#expr));
}
```

<a id="source-top-level-evaluation"></a>

## Top level evaluation

Scripting languages usually have unbounded top level evaluation. The flexibility of this style of meta programming has a trade-off in making the code more challenging to understand.

In C3, top level compile time evaluation is limited to `@feat` for feature-flag-based gating, `@if` for parameter-dependent declarations inside generic modules, and a handful of other constrained compile time evaluation features (e.g. $assert). This makes the code easier to read, but comes at the cost of expressive power. However, C3 makes this tradeoff for a reason:

Preventing top level compile time evaluation helps prevent lots of declarations from popping into existence seemingly by magic, which is a common source of codebase intelligibility degrading over time in C and C++. By restricting the system to only either including or removing those declarations that are or aren't applicable, via @feat and — in generic contexts — @if, C3 makes it so that you still get conditional compilation and macros but with much less bewildering "magic". This also allows IDE's to effectively work with C3 source code despite its extensive macro system.

In effect, top level declarations become always *visible* in C3, regardless of whether they are included or removed, whereas in C and C++ unbounded invisible declarations may occur, causing code to become increasingly opaque and riddled with seemingly indecipherable "magic" and numerous variables and constants seemingly coming from nowhere.

Local function scopes in contrast have the full range of [C3's compile time evaluation features](/docs/c3-lang/v0-8-6/en/07-generic-programming/compiletime/) available though, which are arguably often more expressive and pleasant to use than C and C++'s equivalents for many use cases.

<a id="source-macro-declarations"></a>

## Macro declarations

A macro is defined using the syntax `macro <return_type> <name>(<parameters>)`. Specifying the return type of a macro is optional and if omitted the return type is inferred but must always be well-defined (hence different paths cannot return different types, etc). 

The parameters have different sigils that must prefix their names where applicable: `$` means compile time evaluated (constant expression or type). `#` indicates an expression that is not yet evaluated, but is bound to where it was defined.

Macros that use any expression parameters (`#`) or trailing macro bodies (`@body(...)`) must have a name that begins with `@`. The reason is that macros which *don't* use such features can be thought of as being essentially function-like, without any surprising behavior such as lazily implementing expressions or (as is the case of macros with trailing bodies) essentially creating a new type of statement. 

The `@` warns the reader of a macro call of the possibility that the call may be doing more "magic" or may be more prone to bugs than if the macro lacked the `@`. Thus, unlike most languages, C3 enables the programmer to choose between more safe or more expressive macros and to make that choice immediately clear to the reader.

Note that `$` parameters (unlike `#` and `@body` parameters) do *not* cause a macro to need a `@` prefix. The same goes for raw macro vaargs (`...`), even though their arguments are unevaluated expressions like `#` parameters (see [Macro vaargs](#source-macro-vaargs)).

For example, here's a basic swap written as a macro instead of using pointers, which makes it potentially more efficient by avoiding pointer indirection overhead:

```text
<*
 @require $defined(#a = #b, #b = #a)
*>
macro void @swap(#a, #b)
{
    var temp = #a;
    #a = #b;
    #b = temp;
}
```

This expands on usage like this:

```text
fn void test()
{
    int a = 10;
    int b = 20;
    @swap(a, b);
}
// Equivalent to:
fn void test()
{
    int a = 10;
    int b = 20;
    {
        int __temp = a;
        a = b;
        b = __temp;
    }
}
```

Note the necessary `#`. Here is an incorrect swap and what it would expand to:

```text
macro void badswap(a, b)
{
    var temp = a;
    a = b;
    b = temp;
}

fn void test()
{
    int a = 10;
    int b = 20;
    badswap(a, b);
}
// Equivalent to:
fn void test()
{
    int a = 10;
    int b = 20;
    {
        int __a = a;
        int __b = b;
        int __temp = __a;
        __a = __b;
        __b = __temp;
    }
}
```

<a id="source-macro-methods"></a>

## Macro methods

Similar to regular *methods* a macro may also be associated with a particular type:

```text
struct Foo { ... }

macro Foo.generate(&self) { ... }
Foo f;
f.generate();
```

See the chapter on [functions](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/functions/) for more details.

<a id="source-capturing-a-trailing-block"></a>

## Capturing a trailing block

It is often useful for a macro to take a trailing compound statement as an argument. In C++ this pattern is usually expressed with a lambda, but in C3 this is completely inlined.

To accept a trailing block, `; @name(param1, ...)` is placed after declaring the regular macro parameters.

Here's an example to illustrate its use:

```text
<*
 A macro looping through a list of values, executing the body once
 every pass.

 @require $defined(a.len) && $defined(a[0])
*>
macro @foreach(a; @body(index, value))
{
    for (int i = 0; i < a.len; i++)
    {
        @body(i, a[i]);
    }
}

fn void test()
{
    double[] a = { 1.0, 2.0, 3.0 };
    @foreach(a; int index, double value)
    {
        io::printfn("a[%d] = %f", index, value);
    };
}

// Expands to code similar to:
fn void test()
{
    double[] a = { 1.0, 2.0, 3.0 };
    {
        double[] __a = a;
        for (int __i = 0; __i < __a.len; __i++)
        {
            int __index = __i;
            double __value = __a[__i];
            io::printfn("a[%d] = %f", __index, __value);
        }
    }
}
```

<a id="source-macros-returning-values"></a>

## Macros returning values

A macro may return a value, in which case it is then considered an expression rather than a statement:

```text
macro square(x)
{
    return x * x;
}

fn int getTheSquare(int x)
{
    return square(x);
}

fn double getTheSquare2(double x)
{
    return square(x);
}
```

<a id="source-calling-macros"></a>

## Calling macros

It's perfectly fine for a macro to invoke another macro or itself.

```text
macro square(x) { return x * x; }

macro squarePlusOne(x)
{
    return square(x) + 1; // Expands to "return x * x + 1;"
}
```

The maximum recursion depth is limited to the `macro-recursion-depth` build setting.

<a id="source-macro-vaargs"></a>

## Macro vaargs

Macros support the typed vaargs used by C3 functions: `macro void foo(int... args)` and `macro void bar(args...)`
but also support a unique set of macro vaargs that look like C-style vaargs: `macro void baz(...)`.


```text
macro compile_time_sum(...)
{
    var $x = 0;
    $for var $i = 0; $i < $vaarg.len; $i++:
        $x += $vaarg[$i];
    $endfor
    return $x;
}
$if compile_time_sum(1, 3) > 2: // Will compile to $if 4 > 2
    ...
$endif
```

<a id="source-vaarglen"></a>

#### `$vaarg.len`

Returns the number of arguments passed into the macro's vaarg list.

<a id="source-vaargidx"></a>

#### `$vaarg[idx]`

Returns the argument at index `idx` as an unevaluated expression. Multiple uses will
evaluate the expression multiple times. This corresponds to `#` parameters, but unlike
`#` parameters, using raw vaargs does not require the macro name to start with `@`.

```text
macro twice(...) => $vaarg[0] + $vaarg[0];

int i = 0;
int x = twice(i++); // x = 1, i = 2: i++ is evaluated twice
```

<a id="source-stringifyvaargidx"></a>

#### `$stringify($vaarg[idx])`

Will return the expression at the index `idx` as a string. It is equivalent to `$stringify(#param)`.
```text
macro dbg(...)
{
    $for int $i = 0; $i < $vaarg.len; $i++:
        io::printfn("%s = %s", $stringify($vaarg[$i]), $vaarg[$i]);
    $endfor
}

int x = 111
double y = 22.98

dbg(x, y)
// Will print
// x = 111
// y = 22.98
```

<a id="source-typefromvaargidx"></a>

#### `$Typefrom($vaarg[idx])`

Will treat the argument at the index `idx` as a type. It is equivalent to the old `$vatype` and corresponds to `$Type` parameters.
e.g. `$Typefrom($vaarg[2]) a = 2`.

<a id="source-vaarg-splatting"></a>

#### `...$vaarg` (splatting)

`...$vaarg` allows you to paste the vaargs in the call into another call. For example,
if the macro was called with values `"foo"` and `1`, the code `foo(...$vaarg)`, would become `foo("foo", 1)`. 

You can even extract a range of arguments from the splat: `...$vaarg[2..4]`. In this case, doing so would paste in arguments 2, 3 and 4.

Nor is `...$vaarg` limited to function arguments. You can also use `...$vaarg` within initializers. For example:

```text
int[*] a = { 5, ...$vaarg[2..], 77 };
```

<a id="source-untyped-lists"></a>

## Untyped lists

Compile time variables may hold untyped lists. Such lists may be iterated over or
implicitly converted to initializer lists:

```text
var $a = { 1, 2 };
$foreach $x : $a:
    io::printfn("%d", $x);
$endforeach
int[2] x = $a;
io::printfn("%s", x);
io::printfn("%s", $a[1]);
// Will print
// 1
// 2
// [1, 2]
// 2
```
