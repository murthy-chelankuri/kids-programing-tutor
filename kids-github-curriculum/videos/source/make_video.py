"""Render 'Git & GitHub: The Joke-Book Adventure' as an MP4 with narration."""
import json, math, subprocess, sys, wave, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from script import SCENES

W, H, FPS = 1280, 720, 30
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
ONLY = sys.argv[1:]            # optional: render only these scene keys (preview mode)

# ---------------------------------------------------------------- fonts
FONT_PATH = "/System/Library/Fonts/SFNSRounded.ttf"
_fc = {}
def font(size, weight="Bold"):
    size = max(int(size), 1)
    k = (size, weight)
    if k not in _fc:
        f = ImageFont.truetype(FONT_PATH, size)
        f.set_variation_by_name(weight)
        _fc[k] = f
    return _fc[k]
MONO = "/System/Library/Fonts/Menlo.ttc"
def mono(size):
    size = max(int(size), 1)
    k = ("mono", size)
    if k not in _fc:
        _fc[k] = ImageFont.truetype(MONO, size, index=1)
    return _fc[k]

# ---------------------------------------------------------------- colors
BG1, BG2 = (255, 248, 231), (232, 244, 253)
INK = (38, 50, 56)
SOFT = (96, 125, 139)
ORANGE, BLUE, GREEN, RED, PURPLE, YELLOW, TEAL = (255, 145, 0), (30, 136, 229), (67, 160, 71), (229, 57, 53), (142, 36, 170), (253, 216, 53), (0, 150, 136)
WHITE = (255, 255, 255)

# ---------------------------------------------------------------- timeline
meta = json.load(open("audio/meta.json"))
GAP, SCENE_PAD, LEAD = 0.55, 0.9, 0.5
timeline = []          # per scene: dict(start, dur, line_starts, line_durs)
t = 0.0
for si, (key, title, lines) in enumerate(SCENES):
    s0 = t
    t += LEAD
    starts, durs = [], []
    for li in range(len(lines)):
        m = next(x for x in meta if x["scene"] == si and x["line"] == li)
        starts.append(t - s0); durs.append(m["dur"])
        m["abs"] = t
        t += m["dur"] + GAP
    t += SCENE_PAD
    timeline.append(dict(key=key, title=title, lines=lines, start=s0, dur=t - s0, ls=starts, ld=durs))
TOTAL = t

# ---------------------------------------------------------------- helpers
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x):
    x = clamp(x); return x * x * (3 - 2 * x)
def back(x):   # overshoot pop
    x = clamp(x); c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def lerp(a, b, p): return a + (b - a) * p
def lerp2(p1, p2, p): return (lerp(p1[0], p2[0], p), lerp(p1[1], p2[1], p))
def mix(c1, c2, p): return tuple(int(lerp(a, b, p)) for a, b in zip(c1, c2))

def rbox(d, box, fill, r=18, outline=None, width=3, shadow=True):
    x0, y0, x1, y1 = box
    if x1 - x0 < 2 * r + 2 or y1 - y0 < 2 * r + 2:
        r = max(0, int(min(x1 - x0, y1 - y0) / 2) - 1)
    if x1 <= x0 or y1 <= y0: return
    box = (x0, y0, x1, y1)
    if shadow:
        d.rounded_rectangle((x0 + 5, y0 + 7, x1 + 5, y1 + 7), r, fill=(0, 0, 0, 40))
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)

def text_c(d, xy, s, f, fill=INK, anchor="mm"):
    d.text(xy, s, font=f, fill=fill, anchor=anchor)

def arrow(d, p1, p2, color, width=6, prog=1.0, head=18):
    if prog <= 0: return
    p2 = lerp2(p1, p2, prog)
    d.line([p1, p2], fill=color, width=width)
    a = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
    pts = [p2, (p2[0] - head * math.cos(a - 0.45), p2[1] - head * math.sin(a - 0.45)),
           (p2[0] - head * math.cos(a + 0.45), p2[1] - head * math.sin(a + 0.45))]
    d.polygon(pts, fill=color)

def face(d, cx, cy, r, color, name=None, happy=True, s=1.0):
    r = r * s
    if r <= 1: return
    d.ellipse((cx - r + 4, cy - r + 6, cx + r + 4, cy + r + 6), fill=(0, 0, 0, 40))
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color, outline=INK, width=3)
    e = r * 0.33
    for ex in (-e, e):
        d.ellipse((cx + ex - r * 0.09, cy - r * 0.18 - r * 0.11, cx + ex + r * 0.09, cy - r * 0.18 + r * 0.11), fill=INK)
    if happy:
        d.arc((cx - r * 0.45, cy - r * 0.2, cx + r * 0.45, cy + r * 0.5), 20, 160, fill=INK, width=max(3, int(r * 0.08)))
    else:
        d.arc((cx - r * 0.35, cy + r * 0.2, cx + r * 0.35, cy + r * 0.6), 200, 340, fill=INK, width=max(3, int(r * 0.08)))
    if name:
        f = font(int(24 * s))
        tw = d.textlength(name, font=f)
        rbox(d, (cx - tw / 2 - 12, cy + r + 10, cx + tw / 2 + 12, cy + r + 46), WHITE, r=12, outline=color, shadow=False)
        text_c(d, (cx, cy + r + 28), name, f)

