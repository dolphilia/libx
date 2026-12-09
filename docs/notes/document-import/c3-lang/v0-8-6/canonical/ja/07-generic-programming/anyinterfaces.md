---
title: インターフェースと any 型
description: any 型とインターフェースを使った実行時の多態性
order: 35
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/anyinterfaces.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-working-with-the-type-of-any-at-runtime"></a>

## 実行時に `any` の型を扱う

マクロが適さない場面で、実行時に多態的に動作するコードを書くには `any` 型の使用が推奨されます。型情報の付いた `void*` と考えることができます。

任意のポインターを代入すると `any` を作れます。そのポインターが指す型の `typeid` は、`any` の `type` フィールドから取得できます。

通常の `switch` で、`typeid` に応じて分岐できます。

```text
switch (my_any.type)
{
    case Foo::typeid:
        ...
    case Bar: // ::typeid can be elided
        ...
}
```

`any` のポインターを手動で作る場合は、通常 `any_make` 関数を使います。`any_make(ptr, type)` は、`ptr` を指し、`type` を `typeid` とする `any` を作ります。

実行時の `typeid` を取得できるため、`my_any.type.size` のように、実行時に利用できる `typeid` のプロパティを調べられます。格納先の型の詳細が分からなくても、そのデータをさまざまに操作できます。

次の例ではデータを複製し、変数 `any_copy` に格納します。
```text
void* data = malloc(a.type.size);
mem::copy(data, a.ptr, a.type.size);
any any_copy = any_make(data, a.type);
```

<a id="source-variable-argument-functions-with-implicit-any"></a>

## 暗黙の `any` を使う可変長引数の関数

通常の型付き可変長引数には、`fn void abc(int x, double... args)` のように 1 種類の型だけを使えます。複数の型の可変長引数を受け取るには `any` を使えます。次の 2 種類があります。

<a id="source-explicit-any-vararg-functions"></a>

### 明示的な `any` を使う可変長引数の関数

この種類の関数は `fn void vaargfn(int x, any... args)` のように宣言します。`any` に渡せるのはポインターだけなので、`vaargfn(2, &b, &&3.0)` のように引数を明示的にポインターにする必要があります。

この記法ではポインターであることが明確ですが、暗黙の可変長引数の方が簡潔に書ける場合があります。

<a id="source-implicit-any-vararg-functions"></a>

### 暗黙の `any` を使う可変長引数の関数

暗黙の `any` の可変長引数を取る関数は `fn void vaanyfn(int x, args...)` のように宣言します。この関数を呼ぶと、引数の値のアドレスが暗黙に取得されます。たとえば `vaanyfn(2, b, 3.0)` で実際に渡されるのは `&b` と `&&3.0` です。

値が暗黙に参照渡しされるため、この方法で渡された値を*変更しない*ように注意します。変更すると、呼び出し側の期待に反する動作になる可能性が高くなります。

<a id="source-interfaces"></a>

## インターフェース

静的型付けのオブジェクト指向言語の多くは、仮想関数テーブル（vtable）を使って拡張性を実装します。C と C3 でも、関数ポインターのリストへのポインターとデータを持つ構造体を渡すことで、同じ仕組みを模倣できます。

これは効率的で最適な解決策となることも多い一方、コードに一定の前提を課し、時間が経つにつれてインターフェースを変更しにくくなります。

別の方法として、Objective-C などの言語では動的に型付けされたオブジェクトにメッセージを送ります。目的の機能が使えるかどうかも、実行時に照会できます。

C3 は、`any` 型を基盤にした*インターフェース*で、後者の機能を提供します。

<a id="source-defining-an-interface"></a>

### インターフェースを定義する

最初に、インターフェースを定義します。

```text
interface MyName
{
    fn String myname();
}
```

`myname` はメソッドとして動作しますが、所属する型を指定せずに宣言します。通常のメソッドと異なり、最初の `self` 引数は省きます。

<a id="source-implementing-the-interface"></a>

### インターフェースを実装する

型がインターフェースを実装することを宣言するには、型名の後ろにインターフェースを追加します。

```text
struct Baz (MyName)
{
    int x;
}

// Note how the first argument differs from the interface.
fn String Baz.myname(Baz* self) @dynamic
{
    return "I am Baz!";
}
```

インターフェースを宣言した型がメソッドを実装していなければ、コンパイルエラーになります。`struct Foo (VeryOptional, MyName) { ... }` のように、丸括弧内にまとめて指定すれば、複数のインターフェースを実装できます。

