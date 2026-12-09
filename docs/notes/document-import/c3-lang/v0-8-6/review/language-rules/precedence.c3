module language_rules_review;

faultdef NOT_FOUND;

fn int? unavailable() => NOT_FOUND~;

fn int main()
{
    $assert 16 + 8 >> 1 + 2 == 22;
    $assert 12 & 6 == 4;
    $assert (1 | 2) ^ (4 & 5) == 7;
    $assert !!1;
    $assert (5 ?: 6) == 5;
    int value = unavailable() ?? 9;
    return value == 9 ? 0 : 1;
}
