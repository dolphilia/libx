---
title: ライブラリのパッケージ化
description: ライブラリの配布、依存関係とマニフェストの設定
order: 45
categoryOrder: 10
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/misc-advanced/library-packaging.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>C3 0.8.6 の <code>c3c --list-manifest-properties</code> は、定義済みのターゲット設定を提供する共通キー <code>templates</code> も表示します。</p>","context":{"anchor":"source-manifest-reference","label":"マニフェストのリファレンス"}}]
---

*ライブラリの仕組みは初期のアルファ段階です。以下の仕様はすべて変更される可能性があります。*

C3 では、C3 のソースファイルを手軽にパッケージ化でき、必要に応じて静的リンクまたは動的リンクのライブラリを同梱できます。そのようなライブラリを使うには、ライブラリディレクトリーのパスを渡し、リンクするライブラリを指定します。コンパイラーは他のライブラリへの依存関係を解決し、実際に使うライブラリだけをコンパイルします。

<a id="source-how-it-works"></a>

## 動作の仕組み

ライブラリはパッケージ化した状態でも、展開した状態でも利用できます。展開したライブラリは、必要なすべてのファイルを含む、名前が `.c3l` で終わるディレクトリーです。パッケージは、同じ構成のディレクトリーを圧縮したものです。

<a id="source-the-specification"></a>

### マニフェストの仕様

ライブラリの最上位には、次の構造を持つ `manifest.json` ファイルがあります。

```json
{
  "provides" : "my_lib",
  "exec" : [],
  "targets" : {
    "macos-x64" : {
      "link-args" : [],
      "dependencies" : [],
      "linked-libraries" : ["my_lib_static", "Cocoa.framework", "c"]
    },
    "windows-x64" : {
      "link-args" : ["/stack:65536"],
      "dependencies" : ["ms_my_extra"],
      "linked-libraries" : ["my_lib_static", "kernel32"],
      "exec" : []
    }
  }
}
```

この例のライブラリは、**macos-x64** と **windows-x64** の二つのターゲットに対応しています。ほかのターゲットで使うと、コンパイラーはエラーを報告します。

`targets` キーは省略できます。`targets` のないマニフェストはすべてのプラットフォームで使えます。ソースだけを含むライブラリでは、この形式が一般的です。

こうしたマニフェストにも `version`、`authors`、`langrev`（ライブラリが前提とする C3 言語の版）の各キーを指定できます。

```json
{
  "provides" : "my_lib",
  "version" : "0.1.0",
  "authors" : [ "John Doe <john.doe@example.com>" ],
  "langrev" : "1",
  "sources" : [ "src/**" ]
}
```

**windows-x64** ターゲットを使う場合は、**ms_my_extra** ライブラリも読み込まれます。このプラットフォームでは、リンカーに固有の引数も渡されます。

どちらのターゲットでも、リンクできる場所に `my_lib_static` が必要です。このパッケージがその静的ライブラリまたは動的ライブラリを提供する場合、ファイルはターゲット別のサブディレクトリーに置きます。たとえば `windows-x64/my_lib_static.lib` や `macos-x64/libmy_lib_static.a` です。

<a id="source-source-code"></a>

### ソースコード

C3 はマニフェストのほかに、`manifest.json` と同じディレクトリー、および現在のターゲット用サブディレクトリーにある C と C3 のファイルを読み込みます。静的ライブラリには通常、実装を含まない C3 ファイルである `.c3i` を用意します。C の `.h` ファイルと同様に使います。

<a id="source-additional-actions"></a>

### 追加の処理

`"exec"` は最上位にもターゲットごとにも指定でき、ライブラリを使うときに実行するスクリプトを列挙します。この機能を使うには、`--trust=full` でコンパイラーを**完全信頼レベル**で実行する必要があります。

<a id="source-source-libraries"></a>

## ソースライブラリ

*ソースライブラリ*には、プロジェクトの C3 ソースと、必要に応じて C のソースやヘッダーファイルを含めます。コンパイル済みのバイナリーは含まれないため、どのプラットフォームでも使えます。作成方法は二つあります。

プロジェクトから作成する場合は、型が `"source-lib"` のターゲットを加えてビルドします。

```json
{
  "version": "0.1.0",
  "authors": [ "John Doe <john.doe@example.com>" ],
  "langrev": "1",
  "sources": [ "src/**" ],
  "c-sources": [ "csource/*" ],
  "c-include-dirs": [ "csource/include" ],
  "targets": {
    "my_lib": {
      "type": "source-lib"
    }
  }
}
```

```bash
c3c build my_lib
```

プロジェクトを使わずにファイルを直接パッケージ化することもできます。

```bash
c3c source-lib src/my_lib.c3 src/extra.c3 -o my_lib
```

