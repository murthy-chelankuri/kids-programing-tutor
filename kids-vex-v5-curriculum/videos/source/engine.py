"""Shared animation engine: timeline, drawing helpers, audio, and MP4 rendering."""
import json, math, subprocess, sys, wave, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from script import SCENES

W, H, FPS = 1280, 720, 30
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)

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

DRAW = {}   # filled in by the video script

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

