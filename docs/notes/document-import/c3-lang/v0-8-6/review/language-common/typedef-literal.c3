module typedef_literal;

typedef PlainScore = int;
typedef InlineScore = inline int;

fn void main()
{
    PlainScore plain = 0;
    InlineScore score = 2;
    assert((int)plain == 0 && score == 2);
}
