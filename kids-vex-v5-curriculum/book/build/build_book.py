"""Build 'VEX V5 Robotics for Kids' as a printable PDF book from the course's Markdown lessons.

Usage (from this folder):
    python3 build_book.py [--out ../vex-v5-robotics-for-kids.pdf] [--work /tmp/vex-book]

Needs: Python packages `markdown`, `pymdown-extensions`, `pypdf`, `Pillow`; Node + puppeteer (bundled with
@mermaid-js/mermaid-cli, found via npx); and `npx -p @mermaid-js/mermaid-cli mmdc` for diagrams.
"""
import argparse, glob, hashlib, html, json, os, re, shutil, subprocess, sys
import markdown
from PIL import Image
from pypdf import PdfReader, PdfWriter

HERE = os.path.dirname(os.path.abspath(__file__))
COURSE = os.path.abspath(os.path.join(HERE, "..", ".."))
TITLE = "VEX V5 Robotics for Kids"
SUBTITLE = "Build, code, and compete with Rover"

ap = argparse.ArgumentParser()
ap.add_argument("--out", default=os.path.join(HERE, "..", "vex-v5-robotics-for-kids.pdf"))
ap.add_argument("--work", default=os.path.join(HERE, "_work"))
args = ap.parse_args()
WORK = os.path.abspath(args.work)
os.makedirs(os.path.join(WORK, "diagrams"), exist_ok=True)
os.makedirs(os.path.join(WORK, "stills"), exist_ok=True)

TRACKS = [
    (1, 8, "Track 1", "Meet V5 and Build", "#1e88e5",
     "Get to know robots, every part and tool in the kit, the V5 Brain and motors, and build Rover's drivetrain."),
    (9, 15, "Track 2", "Programming with VEXcode V5", "#43a047",
     "Bring Rover to life with Python: driving, the arm and claw, driver control, sensors, and smarter code."),
    (16, 18, "Track 3", "Competition", "#ef6c00",
     "Learn how VEX competitions work, write competition code, and take on the capstone challenge."),
]
def track_of(n):
    return next(t for t in TRACKS if t[0] <= n <= t[1])

# ---------------------------------------------------------------- helpers
def uri(path):
    return "file://" + os.path.abspath(path)

def render_mermaid(code):
    h = hashlib.sha1(code.encode()).hexdigest()[:12]
    src = os.path.join(WORK, "diagrams", h + ".mmd")
    out = os.path.join(WORK, "diagrams", h + ".png")   # PNG: Chrome's PDF printer chokes on many SVG images
    if not os.path.exists(out):
        open(src, "w").write(code)
        cfg = os.path.join(WORK, "diagrams", "config.json")
        if not os.path.exists(cfg):
            json.dump({"theme": "default", "themeVariables": {"fontFamily": "Avenir Next, Helvetica, Arial, sans-serif"}}, open(cfg, "w"))
        subprocess.run(["npx", "-y", "-p", "@mermaid-js/mermaid-cli", "mmdc", "-q", "-i", src, "-o", out,
                        "-c", cfg, "-b", "white", "-s", "2.5"], check=True, capture_output=True)
    return out

def gif_still(path):
    """Pick a representative frame (about 80% through) from an animated GIF."""
    name = os.path.splitext(os.path.basename(path))[0]
    out = os.path.join(WORK, "stills", name + ".png")
    if not os.path.exists(out):
        im = Image.open(path)
        n = getattr(im, "n_frames", 1)
        im.seek(int(n * 0.8))
        im.convert("RGB").save(out)
    return out

LESSON_FILES = {}
for f in glob.glob(os.path.join(COURSE, "lesson-*.md")):
    n = int(re.search(r"lesson-(\d+)", os.path.basename(f)).group(1))
    LESSON_FILES[n] = f

