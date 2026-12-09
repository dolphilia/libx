module language_rules_review;

fn int make_zero(String[] args) @noinline => (int)args.len - 1;

fn int main(String[] args)
{
    int high = int::max;
    high++;
    if (high != int::min) return 2;
    if (args.len > 1) return 0;
    return 255 / make_zero(args);
}
