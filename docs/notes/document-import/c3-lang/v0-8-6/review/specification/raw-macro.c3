module examples;
macro int pick(...) { return $vaarg[0]; }
fn int result() { return pick(42); }