def fix_links(md, base):
    # images: relative -> absolute file URIs; GIF animations -> still frames
    def img(m):
        alt, p = m.group(1), m.group(2)
        if p.startswith(("http", "file:")): return m.group(0)
        full = os.path.join(base, p)
        if p.endswith(".gif"): full = gif_still(full)
        return f"![{alt}]({uri(full)})"
    md = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", img, md)
    def src(m):
        p = m.group(1)
        if p.startswith(("http", "file:")): return m.group(0)
        full = os.path.join(base, p)
        if p.endswith(".gif"): full = gif_still(full)
        return f'src="{uri(full)}"'
    md = re.sub(r'src="([^"]+)"', src, md)
    # <a href=...> wrappers around images (video previews): drop the link
    md = re.sub(r'<a href="[^"]+">(<img[^>]+>)</a>', r"\1", md)
    # text links
    def link(m):
        text, p = m.group(1), m.group(2)
        if p.startswith(("http", "file:", "#")): return m.group(0)
        lm = re.match(r"lesson-(\d+)", os.path.basename(p))
        if lm: return f"[{text}](#lesson-{int(lm.group(1))})"
        return text          # other local files (videos, other courses): keep the words only
    md = re.sub(r"(?<!!)\[([^\]]+)\]\(([^)\s]+)\)", link, md)
    return md

def process_mermaid(md):
    # protect ````-fenced blocks (examples that *contain* mermaid code)
    keep = []
    def protect(m):
        keep.append(m.group(0)); return f"@@KEEP{len(keep) - 1}@@"
    md = re.sub(r"^````.*?^````\s*$", protect, md, flags=re.S | re.M)
    def mer(m):
        indent, code = m.group(1), m.group(2)
        code = "\n".join(l[len(indent):] if l.startswith(indent) else l for l in code.split("\n"))
        png = render_mermaid(code)
        im = Image.open(png)
        w, h = im.width / 2.5 * 0.85, im.height / 2.5 * 0.85   # rendered at 2.5x: show near natural size
        if h > 600: w *= 600 / h                                # keep tall diagrams on one page
        return f'{indent}<img alt="diagram" src="{uri(png)}" style="width:{w:.0f}px">'
    md = re.sub(r"^([ \t]*)```mermaid\n(.*?)\n[ \t]*```[ \t]*$", mer, md, flags=re.S | re.M)
    for i, k in enumerate(keep):
        md = md.replace(f"@@KEEP{i}@@", k)
    return md

ANSWERS = {}
def pull_answers(md, n):
    def rep(m):
        ANSWERS.setdefault(n, []).append(m.group(1).strip())
        return "\n> 🔑 **Answers and hints** are in the **Answer Key** at the back of the book.\n"
    return re.sub(r"<details>\s*<summary>.*?</summary>(.*?)</details>", rep, md, flags=re.S)

MD_EXT = ["tables", "pymdownx.superfences", "attr_list", "md_in_html", "sane_lists"]   # superfences: code blocks inside lists
def md2html(md):
    return markdown.markdown(md, extensions=MD_EXT, output_format="html")

def split_list_fences(md):
    """'1. ```python' -> '1. One way to do it:' + fence on its own line (Markdown needs that)."""
    def rep(m):
        ind, mark, lang = m.group(1), m.group(2), m.group(3)
        pad = ind + " " * (len(mark) + 1)
        return f"{ind}{mark} One way to do it:\n\n{pad}```{lang}"
    md = re.sub(r"^([ \t]*)(\d+\.|[-*])[ \t]+```([\w-]*)[ \t]*$", rep, md, flags=re.M)
    # a blank line after each *closing* fence, so the next list item isn't glued to it
    out, inside = [], False
    lines = md.split("\n")
    for i, line in enumerate(lines):
        out.append(line)
        if re.match(r"^[ \t]*(```|~~~)", line):
            inside = not inside
            if not inside and i + 1 < len(lines) and lines[i + 1].strip():
                out.append("")
    return "\n".join(out)

def prep(md, base, n=None):
    if n is not None: md = pull_answers(md, n)
    md = split_list_fences(md)
    md = process_mermaid(md)
    md = fix_links(md, base)
    # the book can't play animations: relabel
    md = md.replace("🎬 **Watch it move:**", "🎬 **From the video** (a still from the animation):")
    return md

def marker(key):
    return f'<span class="marker">@@{key}@@</span>'

# ---------------------------------------------------------------- content
readme = open(os.path.join(COURSE, "README.md")).read()
sections = {}
for part in re.split(r"^## ", readme, flags=re.M)[1:]:
    head, _, body = part.partition("\n")
    sections[head.strip()] = body

