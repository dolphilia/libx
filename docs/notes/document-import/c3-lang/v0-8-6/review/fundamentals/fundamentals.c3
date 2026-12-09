module fundamentals;

const int GLOBAL_VALUE = 7;

struct ReviewPair
{
    int a;
    double b;
}

<*
  A function used to check documentation contracts.
  @param value : "A positive value."
  @require value > 0
  @ensure return > 0
*>
fn int keep_positive(int value) => value;

fn int pick_value(int* value) => *value;

fn int sum_three(int[] values) => values[0] + values[1] + values[2];

fn void main()
{
    int zero;
    assert(zero == 0);

    /* Outer /* Nested */ comment */
    assert(keep_positive(GLOBAL_VALUE) == 7);

    int count = 0;
    for OUTER: (int i = 0; i < 3; i++)
    {
        for (int j = 0; j < 3; j++)
        {
            if (i == 1 && j == 1) break OUTER;
            count++;
        }
    }
    assert(count == 4);

    do
    {
        count++;
    };
    assert(count == 5);

    int branch = 0;
    switch (count)
    {
        case 5:
            branch += 1;
            nextcase;
        case 6:
            branch += 2;
        default:
            branch = 99;
    }
    assert(branch == 3);

    assert(pick_value(&&1) == 1);
    assert(sum_three(&&(int[3]){ 1, 2, 3 }) == 6);
    int a = 10;
    a = a++;
    assert(a == 10);
    ReviewPair pair = (ReviewPair){ 1, 2.0 };
    assert(pair.b == 2.0);
}
