---
title: C3をソースからビルドする
description: C3コンパイラをソースコードから構築する
order: 3
categoryOrder: 2
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/compile.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>Visual Studio 2022 で既存のコマンドプロンプトに MSVC の環境を設定するバッチファイル名は vcvarsall.bat です。開発者コマンドプロンプトを開く方法でも必要な環境が設定されます。 <a href=\"https://learn.microsoft.com/en-us/cpp/build/building-on-the-command-line?view=msvc-170\">Microsoftの公式手順</a></p>","context":{"anchor":"source-compiling-on-windows","label":"Windowsでコンパイルする"}}]
---

> **ビルド済みのC3バイナリを入手する**
>
> [C3をダウンロード](/docs/c3-lang/v0-8-6/ja/02-getting-started/prebuilt-binaries/)。Mac、Windows、Linuxで利用できます。

CMake の設定で[ビルド済みのLLVMバイナリ](https://github.com/c3lang/llvm-for-c3)を自動取得できるので、C3 をソースから簡単にビルドできます。システムに `git`、`CMake`、および Clang、GCC、MSVC などの C コンパイラをインストールしてください。

> **ビルドの高速化**
>
> `-j` フラグを追加すると並列にコンパイルできます。例として `cmake --build build -j` を実行します。[Ninja](https://ninja-build.org/) がインストール済みなら、設定時に `-G Ninja` を追加して Ninja 用のビルドファイルを生成できます。例として `cmake -B build -S . -G Ninja ...` を実行します。

<a id="source-compiling-on-linux"></a>

## Linuxでコンパイルする

1. ディストリビューションのパッケージマネージャーで必要なビルド依存関係をインストールします。
    - **Ubuntu / Debian**　`sudo apt-get install cmake git clang libcurl4-openssl-dev`
    - **Fedora**　`sudo dnf install cmake clang git libcurl-devel`
    - **Arch Linux**　`sudo pacman -S curl clang cmake git`
    - **Void Linux**　`sudo xbps-install git cmake clang libcurl-devel`
2. コンパイラのリポジトリをクローンします。
    ~~~bash
    git clone https://github.com/c3lang/c3c.git
    cd c3c
    ~~~
3. コンパイラを設定してビルドします。
    ~~~bash
    cmake -B build -S . -DC3_FETCH_LLVM=ON -DCMAKE_BUILD_TYPE=Release
    cmake --build build
    ~~~
4. コンパイルしたコンパイラを実行して確認します。
    ~~~bash
    ./build/c3c compile resources/examples/hash.c3
    ~~~

<a id="source-compiling-on-macos"></a>

## macOSでコンパイルする

まず Xcode Command Line Tools のインストールを確認します。必要であれば次のコマンドでインストールします。

~~~bash
xcode-select --install
~~~

<a id="source-using-homebrew"></a>

### Homebrewを使う

1. CMake をインストールします。
    ~~~bash
    brew install cmake
    ~~~
2. コンパイラのリポジトリをクローンします。
    ~~~bash
    git clone https://github.com/c3lang/c3c.git
    cd c3c
    ~~~
3. コンパイラを設定してビルドします。
    ~~~bash
    cmake -B build -S . -DC3_FETCH_LLVM=ON -DCMAKE_BUILD_TYPE=Release
    cmake --build build
    ~~~

> **Homebrew Formulaでビルドする**
>
> `brew install c3c --HEAD` を実行すれば、最新の開発版（`master` ブランチ）を Homebrew で直接コンパイルできます。後で更新するには `brew reinstall c3c` を使います。コンパイル設定を調整するには `brew edit c3c` で Formula のスクリプトを編集します。

<a id="source-using-macports"></a>

### MacPortsを使う

MacPorts を使っている場合は、CMake に LLVM を自動取得させる方法と、MacPorts の LLVM パッケージを使う方法があります。

LLVM を自動取得してビルドする手順は次のとおりです。

1. CMake をインストールします。`sudo port install cmake`
2. リポジトリをクローンしてビルドします。
    ~~~bash
    git clone https://github.com/c3lang/c3c.git
    cd c3c
    cmake -B build -S . -DC3_FETCH_LLVM=ON -DCMAKE_BUILD_TYPE=Release
    cmake --build build
    ~~~

MacPorts でインストールした LLVM を使う手順は次のとおりです。

1. 必要な port をインストールします。`sudo port install cmake llvm-17 clang-17`
2. `git clone https://github.com/c3lang/c3c.git` でリポジトリをクローンし、作成されたディレクトリに移動します。
3. MacPorts の LLVM ディレクトリを指定して、設定とビルドを行います。
    ~~~bash
    export LLVM_DIR=/opt/local/libexec/llvm-17/lib/cmake/llvm
    cmake -B build -S . -DCMAKE_BUILD_TYPE=Release
    cmake --build build
    ~~~

*詳しくはディスカッション [#1701](https://github.com/c3lang/c3c/discussions/1701) も参照してください。*

<a id="source-compiling-on-windows"></a>

## Windowsでコンパイルする

1. Visual Studio 2022（VS17）と「C++ によるデスクトップ開発」ワークロードをインストールするか、[単体のBuild Tools](https://aka.ms/vs/stable/vs_BuildTools.exe) をインストールします。
2. [Git](https://git-scm.com/install/windows) と [CMake](https://cmake.org/download/) をインストールします。
3. コンパイラのリポジトリをクローンします。
    ~~~bash
    git clone https://github.com/c3lang/c3c.git
    cd c3c
    ~~~
4. Visual Studio の開発者コマンドプロンプトを開くか、`vsvarsall.bat` を実行し、設定とビルドを行います。
    ~~~bash
    cmake --preset windows-vs-2022-release -D C3_FETCH_LLVM=ON
    cmake --build --preset windows-vs-2022-release
    ~~~

実行ファイルは `build\Release\c3c.exe` に生成されます。

デバッグビルドには、代わりに次のプリセットを使って設定とビルドを行います。

~~~bash
cmake --preset windows-vs-2022-debug -D C3_FETCH_LLVM=ON
cmake --build --preset windows-vs-2022-debug
~~~

<a id="source-docker-and-nixos"></a>

## DockerとNixOS

Ubuntu の Docker コンテナ内で C3 をビルドするスクリプトが用意されています。

~~~bash
./build-with-docker.sh
~~~

NixOS を使う場合は、開発シェルに入り、必要なフラグを付けて CMake を設定します。

~~~bash
nix develop
cmake -B build -S . $C3_CMAKE_FLAGS
cmake --build build
~~~
