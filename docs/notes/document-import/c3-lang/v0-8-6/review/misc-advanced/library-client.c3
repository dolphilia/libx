module library_client;
import docs_example;

fn int main() => docs_example::answer() == 42 ? 0 : 1;
