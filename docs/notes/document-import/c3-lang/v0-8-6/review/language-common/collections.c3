module common_collections;

import std::math;

struct Record
{
    int id;
    int count;
}

union Whole
{
    long large;
    int small;
}

enum Phase : int
{
    WAITING,
    RUNNING,
    FINISHED
}

constset Code @constinit
{
    NONE = 0,
    ITEM = 12
}

bitstruct Flags : char
{
    bool ready;
    bool error;
}

bitstruct NetworkValue : ushort @bigendian
{
    ushort value : 0..15;
}

fn void main()
{
    int[4] values = {1, 2, 3, 4};
    int[4]* whole = &values;
    assert(whole[0][2] == 3 && whole.[3] == 4);
    int* first = whole;
    assert(first[1] == 2);
    int[] middle = values[1..2];
    assert(middle.len == 2);
    foreach (&value : middle) *value += 10;
    assert(values[1] == 12 && values[2] == 13);
    int[] end = values[^2..^1];
    assert(end[0] == 13 && end[1] == 4);

    Record record = { .id = 7 };
    Record* reference = &record;
    assert(reference.id == 7 && reference.count == 0);
    Whole value = { .small = 5 };
    assert(value.small == 5 && Whole::size == long::size);

    Phase phase = RUNNING;
    assert(phase.ordinal == 1);
    assert(Phase::from_ordinal(1) == phase);
    Code code = 12;
    assert(code == Code.ITEM);

    Flags flags = { .ready };
    assert(flags.ready && !flags.error);
    NetworkValue network = { .value = 0x1234 };
    char* bytes = (char*)&network;
    assert(bytes[0] == 0x12 && bytes[1] == 0x34);

    int[<2>] vector = {2, 5};
    int[<2>] result = vector + 3;
    assert(result.x == 5 && result.y == 8);
    assert(result.sum() == 13);
    int* a = &values[0];
    int* b = &values[2];
    int*[<2>] pointers = {a, b};
    int*[<2>] following = pointers + 1;
    assert(*following[0] == 12 && *following[1] == 4);
}
