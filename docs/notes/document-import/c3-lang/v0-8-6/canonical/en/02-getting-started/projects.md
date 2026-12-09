---
title: Projects
description: Learn to create C3 projects
order: 5
categoryOrder: 2
licenseSource: c3-web
documentContext: [{"kind":"source","html":"<p>Unofficial presentation of the C3 documentation snapshot dated 2026-12-08, referring to C3 0.8.6. <a href=\"https://github.com/c3lang/c3-web/blob/824a5a66ffb71b1026c259bc60c8702d625b98d2/docs/getting-started/projects.md\">Fixed upstream source</a> · <a href=\"/docs/c3-lang/notices/C3-WEB-LICENSE.txt\">Original notice and MIT license</a></p>"},{"kind":"editorial","html":"<p>With C3 0.8.6, the generated project also contains .gitignore and empty .gitkeep files to preserve directories.</p>","context":{"anchor":"source-project-structure","label":"Project structure"}}]
---


> **Not installed the C3 compiler yet?**
>
> [Download C3](/docs/c3-lang/v0-8-6/en/02-getting-started/prebuilt-binaries/), available on Mac, Windows and Linux.

<a id="source-projects-in-c3"></a>

## Projects in C3
Projects are *optional*, but are a good way to manage compiling code when there
 are a lot of files and modules.
They also allow you to specify libraries to link, and define how your project should be built for specific targets.

<a id="source-creating-a-new-project"></a>

### 💡 Creating a new project

The `c3c init` command will create a new directory containing your project structure.
It requires a name of the project, we will use `myc3project` in its place.

```bash
c3c init myc3project
```

You can also customize the path where the project will be created or specify a *template*. For more information check the [init command reference](/docs/c3-lang/v0-8-6/en/08-build-your-project/build-commands/#source-init-a-new-project).

<a id="source-project-structure"></a>

### 📁 Project structure

If you check the directory that was created you might find it a bit confusing with a bunch of different directories, but worry not because if you expand them you will realise that most of them are actually empty!

```text
.
├─ build/
├─ docs/
├─ lib/
├─ resources/
├─ scripts/
├─ src/
│  └─ main.c3
├─ test/
├─ LICENSE
├─ project.json
└─ README.md
```

<a id="source-directory-overview"></a>

#### Directory Overview
| Directory       | Usage         |
|-----------------|---------------|
| `./build`       | Where your temporary files and build results will go. |
| `./docs`        | Code Documentation |
| `./lib`         | C3 libraries (with the .c3l suffix) |
| `./resources`   | Non-code resources like images, sound effects etc. |
| `./scripts`     | Scripts, including .c3 scripts that generate code at compile time. |
| `./src`         | Storing our code, by default contains `main.c3` with "Hello World". |
| `project.json`  | Record project information, similar to `package.json` in NodeJS. |
| `LICENSE`       | Project license. |
| `README.md`     | Help others understand and use your code. | 

<a id="source-building-the-project"></a>

### 🔧 Building the project

Assuming you have successfully initialized a project as seen above, we can now look at how to compile it.

<a id="source-build-run"></a>

#### 🏃 Build & run

C3 has a simple command to build & run our project.

```bash {4}
c3c run
> Program linked to executable 'build/myc3project'.
> Launching ./build/myc3project...
> Hello, World
```

You can also specify the target to build & run.
```bash
c3c run myc3project
```
<a id="source-build"></a>

#### 🔧 Build

If you only want to build the project, you can use the `build` command:

```bash 
c3c build
```

This command builds the project targets defined in our `project.json` file.

> **Note**
>
> If you want to build a specific target, you can do so by specifying its name.
> The default target is created with the name of the project, such as `myc3project`.
>
> ```bash 
> c3c build myc3project
> ```

We will now have a binary in `build`, which we can run:

```bash
./build/myc3project
```

It should print `Hello, World!` and return back to the command line prompt. 
If you are on Windows, you will have `myc3project.exe` instead. Call it in the same way.


If you need more detail later on check [C3 project build commands](/docs/c3-lang/v0-8-6/en/08-build-your-project/build-commands/) and [C3 project configuration](/docs/c3-lang/v0-8-6/en/08-build-your-project/project-config/) to learn more.
