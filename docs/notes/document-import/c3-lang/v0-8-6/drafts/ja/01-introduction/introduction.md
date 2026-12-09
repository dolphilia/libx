---
title: C3とは
description: C3プログラミング言語の紹介
order: 1
categoryOrder: 1
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/introduction.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

> **C3をダウンロードする**
>
> [C3をダウンロード](/docs/c3-lang/v0-8-6/ja/02-getting-started/prebuilt-binaries/)。Mac、Windows、Linuxで利用できます。

C3は、ネイティブソフトウェアを構築するための汎用システムプログラミング言語です。

<a id="source-ergonomics-and-safety"></a>

### 🦺 書きやすさと安全性

- Optional を使って、エラーと `null` を安全かつ高速に扱えます。
- `defer` を使って、リソースを後片づけします。
- スライスと `foreach` で安全に反復処理できます。
- コードに制約を付ける契約をコメントに記述できます。
- `@pool` コンテキストでは、使い終わったメモリを自動で解放できます。

<a id="source-performance-by-default"></a>

### ⚡ 標準で高い性能

- SIMD ベクトルを書いて、ハードウェアを直接プログラムできます。
- 複数のメモリアロケータを使い分け、性能を調整できます。
- エラー処理のオーバーヘッドがありません。
- コンパイルが高速です。
- LLVM バックエンドにより、実用規模の最適化が可能です。
- インラインアセンブリを簡単に使えます。

<a id="source-batteries-included-standard-library"></a>

### 🔋 便利な機能が揃った標準ライブラリ

- 動的コンテナと文字列を扱えます。
- プラットフォームにまたがって使える抽象化が用意されています。
- 必要なときはプラットフォーム固有の機能にもアクセスできます。

<a id="source-leverage-existing-c-or-c-libraries"></a>

### 🔧 既存のC・C++ライブラリを活用

- C の ABI と完全に互換です。
- C3 から C のコードをリンクでき、C から C3 のコードをリンクできます。

<a id="source-modules-are-simple"></a>

### 📦 シンプルなモジュール

- モジュールでコードの名前空間を分けられます。
- モジュールでは、公開範囲を明示して簡単にカプセル化できます。
- インターフェースで共通の振る舞いを定義し、堅牢なライブラリを作れます。
- ジェネリックモジュールを使うと、コードを拡張しやすくなります。
- 構造体のサブタイピングにより、構造体を簡単に合成・再利用できます。

<a id="source-macros-without-a-phd"></a>

### 🎓 扱いやすいマクロ

- 通常の関数に近いマクロを書けます。
- コード内の型を理解するマクロも書けます。

⚠️ 注意。文書は現時点の言語仕様を反映していない場合があります。C3 の標準ライブラリとコンパイラは今も進化しています。例はコンパイラと標準ライブラリに照らして、直接確認してください。不一致に気づいたら、GitHub に issue を立てるか、修正にご協力ください。