インターフェースの実装を宣言できるのはユーザー定義型だけです。既存の型でインターフェースを実装することもできますが、その場合はコンパイル時の検査がありません。

標準ライブラリのインターフェースの 1 つに、`to_format` と `to_constant_string` を持つ `Printable` があります。上の構造体に実装すると、たとえば次のようになります。

```text
fn sz? Baz.to_format(&self, Formatter* f) @dynamic
{
    return f.printf("Baz(%d)", self.x);
}
```

<a id="source-dynamic-methods"></a>

### `@dynamic` メソッド

インターフェースを実装するメソッドには `@dynamic` を付ける必要があります。型が特定のインターフェースの実装を宣言して*いない*場合でも、メソッドに `@dynamic` を付けられます。たとえば、次のように書けます。

```text
// This will make "int" satisfy the MyName interface
fn String int.myname(int*) @dynamic
{
    return "I am int!";
}
```

`@dynamic` メソッドへの参照は実行時のコードに保持されます。実行時に検索し、`any` 型から呼び出すこともできます。

<a id="source-referring-to-an-interface-by-pointer"></a>

### ポインターでインターフェースを参照する

`MyName` のようなインターフェースと `any` は、双方向にキャストできます。インターフェースへ暗黙に変換できるのは、そのインターフェースを完全に実装した型だけです。

次に例を示します。

```text
Baz b = { 1 };
double d = 0.5;
int i = 3;
MyName a = &b;          // Valid, Baz implements MyName.
// MyName c = &d;       // Error, double does not implement MyName.
MyName c = (MyName)&d;  // Would break at runtime as double doesn't implement MyName
// MyName z = &i;       // Error, implicit conversion because int doesn't explicitly implement it.
MyName z = (MyName)&i;  // Explicit conversion works and is safe at runtime if int implements "myname"
```

<a id="source-calling-dynamic-methods"></a>

### 動的メソッドを呼び出す

インターフェースを実装するメソッドは、通常のメソッドと同じように、直接呼び出せば通常の関数呼び出しになります。これらのメソッドはインターフェース経由でも呼び出せます。

```text
fn void whoareyou(MyName a)
{
    io::printn(a.myname());
}
```

任意実装のメソッドを呼び出す前には、実装されているかを確認します。

```text
interface VeryOptional
{
    fn void do_something(int x, void* ptr) @optional;
}

fn void do_something(VeryOptional z)
{
    if (&z.do_something)
    {
        z.do_something(1, null);
    }
}
```

まず、その値にメソッドが存在するかを調べます。存在すれば実行します。

次の例では、`any` に対してメソッドを調べ、型に応じて対応する関数を呼び出します。

```text
fn void whoareyou2(any a)
{
    MyName b = (MyName)a;
    // Query if the function exists
    if (!&b.myname)
    {
        io::printn("I don't know who I am.");
        return;
    }
    // Dynamically call the function
    io::printn(b.myname());
}

fn void main()
{
    int i;
    double d;
    Baz baz;

    any a = &i;
    whoareyou2(a); // Prints "I am int!"
    a = &d;
    whoareyou2(a); // Prints "I don't know who I am."
    a = &baz;
    whoareyou2(a); // Prints "I am Baz!"
}
```

<a id="source-subtype-inheritance"></a>

### サブタイプへの継承

`inline` メンバーを持つ `struct` や `inline` で宣言した `typedef` は、親の動的メソッドを継承します。`inline` の列挙型にはこの継承は適用されません。

```text
struct BazChild
{
    inline Baz b;
    int x;
}

fn void main()
{
    BazChild bp;
    any a = &bp;
    whoareyou2(a); // Prints "I am Baz!"
}
```

<a id="source-reflection-invocation"></a>

### リフレクションによる呼び出し

*この機能は未実装で、構文が変わる可能性があります。*

`@dynamic` 関数を名前で取得して呼び出すための機能です。

```text
alias VoidMethodFn = fn void(void*);

fn void int.test_something(&self) @dynamic
{
    io::printfn("Testing: %d", *self);
}

fn void main()
{
    int z = 321;
    any a = &z;
    VoidMethodFn test_func = a.reflect("test_something");
    test_func(a); // Will print "Testing: 321"
}
```

この機能を使うと、メソッドを実行時に結び付けられます。
