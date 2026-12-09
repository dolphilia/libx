---
title: Defer and Cleanup
description: Defer and Cleanup
order: 28
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/defer.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---

<a id="source-defer"></a>

# Defer

A `defer` *always* runs at the [end of a scope](#source-end-of-a-scope) at any point *after* it is declared, `defer` is commonly used to simplify code that needs clean-up; like closing unix file descriptors, freeing dynamically allocated memory or closing database connections.

<a id="source-end-of-a-scope"></a>

### End of a scope
The end of a scope also includes `return`, `break`, `continue` or [rethrow `!`](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-rethrow-operator).

```text
fn void test()
{
    io::printn("print first");
    defer io::printn("print third, on function return");
    io::printn("print second");
    return;
}
```
The `defer` runs **after** the other print statements, at the function return.

> **Note**
>
> [Rethrow `!`](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-rethrow-operator) unwraps the Optional result if present, afterwards the previously Optional variable is a normal variable again, if the Optional result is empty then the Excuse is returned from the function back to the caller.

<a id="source-defer-execution-order"></a>

### Defer Execution order
When there are multiple `defer` statements they are executed in reverse order of their declaration, last-to-first declared.

```text
fn void test()
{
    io::printn("print first");
    defer io::printn("print third, defers execute in reverse order");
    defer io::printn("print second, defers execute in reverse order");
    return;
}
```

<a id="source-example-defer"></a>

### Example defer

```text
import std::io;

fn char[]? file_read(String filename, char[] buffer)
{
    // return Excuse if failed to open file
    File file = file::open(filename, "r")!;

    defer {
        io::printn("File was found, close the file");
        if (catch excuse = file.close())
        {
            io::printfn("Fault closing file: %s", excuse);
        }
    }

    // return if fault reading the file into the buffer
    file.read(buffer)!;
    return buffer;
}
```

If the file named `filename` is found the function will read the content into a buffer,
`defer` will then make sure that any open `File` handlers are closed.
Note that if a scope exit happens before the `defer` declaration, the `defer` will not run. This is a useful property because if the file failed to open, we don't need to close it.

<a id="source-defer-try"></a>

## `defer try`

A `defer try` is called at [end of a scope](#source-end-of-a-scope) when the returned [Optional contained a result](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-what-is-an-optional) value.

<a id="source-examples"></a>

### Examples

```text
fn void? test()
{
    defer try io::printn("✅ defer try run");
    // Returned an Optional result
    return;
}

fn void main(String[] args)
{
    (void)test();
}
```
Function returns an [Optional result](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-what-is-an-optional) value,
this means `defer try` runs on [scope exit](#source-end-of-a-scope).

```text
fn void? test()
{
    defer try io::printn("❌ defer try not run");
    // Returned an Optional Excuse
    return io::FILE_NOT_FOUND~;
}

fn void main(String[] args)
{
    if (catch err = test())
    {
        io::printfn("test() returned a fault: %s", err);
    }
}
```
Function returns an [Optional Excuse](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-what-is-an-optional),
this means the `defer try` does *not* run on [scope exit](#source-end-of-a-scope).

<a id="source-defer-catch"></a>

## `defer catch`

A `defer catch` is called at [end of a scope](#source-end-of-a-scope) when exiting with an
[Optional Excuse](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-what-is-an-optional), and is helpful for logging, cleanup and freeing resources.


```text
defer catch { ... }
```

```text
defer (catch err) { ... };
```
In the latter form the fault is captured, which can be convenient for logging the fault:

```text
defer (catch err) io::printfn("fault found: %s", err)
```

<a id="source-memory-allocation-example"></a>

### Memory allocation example

```text
import std::core::mem;

fn char[]? test()
{
    char[] data = mem::new_array(char, 12);
    
    defer (catch err)
    {
        io::printfn("Excuse found: %s", err);
        free(data);
    }

    // Returns Excuse, memory gets freed
    if (!test_something(data)) return io::FILE_NOT_FOUND~;

    // Returns data, defer catch doesn't run.
    return data;
}
```

> **Pitfalls with `defer` and `defer catch`**
>
> If cleaning up memory allocations or resources make sure the `defer` or `defer catch`
> are declared as close to the resource declaration as possible.
> This helps to avoid unwanted memory leaks or unwanted resource usage from other code [rethrowing `!`](/docs/c3-lang/v0-8-6/en/06-language-common/optionals-essential/#source-rethrow-operator) before the `defer catch` was even declared.
>
> ```text
> fn void? function_throws()
> {
>     return io::FILE_NOT_FOUND~;
> }
>
> fn String? test()
> {
>     char[] data = mem::new_array(char, 12);
>
>     // ❌ Before the defer catch declaration
>     // memory was NOT freed
>     // function_throws()!;
>
>     defer (catch err)
>     {
>         io::printn("freeing memory");
>         free(data);
>     }
>
>     // ✅ After the defer catch declaration
>     // memory freed correctly
>     function_throws()!;
>
>     return (String)data;
> }
> ```