def laptop(d, cx, cy, s=1.0, label=None, color=BLUE):
    w, h = 170 * s, 110 * s
    rbox(d, (cx - w / 2, cy - h, cx + w / 2, cy), (55, 71, 79), r=int(10 * s))
    d.rounded_rectangle((cx - w / 2 + 10 * s, cy - h + 10 * s, cx + w / 2 - 10 * s, cy - 10 * s), int(6 * s), fill=(207, 235, 252))
    d.rounded_rectangle((cx - w / 2 - 22 * s, cy, cx + w / 2 + 22 * s, cy + 16 * s), int(6 * s), fill=(96, 125, 139))
    if label:
        text_c(d, (cx, cy + 44 * s), label, font(int(26 * s)), color)

def cloud(d, cx, cy, s=1.0, label="GitHub"):
    if s < 0.12: return
    c = WHITE
    blobs = [(-70, 10, 55), (-20, -25, 65), (45, -5, 60), (85, 20, 42), (0, 25, 55)]
    for bx, by, br in blobs:
        d.ellipse((cx + (bx - br) * s + 5, cy + (by - br) * s + 8, cx + (bx + br) * s + 5, cy + (by + br) * s + 8), fill=(0, 0, 0, 30))
    for bx, by, br in blobs:
        d.ellipse((cx + (bx - br) * s, cy + (by - br) * s, cx + (bx + br) * s, cy + (by + br) * s), fill=c, outline=(144, 202, 249), width=3)
    for bx, by, br in blobs:
        d.ellipse((cx + (bx - br) * s + 3, cy + (by - br) * s + 3, cx + (bx + br) * s - 3, cy + (by + br) * s - 3), fill=c)
    if label:
        text_c(d, (cx + 5 * s, cy + 8 * s), label, font(int(34 * s)), INK)

def filecard(d, cx, cy, label, color=WHITE, s=1.0, rot=0, sub=None, lines=3):
    s = max(s, 0.2)
    w, h = 150 * s, 180 * s
    card = Image.new("RGBA", (int(w + 20), int(h + 20)), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    rr = max(2, int(14 * s))
    cd.rounded_rectangle((6, 8, w + 6, h + 8), rr, fill=(0, 0, 0, 45))
    cd.rounded_rectangle((0, 0, w, h), rr, fill=color, outline=INK, width=3)
    for i in range(lines if s >= 0.45 else 0):
        cd.rectangle((int(18 * s), int(60 * s + i * 24 * s), int(w - 18 * s - (i % 2) * 30 * s), int(72 * s + i * 24 * s)), fill=(200, 210, 215))
    cd.text((w / 2, 30 * s), label, font=font(int(20 * s)), fill=INK, anchor="mm")
    if sub:
        cd.text((w / 2, h - 22 * s), sub, font=font(int(17 * s), "Semibold"), fill=SOFT, anchor="mm")
    if rot: card = card.rotate(rot, expand=True, resample=Image.BICUBIC)
    return card, (int(cx - card.width / 2), int(cy - card.height / 2))

def chip(d, cx, cy, s_, color, f=None, pad=18, txt=WHITE, sc=1.0):
    if sc <= 0.02: return
    f = f or mono(int(26 * sc))
    tw = d.textlength(s_, font=f)
    rbox(d, (cx - tw / 2 - pad * sc, cy - 26 * sc, cx + tw / 2 + pad * sc, cy + 26 * sc), color, r=int(14 * sc))
    text_c(d, (cx, cy), s_, f, txt)

def commit_dot(d, x, y, color, s=1.0, r=22):
    r = r * s
    if r < 1: return
    d.ellipse((x - r + 3, y - r + 5, x + r + 3, y + r + 5), fill=(0, 0, 0, 40))
    d.ellipse((x - r, y - r, x + r, y + r), fill=color, outline=WHITE, width=5)

def check(d, cx, cy, s, color=GREEN):
    if s <= 0: return
    r = 40 * s
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)
    d.line([(cx - r * 0.45, cy), (cx - r * 0.1, cy + r * 0.35), (cx + r * 0.5, cy - r * 0.35)], fill=WHITE, width=int(10 * s), joint="curve")

def bubble(d, x, y, w, h, s_, color=WHITE, tail="left", sc=1.0):
    if sc <= 0.02: return
    w2, h2 = w * sc, h * sc
    box = (x, y, x + w2, y + h2)
    rbox(d, box, color, r=20, outline=INK)
    if tail == "left":
        d.polygon([(x + 30 * sc, y + h2 - 2), (x + 10 * sc, y + h2 + 26 * sc), (x + 60 * sc, y + h2 - 2)], fill=color, outline=INK)
        d.line([(x + 32 * sc, y + h2 - 2), (x + 58 * sc, y + h2 - 2)], fill=color, width=5)
    if sc > 0.8:
        yy = y + 22
        for ln in s_.split("\n"):
            d.text((x + 22, yy), ln, font=font(26, "Semibold"), fill=INK); yy += 36

