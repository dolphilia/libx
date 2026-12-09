---
title: Compile Time Evaluation
description: Compile time introspection and execution
order: 33
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/compiletime.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"},{"kind":"editorial","context":{"anchor":"source-conditional-compilation-at-the-top-level-using-if-082-and-earlier-deprecated","label":"Top-level conditional compilation"},"html":"<p>C3 0.8.6 accepts <code>@if</code> on a nongeneric top-level declaration with a deprecation diagnostic. Use <code>@feat</code> for feature flags. <a href=\"#source-conditional-compilation-at-the-top-level-using-if-082-and-earlier-deprecated\">Relevant section</a></p>"}]
---
During compilation, constant expressions will automatically be folded. Together with the compile
time conditional statements `$if`, `$switch` and the compile time iteration statements `$for` `$foreach`
it is possible to perform limited compile time execution.

<a id="source-compile-time-values"></a>

### Compile time values

During compilation, global constants are considered compile time values, as are any
derived constant values, such as type names and sizes, variable alignments, etc.

Inside of a macro or a function, it is possible to define mutable compile time variables. Such local variables are prefixed with `$` (e.g. `$foo`). It is also possible to define local *type* variables, which are also prefixed using `$` (e.g. `$MyType`, `$ParamType`, etc).

Mutable compile time variables are *not* allowed in the global scope.

<a id="source-concatenation"></a>

### Concatenation

The compile time concatenation operator `+++` can be used at compile
time to concatenate arrays and strings:

```text
macro int[3] @foo(int $y)
{
    int[2] $z = { 1, 2 };
    return $z +++ $y;
}

fn void main()
{
	io::printn(@foo(4)); // prints "{ 1, 2, 4 }"
}
```

<a id="source-compile-time-and"></a>

### Compile time && and ||

The operators `&&&` and `|||` perform compile time versions of `&&` and
`||`. The difference between the runtime operators is that the right hand side is not type
checked if the left hand side is `false` in the case of `&&&` and true in the case of `|||`.

This allows us to safely write this macro code:
```text
// Compiles even if @foo doesn't exist
$if $defined(@foo()) &&& @foo():
  ...
$endif
```

If `@foo()` doesn't exist, then this still compiles. However, if we had used `&&` instead this would have been an error:
```text
$if $defined(@foo()) && @foo(): // ERROR: '@foo' could not be found.
  ...
$endif
```

<a id="source-if-and-switch"></a>

### `$if` and `$switch`

`$if <const expr>:` takes a compile time constant value and evaluates it to see if it is true or false. If it is true, then the code in the "then" branch is retained and semantically checked, while the `$else` branch – if present – is discarded. And conversely, if the result is false, then the "then" branch is discarded and the `$else` branch is retained. Here are some basic usage examples:

```text
macro @foo($x, #y)
{
    $if $x > 3:
        #y += $x * $x;
    $else
        #y += $x;
    $endif
}

const int FOO = 10;

fn void test()
{
    int a = 5;
    int b = 4;
    @foo(1, a); // Allowed, expands to a += 1;
    // @foo(b, a); // Error: b is not a compile time constant.
    @foo(FOO, a); // Allowed, expands to a += FOO * FOO;
}
```

For switching between multiple possibilities, use `$switch`.

```text
macro @foo($x, #y)
{
    $switch $x:
        $case 1:
            #y += $x * $x;
        $case 2:
            #y += $x;
        $case 3:
            #y *= $x;
        $default:
            #y -= $x;
    $endswitch
}
```

