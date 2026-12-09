---
title: C3のロードマップ
description: 機能の安定性、リリース予定、互換性、標準ライブラリ
order: 52
categoryOrder: 12
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点のC3公式文書の非公式日本語訳です。<a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/roadmap.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

> **C3をダウンロード**
>
> Mac、Windows、Linux向けの[C3をダウンロード](/docs/c3-lang/v0-8-6/ja/02-getting-started/prebuilt-binaries/)できます。

<a id="source-c3-roadmap"></a>

## C3のロードマップ

<a id="source-c3-is-feature-stable"></a>

### C3の機能は安定しています

C3の `0.8.x` 系列は、`1.0` より前の一般的なソフトウェアと同じ注意点を踏まえれば、本番運用で使用できます。

バグがない状態を目指していますが、今も新たなバグが見つかっています。本番運用で使う場合は、最新の修正を取り込む必要があります。

`0.8` から `0.9` にかけては、クロスプラットフォームの標準ライブラリを充実させ、構文と意味論を固めることを重視します。ツールチェーンも拡充・改善します。`1.0` に向けて残っている機能は[このIssue](https://github.com/c3lang/c3c/issues/1456)を参照してください。

ロードマップでは、バージョンを `0.1` ずつ上げる主要リリースを年1回予定しています。

| 日付       | リリース |
|------------|----------|
| 2027-06-01 | 0.9      |
| 2028-06-01 | 1.0      |

<a id="source-compatibility"></a>

### 互換性

同じ主要リリース系列に属する小規模リリース同士には互換性があります。

たとえば `0.6.0`、`0.6.1`、…、`0.6.x` は互いに互換性があり、`0.7.0`、`0.7.1`、…、`0.7.x` も同様です。

<a id="source-standard-library"></a>

### 標準ライブラリ

標準ライブラリはコンパイラーほど成熟しておらず、機能とテストをさらに追加する必要があります。コンパイラーの `1.0` リリースで仕様が固定されるのは言語です。標準ライブラリは `1.0` の後も進化を続けます。
