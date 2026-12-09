---
title: 演算子のオーバーロード
description: コンテナーと数値型の演算子を定義する
order: 36
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/operator-overloading.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

C3 の演算子オーバーロードは、コンテナーの操作や数値型の作成に使えます。

<a id="source-overloads-for-containers"></a>

## コンテナー向けのオーバーロード

<a id="source-element-at-operator"></a>

### 要素を取得する演算子 `[]`

`[]` を実装すると、その型に対して `my_type[<値>]` と書けます。

```text
struct Foo
{
    double[] x;
}

fn double Foo.get(&self, sz i) @operator([])
{
    return self.x[i];
}
```

引数には、文字列など任意の型を指定できます。

```text
fn double Bar.get(&self, String str) @operator([])
{
    return self.get_val_by_key(str);
}
```

`[]` のオーバーロードは 1 つだけ定義できます。

<a id="source-element-ref-operator"></a>

### 要素への参照を取得する演算子 `&[]`

`&[]` は `[]` に似ており、`&my_type[<値>]` に対して要素への参照を返します。参照の取得方法は `[]` による値の取得と異なる場合があります。このオーバーロードを定義していなければ、`&my_type[<値>]` は構文エラーになります。

```text
fn double* Foo.get_ref(&self, sz i) @operator(&[])
{
    return &self.x[i];
}
```

<a id="source-element-set-operator"></a>

### 要素に代入する演算子 `[]=`

これは `[]` に対応する代入用の演算子です。`my_type[<添字>] = <値>` と書いて要素を設定できます。

```text
fn void Foo.set(&self, sz i, double new_val) @operator([]=)
{
    self.x[i] = new_val;
}
```

<a id="source-len-operator"></a>

### `len` 演算子

ここまでのオーバーロードと異なり、`len` 演算子は一連の `[]` 演算子の機能を補います。添字が整数なら、末尾から数える構文を使い、`my_type[^1]` のように最後の要素を取得できます。

<a id="source-enabling-foreach"></a>

### `foreach` を使えるようにする

`foreach(d : foo)` のように、型を `foreach` で使うには、少なくとも `[]`（`@operator([])`）と `len`（`@operator(len)`）をオーバーロードするメソッドが必要です。`&[]` も実装すれば、`foreach(double* &d : foo)` のような参照による反復ができます。

```text
fn double Foo.get(&self, sz i) @operator([])
{
    return self.x[i];
}

fn sz Foo.len(&self) @operator(len)
{
    return self.x.len;
}

fn void test(Foo f)
{
    // Print all elements in f
    foreach (d : f)
    {
        io::printfn("%f", d);
    }
}
```

<a id="source-operator-overloading-for-numerical-types"></a>

## 数値型の演算子オーバーロード

`+ - * / %`、単項のマイナスとプラス、ビット演算子 `^ | &` および `<< >>` は、数値型に対してオーバーロードできます。これらのオーバーロードはユーザー定義型に限られます。

<a id="source-symmetric-and-reverse-operators"></a>

### 対称演算子と逆順の演算子

数値型には、対称演算子を定義する `@operator_s` と、逆順の演算子を定義する `@operator_r` が使えます。

これらを使えるのは、両オペランドの型が異なる場合だけです。たとえば `Complex` 型の複素数と `double` の間の `+` は、次のように定義できます。

```text
macro Complex Complex.add_double(self, double d) @operator_s(+)
{
    return self.add(complex_from_real(d));
}
```

この例は `Complex + double` と `double + Complex` の両方に一致します。引数の評価順は式を記述した順序に従うため、`get_double() + get_complex()` は常に左から右に評価します。

`@operator_r` は、演算が対称でない場合に役立ちます。

```text
macro Complex Complex.double_sub_this(self, double d) @operator_r(-)
{
    return complex_from_real(d).sub(self);
}
```

この例では `double - Complex` を定義します。`Complex - double` はこの定義の対象外です。

<a id="source-resolving-overloads"></a>

### オーバーロードの解決

2 つ以上のオペランドを取る数値演算子は、オペランドの型ごとにオーバーロードを定義できます。たとえば `Complex + int` と `Complex + double` に別々の `+` を定義できます。

`Complex + int` が定義されていなければ、整数値は通常の変換規則に従い、暗黙に `double` に変換されます。

厳密には、次の手順で解決します。

1. 第 2 引数に完全に一致するものがあれば、それを選びます。
2. 第 2 引数を暗黙に変換して一致するものを調べます。一致が 1 つだけなら、それを選びます。複数が一致すると曖昧な演算となり、エラーになります。

```text
struct Foo
{
    float a;
}

fn Foo Foo.minus_float(self, float f) @operator(-) => { .a = self.a - f };
fn Foo Foo.minus_double(self, double d) @operator(-) => { .a = self.a - d };

fn void main()
{
    Foo x = { 1.0f };
    Foo y = { 2.2f };
    Foo zf = x - 2.0f; // Uses Foo.minus_float
    Foo zi = x - 2;    // ERROR: Ambiguous, implicitly cast value matches both overloads.
}

```
<a id="source-bitstructs-and-bit-operations"></a>

### ビット構造体とビット演算

ビット構造体には `^ & |` が組み込みで定義されているため、これらの演算子をオーバーロードすることはできません。

<a id="source-combined-assignment-operators"></a>

### 複合代入演算子

型に `+` を定義すると `+=` も定義されます。他の演算子も同様です。複合代入の場合を最適化するために、複合代入演算子を明示的に上書きすることもできます。

```text
struct Foo
{
    int a;
}

fn Foo Foo.add(self, Foo other) @operator(+) => { .a = self.a + other.a };
fn Foo Foo.add_self(&self, Foo other) @operator(+=)
{
    self.a += other.a;
    return *self;
}

fn void main()
{
    Foo x = { 1 };
    Foo y = { 2 };
    Foo z = x + y; // Uses Foo.add
    x += y;        // Uses Foo.add_self
}
```

<a id="source-operator-overloading-for"></a>

## `==` のオーバーロード

算術演算子と同じく、`==` をオーバーロードできるのはユーザー定義型だけです。

<a id="source-operator-overloading-for_1"></a>

## `<` のオーバーロード

`<` と `==` を実装すると、その型で `< <= == != >= >` のすべての比較演算が使えます。

> **注記**
>
>
> **注意点**
>
> 演算子のオーバーロードは、組み込み型に対する演算子と同じ意味になるように実装してください。たとえば `+` は加算に使います。連結には使いません。`<<` はビットを左にシフトするために使います。配列への値の追加や `stdout` への出力には使いません。
>
> 演算子に期待される動作を変えてしまうと、便利な機能であっても敬遠されます。期待どおりのオーバーロードはコードを明快で読みやすくします。期待に反する使い方はコードを分かりにくくし、読み取りや理解、安全な共有や再利用を難しくします。コーディングスタイルとして望ましくありません。
