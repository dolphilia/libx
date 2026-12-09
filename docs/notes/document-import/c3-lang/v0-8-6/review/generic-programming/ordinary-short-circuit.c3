module generic_review;

fn int main()
{
    $if $defined(absent) && absent():
        return 1;
    $endif
    return 0;
}
