---
title: defer と後処理
description: スコープ終了時の後処理と Optional に応じた実行
order: 28
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/defer.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-defer"></a>

# defer

`defer` の宣言箇所を通過すると、その後はどこからスコープを抜けても、[スコープの終了時](#source-end-of-a-scope)に*必ず*実行されます。`defer` は、Unix のファイルディスクリプターを閉じる、動的に割り当てたメモリを解放する、データベースの接続を閉じるなど、後処理が必要なコードを簡潔にするためによく使います。

<a id="source-end-of-a-scope"></a>

### スコープの終了

`return`、`break`、`continue`、[再送出演算子 `!`](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-rethrow-operator)でスコープを抜ける場合も、スコープの終了に含まれます。

```text
fn void test()
{
    io::printn("print first");
    defer io::printn("print third, on function return");
    io::printn("print second");
    return;
}
```
`defer` は、他の出力文の**後**、関数から戻るときに実行されます。

> **注記**
>
> [再送出演算子 `!`](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-rethrow-operator)は、Optional に結果があれば取り出し、その変数は以降、通常の変数として扱われます。Optional が空なら、関数は呼び出し元に失敗理由を返します。

<a id="source-defer-execution-order"></a>

### defer の実行順序

`defer` 文が複数ある場合は、最後に宣言したものから、宣言と逆の順序で実行されます。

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

### defer の例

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

`filename` という名前のファイルが見つかれば、関数はその内容をバッファーへ読み込みます。その後、`defer` によって、開いた `File` ハンドルが閉じられます。
`defer` の宣言箇所より前でスコープを抜けた場合は、その `defer` は実行されません。ファイルを開けなければ閉じる必要もないため、この性質が役立ちます。

<a id="source-defer-try"></a>

## `defer try`

`defer try` は、[結果を持つ Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional) を返すときに、[スコープの終了時](#source-end-of-a-scope)に実行されます。

<a id="source-examples"></a>

### 例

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
関数は[結果を持つ Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional) を返すため、[スコープを抜ける際](#source-end-of-a-scope)に `defer try` が実行されます。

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
関数は[失敗理由を持つ Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional) を返すため、[スコープを抜ける際](#source-end-of-a-scope)に `defer try` は*実行されません*。

<a id="source-defer-catch"></a>

## `defer catch`

`defer catch` は、[失敗理由を持つ Optional](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional) を返して[スコープを抜けるとき](#source-end-of-a-scope)に実行されます。ログの記録、後処理、リソースの解放に役立ちます。

```text
defer catch { ... }
```

```text
defer (catch err) { ... };
```
後者の形式では失敗理由（`fault`）を取得できるので、ログに残す場合に便利です。

```text
defer (catch err) io::printfn("fault found: %s", err)
```

<a id="source-memory-allocation-example"></a>

### メモリ割り当ての例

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

> **`defer` と `defer catch` を使う際の注意点**
>
> 割り当てたメモリやリソースを後処理する場合は、そのリソースの宣言とできるだけ近い位置に `defer` または `defer catch` を記述してください。`defer catch` の宣言箇所より先に他のコードが `!` で[再送出する](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-rethrow-operator)と、メモリリークや不要なリソースの保持が起きることがあるためです。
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
