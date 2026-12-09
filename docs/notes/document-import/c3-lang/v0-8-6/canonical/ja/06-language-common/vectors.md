---
title: ベクトル
description: C3 のベクトル型と演算
order: 22
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/vectors.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>C3 0.8.6 では、このページの説明どおりポインターを要素にできます。<code>int*[&lt;2&gt;]</code> の各要素をポインター演算で進める例を確認しました。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/vectors.md#arithmetics-on-vectors\">固定原典</a></p>","context":{"anchor":"source-arithmetics-on-vectors","label":"ベクトルの演算"}}]
---

利用できる場合、ベクトルはハードウェアのベクトル演算機構を利用します。ベクトルは配列に似ていますが、追加の機能があります。要素に使えるのは数値型、真偽値型、ポインターに限られます。

ベクトルの宣言は配列に似ており、`int[<4>]` のように `[]` の位置に `[<>]` を使います。

（C++ の `std::vector` に相当する型を探している場合は、標準ライブラリの [`List` 型](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/#source-dynamic-arrays-and-lists)を参照してください。）

<a id="source-arithmetics-on-vectors"></a>

## ベクトルの演算

ベクトルでは、要素型が対応するすべての算術演算やその他の演算を使えます。演算は常に要素ごとに行います。

```text
int[<2>] a = { 23, 11 };
int[<2>] b = { 2, 1 };
int[<2>] c = a * b;     // c = { 46, 11 }
```

整数型や真偽値型では `^ | & << >>` などのビット演算を使えます。要素がポインターの場合はポインター演算が可能です。

<a id="source-scalar-values"></a>

### スカラー値

スカラー値をベクトルと一緒に使うと、スカラー値は暗黙にベクトルに拡張されます。

```text
int[<2>] d = { 21, 14 };
int[<2>] e = d / 7;      // e = { 3, 2 }
int[<2>] f = 4;          // f = { 4, 4 }
```

<a id="source-additional-operations"></a>

## その他の演算

`std::math` モジュールには、ドット構文で呼べるベクトルの演算が多数あります。

- `.sum()` は全要素の合計を返します。
- `.product()` は全要素の積を返します。
- `.max()` は最大の要素を返します。
- `.min()` は最小の要素を返します。
- `.dot(other)` は他のベクトルとの内積を返します。
- `.length()` はベクトル自身との内積の平方根を返します。整数ベクトルでは使えません。
- `.distance(other)` は 2 つのベクトルの差の長さを返します。整数ベクトルでは使えません。
- `.normalize()` は正規化したベクトルを返します。整数ベクトルでは使えません。
- `.lerp(other, t)` は、他のベクトルに向かって `t` で線形補間します。
- `.reflect(other)` は、他のベクトルを基準に反射したベクトルを返します。`other` は正規化済みであることを前提とします。
- `.comp_lt(other)` は、成分ごとに `<` で比較した真偽値ベクトルを返します。
- `.comp_le(other)` は、成分ごとに `<=` で比較した真偽値ベクトルを返します。
- `.comp_eq(other)` は、成分ごとに `==` で比較した真偽値ベクトルを返します。
- `.comp_gt(other)` は、成分ごとに `>` で比較した真偽値ベクトルを返します。
- `.comp_ge(other)` は、成分ごとに `>=` で比較した真偽値ベクトルを返します。
- `.comp_ne(other)` は、成分ごとに `!=` で比較した真偽値ベクトルを返します。

`ceil` や `fma` など、スカラー値に使えるドット構文のメソッドは、一般にベクトルにも使えます。

<a id="source-swizzling"></a>

## スウィズル

ドット記法で x、y、z、w または r、g、b、a を指定してスウィズルを使えます。

```text
int[<3>] a = { 11, 22, 33 };
int[<4>] b = a.xxzx;                         // b = { 11, 11, 33, 11 }
int c = b.w;                                 // c = 11;
char[<4>] color = { 0x11, 0x22, 0x33, 0xFF };
char red = color.r;                          // red = 0x11
b.xy = b.zw;
color.rg += { 1, 2 };
```

<a id="source-array-like-operations"></a>

## 配列に似た操作

配列と同じように、ベクトルのスライスを作ったり、各要素を順に処理したりできます。

> **注記**
>
> ベクトルを格納するときは、アラインメントが配列と異なる場合が多いことに注意します。
