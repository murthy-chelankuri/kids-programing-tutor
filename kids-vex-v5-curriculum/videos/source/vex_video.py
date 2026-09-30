"""Render 'VEX V5 Robotics: Meet Rover!' as an MP4 with narration, using engine.py."""
import math, sys, os
from PIL import Image
import engine as E
from engine import (W, H, font, mono, rbox, text_c, arrow, face, chip, check, ease, back, clamp,
                    lerp, lerp2, mix, INK, SOFT, ORANGE, BLUE, GREEN, RED, PURPLE, YELLOW, TEAL, WHITE)

METAL, METAL_D, DARK, SCREEN = (176, 190, 197), (120, 144, 156), (38, 50, 56), (178, 235, 242)
RENDERS = "renders"   # realistic 3D part pictures from Lesson 2 (unlabeled versions)

# ---------------------------------------------------------------- drawing kit
def rot_pts(pts, cx, cy, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts]

def wheel(d, cx, cy, r, ang, omni=False):
    d.ellipse((cx - r + 3, cy - r + 5, cx + r + 3, cy + r + 5), fill=(0, 0, 0, 40))
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(33, 33, 33))
    d.ellipse((cx - r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55), fill=(97, 97, 97))
    for k in range(3):
        a = math.radians(ang + k * 120)
        d.line([(cx, cy), (cx + r * 0.5 * math.cos(a), cy + r * 0.5 * math.sin(a))], fill=(189, 189, 189), width=max(2, int(r * 0.12)))
    d.ellipse((cx - r * 0.14, cy - r * 0.14, cx + r * 0.14, cy + r * 0.14), fill=(189, 189, 189))

def holes_row(d, x0, x1, y, size, step):
    x = x0
    while x < x1:
        d.rectangle((x, y - size / 2, x + size, y + size / 2), fill=METAL_D); x += step

def rover_side(d, cx, cy, s=1.0, arm=0.0, claw=0.4, wheel_ang=0.0, happy=True):
    """Rover seen from the side, facing right. cy = ground line."""
    if s <= 0.05: return
    gy = cy - 34 * s
    # chassis rail
    rbox(d, (cx - 120 * s, gy - 34 * s, cx + 120 * s, gy), METAL, r=int(6 * s), outline=METAL_D, width=2)
    holes_row(d, cx - 110 * s, cx + 110 * s, gy - 17 * s, 7 * s, 18 * s)
    # tower
    rbox(d, (cx + 30 * s, gy - 150 * s, cx + 56 * s, gy - 30 * s), METAL, r=int(4 * s), outline=METAL_D, width=2, shadow=False)
    # brain
    rbox(d, (cx - 100 * s, gy - 100 * s, cx + 10 * s, gy - 34 * s), DARK, r=int(10 * s))
    d.rounded_rectangle((cx - 90 * s, gy - 92 * s, cx, gy - 44 * s), int(6 * s), fill=SCREEN)
    ex, ey = cx - 45 * s, gy - 70 * s
    for dx in (-14, 14):
        d.ellipse((ex + dx * s - 4 * s, ey - 8 * s, ex + dx * s + 4 * s, ey), fill=DARK)
    d.arc((ex - 14 * s, ey - 8 * s, ex + 14 * s, ey + 12 * s), 20 if happy else 200, 160 if happy else 340, fill=DARK, width=max(2, int(3 * s)))
    # arm (pivot at tower top), angle in degrees, positive = up
    px, py = cx + 43 * s, gy - 140 * s
    a = math.radians(-arm)
    L = 130 * s
    ax, ay = px + L * math.cos(a), py + L * math.sin(a)
    d.line([(px, py), (ax, ay)], fill=METAL_D, width=int(16 * s))
    d.line([(px, py), (ax, ay)], fill=METAL, width=int(10 * s))
    # gear at pivot
    gear(d, px, py, 18 * s, 12, wheel_ang * 0.2, GREEN)
    # claw
    op = 10 + 22 * claw
    for sgn in (-1, 1):
        b = a + sgn * math.radians(op)
        d.line([(ax, ay), (ax + 34 * s * math.cos(b), ay + 34 * s * math.sin(b))], fill=(66, 66, 66), width=int(8 * s))
    # wheels
    wheel(d, cx - 80 * s, cy - 30 * s, 30 * s, wheel_ang)
    wheel(d, cx + 80 * s, cy - 30 * s, 30 * s, wheel_ang)

