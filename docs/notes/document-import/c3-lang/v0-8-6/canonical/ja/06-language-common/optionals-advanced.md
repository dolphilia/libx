---
title: エラー処理の応用
description: Optional の既定値、条件分岐と補助マクロ
order: 25
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/optionals-advanced.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-optionals-are-only-defined-in-certain-code"></a>

### Optional を宣言できる箇所

✅ 変数宣言
```text
int? example = unreliable_function();
```
✅ 関数シグネチャーの戻り値
```text
fn int? example() { /* ... */ }
```

<a id="source-handling-an-empty-optional"></a>

## 空の Optional の扱い

<a id="source-file-reading-example"></a>

### ファイル読み込みの例

- ファイルが存在する場合、Optional の結果はそのファイルの先頭 100 バイトです。
- ファイルが存在しない場合、Optional の失敗理由は `io::FILE_NOT_FOUND` です。

同じディレクトリに `file_to_open.txt` がある場合とない場合の両方で、次のコードを試してください。

```text
import std::io;

<*
 Function modifies 'buffer'
 Returns an Optional with a 'char[]' result
 OR an empty Optional with an Excuse
*>
fn char[]? read_file(String filename, char[] buffer)
{
    // Return Excuse if opening a file failed, using Rethrow `!`
    File file = file::open(filename, "r")!;

    // At scope exit, close the file.
    // Discard the Excuse from file.close() with (void) cast
    defer (void)file.close();

    // Return Excuse if reading failed, using Rethrow `!`
    file.read(buffer)!;
    return buffer; // return a buffer result
}

fn void? test_read()
{
    char[] buffer = mem::new_array(char, 100);
    defer free(buffer); // Free memory on scope exit

    char[]? read_buffer = read_file("file_to_open.txt", buffer);
    // Catch the empty Optional and assign the Excuse
    // to `excuse`
    if (catch err = read_buffer)
    {
        io::printfn("Excuse found: %s", err);
        // Returning Excuse using the `~` suffix
        return err~;
    }

    // `read_buffer` behaves like a normal variable here
    // because the Optional being empty was handled by 'if (catch)'
    // which automatically unwrapped 'read_buffer' at this point.
    io::printfn("read_buffer: %s", read_buffer);
}

fn void main()
{
    test_read()!!; // Panic on failure.
}
```

<a id="source-return-a-default-value-if-optional-is-empty"></a>

### Optional が空なら既定値を返す

`??` 演算子を使うと、Optional が空のときに既定値を返せます。
```text
import std::io;

fn void test_bad()
{
    int regular_value;
    int? optional_value = function_may_error();

    // An empty Optional found in optional_value
    if (catch optional_value)
    {
        // Assign default result when empty.
        regular_value = -1;
    }

    // A result was found in optional_value
    if (try optional_value)
    {
        regular_value = optional_value;
    }
    io::printfn("The value was: %d", regular_value);
}

fn void test_good()
{
    // Return '-1' when `foo_may_error()` is empty.
    int regular_value = foo_may_error() ?? -1;

    io::printfn("The value was: %d", regular_value);
}
```

<a id="source-modifying-the-returned-excuse"></a>

#### 返される失敗理由を変更する

`??` は、空の Optional を処理して、より具体的な別の `Excuse`（失敗理由）に置き換える場合にもよく使います。もともと同じ `Excuse` であっても、この方法で失敗を区別できます。

```text
import std::io;

excuse DOG_ATE_HOMEWORK, TEXTBOOK_ON_FIRE;

fn int? test()
{
    return io::FILE_NOT_FOUND~;
}

fn void? examples()
{
    int? a = test(); // io::FILE_NOT_FOUND
    int? b = test(); // io::FILE_NOT_FOUND

    // We can tell these apart by default assigning our own unique
    // Excuse. Our custom Excuse is assigned only if an
    // empty Optional is returned.
    int? c = test() ?? DOG_ATE_HOMEWORK~;
    int? d = test() ?? TEXTBOOK_ON_FIRE~;

    // If you want to immediately return with an Excuse,
    // use the "~" and "!" operators together, see the code below:
    int e = test() ?? DOG_ATE_HOMEWORK~!;
    int f = test() ?? TEXTBOOK_ON_FIRE~!;
}
```

<a id="source-force-unwrapping-expressions"></a>

### 式から結果を強制的に取り出す

[結果を強制的に取り出す](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-unwrapping-optional)演算子 `!!` は、式が空の Optional ならプログラムをパニックさせて終了します。通常は発生しないはずのエラーについて、処理を個別に記述する必要がない場合に便利です。本番コードで使うときは十分な注意が必要です。

