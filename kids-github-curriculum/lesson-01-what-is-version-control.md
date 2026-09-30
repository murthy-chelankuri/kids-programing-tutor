# Lesson 1: What is Version Control?

## The Big Idea

**Version control** is a way of keeping *every* version of your work, so
you can go back to any earlier version whenever you want, see exactly
what changed, and work with other people without overwriting each other.

**Git** is the most popular version control tool in the world. It runs
on your computer. **GitHub** is a website where people store and share
their Git projects. This course teaches both, starting with Git.

🎬 **Watch it move:**

![Animation: a character walks along a path, planting a flag at each save point. Each flag becomes a commit, and a card shows what, who, when and why](videos/animations/save.gif)

*From the course video, [Git & GitHub: The Joke-Book Adventure](videos/git-joke-book-adventure.mp4).*

## Analogy: Save Points in a Video Game

In a video game, before fighting a boss, you **save the game**. If the
boss wins, you don't start the whole game over. You go back to your save
point and try again.

Now imagine a game where:

- You can make as many save points as you want.
- Each save point has a little note: *"Just got the golden key."*
- You can look at the list of every save point you ever made.
- You and a friend can play the same world on different computers,
  then *combine* your progress.

That's Git. Every save point is called a **commit**.

## Life Without Version Control

Have you ever seen a folder like this?

```
📁 My School Project
   📄 story.docx
   📄 story-v2.docx
   📄 story-v2-FIXED.docx
   📄 story-final.docx
   📄 story-final-REALLY-final.docx
   📄 story-final-REALLY-final-use-this-one.docx
```

Problems with this:

- Which one is the newest? Hard to tell.
- What changed between `v2` and `final`? You'd have to read both.
- Your friend edited `story-final.docx` while you edited
  `story-v2-FIXED.docx`. Now whose version wins?

## Life With Version Control

With Git you keep **one** file, `story.md`, and Git remembers its history
for you:

```mermaid
flowchart LR
    C1["💾 Save 1<br/>Wrote the title"] --> C2["💾 Save 2<br/>Added chapter 1"]
    C2 --> C3["💾 Save 3<br/>Fixed spelling"]
    C3 --> C4["💾 Save 4<br/>Added the dragon"]
    C4 --> NOW(["📄 story.md<br/>what you see today"])
```

Each arrow points from an older save to a newer one. You only ever see
one `story.md`, but Git can bring back *any* of those four versions.

## What Git Remembers for Every Save Point

| Git remembers... | Example |
|------------------|---------|
| **What** changed | Line 12: "dragon" was added |
| **Who** changed it | Alex |
| **When** | Saturday, 3:42 PM |
| **Why** (a message you write) | "Added the dragon to chapter 2" |

## Git vs. GitHub

People mix these up all the time. They're different things:

```mermaid
flowchart LR
    subgraph YOU["💻 Your Computer"]
    G["🔧 Git<br/>the tool that makes save points"]
    end
    subgraph WEB["☁️ The Internet"]
    H["🐙 GitHub<br/>a website that stores copies<br/>and helps people team up"]
    end
    G <-->|"upload & download"| H
```

| | Git | GitHub |
|--|-----|--------|
| What is it? | A program | A website |
| Where does it run? | Your computer | The internet |
| Needs internet? | No | Yes |
| Made by | Linus Torvalds, in 2005 | A company, started in 2008 |
| Analogy | A camera | A photo-sharing website |

You can use Git without GitHub (like taking photos you never share).
GitHub uses Git underneath (you can't share photos you never took).

## Who Uses This?

Almost every programmer. The code for Python itself, Minecraft mods,
Wikipedia's software, NASA's Mars helicopter, and millions of school
projects all live in Git repositories. When you learn Git, you're
learning the same tool professionals use every day.

## The Joke-Book Project 😂

Throughout this course you'll build a **joke-book**: a small project with
your favorite jokes. It starts as one text file. By the end it will be a
real website on the internet, built together with a friend (we'll call
them **Sam**), with a robot that checks every joke has a punchline.

```mermaid
flowchart LR
    A["Track 1<br/>📄 jokes on your computer"] --> B["Track 2<br/>☁️ jokes on GitHub,<br/>Sam adds some too"]
    B --> C["Track 3<br/>🌍 a joke website<br/>anyone can visit"]
```

## Try It (during the lesson)

No computer needed yet. On paper:

1. Write a 3-sentence story.
2. Change one word and rewrite it below. Write "Save 2" next to it and a
   note saying what you changed.
3. Do it once more ("Save 3").
4. Now answer: what did the story say at Save 1? You can answer instantly
   because you kept every version. That's version control!

## 🏠 Homework

1. In your own words, what is the difference between Git and GitHub?
2. Find a folder on your computer (or a family member's) with files
   named like `final`, `final2`, `new`, `old`. How would version control
   make that folder simpler?
3. A *commit* stores four things. What are they?
4. Your friend says "I don't need Git, I'll just never make mistakes."
   Give two reasons Git is still useful even if you never made a mistake.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Git is a program on your computer that makes save points (commits).
   GitHub is a website where you can store copies of Git projects and
   work with other people.
2. You'd keep just one file. All the old versions still exist inside Git's
   history, with notes explaining each change, so you don't need copies
   with confusing names.
3. What changed, who changed it, when, and why (the commit message).
4. Any two of: working with other people without overwriting each other;
   seeing the history of how a project grew; trying risky experiments
   safely (Lesson 7); backing up your work online (Lesson 10); being able
   to show exactly what changed and when.

</details>
