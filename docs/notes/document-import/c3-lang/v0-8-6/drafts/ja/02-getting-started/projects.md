---
title: プロジェクト
description: C3プロジェクトを作成する
order: 5
categoryOrder: 2
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/projects.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>C3 0.8.6 が生成するプロジェクトには、.gitignore と、ディレクトリを保持するための空の .gitkeep ファイルも含まれます。</p>","context":{"anchor":"source-project-structure","label":"プロジェクトの構成"}}]
---

> **C3コンパイラをまだインストールしていない場合**
>
> [C3をダウンロード](/docs/c3-lang/v0-8-6/ja/02-getting-started/prebuilt-binaries/)。Mac、Windows、Linuxで利用できます。

<a id="source-projects-in-c3"></a>

## C3のプロジェクト

プロジェクトの利用は任意です。ファイルやモジュールが多い場合に、コードのコンパイルを管理しやすくなります。リンクするライブラリや、特定のターゲットに向けたビルド方法も指定できます。

<a id="source-creating-a-new-project"></a>

### 💡 新しいプロジェクトを作成する

`c3c init` コマンドは、プロジェクトの構成を含む新しいディレクトリを作成します。プロジェクト名の指定が必要です。ここでは `myc3project` を使います。

```bash
c3c init myc3project
```

作成先のパスや使用するテンプレートも指定できます。詳しくは [init コマンドのリファレンス](/docs/c3-lang/v0-8-6/ja/08-build-your-project/build-commands/#source-init-a-new-project)を参照してください。

<a id="source-project-structure"></a>

### 📁 プロジェクトの構成

作成されたディレクトリを開くと、いくつものディレクトリがあって複雑に見えるかもしれません。中を見ると、その多くは空です。

```text
.
├─ build/
├─ docs/
├─ lib/
├─ resources/
├─ scripts/
├─ src/
│  └─ main.c3
├─ test/
├─ LICENSE
├─ project.json
└─ README.md
```

<a id="source-directory-overview"></a>

#### ディレクトリとファイルの概要

| パス | 用途 |
| --- | --- |
| `./build` | 一時ファイルとビルド成果物を置きます。 |
| `./docs` | コードのドキュメントを置きます。 |
| `./lib` | 拡張子が `.c3l` のC3ライブラリを置きます。 |
| `./resources` | 画像や効果音など、コード以外のリソースを置きます。 |
| `./scripts` | コンパイル時にコードを生成する `.c3` スクリプトなどを置きます。 |
| `./src` | ソースコードを置きます。既定では Hello World を出力する `main.c3` が入っています。 |
| `project.json` | Node.js の `package.json` と同様に、プロジェクトの情報を記録します。 |
| `LICENSE` | プロジェクトのライセンスです。 |
| `README.md` | コードの概要や使い方を説明します。 |

<a id="source-building-the-project"></a>

### 🔧 プロジェクトをビルドする

上の手順でプロジェクトを初期化できたら、コンパイルします。

<a id="source-build-run"></a>

#### 🏃 ビルドして実行する

C3 には、プロジェクトをビルドして実行するコマンドがあります。

```bash {4}
c3c run
> Program linked to executable 'build/myc3project'.
> Launching ./build/myc3project...
> Hello, World
```

ビルドして実行するターゲットも指定できます。

```bash
c3c run myc3project
```

<a id="source-build"></a>

#### 🔧 ビルドする

ビルドだけを行うには、`build` コマンドを使います。

```bash
c3c build
```

このコマンドは、`project.json` に定義されたプロジェクトのターゲットをビルドします。

> **注記**
>
> 特定のターゲットをビルドするには、その名前を指定します。
> 既定のターゲットには、`myc3project` のようにプロジェクトと同じ名前が付けられます。
>
> ```bash
> c3c build myc3project
> ```

`build` に実行ファイルが生成されるので、実行します。

```bash
./build/myc3project
```

`Hello, World!` が出力され、コマンドラインのプロンプトに戻ります。Windows では `myc3project.exe` が生成されます。同様に実行してください。

詳しくは [C3 プロジェクトのビルドコマンド](/docs/c3-lang/v0-8-6/ja/08-build-your-project/build-commands/)と [C3 プロジェクトの設定](/docs/c3-lang/v0-8-6/ja/08-build-your-project/project-config/)を参照してください。
