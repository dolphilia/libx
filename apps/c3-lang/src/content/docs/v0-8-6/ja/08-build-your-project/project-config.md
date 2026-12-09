---
title: プロジェクト設定
description: project.json でプロジェクトのビルドを設定する方法
order: 38
categoryOrder: 8
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/build-your-project/project-config.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>冒頭のサンプルを JSON5 設定として C3 0.8.6 の c3c project view で読み込めました。コメントアウトしてある c-include-dirs を有効にする場合は、キーの末尾に閉じ引用符を加えてください。</p>","context":{"anchor":"source-customizing-a-project","label":"プロジェクトをカスタマイズする"}}]
---

<a id="source-customizing-a-project"></a>

# プロジェクトをカスタマイズする

`project.json` の設定項目を説明します。
<br/>
設定項目の一覧は `c3c --list-project-properties` で確認できます。

~~~json5
{
  // Language version of C3.
  "langrev": "1",
  // Warnings used for all targets.
  "warnings": [ "no-unused" ],
  // Directories where C3 library files may be found.
  "dependency-search-paths": [ "lib" ],
  // Libraries to use for all targets.
  "dependencies": [ ],
  // Authors, optionally with email.
  "authors": [ "John Doe <john.doe@example.com>" ],
  // Version using semantic versioning.
  "version": "0.1.0",
  // Sources compiled for all targets.
  "sources": [ "src/**" ],
  // C sources if the project also compiles C sources
  // relative to the project file.
  // "c-sources": [ "csource/**" ],
  // Include directories for C sources relative to the project file.
  // "c-include-dirs: [ "csource/include" ],
  // Output location, relative to project file.
  "output": "../build",
  "targets": {
    "my_app": {
      // Executable or library.
      "type": "executable",
	  // Architecture and OS target.
	  // You can use 'c3c --list-targets' to list all valid targets,
	  // "target": "linux-x64",
	  // Current Target options:
	  //    android-aarch64 
	  //    elf-aarch64 elf-riscv32 elf-riscv64 elf-x86 elf-x64 elf-xtensa
	  //    mcu-x86 mingw-x64 netbsd-x86 netbsd-x64 openbsd-x86 openbsd-x64
	  //    freebsd-x86 freebsd-x64 ios-aarch64 
	  //    linux-aarch64 linux-riscv32 linux-riscv64 linux-x86 linux-x64 
	  //    macos-aarch64 macos-x64 
	  //    wasm32 wasm64 
	  //    windows-aarch64 windows-x64 
	  // Additional libraries, sources
      // and overrides of global settings here.
    },
  },
  // Global settings.
  // C compiler if the project also compiles C sources
  // defaults to 'cc'.
  "cc": "cc",
  // C compiler flags
  "cflags": "",
  // Set the include directories for C sources.
  "c-include-dirs": "",
  // CPU name, used for optimizations in the LLVM backend.
  "cpu": "generic",
  // Debug information, may be "none", "full" and "line-tables".
  "debug-info": "full",
  // FP math behaviour: "strict", "relaxed", "fast".
  "fp-math": "strict",
  // Link libc other default libraries.
  "link-libc": true,
  // Memory environment: "normal", "small", "tiny", "none".
  "memory-env": "normal",
  // Optimization: "O0", "O1", "O2", "O3", "O4", "O5", "Os", "Oz".
  "opt": "O0",
  // Code optimization level: "none", "less", "more", "max".
  "optlevel": "none",
  // Code size optimization: "none", "small", "tiny".
  "optsize": "none",
  // Relocation model: "none", "pic", "PIC", "pie", "PIE".
  "reloc": "none",
  // Trap on signed and unsigned integer wrapping for testing.
  "trap-on-wrap": false,
  // Turn safety (contracts, runtime bounds checking, null pointer checks etc).
  "safe": true,
  // Compile all modules together, enables more inlining.
  "single-module": true,
  // Use / don't use soft float, value is otherwise target default.
  "soft-float": false,
  // Strip unused code and globals from the output.
  "strip-unused": true,
  // Set the stack argument probing mode: "none", "call", "inline".
  "stack-probe": "call",
  // Set the stack size threshold for argument probing in bytes.
  "stack-probe-size": 4096,
  // Set the stack protection level: "none", "basic", "strong", "all".
  "stack-protector": "basic",
  // The size of the symtab, which limits the amount
  // of symbols that can be used. Should usually not be changed.
  "symtab": 1048576,
  // Use the system linker.
  "linker": "cc",
  // Include the standard library.
  "use-stdlib": true,
  // Set general level of x64 cpu: "baseline", "ssse3", "sse4", "avx1", "avx2-v1", "avx2-v2", "avx512", "native".
  "x86cpu": "native",
  // Set max type of vector use: "none", "mmx", "sse", "avx", "avx512", "native".
  "x86vec": "sse",
  // Enable sanitizer: none, address, memory, thread.
  "sanitize": "none",
  // Features enabled for all targets.
  "features": [ "", ""],
}
~~~

