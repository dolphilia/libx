---
title: ジェネリクス
description: ジェネリックな宣言とその具体化
order: 31
categoryOrder: 7
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/generic-programming/generics.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

ジェネリクスを使うと、任意の型で動作するコードを作れます。

```text
// If the module section is generic,
// then all its declarations are as well
module my_module <Type>;

// Parameterized struct
struct MyStruct
{
    Type a, b;
}

// Parameterized function
fn Type square(Type t)
{
    return t * t;
}
```

個別のジェネリック宣言を使うと、次のように書き直せます。

```text
module my_module;

struct MyStruct <Type>
{
    Type a, b;
}

fn Type square(Type t) <Type>
{
    return t * t;
}
```

別名も個別のジェネリック宣言にできます。

```text
alias Pair<Type> = Type[2];
```

<a id="source-parameter-types"></a>

### パラメーターの種類

ジェネリックパラメーターには、型や `int`、`bool`、列挙型の定数を使えます。型のパラメーターは、通常の型の別名と同じように `Type` などと書きます。定数パラメーターは、定数の別名と同じように `MY_CONST` や `COUNT` などと書きます。

```text
// TypeA, TypeB, TypeC are generic parameters.
module vector <TypeA, TypeB, TypeC>;
```

次は、定数と型の両方でパラメーター化する例です。
```text
module custom_type <Type, VALUE>;

struct Example
{
    Type[VALUE] arr;
}
```

<a id="source-using-generic-parameters"></a>

### ジェネリックパラメーターを使う

ジェネリックな宣言の中では、パラメーターをスコープ内の型や定数の別名と同じように使います。

```text
module foo_test <Type1, MY_CONST>;

struct Foo
{
   Type1 a;
}

fn Type1 test(Type1 b, Foo* foo)
{
   return foo.a + b + MY_CONST;
}
```

<a id="source-using-generics"></a>

### ジェネリクスを使う

ジェネリックな関数や型を使うには、別名を定義するか、パラメーターを指定して直接使います。

```text
import foo_test;

alias FooFloat = Foo {float, 3};
alias test_float = foo_test::test {float, 3};

...

FooFloat f;
Foo{int, 3} g;

...

test_float(1.0, &f);
foo_test::test{int, 3} (1, &g);
```

<a id="source-generics-are-grouped"></a>

### ジェネリクスをまとめて具体化する

同じパラメーター化されたモジュールセクションのジェネリック宣言は、一緒に具体化されます。同じモジュールに、同一のパラメーターを持つ別のジェネリック宣言があれば、それも一緒に具体化されます。

```text
module abc <Test>;
// Belongs to generic 1
fn Test test1(Test a)
{
    return a + 1;
}

module abc;

// Belongs to generic 1
struct Foo <Test>
{
    Test a;
}

// Belongs to generic 1
fn Foo test2(Test b) <Test>
{
    return (Foo) { .a = b };
}

// Different parameter name, defines a new generic 2
fn Test2 test3(Test2 a) <Test2>
{
    return a * a;
}

fn void main()
{
    // This will instantiate Foo, test2 and test1, 
    // but not test3
    Foo{int} a;
}
```

<a id="source-generic-contracts"></a>

### ジェネリクスの契約

マクロと同様、任意の制約を追加して、コンパイルエラーを分かりやすくできます。

```text
<*
 @require $defined(TypeB b = 1, TypeC c = 1)
 @require $defined(TypeA a = (TypeB)1, TypeA a2 = (TypeC)1)
*>
module vector <TypeA, TypeB, TypeC>;

/* .. code  .. */
```

```text
alias test_function = vector::test_func {Bar, float, int};

// This would give the error
// --> Parameter(s) failed validation:
//     @require "$defined(TypeA a = (TypeB)1, TypeA a2 = (TypeC)1)" violated.
```

通常、型や識別子に付けた契約は組み合わされます。ジェネリック関数やマクロの契約は、組み合わされたジェネリック契約には引き継がれません。

```text
module foo;

<* @require Test::kind == TypeKind.SIGNED_INT *>
struct Foo <Test>
{
    Test a;
}

<* @require Test::size < 4 *>
fn Test testme(Test t) <Test>
{
    return t * 2;
}

fn void main()
{
    // This would trigger the generic contract, placed on Foo:
    // testme{float}(2.0f);
    // However this is fine, since
    // the function contract is not checked unless invoked:
    Foo{long} x;
}
```

<a id="source-methods-on-generic-types"></a>

### ジェネリック型のメソッド

ジェネリック型にメソッドを追加すると、その型から具体化したすべての型にメソッドが追加されます。このメソッドからは、型のジェネリックパラメーターを参照できます。

```text
module foo;

struct Foo <Type>
{
    Type a;
}

module bar;
import foo, std::io;

fn Type Foo.add(self, Type b) => self.a + b;

fn void main()
{
    Foo{int} f1 = { 3 };
    Foo{double} f2 = { 3.4 };
    io::printn(f1.add(5));
    io::printn(f2.add(5));
}
```

特定の具体化済みの型にだけメソッドを追加することもできます。その場合はジェネリックパラメーターを参照できません。

```text
module foo;
struct Foo <Type> { Type a; }

module bar;
import foo, std::io;

fn int Foo{int}.add(self, int b) => self.a + b;

// The below code would print "Error: 'Type' could not be found, did you spell it right?"
// fn Type Foo{int}.sub(self, Type b) => self.a - b; 

fn void main()
{
    Foo{int} f1 = { 3 };
    Foo{double} f2 = { 3.4 };
    io::printn(f1.add(5));
    // io::printn(f2.add(5)); ERROR - There is no field or method 'Foo{double}.add'
}
```
