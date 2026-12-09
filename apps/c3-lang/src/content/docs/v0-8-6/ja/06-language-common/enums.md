---
title: 列挙型
description: C3 の列挙型の仕組み
order: 19
categoryOrder: 6
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/language-common/enums.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

<a id="source-enums"></a>

## 列挙型

列挙型は次の構文で定義します。

```text
enum State : int
{
    WAITING,
    RUNNING,
    TERMINATED
}

// Access enum values via:
State current_state = WAITING; // or '= State.WAITING' 
```

`State` のような列挙型は C++ の `enum class` と同じく、既定で独立した名前空間を持ちます。メンバーを参照するときは、`State.WAITING` のように `enum` の名前を指定します。

標準の列挙型は、ゼロから始まる欠番のない序数に対応します。値が連続しない列挙型については [constset](#source-constset) を参照してください。ビットマスクとして使う列挙型を作りたい場合は、[ビット構造体](/docs/c3-lang/v0-8-6/ja/06-language-common/bitstructs/#source-bitstructs-as-bit-masks)の利用も検討できます。

<a id="source-enum-associated-values"></a>

### 列挙型の関連値

列挙型の各値には 1 つ以上の静的な値を関連付けることができます。
```text
enum State : int (String label)
{
    WAITING    { "waiting" },
    RUNNING    { "running" },
    TERMINATED { "ended" },
}

fn void main()
{
    State process = State.RUNNING;
    io::printfn("%s", process.label);
}
```

次の例では、列挙型の値に複数の静的な値を関連付けます。
```text
struct Position
{
    int x;
    int y;
}

enum State : int (String label, bool active, Position pos)
{
    WAITING    { "waiting", false, { 1, 2} },
    RUNNING    { "running", true,  {12,22} },
    TERMINATED { "ended",   false, { 0, 0} },
}

fn void main()
{
    State process = RUNNING;
    if (process.active)
    {
        io::printfn("Process is: %s", process.label);
        io::printfn("Position x: %d", process.pos.x);
    }
}
```

<a id="source-enum-type-inference"></a>

### 列挙型の型推論

`switch` の `case` 節や変数への代入など、`enum` の型を推論できる場所では、列挙型名を省略できます。
```text
State process = WAITING; // State.WAITING is inferred.
switch (process)
{
    case RUNNING: // State.RUNNING is inferred
        io::printfn("Position x: %d", process.pos.x);
    default:
        io::printfn("Process is: %s", process.label);
}

fn void test(State s) { ... }

test(RUNNING); // State.RUNNING is inferred
```

列挙型名を省いた名前が同じスコープ内のグローバル名と一致する場合は、列挙型名で修飾する必要があります。
```text
module test;

// Global variable
// ❌ Don't do this!
const State RUNNING = State.TERMINATED;

test(RUNNING);       // Ambiguous
test(test::RUNNING); // Uses global variable.
test(State.RUNNING); // Uses enum constant.
```

<a id="source-enum-to-and-from-ordinal"></a>

### 列挙値と序数の相互変換

列挙値は `.ordinal` で序数に変換できます。序数から列挙値に戻すには `EnumName::from_ordinal(...)` を使います。

```text
fn void store_enum(State s)
{
    write_int_to_file(s.ordinal);
}

fn State read_enum()
{
    return State::from_ordinal(read_int_from_file());
}
```

通常のキャストも使えます。

```text
fn void test(State s)
{
    int o = (int)s;
    State s2 = (State)o;
}
```

列挙型には、ユーザー定義型が通常持つプロパティに加えて次のプロパティがあります。

1. `members` は、構造体の `members` と同様に、メンバーへの参照のリストを返します。
2. `inner` は、序数の型を `typeid` で返します。
3. `lookup_field(field_name, value)` は、関連値から列挙値を検索します。
4. `names` は、すべての列挙メンバーの名前をリストで返します。
5. `description` は、列挙メンバーの識別子を返します。
6. `from_ordinal(value)` は、整数を列挙値に変換します。
7. `values` は、その型のすべての列挙値をリストで返します。

<a id="source-constset"></a>

## Constset

C コードと連携するときは、値が連続していない列挙型を使うことがあります。このような場合は C3 の constset を使えます。

```text
extern fn KeyCode get_key_code();

constset KeyCode
{
    UNKNOWN   = 0,
    RETURN    = 13,
    ESCAPE    = 27,
    BACKSPACE = 8,
    TAB       = 9,
    SPACE     = 32,
    EXCLAIM, // automatically incremented to 33
    QUOTEDBL,
    HASH,
}

fn void main()
{
    int a = (int)KeyCode.SPACE; // assigns 32 to a
    // constset behave like typedef and will not enforce 
    // that every value has been declared beforehand
    KeyCode b = (KeyCode)2; 
    // can safely interact with a C function that returns the same enum
    KeyCode key = get_key_code();
    // Use as cast to convert from the underlying type. 
    KeyCode conv = (KeyCode)a; 
}
```

<a id="source-inline-constset-and-constinit"></a>

### inline constset と @constinit

`constset` をキャストせずに割り当て済みの値へ変換するには、`inline` を使います。

```text
constset ConstInline : inline String
{
    A = "Hello",
    B = "World",
}

fn void main()
{
    // implicitly converted to string due to inline
    String a = ConstInline.A; 
    ConstInline b = B;
    String b_str = b;

    io::printfn("%s, %s!", a, b_str); // Prints "Hello, World!"
}
```

`@constinit` を使うと、リテラルを constset 型に暗黙に変換できます。

```text
constset ConstInline2 : String @constinit
{
    A = "Hello",
    B = "World",
}

fn void main()
{
    ConstInline2 a = "Bye";
}
```

これらの変換規則は `typedef` と同じです。
