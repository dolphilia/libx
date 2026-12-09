module generic_review;
import std::collections::list;

interface Name
{
    fn int id();
}

struct Parent (Name)
{
    int value;
}

fn int Parent.id(&self) @dynamic => self.value;

struct Child
{
    inline Parent parent;
    int extra;
}

alias Handler = fn int(Parent* item, double weight = 1.0);

fn int main()
{
    $assert List{int}::is_generic(List);
    $assert List{int}::generic_args[0] == int::typeid;
    $assert $defined(Child);
    $assert Child::members[1].name == "extra";
    $assert Handler::params[1].type == double::typeid;
    $assert Handler::params[1].default_value == 1.0;
    $assert Handler::returns == int::typeid;
    Child child = { .parent = { 6 }, .extra = 12 };
    any value = &child;
    $assert $reflect(child).name == "child";
    Name named = (Name)value;
    if (!&named.id) return 1;
    if (value.type != Child::typeid || named.id() != 6) return 1;
    int missing = 0;
    any absent = &missing;
    Name unnamed = (Name)absent;
    return &unnamed.id ? 1 : 0;
}
