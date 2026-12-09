module generic_review;

struct Container
{
    double[] values;
}

fn double Container.at(&self, sz index) @operator([]) => self.values[index];
fn double* Container.ref_at(&self, sz index) @operator(&[]) => &self.values[index];
fn void Container.set_at(&self, sz index, double value) @operator([]=) { self.values[index] = value; }
fn sz Container.len(&self) @operator(len) => self.values.len;

struct Number
{
    int value;
}

fn Number Number.add(self, int other) @operator_s(+) => { self.value + other };
fn Number Number.reverse_sub(self, int other) @operator_r(-) => { other - self.value };
fn Number Number.add_assign(&self, int other) @operator(+=)
{
    self.value += other;
    return *self;
}

fn int main()
{
    double[3] values = { 1.0, 2.0, 3.0 };
    Container container = { values[..] };
    container[0] = 6.0;
    double* last = &container[^1];
    *last = 8.0;
    double sum;
    foreach (value : container) sum += value;
    Number start = { 4 };
    Number added = 2 + start;
    Number difference = 10 - start;
    start += 3;
    return sum == 16.0 && added.value == 6 && difference.value == 6 && start.value == 7 ? 0 : 1;
}
