module generic_review;

fn int enabled() @if(true) => 8;
fn int main() => enabled() == 8 ? 0 : 1;
