---
title: 設計目標と背景
description: C3の設計目標、主な機能、開発の背景
order: 53
categoryOrder: 12
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点のC3公式文書の非公式日本語訳です。<a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/design-goals.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

> **C3をダウンロード**
>
> Mac、Windows、Linux向けの[C3をダウンロード](/docs/c3-lang/v0-8-6/ja/02-getting-started/prebuilt-binaries/)できます。

<a id="source-design-goals"></a>

## 設計目標

- 実用性と作業のしやすさを重視した手続き型言語にする。
- 必要な機能に絞り、冗長な機能を置かない。
- 変更の必要性が大きい箇所だけを変え、Cに近い言語にする。
- Cのプログラマーが容易に習得できるようにする。
- Cと継ぎ目なく連携できるようにする。
- よく使う処理を自然に書けるようにする。
- データは受動的なものとして扱う。
- ゼロを初期状態にする（Zero Is Initialization、ZII）。<sup>*</sup>
- 大掛かりなアイデアを避ける。

<sup>*</sup> *Zero Is Initializationは、ゼロ値が意味のある初期化済みの状態になるように型とコードを書く慣用手法です。*

<a id="source-features"></a>

## 機能

- [C ABIとの完全な互換性](/docs/c3-lang/v0-8-6/ja/06-language-common/cinterop/)
- [モジュールシステム](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/modules/)
- [演算子のオーバーロード](/docs/c3-lang/v0-8-6/ja/07-generic-programming/operator-overloading/)
- [ジェネリックモジュール](/docs/c3-lang/v0-8-6/ja/07-generic-programming/generics/)
- [契約による設計](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)
- [オーバーヘッドのないエラー処理](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional)
- [意味論を扱えるマクロシステム](/docs/c3-lang/v0-8-6/ja/07-generic-programming/macros/)
- [言語が直接サポートするSIMDベクトル型](/docs/c3-lang/v0-8-6/ja/06-language-common/vectors/)
- [構造体の部分型](/docs/c3-lang/v0-8-6/ja/06-language-common/structs-and-unions/#source-struct-subtyping)
- [スライスによる安全な配列アクセス](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/#source-slice)
- [foreachによる安全な配列反復](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/#source-iteration-over-arrays)
- [扱いやすいインラインアセンブリ](/docs/c3-lang/v0-8-6/ja/10-misc-advanced/asm/)
- [動的コンテナーや文字列を含むクロスプラットフォームの標準ライブラリ](https://c3-lang.org/standard-library/docs.html)
- LLVMバックエンド

<a id="source-c3-background"></a>

## C3の背景

C3は、ネイティブソフトウェアの開発を目的とした汎用言語Cを発展させたものです。Cの考え方と構文を可能な限り保ちつつ、システムソフトウェアからアプリケーションまでを作るための新しい機能を加えています。

C3は、[Bas van den Berg](https://github.com/bvdberg)による[C2言語](http://www.c2lang.org/)の実験的なフォークとして始まりました。その後、構文に加え、エラー処理、マクロ、ジェネリクス、文字列の扱いも大きく発展しました。
