# Lesson 16: GitHub Pages — Publish a Website

## The Big Idea

**GitHub Pages** turns a repository into a **real website** that anyone
in the world can visit, for free. You put an `index.html` file in your
repository, flip a switch in Settings, and GitHub gives you a web
address like:

```
https://alex-codes-jokes.github.io/joke-book/
```

Every time you push a change, the website updates automatically.

## Analogy: A Shop Window

Your repository is the workshop in the back, full of tools and
half-finished projects. GitHub Pages is the **shop window** at the
front. Whatever you place there (`index.html`) is displayed to everyone
walking past on the internet.

## How It Works

```mermaid
flowchart LR
    E["✏️ Edit index.html"] --> C["💾 git commit"]
    C --> P["⬆️ git push"]
    P --> G["☁️ GitHub repository"]
    G --> B["🤖 GitHub Pages<br/>builds the site"]
    B --> W["🌍 alex-codes-jokes.github.io/joke-book<br/>anyone can visit"]
```

## Step 1: Make a Web Page

In your `joke-book` folder, on a new branch:

```bash
git switch main
git pull
git switch -c website
```

Create a file called `index.html`. (The name matters! `index.html` is
the page web servers show by default.)

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>The Joke Book</title>
  <style>
    body {
      font-family: sans-serif;
      background: #fff8e1;
      max-width: 600px;
      margin: 40px auto;
      padding: 0 16px;
    }
    h1 { color: #e65100; text-align: center; }
    .joke {
      background: white;
      border-radius: 12px;
      padding: 16px;
      margin: 16px 0;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
    }
    .punchline { font-weight: bold; color: #2e7d32; }
  </style>
</head>
<body>
  <h1>😂 The Joke Book</h1>

  <div class="joke">
    <p>Why did the scarecrow win an award?</p>
    <p class="punchline">Because he was outstanding in his field!</p>
  </div>

  <div class="joke">
    <p>What do you call a fish without eyes?</p>
    <p class="punchline">A fsh!</p>
  </div>

  <p>Made by Alex and Sam while learning Git.</p>
</body>
</html>
```

## A Tiny Bit of HTML

HTML uses **tags** in angle brackets. Most come in pairs: an opening tag
and a closing tag with a `/`.

| Tag | What it does |
|-----|-------------|
| `<h1>...</h1>` | A big heading |
| `<p>...</p>` | A paragraph |
| `<div>...</div>` | A box that groups things together |
| `<style>...</style>` | Colors and layout (this part is called **CSS**) |
| `<title>...</title>` | The text on the browser tab |

**See it before publishing:** double-click `index.html` in your file
browser, and it opens in your web browser. Edit, save, refresh, repeat!

## Step 2: Commit, Push, and Merge

```bash
git add index.html
git commit -m "Add joke website homepage"
git push -u origin website
```

Open a pull request, get Sam to review it, and merge it into `main`
(Lesson 13). Then update your local copy:

```bash
git switch main
git pull
```

## Step 3: Turn On GitHub Pages

> ⚠️ Free GitHub Pages needs a **public** repository. If yours is
> private, change it in **Settings** → **General** → scroll to the
> bottom → **Change visibility**. Check with a grown-up that nothing
> private is in it first!

1. Go to your repository → **Settings** → **Pages** (in the left menu).
2. Under **Build and deployment** → **Source**, pick
   **Deploy from a branch**.
3. Under **Branch**, pick **`main`** and **`/ (root)`**, then **Save**.
4. Wait a minute or two, then refresh the page. At the top it says:
   **"Your site is live at https://alex-codes-jokes.github.io/joke-book/"**

Click it. **Your website is on the internet!** 🎉🌍 Send the link to your
family.

## What Happens When You Push

```mermaid
sequenceDiagram
    participant Y as 💻 You
    participant G as ☁️ GitHub
    participant P as 🤖 Pages
    participant V as 🌍 Visitor
    Y->>G: git push to main
    G->>P: main changed, rebuild!
    P->>P: build and publish (about a minute)
    V->>P: visits your-name.github.io/joke-book
    P-->>V: the newest version of your site
```

You can watch the build in the **Actions** tab. It shows a job called
**pages build and deployment**. (That's a sneak peek at Lesson 17!)

## Updating the Site

Just use Git as usual:

```bash
git switch -c more-jokes-on-site
# ...add another <div class="joke"> to index.html...
git commit -am "Add bicycle joke to website"
git push -u origin more-jokes-on-site
# open a PR, merge it, and the site updates in about a minute
```

> 💡 Don't see your change? Wait a minute, then do a **hard refresh**:
> `Ctrl+Shift+R` (Windows/Linux) or `⌘+Shift+R` (Mac). Browsers like to
> remember old versions.

## Website Addresses

| Repository name | Website address |
|-----------------|----------------|
| `joke-book` | `https://USERNAME.github.io/joke-book/` |
| `USERNAME.github.io` (special!) | `https://USERNAME.github.io/` |

If you name a repository **exactly** `your-username.github.io`, it
becomes your main personal website with the short address.

## Try It (during the lesson)

1. Build the `index.html` above and open it locally in your browser.
2. Change the background color (`#fff8e1`) to something else. Refresh to
   see it.
3. Push, merge, and turn on GitHub Pages. Visit your live site!

## 🏠 Homework

1. Add **all** your jokes from `jokes.md` to the website.
2. Change the colors to your own style. Try `background: lightblue;` or
   look up "CSS color names."
3. Add a link at the bottom to your repository:
   `<a href="https://github.com/YOUR-NAME/joke-book">See the code</a>`
4. With your partner: close the issues you planned in Lesson 15's
   homework, using PRs with `Fixes #N`.
5. **Think about it:** why must a free GitHub Pages repository be public?
   What should you check before making a repository public?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Copy the `<div class="joke">...</div>` block once per joke, changing
   the text each time.
2. Change the values after `background:` and `color:` in the `<style>`
   section.
3. Put the `<a>` tag inside a `<p>` near the bottom of `<body>`.
4. One branch and one PR per issue, each with `Fixes #N` in the
   description.
5. On free accounts, GitHub Pages sites come from public repositories, and
   the website itself is always public. Before making anything public,
   check there's no personal information: real full names, school,
   address, photos, passwords.

</details>
