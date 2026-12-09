---
title: コード例
description: C3の文、型、マクロ、ジェネリクス、標準ライブラリのコード例
order: 6
categoryOrder: 3
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-overview/examples.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-overview"></a>

## 概要

C3 の主な機能をコード例で確認できます。各機能の詳しい説明は、対応する節を参照してください。

題材や難易度の異なるサンプルプロジェクトとスクリプトは、[C3 コンパイラの resources/examples ディレクトリ](https://github.com/c3lang/c3c/tree/master/resources/examples)にあります。

<a id="source-if-statement"></a>

## if 文

```text
fn void if_example(int a)
{
    if (a > 0)
    {
        // ..
    }
    else
    {
        // ..
    }
}
```

<a id="source-for-loop"></a>

## for ループ

```text
fn void example_for()
{
    // the for-loop is the same as C99.
    for (int i = 0; i < 10; i++)
    {
        io::printfn("%d", i);
    }

    // also equal
    for (;;)
    {
        // ..
    }
}
```

<a id="source-foreach-loop"></a>

## foreach ループ

```text
// Prints the values in the slice.
fn void example_foreach(float[] values)
{
    foreach (index, value : values)
    {
        io::printfn("%d: %f", index, value);
    }
}

// Updates each value in the slice
// by multiplying it by 2.
fn void example_foreach_by_ref(float[] values)
{
    foreach (&value : values)
    {
        *value *= 2;
    }
}
```

<a id="source-while-loop"></a>

## while ループ

```text
fn void example_while()
{
    // again exactly the same as C
    int a = 10;
    while (a > 0)
    {
        a--;
    }

    // Declaration
    while (Point* p = getPoint())
    {
        // ..
    }
}
```

<a id="source-enum-and-switch"></a>

## 列挙型と switch

`switch` の各 `case` にはスコープがあり、暗黙の `break` が入ります。次の分岐へ進むには `nextcase` を明示するか、値をコンマで区切ってまとめます。

```text
enum Height : uint
{
    LOW,
    MEDIUM,
    HIGH,
}

fn void demo_enum(Height h)
{
    switch (h)
    {
        case LOW:
        case MEDIUM:
            io::printn("Not high");
            // Implicit break.
        case HIGH:
            io::printn("High");
    }

    // This also works
    switch (h)
    {
        case LOW:
        case MEDIUM:
            io::printn("Not high");
            // Implicit break.
        case Height.HIGH:
            io::printn("High");
    }

    // Completely empty cases are not allowed.
    switch (h)
    {
        case LOW:
            break; // Explicit break required, since switches can't be empty.
        case MEDIUM:
            io::printn("Medium");
        case HIGH:
            break;
    }

    // special checking of switching on enum types
    switch (h)
    {
        case LOW:
        case MEDIUM:
        case HIGH:
            break;
        default:    // warning: default label in switch which covers all enumeration value
            break;
    }

    // Using "nextcase" will fallthrough to the next case statement,
    // and each case statement starts its own scope.
    switch (h)
    {
        case LOW:
            int a = 1;
            io::printn("A");
            nextcase;
        case MEDIUM:
            int a = 2;
            io::printn("B");
            nextcase;
        case HIGH:
            // a is not defined here
            io::printn("C");
    }
}
```

列挙値には常に列挙型が名前空間として付きます。

列挙型にはリフレクション用のプロパティがあります。`values` はすべての列挙値の配列、`len` は列挙値の数、`inner` は格納に使う型を返します。`names` はすべての列挙値の名前を配列で返し、`members` は列挙型に付随する値を参照するメンバーの一覧を返します。`lookup_field(field_name, value)` は、指定したフィールドの値から列挙値を検索します。

```text
enum State : uint
{
    START,
    STOP,
}

State start = State::values[0];
sz enums = State::len;   // 2
String[] names = State::names; // [ "START", "STOP" ]
```

<a id="source-duffs-device"></a>

### Duff's Device

`nextcase` を使って Duff's Device を実装できます。

```text
fn void duff(int* to, int* from, int count)
{
    int n = (count + 7) / 8;
    switch (count % 8)
    {
        case 0: *to++ = *from++; nextcase;
        case 7: *to++ = *from++; nextcase;
        case 6: *to++ = *from++; nextcase;
        case 5: *to++ = *from++; nextcase;
        case 4: *to++ = *from++; nextcase;
        case 3: *to++ = *from++; nextcase;
        case 2: *to++ = *from++; nextcase;
        case 1: *to++ = *from++; if (--n > 0) nextcase 0;
    }
}
```

<a id="source-defer"></a>

## defer

`defer` はスコープを抜けるときに実行されます。

```text
fn void test(int x)
{
    defer io::printn();
    defer io::print("A");
    if (x == 1) return;
    {
        defer io::print("B");
        if (x == 0) return;
    }
    io::print("!");
}

fn void main()
{
    test(1); // Prints "A"
    test(0); // Prints "BA"
    test(10); // Prints "B!A"
}
```

エラーを返した場合にだけ別の後処理を実行するには、`defer` の直後に `catch` を書きます。同様に、スコープを正常に抜けた場合にだけ実行するには `defer try` を使います。

```text
fn void? test(int x)
{
    defer io::printn("");
    defer io::print("A");
    defer try io::print("X");
    defer catch io::print("B");
    defer (catch err) io::printf("%s", err);
    if (x == 1) return NOT_FOUND~;
    io::print("!");
}

fn void main()
{
    (void)test(0); // Prints "!XA"
    (void)test(1); // Prints "builtin::NOT_FOUNDBA" and returns a NOT_FOUND
    // Note that we need to use (void) to explicitly discard the Optional result.
}
```

<a id="source-struct-types"></a>

## 構造体型

```text
alias Callback = fn int(char c);

enum Status : int
{
    IDLE,
    BUSY,
    DONE,
}

struct MyData
{
    char* name;
    Callback open;
    Callback close;
    Status status;

    // named sub-structs (x.other.value)
    struct other
    {
        int value;
        int status;   // ok, no name clash with other status
    }

    // anonymous sub-structs (x.value)
    struct
    {
        int value;
        int status;   // error, name clash with other status in MyData
    }

    // anonymous union (x.person)
    union
    {
        Person* person;
        Company* company;
    }

    // named sub-unions (x.either.this)
    union either
    {
        int this;
        bool  or;
        char* that;
    }
}
```

<a id="source-function-pointers"></a>

## 関数ポインター

```text
module demo;

alias Callback = fn int(char* text, int value);

fn int my_callback(char* text, int value)
{
    return 0;
}

Callback cb = &my_callback;

fn void example_cb()
{
    int result = cb("demo", 123);
    // ..
}
```

<a id="source-error-handling"></a>

## エラー処理

エラー処理には、型に接尾辞 `?` を付けた Optional を使います。Optional 型の変数には、通常の値か `fault` 値のいずれかが入ります。

```text
excuse DIVISION_BY_ZERO;

fn double? divide(int a, int b)
{
    // We return an optional result of type DIVISION_BY_ZERO
    // when b is zero.
    if (b == 0) return DIVISION_BY_ZERO~;
    return (double)a / (double)b;
}

// Re-returning an optional result uses "!" suffix
fn void? test_may_fail()
{
    divide(foo(), bar())!;
}

fn void main()
{
    // ratio is an optional result.
    double? ratio = divide(foo(), bar());

    // Handle the optional result value if it exists.
    if (catch err = ratio)
    {
        switch (err)
        {
            case DIVISION_BY_ZERO:
                io::printn("Division by zero");
                return;
            default:
                io::printn("Unexpected error!");
                return;
        }
    }
    // Flow typing makes "ratio"
    // have the plain type 'double' here.
    io::printfn("Ratio was %f", ratio);
}
```

```text
fn void print_file(String filename)
{
    String? file = (String)file::load_temp(filename);

    // The following function is not called on error,
    // so we must explicitly discard it with a void cast.
    (void)io::printfn("Loaded %s and got:%s", filename, file);

    if (catch err = file)
    {
        switch(err)
        {
            case io::FILE_NOT_FOUND:
                io::printfn("I could not find the file %s", filename);
            default:
                io::printfn("Could not load %s.", filename);
        }
    }
}

// Note that the above is only illustrating how Optionals may skip
// call invocation. A more normal implementation would be:

fn void print_file2(String filename)
{
    String? file = (String)file::load_temp(filename);

    if (catch err = file)
    {
        // Print the error
        io::printfn("Failed to load %s: %s", filename, err);
        // We return, so that below 'file' will be unwrapped.
        return;
    }
    // No need for a void cast here, 'file' is unwrapped to 'String'.
    io::printfn("Loaded %s and got:\n%s", filename, file);
}
```

詳しくは [Optional とエラー処理](/docs/c3-lang/v0-8-6/ja/06-language-common/optionals-essential/#source-what-is-an-optional)を参照してください。

<a id="source-contracts"></a>

## 契約

事前条件と事後条件は、設定に応じてアサーションとしてコンパイルされ、最適化にも役立ちます。

```text
<*
 @param foo : "the number of foos"
 @require foo > 0, foo < 1000
 @return "number of foos x 10"
 @ensure return < 10000, return > 0
*>
fn int test_foo(int foo)
{
    return foo * 10;
}

<*
 @param array : "the array to test"
 @param length : "length of the array"
 @require length > 0
*>
fn int get_last_element(int* array, int length)
{
    return array[length - 1];
}
```

詳しくは[契約](/docs/c3-lang/v0-8-6/ja/06-language-common/contracts/)を参照してください。

<a id="source-type-methods"></a>

## 型のメソッド

型を関数の名前空間にすると、ドット記法で呼び出せます。

```text
struct Foo
{
    int i;
}

fn void Foo.next(Foo* this)
{
    if (this) this.i++;
}

fn void test()
{
    Foo foo = { 2 };
    foo.next();
    foo.next();
    // Prints 4
    io::printfn("%d", foo.i);
}
```

<a id="source-macros"></a>

## マクロ

マクロの引数はその場で評価できます。

```text
macro foo(a, b)
{
    return a(b);
}

fn int square(int x)
{
    return x * x;
}

fn int test()
{
    int a = 2;
    int b = 3;
    return foo(&square, 2) + a + b; // 9
    // return foo(square, 2) + a + b;
    // Error: function should be followed by (...) or prefixed by &.
}
```

引数の評価を遅らせることもできます。この場合、`#var` の構文によって引数の式を展開先に複製します。

```text
macro @foo(#a, b, #c)
{
    #c = #a(b) * b;
}

macro @foo2(#a)
{
    return #a * #a;
}

fn int square(int x)
{
    return x * x;
}

fn int test1()
{
    int a = 2;
    int b = 3;
    @foo(square, a + 1, b);
    return b; // 27
}

fn int printme(int a)
{
    io::printn(a);
    return a;
}

fn int test2()
{
    return @foo2(printme(2)); // Returns 4 and prints "2" twice.
}
```

事前条件を使うと、マクロのエラーを分かりやすくできます。

```text
<*
 @param x : "value to square"
 @require types::is_numerical($Typeof(x)) : "cannot multiply"
*>
macro square(x)
{
    return x * x;
}

fn void test()
{
    square("hello"); // Error: cannot multiply "hello"
    int a = 1;
    square(&a); // Error: cannot multiply '&a'
}
```

詳しくは[マクロ](/docs/c3-lang/v0-8-6/ja/07-generic-programming/macros/)を参照してください。

<a id="source-compile-time-reflection-execution"></a>

### コンパイル時のリフレクションと実行

コンパイル時に型情報へアクセスし、値を順に処理できます。

```text
import std::io;

struct Foo
{
    int a;
    double b;
    int* ptr;
}

macro print_fields($Type)
{
    $foreach $field : $Type::members:
        io::printfn("Field %s, offset: %s, size: %s, type: %s",
                $field.name, $field.offset, $field.size, $field.type.name);
    $endforeach
}


fn void main()
{
    print_fields(Foo);
}
```

x64 では次のように出力されます。

```text
Field a, offset: 0, size: 4, type: int
Field b, offset: 8, size: 8, type: double
Field ptr, offset: 16, size: 8, type: int*
```

<a id="source-compile-time-execution"></a>

### コンパイル時実行

コンパイル時変数だけを使うマクロは、すべてコンパイル時に評価されます。

```text
macro long fib(long $n)
{
    $if $n <= 1:
        return $n;
    $else
        return fib($n - 1) + fib($n - 2);
    $endif
}

const long FIB19 = fib(19);
// Same as const long FIB19 = 4181;
```

> **注記**
>
> C3 のマクロは C プリプロセッサのマクロを置き換えるために設計されています。定数畳み込みによるコンパイル時評価を加えることで、IDE で扱いやすい、範囲を限定したコンパイル時実行が可能になります。
>
> 一方、コンパイル時に複雑なコードを生成する場合は、`$exec` などで外部スクリプトを使ってコードを生成することを推奨します。

詳しくは[コンパイル時実行](/docs/c3-lang/v0-8-6/ja/07-generic-programming/compiletime/)を参照してください。

<a id="source-operator-overloading"></a>

## 演算子オーバーロード

```text
struct Vec2
{
    int x, y;
}

fn Vec2 Vec2.add(self, Vec2 other) @operator(+)
{
    return { self.x + other.x, self.y + other.y };
}

fn Vec2 Vec2.sub(self, Vec2 other) @operator(-)
{
    return { self.x - other.x, self.y - other.y };
}

fn void main()
{
    Vec2 v1 = { 1, 2 };
    Vec2 v2 = { 100, 4 };
    Vec2 v3 = v1 + v2;    // v3 = { 101, 6 }
}
```

詳しくは[演算子オーバーロード](/docs/c3-lang/v0-8-6/ja/07-generic-programming/operator-overloading/)を参照してください。

<a id="source-generics"></a>

## ジェネリクス

宣言をジェネリックにできます。

```text
module stack;

struct Stack <Type>
{
    sz capacity;
    sz size;
    Type* elems;
}


fn void Stack.push(Stack* this, Type element)
{
    if (this.capacity == this.size)
    {
        this.capacity = this.capacity ? this.capacity * 2 : 16;
        this.elems = realloc(this.elems, Type::size * this.capacity);
    }
    this.elems[this.size++] = element;
}

fn Type Stack.pop(Stack* this)
{
    assert(this.size > 0);
    return this.elems[--this.size];
}

fn bool Stack.empty(Stack* this)
{
    return !this.size;
}
```

次のように動作を確認できます。

```text
alias IntStack = Stack{int};

fn void test()
{
    IntStack stack;
    stack.push(1);
    stack.push(2);
    // Prints pop: 2
    io::printfn("pop: %d", stack.pop());
    // Prints pop: 1
    io::printfn("pop: %d", stack.pop());

    Stack {double} dstack;
    dstack.push(2.3);
    dstack.push(3.141);
    dstack.push(1.1235);
    // Prints pop: 1.1235
    io::printfn("pop: %f", dstack.pop());
}
```

詳しくは[ジェネリクス](/docs/c3-lang/v0-8-6/ja/07-generic-programming/generics/)を参照してください。

<a id="source-dynamic-calls"></a>

## 動的呼び出し

インターフェースを介した実行時の動的ディスパッチの例です。

```text
import std::io;

// Define a dynamic interface
interface MyName
{
    fn String myname();
}

struct Bob (MyName) { int x; }

// Required implementation as Bob implements MyName
fn String Bob.myname(Bob*) @dynamic { return "I am Bob!"; }

// Ad hoc implementation
fn String int.myname(int*) @dynamic { return "I am int!"; }

fn void whoareyou(any a)
{
    MyName b = (MyName)a;
    if (!&b.myname)
    {
        io::printn("I don't know who I am.");
        return;
    }
    io::printn(b.myname());
}

fn void main()
{
    int i = 1;
    double d = 1.0;
    Bob bob;

    any a = &i;
    whoareyou(a);
    a = &d;
    whoareyou(a);
    a = &bob;
    whoareyou(a);
}
```

詳しくは[動的呼び出し](/docs/c3-lang/v0-8-6/ja/07-generic-programming/anyinterfaces/)を参照してください。

<a id="source-classic-text-games"></a>

## 定番のテキストゲーム

C3 の機能と標準ライブラリを使った、簡単なテキストゲームを2つ紹介します。

<a id="source-guess-a-number"></a>

### 数当て

```text
import std::io, std::math::random;

fn int main()
{
    int secret = rand(20) + 1;
    int tries = 6;

    // game loop
    while OUTER: (true)
    {
        io::printfn("Enter a guess between 1 and 20, "
                    "%d tries remaining", tries);

        int? guess = io::treadline().to_int();
        if (catch err = guess)
        {
            if (err == io::EOF) return 1; // Prevent infinite loop
            io::printn("That wasn't a valid number, try again.");
            continue;
        }

        switch
        {
            case guess < secret: io::printn("Too Small");
            case guess > secret: io::printn("Too Large");
            default: io::printn("You Win!"); break OUTER;
        }
        if (--tries == 0)
        {
            io::printfn("Game Over - the number was %s", secret);
            break;
        }
    }
    io::printn("Thank you for playing!");
    return 0;
}
```

<a id="source-rock-paper-scissors"></a>

### じゃんけん

```text
import std::io, std::math::random;

enum Action : (String abbrev, String full)
{
    ROCK { "r", "Rock" },
    PAPER { "p", "Paper" },
    SCISSORS { "s", "Scissors" },
}

const ROUNDS = 3;

fn int main()
{
    int p_score;
    int c_score;
    int rounds = ROUNDS;

    io::printfn("Let's play Rock-Paper-Scissors!");
    while (rounds > 0)
    {
        io::printfn("Best out of %d, %d rounds remaining. ", ROUNDS, rounds);
        io::printn("What is your guess? [r]ock, [p]aper, or [s]cissors?");

        Action guess;
        while (true)
        {
            String? s = io::treadline();
            if (catch s) return 1;

            if (try current_guess = Action::lookup_field(abbrev, s))
            {
                guess = current_guess;
                break;
            }
            io::printn("input invalid.");
        }

        io::printfn("Player: %s", guess.full);

        Action comp = Action::from_ordinal(rand(3));
        io::printfn("Computer: %s", comp.full);

        switch
        {
            case comp == ROCK && guess == SCISSORS:
            case comp == SCISSORS && guess == PAPER:
            case comp == PAPER && guess == ROCK:
                 io::printn("Computer Score!");
                 c_score++;
                 rounds--;
            case guess == ROCK && comp == SCISSORS:
            case guess == SCISSORS && comp == PAPER:
            case guess == PAPER && comp == ROCK:
                io::printn("Player Score!");
                p_score++;
                rounds--;
            default:
                io::printn("Tie!");
        }
        io::printfn("Score: Player: %d, Computer: %d", p_score, c_score);
    }

    switch
    {
        case p_score < c_score: io::printn("COMPUTER WINS GAME!");
        case p_score > c_score: io::printn("PLAYER WINS GAME!");
        default:                io::printn("GAME TIED!");
    }
    io::printn("Thank you for playing.");
    return 0;
}
```