# background
_bg = Image.new("RGB", (W, H))
_g = np.linspace(0, 1, H)[:, None, None]
_bg = Image.fromarray((np.array(BG1)[None, None, :] * (1 - _g) + np.array(BG2)[None, None, :] * _g).repeat(W, 1).astype(np.uint8))
_bgd = ImageDraw.Draw(_bg, "RGBA")
for i in range(40):   # soft dots pattern
    x, y = (i * 173) % W, (i * 97) % H
    _bgd.ellipse((x - 6, y - 6, x + 6, y + 6), fill=(255, 255, 255, 120))

def frame_base(scene, t):
    im = _bg.copy()
    d = ImageDraw.Draw(im, "RGBA")
    # title bar
    p = ease(t / 0.6)
    ty = lerp(-80, 0, p)
    d.rounded_rectangle((30, 18 + ty, W - 30, 86 + ty), 22, fill=WHITE, outline=(255, 204, 128), width=4)
    d.text((60, 52 + ty), scene["title"], font=font(36, "Heavy"), fill=INK, anchor="lm")
    idx = [s["key"] for s in timeline].index(scene["key"]) + 1
    d.text((W - 60, 52 + ty), f"{idx}/{len(timeline)}", font=font(26, "Semibold"), fill=SOFT, anchor="rm")
    return im, d

def caption(d, scene, t):
    ls = scene["ls"]
    k = max([i for i, s in enumerate(ls) if t >= s - 0.15] or [0])
    txt = scene["lines"][k]
    f = font(29, "Semibold")
    words, rows, cur = txt.split(), [], ""
    for w_ in words:
        test = (cur + " " + w_).strip()
        if d.textlength(test, font=f) > W - 180: rows.append(cur); cur = w_
        else: cur = test
    rows.append(cur)
    hgt = 30 + 40 * len(rows)
    y0 = H - 22 - hgt
    d.rounded_rectangle((60, y0, W - 60, H - 22), 20, fill=(38, 50, 56, 225))
    for i, r_ in enumerate(rows):
        d.text((W / 2, y0 + 15 + 20 + 40 * i), r_, font=f, fill=WHITE, anchor="mm")

# ---------------------------------------------------------------- scenes
def sc_title(im, d, t, L):
    p = back((t - 0.2) / 0.8)
    if p > 0:
        f = font(int(64 * max(p, 0.05)), "Black")
        text_c(d, (W / 2, 210), "Git & GitHub", f, ORANGE)
        f2 = font(int(40 * max(p, 0.05)), "Heavy")
        text_c(d, (W / 2, 280), "The Joke-Book Adventure", f2, BLUE)
    # joke book
    pb = back((t - 0.9) / 0.7)
    if pb > 0:
        card, pos = filecard(d, W / 2, 420, "jokes.md", (255, 243, 224), s=pb, rot=math.sin(t * 2) * 4, sub="so funny!")
        im.paste(card, pos, card)
    pa = back((t - L[1]) / 0.6); pb2 = back((t - L[1] - 0.4) / 0.6)
    face(d, 330, 420 + math.sin(t * 3) * 6, 70, ORANGE, "Alex", s=pa)
    face(d, 950, 420 + math.sin(t * 3 + 1) * 6, 70, BLUE, "Sam", s=pb2)

