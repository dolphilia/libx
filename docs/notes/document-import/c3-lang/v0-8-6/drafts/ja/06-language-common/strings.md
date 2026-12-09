---
title: 文字列
description: C3 の文字列型と用途
order: 18
categoryOrder: 6
licenseSource: c3-web
---
C3 には用途に応じて使い分けられる複数の文字列型があります。

<a id="source-string"></a>

### `String`

```text
typedef String = inline char[];
```

- 通常は `String` を使います。スライスの取得や比較などができます。`String` のインスタンスの長さは `.len` 演算子で取得できます。

> **注意**
>
> `String s = "abc";` のように、文字列リテラルから作った `String` や `ZString` は定数データを参照します。そこへの書き込みは未定義動作です。`char[4] s = "abc";` のように配列を使うと、変更可能なコピーを取得できます。
> [文字列リテラルの変更](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/basic-types-and-values/#source-modifying-string-literals)を参照してください。

<a id="source-zstring"></a>

### `ZString`

```text
typedef ZString = inline char*;
```

- C のコードが `char*` 型のヌル終端文字列を要求するときには `ZString` を使います。`typedef` で定義した型なので、`ZString` への変換には明示的なキャストが必要です。キャストを書くときに、文字列データが正しく `\0` で終端されているかを確認します。

> **注意**
>
> `String` から `ZString` に変換する場合は、末尾が `\0` で終端されていることを確認してください。

<a id="source-wstring"></a>

#### `WString`

```text
typedef WString = inline Char16*;
```

- `WString` は `ZString` に似ていますが、`Char16*` を使い、通常は UTF-16 でエンコードされた文字列を扱います。16 ビットの文字エンコーディングが必要な用途に使えます。

<a id="source-dstring"></a>

#### `DString`

```text
typedef DString (OutStream) = void*;
```

- `DString` は動的な文字列ビルダーです。メモリ割り当てを手作業で行わずに、実行時にさまざまな文字列操作ができます。
