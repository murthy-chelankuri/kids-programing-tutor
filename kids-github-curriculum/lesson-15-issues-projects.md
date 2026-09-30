# Lesson 15: Issues & Project Boards

## The Big Idea

An **issue** is a note on GitHub about something that needs doing: a
bug to fix, an idea for a new feature, or a question. Issues live in the
**Issues** tab of a repository, and everyone on the team can see,
discuss, and pick them up.

A **project board** arranges issues into columns like **Todo → In
Progress → Done**, so the team can see who's working on what.

The best part: issues **link to your code**. A pull request can say
"Fixes #3," and when it's merged, issue #3 closes automatically.

## Analogy: Sticky Notes on the Fridge

A family keeps sticky notes on the fridge: *"Buy milk,"* *"Fix the
squeaky door,"* *"Plan Sam's birthday."* Anyone can add a note, write
their name on it to say "I'll do it," and throw it away when it's done.

Issues are the sticky notes. The project board is the fridge, split
into columns.

## The Life of an Issue

```mermaid
flowchart LR
    I["🐛 Open issue #3<br/>Fish joke has a typo"] --> A["🙋 Assign to Alex"]
    A --> B["🌿 Branch: fix-fish-typo"]
    B --> P["📬 PR says:<br/>Fixes #3"]
    P --> M["🔀 PR merged"]
    M --> C["✅ Issue #3<br/>closes automatically"]
```

## Step 1: Open an Issue

Imagine someone edited the fish joke and left a typo in the question:
`Wat do you call a fish without eyes?` (The punchline `A fsh!` is
*supposed* to be misspelled. That's the joke!) Sam spots it.

1. Go to the `joke-book` repository → **Issues** tab → **New issue**.
2. **Title:** `Typo in the fish joke question`
3. **Description** (Markdown works here!):
   ```markdown
   In `jokes.md`, the fish joke says:

   > Wat do you call a fish without eyes?

   It should be **What**. 🐟
   ```
4. On the right side:
   - **Assignees:** Alex (who will fix it)
   - **Labels:** `bug`
5. Click **Create**.

It gets a number, like **#3**. Every issue *and* pull request in a
repository shares one numbering sequence: #1, #2, #3...

## Writing a Good Issue

| For a... | Include |
|----------|---------|
| 🐛 **Bug** | What's wrong, where it is, what it *should* be. Steps to see the problem. A screenshot if it helps. |
| 💡 **Idea** | What you want, and *why* it would be good |
| ❓ **Question** | What you tried already, and what confused you |

A bad issue: *"it's broken."* A good issue: *"The title on the website
is cut off on phones. Steps: open the site on a phone. Expected: the
full title. Actual: only 'The Best J...'"*

## Labels

Labels are colored tags that sort issues. GitHub gives you some to
start with:

| Label | Use it for |
|-------|-----------|
| `bug` | Something's wrong |
| `enhancement` | A new idea or feature |
| `documentation` | Changes to the README or other docs |
| `good first issue` | An easy one, great for newcomers |
| `question` | Someone needs help |

You can make your own too, like `joke-request` or `help wanted`.

## Talking in Issues

- Write comments to discuss.
- **@mention** someone to notify them: `@sam-the-joker what do you
  think?`
- Link to another issue by typing its number: `This is like #2`.
- Make a checklist with **task lists**:
  ```markdown
  - [x] Find the typo
  - [ ] Fix it
  - [ ] Check the other jokes too
  ```
  These show up as real checkboxes you can tick.

## Step 2: Fix It and Link the PR

Alex fixes it on a branch:

```bash
git switch main
git pull
git switch -c fix-fish-typo
# ...fix the typo in jokes.md...
git commit -am "Fix typo in fish joke question"
git push -u origin fix-fish-typo
```

Then opens a pull request with this in the **description**:

```markdown
Fixes #3
```

When the PR is merged, issue #3 **closes by itself**, with a link to the
PR that fixed it. 🎉

```mermaid
sequenceDiagram
    participant S as 🧒 Sam
    participant I as 🐛 Issue 3
    participant A as 🧒 Alex
    participant P as 📬 Pull Request
    S->>I: opens issue, assigns Alex
    A->>P: opens PR with Fixes 3
    P-->>I: linked
    S->>P: reviews and merges
    P->>I: ✅ closes issue automatically
```

Words that auto-close issues: `Fixes #3`, `Closes #3`, `Resolves #3`.
(They must be in the **pull request's description**, and the PR must be
merged into the default branch, usually `main`.)

## Step 3: A Project Board

When there are lots of issues, a board helps you see the big picture.

1. On your GitHub profile, click the **Projects** tab → **New project**.
2. Choose the **Kanban** (Board) template, name it `Joke Book Plans`,
   and click **Create project**.
3. Click **+ Add item** at the bottom of a column, type `#`, pick
   your repository, and choose an issue to add it.
4. Drag cards between columns as work moves along.

```mermaid
flowchart LR
    subgraph TODO["📋 Todo"]
    T1["#5 Add space jokes"]
    T2["#6 Add a joke of the day"]
    end
    subgraph DOING["🔨 In Progress"]
    D1["#4 Make a website<br/>👤 Sam"]
    end
    subgraph DONE["✅ Done"]
    F1["#3 Fix fish typo<br/>👤 Alex"]
    end
    TODO --> DOING --> DONE
```

When an issue closes (like when a PR fixes it), the board can move the
card to **Done** automatically. That's switched on in the Kanban
template.

## Milestones (Bonus)

A **milestone** groups issues toward a goal, like *"Website launch."*
GitHub shows a progress bar: *"3 of 5 issues closed."* Find it under
**Issues** → **Milestones**.

## Try It (during the lesson)

1. Open three issues in `joke-book`: one bug, one idea, one question.
   Give each a label.
2. Assign one issue to yourself, fix it on a branch, and open a PR with
   `Fixes #N` (use the real number). Merge it and watch the issue close.
3. Make a project board and add the other two issues.

## 🏠 Homework

1. With your partner, plan the joke website for Lesson 16 using issues.
   Create at least four, like "Make index.html," "Add a title,"
   "Add colors," "Link to the repository." Put them all on a board.
2. Write one issue that uses **all** of: a heading, a task list, an
   @mention, and a link to another issue.
3. Rewrite this issue to be useful: *"jokes bad pls fix"*
4. What happens to an issue when a PR that says `Closes #7` is merged?
5. Why is it better to track ideas as issues instead of just telling
   your teammate out loud?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Each issue should be small enough for one person to finish in one
   sitting. Assign them so everyone knows who does what.
2. ```markdown
   ## Add more animals
   @sam-the-joker, this builds on #5.
   - [ ] Cat joke
   - [ ] Dog joke
   ```
3. For example: *"The volcano joke in `jokes.md` is missing its
   punchline. Line 14 has the question, but there's no answer below it.
   Expected: a punchline on line 15."*
4. It closes automatically, with a note linking to the PR.
5. Issues don't get forgotten, everyone can see them, they record
   decisions and discussion, and they link to the code that fixed them.

</details>