def rover_top(d, cx, cy, s=1.0, heading=0.0, lw=0, rw=0):
    """Rover from above; heading 0 = facing up. lw/rw = wheel direction arrows (+1 fwd, -1 back)."""
    body = [(-55, -70), (55, -70), (55, 70), (-55, 70)]
    wheels = [(-72, -48), (72, -48), (-72, 48), (72, 48)]
    sh = rot_pts([(x * s + 5, y * s + 7) for x, y in body], cx, cy, heading)
    d.polygon(sh, fill=(0, 0, 0, 40))
    for wx, wy in wheels:
        pts = rot_pts([((wx - 14) * s, (wy - 26) * s), ((wx + 14) * s, (wy - 26) * s), ((wx + 14) * s, (wy + 26) * s), ((wx - 14) * s, (wy + 26) * s)], cx, cy, heading)
        d.polygon(pts, fill=(33, 33, 33))
    d.polygon(rot_pts([(x * s, y * s) for x, y in body], cx, cy, heading), fill=METAL, outline=METAL_D)
    d.polygon(rot_pts([(-32 * s, -30 * s), (32 * s, -30 * s), (32 * s, 30 * s), (-32 * s, 30 * s)], cx, cy, heading), fill=DARK)
    d.polygon(rot_pts([(0, -66 * s), (18 * s, -44 * s), (-18 * s, -44 * s)], cx, cy, heading), fill=ORANGE)
    for side, v in ((-1, lw), (1, rw)):
        if v:
            base = rot_pts([(side * 100 * s, 30 * s * v)], cx, cy, heading)[0]
            tip = rot_pts([(side * 100 * s, -40 * s * v)], cx, cy, heading)[0]
            arrow(d, base, tip, GREEN if v > 0 else RED, width=int(8 * s), head=int(18 * s))

def gear(d, cx, cy, r, n, ang, color=GREEN):
    if r < 2: return
    pts = []
    for i in range(n * 4):
        a = math.radians(ang) + 2 * math.pi * i / (n * 4)
        rr = r + r * 0.14 if i % 4 in (1, 2) else r - r * 0.08
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=color, outline=(27, 94, 32))
    h = max(3, r * 0.16)
    d.polygon(rot_pts([(-h, -h), (h, -h), (h, h), (-h, h)], cx, cy, ang), fill=WHITE)

def brain(d, cx, cy, s=1.0, screen_txt=None):
    w, h = 320 * s, 210 * s
    rbox(d, (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), DARK, r=int(22 * s))
    d.rounded_rectangle((cx - w / 2 + 30 * s, cy - h / 2 + 38 * s, cx + w / 2 - 30 * s, cy + h / 2 - 38 * s), int(8 * s), fill=SCREEN)
    for row, yy, n in ((0, cy - h / 2 + 18 * s, 11), (1, cy + h / 2 - 18 * s, 10)):
        for i in range(n):
            x = cx - w / 2 + 22 * s + i * (w - 44 * s) / (n - 1 if n > 1 else 1)
            d.rectangle((x - 7 * s, yy - 7 * s, x + 7 * s, yy + 7 * s), outline=(229, 115, 115), width=max(1, int(2 * s)))
    if screen_txt:
        text_c(d, (cx, cy), screen_txt, font(int(30 * s), "Heavy"), DARK)
    else:
        ex, ey = cx, cy - 6 * s
        for dx in (-30, 30):
            d.ellipse((ex + dx * s - 9 * s, ey - 16 * s, ex + dx * s + 9 * s, ey + 2 * s), fill=DARK)
        d.arc((ex - 32 * s, ey - 10 * s, ex + 32 * s, ey + 34 * s), 20, 160, fill=DARK, width=max(2, int(5 * s)))

def motor(d, cx, cy, s, cart, ang):
    rbox(d, (cx - 90 * s, cy - 65 * s, cx + 90 * s, cy + 65 * s), DARK, r=int(16 * s))
    d.ellipse((cx - 38 * s, cy - 38 * s, cx + 38 * s, cy + 38 * s), fill=(20, 20, 20), outline=(96, 125, 139), width=max(2, int(4 * s)))
    hsz = 13 * s
    d.polygon(rot_pts([(-hsz, -hsz), (hsz, -hsz), (hsz, hsz), (-hsz, hsz)], cx, cy, ang), fill=METAL)
    d.rounded_rectangle((cx + 90 * s, cy - 24 * s, cx + 110 * s, cy + 24 * s), int(5 * s), fill=cart)

