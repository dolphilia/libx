---
title: よくある質問
description: C3に関するよくある質問
order: 48
categoryOrder: 12
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点のC3公式文書の非公式日本語訳です。<a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/faq/index.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"},{"kind":"editorial","context":{"anchor":"source-platform-support","label":"プラットフォーム対応"},"html":"<p>macOSのC3 0.8.6で、加算関数を公開する最小の例を記載のオプションでコンパイルし、WebAssemblyファイルの生成を確認しました。</p>"},{"kind":"editorial","context":{"anchor":"source-syntax-language-design","label":"配列の宣言"},"html":"<p>固定原典の <code>int (*foo) x[4]</code> をCの宣言として書く場合、整数4個の配列へのポインター <code>foo</code> は <code>int (*foo)[4];</code> です。C3の配列やリストの添字は0から始まるため、<code>x[1][5]</code> で選ばれるのは、取り出したリストの添字5、すなわち6番目の要素です。</p>"}]
---
<a id="source-standard-library"></a>

## 標準ライブラリ

**質問:** 標準ライブラリで最も基本的なモジュールは何ですか？

**回答:** C3は既定で `std::core` の内容をファイルに暗黙に取り込みます。文字列関数、アロケーター、型のイントロスペクションに便利な機能が含まれます。イントロスペクションは特に、マクロの契約を書く際に役立ちます。

- `std::core::array` は配列を操作する関数を提供します。
- `std::core::builtin` には、モジュールの接頭辞を付けずに使う機能があります。特に `unreachable()`、`bitcast()`、`@catch()`、`@ok()` が重要です。
- `std::core::cinterop` は、そのプラットフォームのC型に対応する型を提供します。
- `std::core::dstring` は動的文字列型を提供します。
- `std::core::mem` には `malloc` などに加え、アトミックおよびvolatileの読み取り・書き込み用の関数があります。
- `std::core::string` は、変換、分割、検索を含む文字列の機能全般を提供します。

`std::core` 以外では、さまざまなコンテナーを含む `std::collections` が重要です。中でも `std::collections::list` のジェネリック型 `List` と `std::collections::map` の `HashMap` がよく用いられます。

入出力では、`std::io::file` がファイル、`std::io::path` がパスを扱い、いずれも `std::io` に含まれます。`std::io` 自体には、さまざまな方法でストリームへ書き込む機能があります。便利なストリームは `stream` サブフォルダーにあります。

ほかにも、ソケットを扱う `std::net`、プラットフォームに依存しないスレッドを扱う `std::threads`、日付やタイマーを扱う `std::time`、libc関数を呼び出す `libc`、OS固有の処理を扱う `std::os`、数学関数やベクトルのメソッドを提供する `std::math` があります。

**質問:** 文字列はどのように扱いますか？

詳しくは[文字列](/docs/c3-lang/v0-8-6/ja/06-language-common/strings/)を参照してください。

**回答:** C3のネイティブ文字列型 `String` は、`typedef char[]` で定義されています。`char[]` は実質的にポインターと長さの組なので、ポインターの管理には注意が必要です。

動的文字列や文字列ビルダーには `DString` を使います。DStringからStringを得るには、`str_view()` で*ビュー*を取得するか、`copy_str()` でコピーを作成します。ビューの場合、その後DStringを変更するとStringが無効になることがあります。

`ZString` は、ゼロ終端文字列を表す `typedef char*` です。Cのようなゼロ終端文字列をモデル化するためのもので、主にCとの連携に使います。

`WString` は `Char16*` です。Win32のようにこのUnicode形式が一般的なプラットフォームで役立ちます。ZStringと同様、主にCとの連携に使います。

<a id="source-language-features"></a>

## 言語機能

**質問:** スライスはどのように使いますか？

