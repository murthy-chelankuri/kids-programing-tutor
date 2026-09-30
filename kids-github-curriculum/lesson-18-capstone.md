# Lesson 18: Capstone Team Project 🏆

## The Big Idea

Time to use **everything** you've learned, from start to finish, on a
brand-new project with a teammate. No new commands, just putting the
pieces together the way real software teams do.

## The Mission

With your partner, build and publish a **fan website** about something
you both love: a book series, an animal, a sport, a game, space...
Your site must:

- ✅ Live in a new public GitHub repository.
- ✅ Have at least **3 pages** (`index.html` plus two more), linked
  together.
- ✅ Be published with **GitHub Pages**.
- ✅ Have a **README** with a description and a Mermaid diagram.
- ✅ Be built using **issues**, **branches**, and **pull requests** only.
  Nobody pushes straight to `main`!
- ✅ Have at least **one GitHub Actions check** that passes.

## The Whole Workflow

```mermaid
flowchart TD
    subgraph PLAN["1️⃣ Plan"]
    A["Create repository"] --> B["Invite teammate"]
    B --> C["Write issues"]
    C --> D["Make a project board"]
    end
    subgraph BUILD["2️⃣ Build (repeat for each issue)"]
    E["git pull"] --> F["git switch -c branch"]
    F --> G["Edit, add, commit"]
    G --> H["git push"]
    H --> I["Open PR: Fixes #N"]
    I --> J["Teammate reviews"]
    J --> K["Merge"]
    K --> E
    end
    subgraph SHIP["3️⃣ Ship"]
    L["Turn on GitHub Pages"] --> M["Add Actions check"]
    M --> N["🎉 Share the link!"]
    end
    PLAN --> BUILD --> SHIP
```

## Phase 1: Plan (Lesson 15 skills)

**Person A** does the setup:

1. Create a new **public** repository, e.g. `space-fan-site`. This time
   it's fine to tick **Add a README file**, because nobody has local work
   yet.
2. **Settings** → **Collaborators** → invite Person B.
3. **Settings** → **Rules** → **Rulesets**: require a pull request
   before merging into `main` (Lesson 13 bonus).

**Both** people, together:

4. Write at least **6 issues**. For example:
   - `Create homepage (index.html)`
   - `Create facts page`
   - `Create gallery or quiz page`
   - `Add navigation links between pages`
   - `Add a shared stylesheet (style.css)`
   - `Add a link checker Action`
5. Create a project board and add all the issues to **Todo**.
6. Assign each issue to one person. Split them fairly!

## Phase 2: Build (Lessons 7, 8, 10–13 skills)

Both people clone the repository:

```bash
cd ~/Documents
git clone https://github.com/TEAM-OWNER/space-fan-site.git
cd space-fan-site
```

Then, **for every issue**, follow the loop:

```bash
git switch main
git pull
git switch -c facts-page
# ...create facts.html...
git add facts.html
git commit -m "Add facts page with 5 planet facts"
git push -u origin facts-page
```

On GitHub: open a PR with `Fixes #2` in the description, request your
teammate as reviewer, fix anything they ask, then merge. Move the card
on the board if it doesn't move by itself.

```mermaid
gitGraph
    commit id: "Initial commit"
    branch homepage
    checkout homepage
    commit id: "Add index.html"
    checkout main
    merge homepage id: "PR: homepage"
    branch facts-page
    checkout facts-page
    commit id: "Add facts.html"
    checkout main
    branch style
    checkout style
    commit id: "Add style.css"
    checkout main
    merge facts-page id: "PR: facts page"
    merge style id: "PR: shared style"
```

Two people working on two branches at once, both merging into `main`.
That's teamwork!

### Starter Code: Navigation

Every page can share the same menu at the top. Put this inside `<body>`
on each page:

```html
<nav>
  <a href="index.html">Home</a> |
  <a href="facts.html">Facts</a> |
  <a href="quiz.html">Quiz</a>
</nav>
```

### Starter Code: Shared Stylesheet

Instead of a `<style>` block in every page, make one `style.css`:

```css
body {
  font-family: sans-serif;
  max-width: 700px;
  margin: 40px auto;
  padding: 0 16px;
  background: #0d1b2a;
  color: #e0e1dd;
}
a { color: #ffd166; }
nav { margin-bottom: 24px; }
```

And link it from each page's `<head>`:

```html
<link rel="stylesheet" href="style.css">
```

> ⚠️ **Conflict alert!** If you both edit the `<nav>` in the same file at
> the same time, you'll get a merge conflict. Use it as practice
> (Lesson 8), or talk first: "I'm editing the nav now!"

## Phase 3: Ship (Lessons 16 & 17 skills)

### Turn on Pages