既定のターゲットは実行可能ファイルです。`type` を `"static-lib"` または `"dynamic-lib"` に変更すると、それぞれ静的ライブラリ、動的ライブラリのターゲットになります。

<a id="source-compilation-options"></a>

## コンパイルオプション

プロジェクトファイルの最上位には共通設定を記述します。ターゲットごとに同じキーへ値を割り当てれば、共通設定を上書きできます。たとえば、最上位の `target` が `macos-x64` で、ターゲット側が `windows-x64` の場合、`windows-x64` 向けにコンパイルします。

コンパイラのコマンドライン引数を使えば、ターゲット側の設定も上書きできます。

<a id="source-targets"></a>

#### `targets`

ビルド可能なターゲットの一覧です。

<a id="source-dependencies"></a>

#### `dependencies`

ターゲットのコンパイルに使用する C3 ライブラリ（`.c3l`）の一覧です。

<a id="source-sources"></a>

#### `sources`

コンパイルするソースファイルの一覧です。

C3 ファイルのほか、オブジェクトファイル（`.o`、`.obj`）、LLVM IR（`.ll`）、LLVM ビットコード（`.bc`）も指定できます。`src/**` などのワイルドカードに一致するのは C3 ファイルだけなので、その他のファイルはファイル名で指定します。LLVM ファイルはコンパイラの LLVM バックエンドが先にオブジェクトファイルにコンパイルします。これらのオブジェクトファイルは、コンパイル済みの C3 コードと一緒にリンクされます。

<a id="source-test-sources"></a>

#### `test-sources`

テストの実行時に追加でコンパイルするソースファイルの一覧です。

<a id="source-cc"></a>

#### `cc`

C ソースのコンパイルに使う C コンパイラです。C ソースを C3 ファイルと一緒にコンパイルする場合に使用します。

<a id="source-c-sources"></a>

#### `c-sources`

既定の C コンパイラでコンパイルする C ソースの一覧です。

<a id="source-linker-search-paths"></a>

#### `linker-search-paths`

通常の C ライブラリをリンクするときにリンカーが検索するパスを追加します。

<a id="source-linked-libraries"></a>

#### `linked-libraries`

リンクする C ライブラリの一覧です。名前は、システムリンカーにライブラリを渡す際の命名規則に従います。たとえば Linux では `libfoo.a` のようなファイル名でもリンカーには `foo` を渡します。`"linked-libraries": ["curl"]` を指定すると、Linux では `linker-search-paths` に指定したパスから `libcurl.a` や `libcurl.so` を探します。

<a id="source-version"></a>

#### `version`

*まだ対応していません。*

ライブラリのバージョンです。コンパイル時定数としても提供される予定です。

<a id="source-authors"></a>

#### `authors`

プロジェクトを作成した人や作業に参加した人として記載される著者の一覧です。

`env::AUTHORS` で著者名の一覧、`env::AUTHOR_EMAILS` で指定がある著者のメールアドレスの一覧を取得できます。

書式は「名 姓 <任意のメールアドレス>」です。たとえば `John Doe <john.doe@example.com>` のように記述します。

<a id="source-langrev"></a>

#### `langrev`

*まだ対応していません。*

使用する言語の改訂番号です。

<a id="source-features"></a>