詳しくは[配列とスライス](/docs/c3-lang/v0-8-6/ja/06-language-common/arrays/#source-slice)を参照してください。

**回答:** Cでポインターと長さを渡すような場面では、通常はスライスを使います。スライスは、ポインターと長さを含む構造体です。

配列、ポインター、または別のスライスから、`[start..end]` か `[start:len]` を使って作成します。

```text
int[100] a;
int[] b = a[3..6]; // Or a[3:4]
b[0] = 1;          // Same as a[3] = 1
```

配列へのポインターをそのまま渡すこともできます。

```text
b = &a; // Same as b = a[0..99];
```

開始位置、終了位置、またはその両方を省略できます。

```text
a[..6]; // a[0..6]
a[1..]; // a[1..99]
a[..];  // a[0..99];
```

範囲に代入することもできます。

```text
a[1..2] = 5;         // Assign 5 to a[1] and a[2]
a[1..3] = a[11..13]; // Copy 11-13 to 1-3
```

スライスの*生存期間*は、基になるポインターの有効期間と同じです。

```text
fn int[] buggy_code()
{
    int[3] a;
    int[] b = a[0..1];
    return b; // returning a pointer to a!
}
```

**質問:** 可変長引数を、別の可変長引数を取る関数へどう渡しますか？

**回答:** 展開演算子 `...` を使います。

```text
fn void test(String format, args...)
{
	io::printfn(format, ...args);
}

fn void main()
{
	test("Format: %s %d", "Foo", 123);
}
```

**質問:** ベクトルとは何ですか？

詳しくは[ベクトル](/docs/c3-lang/v0-8-6/ja/06-language-common/vectors/)を参照してください。

**回答:** ベクトルは配列に似ていますが、`[ ]` の代わりに `[< >]` で宣言します。要素型に使えるのは、整数、浮動小数点数、`bool`、ポインターです。対応するプラットフォームでは、ベクトルはSIMD型で実装されます。要素型に使える算術演算子はベクトル全体にも使え、各要素に対して演算するため、ベクトルの計算を簡潔に書けます。

```text
int[<2>] pos = { 1, 3 };
int[<2>] speed = { 5, 7 };
pos += speed;              // pos is now { 6, 10 }
```

グラフィックスやゲームプログラミングでよく使う、ベクトルの成分を並べ替えるスウィズルにも対応しています。

```text
int[<3>] test = pos.yxx;    // test is now { 10, 6, 6 }
```

スカラー値はベクトルの要素数に合わせて展開されます。

```text
// Same as speed = speed * { 2, 2 }
speed = speed * 2;
```

<a id="source-memory-management"></a>

## メモリ管理

**質問:** メモリはどのように扱いますか？

**回答:** Cと同様に `malloc`、`calloc`、`free` が使えます。主な違いは、これらが現在のヒープアロケーターを呼び出す点です。libcが提供するものと同じアロケーターである必要はありません。`mem` で現在のヒープアロケーターを取得し、直接メモリを確保できます。一時アロケーターもあります。

特定の型の領域を確保するための関数もあります。`mem::new(Type)` はヒープ上に `Type` の値1つ分の領域を確保してゼロ初期化します。`mem::alloc(Type)` は同様に領域を確保しますが、ゼロ初期化は行いません。

`mem::new` の第2引数に初期化子を渡すこともできます。

```text
Foo* f1 = malloc(Foo::size);                   // No initialization
Foo* f2 = calloc(Foo::size);                   // Zero initialization
Foo* f3 = mem::new(Foo);                        // Zero initialization
Foo* f4 = mem::alloc(Foo);                      // No initialization
Foo* f5 = mem::new(Foo, { 4, 10.0, .a = 123 }); // Initialized to argument
```

配列では `mem::new_array` と `mem::alloc_array` がそれぞれ同様に動作します。

```text
Foo* foos1 = malloc(Foo::size * len);    // No initialization
Foo* foos2 = calloc(Foo::size * len);    // Zero initialization
Foo[] foos3 = mem::new_array(Foo, len);   // Zero initialization
Foo[] foos4 = mem::alloc_array(Foo, len); // No initialization
```

上のどの方法で確保した領域も、`free()` で解放できます。

**質問:** 一時アロケーターはどのように動作しますか？

**回答:** 一時アロケーターはスタックアロケーターの一種です。`tmalloc`、`tcalloc`、`trealloc` はそれぞれ `malloc`、`calloc`、`realloc` に対応します。個別の `free` は用意されていません。一時オブジェクトのプール全体（アリーナ）を破棄するときに、まとめて解放します。これにより、扱いやすく高い性能を得られます。`@pool()` マクロで一時確保のスコープを作ると、そのスコープを抜けるときに、内部の一時オブジェクトがすべて自動で解放されます。

```text
@pool()
{
    void* some_mem = tmalloc(128);
    foo(some_mem);
};
// Temporary allocations are automatically freed here.
```

ヒープアロケーターの関数と同様に動作する `mem::tnew`、`mem::talloc`、`mem::temp_array`、`mem::talloc_array` もあります。

**質問:** 一時確保のスコープ内から、一時確保したオブジェクトをどう返しますか？

**回答:** `@pool` の*外側*にある一時アロケーターのコピーを渡し、そのアロケーターを明示的に使って確保します。

```text
// Store the temp allocator
Allocator temp = tmem;
@pool()
{
    // Note, 'temp != tmem' here!
    void* some_mem = tmalloc(128);
    // Allocate this on the external temp allocator
    Foo* foo = allocator::new(temp, Foo);
    foo.z = foo(some_mem);
    // Now "some_mem" will be released,
    // but the memory pointed to by "foo" is still valid.
    return foo;
};
```

<a id="source-interfacing-with-c-code"></a>

## Cコードとの連携

詳しくは[Cとの相互運用](/docs/c3-lang/v0-8-6/ja/06-language-common/cinterop/)を参照してください。

**質問:** C3からC関数を呼び出すにはどうしますか？

**回答:** C関数の宣言をコピーし、`extern` を前置します。`fn` も付けてください。

たとえば `double test(int a, void* b)` がある場合は、C3コード側で `extern fn double test(CInt a, void* b)` と宣言すると呼び出せます。

**質問:** Cの関数やグローバルの名前がC3の命名規則に合わず、`extern fn` だけでは使えません。どうしますか？

**回答:** C3の規則に適合する名前を付け、`@cname` 属性で実際の外部名を指定します。たとえば `int *ABC(void *x)` は、C3では `extern fn int* abc(void* x) @cname("ABC")` と宣言できます。

`std::os` のモジュールに多数の例があります。

<a id="source-patterns"></a>

## パターン

**質問:** どのようなときにメソッドにし、どのようなときに独立した関数にしますか？

**回答:** C3の標準ライブラリでは、特定の型にだけ作用する場合を除いて、独立した関数を優先します。例外もありますが、`file.fprintf("Hello %s", name)` より `io::fprintf(file, "Hello %s", name)` のような形を選びます。独立した関数なら、多くの型で使えるよう拡張しやすい利点もあります。

**質問:** 標準ライブラリの命名規則にはどのようなものがありますか？

**回答:** 名前に `new` を含む関数やメソッドは通常、1回以上のメモリ確保を行い、アロケーターを任意の引数として受け取れます。`temp` を含むものは通常、一時アロケーターを使います。`free` メソッドは、その型に関連するすべてのメモリを解放します。`destroy` は `free` に似ていますが、ファイルハンドルのような他のリソースも解放することを示します。場合によっては `destroy` の代わりに `close` を使います。

関数名と変数名は `snake_case` で書きます。すべて小文字にし、単語を `_` で区切ります。

**質問:** オーバーロードしたメソッドはどのように作りますか？

**回答:** マクロメソッドで実現できます。

例として2つのメソッドを考えます。

```text
fn void Obj.func1(&self, String... args) @private {} // vaargs variant
fn void Obj.func2(&self, Foo* pf) @private {} // Foo pointer variant
```

次に、受け取った引数に応じて異なる呼び出しへコンパイルされるマクロメソッドを `Obj` 上に作ります。

```text
// The macro must be vararg, since the functions take different amount of arguments
macro void Obj.func(&self, ...)
{
    // Does it have a single argument of type 'Foo*'?
    $if $vaarg.len == 1 &&& $Typeof($vaarg[0]) == Foo*:
        // If so, dispatch to func2
        return self.func2($vaarg[0]);
    $else
        // Otherwise, dispatch all vaargs to func1
        return self.func1(...$vaarg);
    $endif
}
```

これで `obj.func("Abc", "Def")` と `obj.func(&my_foo)` の両方が使えます。`&&&` の動作は `&&` に似ていますが、右辺は遅延評価されます。この例では `$vaarg.len` が `1` の場合だけ右辺が検査されます。

<a id="source-platform-support"></a>

## プラットフォーム対応

**質問:** WASMはどのように使いますか？

**回答:** 原文の執筆時点では、WASM対応はかなり不完全です。

次のコマンドを試せます。

`compile --reloc=none --target wasm32 -g0 --link-libc=no --no-entry mywasm.c3`

初期化処理をすでに実行する環境へコンパイルする場合を除き、メインの処理の早い段階で `runtime::wasm_initialize()` を呼び出すか、JavaScriptなど外部から `_initialize()` として呼び出す必要があります。そうしないと、グローバルが正しく初期化されない場合があります。

この手順で `out.wasm` が生成されるはずです。ただし、原文の執筆時点ではWASMコード向けのCIがなく、実際の利用もほとんどないため、品質はまだ低い状態です。

開発チームはWASMできちんと動くようにしたいと考えています。WASM向けに何かを書いてみたい方は、C3開発チームに連絡してください。動作するまでサポートします。

**質問:** コンパイラーのフラグで条件付きコンパイルするにはどうしますか？

**回答:** コマンドラインの `-D SOME_FLAG` や、プロジェクトファイルの `features` キーで*機能フラグ*を渡せます。

**注:** 0.8.2以前では代わりに `$feature` を使います。

`$feat(FLAG_NAME)` または `@feat` を使って、フラグが有効かどうかを判定できます。

```text
int my_var @feat(USE_MY_VAR);

fn int test()
{
    $if $feat(USE_MY_VAR):
        return my_var;
    $else
        return 0;
    $endif
}
```

<a id="source-syntax-language-design"></a>

## 構文と言語設計

**質問:** C3はなぜ型名を大文字、関数名を小文字で始める必要があるのですか？

**回答:** Cの文法には曖昧さがあります。通常のコンパイラーでは、いわゆるレクサーハックを使います。構文解析を遅らせるなど、ほかの方法もあります。先読みするトークン数に上限を設けなければ、曖昧さを解消することもできます。

ただし、いずれの方法でも、ツールによるソースコードの正確な検索が難しくなります。C3では命名規則を文法の一部にしているため、1トークンの先読みで簡潔に解析できます。

**質問:** C3の命名規則を緩和できませんか？

命名規則は意味解析器が適用するという誤解があります。実際は、型とそれ以外の識別子を区別するための字句規則です。

Cの文法を1トークンの先読みで解析するには、この方法が必要です。ほかの方法では、これを回避するために大幅に複雑になり、多くの場合は今もCを上から順に解析することに依存します。

したがって、答えは明確に**いいえ**です。Cに似た文法を解析可能にする根本的な規則なので、緩和はできません。

C3はこの規則とともに `int a = 2;` を使い続けるか、`var a : int = 2;` のような別の変数宣言構文を採用することになります。後者では、宣言構文が構造体宣言やfor文などの形も大きく左右します。変更が広がり、Cを発展させた言語とは見なされなくなるため、採用できる案ではありません。

**質問:** クロージャーがなく、変数を捕捉しないラムダだけなのはなぜですか？

**回答:** クロージャーを使う場合、捕捉された変数の生存期間を追跡する必要があります。その管理は際限なく複雑になり得ます。RAIIやほかのメモリ管理手法を使わずにコードの安全性を保つのは難しい一方、変数を捕捉しないラムダは比較的安全です。

**質問:** もっと良い名前ではなく、なぜC3という名前なのですか？

**回答:** プログラミング言語に名前を付けるのは簡単ではありません。多くの言語の名前はあまり良いとは言えず、C3も最良の名前ではありませんが、これより良い案は出ていません。

**質問:** 静的メソッドがないのはなぜですか？

**回答:** 静的メソッドを設けると、モジュール内の独立した関数と、型の名前空間に置く関数のどちらを使うかという問題が生まれます。たとえばJavaは独立した関数を設けずに解決しています。C3は静的メソッドと静的変数を設けない設計を選んだので、多くの関数が型ではなくモジュールの一部になります。

**質問:** 後置本体を持つマクロが末尾に `;` を必要とするのはなぜですか？

```text
@test()
{
   // code
}; // <- Why is this needed?
```

**回答:** 後置本体のあるものを含め、マクロの呼び出しはすべて式です。マクロの末尾で文を終えられるようにすると、文法を大幅に複雑化しない限り曖昧になります。次が一例です。

```text
// How can the parser determine that the
// last `}` ends the expression? (And does it?)
int a = @test() {} + @test() {}
*b = 123;
// In comparison, the grammar for this is easy:
int a = @test() {} + @test() {};
*b = 123;
```

