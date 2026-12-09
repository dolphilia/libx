---
title: Attributes
description: Attributes
order: 29
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/attributes.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---

Attributes are compile-time annotations on functions, types, global constants and variables. Similar to Java annotations, an attribute may also take arguments. An attribute can also represent a bundle of attributes.

<a id="source-built-in-attributes"></a>

## Built in attributes

<a id="source-alignalignment"></a>

### `@align(alignment)`

*Used for: struct, bitstructs, union, var, function*

This attribute sets the minimum alignment for a field or a variable, for example:

```text
struct Foo @align(32)
{
    int a;
    int b @align(16);
}
```

Note that following C behaviour, `@align` is only able to *increase*
the alignment. If setting a smaller alignment than default is
desired, then use `@packed` (which sets the alignment to 1 for all members)
and then `@align`.

<a id="source-allow_deprecated"></a>

### `@allow_deprecated`

*Used for: functions*

This attribute suppresses detection of `@deprecated` for the function's parameters and body.

<a id="source-asmname"></a>

### `@asmname`

*Used for: function, global, const*

Sets the external (linkage) name of this declaration to exactly the given string, like [`@cname`](#source-cname), but
without the platform's usual symbol decoration. For example, on macOS the linker name for a C symbol `foo` is `_foo`:
`@cname("foo")` refers to `_foo`, whereas `@asmname("foo")` refers to a symbol that is literally `foo`.
This is useful for symbols that are defined in assembly or with names that are not following the platform's C conventions.

```text
// Refers to the symbol "asm_helper" on all platforms.
extern fn int asm_helper(int) @asmname("asm_helper");
```

The attribute requires a string argument and cannot be used on generic declarations.

<a id="source-benchmark"></a>

### `@benchmark`

*Used for: function*

Marks the function as a benchmark function. Will be added to the list of benchmark functions when the benchmarks are run,
otherwise the function will not be included in the compilation.

<a id="source-bigendian"></a>

### `@bigendian`

*Used for: bitstruct*

Lays out the bits as if the data was stored in a big endian type, regardless of host system endianness.

<a id="source-builtin"></a>

### `@builtin`

*Used for: function, macro, global, const*

Allows a macro, function, global or constant be used from another module without the module path prefixed.
Should be used sparingly.

<a id="source-callconv"></a>

### `@callconv`

*Used for: function*

Sets the calling convention, which may be ignored if the convention is not supported on the target.
Valid arguments are `"veccall"`, `"cdecl"`, `"stdcall"`. Any function without an explicit `@callconv` will use
`"cdecl"` which is the normal C calling convention.

> **Caution**
>
> On Windows, many calls are tagged `stdcall` in the C
> headers. However, this calling convention is only ever used on 32-bit Windows,
> and is a no-op on 64-bit Windows.

<a id="source-cname"></a>

### `@cname`

*Used for: function, global, const, enum, union, struct, excuse*

Sets the external (linkage) name of this declaration.

> **Caution**

Do not confuse this with [`@export`](#source-export), which is required
to export a function or global.

<a id="source-compact"></a>

### `@compact`

*Used for: struct, union*

This attribute works like @nopadding, but is applied recursively for any sub-elements, ensuring that there is no padding anywhere in the struct.

<a id="source-const"></a>

### `@const`

*Used for: macro*

This attribute will ensure that the macro is always compile time
folded (to a constant). Otherwise, a compile time error will
be issued.

<a id="source-constinit"></a>

### `@constinit`

*Used for: constset, typedef*

This attribute allows a typedef or constset to be initialized from a literal without an explicit cast.

<a id="source-deprecated"></a>

### `@deprecated`

*Used for: types, function, macro, global, const, member*

Marks the particular type, global, const or member as deprecated, making use trigger a warning.

<a id="source-dynamic"></a>

### `@dynamic`

*Used for: methods*

Mark a method for dynamic invocation. This allows the method
to be invoked through interfaces.

<a id="source-export"></a>

### `@export`

*Used for: function, global, const, enum, union, struct, excuse*

Marks this declaration as an export, this ensures it is never removed and exposes it as public when linking.
The attribute takes an optional string value, which is the external name. This acts as if `@cname` had been
added with that name.


<a id="source-feat"></a>

### `@feat`

*Used for: any top-level declaration, module section*

Conditionally compiles the declaration based on the compiler's feature flags.

```text
fn void foo_win32() @feat(WIN32)
{
    // Only compiled when the WIN32 feature flag is set.
}

int b @feat(NO_LIBC);
```

The argument is a *feature-list*: one or more feature identifiers (`CONST_IDENT`) combined with `&`, `|`, `!`, and parentheses. A comma at the top level is treated as `|`, so `@feat(POSIX, WIN32)` matches when either flag is set. Repeating the attribute is treated as `&`, so `@feat(POSIX) @feat(BIG_ENDIAN)` matches only when both are set. Negation is also permitted: `@feat(POSIX | !WIN32)`.

The compiler provides a large set of built-in feature flags for platform and target selection (`WIN32`, `MACOS`, `LINUX`, `POSIX`, `BIG_ENDIAN`, and many more); additional flags may be supplied through the build system.

<a id="source-finalizer"></a>

### `@finalizer`

*Used for: function*

Make this function run at shutdown. See [`@init`](#source-init) for the optional priority. Note that running a
finalizer is a "best effort" attempt by the OS. During abnormal termination it is not guaranteed to run.

The function must be a void function taking no arguments.

<a id="source-format"></a>

### `@format`

*Used for: functions and macros*

Declares that this function or macro takes a formatting string followed by parameters, and enables compile time checking of the parameters. The argument of `@format` is the zero indexed position of the formatting string. 

<a id="source-if"></a>

### `@if`

*Used for: declarations inside a generic module, and methods of generic types*

Conditionally includes a parameterized declaration at instantiation time based on a compile-time boolean condition. The condition may refer to the declaration's generic parameters:

```text
module container <Ty>;

Ty first_element @if(Ty::kind == TypeKind.SIGNED_INT);
```

`@if` is restricted to generic contexts and is deprecated/not available on non-parameterized top-level declarations; use `@feat` for feature-flag-based conditional compilation.

**NOTE: Previous to 0.8.3, `@if` was available for all top-level declarations.**

<a id="source-init"></a>

### `@init`

*Used for: function*

Make this function run at startup before main. It has an optional priority 1 - 65535, with lower
being executed earlier. It is not recommended to use values less than 128 as they are generally
reserved and using them may interfere with standard program initialization.

The function must be a void function taking no arguments.

<a id="source-inline"></a>

### `@inline`

*Used for: function, call*

Declares a function to always be inlined or if placed on a call, that the call should be inlined.

<a id="source-jump"></a>

### `@jump`

*Used for: switch statements*

Turns `switch`es to guaranteed jump tables, which in some cases may be more efficient.

<a id="source-link"></a>

### `@link`

*Used for: module, function, macro, global, const*

Syntax for this attribute is `@link(cond, link1, link2, ...)`,
where "link1" etc are strings names for libraries to implicitly
link to when this symbol is used.

In the case of a module section, adding `@link` implicitly places the
attribute on all of its symbols.

<a id="source-littleendian"></a>

### `@littleendian `

*Used for: bitstruct*

Lays out the bits as if the data was stored in a little endian type, regardless of host system endianness.

<a id="source-local"></a>

### `@local`

*Used for: any declaration*

Sets the visibility to "local", which means it's only visible in the current module section.

<a id="source-maydiscard"></a>

### `@maydiscard`

*Used for: function, macro*

Allows the return value of the function or macro to be discarded even if it is an optional. Should be
used sparingly.

<a id="source-mustinit"></a>

### `@mustinit`

*Used for: user-defined types*

Prevents the use of the `@noinit` tag on a variable of the specified type.

<a id="source-naked"></a>

### `@naked`

*Used for: function*

This attribute disables prologue / epilogue emission for the function.
The body of the function should be a text `asm` statement.

<a id="source-noalias"></a>

### `@noalias`

*Used for: function parameters*

This is similar to `restrict` in C. A parameter with `@noalias` should
be a pointer type, and the pointer is assumed not to alias to any other
pointer.

<a id="source-nodiscard"></a>

### `@nodiscard`

*Used for: function, macro*

The return value may not be discarded.

<a id="source-noinit"></a>

### `@noinit`

*Used for: global, local variable*

Prevents the compiler from zero initializing the variable.

<a id="source-noinline"></a>

### `@noinline`

*Used for: function, function call*

Prevents the compiler from inlining the function or a particular function call.

<a id="source-nopadding"></a>

### `@nopadding`

*Used for: struct, union*

Ensures that a struct of union has no padding, emits a
compile time error otherwise.

<a id="source-norecurse"></a>

### `@norecurse`

*Used for: import <module_name> @norecurse*

Import the module but not sub-modules or parent-modules, see [Modules Section](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/modules/#source-non-recursive-imports).

<a id="source-noredzone"></a>

### `@noredzone`

*Used for: function*

This attribute disables redzone emission on targets that use it.

<a id="source-noreturn"></a>

### `@noreturn`

*Used for: function, macro*

Declares that the function will never return.

<a id="source-nosanitize"></a>

### `@nosanitize`

*Used for: function*

This prevents sanitizers from being added to this function.

<a id="source-nostackprobe"></a>

### `@nostackprobe` 

*Used for: function*

Prevent emission stack probe when it is otherwise enabled.

<a id="source-nostackprotector"></a>

### `@nostackprotector`

*Used for: function*

Prevent emission of stack protection when it is otherwise enabled.

<a id="source-nostrip"></a>

### `@nostrip`

*Used for: any declaration*

This causes the declaration never to be stripped from the executable, even if it's not used. This
also transitively applies to any dependencies the declaration might have.

<a id="source-obfuscate"></a>

### `@obfuscate`

*Used for: any declaration*

Removes any string values that would identify the declaration in some way. Mostly this is used
on faults and enums to remove the stored names.

<a id="source-operator-operator_s-operator_r"></a>

### `@operator`, `@operator_s`, `operator_r`

*Used for: method, macro method*

This attribute has arguments `[]` `[]=` `&[]` and `len` allowing subscript [operator overloading](/docs/c3-lang/v0-8-6/en/07-generic-programming/operator-overloading/) for `[]` and `foreach`.
By implementing `[]` and `len`, `foreach` and `foreach_r` is enabled. In order to do `foreach` by reference,
`&[]` must be implemented as well.

Furthermore `==`, `!=`, bit operations and arithmetics can all be overloaded.

<a id="source-optional"></a>

### `@optional`

*Used for: interface methods*

Placed on an interface method, this makes the method optional to
implement for types that implements the interface.

See the `Printable` interface for an example.

<a id="source-overlap"></a>

### `@overlap`

*Used for: bitstruct*

Allows bitstruct fields to have overlapping bit ranges.

<a id="source-packed"></a>

### `@packed`

*Used for: struct, union*

Causes all members to be packed as if they had alignment 1. The alignment of the struct/union is set to 1.
This alignment can be overridden with [`@align`](#source-alignalignment).

<a id="source-private"></a>

### `@private`

*Used for: any declaration*

Sets the visibility to "private", which means it is visible in the same module, but not from other modules.

<a id="source-public"></a>

### `@public`

*Used for: any declaration*

Sets the visibility to "public", which means it is visible from other modules if its module is included. This is the default visibility.

<a id="source-pure"></a>

### `@pure`

*Used for: call*

Used to annotate a non pure function as "pure" when checking for conformance to `@pure` on
functions.

<a id="source-reflect"></a>

### `@reflect`

*Used for: any declaration*

Adds additional reflection information. Has no effect currently.

<a id="source-safemacro"></a>

### `@safemacro`

*Used for: macros*

Allows a macro to drop the `@` name prefix, even if it normally would be required to have one.

<a id="source-sectionname"></a>

### `@section(name)`

*Used for: function, const, global*

Declares that a global variable or function should appear in a specific section.

<a id="source-simd"></a>

### `@simd`

*Used for: vector types*

Turns a vector type into a type matching C SIMD types for the purpose of storage and ABI lowering. Usually it will not offer any additional speed over using regular vector types, and are mostly for conforming to C functions that explicitly use SIMD types.

<a id="source-stackprobe"></a>

### `@stackprobe`

*Used for: function*

Set the stack probe type for a function. Valid options are "none", "call" and "inline".

<a id="source-stackprotector"></a>

### `@stackprotector`

*Used for: function*

Set the stack protection type for a function. Valid options are "none", "basic", "strong" and "all".

<a id="source-tagname-value"></a>

### `@tag(name, value)`

*Used for: function, macro, function parameters, user-defined type, struct/union/bitstruct member, global, local variables*

Adds a compile time tag to a type, function or member which can be retrieved
at compile time using reflection: `::has_tag(..)` and `::get_tag(...)`.
Example: `Foo::has_tag("bar")` will return true if `Foo` has a tag "bar".
`Foo::get_tag("bar")` will return the value associated with that tag. For variables and members, access
it using `$reflect`: `$reflect(my_global).has_tag("bar")`.

<a id="source-test"></a>

### `@test`

*Used for: module, function*

Marks the function or all functions inside the module section, as a test
function. They will be added to the list of test functions when the tests are
run, otherwise the function(s) will not be included in the compilation.

<a id="source-unused"></a>

### `@unused`

*Used for: any declaration*

Marks the declaration as possibly unused (but should not emit a warning).

<a id="source-used"></a>

### `@used`

*Used for: any declaration*

Marks a parameter, value etc. as must being used.

<a id="source-wasm"></a>

### `@wasm `

*Used for: function, global, const*

This attribute may take 0, 1 or 2 arguments. With 0 or 1 arguments
it behaves identical to [`@export`](#source-export) if it is non-extern. For extern
symbols it behaves like [`@cname`](#source-cname).

When used with 2 arguments, the first argument is the wasm module,
and the second is the name. It can only be used for `extern` symbols.

<a id="source-winmain"></a>

### `@winmain`

*Used for: function*

This attribute is ignored on non-windows targets. On Windows,
it will create a `WinMain` entry point which calls
the main function. This will give other options for the `main`
argument, and is recommended for Windows GUI applications.

It is only valid for the `main` function.

<a id="source-weak"></a>

### `@weak`

*Used for: function, const, global*

Like @weaklink, but if the same definition occurs in the same compilation, the non-weak one is preferred.

<a id="source-weaklink"></a>

### `@weaklink`

*Used for: function, const, global*

Emits a weak symbol rather than a global.

<a id="source-user-defined-attributes"></a>

## User defined attributes

User defined attributes are intended for conditional application of built-in attributes.

```text
attrmacro @MyAttribute = @noreturn, @inline;
attrmacro @MyCname(x) = @cname(x);
// The following two are equivalent:
fn void foo() @MyAttribute { /* */ }
fn void foo() @noreturn @inline { /* */ }
```

An attribute may also take parameters:

```text
attrmacro @MyAttr(val) = @tag("foo", val);

struct Test
{
    int foo @MyAttr("test");
}

$echo $reflect(Test.foo).get_tag("foo"); // Will echo "test" at compile time
```

The attribute may also be completely empty:

```text
attrmacro @MyAttributeEmpty;
```
