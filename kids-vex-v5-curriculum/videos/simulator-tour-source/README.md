# How the simulator tour video is made

The video **How the Rover Simulator Works** (`../rover-simulator-tour.mp4`)
is a screen recording of the real simulator, played by a script and timed
to a narration, so it's easy to remake after the simulator changes.

| File | What it does |
|------|--------------|
| `script.py` | The narration: every scene's title and spoken lines. **Edit this to change what's said.** |
| `make_audio.py` | Speaks each line with the macOS "Samantha" voice and writes `timeline.json` (when each line starts) |
| `record.js` | Opens the simulator in a hidden Chrome, plays each scene (clicks, key presses, camera moves) on the narration's timing, and saves the screen frames plus where each highlight goes |
| `compose.py` | Adds captions, scene titles, highlight boxes, click ripples, keycaps and the title/end cards, mixes the narration, and encodes the MP4 and `.srt` captions |

## Re-making the video (macOS)

Needs Python 3 with `numpy` and `Pillow`, `ffmpeg` (`brew install ffmpeg`),
and Node.js with Puppeteer (`npm install puppeteer`).

```bash
cd kids-vex-v5-curriculum/videos/simulator-tour-source
python3 make_audio.py                        # narration + timeline.json
node record.js ../../simulator/index.html    # about 4 minutes; writes frames/ and events.json
python3 compose.py --stills                  # optional: one preview picture per narration line
python3 compose.py rover-simulator-tour.mp4  # about 4 minutes
```

Then copy `rover-simulator-tour.mp4` and `rover-simulator-tour.srt` up into
`videos/`. To redo one scene after a change, run
`node record.js ../../simulator/index.html drive` (any scene names), then
`compose.py` again.

`record.js` uses the Mac's GPU (`--use-angle=metal`) so the 3D field
records smoothly. If you set `PUPPETEER=/path/to/node_modules/puppeteer`,
it uses that copy of Puppeteer.
