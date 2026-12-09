---
title: デバッグ
description: C3 アプリケーションのデバッグに使う機能とコンパイラーオプション
order: 44
categoryOrder: 10
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/misc-advanced/debugging.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>C3 0.8.6 の <code>@assert_leak</code> は、安全性検査が有効な場合か、<code>-D MEMORY_ASSERTS</code> を指定した場合に追跡します。同じリークが <code>-O0 -g0</code> で検出され、<code>-O2 -g</code> では機能フラグを指定すると検出されました。</p>","context":{"anchor":"source-assert_leak","label":"@assert_leak"}},{"kind":"editorial","html":"<p>C3 0.8.6 に同梱された標準ライブラリで <code>@assert_always</code> の呼び出しを試すと、未定義と診断されました。</p>","context":{"anchor":"source-assert","label":"assert"}}]
---

C3 には、メモリーの破損、ロジックの誤り、性能上のボトルネックを特定するための機能とコンパイラーフラグがあります。

<a id="source-virtual-memory-temp-allocator-vmem_temp"></a>

## 仮想メモリーによる一時アロケーター（VMEM_TEMP）

一時アロケーター（`tmem`）は非常に高速ですが、一時データへのポインターをグローバル変数や寿命の長い構造体に保存すると、スコープを抜けたあとのアクセスによる不具合が発生することがあります。

こうした問題を調べるには、コンパイラーに `-D VMEM_TEMP` を渡すか、`project.json` の機能フラグに `"VMEM_TEMP"` を加えて、仮想メモリーによる追跡モードを有効にします。

<a id="source-how-it-works"></a>

### 動作の仕組み

`VMEM_TEMP` を有効にすると、次のように動作します。
1. **ハードウェアによる保護**。アロケーターは OS の仮想メモリー機構（MMU）を使ってメモリーページを管理します。
2. **アクセス時に即時停止**。`@pool` やテストのスコープが終わると、メモリーページを解放するか、アクセスできないように保護します。寿命の切れた一時データにアクセスすると、ただちにセグメンテーション違反が発生します。
3. **広いアドレス空間**。仮想アドレス空間を広く予約します。一般には 4 GB です。割り当てが重ならなくなるため、メモリーの破損を検出しやすくなります。

> **ヒント**
>
> `-D VMEM_TEMP` を有効にしたときだけセグメンテーション違反が発生する場合は、`tmem` の領域を指すポインターを、その領域を確保した `@pool` の終了後に使っていないか確認してください。

<a id="source-backtraces"></a>

## バックトレース

既定の**安全モード**では、パニックやクラッシュが発生すると、C3 が詳細なバックトレースを自動的に生成します。

<a id="source-manual-backtraces"></a>

### 手動でバックトレースを取得する

バックトレースはいつでも文字列として取得できます。
```text
import std::os::backtrace;

fn void log_stack() {
    String bt = backtrace::get(tmem)!;
    io::eprint(bt);
}
```

<a id="source-sanitizers"></a>

## サニタイザー

C3 は LLVM の AddressSanitizer（ASAN）と ThreadSanitizer（TSAN）に対応しています。

<a id="source-address-sanitizer-asan"></a>

### AddressSanitizer（ASAN）

ASAN を有効にするには、次のようにコンパイルします。
```bash
c3c compile --sanitize=address my_project.c3
```
ASAN は次の問題を検出します。
- ヒープ、スタック、グローバル領域での範囲外アクセス。
- 解放後のメモリーへのアクセス。
- メモリーリーク。

<a id="source-thread-sanitizer-tsan"></a>

### ThreadSanitizer（TSAN）

マルチスレッドのアプリケーションでは、TSAN でデータ競合を検出できます。
```bash
c3c compile --sanitize=thread my_project.c3
```

<a id="source-tracking-allocator"></a>

## 追跡アロケーター

`TrackingAllocator` は、任意のアロケーターを包むラッパーです。メモリーリークを検出し、割り当てごとのバックトレースを取得できます。

```text
fn void main() {
    TrackingAllocator tracker;
    tracker.init(mem); // Wrap the default 'mem' allocator
    defer tracker.free();

    Allocator a = &tracker;

    // Use 'allocator::new' to pass a specific allocator:
    int* p = allocator::new(a, int);

    // If not freed, tracker.print_report() will show any leaks.
    tracker.print_report();
}
```