def controller(d, cx, cy, s, lx=0, ly=0, rx=0, ry=0):
    rbox(d, (cx - 200 * s, cy - 80 * s, cx + 200 * s, cy + 50 * s), DARK, r=int(60 * s))
    d.ellipse((cx - 230 * s, cy - 40 * s, cx - 110 * s, cy + 100 * s), fill=DARK)
    d.ellipse((cx + 110 * s, cy - 40 * s, cx + 230 * s, cy + 100 * s), fill=DARK)
    d.rounded_rectangle((cx - 55 * s, cy - 65 * s, cx + 55 * s, cy - 25 * s), int(6 * s), fill=SCREEN)
    for (bx, v) in ((cx - 110 * s, (lx, ly)), (cx + 110 * s, (rx, ry))):
        d.ellipse((bx - 40 * s, cy - 10 * s, bx + 40 * s, cy + 70 * s), fill=(55, 71, 79))
        kx, ky = bx + v[0] * 18 * s, cy + 30 * s - v[1] * 18 * s
        d.ellipse((kx - 24 * s, ky - 24 * s, kx + 24 * s, ky + 24 * s), fill=(120, 144, 156), outline=(176, 190, 197), width=max(2, int(3 * s)))

def glasses(d, cx, cy, s):
    for dx in (-70, 70):
        d.rounded_rectangle((cx + dx * s - 60 * s, cy - 38 * s, cx + dx * s + 60 * s, cy + 38 * s), int(26 * s), fill=(225, 245, 254), outline=INK, width=max(2, int(6 * s)))
    d.arc((cx - 16 * s, cy - 22 * s, cx + 16 * s, cy + 10 * s), 200, 340, fill=INK, width=max(2, int(6 * s)))
    d.line([(cx - 130 * s, cy - 20 * s), (cx - 175 * s, cy - 30 * s)], fill=INK, width=max(2, int(6 * s)))
    d.line([(cx + 130 * s, cy - 20 * s), (cx + 175 * s, cy - 30 * s)], fill=INK, width=max(2, int(6 * s)))

def ground(d, y=520):
    d.rounded_rectangle((60, y, W - 60, y + 14), 7, fill=(207, 216, 220))

_img = {}
def pic(name, w):
    if name not in _img:
        im = Image.open(os.path.join(RENDERS, name)).convert("RGB")
        im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
        _img[name] = im
    return _img[name]

# ---------------------------------------------------------------- scenes
def sc_title(im, d, t, L):
    p = back((t - 0.2) / 0.8)
    if p > 0:
        text_c(d, (W / 2, 175), "VEX V5 Robotics", font(int(64 * max(p, .05)), "Black"), ORANGE)
        text_c(d, (W / 2, 240), "Meet Rover!", font(int(42 * max(p, .05)), "Heavy"), BLUE)
    ground(d)
    pr = back((t - 1.0) / 0.7)
    x = lerp(-200, W / 2, ease((t - 1.0) / 1.6))
    rover_side(d, x, 520, s=1.1 * pr, arm=15 + 10 * math.sin(t * 2), claw=0.5 + 0.5 * math.sin(t * 3), wheel_ang=-t * 240 * (1 if t < 2.6 else 0.05))
    for i, (c, col) in enumerate([("drive", BLUE), ("grab", PURPLE), ("see", TEAL), ("compete", RED)]):
        chip(d, 250 + i * 260, 572, c, col, f=font(28, "Heavy"), sc=back((t - L[1] - 0.8 - i * 0.35) / 0.4))

