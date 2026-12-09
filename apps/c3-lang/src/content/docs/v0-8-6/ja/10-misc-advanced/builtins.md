---
title: 組み込み機能
description: コンパイラーが提供する組み込み定数と組み込み関数
order: 43
categoryOrder: 10
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/misc-advanced/builtins.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","html":"<p>C3 0.8.6 では、二つの値とシフト量の計三つの引数が必要です。二つの値が整数の場合と、両方が整数ベクトルの場合を確認しました。確認した例では、シフト量にも対応するスカラー型またはベクトル型を使います。</p>","context":{"anchor":"source-fshl-and-fshr","label":"$$fshl と $$fshr"}}]
---

コンパイラーは組み込みの定数と関数を提供します。一部は特定のターゲットでのみ使えます。組み込み機能の名前は、すべて `$$` で始まります。

<a id="source-builtin-constants"></a>

## 組み込み定数

これらの定数はコンパイラーによって生成され、ユーザーのコードから安全に利用できます。

<a id="source-benchmark_names"></a>

#### `$$BENCHMARK_NAMES`

ベンチマーク関数の名前を集めた `String[]` です。

この配列に要素が入るのは、`c3c benchmark` コマンドなどでプログラムをベンチマークモードで実行した場合です。

<a id="source-benchmark_fns"></a>

#### `$$BENCHMARK_FNS`

ベンチマーク関数のアドレスを集めた `void*[]` です。

この配列に要素が入るのは、`c3c benchmark` コマンドなどでプログラムをベンチマークモードで実行した場合です。

<a id="source-date"></a>

#### `$$DATE`

現在の日付（年・月・日）を `String` で返します。

時刻（時・分・秒）の取得には `$$TIME` を使います。

<a id="source-file"></a>

#### `$$FILE`

現在のソースファイル名を `String` で返します。ディレクトリーのパスは含まれません。

<a id="source-filepath"></a>

#### `$$FILEPATH`

現在のソースファイルの絶対パスを `String` で返します。

<a id="source-func"></a>

#### `$$FUNC`

現在の関数名を `String` で返します。

`String global_func_name = $$FUNC;` のように関数の外側にあるグローバルスコープで使うと、対応する関数名がないため `"<GLOBAL>"` を返します。

<a id="source-function"></a>

#### `$$FUNCTION`

現在の関数を識別子として表します。`$$FUNCTION` の位置にその関数名を書いた場合と同じように使えます。

たとえば、`$reflect($$FUNCTION).name` や `$Typeof($$FUNCTION)` で関連情報を調べたり、関数ポインターに代入してあとで呼び出したりできます。`$$FUNC` が返す関数名の文字列に加え、関数自体の情報も参照できます。

<a id="source-line"></a>

#### `$$LINE`

現在の行番号を整数で返します。

<a id="source-line_raw"></a>

#### `$$LINE_RAW`

通常は `$$LINE` と同じです。マクロを展開する場合は、マクロを呼び出した側の行番号の代わりに、マクロ内の行番号を返します。

<a id="source-module"></a>

#### `$$MODULE`

現在のモジュール名を `String` で返します。

C3 では複数の[モジュールセクション](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/modules/#source-module-sections)を使い、一つのファイルに複数のモジュールを含めることができます。ファイル名やパスを取得するには `$$FILE` または `$$FILEPATH` を使います。

<a id="source-time"></a>

#### `$$TIME`

現在の時刻（時・分・秒）を `String` で返します。

日付（年・月・日）の取得には `$$DATE` を使います。

<a id="source-compiler-builtin-functions"></a>

## コンパイラー組み込み関数

`$$` 名前空間には*コンパイラー組み込み関数*が定義されています。これらの関数は、特定の処理についてコンパイラーが実装・最適化した機能を呼び出すためのもので、すべてのプラットフォームでの提供が__保証されているわけではありません__。主に標準ライブラリ内部で使われます。通常は、組み込み関数を直接呼び出す代わりに、標準ライブラリが提供するラッパーマクロを使います。

<a id="source-trap"></a>

#### `$$trap`

トラップ命令を生成します。

<a id="source-unreachable"></a>

#### `$$unreachable`

到達不能であることを示す注釈を挿入します。

<a id="source-stacktrace"></a>

#### `$$stacktrace`

利用可能な場合は現在のコールスタックへの参照を返します。利用可否は OS とコンパイラーに依存します。

<a id="source-volatile_store"></a>

#### `$$volatile_store`

変数と値を取り、volatile のストア操作で値を格納します。

<a id="source-volatile_load"></a>

#### `$$volatile_load`

変数を取り、volatile のロード操作で値を読み取って返します。

<a id="source-memcpy"></a>

#### `$$memcpy`

組み込みのメモリーコピー命令です。

<a id="source-memset"></a>

#### `$$memset`

組み込みのメモリー設定命令です。

<a id="source-prefetch"></a>

#### `$$prefetch`

指定したメモリー位置をプリフェッチします。

<a id="source-sysclock"></a>

#### `$$sysclock`

対応するアーキテクチャーでは、サイクルカウンターレジスターまたは同様の低遅延クロックを読み取れます。x86 の RDTSC などが該当します。未対応の場合、`$$sysclock` は 0 を返します。

<a id="source-syscall"></a>

#### `$$syscall`

対応するプラットフォームで、そのプラットフォームの規約に従ってシステムコールを行います。

<a id="source-math-functions"></a>

### 数学関数

`$$ceil`、`$$trunc`、`$$sin`、`$$cos`、`$$log`、`$$log2`、`$$log10`、`$$rint`、`$$round`、`$$sqrt`、`$$roundeven`、`$$floor`、`$$sqrt`、`$$pow`、`$$exp`、`$$fma`、`$$fabs`、`$$copysign`、`$$round`、`$$nearbyint` があります。

浮動小数点数や浮動小数点ベクトルに適用でき、引数と同じ型を返します。

`$$min`、`$$abs`、`$$max` は、整数と浮動小数点数のいずれにも、スカラーとベクトルの両方に使えます。

`$$pow_int` は浮動小数点数または浮動小数点ベクトルと整数を取り、最初の引数と同じ型を返します。

整数および整数ベクトルの飽和加算、飽和左シフト、飽和減算には、`$$sat_add`、`$$sat_shl`、`$$sat_sub` を使えます。

<a id="source-bit-functions"></a>

### ビット関数

<a id="source-fshl-and-fshr"></a>

#### `$$fshl` と `$$fshr`

それぞれ左向きと右向きのファネルシフトを行います。整数二つ、または整数ベクトル二つを取ります。

<a id="source-ctz-clz-bitreverse-bswap-popcount"></a>

#### `$$ctz`、`$$clz`、`$$bitreverse`、`$$bswap`、`$$popcount`

これらのビット関数は整数または整数ベクトルに使えます。

<a id="source-vector-functions"></a>

### ベクトル関数

`$$reduce_add`、`$$reduce_mul`、`$$reduce_and`、`$$reduce_or`、`$$reduce_xor` は整数ベクトルに使えます。

`$$reduce_fadd` と `$$reduce_fmul` は浮動小数点ベクトルに使えます。

`$$reduce_max` と `$$reduce_min` は任意のベクトルに使えます。

`$$reverse` は任意のベクトルの要素を逆順にします。

`$$shufflevector` は固定のマスクに従って二つのベクトルの要素を並べ替え、一つのベクトルにします。
