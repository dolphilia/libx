module generic_review;

struct Sample <Item, LENGTH>
{
    Item[LENGTH] items;
    Item marker @if(Item::kind == TypeKind.SIGNED_INT);
}

fn Item Sample.first(self) => self.items[0];

macro @swap(#a, #b)
{
    var saved = #a;
    #a = #b;
    #b = saved;
}

macro @visit(values; @body(index, value))
{
    for (usz i = 0; i < values.len; i++)
    {
        @body(i, values[i]);
    }
}

macro twice(...) => $vaarg[0] + $vaarg[0];

fn int enabled() @feat(LIBX_TEST & !LIBX_DISABLED) => 8;

fn int main()
{
    $assert !$defined(absent) &&& true;
    $assert !($defined(absent) &&& absent());
    $assert true ||| absent();
    $assert $feat(LIBX_TEST);
    $assert int[2]::len == 2;
    Sample{int, 2} items = { .items = { 2, 5 }, .marker = 7 };
    Sample{double, 2} floats = { .items = { 3.0, 4.0 } };
    $assert $defined(items.marker) && !$defined(floats.marker);
    int x = items.first();
    int y = (int)floats.first();
    @swap(x, y);
    int sum;
    @visit(items.items; usz index, int value)
    {
        sum += (int)index + value;
    };
    int i = 0;
    int repeated = twice(i++);
    return x == 3 && y == 2 && sum == 8 && repeated == 1 && i == 2 && enabled() == 8 ? 0 : 1;
}
