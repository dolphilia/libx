---
title: Hello World
description: Learn to write hello world
order: 2
categoryOrder: 2
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/hello-world.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"},{"kind":"editorial","html":"<p>On C3 0.8.6 for macOS Arm64, both the compiled example and compile-run wrote Hello, World! with the exclamation mark. The compiler logs also showed ./hello_world and the program exit code. The block above preserves the output shown by the source.</p>","context":{"anchor":"source-compiling-and-running","label":"Compiling and running"}}]
---

> **Not installed the C3 compiler yet?**
>
> [Download C3](/docs/c3-lang/v0-8-6/en/02-getting-started/prebuilt-binaries/), available on Mac, Windows and Linux.

<a id="source-hello-world"></a>

## 👋 Hello world
Let's start with the traditional first program, Hello World in C3:

```text
import std::io;

fn void main()
{
    io::printn("Hello, World!");
}
```

The [`import`](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/modules/#source-importing-modules) statement imports other modules, and we want `printn` which
is in `std::io`.

Next we define a [function](/docs/c3-lang/v0-8-6/en/05-language-fundamentals/functions/) which starts with the `fn` keyword followed by the return type. We don't need to return anything, so return `void`. The function name `main` then follows, followed by the function's parameter list, which is empty.
```text
fn void main() {}
```

> **Note**
>
> The function named `main` is a bit special, as it is where the program starts, or the entry point of the program.
>
> For Unix-like OSes there are a few different variants, for example we might declare it as `fn void main(String[] args)`. In that case the parameter "args" contains a [slice](/docs/c3-lang/v0-8-6/en/06-language-common/arrays/#source-slice) of strings, of the program's command line arguments, starting with the name of the program itself.

<a id="source-function-scope"></a>

### 🔭 Function scope
`{` and `}` signifies the start and end of the function respectively, 
we call this the function's scope. Inside the function scope we have a single function 
call to `printn` inside `std::io`. We use the last part of the path "io" in front of
the function to identify what module it belongs to.

<a id="source-imports-can-use-a-shorthand"></a>

### 📏 Imports can use a shorthand
We could have used the original longer path: `std::io::printn`
if we wanted, but we *can* shorten it to just the lowest level module like `io::printn`. This is the *convention* in C3 and is known as "path-shortening", it avoids writing long import paths that can make code harder to read.

```diff
- std::io::printn("Hello, World!");
+ io::printn("Hello, World!");
```

The `io::printn` function takes a single argument and prints it, followed by a newline, then the function ends and the program terminates.


<a id="source-compiling-the-program"></a>

## 🔧 Compiling the program

Let's take the above program and put it in a file called `hello_world.c3`.

We can then compile it with:

```bash 
c3c compile hello_world.c3
```

And run it:

```bash
./hello_world
```

It should print `Hello, World!` and return back to the command line prompt. 
If you are on Windows, you will have `hello_world.exe` instead. Call it in the same way.

<a id="source-compiling-and-running"></a>

### 🏃 Compiling and running

When we start out it can be useful to compile and then have the compiler start the
program immediately. We can do that with `compile-run`:

```bash {4}
$ c3c compile-run hello_world.c3
> Program linked to executable 'hello_world'.
> Launching hello_world...
> Hello, World
```

Want more options when compiling? [Check the c3c compiler build options](/docs/c3-lang/v0-8-6/en/08-build-your-project/build-commands/).
<a id="source-successfully-working"></a>

### 🎉 Successfully working? 
Congratulations! You're now up and running with C3.

<a id="source-need-help"></a>

### ❓ Need help?
We're happy to help on the [C3 Discord](https://discord.gg/qN76R87).
