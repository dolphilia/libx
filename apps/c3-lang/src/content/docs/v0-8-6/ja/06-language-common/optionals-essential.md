---
title: エラー処理の基礎
description: Optional と安全なエラー処理の基本
order: 24
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/optionals-essential.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

ここでは Optional の*基本*と、[`if (catch optional_value)`](#source-checking-if-an-optional-is-empty) や[再送出演算子 `!`](#source-rethrow-operator) など、安全に扱う方法を説明します。

[応用編](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-advanced/)では、ほかの便利な機能を扱います。別の方法で安全に結果を取り出す [`if (try optional_value)`](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-advanced/#source-run-code-if-the-optional-has-a-result)、安全性を確認せずに[強制的に結果を取り出す `!!`](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-advanced/#source-force-unwrapping-expressions)、空の Optional に[既定値を指定する `??`](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-advanced/#source-return-a-default-value-if-optional-is-empty)などです。

<a id="source-what-is-an-optional"></a>

## Optional とは

Optional は、正しい値を返せない関数から `-1` や `null` を返す方法に代わる、より安全な仕組みです。Optional は*結果*を含むか、*空*です。空の場合は、何が起きたかを示す `Excuse`（失敗理由）を含みます。

- たとえば、存在しないファイルを開こうとすると、失敗理由として `io::FILE_NOT_FOUND` を返します。
- Optional は型の後ろに `?` を付けて宣言します。
- `Excuse` の型は `fault` です。
```text
int? a = 1; // Set the Optional to a result
```
Optional に失敗理由を設定するには、その値の後ろに `~` を付けます。
```text
// Set the Optional to empty with a specific Excuse.
int? b = io::FILE_NOT_FOUND~;
```

<a id="source-unwrapping-optional"></a>

## 🎁 Optional から結果を取り出す

> **注記**
>
> Optional から結果を取り出す操作では、使おうとする前に結果が含まれていることを確認するため、安全に使えます。
>
> 結果を取り出した後の変数は、Optional 型でない通常の変数として扱えます。

<a id="source-checking-if-an-optional-is-empty"></a>

## Optional が空かどうかを確認する

```text
import std::io;

fn void? test()
{
    // Return an Excuse by adding '~' after the fault.
    return io::FILE_NOT_FOUND~;
}

fn void main(String[] args)
{
    // If the Optional is empty, assign the
    // Excuse to a variable:
    if (catch err = test())
    {
        io::printfn("test() gave an Excuse: %s", err);
    }
}
```

<a id="source-automatically-unwrapping-an-optional-result"></a>

### Optional の結果を自動的に取り出す

`if (catch my_var)` から `return`、`break`、`continue`、または[再送出](#source-rethrow-operator) `!` を使って現在のスコープを抜けると、変数から[結果が自動的に取り出され](#source-unwrapping-optional)、Optional 型でない値として扱えます。
```text
fn void? test()
{
    int? foo = unreliable_function();
    if (catch err = foo)
    {
        // Return the excuse with `~` operator
        return err~;
    }
    // Because the compiler knows 'foo' cannot
    // be empty here, it is unwrapped to non-Optional
    // 'int foo' in this scope:
    io::printfn("foo: %s", foo); // 7
}
```
<a id="source-rethrow-operator"></a>

### 再送出演算子 `!` で Optional から値を取り出す

- Optional が空の場合、再送出演算子 `!` は関数から `Excuse` を返します。
- 結果がある場合は、[Optional から取り出した値](#source-unwrapping-optional)を通常の値として扱えます。

```text
import std::io;

// Function returning an Optional
fn int? maybe_function() { /* ... */ }

fn void? test()
{
    // ❌ This will be a compile error
    // maybe_function() returns an Optional
    // and 'bar' is not declared Optional:
    // int bar = maybe_function();

    int bar = maybe_function()!;
    // ✅ The above is equivalent to:
    // int? temp = maybe_function();
    // if (catch err = temp) return err~;

    // Now temp is unwrapped to a non-Optional
    int bar = temp; // ✅ This is OK
}
```

<a id="source-optionals-affect-types-and-control-flow"></a>

## ⚠️ Optional が型と制御フローに与える影響

<a id="source-optionals-in-expressions-produce-optionals"></a>

### Optional を含む式の結果は Optional になる

式のどこかで Optional を使うと、その式の結果も Optional になります。
```text
import std::io;

fn void main(String[] args)
{
    // Returns Optional with result of type `int` or an Excuse
    int? first_optional = 7;

    // This is Optional too:
    int? second_optional = first_optional + 1;
}
```

<a id="source-optionals-affect-function-return-types"></a>

### Optional は関数の戻り値の型に影響する

```text
import std::io;

fn int test(int input)
{
    io::printn("test(): inside function body");
    return input;
}

fn void main(String[] args)
{
    int? optional_argument = 7;

    // `optional_argument` makes returned `returned_optional`
    // Optional too:
    int? returned_optional = test(optional_argument);
}
```

<a id="source-functions-conditionally-run-when-called-with-optional-arguments"></a>

### Optional を引数に渡した関数は条件付きで実行される

Optional を引数にして関数を呼ぶと、左から順に見て最初に見つかった失敗理由が結果になります。関数が実行されるのは、すべての Optional 引数に結果がある場合だけです。

```text
import std::io;

fn int test(int input, int input2)
{
    io::printn("test(): inside function body");
    return input;
}

fn void main(String[] args)
{
    int? first_optional = io::FILE_NOT_FOUND~;
    int? second_optional = 7;

    // Return first excuse we find
    int? third_optional = test(first_optional, second_optional);
    if (catch err = third_optional)
    {
        // excuse == io::FILE_NOT_FOUND
        io::printfn("third_optional's Excuse: %s", err);
    }
}
```

<a id="source-interfacing-with-c"></a>

## C との連携

C から C3 を呼ぶインターフェースでは、次のようになります。

- Optional の `Excuse` は、`fault` 型の通常の戻り値として返します。
- Optional の結果は参照で渡します。

次に例を示します。

```text
// C3 code:
fn int? get_value();
```

```c
// Corresponding C code:
c3fault_t get_value(int *value_ref);
```
`c3fault_t` は、ポインターと同じサイズであることが保証されています。