<a id="source-allocation-tracking-macros"></a>

### 割り当てを追跡するマクロ

C3 には、指定したコードブロックを追跡アロケーターで自動的に囲むマクロがあります。

<a id="source-memreport_heap_allocs_in_scope"></a>

#### `mem::@report_heap_allocs_in_scope`

このマクロは囲まれたコードを実行し、スコープの終了時にメモリーの詳細なレポートを自動的に出力します。

```text
fn void main() {
    mem::@report_heap_allocs_in_scope()
    {
        void* p = mem::malloc(100);
        // ...
    };
}
```

<a id="source-assert_leak"></a>

#### `@assert_leak`

レポート用のマクロと同様に動作し、メモリーリークがないことをアサーションで検査します。リークが見つかると、レポートを出力してパニックを発生させます。

> **注記**
>
> このマクロが追跡とアサーションを行うのは、デバッグシンボルが有効か、機能フラグ `-D MEMORY_ASSERTS` が指定されている場合です。それ以外では、コードブロックを通常どおり実行し、追跡の負荷はかかりません。

```text
fn void main() {
    @assert_leak()
    {
        // code that should not leak
        void* p = mem::malloc(64);
        mem::free(p);
    };
}
```

<a id="source-testing-macros"></a>

## テストマクロ

C3 は `std::core::test` に組み込みのテストフレームワークを備えています。テストマクロは検査対象の式を文字列化し、何が失敗したかが分かるメッセージを出します。

```text
fn void test_math() @test {
    int x = 10;
    int y = 20;
    test::eq(x + y, 40);
    // Test failed ^^^ ( example.c3:4 ) `30` != `40`
}
```

<a id="source-assertions-and-unreachable"></a>

## アサーションと到達不能

<a id="source-assert"></a>

### `assert`

常に真であるべき条件を実行時に検査します。

- **安全モード**では、条件が偽になるとバックトレース付きのパニックが発生します。
- **検査なしモード**では、条件が常に真であると仮定します。LLVM の `unreachable` 命令が生成され、その経路に到達し得ないことをコンパイラーに伝える**最適化のヒント**になります。

```text
assert(divisor != 0, "Cannot divide by zero!");
```

> **注記**
>
> **検査なしモード**でもアサーションを実行するには、代わりに `@assert_always` を使います。

<a id="source-unreachable"></a>

### `unreachable`

論理上、到達するはずのないコード経路を示します。

- **安全モード**では、指定したメッセージとバックトレースが付いたパニックが発生します。
- **検査なしモード**では、LLVM の `unreachable` 命令を生成します。これはその経路に到達し得ないことをコンパイラーに伝える**最適化のヒント**です。実際にその経路に到達すると、プログラムは**未定義動作**になります。クラッシュしたり、予測できない実行状態になったりすることがあります。

```text
switch (state) {
    case START: // ...
    case END:   // ...
    default: unreachable("Invalid state encountered");
}
```

<a id="source-contracts"></a>

## 契約

C3 は `@require` と `@ensure` 属性による[契約](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)に対応します。契約は**安全モード**で検査されます。

- **`@require`** は、関数の呼び出し時に真でなければならない事前条件です。
- **`@ensure`** は、関数から戻るときに真でなければならない事後条件です。

```text
<*
 @require b != 0 : "Divisor must not be zero"
 @ensure return == a / b
*>
fn float divide(float a, float b)
{
    return a / b;
}
```

安全モードで契約に違反すると、違反内容のメッセージとバックトレースが付いたパニックが発生します。

<a id="source-safe-vs-unchecked-mode"></a>

## 安全モードと検査なしモード

デバッグでは、モードによる動作の違いを理解することが重要です。

| 機能 | 安全モード（-O0、-O1） | 検査なしモード（-O2 以降） |
| :--- | :--- | :--- |
| **範囲検査** | 有効 | 無効 |
| **ヌル検査** | 有効 | 無効 |
| **契約** | 評価する | 無視する |
| **バックトレース** | 生成する | 任意、または生成しない |
| **ゼロ初期化** | 保証する | 保証する |

主な開発とテストは常に**安全モード**で行ってください。ロジックを検証したあと、最終リリースや性能のプロファイリングを行う場合に限って、検査なしモードに切り替えてください。
