---
title: ビルド済みC3コンパイラのインストール
description: Windows、macOS、LinuxにC3コンパイラをインストールする
order: 4
categoryOrder: 2
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/prebuilt-binaries.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>0.8.6 の c3-macos.zip には、アドホック署名付きの Arm64 実行ファイルが入っています。Apple Developer Team 識別子は付いていません。</p>","context":{"anchor":"source-installing-on-mac-arm64","label":"Arm64 Macにインストールする"}}]
---

<a id="source-prebuilt-binaries"></a>

# ビルド済みバイナリ

- [Windowsにインストールする](#source-installing-on-windows)
- [Arm64 Macにインストールする](#source-installing-on-mac-arm64)
- [Linuxにインストールする](#source-installing-on-linux)

> **ナイトリービルド**
>
> ナイトリー（プレリリース）ビルドは、[latest-prerelease-tag](https://github.com/c3lang/c3c/releases/tag/latest-prerelease-tag) のリリースページから入手できます。

<a id="source-installing-on-windows"></a>

## Windowsにインストールする

1. [インストーラー](https://github.com/c3lang/c3c/releases/download/v0.8.6/c3-windows-setup.exe)または[デバッグビルドのインストーラー](https://github.com/c3lang/c3c/releases/download/v0.8.6/c3-windows-setup-debug.exe)をダウンロードして実行します。コンパイラがインストールされ、`PATH` に自動で追加されます。
2. コンピューター上のどのディレクトリからでも `c3c` を実行できます。

~~~bash
c3c compile ./hello.c3
~~~

<a id="source-manual-installation-zip"></a>

### ZIPから手動でインストールする

インストーラーを使わない場合は、次の手順に従ってください。

1. [C3コンパイラ](https://github.com/c3lang/c3c/releases/download/v0.8.6/c3-windows.zip)または[デバッグビルド](https://github.com/c3lang/c3c/releases/download/v0.8.6/c3-windows-debug.zip)をダウンロードします。
2. 任意のフォルダーに展開します。
3. そのフォルダーを環境変数 `PATH` に手動で追加します。

<a id="source-installing-on-mac-arm64"></a>

## Arm64 Macにインストールする

1. Xcode と Command Line Tools がインストールされていることを確認します。
2. [C3コンパイラ](https://github.com/c3lang/c3c/releases/download/v0.8.6/c3-macos.zip)または[デバッグビルド](https://github.com/c3lang/c3c/releases/download/v0.8.6/c3-macos-debug.zip)をダウンロードします。
3. 実行ファイルと標準ライブラリを展開します。
4. `./c3c` を実行します。

> **バイナリには署名がありません**
>
> `xattr -d com.apple.quarantine c3c` で実行を許可するか、セキュリティ設定で許可してから再実行してください。

<a id="source-installing-on-linux"></a>

## Linuxにインストールする

1. [静的リンク版のC3コンパイラ](https://github.com/c3lang/c3c/releases/download/v0.8.6/c3-linux-static.tar.gz)または[デバッグビルド](https://github.com/c3lang/c3c/releases/download/v0.8.6/c3-linux-debug.tar.gz)をダウンロードします。
2. 実行ファイルと標準ライブラリを展開します。
3. `./c3c` を実行します。

静的リンク版は単体で動作し、主要な Linux ディストリビューションで追加の依存関係を必要としません。

<a id="source-on-arch-linux"></a>

### Arch Linuxの場合

[Arch Linuxの公式extraリポジトリ](https://archlinux.org/packages/extra/x86_64/c3c/)から `c3c` を入手できます。

~~~bash
pacman -S c3c
~~~

ナイトリービルドを使う場合は、AUR パッケージの [c3c-git](https://aur.archlinux.org/packages/c3c-git)を利用します。

~~~bash
yay -S c3c-git
~~~

<a id="source-troubleshooting"></a>

## トラブルシューティング

**注記**　`No module named 'std::io' could be found` のようなエラーが出る場合は、環境変数 `C3C_LIB` に標準ライブラリの場所を設定する必要があります。

**Bash/Zsh**

~~~bash
export C3C_LIB=/path/to/c3c/lib
~~~

**Fish**

~~~fish
set -gx C3C_LIB /path/to/c3c/lib
~~~

**Windows（PowerShell）**

~~~powershell
$env:C3C_LIB = "C:\path\to\c3c\lib"
~~~

<a id="source-cc-not-found"></a>

### 「cc: not found」

Linux と macOS では、C3 は利用可能な C コンパイラを使って適切なライブラリをリンクします。C3 にはリンカーが内蔵されていますが、C コンパイラがない環境では、必要な環境が一式揃っていないことがあります。

Linux では、通常はディストリビューションのドキュメントに従って GCC または Clang をインストールしてください。次の表に、公式にテストしたディストリビューションと、C3 プログラムのコンパイルとリンクに必要な最小限のパッケージを示します。

| ディストリビューション | 必要なパッケージ | コマンド |
| --- | --- | --- |
| **Ubuntu / Debian** | `gcc`、`libc6-dev` | `sudo apt-get install gcc libc6-dev` |
| **Fedora / Rocky** | `gcc` | `sudo dnf install gcc` |
| **Arch Linux** | `gcc` | `sudo pacman -S gcc` |
| **openSUSE** | `gcc`、`glibc-devel` | `sudo zypper install gcc glibc-devel` |
| **Alpine Linux** | `gcc`、`musl-dev` | `sudo apk add gcc musl-dev` |
| **Void Linux** | `gcc` | `sudo xbps-install -S gcc` |

macOS では Xcode をインストールするか、単体の [Command Line Tools](https://developer.apple.com/documentation/xcode/installing-the-command-line-tools/) をダウンロードしてください。
