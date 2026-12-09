---
title: Hello World
description: C3で初めてのプログラムを作成する
order: 2
categoryOrder: 2
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/hello-world.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>macOS Arm64 の C3 0.8.6 では、コンパイルした例を実行しても compile-run を使っても、感嘆符付きの Hello, World! を出力しました。コンパイラのログには ./hello_world とプログラムの終了コードも表示されます。本文には原文の出力例を掲載しています。</p>","context":{"anchor":"source-compiling-and-running","label":"コンパイルと実行をまとめる"}}]
---

> **C3コンパイラをまだインストールしていない場合**
>
> [C3をダウンロード](/docs/c3-lang/v0-8-6/ja/02-getting-started/prebuilt-binaries/)。Mac、Windows、Linuxで利用できます。

<a id="source-hello-world"></a>

## 👋 Hello World

最初のプログラムの定番として、C3で Hello World を書いてみましょう。

```text
import std::io;

fn void main()
{
    io::printn("Hello, World!");
}
```

[`import`](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/modules/#source-importing-modules) 文はほかのモジュールを取り込みます。ここでは `std::io` にある `printn` を使います。

次に、[関数](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/functions/)を定義します。関数の定義は `fn` キーワードで始め、その後に戻り値の型を書きます。この関数は値を返さないので `void` を指定します。続けて関数名 `main`、その後に空の仮引数リストを書きます。

```text
fn void main() {}
```

> **注記**
>
> `main` という名前の関数は、プログラムの実行が始まるエントリーポイントです。
>
> Unix 系の OS ではいくつかの宣言方法があります。たとえば `fn void main(String[] args)` と宣言できます。この場合、仮引数 `args` はコマンドライン引数の文字列の[スライス](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/#source-slice)で、先頭の要素はプログラム自身の名前です。

<a id="source-function-scope"></a>

### 🔭 関数のスコープ

`{` と `}` はそれぞれ関数の始まりと終わりを示します。この範囲を関数のスコープと呼びます。関数のスコープの中では、`std::io` にある `printn` を一度だけ呼び出しています。関数名の前にパスの最後の部分である `io` を付け、所属するモジュールを示します。

<a id="source-imports-can-use-a-shorthand"></a>

### 📏 インポートした名前の短縮

元の長いパス `std::io::printn` も使えますが、`io::printn` のように一番下の階層のモジュール名まで短縮できます。これは C3 で「パス短縮」と呼ばれる慣例です。長いインポートパスを繰り返し書かずに済み、コードを読みやすく保てます。

```diff
- std::io::printn("Hello, World!");
+ io::printn("Hello, World!");
```

`io::printn` 関数は引数を1つ受け取り、その内容と改行を出力します。その後、関数が終わり、プログラムが終了します。

<a id="source-compiling-the-program"></a>

## 🔧 プログラムのコンパイル

上のプログラムを `hello_world.c3` というファイルに保存します。

次のコマンドでコンパイルできます。

```bash
c3c compile hello_world.c3
```

次に実行します。

```bash
./hello_world
```

`Hello, World!` が出力され、コマンドラインのプロンプトに戻ります。Windows では `hello_world.exe` が生成されます。同様に実行してください。

<a id="source-compiling-and-running"></a>

### 🏃 コンパイルと実行をまとめる

コンパイルの直後に、コンパイラにプログラムを起動させると便利です。`compile-run` を使います。

```bash {4}
$ c3c compile-run hello_world.c3
> Program linked to executable 'hello_world'.
> Launching hello_world...
> Hello, World
```

コンパイル時のオプションについては、[c3c のビルドオプション](/docs/c3-lang/v0-8-6/ja/08-build-your-project/build-commands/)を参照してください。

<a id="source-successfully-working"></a>

### 🎉 うまく動きましたか

おめでとうございます。これで C3 を使い始められます。

<a id="source-need-help"></a>

### ❓ 困ったときは

[C3 の Discord](https://discord.gg/qN76R87) で質問できます。