lessons_html = []
toc_rows = []
for n in sorted(LESSON_FILES):
    f = LESSON_FILES[n]
    md = open(f).read()
    title_line, _, body = md.partition("\n")
    title = re.sub(r"^#\s*Lesson\s*\d+:\s*", "", title_line).strip()
    t = track_of(n)
    if n == t[0]:
        lessons_html.append(f"""
<section class="track" style="--tc:{t[4]}" id="track-{t[2][-1]}">
  {marker('T' + t[2][-1])}
  <div class="track-panel">
    <div class="track-label">{t[2]}</div>
    <h1 class="track-title">{t[3]}</h1>
    <p class="track-desc">{t[5]}</p>
    <ol class="track-list" start="{t[0]}">
      {''.join(f'<li><a href="#lesson-{k}">{html.escape(re.sub(r"^#\s*Lesson\s*\d+:\s*", "", open(LESSON_FILES[k]).readline()).strip())}</a></li>' for k in range(t[0], t[1] + 1))}
    </ol>
  </div>
</section>""")
        toc_rows.append(("track", t[2] + ": " + t[3], "T" + t[2][-1], t[4]))
    body_html = md2html(prep(body, COURSE, n))
    lessons_html.append(f"""
<section class="lesson" id="lesson-{n}" style="--tc:{t[4]}">
  {marker('L' + str(n))}
  <div class="lesson-head"><div class="num"><span>LESSON</span>{n}</div><h1>{html.escape(title)}</h1></div>
  {body_html}
</section>""")
    toc_rows.append(("lesson", f"{n}. {title}", "L" + str(n), t[4]))

# front matter
intro_md = "\n\n".join([
    "## Who this book is for\n" + sections["Who this is for"],
    "## What you need\n" + sections["What you need"],
    "## How to use this book\n" + sections["How to use this course"].replace(
        "hidden in a\n   collapsed section at the bottom", "in the Answer Key at the back"),
    "## The big picture: how every robot works\n" + sections["The Big Picture: How Every Robot Works"],
    "## The roadmap\n" + sections["The Roadmap"],
    "## 🎬 Watch the video, too!\nThis book goes with a free 3-minute animated video, **VEX V5 Robotics: Meet Rover!**, "
    "found in the course folder at `kids-vex-v5-curriculum/videos/vex-v5-meet-rover.mp4`. "
    "Watch it before Lesson 1. Many lessons in this book show a picture from it.",
])
safety_md = "## Safety first 🦺\n" + sections["Safety first 🦺"] + "\n\n## A note for the grown-up helping out\n" + sections["A note for the grown-up helping out"]
front_html = md2html(prep(intro_md, COURSE))
safety_html = md2html(prep(safety_md, COURSE))

answers_html = []
for n in sorted(ANSWERS):
    title = re.sub(r"^#\s*Lesson\s*\d+:\s*", "", open(LESSON_FILES[n]).readline()).strip()
    t = track_of(n)
    body = "\n\n".join(md2html(prep(a, COURSE)) for a in ANSWERS[n])
    answers_html.append(f'<div class="ans" style="--tc:{t[4]}"><h3><span class="ans-num">{n}</span>{html.escape(title)}</h3>{body}</div>')

cheat_html = md2html(prep(sections["Python Cheat Sheet (VEXcode V5)"], COURSE))
credits_md = open(os.path.join(COURSE, "images", "CREDITS.md")).read().partition("\n")[2]
credits_md = credits_md.replace("in Lesson 2", "in Lesson 2 of this book")
credits_html = md2html(fix_links(credits_md, os.path.join(COURSE, "images")))

# ---------------------------------------------------------------- page HTML
CSS = open(os.path.join(HERE, "book.css")).read()

def toc_html(pages=None):
    rows = []
    for kind, label, key, color in toc_rows + [("back", "Answer Key", "ANS", "#6a1b9a"),
                                                ("back", "Python Cheat Sheet", "CHEAT", "#6a1b9a"),
                                                ("back", "Image Credits", "CRED", "#6a1b9a")]:
        pg = str(pages.get(key, "")) if pages else "000"
        href = {"L": "#lesson-", "T": "#track-"}.get(key[0], "#") + key[1:] if key[0] in "LT" else "#" + key.lower()
        rows.append(f'<a class="toc-row {kind}" href="{href}" style="--tc:{color}"><span class="toc-label">{html.escape(label)}</span>'
                    f'<span class="toc-dots"></span><span class="toc-page">{pg}</span></a>')
    return "\n".join(rows)

