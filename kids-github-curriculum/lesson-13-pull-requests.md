# Lesson 13: Pull Requests & Code Review

## The Big Idea

A **pull request** (or **PR**) is a way of saying:

> *"I made some changes on a branch. Please look at them, and if they're
> good, merge them into `main`."*

Instead of pushing straight to `main`, you push a **branch**, open a PR
on GitHub, and a teammate **reviews** it: they read your changes, leave
comments, and approve. Then it gets merged. This is how almost every
software team in the world works.

🎬 **Watch it move:**

![Animation: a pull request card asks to merge food-jokes into main, Sam leaves a friendly comment and approves, and the Merge pull request button is pressed with confetti](videos/animations/pr.gif)

## Analogy: Handing In a Draft to Your Teacher

You don't write straight into the final class newspaper. You write a
draft (branch), hand it to the editor (open a PR), the editor writes
notes in the margins (review comments), you fix things (push more
commits), and when it's ready, the editor puts it in the newspaper
(merge).

## Why Not Just Push to `main`?

- ✅ `main` stays **always working**. Nothing lands without a check.
- 👀 A second pair of eyes catches mistakes and typos.
- 💬 You get feedback and learn from each other.
- 📜 The PR keeps a record of *why* a change was made and what was
  discussed.

## The Pull Request Lifecycle

```mermaid
flowchart LR
    B["🌿 Create a branch"] --> C["💾 Commit changes"]
    C --> P["⬆️ Push the branch"]
    P --> O["📬 Open a PR on GitHub"]
    O --> R{"👀 Review"}
    R -->|"Changes requested"| F["✏️ Fix and push again"]
    F --> R
    R -->|"Approved ✅"| M["🔀 Merge into main"]
    M --> D["🗑️ Delete the branch"]
```

## Step 1: Make a Branch and Push It

Alex wants to add a "Food Jokes" file. Start from an up-to-date `main`:

```bash
git switch main
git pull
git switch -c food-jokes
```

Create `food.md`:

```markdown
# Food Jokes

Why did the tomato turn red?
Because it saw the salad dressing!

What does a nosy pepper do?
Gets jalapeño business!
```

Commit and push the **branch**:

```bash
git add food.md
git commit -m "Add food jokes file"
git push -u origin food-jokes
```

```
...
remote: Create a pull request for 'food-jokes' on GitHub by visiting:
remote:      https://github.com/alex-codes-jokes/joke-book/pull/new/food-jokes
...
 * [new branch]      food-jokes -> food-jokes
```

GitHub even gives you the link!

## Step 2: Open the Pull Request

1. Go to your repository on GitHub. A yellow banner says
   **"food-jokes had recent pushes"** → click **Compare & pull request**.
   (Or use the link from the push output.)
2. Check the top: **base: `main`** ← **compare: `food-jokes`**. This means
   "merge food-jokes INTO main."
3. **Title:** `Add food jokes`
4. **Description:** explain what and why. For example:
   ```markdown
   Adds a new `food.md` file with two food jokes.

   @sam-the-joker could you check the jalapeño one makes sense? 🌶️
   ```
5. On the right side, under **Reviewers**, pick Sam.
6. Click **Create pull request**.

```mermaid
gitGraph
    commit id: "Add README"
    commit id: "Add volcano joke"
    branch food-jokes
    checkout food-jokes
    commit id: "Add food jokes file"
```

The PR is asking to take the `food-jokes` line and join it into `main`.

## Step 3: Sam Reviews It 👀

Sam gets a notification and opens the PR. The tabs are:

| Tab | What's there |
|-----|--------------|
| **Conversation** | Description, comments, and a timeline of everything |
| **Commits** | Every commit on the branch |
| **Files changed** | The diff, in green and red, like `git diff` |

In **Files changed**, Sam can hover over any line and click the blue
**+** to comment on **that exact line**:

> **sam-the-joker** commented on line 6:
> Love it! 😂 Maybe add one more joke so there are three?

Then Sam clicks **Review changes** (top right) and picks one:

