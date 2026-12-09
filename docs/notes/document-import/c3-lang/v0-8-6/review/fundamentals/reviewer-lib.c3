module libreview;
fn int root_value() => 7;
fn int private_value() @private => 2;

module libreview::child;
fn int child_value() => libreview::root_value();