def build_html(pages=None):
    return f"""<!doctype html><html><head><meta charset="utf-8"><title>{TITLE}</title><style>{CSS}</style></head><body>
<section class="front" id="about">
  {marker('ABOUT')}
  <h1 class="book-h1">About this book</h1>
  <p class="lead">This book teaches you to <b>build, program, and compete</b> with a VEX V5 robot named <b>Rover</b>.
  It has everything from the online course: 18 lessons, real photos, labeled pictures, diagrams, Python code, and homework,
  with an Answer Key at the back.</p>
  {front_html}
</section>
<section class="toc" id="contents">
  {marker('TOC')}
  <h1 class="book-h1">Contents</h1>
  <div class="toc-list">{toc_html(pages)}</div>
</section>
<section class="front" id="safety">
  {marker('SAFE')}
  {safety_html}
</section>
{''.join(lessons_html)}
<section class="back" id="ans">
  {marker('ANS')}
  <h1 class="book-h1">Answer Key</h1>
  <p class="lead">Try every homework question yourself first. Stuck? Peek here, then go back and try again!</p>
  <div class="answers">{''.join(answers_html)}</div>
</section>
<section class="back" id="cheat">
  {marker('CHEAT')}
  <h1 class="book-h1">Python Cheat Sheet</h1>
  <p class="lead">The VEXcode V5 Python commands used in this book, and where to learn each one.</p>
  {cheat_html}
</section>
<section class="back" id="cred">
  {marker('CRED')}
  <h1 class="book-h1">Image Credits</h1>
  {credits_html}
  <p class="small">This book is part of the free <b>Kids Programming Tutor</b> curriculum (MIT License), except the photos listed above,
  which keep their own licenses.</p>
</section>
</body></html>"""

def cover_html():
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body class="cover-body">
<div class="cover">
  <div class="cover-top">
    <div class="cover-kicker">A step-by-step guide for ages 11–14</div>
    <div class="cover-title">VEX V5 Robotics<br><span>for Kids</span></div>
    <div class="cover-sub">{SUBTITLE}</div>
  </div>
  <img class="cover-art" src="{uri(os.path.join(HERE, 'cover-art.png'))}">
  <div class="cover-bottom">
    <div class="cover-chips"><span style="background:#1e88e5">Build</span><span style="background:#43a047">Code</span><span style="background:#ef6c00">Compete</span></div>
    <div class="cover-note">18 lessons · real photos · Python code · homework with answers</div>
  </div>
</div></body></html>"""

def print_pdf(html_path, pdf_path, cover=False):
    subprocess.run(["node", os.path.join(HERE, "print_pdf.js"), html_path, pdf_path, "cover" if cover else "body", TITLE],
                   check=True)

def find_pages(pdf_path):
    pages = {}
    for i, p in enumerate(PdfReader(pdf_path).pages, 1):
        for key in re.findall(r"@@([A-Z0-9]+)@@", p.extract_text() or ""):
            pages.setdefault(key, i)
    return pages

# ---------------------------------------------------------------- build
body_html_path = os.path.join(WORK, "book.html")
open(body_html_path, "w").write(build_html())
print("pass 1: laying out pages...")
print_pdf(body_html_path, os.path.join(WORK, "body.pdf"))
pages = find_pages(os.path.join(WORK, "body.pdf"))
missing = [k for _, _, k, _ in toc_rows if k not in pages]
if missing: print("warning: markers not found:", missing)
open(body_html_path, "w").write(build_html(pages))
print("pass 2: adding page numbers to the contents...")
print_pdf(body_html_path, os.path.join(WORK, "body.pdf"))
pages2 = find_pages(os.path.join(WORK, "body.pdf"))
if pages2 != pages: print("note: page numbers shifted between passes:", {k: (pages.get(k), v) for k, v in pages2.items() if pages.get(k) != v})

cover_path = os.path.join(WORK, "cover.html")
open(cover_path, "w").write(cover_html())
print_pdf(cover_path, os.path.join(WORK, "cover.pdf"), cover=True)

w = PdfWriter()
for part in ("cover.pdf", "body.pdf"):
    for p in PdfReader(os.path.join(WORK, part)).pages:
        w.add_page(p)
w.add_metadata({"/Title": TITLE, "/Subject": SUBTITLE, "/Author": "Kids Programming Tutor"})
out = os.path.abspath(args.out)
with open(out, "wb") as fh:
    w.write(fh)
print("done:", out, len(w.pages), "pages", round(os.path.getsize(out) / 1e6, 1), "MB")
