"""Turn the recorded simulator frames + narration into the final video.

Adds captions, scene titles, highlight boxes, click ripples, keycaps and the
title/end cards, then encodes rover-simulator-tour.mp4 (+ .srt).
Usage: python3 compose.py [out.mp4] [--scenes key,key] [--stills]
"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
W, H, FPS = 1280, 720, 30
S = 0.86                                   # recording scale inside the frame
RW, RH = int(1280 * S), int(720 * S)
OX, OY = (W - RW) // 2, 6
TL = json.load(open("timeline.json"))
EV = json.load(open("events.json"))
FONT = "/System/Library/Fonts/SFNSRounded.ttf"
_fc = {}
def font(size, weight="Bold"):
    k = (size, weight)
    if k not in _fc:
        f = ImageFont.truetype(FONT, size); f.set_variation_by_name(weight); _fc[k] = f
    return _fc[k]

INK, WHITE, ORANGE, SOFT = (38, 50, 56), (255, 255, 255), (255, 145, 0), (96, 125, 139)
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)

# background (same soft colours as the other course videos) with the window shadow baked in
bg = np.linspace(0, 1, H)[:, None, None]
bg = Image.fromarray((np.array((255, 248, 231))[None, None] * (1 - bg) + np.array((232, 244, 253))[None, None] * bg).repeat(W, 1).astype(np.uint8)).convert("RGBA")
sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((OX + 4, OY + 8, OX + RW + 4, OY + RH + 8), 18, fill=(0, 0, 0, 70))
bg = Image.alpha_composite(bg, sh.filter(ImageFilter.GaussianBlur(8)))
mask = Image.new("L", (RW, RH), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, RW - 1, RH - 1), 16, fill=255)

_cache = {}
def rec_frame(key, t):
    idx = FRAMES[key]
    lo, hi = 0, len(idx) - 1
    while lo < hi:                         # latest frame at or before t
        mid = (lo + hi + 1) // 2
        if idx[mid][0] <= t: lo = mid
        else: hi = mid - 1
    f = idx[lo][1]
    k = (key, f)
    if k not in _cache:
        if len(_cache) > 4: _cache.clear()
        _cache[k] = Image.open(f"frames/{key}/{f}").convert("RGB").resize((RW, RH), Image.LANCZOS)
    return _cache[k]

def to_frame(b):                            # page box -> frame box, clipped to the recording
    x, y, w, h = b
    x0, y0, x1, y1 = OX + x * S, OY + y * S, OX + (x + w) * S, OY + (y + h) * S
    return (max(OX + 3, x0), max(OY + 3, y0), min(OX + RW - 3, x1), min(OY + RH - 3, y1))

def tag(d, x, y, text, anchor_top=True, alpha=255):
    f = font(24, "Heavy")
    tw = d.textlength(text, font=f)
    x = clamp(x, OX + 8, OX + RW - tw - 36)
    y0 = y - 44 if anchor_top else y + 6
    d.rounded_rectangle((x + 3, y0 + 4, x + tw + 31, y0 + 42), 14, fill=(0, 0, 0, int(alpha * 0.25)))
    d.rounded_rectangle((x, y0, x + tw + 28, y0 + 38), 14, fill=ORANGE + (alpha,))
    d.text((x + 14, y0 + 19), text, font=f, fill=WHITE + (alpha,), anchor="lm")

def draw_events(im, key, t):
    d = ImageDraw.Draw(im, "RGBA")
    for e in EV.get(key, []):
        dt = t - e["t"]
        if e["type"] == "hl" and -0.05 < dt < e["dur"]:
            a = min(ease(dt / 0.25), ease((e["dur"] - dt) / 0.35))
            x0, y0, x1, y1 = to_frame(e["box"])
            if x1 - x0 < 4 or y1 - y0 < 4: continue
            pulse = 0.5 + 0.5 * math.sin(dt * 6)
            g = int(6 + 4 * pulse)
            d.rounded_rectangle((x0 - g, y0 - g, x1 + g, y1 + g), 14, outline=ORANGE + (int(70 * a),), width=6)
            d.rounded_rectangle((x0 - 3, y0 - 3, x1 + 3, y1 + 3), 12, outline=ORANGE + (int(255 * a),), width=5)
            top = y0 - 50 > OY
            tag(d, x0, y0 - 6 if top else y1 + 6, e["label"], anchor_top=top, alpha=int(255 * a))
        elif e["type"] == "click" and 0 <= dt < 0.7:
            x0, y0, x1, y1 = to_frame(e["box"]); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            r = 10 + dt * 70; a = int(220 * (1 - dt / 0.7))
            d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=ORANGE + (a,), width=5)
            d.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), fill=ORANGE + (a,))
        elif e["type"] == "drag" and 0 <= dt < e["dur"] + 0.3:
            p = clamp(dt / e["dur"])
            (ax, ay), (bx, by) = e["from"], e["to"]
            cx, cy = OX + (ax + (bx - ax) * p) * S, OY + (ay + (by - ay) * p) * S
            d.line((OX + ax * S, OY + ay * S, cx, cy), fill=ORANGE + (120,), width=6)
            d.ellipse((cx - 16, cy - 16, cx + 16, cy + 16), fill=WHITE + (230,), outline=ORANGE, width=5)
            if p < 1: tag(d, cx - 40, cy - 22, "drag", alpha=230)
        elif e["type"] == "key" and 0 <= dt < e["dur"]:
            a = int(255 * min(ease(dt / 0.15), ease((e["dur"] - dt) / 0.25)))
            f = font(34, "Heavy"); lab = e["label"]
            tw = d.textlength(lab, font=f)
            x1, y1 = OX + RW - 24, OY + RH - 24
            x0, y0 = x1 - tw - 48, y1 - 70
            press = 4 if dt < e["dur"] - 0.35 else 0
            d.rounded_rectangle((x0, y0 + 8, x1, y1 + 8), 16, fill=(120, 130, 140, a))
            d.rounded_rectangle((x0, y0 + press, x1, y1 + press), 16, fill=WHITE + (a,), outline=INK + (a,), width=3)
            d.text(((x0 + x1) / 2, (y0 + y1) / 2 + press), lab, font=f, fill=INK + (a,), anchor="mm")

def caption(d, sc, t):
    k = max([i for i, s in enumerate(sc["ls"]) if t >= s - 0.15] or [0])
    txt = sc["lines"][k]
    f = font(27, "Semibold")
    rows, cur = [], ""
    for w_ in txt.split():
        test = (cur + " " + w_).strip()
        if d.textlength(test, font=f) > W - 190: rows.append(cur); cur = w_
        else: cur = test
    rows.append(cur)
    y0 = OY + RH + 8; y1 = H - 6
    d.rounded_rectangle((OX, y0, OX + RW, y1), 18, fill=(38, 50, 56, 235))
    mid = (y0 + y1) / 2; lh = 35
    for i, r in enumerate(rows):
        d.text((W / 2, mid + (i - (len(rows) - 1) / 2) * lh), r, font=f, fill=WHITE, anchor="mm")

def scene_title(d, sc, i, t):
    if t > 4.0: return
    a = min(ease(t / 0.4), ease((4.0 - t) / 0.5))
    f = font(30, "Heavy"); n = f"{i + 1}/{len(TL['scenes'])}"
    txt = sc["title"]; tw = d.textlength(txt, font=f); nw = d.textlength(n, font=font(22, "Bold"))
    x0 = OX + 18 - (1 - a) * 40; y0 = OY + RH - 82
    d.rounded_rectangle((x0 + 4, y0 + 6, x0 + tw + nw + 84, y0 + 64), 20, fill=(0, 0, 0, int(60 * a)))
    d.rounded_rectangle((x0, y0, x0 + tw + nw + 80, y0 + 58), 20, fill=WHITE + (int(245 * a),), outline=ORANGE + (int(255 * a),), width=4)
    d.rounded_rectangle((x0 + 12, y0 + 13, x0 + 24 + nw + 12, y0 + 45), 12, fill=ORANGE + (int(255 * a),))
    d.text((x0 + 24 + nw / 2, y0 + 29), n, font=font(22, "Bold"), fill=WHITE + (int(255 * a),), anchor="mm")
    d.text((x0 + 48 + nw, y0 + 29), txt, font=f, fill=INK + (int(255 * a),), anchor="lm")

def card(im, title, sub, extra, a):
    d = ImageDraw.Draw(im, "RGBA")
    d.rectangle((OX, OY, OX + RW, OY + RH), fill=(255, 248, 231, int(200 * a)))
    cw, ch = 860, 330; x0, y0 = (W - cw) / 2, OY + (RH - ch) / 2
    d.rounded_rectangle((x0 + 6, y0 + 10, x0 + cw + 6, y0 + ch + 10), 30, fill=(0, 0, 0, int(60 * a)))
    d.rounded_rectangle((x0, y0, x0 + cw, y0 + ch), 30, fill=WHITE + (int(250 * a),), outline=ORANGE + (int(255 * a),), width=6)
    d.text((W / 2, y0 + 92), title, font=font(54, "Heavy"), fill=INK + (int(255 * a),), anchor="mm")
    d.text((W / 2, y0 + 168), sub, font=font(32, "Semibold"), fill=SOFT + (int(255 * a),), anchor="mm")
    x = W / 2 - 300
    for i, (lab, col) in enumerate(extra):
        cx = x + i * 200
        d.rounded_rectangle((cx - 85, y0 + 220, cx + 85, y0 + 280), 18, fill=col + (int(255 * a),))
        d.text((cx, y0 + 250), lab, font=font(28, "Heavy"), fill=WHITE + (int(255 * a),), anchor="mm")

STEPS = [("Build", (30, 136, 229)), ("Code", (142, 36, 170)), ("Drive", (67, 160, 71)), ("Compete", (229, 57, 53))]

def frame(sc, i, t, cap=True):
    im = bg.copy()
    rec = rec_frame(sc["key"], t)
    im.paste(rec, (OX, OY), mask)
    draw_events(im, sc["key"], t)
    d = ImageDraw.Draw(im, "RGBA")
    if sc["key"] == "intro" and t < sc["ls"][1] - 0.3:          # opening title card
        a = min(1.0, ease((sc["ls"][1] - 0.3 - t) / 0.6))
        card(im, "How the Rover Simulator Works", "Practice VEX V5 robotics in your browser", STEPS, a)
    elif sc["key"] == "tips" and t > sc["ls"][2] - 0.2:          # end card
        a = ease((t - sc["ls"][2] + 0.2) / 0.6)
        card(im, "Your turn!", "Open the Rover Simulator from the VEX V5 course", STEPS, a)
    else:
        scene_title(d, sc, i, t)
    if cap: caption(d, sc, t)
    return im.convert("RGB")

def build_audio(path, scenes, t0, total):
    sr = 44100
    buf = np.zeros(int(total * sr) + sr, np.float32)
    for sc in scenes:
        for li, f in enumerate(sc["files"]):
            wav = f.replace(".aiff", ".wav")
            if not os.path.exists(wav) or os.path.getmtime(wav) < os.path.getmtime(f):
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f, "-ar", str(sr), "-ac", "1", wav], check=True)
            with wave.open(wav) as w:
                a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
            st = int((sc["start"] + sc["ls"][li] - t0) * sr)
            buf[st:st + len(a)] += a[: len(buf) - st]
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes())

def srt(path, scenes):
    def ts(x):
        return f"{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{int(x % 60):02d},{int(round((x % 1) * 1000)) % 1000:03d}"
    n = 0
    with open(path, "w") as f:
        for sc in scenes:
            for li, line in enumerate(sc["lines"]):
                n += 1; a = sc["start"] + sc["ls"][li]
                f.write(f"{n}\n{ts(a)} --> {ts(a + sc['ld'][li])}\n{line}\n\n")

if __name__ == "__main__":
    args = sys.argv[1:]
    out = next((a for a in args if a.endswith(".mp4")), "rover-simulator-tour.mp4")
    keys = next((args[i + 1].split(",") for i, a in enumerate(args) if a == "--scenes"), None)
    scenes = [s for s in TL["scenes"] if not keys or s["key"] in keys]
    FRAMES = {s["key"]: json.load(open(f"frames/{s['key']}/index.json")) for s in scenes}
    if "--stills" in args:
        for s in scenes:
            i = TL["scenes"].index(s)
            for li, ls in enumerate(s["ls"]):
                frame(s, i, ls + 2.2).save(f"still-{s['key']}-{li}.png")
        print("stills written"); sys.exit()
    t0 = scenes[0]["start"]; total = scenes[-1]["start"] + scenes[-1]["dur"] - t0
    build_audio("narration.wav", scenes, t0, total)
    proc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                             "-i", "narration.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p",
                             "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    n, prev, XF = 0, None, int(0.5 * FPS)        # scenes crossfade into each other (no white flashes)
    for s in scenes:
        i = TL["scenes"].index(s)
        for k in range(int(round(s["dur"] * FPS))):
            if prev is not None and k < XF:      # blend the pictures, then put only the new caption on top
                im = Image.blend(prev, frame(s, i, k / FPS, cap=False), ease((k + 1) / XF))
                caption(ImageDraw.Draw(im, "RGBA"), s, k / FPS)
            else:
                im = frame(s, i, k / FPS)
            proc.stdin.write(im.tobytes()); n += 1
        prev = frame(s, i, (int(round(s["dur"] * FPS)) - 1) / FPS, cap=False)
    proc.stdin.close(); proc.wait()
    # thumbnail: the title card, embedded as the video's cover picture
    poster = out.replace(".mp4", "-thumbnail.png")
    frame(TL["scenes"][0], 0, 1.5).save(poster)
    tmp = out.replace(".mp4", ".tmp.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-i", poster, "-map", "0", "-map", "1", "-c", "copy",
                    "-disposition:v:1", "attached_pic", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, out)
    if not keys: srt(out.replace(".mp4", ".srt"), scenes)
    print(out, n, "frames", round(n / FPS, 1), "s")
