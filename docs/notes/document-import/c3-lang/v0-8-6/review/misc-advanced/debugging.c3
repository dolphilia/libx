module misc_advanced_review;
import std::os::backtrace;

fn int main()
{
    @pool()
    {
        String trace = backtrace::get(tmem)!!;
        if (!trace.len) return 1;
        @assert_leak(false)
        {
            void* memory = mem::malloc(64);
            mem::free(memory);
        };
    };
    return 0;
}