def sc_robot(im, d, t, L):
    pos = [(640, 180), (900, 420), (380, 420)]
    names = [("SENSE", "sensors see and feel", TEAL), ("THINK", "the Brain runs code", PURPLE), ("ACT", "motors move", ORANGE)]
    active = int((t - L[1]) / 0.9) % 3 if t > L[1] else -1
    for i, ((x, y), (a, b, c)) in enumerate(zip(pos, names)):
        p = back((t - 0.3 - i * 0.3) / 0.5)
        if p <= 0: continue
        r = 78 * p * (1.12 if i == active else 1)
        d.ellipse((x - r + 4, y - r + 6, x + r + 4, y + r + 6), fill=(0, 0, 0, 40))
        d.ellipse((x - r, y - r, x + r, y + r), fill=c if i == active else WHITE, outline=c, width=6)
        text_c(d, (x, y - 6), a, font(int(32 * p), "Black"), WHITE if i == active else c)
        text_c(d, (x, y + r + 26), b, font(22, "Semibold"), INK)
    if t > 1.4:
        for i in range(3):
            p1, p2 = pos[i], pos[(i + 1) % 3]
            ang = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
            a1 = (p1[0] + 95 * math.cos(ang), p1[1] + 95 * math.sin(ang))
            a2 = (p2[0] - 95 * math.cos(ang), p2[1] - 95 * math.sin(ang))
            arrow(d, a1, a2, SOFT, width=6, prog=ease((t - 1.4 - i * 0.3) / 0.5))
    if t > L[2]:
        p = ease((t - L[2] - 0.3) / 1.6)
        bx, by = lerp(1270, 1080, p), 150 - math.sin(p * math.pi) * 60
        face(d, 1120, 190, 44, ORANGE, s=back((t - L[2]) / 0.4))
        if p < 1:
            d.ellipse((bx - 16, by - 16, bx + 16, by + 16), fill=RED, outline=WHITE, width=3)
        else:
            check(d, 1120, 300, back((t - L[2] - 1.9) / 0.4))

def sc_brain(im, d, t, L):
    p = back((t - 0.2) / 0.7)
    if p > 0: brain(d, 640, 320, s=1.15 * p)
    if p > 0.9 and t < L[1]:
        text_c(d, (640, 470), "21 Smart Ports", font(28, "Heavy"), RED)
    targets = [((210, 300), "Motor", ORANGE), ((1070, 300), "Sensor", TEAL), ((1040, 150), "Radio", BLUE)]
    for i, ((x, y), name, col) in enumerate(targets):
        pp = ease((t - L[1] - i * 0.5) / 0.7)
        if pp <= 0: continue
        start = (460 if x < 640 else 820, 300 if y > 200 else 220)
        end = lerp2(start, (x, y), pp)
        d.line([start, end], fill=(33, 33, 33), width=8)
        if pp >= 1:
            if name == "Motor": motor(d, x - 20, y, 0.6, GREEN, t * 200)
            else:
                rbox(d, (x - 55, y - 40, x + 55, y + 40), DARK, r=14)
                if name == "Sensor":
                    d.ellipse((x - 15, y - 12, x + 5, y + 8), fill=RED)
                else:
                    d.ellipse((x - 20, y - 20, x - 8, y - 8), fill=GREEN); d.ellipse((x + 8, y - 20, x + 20, y - 8), fill=YELLOW)
            text_c(d, (x, y + 70), name, font(24, "Heavy"), col)
    if t > L[2]:
        pc = back((t - L[2]) / 0.6)
        controller(d, 230, 510, 0.55 * pc)
        if pc > 0.9:
            for k in range(3):
                ph = ((t - L[2]) * 1.2 + k / 3) % 1
                r = 20 + ph * 200
                d.arc((230 - r, 450 - r, 230 + r, 450 + r), 280, 350, fill=(30, 136, 229, int(255 * (1 - ph))), width=6)

def sc_motor(im, d, t, L):
    p = back((t - 0.2) / 0.6)
    spin = t * 180 if t < L[1] else (L[1]) * 180
    if p > 0:
        motor(d, 330, 260, 1.3 * p, GREEN, spin)
    if p > 0.9 and t < L[1] + 0.5:
        deg = int(spin) % 100000
        rbox(d, (200, 400, 460, 460), WHITE, outline=BLUE, r=14)
        text_c(d, (330, 430), f"position: {deg}°", mono(24), BLUE)
    carts = [(RED, "RED", "100 RPM", "strong 💪".replace("💪", ""), 3, 0.25),
             (GREEN, "GREEN", "200 RPM", "balanced", 2, 0.5),
             (BLUE, "BLUE", "600 RPM", "fast", 1, 1.0)]
    for i, (col, nm, rpm, word, strength, speed) in enumerate(carts):
        pc = back((t - L[1] - 0.5 - i * 0.6) / 0.5)
        if pc <= 0: continue
        x = 640 + i * 200 if t > L[1] else 0
        y = 250
        rbox(d, (x - 70 * pc, y - 60 * pc, x + 70 * pc, y + 60 * pc), col, r=16)
        gear(d, x, y, 32 * pc, 10, t * 360 * speed, WHITE if pc > 0.9 else col)
        if pc > 0.9:
            text_c(d, (x, y + 90), nm, font(26, "Black"), col)
            text_c(d, (x, y + 124), rpm, font(24, "Heavy"), INK)
            text_c(d, (x, y + 156), word, font(22, "Semibold"), SOFT)
            for k in range(3):
                d.rounded_rectangle((x - 45 + k * 32, y + 180, x - 20 + k * 32, y + 196), 5, fill=col if k < strength else (207, 216, 220))
    if t > L[1] + 2.5:
        d.text((555, 438), "strength:", font=font(18, "Semibold"), fill=SOFT, anchor="rm")

