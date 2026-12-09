module contract_violation;

<*
 @require [value] value > 0 : "value must be positive"
*>
fn int positive(int value) => value;

fn void main() => (void)positive(0);
