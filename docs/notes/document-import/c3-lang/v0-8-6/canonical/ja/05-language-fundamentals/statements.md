---
title: 文
description: ラベル付き制御文とswitchの機能
order: 12
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/statements.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

文の動作はおおむね C と同じで、いくつかの機能が加わっています。

<a id="source-labelled-break-and-continue"></a>

## ラベル付き break と continue

ラベル付きの `break` と `continue` を使うと、外側のスコープを対象にできます。ラベルを付けられる文は `for`、`foreach`、`if`、`switch`、`while`、`do` です。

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

特に、入れ子になったループから抜ける場合に便利です。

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

## while を省略した do

`do`–`while` 文では末尾の `while` を省略できます。この場合、`while(0)` を指定したときと同じ動作になります。

次の関数は、`x` がゼロなら `World!`、それ以外の場合は `Hello World!` を出力します。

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

## nextcase とラベル付き nextcase

`switch` と `if-catch` では、`nextcase` 文で次の分岐へ進めます。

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

`nextcase` に式や `default` を指定すると、任意の `case` や `default` に移動できます。ラベルを使うと、別のラベル付き `switch` にも移動できます。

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

状態機械を実装するときに、構造化した `goto` のように使えます。

<a id="source-switch-cases-with-runtime-evaluation"></a>

## switch の case を実行時に評価する

`switch` は `if`–`else` の連鎖を拡張した形としても使えます。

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

上の例は、次のように書いた場合と同じです。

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

このため、常に最初に一致した分岐が選ばれます。次の例を考えます。

```text
switch (true)
{
    case x > 0:
        foo();
    case x > 2:
        bar();
}
```

評価順序により、`x > 0` なら `x` が2より大きくても `foo()` だけが呼び出されます。

`switch` の後ろにある条件式を省略することもできます。その場合、暗黙に `(true)` を指定したものとして扱います。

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

### 実行時に評価する switch での nextcase

実行時に評価する `switch` でも、`nextcase` は次の `case` に進みます。式付きの `nextcase` を使えるのは、`switch (true)` のように `switch` に条件式がある場合だけです。この場合は `switch` 文の先頭から調べ、最初に一致した `case` を選びます。

<a id="source-jumptable-switches-with-jump"></a>

## @jump を使ったジャンプテーブル

列挙型または整数の `case` だけからなる通常の `switch` 文では、`@jump` 属性を使えます。この属性を指定すると、ジャンプテーブルを使った分岐として `switch` が実装されます。C では GCC と Clang の拡張であるラベルと計算型 `goto` を使って、同様の処理を手作業で実装できます。

ジャンプテーブルを使っても、`switch` 自体の動作は変わりません。ただし、いくつかの制約が加わります。バイトコードインタープリターなどでよく使われ、通常の `switch` より速くなるか遅くなるかは状況によります。`@jump` を指定した場合は、`nextcase` もジャンプテーブルで分岐します。
