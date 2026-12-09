---
title: ビルドコマンド
description: C3 のプロジェクトや個別ファイルをビルド、実行、テストするコマンド
order: 37
categoryOrder: 8
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/build-your-project/build-commands.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>C3 0.8.6 では、ライブラリを名前で追加するには --lib &lt;name&gt;、検索ディレクトリの追加には --libdir &lt;dir&gt;、出力先の指定には --output-dir &lt;dir&gt; を使います。本文の --output はコンパイラでエラーになりました。</p>","context":{"anchor":"source-common-additional-parameters","label":"よく使う追加オプション"}},{"kind":"editorial","html":"<p>C3 0.8.6 では init の第2位置引数はエラーになります。作成先の親ディレクトリに移動してから c3c init を実行するか、c3c --path &lt;absolute-dir&gt; init &lt;project_name&gt; のように絶対パスを指定します。</p>","context":{"anchor":"source-init-a-new-project","label":"プロジェクトを初期化する"}},{"kind":"editorial","html":"<p>C3 0.8.6 が生成した既定の実行ファイル用テンプレートには、プロジェクトと同じ名前のターゲットが1つありました。生成したプロジェクトには debug と release はありません。</p>","context":{"anchor":"source-build","label":"ビルドする"}},{"kind":"editorial","html":"<p>macOS Arm64 の C3 0.8.6 で c3c dist を実行すると、build/ に実行ファイルとデバッグシンボルが生成されました。この確認では、別の配布パッケージの生成や実行ファイルの起動は行われませんでした。</p>","context":{"anchor":"source-dist","label":"配布用にパッケージ化する"}},{"kind":"editorial","html":"<p>C3 0.8.6 では c3c docs はエラーになります。サンプルプロジェクトで c3c docgen src/main.c3 を実行すると docs.html が生成されました。</p>","context":{"anchor":"source-docs","label":"文書を生成する"}}]
---

プロジェクトをビルドするには、プロジェクト内のディレクトリで C3 コンパイラの `build` または `run` コマンドを実行します。コンパイラは `project.json` が見つかるまで親ディレクトリをたどります。

[プロジェクトのビルド設定をカスタマイズ](/docs/c3-lang/v0-8-6/ja/08-build-your-project/project-config/)することもできます。

<a id="source-compile-individual-files"></a>

## 個別ファイルをコンパイルする

単独のファイルをコンパイルすると、既定では実行可能バイナリが生成されます。静的ライブラリや動的ライブラリを作るには、別途指定が必要です。

生成される実行可能バイナリには、`main` 関数を含む C3 ファイルと同じ名前が付きます。

~~~bash
c3c compile <file1> <file2> <file3>
~~~

ライブラリをコンパイルするには、`c3c static-lib` または `c3c dynamic-lib` を使います。ライブラリとして設定したプロジェクトを作成して、`c3c build` や `c3c run` などでビルドする方法もあります。

