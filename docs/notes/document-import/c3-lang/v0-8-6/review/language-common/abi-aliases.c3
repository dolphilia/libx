module abi_aliases;

extern fn int call_c3(int value);
extern fn int sized_argument(int* values) @cname("c_sum");
extern fn int explicit_array_pointer(int[4]* values) @cname("c_array_sum");

typedef Score = inline int;
alias Square = fn int(int value = 4);

fn int square(int input = 3) @export("c3_square")
{
    return input * input;
}

fn void main()
{
    int[4] values = {2, 4, 6, 8};
    assert(sized_argument(&values) == 6);
    assert(explicit_array_pointer(&values) == 10);
    assert(call_c3(5) == 25);

    Score score = (Score)2;
    int number = score;
    assert(number == 2);
    Square linked = &square;
    assert(square() == 9);
    assert(linked() == 16 && linked(value: 5) == 25);
}