```text
fn void find_file_and_test()
{
    find_file()!!;

    // Force unwrap '!!' is roughly equal to:
    // if (catch find_file()) unreachable("Unexpected excuse");
}
```

<a id="source-find-empty-optional-without-reading-the-excuse"></a>

### 失敗理由を読み取らず、Optional が空かどうかを調べる

```text
import std::io;
fn void test()
{
    int? optional_value = io::FILE_NOT_FOUND~;

    // Find empty Optional, then handle inside scope
    if (catch optional_value)
    {
        io::printn("Found empty Optional, the Excuse was not read");
    }
}
```

<a id="source-run-code-if-the-optional-has-a-result"></a>

## Optional に結果がある場合にコードを実行する

この方法は [`if (catch)`](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-checking-if-an-optional-is-empty) と逆の条件を調べます。空の場合の分岐に関心がないときや、早期リターンしたいときに便利です。
```text
fn void test()
{
    // 'optional_value' is a non-Optional variable inside the scope
    if (try optional_value)
    {
        io::printfn("Result found: %s", optional_value);
    }

    // The Optional result is assigned to 'unwrapped_value' inside the scope
    if (try unwrapped_value = optional_value)
    {
        io::printfn("Result found: %s", unwrapped_value);
    }
}
```

もう 1 つ例を示します。

```text
import std::io;

// Returns Optional result with `int` type or empty with an Excuse
fn int? reliable_function()
{
    return 7; // Return a result
}

fn void main(String[] args)
{
    int? reliable_result = reliable_function();

    // Unwrap the result from reliable_result
    if (try reliable_result)
    {
        // reliable_result is unwrapped in this scope, can be used as normal
        io::printfn("reliable_result: %s", reliable_result);
    }
}
```
`if (try)` に条件を追加するときは `&&` でつなぐ必要があり、論理 OR（`||`）は**使えません**。
```text
import std::io;

// Returns Optional with an 'int' result or empty with an Excuse
fn int? reliable_function()
{
    return 7; // Return an Optional result
}

fn void main(String[] args)
{
    int? reliable_result1 = reliable_function();
    int? reliable_result2 = reliable_function();

    // Unwrap the result from reliable_result1 and reliable_result2
    if (try reliable_result1 && try reliable_result2 && 5 > 2)
    {
        // `reliable_result1` can be used as a normal variable here
        io::printfn("reliable_result1: %s", reliable_result1);

        // `reliable_result2` can be used as a normal variable here
        io::printfn("reliable_result2: %s", reliable_result2);
    }

    // ERROR cannot use logical OR `||`
    // if (try reliable_result1 || try reliable_result2)
    // {
    //     io::printn("this can never happen);
    // }
}
```

<a id="source-shorthands-to-work-with-optionals"></a>

## Optional を扱う短い書き方

<a id="source-getting-the-excuse"></a>

### 失敗理由を取得する

失敗理由の取得には、[`if (catch excuse = optional_value) {...}`](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-checking-if-an-optional-is-empty) のほか、`@catch` マクロも使えます。`if (catch)` と異なり、このマクロの使用によって[結果が自動的に取り出される](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-unwrapping-optional)ことはありません。

```text
fn void main(String[] args)
{
    int? optional_value = io::FILE_NOT_FOUND~;

    fault err = @catch(optional_value);
    if (err)
    {
        io::printfn("Excuse found: %s", err);
    }
}
```

<a id="source-checking-if-an-optional-has-a-result-without-unwrapping"></a>

### 結果を取り出さず、Optional に結果があるか調べる

`@ok` マクロは、Optional に結果が含まれていれば `true`、空なら `false` を返します。機能上は [`!@catch`](#source-getting-the-excuse) と同じで、失敗理由が見つからなかったことを表します。

```text
fn void main(String[] args)
{
    int? optional_value = 7;

    bool result_found = @ok(optional_value);
    assert(result_found == !@catch(optional_value));
}
```

<a id="source-no-void-variables"></a>

## `void?` 型の変数は作れない

`void?` 型は変数として表現できず、関数の戻り値の型としてだけ使えます。

> **注記**
>
> `main` 関数は Optional を返せません。

`void?` を返す関数の失敗理由を [`if (catch foo = optional_value)`](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-checking-if-an-optional-is-empty) を使わずに保存するには、[`@catch`](#source-getting-the-excuse) マクロで Optional を `fault` に変換します。
```text
fn void? test()
{
    return io::FILE_NOT_FOUND~;
}

fault err = @catch(test());
```