**Settings** → **Pages** → Deploy from a branch → `main` / `/ (root)` →
**Save**. Your site will be at
`https://TEAM-OWNER.github.io/space-fan-site/`.

### Add a Robot Check

Here's a check that makes sure every page has a `<title>`. Save it as
`check_pages.py`:

```python
# check_pages.py - makes sure every HTML page has a title
import glob
import sys

problems = 0
for filename in glob.glob("*.html"):
    with open(filename, encoding="utf-8") as f:
        page = f.read()
    if "<title>" not in page:
        print(f"{filename} is missing a <title>!")
        problems += 1
    else:
        print(f"{filename} looks good.")

if problems > 0:
    sys.exit(1)
```

(`glob.glob("*.html")` means "give me every file ending in `.html`.")

And `.github/workflows/check-pages.yml`:

```yaml
name: Check the pages

on: [push, pull_request]

jobs:
  titles:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: python check_pages.py
```

Add both through a pull request, of course!

## Phase 4: The README

Your README should have:

```markdown
# 🚀 Space Fan Site

A website about space, made by @person-a and @person-b.

**Visit it:** https://TEAM-OWNER.github.io/space-fan-site/

![Check the pages](https://github.com/TEAM-OWNER/space-fan-site/actions/workflows/check-pages.yml/badge.svg)

## How we built it
```

...followed by a Mermaid diagram of how your pages link together, like
this:

````markdown
```mermaid
flowchart LR
    H["Home"] --> F["Facts"]
    H --> Q["Quiz"]
    F --> H
    Q --> H
```
````

## Final Checklist ✅

| Requirement | Done? |
|-------------|-------|
| Public repository with both people as collaborators | ⬜ |
| At least 6 issues, all closed by PRs | ⬜ |
| Project board with everything in **Done** | ⬜ |
| At least 3 pages linked with a nav menu | ⬜ |
| Every change merged through a reviewed PR | ⬜ |
| At least one merge conflict resolved (it happens!) | ⬜ |
| Site live on GitHub Pages | ⬜ |
| GitHub Actions check passing ✅ | ⬜ |
| README with link, badge, and Mermaid diagram | ⬜ |

## Show and Tell 🎤

When you're done, present your project to your family or class:

1. Show the live website.
2. Show the **Insights** tab → **Contributors** on GitHub: a graph of who
   made how many commits.
3. Show the project board with everything in Done.
4. Open one of your PRs and show the review conversation.
5. Run `git log --oneline --graph` and explain the picture.

## What You've Learned 🎓

```mermaid
flowchart LR
    subgraph T1["Track 1: Git"]
    a["init, status"] --> b["add, commit"] --> c["log, diff"] --> d["restore, revert"] --> e["branch, merge"]
    end
    subgraph T2["Track 2: GitHub"]
    f["push"] --> g["clone, pull"] --> h["teamwork"] --> i["pull requests"] --> j["forks"]
    end
    subgraph T3["Track 3: Superpowers"]
    k["issues, boards"] --> l["Pages"] --> m["Actions"]
    end
    T1 --> T2 --> T3
```

You now know the same workflow that professional developers use every
day. Seriously, that's what the job looks like: issue → branch →
commit → push → pull request → review → merge → ship. 🚀

## Where to Go Next

- **Contribute to open source:** search GitHub for projects with the
  `good first issue` label (with a grown-up).
- **Combine with Python:** put your
  [Python curriculum](../kids-python-curriculum/) projects in their own
  repositories, with Actions that run them.
- **Learn more Git:** the free book *Pro Git* at https://git-scm.com/book
  explains everything in depth when you're ready.
- **GitHub Skills:** https://skills.github.com has free, interactive
  courses that run right inside GitHub.

## 🏠 Homework (The Final One!)

1. Finish every item on the Final Checklist.
2. Write a short reflection in a file called `REFLECTION.md` in your
   repository (through a PR!): What was the hardest part? What would you
   do differently? What was your favorite Git command?
3. Teach one Git command to someone who doesn't know it. Teaching is the
   best way to really learn.

<details>
<summary>Hints (click to expand)</summary>

- **Stuck?** Run `git status` and read it slowly. It almost always tells
  you what to do.
- **Push rejected?** `git pull`, then `git push` (Lesson 12).
- **Conflict?** Open the file, pick the final text, delete the markers,
  `git add`, `git commit` (Lesson 8).
- **Page not updating?** Wait a minute, check the Actions tab for the
  Pages build, then hard refresh (Lesson 16).
- **Robot says ❌?** Click **Details** on the check and read the last
  lines of the log (Lesson 17).
- **Branch protection blocking you?** That's the point! Open a PR instead
  of pushing to `main`.

</details>
