---
title: 変数
description: ローカル変数の初期化と未初期化変数の扱い
order: 10
categoryOrder: 5
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-fundamentals/variables.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-zero-init-by-default"></a>

### 既定のゼロ初期化

C3 のローカル変数は、C と異なり、既定でゼロ初期化されます。ゼロ初期化を省くには、明示的に指定します。

```text
int x;               // x = 0
int y @noinit;       // y is explicitly undefined and must be assigned before use.

AStruct foo;         // foo is implicitly zeroed
AStruct bar = {};    // bar is explicitly zeroed
AStruct baz @noinit; // baz is explicitly undefined
```

明示的に未初期化にした変数を代入前に使うと、`safe` ビルドではトラップするか、特定の値に初期化されます。`fast` ビルドでは未定義動作になります。