def sc_messy(im, d, t, L):
    names = ["story.docx", "story-v2.docx", "story-final.docx", "story-FIXED.docx", "story-REALLY-final.docx", "use-THIS-one.docx"]
    merge = ease((t - L[3]) / 1.2)
    for i, n in enumerate(names):
        pi = back((t - 0.3 - i * (L[1] + 1.5) / 6) / 0.5)
        if pi <= 0: continue
        x0, y0 = 190 + (i % 3) * 300, 190 + (i // 3) * 190
        x, y = lerp(x0, W / 2 - 160, merge), lerp(y0, 330, merge)
        if merge >= 0.99: continue
        rot = (i * 7 % 11 - 5) * 2 * (1 - merge)
        c = mix(WHITE, (255, 235, 238), clamp((t - L[2]) / 0.5)) if merge < 0.01 else WHITE
        card, pos = filecard(d, x, y, "", c, s=0.62 * pi, rot=rot, lines=2)
        im.paste(card, pos, card)
        text_c(d, (x, y - 30), n, font(18, "Semibold"), INK)
    # question marks
    pq = clamp((t - L[2]) / 0.4) * (1 - merge)
    if pq > 0:
        for i, (qx, qy) in enumerate([(120, 160), (1140, 180), (640, 140), (1150, 450), (110, 470)]):
            text_c(d, (qx, qy + math.sin(t * 5 + i) * 8), "?", font(int(80 * pq), "Black"), RED)
    if merge > 0:
        pc = back((t - L[3] - 0.9) / 0.6)
        card, pos = filecard(d, W / 2 - 160, 330, "story.md", (232, 245, 233), s=max(pc, 0.01) * 1.0, sub="just one file!")
        if pc > 0: im.paste(card, pos, card)
        # history dots
        for i in range(5):
            pdot = back((t - L[3] - 1.4 - i * 0.25) / 0.4)
            commit_dot(d, 700 + i * 95, 330, GREEN, s=pdot)
            if i: d.line([(700 + (i - 1) * 95 + 24, 330), (700 + i * 95 - 24, 330)], fill=GREEN if pdot > 0.5 else (0, 0, 0, 0), width=6)
        if t > L[3] + 2.6:
            text_c(d, (890, 395), "Git remembers every version", font(26), GREEN)

def sc_save(im, d, t, L):
    # path
    pts = [(120, 420), (330, 330), (560, 400), (790, 300), (1030, 360), (1170, 250)]
    for i in range(len(pts) - 1):
        d.line([pts[i], pts[i + 1]], fill=(188, 170, 164), width=26, joint="curve")
    for i in range(len(pts) - 1):
        d.line([pts[i], pts[i + 1]], fill=(215, 204, 200), width=18, joint="curve")
    # walker
    walk = clamp((t - 0.3) / (L[1] + 2.0)) * 0.86
    seg = walk * (len(pts) - 1); si = min(int(seg), len(pts) - 2); fr = seg - si
    wx, wy = lerp2(pts[si], pts[si + 1], fr)
    # flags at points 1..4
    for k in range(1, 5):
        reached = walk * (len(pts) - 1) >= k
        if reached:
            fx, fy = pts[k]
            d.line([(fx, fy), (fx, fy - 90)], fill=INK, width=5)
            d.polygon([(fx, fy - 90), (fx + 60, fy - 72), (fx, fy - 54)], fill=GREEN)
            lab = f"Save {k}" if t < L[1] else f"commit {k}"
            chip(d, fx, fy + 40, lab, BLUE if t >= L[1] else GREEN, f=font(22))
    # boss
    text_c(d, (1170, 180), "BOSS", font(30, "Black"), RED)
    face(d, 1170, 250, 36, (239, 83, 80), happy=False)
    face(d, wx, wy - 40 + abs(math.sin(t * 8)) * -10, 32, ORANGE)
    # commit info card
    pc = back((t - L[2]) / 0.6)
    if pc > 0:
        x0, y0 = 350, 120
        rbox(d, (x0, y0, x0 + 580 * pc, y0 + 170 * pc), WHITE, outline=BLUE)
        if pc > 0.9:
            items = [("WHAT", "added a dragon joke"), ("WHO", "Alex"), ("WHEN", "Saturday 3:42 PM"), ("WHY", "\"Add dragon joke\"")]
            for i, (a, b) in enumerate(items):
                if t > L[2] + 0.5 + i * 0.6:
                    d.text((x0 + 30, y0 + 28 + i * 36), a, font=font(24, "Heavy"), fill=BLUE)
                    d.text((x0 + 150, y0 + 28 + i * 36), b, font=font(24, "Semibold"), fill=INK)

def sc_gitgithub(im, d, t, L):
    pl = back((t - 0.2) / 0.6)
    if pl > 0:
        laptop(d, 300, 400, s=1.3 * pl, label="Git (your computer)", color=ORANGE)
        if pl > 0.9:
            for i in range(3):
                commit_dot(d, 250 + i * 50, 320, ORANGE, s=back((t - 1.0 - i * 0.3) / 0.4), r=16)
    pc = back((t - L[1]) / 0.7)
    if pc > 0:
        cloud(d, 900, 250, s=1.1 * pc)
        arrow(d, (420, 300), (760, 250), BLUE, prog=ease((t - L[1] - 0.6) / 0.6))
        arrow(d, (770, 290), (430, 340), GREEN, prog=ease((t - L[1] - 1.0) / 0.6))
    ps = back((t - L[1] - 2.2) / 0.6)
    if ps > 0:
        laptop(d, 1000, 500, s=0.9 * ps, label="Sam's computer", color=BLUE)
        arrow(d, (930, 320), (990, 380), BLUE, prog=ease((t - L[1] - 2.6) / 0.5))
        face(d, 1130, 440, 34, BLUE, s=ps)
    face(d, 140, 380, 40, ORANGE, s=pl)

def sc_three(im, d, t, L):
    boxes = [(80, 150, 420, 520, "Working Folder", "the playground", ORANGE),
             (470, 150, 810, 520, "Staging Area", "the photo stage", PURPLE),
             (860, 150, 1200, 520, "Repository", "the photo album", GREEN)]
    for i, (x0, y0, x1, y1, a, b, c) in enumerate(boxes):
        pb = back((t - 0.2 - i * 0.3) / 0.6)
        if pb <= 0: continue
        cx = (x0 + x1) / 2
        hh = (y1 - y0) * pb
        rbox(d, (x0, y0, x1, y0 + hh), (255, 255, 255, 235), outline=c, width=5)
        if pb > 0.9:
            text_c(d, (cx, y0 + 40), a, font(32, "Heavy"), c)
            text_c(d, (cx, y0 + 76), b, font(22, "Semibold"), SOFT)
    # stage & album decorations
    if t > 1.2:
        d.rounded_rectangle((520, 430, 760, 460), 8, fill=(206, 147, 216))           # stage
        d.rounded_rectangle((920, 250, 1140, 470), 12, fill=(200, 230, 201), outline=GREEN, width=3)  # album
        d.line([(1030, 250), (1030, 470)], fill=GREEN, width=3)
    # file card journey
    pos_work, pos_stage, pos_repo = (250, 330), (640, 340), (975, 340)
    p_add = ease((t - L[2] - 0.8) / 1.0)
    p_com = ease((t - L[3] - 0.9) / 1.0)
    appear = back((t - L[1]) / 0.6)
    if appear > 0:
        x, y = lerp2(pos_work, pos_stage, p_add)
        x, y = lerp2((x, y), pos_repo, p_com)
        s = lerp(1.0, 0.6, p_com)
        col = (255, 243, 224) if p_com < 1 else (255, 249, 196)
        card, pos = filecard(d, x, y, "jokes.md", col, s=0.85 * appear * s, rot=math.sin(t * 3) * 3 * (1 - p_com), sub="+ new joke")
        im.paste(card, pos, card)
        if p_add < 0.05 and t < L[2] + 0.8:   # pencil wiggle
            px, py = 330 + math.sin(t * 9) * 12, 260 + math.cos(t * 9) * 6
            d.line([(px, py), (px + 50, py - 50)], fill=YELLOW, width=12)
            d.polygon([(px - 6, py + 6), (px + 6, py - 6), (px - 10, py + 10)], fill=INK)
    if t > L[2]:
        arrow(d, (425, 560), (465, 560), PURPLE, prog=1)
        chip(d, 445, 572, "git add", PURPLE, sc=back((t - L[2]) / 0.5))
    if t > L[3]:
        chip(d, 835, 572, 'git commit -m', GREEN, sc=back((t - L[3]) / 0.5))
    if p_com >= 1:   # camera flash
        fl = clamp(1 - (t - (L[3] + 1.9)) / 0.4)
        if fl > 0:
            d.rectangle((0, 0, W, H), fill=(255, 255, 255, int(200 * fl)))
        d.text((1030, 490), '"Add knock-knock joke"', font=font(20, "Semibold"), fill=GREEN, anchor="mm")

def sc_history(im, d, t, L):
    msgs = ["Add first joke", "Add fish joke", "Add penguin joke", "Add bicycle joke", "Add riddle"]
    xs = [180 + i * 230 for i in range(5)]
    y = 300
    for i, m in enumerate(msgs):
        p = back((t - 0.2 - i * 0.45) / 0.5)
        if i and p > 0.3:
            d.line([(xs[i - 1] + 24, y), (xs[i] - 24, y)], fill=BLUE, width=8)
        commit_dot(d, xs[i], y, BLUE, s=p)
        if p > 0.8:
            text_c(d, (xs[i], y + 55), m, font(21, "Semibold"), INK)
            text_c(d, (xs[i], y + 82), f"{['3f9a2c1','5b2e9d1','8d41f07','a7c3e90','c41d8b2'][i]}", mono(18), SOFT)
    # git log panel
    pl = back((t - L[1]) / 0.6) if t < L[2] + 0.2 else 1 - ease((t - L[2] - 0.2) / 0.4)
    if pl > 0.02:
        x0, y0 = 360, 400
        rbox(d, (x0, y0, x0 + 560 * pl, y0 + 145 * pl), (38, 50, 56), outline=None)
        if pl > 0.9:
            d.text((x0 + 20, y0 + 16), "$ git log --oneline", font=mono(20), fill=(129, 199, 132))
            for i, m in enumerate(reversed(msgs[-3:])):
                h = ['c41d8b2', 'a7c3e90', '8d41f07'][i]
                d.text((x0 + 20, y0 + 50 + i * 28), f"{h} {m}", font=mono(20), fill=WHITE)
    # HEAD marker
    if t > L[2]:
        travel = ease((t - L[3] - 0.6) / 1.0)
        back_ = ease((t - L[3] - 3.4) / 1.0)
        hx = lerp(xs[4], xs[0], travel)
        hx = lerp(hx, xs[4], back_)
        bob = math.sin(t * 5) * 5
        chip(d, hx, 185 + bob, "HEAD", RED, f=font(26, "Heavy"), sc=back((t - L[2]) / 0.5))
        arrow(d, (hx, 212 + bob), (hx, 268), RED, width=5, head=14, prog=clamp((t - L[2]) / 0.5))
        if travel > 0.95 and back_ < 0.05:
            # fade the future
            for i in range(1, 5):
                d.ellipse((xs[i] - 26, y - 26, xs[i] + 26, y + 26), fill=(255, 255, 255, 170))
            text_c(d, (640, 455), "Visiting the past... just looking!", font(28, "Heavy"), PURPLE)
        if back_ > 0.95:
            text_c(d, (640, 455), "Back to the present! 🎉".replace("🎉", ""), font(28, "Heavy"), GREEN)

def graph_branch(d, t, t0, dt, main_commits, br_commits, merge_at=None, y_main=260, y_br=420):
    """Draw main line + branch; returns positions."""
    xs = [150 + i * 170 for i in range(7)]
    # main commits: list of x-indices, br: list of x-indices
    for k, i in enumerate(main_commits):
        p = back((t - t0[k]) / 0.5) if k < len(t0) else 1
        if k and p > 0.3:
            d.line([(xs[main_commits[k - 1]] + 22, y_main), (xs[i] - 22, y_main)], fill=BLUE, width=8)
        commit_dot(d, xs[i], y_main, BLUE, s=p)
    return xs

def sc_branch(im, d, t, L):
    xs = [160 + i * 165 for i in range(7)]
    ym, yb = 250, 430
    # main
    main = [0, 1, 2, 4, 6]
    t_main = [0.2, 0.6, 1.0, L[2] + 0.3, L[2] + 1.5]
    for k, i in enumerate(main):
        p = back((t - t_main[k]) / 0.5)
        if k and p > 0.3:
            d.line([(xs[main[k - 1]] + 22, ym), (xs[i] - 22, ym)], fill=BLUE, width=8)
        commit_dot(d, xs[i], ym, BLUE, s=p)
    if t > 0.8:
        chip(d, 100, ym - 70, "main", BLUE, f=font(24, "Heavy"), sc=back((t - 0.8) / 0.4))
    # branch
    pbr = ease((t - L[0] - 1.8) / 0.8)
    if pbr > 0:
        x0, y0 = xs[2], ym
        x1, y1 = xs[3], yb
        steps = 20
        pts = []
        for s in range(int(steps * pbr) + 1):
            u = s / steps
            pts.append((lerp(x0, x1, u), lerp(y0, y1, ease(u))))
        if len(pts) > 1: d.line(pts, fill=GREEN, width=8, joint="curve")
    br = [3, 5]
    t_br = [L[0] + 2.6, L[2] + 0.9]
    for k, i in enumerate(br):
        p = back((t - t_br[k]) / 0.5)
        if k and p > 0.3:
            d.line([(xs[br[k - 1]] + 22, yb), (xs[i] - 22, yb)], fill=GREEN, width=8)
        commit_dot(d, xs[i], yb, GREEN, s=p)
        if p > 0.8:
            text_c(d, (xs[i], yb + 50), ["cow joke", "duck joke"][k], font(22, "Semibold"), GREEN)
    if t > L[1]:
        chip(d, xs[3] - 20, yb + 100, "animal-jokes", GREEN, f=font(24, "Heavy"), sc=back((t - L[1]) / 0.4))
    # universes label
    if t > L[1] + 1.2:
        text_c(d, (1080, 175), "Universe 1: safe and working", font(22, "Semibold"), BLUE)
        text_c(d, (1080, 520), "Universe 2: wild experiments!", font(22, "Semibold"), GREEN)

def sc_merge(im, d, t, L):
    xs = [160 + i * 165 for i in range(7)]
    ym, yb = 230, 380
    for k, i in enumerate([0, 1, 2, 4]):
        if k: d.line([(xs[[0, 1, 2, 4][k - 1]] + 22, ym), (xs[i] - 22, ym)], fill=BLUE, width=8)
        commit_dot(d, xs[i], ym, BLUE)
    pts = [(lerp(xs[2], xs[3], u / 20), lerp(ym, yb, ease(u / 20))) for u in range(21)]
    d.line(pts, fill=GREEN, width=8, joint="curve")
    d.line([(xs[3] + 22, yb), (xs[4] - 22, yb)], fill=GREEN, width=8)
    for i in (3, 4):
        commit_dot(d, xs[i], yb, GREEN)
    chip(d, 90, ym - 60, "main", BLUE, f=font(22, "Heavy"))
    chip(d, xs[3] - 30, yb + 60, "animal-jokes", GREEN, f=font(22, "Heavy"))
    # merge curve
    pm = ease((t - 0.8) / 1.0)
    if pm > 0:
        n = int(20 * pm)
        pts = [(lerp(xs[4], xs[5], u / 20), lerp(yb, ym, ease(u / 20))) for u in range(n + 1)]
        if len(pts) > 1: d.line(pts, fill=GREEN, width=8, joint="curve")
        d.line([(xs[4] + 22, ym), (lerp(xs[4] + 22, xs[5] - 26, pm), ym)], fill=BLUE, width=8)
    pmc = back((t - 1.8) / 0.5)
    commit_dot(d, xs[5], ym, PURPLE, s=pmc, r=28)
    if pmc > 0.8:
        text_c(d, (xs[5] + 5, ym - 55), "merge!", font(26, "Heavy"), PURPLE)
    if t > L[1] and t < L[2]:
        check(d, xs[5] + 110, ym, back((t - L[1] - 0.3) / 0.5))
    # conflict panel
    pc = back((t - L[2]) / 0.6)
    if pc > 0.02:
        x0, y0 = 250, 300
        rbox(d, (x0, y0, x0 + 780 * pc, y0 + 250 * pc), WHITE, outline=RED, width=5)
        if pc > 0.9:
            text_c(d, (x0 + 390, y0 + 32), "Merge conflict: same line changed twice!", font(28, "Heavy"), RED)
            chosen = ease((t - L[2] - 4.0) / 0.6)
            ya, yb2 = y0 + 105, y0 + 175
            rbox(d, (x0 + 40, ya - 32, x0 + 370, ya + 32), (227, 242, 253), outline=BLUE, shadow=False)
            text_c(d, (x0 + 205, ya), "The Best Jokes Ever", font(24, "Semibold"), BLUE)
            rbox(d, (x0 + 410, ya - 32, x0 + 740, ya + 32), (232, 245, 233), outline=GREEN, shadow=False)
            text_c(d, (x0 + 575, ya), "Super Silly Jokes", font(24, "Semibold"), GREEN)
            text_c(d, (x0 + 205, ya + 48), "main says...", font(20, "Semibold"), SOFT)
            text_c(d, (x0 + 575, ya + 48), "animal-jokes says...", font(20, "Semibold"), SOFT)
            if chosen > 0:
                rbox(d, (x0 + 140, yb2 + 10, x0 + 640, yb2 + 60), (255, 249, 196), outline=PURPLE, shadow=False)
                text_c(d, (x0 + 390, yb2 + 35), "You choose: The Best Super Silly Jokes!", font(23, "Heavy"), PURPLE)
            else:
                text_c(d, (x0 + 390, yb2 + 35), "Which one should win? 🤔".replace("🤔", ""), font(26, "Heavy"), INK)

def sc_pushpull(im, d, t, L):
    cloud(d, 640, 210, s=1.05)
    laptop(d, 230, 500, s=1.0, label="Alex", color=ORANGE)
    ps = back((t - L[1]) / 0.6)
    if ps > 0: laptop(d, 1050, 500, s=1.0 * ps, label="Sam", color=BLUE)
    # push: dots fly alex -> cloud
    for i in range(3):
        st = 0.9 + i * 0.35
        p = ease((t - st) / 1.0)
        if 0 < p < 1:
            x, y = lerp2((230, 430), (600 + i * 30, 230), p)
            commit_dot(d, x, y - math.sin(p * math.pi) * 60, ORANGE, r=16)
        if p >= 1:
            commit_dot(d, 590 + i * 34, 260, ORANGE, r=14)
    if t > 0.7:
        chip(d, 330, 330, "git push", ORANGE, sc=back((t - 0.7) / 0.4))
    # clone / pull: dots cloud -> sam
    if ps > 0.9:
        for i in range(3):
            st = L[1] + 1.0 + i * 0.3
            p = ease((t - st) / 1.0)
            if 0 < p < 1:
                x, y = lerp2((620 + i * 30, 260), (1050, 430), p)
                commit_dot(d, x, y - math.sin(p * math.pi) * 60, ORANGE, r=16)
            if p >= 1:
                commit_dot(d, 1010 + i * 34, 440, ORANGE, r=12)
        chip(d, 960, 330, "git clone / git pull", BLUE, sc=back((t - L[1] - 0.5) / 0.4))
    # rhythm wheel
    if t > L[2]:
        steps = ["pull", "work", "commit", "pull", "push"]
        cx, cy, R = 640, 470, 95
        for i, s_ in enumerate(steps):
            a = -math.pi / 2 + i * 2 * math.pi / 5
            active = int((t - L[2]) / 0.7) % 5 == i
            x, y = cx + R * math.cos(a), cy + R * math.sin(a)
            chip(d, x, y, s_, GREEN if active else (144, 164, 174), f=font(22, "Heavy"), pad=12, sc=back((t - L[2] - i * 0.2) / 0.4))

def sc_pr(im, d, t, L):
    # PR card
    pc = back((t - 0.4) / 0.6)
    if pc > 0.02:
        x0, y0 = 130, 130
        rbox(d, (x0, y0, x0 + 620 * pc, y0 + 300 * pc), WHITE, outline=GREEN, width=5)
        if pc > 0.9:
            d.text((x0 + 30, y0 + 25), "Pull Request #1", font=font(22, "Semibold"), fill=SOFT)
            d.text((x0 + 30, y0 + 55), "Add food jokes", font=font(38, "Heavy"), fill=INK)
            chip(d, x0 + 150, y0 + 140, "food-jokes", GREEN, f=font(22, "Heavy"))
            arrow(d, (x0 + 265, y0 + 140), (x0 + 360, y0 + 140), SOFT, width=5)
            chip(d, x0 + 430, y0 + 140, "main", BLUE, f=font(22, "Heavy"))
            if t > L[1]:
                d.text((x0 + 30, y0 + 190), "\"Here are my changes,", font=font(24, "Semibold"), fill=INK)
                d.text((x0 + 30, y0 + 225), "  please take a look!\"", font=font(24, "Semibold"), fill=INK)
    face(d, 880, 470, 50, ORANGE, "Alex", s=back((t - 0.2) / 0.5))
    ps = back((t - L[2]) / 0.5)
    face(d, 1110, 250, 50, BLUE, "Sam", s=ps)
    bubble(d, 830, 110, 360, 80, "This made me laugh! 😂".replace("😂", ":D"), sc=back((t - L[2] - 0.8) / 0.5))
    if t > L[2] + 2.2:
        check(d, 1040, 390, back((t - L[2] - 2.2) / 0.5))
        text_c(d, (1040, 450), "Approved!", font(26, "Heavy"), GREEN)
    # merge button + graph
    if t > L[3]:
        pressed = t > L[3] + 1.0
        bx, by = 440, 500
        col = (46, 125, 50) if pressed else GREEN
        rbox(d, (bx - 170, by - 36 + (4 if pressed else 0), bx + 170, by + 36 + (4 if pressed else 0)), col, shadow=not pressed)
        text_c(d, (bx, by + (4 if pressed else 0)), "Merge pull request", font(28, "Heavy"), WHITE)
        if pressed:
            for i in range(24):
                a = i * 0.8 + t
                rr = (t - L[3] - 1.0) * 220
                cx, cy = bx + rr * math.cos(a), by - 30 + rr * math.sin(a) * 0.6 - (t - L[3] - 1) * 40
                if rr < 700:
                    d.rectangle((cx - 6, cy - 6, cx + 6, cy + 6), fill=[ORANGE, BLUE, GREEN, PURPLE, RED, YELLOW][i % 6])

def sc_outro(im, d, t, L):
    cmds = [("git add", PURPLE), ("git commit", GREEN), ("git switch -c", TEAL), ("git merge", PURPLE),
            ("git push", ORANGE), ("git pull", BLUE), ("pull request", GREEN), ("git status", RED)]
    for i, (c, col) in enumerate(cmds):
        x = 250 + (i % 4) * 260
        y = 200 + (i // 4) * 110
        chip(d, x, y, c, col, sc=back((t - 0.3 - i * 0.35) / 0.4))
    if t > L[1] + 1.0:
        for i in range(40):
            x = (i * 131 + t * 60 * (1 + i % 3)) % W
            y = ((i * 53) + (t - L[1]) * 150 * (1 + i % 4)) % (H - 150) + 90
            d.rectangle((x - 5, y - 5, x + 5, y + 5), fill=[ORANGE, BLUE, GREEN, PURPLE, RED, YELLOW][i % 6])
    if t > L[1]:
        p = back((t - L[1]) / 0.6)
        if p > 0.9:
            rbox(d, (W / 2 - 290, 395, W / 2 + 290, 485), WHITE, outline=ORANGE, width=5)
        text_c(d, (W / 2, 440), "Now open Lesson 1!", font(int(52 * max(p, 0.05)), "Black"), ORANGE)
        face(d, 230, 440, 55, ORANGE, s=p)
        face(d, 1050, 440, 55, BLUE, s=p)

DRAW = dict(title=sc_title, messy=sc_messy, save=sc_save, gitgithub=sc_gitgithub, three=sc_three,
            history=sc_history, branch=sc_branch, merge=sc_merge, pushpull=sc_pushpull, pr=sc_pr, outro=sc_outro)

# ---------------------------------------------------------------- audio track
def build_audio(path, scenes, t_offset=0.0, total=None):
    sr = 44100
    total = total or TOTAL
    buf = np.zeros(int(total * sr) + sr, np.float32)
    for m in meta:
        sc = timeline[m["scene"]]
        if scenes and sc["key"] not in scenes: continue
        wav = m["file"].replace(".aiff", ".wav")
        if not os.path.exists(wav):
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", m["file"], "-ar", str(sr), "-ac", "1", wav], check=True)
        with wave.open(wav) as w:
            a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        st = int((m["abs"] - t_offset) * sr)
        buf[st:st + len(a)] += a[: len(buf) - st]
    out = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(out.tobytes())

def render(out_mp4, keys=None):
    scs = [s for s in timeline if not keys or s["key"] in keys]
    t0 = scs[0]["start"]; t1 = scs[-1]["start"] + scs[-1]["dur"]
    # rebase times for partial renders
    build_audio("narration.wav", keys, t_offset=t0, total=t1 - t0)
    proc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                             "-r", str(FPS), "-i", "-", "-i", "narration.wav", "-c:v", "libx264", "-preset", "medium",
                             "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest",
                             "-movflags", "+faststart", out_mp4], stdin=subprocess.PIPE)
    n = 0
    for sc in scs:
        frames = int(round(sc["dur"] * FPS))
        for f in range(frames):
            t = f / FPS
            im, d = frame_base(sc, t)
            DRAW[sc["key"]](im, d, t, sc["ls"])
            caption(d, sc, t)
            # fade in/out between scenes
            fade = min(clamp(t / 0.35), clamp((sc["dur"] - t) / 0.35))
            if fade < 1:
                d.rectangle((0, 0, W, H), fill=(255, 255, 255, int(255 * (1 - fade))))
            proc.stdin.write(im.tobytes()); n += 1
    proc.stdin.close(); proc.wait()
    print(out_mp4, n, "frames", round(n / FPS, 1), "s")

