int c3_square(int value);
int call_c3(int value) { return c3_square(value); }
int c_sum(int values[4]) { return values[0] + values[1]; }
int c_array_sum(int (*values)[4]) { return (*values)[1] + (*values)[2]; }