def sc_gears(im, d, t, L):
    r1, n1, r2, n2 = 50, 12, 150, 36
    cx1, cy = 400, 320
    cx2 = cx1 + r1 + r2 - 4
    phase2 = t > L[2]
    w = 90 if not phase2 else 30        # degrees per second of the DRIVING gear
    if not phase2:
        a1 = t * w; a2 = -a1 * n1 / n2 + 180 / n2
    else:
        a2 = -(t - L[2]) * w * 1.0; a1 = -a2 * n2 / n1
    pg = back((t - 0.2) / 0.6)
    gear(d, cx1, cy, r1 * pg, n1, a1, ORANGE if not phase2 else GREEN)
    gear(d, cx2, cy, r2 * pg, n2, a2, GREEN if not phase2 else ORANGE)
    if t > 0.8:
        text_c(d, (cx1, cy + r1 + 50), "12 teeth", font(22, "Heavy"), INK)
        text_c(d, (cx2, cy + r2 + 45), "36 teeth", font(22, "Heavy"), INK)
    drv = (cx1, cy) if not phase2 else (cx2, cy)
    if t > L[1] - 0.3:
        chip(d, drv[0], 130, "motor turns this one", ORANGE, f=font(22, "Heavy"), sc=back((t - max(L[1] - 0.3, 0)) / 0.4) if not phase2 else back((t - L[2]) / 0.4))
    if L[1] < t < L[2]:
        text_c(d, (1040, 250), "slower", font(34, "Black"), BLUE)
        text_c(d, (1040, 300), "but STRONGER!", font(34, "Black"), GREEN)
        # arm lifting weight
        lift = 60 * ease((t - L[1] - 1.0) / 2.0)
        d.line([(1000, 470), (1150, 470 - lift)], fill=METAL_D, width=14)
        rbox(d, (1130, 440 - lift, 1190, 490 - lift), (121, 85, 72), r=8)
        text_c(d, (1160, 465 - lift), "kg", font(20, "Heavy"), WHITE)
    if phase2:
        text_c(d, (1040, 250), "super FAST", font(34, "Black"), RED)
        text_c(d, (1040, 300), "but weaker", font(30, "Heavy"), SOFT)
        for k in range(4):
            ang = math.radians(a1 * 1 + k * 90)
            d.arc((cx1 - r1 - 18, cy - r1 - 18, cx1 + r1 + 18, cy + r1 + 18), math.degrees(ang), math.degrees(ang) + 40, fill=RED, width=5)

def sc_build(im, d, t, L):
    slides = [("c-channel-angle.png", "C-channel and angle", "square holes, ½ inch apart", 0.0),
              ("screws.png", "8-32 screws", "hex head and star head", L[1]),
              ("shaft-bearing-collar.png", "shaft + bearing + collar", "they work together", L[2])]
    for k, (fn, title, sub, st) in enumerate(slides):
        nxt = slides[k + 1][3] if k + 1 < len(slides) else 1e9
        if not (st - 0.01 <= t < nxt + 0.6): continue
        pin = ease((t - st - 0.2) / 0.6); pout = ease((t - nxt) / 0.6)
        x = lerp(W + 400, 380, pin); x = lerp(x, -500, pout)
        img = pic(fn, 520)
        rbox(d, (x - 275, 125, x + 275, 125 + img.height + 30), WHITE, outline=(255, 204, 128), width=5)
        im.paste(img, (int(x - 260), 140))
        if pin > 0.8 and pout < 0.2:
            tx = 930
            text_c(d, (tx, 250), title, font(34, "Heavy"), BLUE)
            text_c(d, (tx, 295), sub, font(24, "Semibold"), SOFT)
            if k == 1:   # two-tool trick
                for j, (a, col) in enumerate((("screwdriver: turn screw", PURPLE), ("nut driver: hold nut", ORANGE))):
                    chip(d, tx, 370 + j * 70, a, col, f=font(22, "Heavy"), sc=back((t - st - 1.5 - j * 0.5) / 0.4))
            if k == 0:
                for j in range(5):
                    xx = 850 + j * 42
                    d.rectangle((xx - 12, 380 - 12, xx + 12, 380 + 12), fill=METAL_D)
                    if j < 4: text_c(d, (xx + 21, 420), "½\"", font(18, "Semibold"), SOFT)