def srt(path):
    def ts(x):
        h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
        return f"{h:02d}:{m:02d}:{int(s):02d},{int((s % 1) * 1000):03d}"
    with open(path, "w") as f:
        for i, m in enumerate(meta, 1):
            line = timeline[m["scene"]]["lines"][m["line"]]
            f.write(f"{i}\n{ts(m['abs'])} --> {ts(m['abs'] + m['dur'])}\n{line}\n\n")

if __name__ == "__main__":
    if ONLY and ONLY[0] == "stills":
        # one still per scene at 75% of its duration, for review
        for sc in timeline:
            t = sc["dur"] * 0.78
            im, d = frame_base(sc, t); DRAW[sc["key"]](im, d, t, sc["ls"]); caption(d, sc, t)
            im.save(f"still_{sc['key']}.png")
        print("stills done, total", round(TOTAL, 1), "s")
    elif ONLY and ONLY[0] == "check":
        n = 0
        for sc in timeline:
            for f in range(int(round(sc["dur"] * FPS))):
                t = f / FPS
                im, d = frame_base(sc, t); DRAW[sc["key"]](im, d, t, sc["ls"]); caption(d, sc, t); n += 1
        print("check ok", n, "frames")
    elif ONLY:
        render("preview.mp4", ONLY)
    else:
        render("git-joke-book-adventure.mp4")
        srt("git-joke-book-adventure.srt")