| Choice | Meaning |
|--------|---------|
| 💬 **Comment** | General feedback, no decision yet |
| ✅ **Approve** | "Looks good, ready to merge!" |
| 🔄 **Request changes** | "Please fix something before merging" |

## Being a Good Reviewer (and Reviewee) 💛

- **Be kind.** There's a real person on the other side.
- Say what you **like**, not just what to fix.
- Suggest, don't command: *"What if we...?"* instead of *"Wrong."*
- When you get feedback, it's about the **code**, not about **you**.
  Say thanks!

## Step 4: Update the PR

Sam asked for a third joke. Alex doesn't need a new PR. Just keep
committing to the **same branch** and push:

```bash
# still on the food-jokes branch
# ...add a third joke to food.md...
git commit -am "Add a third food joke, as Sam suggested"
git push
```

The new commit appears in the PR automatically! Sam looks again and
clicks **Approve** ✅.

```mermaid
sequenceDiagram
    participant A as 🧒 Alex
    participant G as ☁️ GitHub PR
    participant S as 🧒 Sam
    A->>G: push food-jokes and open PR
    G->>S: 🔔 review requested
    S->>G: comment - add one more joke?
    G->>A: 🔔 new comment
    A->>G: push another commit
    G->>S: 🔔 PR updated
    S->>G: ✅ Approve
    A->>G: 🔀 Merge pull request
```

## Step 5: Merge It

On the PR page, click the green **Merge pull request** button, then
**Confirm merge**. GitHub makes the merge commit for you, on GitHub.

Then click **Delete branch**. The work is safe in `main`, so the branch
label isn't needed anymore.

```mermaid
gitGraph
    commit id: "Add README"
    commit id: "Add volcano joke"
    branch food-jokes
    checkout food-jokes
    commit id: "Add food jokes file"
    commit id: "Add a third food joke"
    checkout main
    merge food-jokes id: "Merge PR #1"
```

## Step 6: Clean Up on Your Computer

The merge happened on GitHub, so your local `main` doesn't have it yet:

```bash
git switch main
git pull
git branch -d food-jokes
```

Now your computer is in sync, and ready for the next branch.

## The States of a PR

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Open: create PR
    Open --> ChangesRequested: reviewer asks for fixes
    ChangesRequested --> Open: push new commits
    Open --> Approved: reviewer approves
    Approved --> Merged: click Merge
    Open --> Closed: decided not to merge
    Merged --> [*]
    Closed --> [*]
```

A PR can also be **closed without merging** if the idea doesn't work
out. That's fine! Nothing was harmed, because `main` was never touched.

## Bonus: Protect `main`

Want to make sure *nobody* (not even you!) pushes straight to `main`?
On GitHub: **Settings** → **Rules** → **Rulesets** → **New ruleset** →
**New branch ruleset**. Target the default branch and turn on
**Require a pull request before merging**. Now every change must go
through a PR.

## Try It (during the lesson)

1. Create a branch `school-jokes-2`, add a joke to `school.md`, push, and
   open a PR with Sam as the reviewer.
2. Sam: leave a comment on a specific line, then approve.
3. Merge it, delete the branch on GitHub, then clean up locally.

## 🏠 Homework

1. Open a PR, and have your partner **Request changes**. Fix it with a new
   commit on the same branch, get it approved, and merge.
2. **Swap roles:** your partner opens a PR and you review. Leave at least
   one kind, specific comment on a line.
3. Open a PR for a "bad idea" (like deleting all the riddles) and then
   **close it without merging**. Check that `main` is untouched.
4. In a PR, what does **base: main ← compare: food-jokes** mean?
5. After merging a PR on GitHub, why do you need to `git pull` on your
   computer?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Push new commits to the *same branch* — the PR updates itself. Don't
   open a new PR.
2. Example of a good review comment: *"This joke made me laugh! Small
   thing: 'their' should be 'there' on this line."*
3. On the PR page, click **Close pull request** at the bottom. `main` never
   got the change because it was never merged.
4. "Take the commits on `food-jokes` and merge them INTO `main`."
5. The merge commit was created on GitHub, not on your computer. `git pull`
   downloads it so your local `main` matches.

</details>