出力ディレクトリーに `<name>.c3l` が作られます。名前は、ターゲット名、ターゲットの `name` に指定した名前、または `-o` で指定した名前です。名前に使えるのは小文字、数字、`_` です。

ライブラリには次を含めます。

- ターゲットのすべての C3 `sources`。一つもなければエラーです。
- `c-sources` と、それらと同じディレクトリーにあるヘッダーファイル（`.h`、`.hh`、`.hpp`、`.hxx`、`.inc`）。`c-include-dirs` 内にあるすべてのヘッダーも含みます。
- プロジェクトディレクトリーに存在する `LICENSE`、`LICENSE.md`、`LICENSE.txt` または `README.md`（プロジェクトから作成する場合のみ）。
- ターゲットの `provides`、`dependencies`、`sources`、`c-sources`、`c-include-dirs`、`cc`、`cflags` を記録した、生成済みの `manifest.json`。プロジェクトから作成する場合は、`version`、`authors`、`langrev` も含みます。

パスはプロジェクトディレクトリーからの相対パスとして保存されるので、すべてのファイルをそのディレクトリーの内側に置く必要があります。

`linked-libraries` と `link-args` はソースライブラリに保存されません。指定するとコンパイラーが警告します。リンクの指定には、ソース内の `@link` 属性を使います。

既定では、ライブラリは単一の圧縮ファイルになります。圧縮しない `<name>.c3l` ディレクトリーを得るには、ターゲットに `"compress": false` を設定するか、コマンドラインで `--no-compress` を指定します。

<a id="source-how-to-automatically-export-libraries"></a>

## ライブラリの自動エクスポート

*この機能は未実装です。実装完了後に説明が追加されます。*

<a id="source-manifest-reference"></a>

## マニフェストのリファレンス

対応するキーの一覧は、端末で `c3c --list-manifest-properties` を実行していつでも確認できます。以下に各プロパティを示します。

> **マニフェストの共通プロパティ**
>
>
> | プロパティ | 型 | 説明 |
> | :--- | :--- | :--- |
> | `provides` | String | ライブラリ名。 |
> | `version` | String | ライブラリの版。 |
> | `authors` | Array | ライブラリの著者。 |
> | `langrev` | String | 使用している C3 言語の版。 |
> | `targets` | Object | 対応プラットフォームの対応表。省略するとすべてのプラットフォームに対応します。 |
> | `dependencies` | Array | 追加で取り込む C3 ライブラリの一覧。 |
> | `sources` | Array | インターフェースファイルなど、ターゲット用のライブラリソースへのパス。 |
> | `c-sources` | Array | コンパイルする C ソース。 |
> | `c-include-dirs` | Array | C ソースのインクルードディレクトリー。 |
> | `cc` | String | C コンパイラー。既定は `cc`。 |
> | `cflags` | Array | C コンパイラーのフラグ。 |
> | `exec` | Array | すべてのプラットフォームで実行するスクリプト。 |
> | `linklib-dir` | String | リンク対象のライブラリを検索するディレクトリー。 |
> | `wincrt` | String | Windows CRT のリンク方式。値は `none`、`static`、`dynamic`。 |
> | `vendor` | Object | ベンダー固有の拡張。`c3c` は無視します。 |

> **ターゲット別のプロパティ**
>
>
> | プロパティ | 型 | 説明 |
> | :--- | :--- | :--- |
> | `sources` | Array | このターゲット向けに追加でコンパイルするライブラリソース。 |
> | `sources-override` | Array | ターゲット用のライブラリソースへのパス。共通の設定を上書きします。 |
> | `c-sources` | Array | このターゲット向けに追加でコンパイルする C ソース。 |
> | `c-sources-override` | Array | このターゲット向けにコンパイルする C ソース。共通の設定を上書きします。 |
> | `c-include-dirs` | Array | ターゲット用 C ソースの追加インクルードディレクトリー。 |
> | `c-include-dirs-override` | Array | ターゲット用 C ソースのインクルードディレクトリー。共通の設定を上書きします。 |
> | `cc` | String | C コンパイラー。既定は `cc`。 |
> | `cflags` | Array | ターゲット用の追加の C コンパイラーフラグ。 |
> | `cflags-override` | Array | ターゲット用の C コンパイラーフラグ。共通の設定を上書きします。 |
> | `dependencies` | Array | このターゲットで追加で取り込む C3 ライブラリの一覧。 |
> | `exec` | Array | このターゲットで追加で実行するスクリプト。 |
> | `linked-libraries` | Array | このターゲットでリンカーがリンクするライブラリ。共通の設定を上書きします。 |
> | `link-args` | Array | このターゲットのリンカーに渡す引数。 |
> | `wincrt` | String | Windows CRT のリンク方式。値は `none`、`static`、`dynamic`。 |
> | `vendor` | Object | ベンダー固有の拡張。`c3c` は無視します。 |