C3は文法の単純さを重視しています。そのため、この機能のために `;` を付けることは比較的小さな負担と判断しました。

**質問:** C3はなぜ「Result」ではなく「Optional」と呼ぶのですか？

**回答:** C3のオプショナルには、従来の「Maybe」と「Result」の両方の性質があります。Resultと同じように2種類の値を保持でき、オプショナルと同様に簡単に合成できます。Resultの場合、`Result<int, MyError>` と `Result<int, YourError>` は暗黙には合成できません。この点は、その種の型に対する言語の対応にも表れることがあります。

Maybeでは合成が簡単なので、言語によっては「オプショナルチェーン」が用意されています。C3はさらに、オプショナルを使った演算に暗黙のフラットマップを実装しています。

Resultや複数の戻り値では、エラー値の大きさが保証されないこともあります。C3ではオーバーヘッドを抑えるため、エラー値をポインターと同じ幅に定めています。

そのため、オプショナルを使うコストは、他の言語のMaybeや、真偽値を返す場合のコストと同程度です。

以上の理由で、オプショナルの用途はResultよりMaybeに近く、その用途を伝えやすい名前を選びました。

**質問:** C3にタグ付き共用体がないのはなぜですか？

**回答:** タグ付き共用体は有用ですが、C3に含めるとしたらどのような形にするかは引き続き議論されています。

