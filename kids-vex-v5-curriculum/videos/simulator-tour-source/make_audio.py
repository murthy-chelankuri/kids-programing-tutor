"""Speak every narration line with the macOS voice, then write timeline.json for record.js and compose.py."""
import json, os, subprocess
from script import SCENES

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
os.makedirs("audio", exist_ok=True)

LEAD, GAP, PAD = 0.6, 0.6, 1.0      # seconds before the first line, between lines, after the last line

def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True, check=True).stdout)

timeline, t = [], 0.0
for si, (key, title, lines) in enumerate(SCENES):
    start, ls, ld, files = t, [], [], []
    t += LEAD
    for li, line in enumerate(lines):
        f = f"audio/{si:02d}_{li}.aiff"
        if not os.path.exists(f) or os.path.getmtime(f) < os.path.getmtime("script.py"):
            subprocess.run(["say", "-v", "Samantha", "-r", "165", "-o", f, line], check=True)
        d = dur(f)
        ls.append(round(t - start, 3)); ld.append(round(d, 3)); files.append(f)
        t += d + GAP
    t += PAD
    timeline.append(dict(key=key, title=title, lines=lines, start=round(start, 3), dur=round(t - start, 3), ls=ls, ld=ld, files=files))

json.dump(dict(total=round(t, 3), scenes=timeline), open("timeline.json", "w"), indent=1)
print(f"{len(timeline)} scenes, {sum(len(s['lines']) for s in timeline)} lines, {t:.1f} s")
