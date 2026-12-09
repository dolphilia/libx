---
title: 契約
description: 事前条件、事後条件と文書注釈
order: 27
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/contracts.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>レベル2の表にある <code>@ensures</code> は、事後条件の注釈 <code>@ensure</code> を指します。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/contracts.md#post-conditions\">固定原典</a></p>","context":{"anchor":"source-contract-support","label":"契約のサポートレベル"}}]
---

契約は任意の事前条件と事後条件の検査です。コンパイラーは静的解析、実行時の検査、最適化に契約を利用できます。*C3 に準拠するコンパイラーでも、契約を使う義務はありません*。

ただし、事前条件または事後条件に違反した場合の動作は未規定です。バグによって条件に違反する可能性があっても、コンパイラーは条件が常に真と仮定してコードを最適化できます。

セーフモードでは、事前条件と事後条件を実行時のアサーションで検査します。

<a id="source-why-is-contract-analysis-optional-for-compilers"></a>

#### コンパイラーによる契約の解析が任意なのはなぜか

「契約を使うかどうかはなぜ任意なのか」とよく聞かれます。静的解析の実装が難しい、リソースに制約のある環境向けでも C3 コンパイラーを作れるようにするためです。また、学習用の簡単な C3 コンパイラーも作りやすくなります。

一方、高機能なコンパイラーが通常のコンパイル工程で高度な静的解析をできるよう、解析に十分な情報を用意することも重要です。そのため、制約は明示して利用できる形にします。

<a id="source-pre-conditions"></a>

# 事前条件

通常、事前条件は渡された引数の検証に使います。各条件は真偽値に評価できる式でなければなりません。事前条件には `@require` 注釈を使います。条件の後ろに、表示するエラーメッセージを指定することもできます。

```text
<*
 @require foo > 0, foo < 1000 : "optional error msg"
*>
fn int test_foo(int foo)
{
    return foo * 10;
}
```

`@require` の条件の前に仮引数名を角括弧で囲んで付けると、その仮引数を対象にした契約になります。

```text
<*
 @require [a] a > 0 : "a must be greater than zero"
*>
fn int scale(int a, int b)
{
    return a * b;
}
```

ここで次のコードを書きます。

```text
fn void main()
{
    test_foo(0);
}
```

標準の C3 コンパイラー *c3c* は、契約に違反したことを示すコンパイルエラーを出します。ただし、より詳しい静的解析が必要な式は、実行時にしか検出されない場合が多くあります。

<a id="source-post-conditions"></a>

# 事後条件

事後条件を評価して、関数を通過した後の状態を検査します。事後条件には `@ensure` 注釈を使い、関数の戻り値は `return` で表します。

```text
<*
 @require foo != null
 @ensure return > foo.x
*>
fn uint check_foo(Foo* foo)
{
    uint y = abs(foo.x) + 1;
    // If we had row: foo.x = 0, then this would be a runtime contract error.
    return y * abs(foo.x);
}
```

<a id="source-return-value-documentation"></a>

# 戻り値の文書化

`@return` 注釈は、関数の戻り値を文書化します。

```text
<*
 @return `The scaled value of foo.`
*>
fn int scale_foo(int foo)
{
    return foo * 10;
}
```

<a id="source-fault-documentation"></a>

## fault の文書化

`@return?` 注釈は、関数が返す可能性のある fault を文書化します。特定の fault を列挙する方法と、`<func>!` 構文を使って別の関数の fault を参照する方法があり、両方を組み合わせることもできます。

```text
<*
 @return? check_triangle!, io::EOF
*>
fn TriangleKind? get_triangle_kind(Triangle* triangle)
{
    check_triangle(triangle)!;
    // ...
}
```

`@return? some_func!` は、`some_func` が返すすべての fault を含めます。そこに個別の fault 値を追加できます。

<a id="source-parameter-annotations"></a>

## 仮引数の注釈

`@param` では `[in]`、`[out]`、`[inout]`、`[own]`、`[drop]`、`[init]` を指定できます。これらを適用できるのはポインター引数だけです。

`[in]` はその変数への書き込みを、`[out]` は読み取りを禁止します。注釈がなければ、検査なしでポインター経由の読み取りと書き込みができます。`[&in]` のように注釈の前に `&` を付けると、ポインターは非ヌルでなければならず、`null` かどうかを検査します。

`[own]` は、関数のスコープを超えてその変数を何らかの形で保持することを示します。`[drop]` は、関数から戻るときにポインターとその指すデータが無効になることを示します。`[init]` は、ポインターの指すデータを関数が初期化することを示します。

