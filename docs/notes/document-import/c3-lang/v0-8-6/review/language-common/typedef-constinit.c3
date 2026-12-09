module typedef_constinit;

typedef PlainScore @constinit = int;
typedef InlineScore @constinit = inline int;

fn void main()
{
    PlainScore plain = 0;
    InlineScore score = 2;
    int typed = score;
    assert((int)plain == 0 && typed == 2);
}