C3 ファイルを[ソースライブラリ](/docs/c3-lang/v0-8-6/ja/10-misc-advanced/library-packaging/#source-source-libraries)にまとめるには、`c3c source-lib` を使います。

~~~bash
c3c source-lib <file1> <file2> -o <library_name>
~~~

<a id="source-run"></a>

## 実行する

C3 を使い始めたときは、`compile-run` でコードを試せます。規模の大きなプロジェクトには、組み込みのビルドシステムが推奨されます。

`compile-run` コマンドは `compile` や `build` などと同じようにコンパイルし、生成された実行可能ファイルをそのまま実行します。

~~~bash
c3c compile-run <file1> <file2> <file3>
~~~

<a id="source-common-additional-parameters"></a>

## よく使う追加オプション

次のオプションを追加できます。

- `--lib <path>` ライブラリの検索先を追加します。
- `--output <path>` 出力ディレクトリを上書きします。
- `--path <path>` `<path>` を作業ディレクトリとして実行します。

<a id="source-init-a-new-project"></a>

## プロジェクトを初期化する

~~~bash
c3c init <project_name> [optional path]
~~~

現在のディレクトリに新しいプロジェクトの構造を作成します。

`--template` オプションでテンプレートを選択できます。次のテンプレートが組み込まれています。

- `exe` は既定のテンプレートで、実行可能ファイルを生成します。
- `static-lib` は静的ライブラリを生成するテンプレートです。
- `dynamic-lib` は動的ライブラリを生成するテンプレートです。

独自テンプレートのパスを指定することもできます。

次のオプションを追加できます。

- `--template <path>` 使用する別のテンプレートを指定します。

たとえば `c3c init hello_world` を実行すると、次の構造が作成されます。

~~~text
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
~~~

プロジェクトの設定方法は、[プロジェクト設定の文書](/docs/c3-lang/v0-8-6/ja/08-build-your-project/project-config/)を参照してください。

<a id="source-test"></a>

## テストする

~~~bash
c3c test
~~~

`project.json` の `"sources"` に指定したディレクトリ内のテストを実行します。たとえば、次のように指定します。

~~~json5
...
"sources": [ "src/**" ],
...
~~~

テストは `@test` 属性を付けて定義します。

~~~text
fn void test_fn() @test
{
    assert(true == true, "true is definitely true");
}
~~~

<a id="source-build"></a>

## ビルドする

~~~bash
c3c build [target]
~~~

現在のパスにあるプロジェクトをビルドします。プロジェクト内のどのディレクトリからでも実行できます。

組み込みテンプレートには `debug` と `release` の2つのターゲットがあり、`debug` が既定です。

<a id="source-clean"></a>

## ビルド成果物を削除する

~~~bash
c3c clean
~~~

C3 プロジェクトの過去のビルドで生成された成果物の一部を削除します。通常はこの操作は不要です。

<a id="source-build-and-run"></a>

## ビルドして実行する

~~~bash
c3c run [target]
~~~

必要に応じてターゲットをビルドし、実行可能ファイルを実行します。

<a id="source-clean-and-run"></a>

## 成果物を削除してからビルド・実行する

~~~bash
c3c clean-run [target]
~~~

ビルド成果物を削除した後、ターゲットをビルドして実行します。

<a id="source-dist"></a>

## 配布用にパッケージ化する

~~~bash
c3c dist [target]
~~~

ビルド成果物を削除し、ターゲットをビルドして、利用者に配布するためのパッケージを作成します。

`c3c dist` は動作確認をしやすいように、ターゲットが実行可能ファイルの場合はパッケージ化の後にそれを実行します。

少なくとも、開発環境を入れていない別のマシンに配布パッケージを移し、アプリケーションが正常に動くことを確認してください。開発機にだけ存在する依存関係があると、利用者の環境でアプリケーションが動かない可能性が高くなります。開発機には多くのライブラリがあらかじめ入っていることが多く、利用者の環境には必要なライブラリがないことがあります。実際に試さなければ、動作するかどうかを確実に判断するのは困難です。

> **注意**
>
> *`c3c dist` はまだ十分に実装されていません。*

<a id="source-docs"></a>

## 文書を生成する

~~~bash
c3c docs [target]
~~~

*まだ実装されていません。*

C3 コード内のドキュメンテーションコメントや契約に基づいて文書を再生成します。プロジェクトの開発者は、利用できる機能やその動作、使い方をすばやく把握し、必要な情報を探しやすくなります。

これは「文書生成」または「docgen」と呼ばれる仕組みです。C や C++ では、サードパーティ製の [Doxygen](https://www.doxygen.nl/) がよく知られています。多くの言語は独自の文書生成機能を備えています。

短命なプロジェクトで文書が必要ない場合や、より速く変更を繰り返したい場合は、文書を保守する代わりに `@test` による単体テストと `$assert` や `assert` によるアサーションを充実させると、コード自体からその仕様を読み取りやすくなります。ただし、コードだけでは十分に伝えられないこともあります。それぞれに得失があるため、組み合わせて使うこともできます。

<a id="source-benchmark"></a>

## ベンチマークを実行する

~~~bash
c3c benchmark [target]
~~~

ターゲットのベンチマークを実行します。`@benchmark` が付いたすべての関数を実行し、所要時間や CPU サイクル数を含む性能を計測します。この結果から最適化できる箇所を見つけ、不要な計算を減らせます。