コンパイラーはこれらの注釈を静的解析に利用でき、注釈は関数やマクロの文書としても役立ちます。

| 種類 | 読み取り | 書き込み | `in` として使用 | `out` として使用 | `inout` として使用 |
|------|:--------:|:--------:|:--------------:|:---------------:|:-----------------:|
| 注釈なし | 可 | 可 | 可 | 可 | 可 |
| `in` | 可 | 不可 | 可 | 不可 | 不可 |
| `out` | 不可 | 可 | 不可 | 可 | 不可 |
| `inout` | 可 | 可 | 可 | 可 | 可 |

コンパイラーが注釈の正しさを検出できるとは限りません。たとえば次のプログラムは、厳密には誤っていますが、コンパイルが通る可能性があります。

```text
<*
 @param [&in] i
*>
fn void lying_func(int* i)
{
    int* b = i;
    *b = 2; // Circumvent checks!
}

fn void test()
{
    int a = 1;
    lying_func(&a);
    io::printfn("%d", a); // Might print 2!
}
```

次の場合はコンパイラーが検出します（\*）。

```text
<*
 @param [&in] i
*>
fn void bad_func(int* i)
{
    *i = 2; // <- Compiler error: cannot write to "in" parameter
}
```

\* *仕様は、最小限のコンパイラーが契約をすべて無視することを認めています。そのようなコンパイラーでは、この検査も省かれる場合があります。*

<a id="source-pure-in-detail"></a>

### pure の詳細

`pure` 注釈を使うと、その関数がグローバル変数をどう扱うかについて、プログラムが一定の前提を置けます。`const` の場合と異なり、純粋な関数は、不純だと分かっている関数を呼び出せません。

ただし `const` と同じく、コンパイラーが注釈の正しさを検出できるとは限りません。次のプログラムはコンパイルが通っても、予想外の動作をすることがあります。

```text
int i = 0;

fn void bad_func()
{
    i = 2;
}

<*
 @pure
*>
fn void lying_func()
{
    bad_func() @pure; // Call bad_func by assuring it is pure!
}

fn void main()
{
    i = 1;
    lying_func();
    io::printfn("%d", i); // Might print 2!
}
```

`pure` 注釈の条件をすり抜けると、実際にはグローバル変数に影響があっても、コンパイラーは影響がないと仮定して最適化します。

<a id="source-pre-conditions-for-macros"></a>

# マクロの事前条件

マクロの検査には、組み込みの `$defined` 関数が役立ちます。内部のコードが意味検査に通る場合は真を返します。

```text
<*
 @require $defined(resource.open, resource.open()) : `Expected resource to have an "open" function`
 @require resource != null
 @require $defined(void* p = resource.open())
*>
macro open_resource(resource)
{
    return resource.open();
}
```

<a id="source-contract-support"></a>

# 契約のサポートレベル

C3 コンパイラーによる契約の利用には、次の段階があります。

| レベル | 動作 |
|-------|------|
| 0 | 契約の意味検査だけを行う |
| 1 | 関数内の `@require` をアサーションにコンパイルできる。定数畳み込みでコンパイル時に違反を検出した場合は、コンパイルを通さない |
| 2 | レベル 1 に加え、`@ensures` も検査する |
| 3 | 呼び出し側にも `@require` を追加する |
| 4 | 静的解析をコンパイル時の定数畳み込み以外にも適用する |

現在の c3c コンパイラーはレベル 3 の検査を行います。

<a id="source-annotations-quick-reference"></a>

# 注釈の早見表

| 名前 | 形式 |
|------|:-----|
| `@param     ` | `@param [<ref>]`[^1] `<param> [ : <description>]`[^3] |
| `@return    ` | `@return <description>` |
| `@return?   ` | `@return? [<func>!], [<fault1>, <fault2>, ..., [: <description>]]`[^3] |
| `@require   ` | `@require [<param>]`[^2] `<expr1>, <expr2>, ..., [: <description>]`[^3] |
| `@ensure    ` | `@ensure <expr1>, <expr2>, ..., [: <description>]`[^3] |
| `@deprecated` | `@deprecated [<description>]`[^3] |
| `@pure      ` | `@pure` |

[^1]: `[<ref>]` は省略可能な変更可否の指定です。例は `[&in]` です。
[^2]: `[<param>]` は省略可能で、条件の対象となる仮引数を明示します。例は `@require [a] a > 0` です。
[^3]: `[<description>]` は説明を省略できることを表します。