詳しくは[このIssue](https://github.com/c3lang/c3c/issues/829)を参照してください。

**質問:** 配列の宣言の順序がCと逆なのはなぜですか？

**回答:** C3の型宣言では、最も内側の要素が左、最も外側の要素が右にあります。添字アクセスや参照外しを行うと、右端の部分が取り除かれます。

Cでは別の書き方を使います。`*` と `[]` は型に付けず、変数に対して展開される順序で付けます。原文の例 `int (*foo) x[4]` では、内側から参照を外して `int[4]` を得て、次に右側から添字でアクセスする、という順になります。この例から独立した型を取り出すと、整数4個の配列へのポインター `int(*)[4]` になります。

最も内側の型を左に置くC3では、`int[4]*` と宣言します。整数へのポインターを並べた配列へのポインターも `int*[4]*` と容易に表せます。配列が暗黙にポインターに変換されないC3では、この型も使われます。Cでは `int*(*)[4]` となり、`*` と `[]` のどちらの優先順位が高いかも考える必要があるので、一般的に読みづらいとされます。

C3では、変数を `List{int}[3] x` と宣言できます。これは `List{int}` を3つ持つ配列です。`x[1]` で配列の中央の `List{int}` が得られます。続けて `x[1][5]` のように添字 `[5]` を指定すると、そのリストの添字5の要素が得られます。

**質問:** C3が名前空間の区切りに `.` ではなく `::` を使うのはなぜですか？

**回答:** `.` は打ちやすく読みやすい一方、課題もあります。たとえば、完全な `std::io::file::open("foo.txt")` の代わりに `file::open("foo.txt")` と書けるC3のパス短縮は、名前空間が文法上区別できることで成り立っています。見た目を簡潔にするため `file.open("foo.txt")` に変えれば、常に `std.io.file.open("foo.txt")` と書くか、階層のないモジュールシステムへ変更する必要が生じます。

さらに、`.` を使うと、スコープ内に `file` モジュールと `file` 変数が両方ある場合に、`file.open("foo.txt")` のような式が曖昧になります。

<a id="source-choices-in-tooling"></a>

## ツールの設計

**質問:** 既定の `project.json` にコメントがあるのはなぜですか？

**回答:** 各項目の用途を利用者が理解しやすくするためです。この形式には `.json5` の方が適切ですが、多くのJSONパーサーはいずれにせよコメントを無視できます。ツールが改善されるにつれ、コメントは段階的に廃止する予定です。現在も、コマンドラインからプロジェクトファイルを操作できます。

**質問:** `project.json` でYAMLやTOMLなどではなくJSONを使うのはなぜですか？

**回答:** JSONのパーサーはほぼすべての言語で利用でき、自分でパーサーを書くことも比較的簡単です。

当初のC3はTOMLを使っていました。TOMLは人が設定を書くのに適した形式です。しかし、プロジェクトファイルは元の書式を厳密に保つ必要がなく、ツールで容易に生成・変更できることを重視したため、TOMLから移行しました。

ツールが手書きのTOMLを操作する場合、元の書式やコメントを維持することが期待され、ツールの実装者に負担がかかります。

**質問:** C3にパッケージマネージャーは追加されますか？

**回答:** C3のライブラリをアップロード・ダウンロードする標準APIを用意する予定があります。本格的な依存関係管理ツールにはせず、依存関係の使いすぎを抑えるため、自動取得に任せる代わりに、依存先を1件ずつダウンロードする形になります。

例として[この議論](https://github.com/c3lang/c3c/issues/2077)を参照してください。

<a id="source-cross-compiling-to-windows-from-linux"></a>

## LinuxからWindowsへのクロスコンパイル

**質問:** LinuxでC3プログラムをWindows向けにクロスコンパイルするにはどうしますか？

**回答:** C3コンパイラーではクロスコンパイル先のターゲットを指定できます。Windows向けには次のように指定します。

`c3c compile main.c3 --target windows-x64`

*この操作にはMSVC SDKのコンポーネントが必要です。c3cは、Windows向けのクロスコンパイルに必要なWindows SDKのファイルを含め、自動的にダウンロードして設定します。*

<a id="source-changes-from-c"></a>

## Cからの変更

**質問:** C3がローカル変数をゼロ初期化するのはなぜですか？

**回答:** 理由はいくつかあります。

- ゼロを初期状態とする設計では、変数、特に構造体をゼロ初期化するのが一般的です。既定でゼロ初期化すると、未初期化に起因する脆弱性を防げます。
- C3では初期化を必須にする案も検討しましたが、定型コードが大幅に増えます。
- ゼロ初期化を無効にする方法もあるため、必要に応じて性能への影響を避けられます。

**質問:** `const` 修飾子はなぜ削除されたのですか？

**回答:** constの一貫性を保つには、コード全体にconstを指定することになります。constは有用ですが、見かけほど強い保証を提供しません。

**質問:** 0777形式の8進数が削除されたのはなぜですか？

**回答:** Cの8進数の構文は、先頭にゼロを付けた10進数と見分けが付きにくいためです。C以外では、同じ表記で幅をそろえた10進数を表すこともあります。この曖昧な8進数の構文を取り除くと、Cで発生する分かりづらい数値の誤りを防げます。

**質問:** `goto` がないのはなぜですか？

**回答:** `goto` を `defer` やオプショナルの結果の暗黙の取り出しとうまく組み合わせるのは非常に困難です。コンパイラーの実装が難しくなる上、コードも理解しづらくなります。代替の制御構文を `defer` と組み合わせれば、一般的なコードでの `goto` の用途の多くをまかなえます。
