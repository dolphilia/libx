module misc_advanced_review;

macro raw_line() => $$LINE_RAW;

fn int main()
{
    $assert $$FILE == "builtins.c3";
    $assert $$MODULE == "misc_advanced_review";
    $assert $$FUNC == "main";
    $assert $reflect($$FUNCTION).name == "main";
    $assert raw_line() < $$LINE;
    uint high = 1;
    uint low = 0x80000000;
    uint count = 1;
    uint[<2>] first = { high, 2 };
    uint[<2>] second = { low, 0 };
    uint[<2>] shifts = { count, count };
    uint[<2>] vector = $$fshl(first, second, shifts);
    return $$fshl(high, low, count) == 3 && $$fshr(high, 0u, count) == low
        && vector[0] == 3 && vector[1] == 4 ? 0 : 1;
}
