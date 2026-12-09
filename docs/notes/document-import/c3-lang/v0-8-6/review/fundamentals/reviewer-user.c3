module reviewer_user;
import libreview @public;
alias other = module libreview::child;
fn void main()
{
    assert(child::child_value() == 7);
    assert(other::child_value() == 7);
    assert(libreview::private_value() == 2);
}
