module grammar_probe;

alias CompactFloat = bfloat16;

fn int main()
{
    $assert CompactFloat::size == 2;
    return 0;
}
