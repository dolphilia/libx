# C3 Lang 公式文書の取り込みと継続更新計画

C3 の公式サイトの左サイドバーにある **Docs 配下の全55ページ**を、英語定本と日本語訳で提供する。収録範囲は Introduction から Thank You までで、折りたたまれた各項目の子ページも含む。C3 0.8.6 を参照版とし、翻訳と検証は範囲を確定したバッチごとに進める。

2026年12月9日に、`c3-web/docs/` を原資料とし、公式サイドバーの Docs 配下を収録する方針が確定した。着手時に [公式文書の継続追加・更新計画](CONTINUOUS_DOCUMENT_PROJECT_EXPANSION_PLAN.md) と [現行の運用設定](../notes/project-expansion/POLICY.json) に従い、候補台帳への登録、採用条件、作業枠を確認する。

## 原典と参照するコンパイラ

| 対象 | 固定する参照 |
| --- | --- |
| 公式文書 | `c3lang/c3-web` の `824a5a66ffb71b1026c259bc60c8702d625b98d2`。2026年12月8日のコミット。MkDocs の `docs/` が文書の原資料で、`mkdocs.yml` が公式サイトのナビゲーションを定義する。 [固定した文書ツリー](https://github.com/c3lang/c3-web/tree/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs) · [ナビゲーション設定](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/mkdocs.yml#L129) |
| コンパイラ | 調査時点の安定版 `v0.8.6`。リリースタグが指すコミットは `f86ceff5b52f9fc7316a3dd2f89f84c4c689c2bf`。動作を確認する環境の配布物とハッシュも記録する。 [コンパイラのリリース](https://github.com/c3lang/c3c/releases/tag/v0.8.6) |
| 利用条件 | 文書リポジトリの固定版 `LICENSE` は MIT で、付属文書を含み、著作権表示と許諾文の保持が条件。選定ページの個別通知も確認し、配布する原文・翻訳から原典と通知にたどれるようにする。 [固定版の LICENSE](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/LICENSE) |

文書スナップショットとコンパイラ版は別々に表示する。上流サイトは最新版を取得して版表示を差し替え、文法ページにはコンパイラリポジトリの `master` から取得した内容を挿入する。Libx の再生成は固定した入力だけで完結させ、版情報が動く箇所には参照版へのリンクを添える。公式文書にも実装と説明の差に関する注意があるため、版に依存する記述は参照版のリリースノートと照合する。 [版表示の処理](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/hooks/latest_version.py) · [文法の同期処理](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/hooks/grammar_sync.py) · [公式文書の注意書き](https://c3-lang.org/getting-started/introduction/)

日本語資料では、インストールやプロジェクト作成を扱う 0.6.3 時点の入門メモを確認した。0.8.6 を使う読者が、同じ版の原典と日本語を行き来しながら入門から言語仕様まで参照できることに追加価値がある。全55ページの分量、代表ページの試作、選定根拠の別工程での照合を踏まえ、必須6条件と得点を確定する。 [日本語の入門メモ](https://mpu.seesaa.net/article/505284235.html) · [候補選定の基準](CONTINUOUS_DOCUMENT_PROJECT_EXPANSION_PLAN.md#2-作業の選択と候補の採用)

## Docs の収録範囲

固定版の `mkdocs.yml` にある `nav` の `Docs` 配下を再帰的にたどり、原文パスと順序を確定する。FAQ の入口、同カテゴリの Roadmap と Design Goals、Get Involved と Thank You の各入口ページも含める。Home、Single Page Docs、Standard Library、Blog への参照は公式サイトへ案内する。 [公式サイドバー](https://c3-lang.org/getting-started/introduction/) · [固定版のナビゲーション](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/mkdocs.yml#L129)

| サイドバーの項目 | 収録ページ数 |
| --- | ---: |
| Introduction | 1 |
| Getting Started | 4 |
| Language Overview | 2 |
| C to C3 | 1 |
| Language Fundamentals | 8 |
| Language Common | 14 |
| Generic Programming | 6 |
| Build Your Project | 2 |
| Language Rules | 3 |
| Misc Advanced | 4 |
| Implementation Details | 2 |
| FAQ | 6 |
| Get Involved | 1 |
| Thank You | 1 |
| **合計** | **55** |

固定原文は計17,198行で、コードや記号を含む空白区切りの要素は101,366件。まず Introduction、Getting Started、Build Your Project を優先し、その後は言語概要・Cからの移行、基礎・頻出機能、汎用プログラミング・言語規則、応用・実装詳細・FAQ・参加案内へ進む。Specification は単独で4,137行あるため、翻訳とレビューを意味のまとまりごとに分け、収録表では元の1ページに対応付ける。 [固定版の Specification](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/implementation-details/specification.md)

全体の収録表に55ページすべてを載せ、各ページの翻訳・レビュー・公開状態を追跡する。公開単位は関連ページが揃う範囲で台帳に確定し、各回の公開範囲を案内する。全体完了は55ページの原文対応、日本語訳、レビュー、公開後確認が揃った時点とする。

## 採用の確認とサイト作成

1. `main` の差分と `origin/main` の状態を確認し、`node scripts/project-expansion/manage.mjs check` を実行する。候補の重複、公開待ち、着手済み案件、作業枠を照合する。
2. `mkdocs.yml` の `nav` にある Docs 配下の55ページと利用する補助入力を棚卸しし、配布範囲と通知を確認する。原文、`LICENSE`、`mkdocs.yml` の取得元・取得日・コミット・SHA-256 と、原文から配信先への対応を記録する。利用条件が確認できない素材は保留理由を収録表に残す。
3. Download C3、Hello World、Project Config で定本化を試し、Grammar の生成節と Specification の分割も確認する。リンク、注意書き、コード、表、見出し間の参照が保たれることを確認し、候補台帳の必須6条件・得点・選定照合を揃える。採用後は、全体の収録表と対応させて最初の公開単位を案件台帳に登録する。
4. 正規作成器で `apps/c3-lang` を作る。ID は `c3-lang`、パッケージ名は `apps-c3-lang`、ベースURLは `/docs/c3-lang`。版IDを `v0-8-6`、定本言語を `en`、翻訳言語を `ja` とし、両言語に同じページIDを使う。作成器の dry-run で上記のID・パス・登録先を確認済み。 [新規サイト作成手順](../guides/NEW_PROJECT_CREATION_GUIDE.md)

```bash
node scripts/create-project.js c3-lang "C3 Programming Language" "C3 言語" --dry-run --confirm
```

実作成は採用と作業枠を確認した後に、上のコマンドから `--dry-run` を外して行う。原資料・変換対応・草稿・検証証拠は `docs/notes/document-import/c3-lang/v0-8-6/` に保存し、配信に使う英語定本・日本語訳は `apps/c3-lang/src/content/docs/v0-8-6/{en,ja}/` に置く。

## 定本化と翻訳

- 固定原文から英語定本を再生成できるようにする。MkDocs の `!!! note` や `!!! caution` は見出しと本文を保った静的な注記にする。表・コード・コマンド出力を保持し、見出しとアンカーの対応を記録する。収録済みページへのリンクは同じ版・言語の対応ページへ、範囲外のリンクは原典へ解決する。 [Libx の取り込みガイド](../guides/UPSTREAM_DOCUMENT_IMPORT_AND_TRANSLATION_GUIDE.md)
- Grammar の本文は固定した `c3-web/docs/` から取り込む。上流が挿入する Yacc 文法の節は、参照版 `v0.8.6` の `grammar.y` を補助入力として対応と利用条件を確認し、出典と版を明記して再生成する。Specification に含まれる EBNF とコードは節を分けて確認し、記号と順序を保持する。 [固定版の Grammar](https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/implementation-details/grammar.md) · [コンパイラ参照版の grammar.y](https://github.com/c3lang/c3c/blob/f86ceff5b52f9fc7316a3dd2f89f84c4c689c2bf/resources/grammar/grammar.y)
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

各区切りで、今回の範囲、全55ページのうち確認・公開済みの件数、未完了と理由、原資料と変換器のハッシュ、Gitの保存結果、次の操作を案件台帳と実行記録に残す。再開時は台帳から最後に有効だった工程を確認し、入力・成果物・検査条件が一致する証拠を再利用する。 [台帳の検査と再開操作](../notes/project-expansion/README.md#再開操作)

継続サイクルでは、公開済み範囲の不具合と未完了の作業を先に確認する。上流の安定版タグと文書コミットを別々に照合し、対象入力が同じなら確認日時と `no-change` を記録する。同じ版で収録範囲を広げる場合は固定済み文書を使う。新版を採用する場合は対象ファイル、リンク、API・コマンド例の差分を調べて別の版IDを追加し、検証済みの旧版を保持する。

## 実行用プロンプト

```text
docs/plans/C3_LANG_DOCUMENT_IMPORT_AND_TRANSLATION_PLAN.md に従い、
C3 Lang の公式文書を Libx で継続的に追加・更新してください。
AGENTS.md、継続計画、POLICY、候補・作業台帳を確認し、main で作業してください。
対象は c3-web の固定版 nav の Docs 配下、Introduction から Thank You までの全55ページです。
未着手なら55ページの原文一覧を固定し、利用条件・代表変換と採用条件・着手枠を確認してください。
検証と公開は関連するページのまとまりで進め、55ページの収録表に未完了ページも残してください。
再開なら台帳の最後の有効な工程から続けてください。
翻訳、別工程の全文レビュー、検証、公開後確認を区切りごとに記録し、次の操作を残してください。
```
