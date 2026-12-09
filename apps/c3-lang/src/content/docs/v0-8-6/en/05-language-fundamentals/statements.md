---
title: Statements
description: Statements
order: 12
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/statements.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"}]
---

Statements largely work like in C, but with some additions.

<a id="source-labelled-break-and-continue"></a>

## Labelled break and continue

Labelled `break` and `continue` lets you break out of an outer scope. Labels can be put on `for`,
`foreach`, `if`, `switch`, `while` and `do` statements.

```text
fn void test(int i)
{
    if FOO: (i > 0)
    {
        while (1)
        {
            io::printfn("%d", i);
            // Break out of the top if statement.
            if (i++ > 10) break FOO;
        }
    }
}
```

This is especially useful for breaking out of nested loops:

```text
fn void main()
{
    for OUTER: (int i = 0; i < 3; i++)
    {
        for (int j = 0; j < 3; j++)
        {
            // This breaks out of both loops.
            if (i == 1 && j == 1) break OUTER;
            io::printfn("%d, %d", i, j);
        }
    }
}
```

<a id="source-do-without-while"></a>

## Do-without-while

Do-while statements can skip the ending `while`. In that case it acts as if the `while` was `while(0)`:

The function below prints `World!` if `x` is zero, otherwise it prints `Hello World!`.

```text
fn void test(int x)
{
    do 
    {
        if (!x) break;
        io::printf("Hello ");
    };
    io::printf("World!\n");
}
```

<a id="source-nextcase-and-labelled-nextcase"></a>

## Nextcase and labelled nextcase

The `nextcase` statement is used in `switch` and `if-catch` to jump to the next statement:

```text
switch (i)
{
    case 1:
        doSomething();
        nextcase; // Jumps to case 2
    case 2:
        doSomethingElse();
}
```

It's also possible to use `nextcase` with an expression or `default`, to jump
to an arbitrary case, the `default` case, or between labeled switch statements:

```text
switch MAIN: (enum_var)
{
    case FOO:
        switch (i)
        {
            case 1:
                doSomething();
                nextcase 3; // Jump to case 3
            case 2:
                doSomethingElse();
            case 3:
                nextcase rand(); // Jump to random case
            default:
                io::printn("Ended");
                nextcase MAIN: BAR;  // Jump to outer (MAIN) switch
        } 
    case BAR:
        io::printn("BAR");
    default:
        break;
}
```

Which can be used as structured `goto` when creating state machines.

<a id="source-switch-cases-with-runtime-evaluation"></a>

## Switch cases with runtime evaluation

It's possible to use `switch` as an enhanced if-else chain:

```text
switch (true)
{
    case x < 0:
        xless();
    case x > 0:
        xgreater();
    default:
        xequals();
}
```

The above would be equivalent to writing:
```text
if (x < 0)
{
    xless();
}
else if (x > 0)
{
    xgreater();
}
else
{
    xequals();
}
```

Note that because of this, the first match is always picked. Consider:

```text
switch (true)
{
    case x > 0:
        foo();
    case x > 2:
        bar();
}
```

Because of the evaluation order, only `foo()` will be invoked for x > 0, even when x is greater than 2.

It's also possible to omit the conditional after `switch`. In that case it is implicitly assumed to be the same as writing `(true)`

```text
switch
{
    case foo() > 0:
        bar();
    case test() == 1:
        baz();
}
```

<a id="source-nextcase-for-runtime-evaluation-switch"></a>

### Nextcase for runtime evaluation switch

For runtime evaluation switch statements, `nextcase` still jumps to the next
case. A `nextcase` with an expression however is only possible when the
`switch` has a conditional (f.e. `switch (true)`), it will pick the first match
from the top of the switch statement.

<a id="source-jumptable-switches-with-jump"></a>

## Jumptable switches with `@jump`

Regular switch statements with only enum or integer cases may use the `@jump`
attribute. This attribute ensures that the switch is implemented as
a jump using a jumptable. In C this is possible to do manually using labels and
calculated gotos which are extensions available in GCC/Clang.

The behaviour of the switch itself does not change with a jumptable,
but some restrictions will apply. Typically used for situations
like bytecode interpreters, it might perform worse 
or better than a regular switch depending on the situation.
`nextcase` statements will also use jumptable dispatch when
`@jump` is used.
