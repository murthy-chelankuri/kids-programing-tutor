# Lesson 17: GitHub Actions — Robot Helpers

## The Big Idea

**GitHub Actions** lets you set up **robots** that run automatically when
something happens in your repository, like every time someone pushes or
opens a pull request. The robot gets a fresh computer in the cloud,
downloads your code, and runs whatever commands you tell it to.

The most common job for these robots is **checking your work**: running
tests to make sure nothing is broken. If a check fails, you see a red ❌
on the commit or pull request before anything bad gets merged.

## Analogy: A Robot Spell-Checker at the Door

Imagine a robot standing at the door of the class newspaper office.
Every time someone brings in a new article, the robot automatically
reads it and checks the spelling. ✅ *"All good, come in!"* or
❌ *"Wait, 3 spelling mistakes on page 2."* Nobody has to remember to
check, because the robot does it every single time.

## How Actions Work

```mermaid
flowchart LR
    T["⚡ Trigger<br/>someone pushes<br/>or opens a PR"] --> R["🤖 GitHub starts<br/>a fresh cloud computer<br/>(a runner)"]
    R --> S1["1️⃣ Download the code"]
    S1 --> S2["2️⃣ Install Python"]
    S2 --> S3["3️⃣ Run the check"]
    S3 --> Q{"Did it pass?"}
    Q -->|Yes| OK["✅ Green check"]
    Q -->|No| NO["❌ Red X<br/>+ email notification"]
```

## Key Words

| Word | Meaning | In the analogy |
|------|---------|----------------|
| **Workflow** | A file describing what the robot does | The robot's instruction card |
| **Trigger** (`on:`) | What event starts it | "When someone brings in an article" |
| **Job** | A group of steps that run on one computer | "Check the article" |
| **Step** | One command or action | "Read page 1" |
| **Runner** | The cloud computer that runs it | The robot itself |

## Our Mission: The Punchline Checker 😂

For the joke-book, we'll build a robot that checks **every joke has a
punchline**. A line ending in `?` must have an answer on the next line.
If someone adds a question with no answer, the robot shows ❌.

## Step 1: Write the Checker Program (Python)

In your `joke-book` folder, on a new branch:

```bash
git switch main
git pull
git switch -c punchline-robot
```

Create `check_jokes.py`:

```python
# check_jokes.py - makes sure every joke has a punchline
import sys

with open("jokes.md", encoding="utf-8") as f:
    lines = [line.strip() for line in f]

problems = 0
for i, line in enumerate(lines):
    if line.endswith("?"):
        next_line = lines[i + 1] if i + 1 < len(lines) else ""
        if next_line == "":
            print(f"Line {i + 1}: '{line}' has no punchline!")
            problems += 1

if problems > 0:
    print(f"Found {problems} joke(s) without a punchline.")
    sys.exit(1)

print("All jokes have punchlines! 😂")
```

How it works:

- It reads every line of `jokes.md`.
- For each line ending in `?`, it checks that the next line isn't empty.
- `sys.exit(1)` means **"I failed."** Finishing normally means **"I
  passed."** This is how *every* program tells a robot whether things
  went well. (0 = success, anything else = failure.)

Test it on your computer:

```bash
python3 check_jokes.py
```

(On Windows, type `python` instead of `python3`.)

```
All jokes have punchlines! 😂
```

## Step 2: Write the Workflow File

Workflows live in a special folder: **`.github/workflows/`**. Create it:

```bash
mkdir -p .github/workflows
```

(`-p` means "make the parent folders too.") Now create
`.github/workflows/check-jokes.yml`:

```yaml
name: Check the jokes

on: [push, pull_request]

jobs:
  punchlines:
    runs-on: ubuntu-latest
    steps:
      - name: Download the code
        uses: actions/checkout@v4

      - name: Install Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"

      - name: Check every joke has a punchline
        run: python check_jokes.py
```

This file is written in **YAML** (it rhymes with "camel"), a format
for settings. **Spaces matter in YAML!** Each level is indented by 2
spaces. Never use Tab.

## Reading the Workflow Line by Line

```mermaid
flowchart TD
    N["name: Check the jokes<br/>📛 shown in the Actions tab"] --> O["on: push, pull_request<br/>⚡ run on every push and PR"]
    O --> J["jobs: punchlines<br/>📋 one job named punchlines"]
    J --> RO["runs-on: ubuntu-latest<br/>🖥️ use a Linux cloud computer"]
    RO --> S1["uses: actions/checkout<br/>📥 download the repository"]
    S1 --> S2["uses: actions/setup-python<br/>🐍 install Python 3.12"]
    S2 --> S3["run: python check_jokes.py<br/>▶️ run our checker"]
```

