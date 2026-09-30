# Lesson 12: Teamwork with Sam

## The Big Idea

Now a friend, **Sam**, joins the joke-book project. You'll learn:

- How to give Sam permission to push (**collaborators**).
- What happens when you **both push** at the same time (a **rejected
  push**).
- The rhythm that keeps a team in sync: **pull → work → commit → pull →
  push**.

> 👥 **You need a partner for this lesson.** Sam can be a friend, a
> sibling, or a grown-up. If nobody's around, play both parts using your
> `joke-book` folder as *you* and `joke-book-laptop` (from Lesson 11) as
> *Sam*.

## Analogy: A Shared Notebook in Class

Imagine you and Sam share one notebook that lives on the teacher's desk
(GitHub). You each have a photocopy at your own desk (local repository).

- Before writing, you check the notebook for new pages (**pull**).
- You write on your photocopy (**commit**).
- You bring your new pages to the teacher's desk (**push**).
- But if Sam brought new pages while you were writing, the teacher says:
  *"Wait! Read Sam's pages first, then add yours after."* That's a
  **rejected push**.

## Step 1: Invite Sam as a Collaborator

On GitHub (only the repository **owner** can do this):

1. Go to your `joke-book` repository → **Settings** → **Collaborators**.
2. Click **Add people** and type Sam's GitHub username.
3. Sam gets an email/notification and must click **Accept invitation**.

> 🛡️ Only invite people you know in real life.

## Step 2: Sam Clones the Repository

On Sam's computer:

```bash
cd ~/Documents
git clone https://github.com/alex-codes-jokes/joke-book.git
cd joke-book
```

Sam now has everything, and can push because they're a collaborator.

```mermaid
flowchart TD
    G["☁️ GitHub<br/>alex-codes-jokes/joke-book"]
    A["💻 Alex's computer"] <-->|"push / pull"| G
    S["💻 Sam's computer"] <-->|"push / pull"| G
```

Notice that Alex and Sam never send files **directly** to each other.
GitHub is the meeting place in the middle.

## Step 3: The Happy Path (Taking Turns)

**Sam** adds a joke and pushes:

```bash
# Sam's computer
git pull
# ...adds a joke about a volcano to jokes.md...
git commit -am "Add volcano joke"
git push
```

**Alex** gets it:

```bash
# Alex's computer
git pull
```

Easy! As long as you take turns, it's just push and pull.

## Step 4: The Rejected Push 🚫

Now you **both** work at the same time, without pulling first:

- Sam adds `school.md` with school jokes, commits, and **pushes first**. ✅
- Alex adds a joke to `animals.md`, commits, and tries to push...

```bash
# Alex's computer
git push
```

```
To https://github.com/alex-codes-jokes/joke-book.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'https://github.com/alex-codes-jokes/joke-book.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
```

**This is normal and nothing is broken.** Here's why it happened:

```mermaid
sequenceDiagram
    participant A as 💻 Alex
    participant G as ☁️ GitHub
    participant S as 💻 Sam
    A->>G: git pull
    S->>G: git pull
    Note over A,S: both start with the same commits
    A->>A: commit animal joke
    S->>S: commit school jokes
    S->>G: git push ✅
    A->>G: git push
    G--xA: ❌ rejected! I have Sam's commit and you don't
    A->>G: git pull
    G-->>A: Sam's commit, merged in
    A->>G: git push ✅
```

GitHub refuses because accepting Alex's push would **throw away Sam's
commit**. Git protects everyone's work.

## Step 5: Fix It — Pull, Then Push

```bash
git pull
```

Because Alex and Sam changed **different files**, Git merges
automatically. Git may open your editor for a merge commit message.
Just save and close it (in nano: `Ctrl+O`, Enter, `Ctrl+X`).

```
Merge made by the 'ort' strategy.
 school.md | 5 +++++
 1 file changed, 5 insertions(+)
 create mode 100644 school.md
```

Now push:

```bash
git push
```

✅ Success! The history now shows both lines of work joining together:

```mermaid
gitGraph
    commit id: "Add volcano joke"
    branch sam
    checkout sam
    commit id: "Sam: school jokes"
    checkout main
    commit id: "Alex: animal joke"
    merge sam id: "Merge from GitHub"
```

(There's no branch really called `sam` here. Sam's commit came from
`origin/main`, but that's the shape of what happened.)

## Step 6: When It's a Conflict

If Alex and Sam changed **the same line** of the same file, `git pull`
reports a merge conflict, exactly like Lesson 8:

```
CONFLICT (content): Merge conflict in jokes.md
Automatic merge failed; fix conflicts and then commit the result.
```

Same recipe:

1. Open the file, choose the final text, delete the markers.
2. `git add jokes.md`
3. `git commit`
4. `git push`

Then tell Sam you resolved it, so they `git pull` too.

## The Team Rhythm 🥁

```mermaid
flowchart LR
    P1["⬇️ git pull"] --> W["✏️ work"]
    W --> C["💾 commit"]
    C --> P2["⬇️ git pull<br/>(get teammates' work)"]
    P2 --> PU["⬆️ git push"]
    PU --> P1
```

Tips for a happy team:

- **Pull often**, especially before you start and before you push.
- **Push often**, so teammates get your work sooner.
- **Talk!** "I'm editing the title" avoids conflicts before they happen.
- **Split the work** by file: "I'll do `animals.md`, you do `school.md`."

## Seeing Who Did What

```bash
git log --oneline --graph
git log --author="Sam"
git blame jokes.md
```

`git blame` shows who last changed **each line** of a file, and in which
commit. (Despite the name, it's for finding out *who to ask*, not who to
blame! 😄)

## Try It (during the lesson)

1. Invite your partner as a collaborator. Have them clone the repository.
2. Take turns: one person pushes a joke, the other pulls and sees it.
3. Cause a **rejected push** on purpose: both commit, one pushes, then the
   other tries. Fix it with pull-then-push.

## 🏠 Homework

1. With your partner, each add **three** jokes to **different** files at
   the same time. Get everything onto GitHub, then run
   `git log --oneline --graph` and draw what you see.
2. Now both change the **title line** of `jokes.md` at the same time.
   Resolve the conflict together and push.
3. Run `git blame jokes.md`. Find a line Sam wrote and a line you wrote.
4. Your push was rejected with `(fetch first)`. Explain to a friend, in
   your own words, why GitHub rejected it.
5. What's the "team rhythm"? Write the five steps from memory.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Whoever pushes second gets rejected, pulls (automatic merge, since the
   files are different), then pushes. The graph shows two lines joining in
   a merge commit.
2. Whoever pulls second gets a conflict. Fix the file, `git add`,
   `git commit`, `git push`, then the other person runs `git pull`.
3. Each line shows a commit ID, an author name, and a date.
4. GitHub had a commit (from a teammate) that I didn't have. Accepting my
   push would have erased it, so GitHub asked me to pull first and combine
   our work.
5. Pull → work → commit → pull → push.

</details>
