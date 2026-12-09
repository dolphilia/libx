module language_rules_review;

struct Base
{
    int value;
}

struct Child
{
    inline Base base;
    int extra;
}

fn int main()
{
    short a = -2;
    ushort b = 5;
    $assert $Typeof(a + b) == int;
    $assert $Typeof((uint)1 + (int)2) == uint;
    $assert $Typeof(-b) == int;
    $assert $Typeof(-(1u)) == uint;
    char x = 5;
    x = x + x;
    long widened = a;
    float16 half = 2.0;
    float f = half * x;
    Child example = { .base = { 3 }, .extra = 4 };
    Base copied = example;
    Base* pointer = &example;
    int[3] buffer = { 2, 4, 6 };
    int* first = &buffer[0];
    sz distance = (first + 2) - first;
    bool[<2>] bits = { true, false };
    char[<2>] lanes = (char[<2>])bits;
    char[2] array = lanes;
    char[<2>] from_array = array;
    bool truth = (bool)1.0;
    if (1.0) truth = truth && true;
    return x == 10 && widened == -2 && f == 20.0 && copied.value == 3
        && pointer.value == 3 && distance == 2 && from_array[0] == 255
        && from_array[1] == 0 && truth ? 0 : 1;
}