- **`uses:`** runs a ready-made action someone else wrote and shared
  (`actions/checkout` is made by GitHub).
- **`run:`** runs a terminal command, just like you'd type it.

## Step 3: Push and Watch the Robot

```bash
git add check_jokes.py .github/workflows/check-jokes.yml
git commit -m "Add punchline checker robot"
git push -u origin punchline-robot
```

Go to the **Actions** tab on GitHub. You'll see **Check the jokes**
running (🟡 yellow dot), then a ✅ after a few seconds! Click it to see
each step and its output, including *"All jokes have punchlines! 😂"*

Open a PR for the branch. At the bottom of the PR you'll see:

> ✅ **All checks have passed**
> Check the jokes / punchlines

Merge it. 🎉

## Step 4: Break It On Purpose

Let's see the robot catch a mistake:

```bash
git switch main
git pull
git switch -c forgot-punchline
```

Add to the end of `jokes.md`, with **no** punchline:

```
Why did the cookie go to the doctor?
```

```bash
git commit -am "Add cookie joke"
git push -u origin forgot-punchline
```

Open a PR. The robot runs and... ❌

> ❌ **Some checks were not successful**
> Check the jokes / punchlines — Failing

Click **Details** to see why:

```
Line 21: 'Why did the cookie go to the doctor?' has no punchline!
Found 1 joke(s) without a punchline.
Error: Process completed with exit code 1.
```

```mermaid
sequenceDiagram
    participant A as 🧒 Alex
    participant G as ☁️ GitHub
    participant R as 🤖 Robot
    A->>G: push the cookie joke and open a PR
    G->>R: new push! run the workflow
    R->>R: python check_jokes.py
    R-->>G: ❌ exit code 1
    G-->>A: ❌ check failed on your PR
    A->>G: push a fix with the punchline
    G->>R: run again
    R-->>G: ✅ exit code 0
    G-->>A: ✅ all checks passed
```

Fix it by adding the punchline:

```
Why did the cookie go to the doctor?
Because it felt crummy!
```

```bash
git commit -am "Add punchline to cookie joke"
git push
```

The robot runs again on the PR, and turns ✅. Now merge!

## Add a Status Badge to Your README

Show off that your jokes pass the check. Add this line to the top of
`README.md` (use your own username):

```markdown
![Check the jokes](https://github.com/alex-codes-jokes/joke-book/actions/workflows/check-jokes.yml/badge.svg)
```

It shows a little badge: **Check the jokes | passing** in green, or
**failing** in red.

## Is This Free?

For **public** repositories, GitHub Actions is free. Private repositories
get a monthly allowance of free minutes, which is far more than a
joke-checker needs (it takes a few seconds per run).

## Try It (during the lesson)

1. Add the checker and workflow, push, and watch the Actions tab.
2. Break it on purpose with a joke that has no punchline. See the ❌.
3. Fix it and see the ✅.

## 🏠 Homework

1. Make the robot check `animals.md` too, not just `jokes.md`. (Hint:
   the workflow doesn't need to change at all. Change the Python program
   so it loops over a list of file names.)
2. Add a new step at the end of the workflow that runs
   `echo "Great job, team!"`. Push and find the message in the Actions log.
3. Add the status badge to your README.
4. What does `sys.exit(1)` tell the robot? What happens if the program
   finishes without calling it?
5. Why is it better to have a robot check every PR, instead of
   remembering to check yourself?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. One way: wrap the code in a loop over file names:
   ```python
   import sys

   problems = 0
   for filename in ["jokes.md", "animals.md"]:
       with open(filename, encoding="utf-8") as f:
           lines = [line.strip() for line in f]
       for i, line in enumerate(lines):
           if line.endswith("?"):
               next_line = lines[i + 1] if i + 1 < len(lines) else ""
               if next_line == "":
                   print(f"{filename} line {i + 1}: '{line}' has no punchline!")
                   problems += 1

   if problems > 0:
       print(f"Found {problems} joke(s) without a punchline.")
       sys.exit(1)

   print("All jokes have punchlines! 😂")
   ```
2. ```yaml
         - name: Cheer
           run: echo "Great job, team!"
   ```
   Line it up with the other `- name:` lines (same number of spaces).
3. Paste the badge Markdown at the top of `README.md`, commit, and push.
4. `sys.exit(1)` means "failure," so the check shows ❌. Finishing normally
   means exit code 0, "success," so the check shows ✅.
5. Robots never forget, never get tired, and check every single change
   the same way. Mistakes get caught *before* they reach `main`.

</details>