def sc_steer(im, d, t, L):
    cx, cy = 640, 330
    heading, lw, rw, y = 0, 0, 0, cy
    if t < L[1]:
        p = back((t - 0.2) / 0.6)
        rover_top(d, cx, cy, s=1.1 * p)
        if t > 1.0:   # crossed steering wheel
            sx, sy = 1000, 300
            d.ellipse((sx - 60, sy - 60, sx + 60, sy + 60), outline=INK, width=10)
            d.line([(sx - 60, sy), (sx + 60, sy)], fill=INK, width=8)
            d.line([(sx - 80, sy - 80), (sx + 80, sy + 80)], fill=RED, width=12)
            text_c(d, (sx, sy + 95), "no steering wheel!", font(24, "Heavy"), RED)
            d.rectangle((180, 230, 300, 430), fill=(93, 64, 55))
            text_c(d, (240, 460), "like a tank", font(22, "Heavy"), SOFT)
            wheel(d, 205, 430, 22, -t * 200); wheel(d, 275, 430, 22, -t * 200)
    else:
        u = t - L[1]
        if u < 3.0:
            lw = rw = 1
            y = cy + 60 - ease(u / 3.0) * 140
            label = ("both sides forward", GREEN)
        else:
            lw, rw = 1, -1
            y = cy - 80
            heading = (u - 3.0) * 120
            label = ("one forward, one back: SPIN!", PURPLE)
        rover_top(d, cx, y, s=1.0, heading=heading, lw=lw, rw=rw)
        chip(d, cx, 540, label[0], label[1], f=font(26, "Heavy"))

def sc_code(im, d, t, L):
    x0, y0 = 70, 130
    rbox(d, (x0, y0, x0 + 640, y0 + 300), (38, 50, 56), r=18)
    d.text((x0 + 22, y0 + 16), "VEXcode V5  ·  Python", font=font(20, "Semibold"), fill=(144, 164, 174))
    lines = [("for side in range(4):", (206, 147, 216)),
             ("    drivetrain.drive_for(FORWARD, 400, MM)", (129, 199, 132)),
             ("    drivetrain.turn_for(RIGHT, 90, DEGREES)", (129, 199, 132))]
    total = sum(len(l) for l, _ in lines)
    typed = int(clamp((t - 0.8) / (L[2] - 0.8)) * total) if t > 0.8 else 0
    for i, (ln, col) in enumerate(lines):
        shown = ln[:max(0, typed)]; typed -= len(ln)
        d.text((x0 + 22, y0 + 70 + i * 50), shown, font=mono(22), fill=col)
    if t % 1 < 0.5 and t < L[2] + 1:
        d.rectangle((x0 + 24, y0 + 230, x0 + 36, y0 + 256), fill=WHITE)
    # field + square path
    fx, fy, fs = 780, 150, 400
    rbox(d, (fx, fy, fx + fs, fy + fs), (224, 224, 224), r=10, outline=(189, 189, 189))
    for k in range(1, 4):
        d.line([(fx + k * fs / 4, fy), (fx + k * fs / 4, fy + fs)], fill=(200, 200, 200), width=2)
        d.line([(fx, fy + k * fs / 4), (fx + fs, fy + k * fs / 4)], fill=(200, 200, 200), width=2)
    corners = [(fx + 80, fy + 320), (fx + 80, fy + 80), (fx + 320, fy + 80), (fx + 320, fy + 320), (fx + 80, fy + 320)]
    heads = [0, 90, 180, 270, 360]
    prog = clamp((t - L[2] - 0.2) / 6.5) * 4 if t > L[2] else 0
    k = min(int(prog), 3); f = prog - k
    trail = corners[:k + 1] + [lerp2(corners[k], corners[k + 1], ease(f))]
    if prog > 0: d.line(trail, fill=ORANGE, width=6)
    pos = trail[-1]
    turn_frac = clamp((f - 0.85) / 0.15)
    hd = heads[k] + 90 * turn_frac if prog < 4 else 360
    rover_top(d, pos[0], pos[1], s=0.35, heading=hd)
    if prog >= 4:
        check(d, fx + fs / 2, fy + fs / 2, back((t - L[2] - 6.8) / 0.4))

