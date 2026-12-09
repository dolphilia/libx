module optional_lifetimes;

import std::core::mem;

excuse NO_VALUE;

<*
 @require value > 0
 @ensure return == value * 2
*>
fn int twice(int value) => value * 2;

fn int? compute(bool present, int* order)
{
    defer *order = *order * 10 + 1;
    defer try *order = *order * 10 + 2;
    defer catch *order = *order * 10 + 3;
    if (!present) return NO_VALUE~;
    return twice(3);
}

fn void main()
{
    int order;
    int? success = compute(true, &order);
    assert(@ok(success));
    assert((success ?? 0) == 6 && order == 21);
    order = 0;
    int? failure = compute(false, &order);
    assert(!@ok(failure));
    assert(@catch(failure) == NO_VALUE && order == 31);
    if (try int value = success && value > 0) assert(value == 6);
    if (catch reason = failure) assert(reason == NO_VALUE);

    String original = "abc";
    assert(original.len == 3 && original[1..2] == "bc");
    ZString zero = "abc";
    assert(zero[3] == 0);
    char[4] copy = "abc";
    copy[0] = 'A';
    assert(copy[0] == 'A' && original[0] == 'a');

    char[] heap = mem::new_array(char, 3);
    defer free(heap);
    assert(heap.len == 3 && heap[0] == 0);
    @pool()
    {
        int* local = mem::tnew(int, 8);
        assert(*local == 8);
    };
}
