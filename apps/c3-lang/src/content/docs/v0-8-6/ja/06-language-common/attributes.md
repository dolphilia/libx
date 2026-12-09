---
title: 属性
description: C3 の組み込み属性とユーザー定義属性
order: 29
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/attributes.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

属性は、関数、型、グローバル定数、変数に対するコンパイル時の注釈です。Java のアノテーションと同様に引数を取ることができ、複数の属性をまとめて表すこともできます。

<a id="source-built-in-attributes"></a>

## 組み込み属性

<a id="source-alignalignment"></a>

### `@align(alignment)`

*対象は構造体、ビット構造体、共用体、変数、関数。*

この属性はフィールドや変数の最小アラインメントを設定します。

```text
struct Foo @align(32)
{
    int a;
    int b @align(16);
}
```

C の動作と同じく、`@align` でアラインメントを*増やす*ことだけができます。既定より小さいアラインメントにするには、`@packed` で全メンバーのアラインメントを 1 にしたうえで、`@align` を使います。

<a id="source-allow_deprecated"></a>

### `@allow_deprecated`

*対象は関数。*

関数の仮引数と本体で `@deprecated` を検出しないようにします。

<a id="source-asmname"></a>

### `@asmname`

*対象は関数、グローバル変数、定数。*

宣言の外部名、つまりリンク時の名前を、指定した文字列そのものに設定します。[ `@cname` ](#source-cname) と異なり、プラットフォーム固有のシンボル名の装飾は付きません。たとえば macOS で C のシンボル `foo` に対応するリンカー名は `_foo` です。`@cname("foo")` は `_foo` を参照します。`@asmname("foo")` は文字どおり `foo` というシンボルを参照します。アセンブリーで定義したシンボルや、プラットフォーム上の C の慣習に従わない名前を使う場合に便利です。

```text
// Refers to the symbol "asm_helper" on all platforms.
extern fn int asm_helper(int) @asmname("asm_helper");
```

この属性には文字列の引数が必要で、ジェネリック宣言には使えません。

<a id="source-benchmark"></a>

### `@benchmark`

*対象は関数。*

関数をベンチマーク用に指定します。ベンチマークの実行時はベンチマーク関数のリストに追加され、それ以外の場合はコンパイルに含まれません。

<a id="source-bigendian"></a>

### `@bigendian`

*対象はビット構造体。*

ホストシステムのエンディアンにかかわらず、ビッグエンディアンの型に格納する場合と同じようにビットを配置します。

<a id="source-builtin"></a>

### `@builtin`

*対象は関数、マクロ、グローバル変数、定数。*

モジュールパスを接頭辞として付けずに、別のモジュールからマクロ、関数、グローバル変数、定数を使えるようにします。使用は必要最小限にしてください。

<a id="source-callconv"></a>

### `@callconv`

*対象は関数。*

呼び出し規約を設定します。ターゲットがその規約に対応していなければ、指定が無視されることがあります。有効な引数は `"veccall"`、`"cdecl"`、`"stdcall"` です。`@callconv` を明示していない関数は、C の標準的な呼び出し規約である `"cdecl"` を使います。

> **注意**
>
> Windows の C ヘッダーでは多くの呼び出しに `stdcall` が指定されています。この呼び出し規約が使われるのは 32 ビットの Windows だけで、64 ビットの Windows では何も起きません。

<a id="source-cname"></a>

### `@cname`

*対象は関数、グローバル変数、定数、列挙型、共用体、構造体、excuse。*

この宣言の外部名、つまりリンク時の名前を設定します。

> **注意**

関数やグローバル変数のエクスポートには [`@export`](#source-export) が必要です。

<a id="source-compact"></a>

### `@compact`

*対象は構造体、共用体。*

`@nopadding` と同様に動作し、内部の要素にも再帰的に適用されます。構造体のどこにもパディングがないことを保証します。

<a id="source-const"></a>

### `@const`

*対象はマクロ。*

マクロが常にコンパイル時に定数へ畳み込まれるようにします。定数にできなければコンパイルエラーになります。

<a id="source-constinit"></a>

### `@constinit`

*対象は constset、typedef。*

明示的なキャストをせずに、リテラルから typedef 型や constset を初期化できるようにします。

<a id="source-deprecated"></a>

### `@deprecated`

*対象は型、関数、マクロ、グローバル変数、定数、メンバー。*

指定した宣言を非推奨にし、使用時に警告を表示します。

<a id="source-dynamic"></a>

### `@dynamic`

*対象はメソッド。*

メソッドを動的呼び出しの対象にします。そのメソッドはインターフェース経由で呼び出せます。

<a id="source-export"></a>

### `@export`

*対象は関数、グローバル変数、定数、列挙型、共用体、構造体、excuse。*

この宣言をエクスポートするように指定し、削除されないようにして、リンク時に公開します。外部名を表す文字列を任意の引数として指定できます。この名前を持つ `@cname` を追加した場合と同じ効果があります。

<a id="source-feat"></a>

### `@feat`

*対象は任意の最上位の宣言、モジュールセクション。*

コンパイラーの機能フラグに基づき、宣言を条件付きでコンパイルします。

```text
fn void foo_win32() @feat(WIN32)
{
    // Only compiled when the WIN32 feature flag is set.
}

int b @feat(NO_LIBC);
```

引数は*機能リスト*です。1 個以上の機能識別子（`CONST_IDENT`）を `&`、`|`、`!`、丸括弧で組み合わせます。最上位のコンマは `|` として扱われるので、`@feat(POSIX, WIN32)` はどちらかのフラグが有効なら一致します。属性を繰り返すと `&` として扱われるので、`@feat(POSIX) @feat(BIG_ENDIAN)` は両方が有効な場合だけ一致します。`@feat(POSIX | !WIN32)` のような否定も使えます。

コンパイラーは、プラットフォームやターゲットを選ぶための組み込み機能フラグを多数用意しています。`WIN32`、`MACOS`、`LINUX`、`POSIX`、`BIG_ENDIAN` などがあり、ビルドシステムからフラグを追加できます。

<a id="source-finalizer"></a>

### `@finalizer`

*対象は関数。*

関数を終了時に実行します。優先順位は任意で指定できます。[ `@init` ](#source-init) を参照してください。終了処理関数の実行は OS が可能な範囲で試みるもので、異常終了時の実行は保証されません。

対象の関数は引数を取らず、戻り値の型が `void` である必要があります。

<a id="source-format"></a>

### `@format`

*対象は関数とマクロ。*

関数やマクロが書式文字列と後続の引数を取ることを宣言し、コンパイル時の引数検査を有効にします。`@format` には、0 から数えた書式文字列の引数位置を指定します。

<a id="source-if"></a>

### `@if`

*対象はジェネリックモジュール内の宣言とジェネリック型のメソッド。*

コンパイル時の真偽条件に基づき、パラメーター化された宣言を具体化するときに、その宣言を含めるかどうかを決めます。条件は宣言のジェネリックパラメーターを参照できます。

```text
module container <Ty>;

Ty first_element @if(Ty::kind == TypeKind.SIGNED_INT);
```

`@if` はジェネリックな文脈に限られ、パラメーター化されていない最上位の宣言での使用は非推奨または使用不可です。機能フラグに基づく条件付きコンパイルには `@feat` を使います。

**注記。0.8.3 より前は、すべての最上位の宣言で `@if` を使えました。**

<a id="source-init"></a>

### `@init`

*対象は関数。*

関数を起動時の `main` より前に実行します。1〜65535 の優先順位を任意に指定でき、値が小さいほど先に実行されます。128 未満の値は通常予約され、標準のプログラム初期化を妨げることがあるため、使用は推奨されません。

対象の関数は引数を取らず、戻り値の型が `void` である必要があります。

<a id="source-inline"></a>

### `@inline`

*対象は関数、呼び出し。*

関数を常にインライン化するよう宣言します。呼び出しに付けた場合は、その呼び出しをインライン化するよう指定します。

<a id="source-jump"></a>

### `@jump`

*対象は switch 文。*

`switch` が必ずジャンプテーブルで実装されるようにします。場合によっては効率が上がります。

<a id="source-link"></a>

### `@link`

*対象はモジュール、関数、マクロ、グローバル変数、定数。*

属性の構文は `@link(cond, link1, link2, ...)` です。`link1` などは、このシンボルを使用したときに暗黙にリンクするライブラリの名前を表す文字列です。

モジュールセクションに `@link` を追加すると、セクションのすべてのシンボルに属性が暗黙に付きます。

<a id="source-littleendian"></a>

### `@littleendian `

*対象はビット構造体。*

ホストシステムのエンディアンにかかわらず、リトルエンディアンの型に格納する場合と同じようにビットを配置します。

<a id="source-local"></a>

### `@local`

*対象は任意の宣言。*

可視性をローカルに設定し、現在のモジュールセクション内でのみ見えるようにします。

<a id="source-maydiscard"></a>

### `@maydiscard`

*対象は関数、マクロ。*

関数やマクロの戻り値が Optional であっても、破棄できるようにします。使用は必要最小限にしてください。

<a id="source-mustinit"></a>

### `@mustinit`

*対象はユーザー定義型。*

指定した型の変数に `@noinit` を付けることを禁止します。

<a id="source-naked"></a>

### `@naked`

*対象は関数。*

関数のプロローグとエピローグの出力を無効にします。関数本体はテキスト形式の `asm` 文にします。

<a id="source-noalias"></a>

### `@noalias`

*対象は関数の仮引数。*

C の `restrict` に似た属性です。`@noalias` を付ける仮引数はポインター型とし、そのポインターは他のどのポインターとも同じ領域を指さないと仮定されます。

<a id="source-nodiscard"></a>

### `@nodiscard`

*対象は関数、マクロ。*

戻り値の破棄を禁止します。

<a id="source-noinit"></a>

### `@noinit`

*対象はグローバル変数、ローカル変数。*

コンパイラーが変数をゼロ初期化しないようにします。

<a id="source-noinline"></a>

### `@noinline`

*対象は関数、関数呼び出し。*

コンパイラーが関数、または特定の関数呼び出しをインライン化しないようにします。

<a id="source-nopadding"></a>

### `@nopadding`

*対象は構造体、共用体。*

構造体や共用体にパディングがないことを保証します。パディングがあればコンパイルエラーになります。

<a id="source-norecurse"></a>

### `@norecurse`

*対象は import <module_name> @norecurse。*

そのモジュールをインポートし、サブモジュールや親モジュールはインポートしません。[モジュールの非再帰インポート](/docs/c3-lang/v0-8-6/ja/05-language-fundamentals/modules/#source-non-recursive-imports)を参照してください。

<a id="source-noredzone"></a>

### `@noredzone`

*対象は関数。*

レッドゾーンを使うターゲットで、レッドゾーンを使用するコードの出力を無効にします。

<a id="source-noreturn"></a>

### `@noreturn`

*対象は関数、マクロ。*

呼び出し元に制御が戻らないことを宣言します。

<a id="source-nosanitize"></a>

### `@nosanitize`

*対象は関数。*

この関数にサニタイザーの検査処理を追加しないようにします。

<a id="source-nostackprobe"></a>

### `@nostackprobe`

*対象は関数。*

スタックプローブが有効な場合でも、その関数にスタックプローブを出力しないようにします。

<a id="source-nostackprotector"></a>

### `@nostackprotector`

*対象は関数。*

スタック保護が有効な場合でも、その関数にスタック保護を出力しないようにします。

<a id="source-nostrip"></a>

### `@nostrip`

*対象は任意の宣言。*

宣言が未使用であっても、実行ファイルから削除されないようにします。宣言の依存先にも推移的に適用されます。

<a id="source-obfuscate"></a>

### `@obfuscate`

*対象は任意の宣言。*

宣言の識別に使える文字列値を削除します。主に fault や列挙型に対し、保存される名前を削除するために使います。

<a id="source-operator-operator_s-operator_r"></a>

### `@operator`、`@operator_s`、`operator_r`

*対象はメソッド、マクロメソッド。*

この属性には `[]`、`[]=`、`&[]`、`len` の引数があり、添字演算子の[オーバーロード](/docs/c3-lang/v0-8-6/ja/07-generic-programming/operator-overloading/)を `[]` と `foreach` に対して行えます。`[]` と `len` を実装すると、`foreach` と `foreach_r` が使えるようになります。参照で `foreach` を行うには `&[]` も実装する必要があります。

さらに、`==`、`!=`、ビット演算、算術演算もオーバーロードできます。

<a id="source-optional"></a>

### `@optional`

*対象はインターフェースメソッド。*

インターフェースのメソッドに付けると、そのインターフェースを実装する型でメソッドの実装を省略できます。

例は `Printable` インターフェースを参照してください。

<a id="source-overlap"></a>

### `@overlap`

*対象はビット構造体。*

複数のビット構造体フィールドが重なるビット範囲を持てるようにします。

<a id="source-packed"></a>

### `@packed`

*対象は構造体、共用体。*

すべてのメンバーを、アラインメントが 1 の場合と同様に詰めて配置します。構造体や共用体のアラインメントは 1 になります。[ `@align` ](#source-alignalignment) で上書きできます。

<a id="source-private"></a>

### `@private`

*対象は任意の宣言。*

可視性を非公開に設定し、同じモジュールの内側でのみ見えるようにします。

<a id="source-public"></a>

### `@public`

*対象は任意の宣言。*

可視性を公開に設定します。宣言を含むモジュールを取り込んでいれば、他のモジュールからも見えます。これは既定の可視性です。

<a id="source-pure"></a>

### `@pure`

*対象は呼び出し。*

関数に付けられた `@pure` への準拠を検査するときに、純粋でない関数への呼び出しを純粋として扱うために使います。

<a id="source-reflect"></a>

### `@reflect`

*対象は任意の宣言。*

リフレクション用の追加情報を指定します。現時点では効果がありません。

<a id="source-safemacro"></a>

### `@safemacro`

*対象はマクロ。*

通常ならマクロ名の先頭に `@` が必要な場合にも、省略できるようにします。

<a id="source-sectionname"></a>

### `@section(name)`

*対象は関数、定数、グローバル変数。*

グローバル変数や関数を、指定したセクションに配置するよう宣言します。

<a id="source-simd"></a>

### `@simd`

*対象はベクトル型。*

ベクトル型を、格納形式と ABI への変換において C の SIMD 型と一致する型にします。通常のベクトル型と比べて速くなることは通常ありません。主な用途は、SIMD 型を明示的に使う C の関数に合わせることです。

<a id="source-stackprobe"></a>

### `@stackprobe`

*対象は関数。*

関数のスタックプローブの種類を設定します。有効な指定は `"none"`、`"call"`、`"inline"` です。

<a id="source-stackprotector"></a>

### `@stackprotector`

*対象は関数。*

関数のスタック保護の種類を設定します。有効な指定は `"none"`、`"basic"`、`"strong"`、`"all"` です。

<a id="source-tagname-value"></a>

### `@tag(name, value)`

*対象は関数、マクロ、関数の仮引数、ユーザー定義型、構造体・共用体・ビット構造体のメンバー、グローバル変数、ローカル変数。*

型、関数、メンバーにコンパイル時のタグを追加します。コンパイル時にリフレクションの `::has_tag(..)` と `::get_tag(...)` で取得できます。たとえば `Foo` に `"bar"` タグがあれば、`Foo::has_tag("bar")` は真を返し、`Foo::get_tag("bar")` はそのタグに対応する値を返します。変数やメンバーのタグには、`$reflect(my_global).has_tag("bar")` のように `$reflect` でアクセスします。

<a id="source-test"></a>

### `@test`

*対象はモジュール、関数。*

関数、またはモジュールセクション内のすべての関数をテスト関数にします。テスト実行時にはテスト関数のリストに追加され、それ以外の場合はコンパイルに含まれません。

<a id="source-unused"></a>

### `@unused`

*対象は任意の宣言。*

宣言が使われないことがあっても、警告を出さないように指定します。

<a id="source-used"></a>

### `@used`

*対象は任意の宣言。*

仮引数や値などを必ず使用するように指定します。

<a id="source-wasm"></a>

### `@wasm `

*対象は関数、グローバル変数、定数。*

この属性の引数は 0 個、1 個、または 2 個です。0 個か 1 個の場合、`extern` でないシンボルでは [`@export`](#source-export) と同様に動作し、`extern` シンボルでは [`@cname`](#source-cname) と同様に動作します。

2 個の場合、最初の引数は wasm モジュールで、2 番目は名前です。この形式は `extern` シンボルだけに使えます。

<a id="source-winmain"></a>

### `@winmain`

*対象は関数。*

Windows 以外をターゲットにすると、この属性は無視されます。Windows では `main` 関数を呼び出す `WinMain` エントリーポイントが作られます。これにより `main` の引数に別の選択肢が得られます。Windows の GUI アプリケーションに推奨されます。

この属性は `main` 関数にだけ使えます。

<a id="source-weak"></a>

### `@weak`

*対象は関数、定数、グローバル変数。*

`@weaklink` と同様に動作します。同じコンパイルに同じ定義が現れた場合、弱い定義でない方が優先されます。

<a id="source-weaklink"></a>

### `@weaklink`

*対象は関数、定数、グローバル変数。*

グローバルシンボルの代わりに弱いシンボルを出力します。

<a id="source-user-defined-attributes"></a>

## ユーザー定義属性

ユーザー定義属性は、組み込み属性を条件付きで適用するために使います。

```text
attrmacro @MyAttribute = @noreturn, @inline;
attrmacro @MyCname(x) = @cname(x);
// The following two are equivalent:
fn void foo() @MyAttribute { /* */ }
fn void foo() @noreturn @inline { /* */ }
```

属性には仮引数を指定することもできます。

```text
attrmacro @MyAttr(val) = @tag("foo", val);

struct Test
{
    int foo @MyAttr("test");
}

$echo $reflect(Test.foo).get_tag("foo"); // Will echo "test" at compile time
```

属性を空にすることもできます。

```text
attrmacro @MyAttributeEmpty;
```