def sc_sensor(im, d, t, L):
    ground(d)
    wall_x = 1080
    d.rectangle((wall_x, 190, wall_x + 60, 520), fill=(141, 110, 99))
    for yy in range(210, 520, 40):
        d.line([(wall_x, yy), (wall_x + 60, yy)], fill=(109, 76, 65), width=3)
    start = L[1] + 0.5
    stop_x = wall_x - 150 - 200
    x = 240 if t < start else min(lerp(240, stop_x, (t - start) / 5.0), stop_x)
    moving = start < t and x < stop_x
    rover_side(d, x, 520, s=1.0, arm=10, claw=0.3, wheel_ang=-t * 300 if moving else 0)
    # sensor box on front
    sx, sy = x + 125, 450
    rbox(d, (sx - 18, sy - 18, sx + 18, sy + 18), DARK, r=6, shadow=False)
    d.ellipse((sx - 6, sy - 8, sx + 8, sy + 6), fill=RED)
    if t > L[1]:
        for k in range(12):
            bx = sx + 20 + k * (wall_x - sx - 20) / 12
            if (k + int(t * 8)) % 2 == 0:
                d.line([(bx, sy), (bx + 14, sy)], fill=(229, 57, 53), width=5)
        dist = int((wall_x - sx) * 1.1)
        rbox(d, (sx + 40, 330, sx + 300, 380), WHITE, outline=RED, r=12)
        text_c(d, (sx + 170, 355), f"distance: {dist} mm", mono(22), RED)
    if x >= stop_x and t > start:
        chip(d, x, 250, "STOP!", GREEN, f=font(34, "Black"), sc=back((t - start - 5.0) / 0.4))

def sc_driver(im, d, t, L):
    lyv = math.sin(t * 1.3); rxv = math.sin(t * 0.9 + 1) * 0.8
    controller(d, 330, 360, 0.95 * back((t - 0.2) / 0.6), lx=0, ly=lyv, rx=rxv, ry=0)
    text_c(d, (220, 505), "forward / back", font(20, "Semibold"), SOFT)
    text_c(d, (440, 505), "turn", font(20, "Semibold"), SOFT)
    # rover path integration (simple, closed-form-ish)
    fx, fy, fs = 760, 130, 420
    rbox(d, (fx, fy, fx + fs, fy + fs), (224, 224, 224), r=10, outline=(189, 189, 189))
    hd = -math.cos(t * 0.9 + 1) / 0.9 * 0.8 * 70
    px = fx + fs / 2 + 110 * math.sin(math.radians(hd)) * math.sin(t * 1.3)
    py = fy + fs / 2 - 110 * math.cos(math.radians(hd)) * math.sin(t * 1.3)
    rover_top(d, px, py, s=0.45, heading=hd)
    if t > L[1]:
        chip(d, 330, 170, "read sticks → set motors", PURPLE, f=font(24, "Heavy"), sc=back((t - L[1]) / 0.4))
        n = int((t - L[1]) * 50)
        text_c(d, (330, 225), f"loop #{n}", mono(24), PURPLE)

