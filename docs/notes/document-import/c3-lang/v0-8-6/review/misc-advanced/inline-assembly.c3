module misc_advanced_review;

fn int main()
{
    int before = 7;
    asm("nop");
    asm
    {
        nop;
    }
    return before == 7 ? 0 : 1;
}
