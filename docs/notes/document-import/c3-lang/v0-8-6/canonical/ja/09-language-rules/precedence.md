---
title: 演算子の優先順位
description: C3 の演算子の優先順位と C・C++ との違い
order: 40
categoryOrder: 9
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-rules/precedence.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

C3 の演算子の優先順位は C や C++ と異なります。C3 の優先順位を、高い方（1）から低い方（12）まで順に示します。

1. `()`、`[]`、`.`、後置の `!`、`!!`、`~`、`++`、`--`
2. 前置の `-`、`~`、`!`、`!!`、`*`、`&`、`++`、`--`
3. 中置の `*`、`/`、`%`
4. `<<`、`>>`
5. `^`、`|`、中置の `&`
6. `?:`、`??`
7. `+`、中置の `-`、`+++`
8. `==`、`!=`、`>=`、`<=`、`>`、`<`
9. `&&`、`&&&`
10. `||`、`|||`
11. `?`
12. `=`、`*=`、`/=`、`%=`、`+=`、`-=`、`<<=`、`>>=`、`&=`、`^=`、`|=`

後置演算子 `!`（失敗を再送出）と `!!`（値を強制的に取り出す）は Optional に作用します。後置の `~` は、`return NOT_FOUND~;` のように fault を空の Optional に変換します。

前置の `!!` は単一のトークンなので、独立した演算子として挙げています。`!!a` の意味は `! !a` と同じです。

Elvis 演算子 `?:` も単一のトークンなので、`a ?: b` のように `?` と `:` の間に空白を入れずに書きます。`a ? : b` と書くと、不完全な三項演算子として解析されます。

主な違いは、C3 ではビット演算とシフトが加減算より優先され、乗除算より後になることです。ビット演算は比較演算よりも優先されます。各ビット演算子の優先順位は同じです。

次に例を示します。

```text
a + b >> c + d

(a + b) >> (c + d) // C (+ - are evaluated before >>)
a + (b >> c) + d   // C3 (>> is evaluated before + -)


a & b == c

a & (b == c)       // C  (bitwise operators are evaluated after relational)
(a & b) == c       // C3 (bitwise operators are evaluated before relational)


a > b == c < d

(a > b) == (c < d) // C  (< > binds tighter than ==)
((a > b) == c) < d // C3 Error, requires parenthesis!


a | b ^ c & d

a | ((b ^ c) & d)  // C  (All bitwise operators have different precedence)
((a | b) ^ c) & d  // C3 Error, requires parenthesis!
```

ビット演算子の優先順位の変更は、C の仕様に長くあった問題を解消するものです。シフト演算子の優先順位の変更には、式の解釈を予想しやすくする狙いがあります。

大小比較と等値比較を同じ優先順位にまとめ、ビット演算子もすべて同じ順位にしたのは、規則を単純にするためです。ビット演算子同士の細かな優先順位の違いを正確に覚えている人は多くありません。同順位にまとめた演算子を組み合わせる場合は、丸括弧が必要です。

左から右へ読む順序を使うと、式の中での演算順を簡単に考えられます。また、C でも推奨されているように、丸括弧で順序を明示する書き方を促します。