#### `features`

大文字で記述する定数の一覧です。`$feat(NAME_OF_FEATURE)` を使って、ソースコード内で機能が有効かどうかを判定できます。

<a id="source-warnings"></a>

#### `warnings`

*まだ完全には対応していません。*

コンパイル時に有効にする警告の一覧です。

<a id="source-opt"></a>

#### `opt`

最適化の設定です。指定できる値は `O0`、`O1`、`O2`、`O3`、`O4`、`O5`、`Os`、`Oz` です。

<a id="source-stack-probe"></a>

#### `stack-probe`

スタック引数のプローブ方式を `"none"`、`"call"`、`"inline"` のいずれかに設定します。

<a id="source-stack-probe-size"></a>

#### `stack-probe-size`

スタック引数のプローブを行うスタックサイズのしきい値をバイト単位で設定します。既定値は `4096` です。

<a id="source-stack-protector"></a>

#### `stack-protector`

スタック保護のレベルを `"none"`、`"basic"`、`"strong"`、`"all"` のいずれかに設定します。

<a id="source-target-options"></a>

## ターゲットオプション

<a id="source-type"></a>

#### `type`

必須の設定です。次のいずれかを指定します。

1. `"executable"` は通常の実行可能なアプリケーションです。
2. `"dynamic-lib"` は動的ライブラリです。
3. `"static-lib"` は静的ライブラリです。
4. `"benchmark"` はベンチマークだけを実行するターゲットです。
5. `"test"` はテストだけを実行するターゲットです。
6. `"object-files"` はオブジェクトファイルにコンパイルし、リンクは行いません。
7. `"prepare"` はコンパイルせず、`"exec"` で別のスクリプトを呼び出すなどの処理を行えるターゲットです。
8. `"source-lib"` は C3 ソース、C ソース、ヘッダーを `.c3l` 形式の[ソースライブラリ](/docs/c3-lang/v0-8-6/ja/10-misc-advanced/library-packaging/#source-source-libraries)にまとめます。

<a id="source-compress"></a>

#### `compress`

`"source-lib"` ターゲット用の設定です。既定値の `true` では、ライブラリを圧縮した単一の `.c3l` ファイルとして書き出します。それ以外の場合は、圧縮せずに `.c3l` ディレクトリとして書き出します。

<a id="source-depends-on"></a>

#### `depends-on`

ターゲット専用です。このターゲットより先にビルドする、同じプロジェクト内の他のターゲットを記載順に指定します。

~~~json
{
  "targets": {
    "generate": {
      "type": "prepare",
      "exec": [ "./generate_sources.sh" ]
    },
    "my_lib": {
      "type": "static-lib",
      "depends-on": [ "generate" ]
    },
    "my_app": {
      "type": "executable",
      "depends-on": [ "my_lib" ]
    }
  }
}
~~~

上の例で `my_app` をビルドすると、`generate`、`my_lib`、`my_app` の順にビルドします。依存先にも依存先があれば、それを先にビルドします。同じターゲットが複数回指定されても、ビルドは1回だけです。存在しないターゲットに依存したり、依存関係が循環したりするとエラーになります。

依存先ごとに別の `c3c` が起動し、最初のビルドに指定したコマンドラインオプションを引き継ぎます。最初に選んだターゲットにのみ意味を持つオプションは引き継ぎません。

選択したターゲットだけをビルドするには `--no-deps` を使用します。`clean` コマンドは依存先の成果物を削除しません。

<a id="source-running-scripts"></a>

## スクリプトを実行する

<a id="source-exec"></a>

#### `exec`

ターゲットのコンパイル前に実行するコマンドの一覧です。`"prepare"` ターゲットでは、スクリプトの実行だけが行われます。

スクリプトの実行には**完全な信頼レベル**が必要です。コマンドラインの `--trust=full` で有効にします。

~~~json
{
  "exec": [ "./generate_version.sh", "gen_bindings.c3 --verbose" ],
  "targets": {
    "my_target": {
      "type": "executable",
      "exec": [ "./target_specific.sh" ]
    }
  }
}
~~~

項目には2種類あります。

- 最初の単語が `.c3` で終わる場合、その C3 ファイルをその場でコンパイルして実行します。項目の残りをコマンドライン引数として渡します。`"foo.c3;bar.c3 arg"` のように複数のファイルを `;` で区切ることで、一緒にコンパイルできます。
- それ以外の場合は、項目をシェルコマンドとして実行します。

項目は記載順に実行します。ターゲット内の `exec` の項目は、最上位の `exec` の項目より**先に**実行します。スクリプトの出力は `-q` または `--quiet` が指定されていない限り表示します。スクリプトが失敗するとビルドは停止します。

`c3c` は `exec` の項目に含まれる環境変数を展開しません（[環境変数を使う](#source-using-environment-variables)を参照）。項目に含まれる `$VAR` は、`env` で設定した変数を参照できるシェルが展開します。

<a id="source-exec-override"></a>

#### `exec-override`

ターゲット専用です。最上位の `exec` への追加に代えて、そのターゲットで使うスクリプト一覧全体を指定します。

<a id="source-script-dir"></a>

#### `script-dir`

`.c3` スクリプトを探すディレクトリです。プロジェクトファイルからの相対パスで、既定値は `"scripts"` です。

<a id="source-exec-dir"></a>

#### `exec-dir`

`exec` の項目を実行するディレクトリです。プロジェクトファイルからの相対パスで指定します。既定では `script-dir` と同じです。

これらはコンパイル時ディレクティブ `$exec` も使用するディレクトリです（[モジュール](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/modules/)を参照）。コマンドラインオプションの `--script-dir` と `--exec-dir` でも設定できます。

<a id="source-using-environment-variables"></a>

## 環境変数を使う

`project.json` の文字列では、`${NAME}` で環境変数を使用できます。プロジェクトを読み込むときに変数をその値に置き換えます。

~~~json
{
  "targets": {
    "my_target": {
      "type": "executable",
      "cc": "${CC}",
      "sources": [ "${HOME}/my_sources/**" ],
      "linker-search-paths": [ "${SDK_PATH}/lib" ]
    }
  }
}
~~~

展開はリスト内を含むすべての文字列に適用します。次は例外です。

- `exec` と `exec-override` の項目は `c3c` では展開せず、実行するシェル側で展開します。
- `type`、`targets`、`vendor`、`$schema` は展開しません。

展開する形式は `${NAME}` だけです。`$NAME`、`$1`、単独の `$` はそのまま残ります。名前には英字、数字、`_` を使えますが、先頭に数字は使えません。

文字どおりの `${` を書くには `$${` を使います。たとえば `"$${HOME}"` はそのままの文字列 `"${HOME}"` になります。

変数が未定義の場合はエラーです。ターゲット内の未定義変数は、そのターゲットが選択された場合か、`depends-on` を通じて依存先としてビルドされる場合に限り報告されます。そのため、一部のプラットフォームだけで利用できる変数を必要とするターゲットがあっても、他のターゲットはビルドできます。最上位の設定（`targets` の外）にあるエラーは常に報告されます。

<a id="source-env"></a>

### `env`

`exec` が実行するスクリプト用の環境変数を、`"NAME=value"` 形式の文字列のリストで設定できます。

~~~json
{
  "env": [ "MODE=release" ],
  "targets": {
    "my_target": {
      "type": "prepare",
      "env": [ "OUTPUT=${HOME}/out", "EXTRA=1" ],
      "exec": [ "./build.sh" ]
    }
  }
}
~~~

`env` の項目も他の文字列と同様に、`c3c` が起動時に受け取った環境を使って展開します。設定した環境変数は、ターゲットの `exec` スクリプトが実行されている間だけ有効です。実行後は元の値に戻り、ソースコード内の `$exec` には設定されません。

最上位の `env` はすべてのターゲットで使います。ターゲット側の `env` は最上位の `env` に追加します。同名の項目が複数ある場合は最後の項目が使われるため、ターゲット側の設定が優先されます。`env-override` を指定すると、そのターゲットでの最上位の `env` をすべて置き換えられます。

> **JSON5 のサポート**
>
> コメントが必要な場合は `project.json5` も使用できます。
