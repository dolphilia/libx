# C3 Lang 公式文書の取り込みと継続更新計画

C3 の公式英語文書と日本語訳を Libx で読めるようにする。初回は C3 0.8.6 を参照版とし、導入からインストール、最初のプログラム、プロジェクトの作成・ビルド・設定までの6ページを対象とする。以後は言語基礎、エラー処理とメモリ管理、C連携などをまとまりごとに追加する。

2026年12月9日時点では採用前の候補で、C3 の候補・案件は台帳に未登録。着手時に [公式文書の継続追加・更新計画](CONTINUOUS_DOCUMENT_PROJECT_EXPANSION_PLAN.md) と [現行の運用設定](../notes/project-expansion/POLICY.json) に従って採用可否と作業枠を確認する。

## 原典と参照するコンパイラ

| 対象 | 固定する参照 |
| --- | --- |
| 公式文書 | `c3lang/c3-web` の `824a5a66ffb71b1026c259bc60c8702d625b98d2`。2026年12月8日のコミット。MkDocs の `docs/` が文書の原資料で、`mkdocs.yml` が公式サイトのナビゲーションを定義する。 [固定した文書ツリー](https://github.com/c3lang/c3-web/tree/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs) · [ナビゲーション設定](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/mkdocs.yml#L129) |
| コンパイラ | 調査時点の安定版 `v0.8.6`。リリースタグが指すコミットは `f86ceff5b52f9fc7316a3dd2f89f84c4c689c2bf`。動作を確認する環境の配布物とハッシュも記録する。 [コンパイラのリリース](https://github.com/c3lang/c3c/releases/tag/v0.8.6) |
| 利用条件 | 文書リポジトリの固定版 `LICENSE` は MIT で、付属文書を含み、著作権表示と許諾文の保持が条件。選定ページの個別通知も確認し、配布する原文・翻訳から原典と通知にたどれるようにする。 [固定版の LICENSE](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/LICENSE) |

文書スナップショットとコンパイラ版は別々に表示する。上流サイトは最新版を取得して版表示を差し替え、文法ページにはコンパイラリポジトリの `master` から取得した内容を挿入する。Libx の再生成は固定した入力だけで完結させ、版情報が動く箇所には参照版へのリンクを添える。公式文書にも実装と説明の差に関する注意があるため、版に依存する記述は参照版のリリースノートと照合する。 [版表示の処理](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/hooks/latest_version.py) · [文法の同期処理](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/hooks/grammar_sync.py) · [公式文書の注意書き](https://c3-lang.org/getting-started/introduction/)

日本語資料では、インストールやプロジェクト作成を扱う 0.6.3 時点の入門メモを確認した。0.8.6 を使う読者が、同じ版の原典と日本語を行き来しながら最初の実行まで進めることに追加価値がある。暫定評価は追加価値4、実用性4、読みやすさ3、保守性3、方式の再利用性3で、現行配点では71点。代表ページの試作と選定根拠の別工程での照合を経て、必須6条件と得点を確定する。 [日本語の入門メモ](https://mpu.seesaa.net/article/505284235.html) · [候補選定の基準](CONTINUOUS_DOCUMENT_PROJECT_EXPANSION_PLAN.md#2-作業の選択と候補の採用)

## 初回公開の範囲

| 順 | 上流の `docs/` からのパス | 読者が確認できること |
| --- | --- | --- |
| 1 | `getting-started/introduction.md` | C3 の特徴と主要な機能 |
| 2 | `getting-started/prebuilt-binaries.md` | 対応環境の配布物とインストール |
| 3 | `getting-started/hello-world.md` | 最初のプログラムのコンパイルと実行 |
| 4 | `getting-started/projects.md` | プロジェクトの作成、構成、実行 |
| 5 | `build-your-project/build-commands.md` | ビルドやテストなどのコマンド |
| 6 | `build-your-project/project-config.md` | `project.json`、ターゲット、依存関係の設定 |

固定原文は計879行。コードも含めて空白で区切ると約4,600語で、まず6ページを1バッチの候補とする。設定ページの例と表の照合に時間がかかる場合は節単位で分け、6ページすべての検証が揃った時点で初回公開する。標準ライブラリの生成リファレンス、文法の自動合成ページ、Single Page Docs、ブログ、Nightly 配布物は原典に案内する。 [上流の収録構成](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/mkdocs.yml#L129)

次の追加候補は、基本型・変数・関数、文・式・モジュール、Optionals・`defer`・メモリ管理・C連携、ジェネリクス・マクロ・コンパイル時処理の順にまとまりを作る。各サイクルの開始時に依存ページと分量を確認し、追加する範囲だけを台帳に確定する。

## 採用の確認とサイト作成

1. `main` の差分と `origin/main` の状態を確認し、`node scripts/project-expansion/manage.mjs check` を実行する。候補の重複、公開待ち、着手済み案件、作業枠を照合する。
2. 配布範囲と通知を確認し、6ページの原文、`LICENSE`、`mkdocs.yml` の取得元・取得日・コミット・SHA-256 を記録する。原文と配信先の対応、保留素材、原典へ案内する範囲も記録する。
3. Download C3、Hello World、Project Config で定本化を試す。配布物のリンク、注意書き、コード、表、見出し間の参照が保たれることを確認し、候補台帳の必須6条件・得点・選定照合を揃える。採用後に初回の6ページを案件として登録する。
4. 正規作成器で `apps/c3-lang` を作る。ID は `c3-lang`、パッケージ名は `apps-c3-lang`、ベースURLは `/docs/c3-lang`。版IDを `v0-8-6`、定本言語を `en`、翻訳言語を `ja` とし、両言語に同じページIDを使う。作成器の dry-run で上記のID・パス・登録先を確認済み。 [新規サイト作成手順](../guides/NEW_PROJECT_CREATION_GUIDE.md)

```bash
node scripts/create-project.js c3-lang "C3 Programming Language" "C3 言語" --dry-run --confirm
```

実作成は採用と作業枠を確認した後に、上のコマンドから `--dry-run` を外して行う。原資料・変換対応・草稿・検証証拠は `docs/notes/document-import/c3-lang/v0-8-6/` に保存し、配信に使う英語定本・日本語訳は `apps/c3-lang/src/content/docs/v0-8-6/{en,ja}/` に置く。

## 定本化と翻訳

- 固定原文から英語定本を再生成できるようにする。MkDocs の `!!! note` や `!!! caution` は見出しと本文を保った静的な注記にする。表・コード・コマンド出力を保持し、見出しとアンカーの対応を記録する。収録済みページへのリンクは同じ版・言語の対応ページへ、範囲外のリンクは原典へ解決する。 [Libx の取り込みガイド](../guides/UPSTREAM_DOCUMENT_IMPORT_AND_TRANSLATION_GUIDE.md)
- 公式サイトの版表示や `releases/latest` に依存するダウンロード導線には、対応する固定リリースを示す。コード例は元の内容を保ち、不一致を確認した場合は編集注記に参照版と確認結果を示す。現行テンプレートの Shiki 3.4.0 に `c3` の言語定義がないため、初回は C3 のコードをプレーンテキストで表示し、ソース上の言語情報を対応表に残す。
- 日本語訳では条件・否定・操作順を保つ。`c3c` のオプション、`project.json` のキー、数値・既定値、型名・演算子・宣言は原文と照合する。Optionals、`fault`、`excuse`、`defer` などは追加時に参照版の用語と意味を確認する。出典、非公式翻訳の説明、版の注記は共通フッターに置く。
- 翻訳後に別のパスで原文・英語定本・日本語訳を全ページ照合する。各ページの原文・定本・訳文のハッシュ、確認範囲、指摘と修正を記録する。機械検査ではコード、表、構造、リンク、通知、未変換の MkDocs 記法を点検する。版差が疑わしい例は、利用可能な固定版の `c3c` で代表例を確認し、確認した範囲を記録する。

## 検証から公開まで

確定した範囲の全ページで翻訳と内容レビューを終えてから `content-reviewed` とする。英日の表示、版・言語切替、検索とサイドバー、画像や表の表示、原典・通知、404を代表ページで確認する。固定入力からの定本再生成一致、検査結果と配信本文のハッシュの一致を確認して `verified` に進める。

```bash
pnpm build:selective --projects=c3-lang
pnpm check:links
pnpm check:integrity
node scripts/project-expansion/manage.mjs check
```

Gitの作業と保存は `main` で行う。未確認の草稿は配信対象外の案件ディレクトリへ保存し、対象の差分と全未送信コミットを確認して `origin/main` へ push する。公開条件を満たした差分は、統合 Cloudflare Pages の workflow を `main` で実行し、Preview で確認したコミットを Production に進める。公開後は入口・英日切替・出典・404を確認し、公開URL・成果物のコミットID・配信ID・結果を台帳に記録する。 [公開手順](../guides/BUILD_AND_DEPLOYMENT_GUIDE.md#mainからのpreviewとproduction)

## 次のサイクルと再開

各区切りで、範囲、確認済みページ、未完了と理由、原資料と変換器のハッシュ、Gitの保存結果、次の操作を案件台帳と実行記録に残す。再開時は台帳から最後に有効だった工程を確認し、入力・成果物・検査条件が一致する証拠を再利用する。 [台帳の検査と再開操作](../notes/project-expansion/README.md#再開操作)

継続サイクルでは、公開済み範囲の不具合と未完了の作業を先に確認する。上流の安定版タグと文書コミットを別々に照合し、対象入力が同じなら確認日時と `no-change` を記録する。同じ版で収録範囲を広げる場合は固定済み文書を使う。新版を採用する場合は対象ファイル、リンク、API・コマンド例の差分を調べて別の版IDを追加し、検証済みの旧版を保持する。

## 実行用プロンプト

```text
docs/plans/C3_LANG_DOCUMENT_IMPORT_AND_TRANSLATION_PLAN.md に従い、
C3 Lang の公式文書を Libx で継続的に追加・更新してください。
AGENTS.md、継続計画、POLICY、候補・作業台帳を確認し、main で作業してください。
未着手なら初回6ページの固定入力・利用条件・代表変換を確認し、採用と着手枠の判断から進めてください。
再開なら台帳の最後の有効な工程から続けてください。
翻訳、別工程の全文レビュー、検証、公開後確認を区切りごとに記録し、次の操作を残してください。
```
