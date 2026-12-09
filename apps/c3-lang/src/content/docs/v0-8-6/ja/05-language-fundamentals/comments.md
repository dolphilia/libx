---
title: コメントと文書
description: C3のコメントと文書コメントに記述する契約
order: 16
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/comments.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

C3 には4種類のコメントがあります。

1. `//` で始まる通常の1行コメント。
2. `/* ... */` で囲む C 形式の複数行コメント。C3 では入れ子にできます。
3. `<* ... *>` で囲む文書コメント。中のテキストは、直後のコードの説明と任意の[契約](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)として解析されます。
4. `#!` で始まるシバンコメント。ファイルの先頭2文字にだけ置ける1行コメントです。

<a id="source-doc-contracts"></a>

## 文書コメント内の契約

文書コメント内の契約は `<*` で始め、`*>` で閉じます。先頭から、行頭に現れる最初の `@` ディレクティブまでのテキストは、自由形式の説明として解釈されます。

次に例を示します。

```text
<*
 Here are some docs.
 @param num_foo : `The number of foos.`
 @require num_foo > 4
 @require num_foo <= 100 : "Prevent too many foos."
 @deprecated
 @mycustom "2"
*>
fn void bar(int num_foo)
{
    io::printfn("%d", num_foo);
}
```

<a id="source-doc-contracts-are-parsed"></a>

#### 文書コメントの解析

この例からは、次の情報が取り出されます。

- 関数の説明は *「説明をここに記述します」* です。
- 仮引数 `num_foo` の説明は *「foo の個数」* です。
- コンパイラ向けの[契約](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)注釈 `@require num_foo > 4` は、`num_foo` が4より大きいことが事前条件であると、コンパイラと関数の利用者に伝えます。
- もう1つの契約注釈には、*「foo が多すぎないようにする」* という説明が付いています。
- 関数[属性](/docs/c3-lang/v0-8-6/ja/06-language-common/attributes/)の `@deprecated` は、この関数が非推奨であることを示し、警告を表示します。
- 独自の関数[属性](/docs/c3-lang/v0-8-6/ja/06-language-common/attributes/)の `@mycustom`。コンパイラは独自属性を黙って無視しても構いません。必要に応じて警告の出力に使えますが、それ以外では無視されます。

<a id="source-available-annotations"></a>

### 使用できる注釈

| 名前 | 形式 |
| ---- | :--- |
| `@param     ` | `@param [<ref>]`[^1] `<param> [ : <description>]`[^3] |
| `@return    ` | `@return <description>` |
| `@return?   ` | `@return? [<func>!], [<fault1>, <fault2>, ..., [: <description>]]`[^3] |
| `@require   ` | `@require [<param>]`[^2] `<expr1>, <expr2>, ..., [: <description>]`[^3] |
| `@ensure    ` | `@ensure <expr1>, <expr2>, ..., [: <description>]`[^3] |
| `@deprecated` | `@deprecated [<description>]`[^3] |
| `@pure      ` | `@pure` |

[^1]: `[<ref>]` は省略可能で、変更可否の指定を表します。例は `[&in]` です。
[^2]: `[<param>]` は省略可能で、対象の仮引数を明示します。例は `@require [a] a > 0` です。
[^3]: `[<description>]` は説明を省略できることを表します。

`@require`、`@ensure`、`@return?`、`@const`、`@pure` については[契約](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)を参照してください。
