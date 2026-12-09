module types_and_calls;

excuse REVIEW_FAILURE;

struct ReviewSelf
{
    int number;
}

fn int ReviewSelf.number_plus(&self, int extra = 0)
{
    return self.number + extra;
}

fn int sum(int... args)
{
    int total = 0;
    foreach (value : args) total += value;
    return total;
}

fn int? optional_value(bool good)
{
    if (!good) return REVIEW_FAILURE~;
    return 7;
}

fn int increment(int value) => value + 1;

fn void main()
{
    $assert $Typeof(0x80000000) == uint;
    $assert $Typeof(345ul) == ulong;
    $assert bool::size == 1;

    int[3] values = { 1, 2, 3 };
    int[] slice = &values;
    assert(slice.len == 3);
    assert(slice.ptr[0] == 1);
    int[<2>] left = { 3, 8 };
    int[<2>] right = { 7, 2 };
    int[<2>] product = left * right;
    assert(product[0] == 21 && product[1] == 16);

    char[4] padded = "AAA";
    char[*] inferred_length = "AAA";
    $assert $Typeof(inferred_length)::len == 3;
    assert(padded[3] == 0);
    padded[0] = 'B';
    assert(padded[0] == 'B');

    assert(sum(...slice) == 6);
    ReviewSelf value = { 7 };
    assert(value.number_plus(extra: 5) == 12);
    assert((increment(optional_value(true)) ?? 0) == 8);
    assert((increment(optional_value(false)) ?? 0) == 0);
}