def sc_compete(im, d, t, L):
    fx, fy, fs = 450, 110, 380
    for i in range(6):
        for j in range(6):
            c = (97, 97, 97) if (i + j) % 2 else (117, 117, 117)
            d.rectangle((fx + i * fs / 6, fy + j * fs / 6, fx + (i + 1) * fs / 6 - 2, fy + (j + 1) * fs / 6 - 2), fill=c)
    d.rectangle((fx - 6, fy - 6, fx + fs + 6, fy + fs + 6), outline=(207, 216, 220), width=8)
    live = t > L[1]
    for k, (col, side) in enumerate([(RED, -1), (RED, -1), (BLUE, 1), (BLUE, 1)]):
        base_x = fx + fs / 2 + side * 130
        base_y = fy + 100 + (k % 2) * 180
        mv = math.sin((t - L[1]) * 1.5 + k) * 60 if live else 0
        x, y = base_x - side * abs(mv) * 0.8, base_y + mv * 0.4
        d.rounded_rectangle((x - 26, y - 26, x + 26, y + 26), 8, fill=col, outline=WHITE, width=4)
    for i, (txt, col, x) in enumerate((("RED alliance", RED, 200), ("BLUE alliance", BLUE, 1080))):
        chip(d, x, 200, txt, col, f=font(26, "Heavy"), sc=back((t - 0.4 - i * 0.3) / 0.4))
        for j in range(2):
            face(d, x - 50 + j * 100, 330, 32, col, s=back((t - 0.8 - i * 0.3) / 0.4))
    if live:
        auto = t < L[2]
        if auto:
            rem = max(0, 15 - (t - L[1]) * 15 / (L[2] - L[1]))
            txt, col = f"AUTONOMOUS  0:{int(rem):02d}", PURPLE
        else:
            rem = max(0, 105 - (t - L[2]) * 105 / 6.0)
            txt, col = f"DRIVER CONTROL  {int(rem) // 60}:{int(rem) % 60:02d}", ORANGE
        rbox(d, (fx - 60, fy + fs + 12, fx + fs + 60, fy + fs + 62), col, r=16)
        text_c(d, (fx + fs / 2, fy + fs + 37), txt, font(30, "Black"), WHITE)
        if auto: text_c(d, (640, fy + fs / 2), "hands off!", font(30, "Black"), YELLOW)

def sc_safety(im, d, t, L):
    glasses(d, 640, 230, back((t - 0.3) / 0.6))
    items = [("Wear safety glasses", 0.8), ("Fingers away from gears", L[1] + 0.6), ("Robot on a box when testing", L[1] + 2.4)]
    for i, (txt, st) in enumerate(items):
        p = back((t - st) / 0.5)
        if p <= 0: continue
        y = 360 + i * 62
        rbox(d, (330, y - 26, 330 + 620 * p, y + 26), WHITE, outline=GREEN, r=14)
        if p > 0.9:
            check(d, 365, y, 0.5)
            d.text((405, y), txt, font=font(28, "Heavy"), fill=INK, anchor="lm")

def sc_outro(im, d, t, L):
    words = [("Sense", TEAL), ("Think", PURPLE), ("Act", ORANGE), ("Build", BLUE), ("Code", GREEN), ("Compete", RED)]
    for i, (w_, c) in enumerate(words):
        chip(d, 190 + i * 180, 170, w_, c, f=font(30, "Heavy"), sc=back((t - 0.3 - i * 0.3) / 0.4))
    ground(d)
    rover_side(d, 300, 520, s=1.0, arm=20 + 25 * math.sin(t * 4), claw=0.5 + 0.5 * math.sin(t * 6))
    if t > L[1] + 1.0:
        for i in range(40):
            x = (i * 131 + t * 60 * (1 + i % 3)) % W
            y = ((i * 53) + (t - L[1]) * 150 * (1 + i % 4)) % (H - 150) + 90
            d.rectangle((x - 5, y - 5, x + 5, y + 5), fill=[ORANGE, BLUE, GREEN, PURPLE, RED, YELLOW][i % 6])
    if t > L[1]:
        p = back((t - L[1]) / 0.6)
        if p > 0.9: rbox(d, (820 - 290, 340, 820 + 290, 420), WHITE, outline=ORANGE, width=5)
        text_c(d, (820, 380), "Now open Lesson 1!", font(int(48 * max(p, .05)), "Black"), ORANGE)

E.DRAW.update(title=sc_title, robot=sc_robot, brain=sc_brain, motor=sc_motor, gears=sc_gears, build=sc_build,
              steer=sc_steer, code=sc_code, sensor=sc_sensor, driver=sc_driver, compete=sc_compete,
              safety=sc_safety, outro=sc_outro)

if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "stills":
        for sc in E.timeline:
            t = sc["dur"] * 0.78
            im, d = E.frame_base(sc, t); E.DRAW[sc["key"]](im, d, t, sc["ls"]); E.caption(d, sc, t)
            im.save(f"still_{sc['key']}.png")
        print("stills done, total", round(E.TOTAL, 1), "s")
    elif args and args[0] == "check":
        n = 0
        for sc in E.timeline:
            for f in range(int(round(sc["dur"] * E.FPS))):
                t = f / E.FPS
                im, d = E.frame_base(sc, t); E.DRAW[sc["key"]](im, d, t, sc["ls"]); E.caption(d, sc, t); n += 1
        print("check ok", n, "frames")
    else:
        E.render("vex-v5-meet-rover.mp4")
        E.srt("vex-v5-meet-rover.srt")
