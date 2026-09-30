# How the course video is made

The video **VEX V5 Robotics: Meet Rover!** is generated from code, so
it's easy to fix a typo or change the narration.

| File | What it does |
|------|--------------|
| `script.py` | The narration: every scene's title and spoken lines. **Edit this to change what's said.** |
| `vex_video.py` | Draws the 13 VEX scenes (Rover, gears, the Brain, the field...) |
| `engine.py` | Shared engine: timing, captions, drawing helpers, audio, and MP4 encoding |
| `vex_gifs.py` | Cuts one silent, looping GIF per scene for the lessons |
| `renders/` | The realistic 3D part pictures used in the "Building Basics" scene |

## Re-making the video (macOS)

Needs Python 3 with `numpy` and `Pillow`, and `ffmpeg`
(`brew install ffmpeg`). The voice uses the macOS `say` command with the
"Samantha" voice.

```bash
cd kids-vex-v5-curriculum/videos/source
mkdir -p audio
python3 - <<'PY'
import json, subprocess
from script import SCENES
meta = []
for si, (key, title, lines) in enumerate(SCENES):
    for li, line in enumerate(lines):
        f = f"audio/{si:02d}_{li}.aiff"
        subprocess.run(["say", "-v", "Samantha", "-r", "165", "-o", f, line], check=True)
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                  "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
        meta.append(dict(scene=si, line=li, file=f, dur=d))
json.dump(meta, open("audio/meta.json", "w"), indent=1)
PY
python3 vex_video.py stills   # optional: one preview image per scene
python3 vex_video.py check    # optional: draw every frame once to catch errors
python3 vex_video.py          # renders vex-v5-meet-rover.mp4 + .srt (about 5 minutes)
python3 vex_gifs.py           # cuts the lesson GIFs into gifs/
```

Then copy the MP4, SRT, and GIFs up into `videos/` and
`videos/animations/`.
