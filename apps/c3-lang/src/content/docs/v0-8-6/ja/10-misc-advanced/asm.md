---
title: インラインアセンブリ
description: asm 文字列と asm ブロックによるアセンブリの記述
order: 42
categoryOrder: 10
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>2026年12月8日時点の C3 公式文書の非公式日本語訳です。参照版は C3 0.8.6 です。 <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/misc-advanced/asm.md\">固定原典</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">著作権表示と MIT ライセンス</a></p>"}]
---

C3 でインラインアセンブリを挿入する方法には、`asm` 文字列と `asm` ブロックの二つがあります。

<a id="source-assembly-strings"></a>

## アセンブリ文字列

この形式はコンパイル時に確定する文字列を一つ取り、加工せずに内部のバックエンドに渡します。

```text
int x = 0;
asm("nop");
int y = x;
```

<a id="source-assembly-blocks"></a>

## アセンブリブロック

アセンブリブロックでは、どの種類のプロセッサーにも共通の文法を使います。C3 の `asm` の実装は、アセンブリの各文を次の一般形のいずれかに書き表せることを前提とします。

```asm
instruction (arg (',' arg)*)?;
```

引数には次のものを使えます。

1. `FOO` や `x` などの識別子。
2. `1` や `0xFF` などの数値定数。
3. `$eax` や `$r7` などのレジスター名。必ず小文字で、先頭に `$` を付けます。
4. `&x` などの変数のアドレス。
5. `[addr]` や `[addr + index * <const> + offset]` などの間接アドレス。
6. 丸括弧で囲んだ任意の式。式は `asm` ブロックに入る前に評価されます。

次に使用例を示します。

```text
int aa = 3;
int g;
int* gp = &g;
int* xa = &aa;
sz asf = 1;
asm
{
    movl x, 4;                  // Move 4 into the variable x
    movl [gp], x;               // Move the value of x into the address in gp
    movl x, 1;                  // Move 1 into x
    movl [xa + asf * 4 + 4], x; // Move x into the address at xa[asf + 1]
    movl $eax, (23 + x);        // Move 23 + x into EAX
    movl x, $eax;               // Move EAX into x
    movq [&z], 33;              // Move 33 into the memory address of z
}
```
`asm` ブロックから、上書きされるレジスターと入出力引数が推論されます。

> **注記**
>
> 現在、インラインアセンブリは__開発中__です。x86、AArch64、RISC-V の一部の命令だけが使えます。それ以外のプラットフォームには対応していません。対応アーキテクチャーが増えるにつれて、文法も拡張される見込みです。必要に応じて命令を追加できるので、使いたい命令が未対応の場合は課題を登録してください。