Switching without passing a value argument to `$switch` itself is also allowed (much like [normal `switch`](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/statements/#source-switch-cases-with-runtime-evaluation)), which works like an if-else chain in that it permits arbitrary conditional expressions per case instead of only allowing a specific constant per case:

```text
macro @foo($x, #y)
{
    $switch:
        $case $x > 10:
            #y += $x * $x;
        $case $x < 0:
            #y += $x;
        $default:
            #y -= $x;
    $endswitch
}
```

<a id="source-loops-using-foreach-and-for"></a>

### Loops using `$foreach` and `$for`

`$for` ... `$endfor` works analogous to `for`, only it is limited to using compile time variables. `$foreach` ... `$endforeach` similarly
matches the behaviour of `foreach`.

Compile time looping:

```text
macro foo($a)
{
    $for var $x = 0; $x < $a; $x++:
        io::printfn("%d", $x);
    $endfor
}

fn void test()
{
    foo(2);
    // Expands to ->
    // io::printfn("%d", 0);
    // io::printfn("%d", 1);
}
```

Looping over enums:

```text
macro foo_enum($SomeEnum)
{
    $foreach $x : $SomeEnum::values:
        io::printfn("%d", (int)$x);
    $endforeach
}

enum MyEnum
{
    A,
    B,
}

fn void test()
{
    foo_enum(MyEnum);
    // Expands to ->
    // io::printfn("%d", (int)MyEnum.A);
    // io::printfn("%d", (int)MyEnum.B);
}
```

> **Note**
>
> The content of the `$foreach` or `$for` body must be at least a complete statement.
> It's not possible to compile partial statements.

<a id="source-compile-time-macro-execution"></a>

### Compile time macro execution

If a macro only takes compile time parameters, that is only `$`-prefixed parameters, and then does not generate any other statements than returns, then the macro will be completely compile time executed.

```text
macro @test($abc)
{
    return $abc * 2;
}

const int MY_CONST = @test(2); // Will fold to "4"
```

This constant evaluation allows us to write some limited compile time code. For example, this macro will compute Fibonacci numbers at compile time:

```text
macro long @fib(long $n)
{
    $if $n <= 1:
        return $n;
    $else
        return @fib($n - 1) + @fib($n - 2);
    $endif
}
```

It is important to remember that if we had replaced `$n` with `n` the compiler would have complained. `n <= 1` is not considered to be a constant expression, even if the actual argument to the macro was a constant. This limitation is deliberate, to offer control over what is compiled out and what isn't.

<a id="source-conditional-compilation-at-the-top-level-using-feat-083"></a>

### Conditional compilation at the top level using `@feat`, 0.8.3+

At the top level (where globals are declared; such as functions, variables, etc), conditional compilation is controlled by using the `@feat` attribute:

```text
fn void foo_win32() @feat(WIN32)
{
    // ...
}

module foo::os @feat(POSIX);

struct Config @feat(NO_LIBC)
{
    int b;
}
```

The argument to `@feat` is a *feature-list* built from feature identifiers combined with `&`, `|`, `!`, and parentheses. Commas at the top level are treated as `|`; the attribute may be applied more than once to combine expressions with `&`:

```text
fn void posix_or_wasm() @feat(POSIX, WASM)      { /* ... */ }
fn void posix_and_be() @feat(POSIX) @feat(BIG_ENDIAN)  { /* ... */ }
fn void posix_not_mac() @feat(POSIX | !MACOS)   { /* ... */ }
```

Only feature identifiers and the operators above are permitted inside `@feat` – general compile-time expressions are not accepted.

<a id="source-feat-on-module-sections"></a>

#### `@feat` on module sections

`@feat` may be applied to a module section, in which case every declaration in the section is subject to the same feature-list test:

```text
module network::linux @feat(LINUX);

// Every declaration in this section is compiled only when LINUX is set.
```

<a id="source-if-in-generic-declarations-083"></a>

#### `@if` in generic declarations, 0.8.3+

For generics, the `@if` attributes allow you to conditionally include a declaration at instantiation based on a condition that may refer to the generic parameters:

```text
struct Container <Ty>
{
    Ty first;
    Ty last @if(Ty::kind == TypeKind.SIGNED_INT);
}
```

Here the `last` field is present only when `Container` is instantiated with a signed integer element type.

`@if` is *not* available on ordinary top-level declarations that carry no generic parameters; those use `@feat`.

<a id="source-conditional-compilation-at-the-top-level-using-if-082-and-earlier-deprecated"></a>

### Conditional compilation at the top level using `@if` - 0.8.2 and earlier (deprecated)

In C3 0.8.2 and earlier, conditional compilation at the top level was controlled by appending `@if` attributes onto declarations. Note that in 0.8.3+, top-level `@if` on non-parameterized declarations is deprecated in favor of `@feat`, and `@if` is restricted to generic contexts.

```text
fn void foo_win32() @if(env::WIN32)
{
    /* .... */
}

struct Foo
{
    int a;
    int b @if(env::NO_LIBC);
}
```

The argument to `@if` must be resolvable to a constant at compile time. This means that the argument may also be a compile time evaluated macro:

```text
macro bool @foo($x) => $x > 2;

int x @if(@foo(5));  // Will be included
int y @if(@foo(0));  // Will not be included
```

In contrast though, attempts to use more general-purpose compile-time features such as `$if` at the top level will cause compilation failure. Compare:

```text
// Compiles:
fn void func_a() @if(true) 
{ 
	//...
}

// Doesn't compile:
$if true:
fn void func_b()
{ 
	//...
}
$endif
```

For more information about the motivation and rationale behind this design choice to use `@if` (and a limited subset of other compile-time constructs such as `$assert`) at the top level for declarations instead of allowing arbitrary compile-time evaluation, see the related discussion about why in [the part of the macro page that covers top level `@if`](/docs/c3-lang/v0-8-6/en/07-generic-programming/macros/#source-top-level-evaluation).

<a id="source-evaluation-order-of-top-level-conditional-compilation"></a>

#### Evaluation order of top level conditional compilation

Conditional compilation at the top level can cause unexpected ordering issues, especially when combined with
`$defined`. At a high level, there are three phases of evaluation:

1. Non-conditional declarations are registered.
2. Conditional module sections are either discarded or have all of their non-conditional declarations registered.
3. Each module in turn will evaluate `@if` attributes for each module section.

The order of module and module section evaluation in (2) and (3) is not deterministic and any use of `$defined` should not
rely on this ordering.

<a id="source-compile-time-introspection"></a>

## Compile time introspection

At compile time, full type information is available. This allows for creation of reusable, code generating macros for things
like serialization.

```text
sz foo_alignment = Foo::alignment; 
sz foo_member_count = Foo::members.len;
String foo_name = Foo::name;
```




To read more about all the fields available at compile time, see the page on [reflection](/docs/c3-lang/v0-8-6/en/07-generic-programming/reflection/).

<a id="source-compile-time-functions"></a>

## Compile time functions

The following is a list of functions available at compile time:

<a id="source-assert"></a>

### `$assert`

Check a condition at compile time.

```text
$assert($arg > 3);
```

<a id="source-defined"></a>

### `$defined`

This highly versatile compile time function returns true if a type or identifier is defined. It can also be used on an expression, returning "true" if the outermost expression is valid. Similarly, it can be used with a declaration, e.g. `$defined(int a = foo)` to verify that it's valid to declare a variable with the given argument.

However, be aware that `$defined` is for handling well-defined expressions, not arbitrary syntax. Invalid code placed inside `$defined` will cause compilation to fail, not return false.

See [reflection](/docs/c3-lang/v0-8-6/en/07-generic-programming/reflection/#source-defined).

<a id="source-echo"></a>

### `$echo`

Print a message to stdout when compiling the code.

<a id="source-embed"></a>

### `$embed`

Embed binary data from a file.
See [the "including binary data" section of the expressions page](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/expressions/#source-including-binary-data) to see a few different usage examples.

This is useful for bundling any necessary data inside the executable or library itself so that there is no need for managing separate files when the program is redistributed to users. Such embedded data is fixed at compile time though, and so `$embed` shouldn't be used for files that need to persist changes *between invocations* of the program (e.g. work documents, saved games, etc). However, once loaded, `$embed` data is just arbitrary run-time data and thus you can still create and modify whatever other data you want based on it during each program run.

For example:

```
char[*] img_data = $embed("some_image.png");

import std::io;

fn void main()
{
    io::printn(img_data);
    // Prints an image's raw data
    // as an array of unsigned bytes.
}
```

<a id="source-error"></a>

### `$error`

When this is compiled, issue a compile time error.

<a id="source-eval"></a>

### `$eval`

Converts a compile time string to the corresponding variable or function.
See [reflection](/docs/c3-lang/v0-8-6/en/07-generic-programming/reflection/#source-eval).

```text
fn void main()
{
    int x;
    var $s = "x";
    $eval($s) = 3;
    io::printn(x);  // Prints 3
}
```

<a id="source-exec"></a>

### `$exec`

Execute a script at compile time and include the result in the source code.
[See more](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/modules/#source-exec).

<a id="source-expand"></a>

### `$expand`

Convert any compile time string into code at compile time.

<a id="source-feat"></a>

### `$feat`

Check if a given feature is enabled. Features are passed using `-D <FEATURE_NAME>` on the command line.

**NOTE: In 0.8.2 and earlier, use `$feature` instead.**

<a id="source-include"></a>

### `$include`

Includes a file into the current file at the top level as raw text, resulting in that file's text being compiled as if directly written into the location of the `$include`.

As an important limitation, the text may not include a `module` statement.

Note that if pure data inclusion is what you want then `$embed` may be more helpful than `$include`, and if you want dynamic data, `$exec` may be better.

<a id="source-vaarg"></a>

### `$vaarg`

This is the interface for accessing macro raw vaargs, [see here](/docs/c3-lang/v0-8-6/en/07-generic-programming/macros/#source-macro-vaargs).

<a id="source-stringify"></a>

### `$stringify`

Turn an expression into a string. This is typically used with expression parameters (`#` prefixed parameters) in macros.

Such stringification is very useful for debug printing and code generation, among other things. For example, just to illustrate why:

```text
import std::io;

macro @show(#expr)
{
    io::printfn("%s == %s", $stringify(#expr), #expr);
}
macro @announce(#expr)
{
    io::printn($stringify(#expr));
    #expr;
}

fn void main()
{
    int num = 0;
    @show(num);
    @announce(num += 5);
    @show(num);
}
```

This eliminates redundancy when print debugging. This code could be refined to be better, such as by making `@show` handle [Optionals](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-what-is-an-optional) correctly, but the simple version above is less distracting. However, as you can see, temporary print debugging can be added very easily using `$stringify`-based expression macros. 

<a id="source-typeof"></a>

### `$Typeof`

Get the type of an expression at compile time, without ever evaluating it at run time and thus without causing side effects.

For example, the following C3 test passes:

```
fn void typeof_has_no_side_effects() @test
{
    int minutes_left = 20;
    $assert($Typeof(minutes_left += 10)::name == "int");
    assert(minutes_left == 20);
    
    // The state of `minutes_left` above never changes.
}
```

<a id="source-typefrom"></a>

### `$Typefrom`

Get a type from a compile time constant `typeid`. It can also convert a compile-time string to the corresponding type.

See [reflection](/docs/c3-lang/v0-8-6/en/07-generic-programming/reflection/#source-typefrom).
