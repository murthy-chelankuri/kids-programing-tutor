# 📘 VEX V5 Robotics for Kids — The Book

**[vex-v5-robotics-for-kids.pdf](vex-v5-robotics-for-kids.pdf)** is the
whole course as one printable, illustrated book (164 pages, US Letter):

- A full-color cover starring Rover
- "About this book", a roadmap, and **safety rules** to read with a grown-up
- A **table of contents with page numbers** (the entries are clickable in the PDF)
- Three colorful **track divider pages**
- All **18 lessons**, with real photos, labeled 3D pictures, drawings,
  diagrams, Python code, "Try It" activities, and homework
- A still picture from each lesson's animation from the course video
- An **Answer Key** at the back (so the answers aren't right under the questions!)
- A **Python cheat sheet** and **image credits**

It prints well in color or black and white. For a take-anywhere copy,
print double-sided and staple, or take it to a print shop for
spiral binding.

## Rebuilding the book

The book is generated from the lesson files, so after you edit a lesson,
rebuild it to keep them in sync:

```bash
cd kids-vex-v5-curriculum/book/build
pip install markdown pymdown-extensions pypdf Pillow
npx -y -p @mermaid-js/mermaid-cli mmdc --version   # downloads the diagram tool + headless Chrome once
python3 build_book.py                              # writes ../vex-v5-robotics-for-kids.pdf (a few minutes)
```

| File | What it does |
|------|--------------|
| `build/build_book.py` | Reads the lessons, draws the diagrams, moves homework answers to the Answer Key, lays out the pages, and adds page numbers to the contents |
| `build/book.css` | How the book looks: fonts, colors, lesson badges, tables, code boxes |
| `build/print_pdf.js` | Prints the pages to PDF with headless Chrome |
| `build/cover-art.png` | The cover picture of Rover |
