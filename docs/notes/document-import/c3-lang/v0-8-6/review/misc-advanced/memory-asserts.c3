module misc_advanced_review;
import std::io;

fn int main()
{
    void* retained;
    @assert_leak(false)
    {
        retained = mem::malloc(64);
        io::printfn("allocation exists: %s", retained != null);
    };
    mem::free(retained);
    return 0;
}
