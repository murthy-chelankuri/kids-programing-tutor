# Lesson 2: Setting Up Git

## The Big Idea

Before using Git you need to do three things: **install** it, learn a
handful of **terminal** commands to move around your computer, and tell
Git **who you are** so it can sign your save points.

## Analogy: Getting a Library Card

Before you can borrow books, the library needs to know who you are, so
they give you a card with your name on it. Git is the same: every commit
you make gets signed with your name and email, so everyone knows who
made each change.

## Step 1: Meet the Terminal

Git is mostly used by typing commands into the **terminal** (also called
the *command line* or *shell*). It's a window where you type
instructions instead of clicking.

| Computer | How to open the terminal |
|----------|--------------------------|
| **Mac** | Press `⌘ + Space`, type `Terminal`, press Enter |
| **Windows** | After installing Git (Step 2), open the Start menu and search `Git Bash` |
| **Linux / Chromebook** | Open the app called `Terminal` |

You'll see something like this, followed by a blinking cursor:

```
alex@laptop ~ %
```

That's the **prompt**. It means "I'm ready, type a command."

## Five Terminal Commands You Need

```mermaid
flowchart TD
    HOME["📁 home folder ~"] --> DOCS["📁 Documents"]
    HOME --> DESK["📁 Desktop"]
    DOCS --> JB["📁 joke-book"]
    JB --> F["📄 jokes.md"]
```

Your computer's folders are like a tree. The terminal is always "standing
inside" one folder at a time.

| Command | Stands for | What it does | Example |
|---------|-----------|--------------|---------|
| `pwd` | print working directory | "Which folder am I in?" | `pwd` |
| `ls` | list | "What's in this folder?" | `ls` |
| `mkdir` | make directory | Create a new folder | `mkdir joke-book` |
| `cd` | change directory | Walk into a folder | `cd joke-book` |
| `cd ..` | — | Walk back *up* one folder | `cd ..` |

Try them:

```bash
pwd
ls
cd Documents
pwd
cd ..
pwd
```

Output (yours will have your own name):

```
/Users/alex
Desktop    Documents    Downloads    Music    Pictures
/Users/alex/Documents
/Users/alex
```

> 💡 **Tab completion:** type `cd Doc` and press the `Tab` key. The terminal
> finishes the word for you! This saves tons of typing and avoids typos.

## Step 2: Install Git

First check whether Git is already installed:

```bash
git --version
```

If you see something like `git version 2.54.0`, you're done, skip ahead!
Otherwise:

- **Mac:** running `git --version` pops up a box offering to install
  "Command Line Developer Tools". Click **Install** and wait.
- **Windows:** download **Git for Windows** from https://git-scm.com and
  run the installer. Clicking "Next" on every screen is fine. Then open
  **Git Bash**.
- **Linux / Chromebook:** type `sudo apt install git` (a grown-up may need
  to type the password).

Run `git --version` again to confirm it worked.

## Step 3: Tell Git Who You Are

```bash
git config --global user.name "Alex"
git config --global user.email "alex@example.com"
```

- Use your **first name or a nickname** — this will be visible to anyone
  who sees your commits later.
- For the email, use the one tied to the GitHub account you'll use in
  Lesson 9 (a grown-up's email is fine). GitHub also offers a private
  "noreply" email address, which we'll switch to in Lesson 9 to keep your
  real email hidden.
- `--global` means "use this for every project on this computer," so you
  only do it once.

## Step 4: A Few Helpful Settings

These make later lessons smoother. Just type them once:

```bash
git config --global init.defaultBranch main
git config --global pull.rebase false
git config --global core.editor "nano"
```

| Setting | Why |
|---------|-----|
| `init.defaultBranch main` | Names your main branch `main`, which matches GitHub (Lesson 7) |
| `pull.rebase false` | Tells `git pull` to merge, which is simpler to learn (Lesson 11) |
| `core.editor "nano"` | If Git ever opens an editor, it'll be a simple one. Save with `Ctrl+O`, Enter, then exit with `Ctrl+X` |

If you use VS Code, you can use `git config --global core.editor "code --wait"`
instead.

## Check Your Settings

```bash
git config --global --list
```

Output:

```
user.name=Alex
user.email=alex@example.com
init.defaultbranch=main
pull.rebase=false
core.editor=nano
```

## How It All Fits

```mermaid
sequenceDiagram
    participant Y as 🧒 You
    participant T as 💻 Terminal
    participant G as 🔧 Git
    Y->>T: git config --global user.name "Alex"
    T->>G: remember my name is Alex
    G-->>T: saved in the .gitconfig file
    Note over G: From now on every commit<br/>is signed "Alex"
```

Git stores these settings in a hidden file called `.gitconfig` in your
home folder.

## Try It (during the lesson)

1. Open the terminal.
2. Use `cd` to go into your `Documents` folder.
3. Make a folder called `practice` with `mkdir`.
4. `cd` into it, then use `pwd` to prove you're there.
5. Use `cd ..` to leave, and `ls` to see that `practice` exists.

## 🏠 Homework

1. What does each of these do? `pwd`, `ls`, `cd ..`
2. You typed `cd Documnets` and got `no such file or directory`. What went
   wrong, and what key could have prevented it?
3. Run `git config --global user.name` (with no name after it). What
   does it print? Why?
4. Starting in your home folder, write the exact commands to make a folder
   called `joke-book` inside `Documents`, and move into it. **Keep this
   folder — we'll use it in Lesson 3!**

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `pwd` prints the folder you're in; `ls` lists what's inside it;
   `cd ..` moves up one level to the parent folder.
2. It's a typo: `Documnets` instead of `Documents`. The terminal needs the
   exact spelling. Pressing `Tab` to auto-complete would have avoided it.
3. It prints your name. When you give `git config` a setting name with no
   value, it *shows* the current value instead of changing it.
4. ```bash
   cd Documents
   mkdir joke-book
   cd joke-book
   ```

</details>
