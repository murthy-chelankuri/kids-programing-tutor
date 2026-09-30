"""Cut one silent, looping GIF per scene from the finished VEX video (for embedding in lessons)."""
import subprocess, os
import engine as E

OUT = "gifs"
os.makedirs(OUT, exist_ok=True)
WANT = ["robot", "build", "brain", "motor", "gears", "steer", "code", "sensor", "driver", "compete"]
for sc in E.timeline:
    if sc["key"] not in WANT:
        continue
    start, dur = sc["start"] + 0.35, sc["dur"] - 0.7
    out = f"{OUT}/{sc['key']}.gif"
    vf = ("fps=12,scale=640:-1:flags=lanczos,split[a][b];"
          "[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{start:.2f}", "-t", f"{dur:.2f}",
                    "-i", "vex-v5-meet-rover.mp4", "-vf", vf, "-loop", "0", out], check=True)
    print(out, round(os.path.getsize(out) / 1e6, 2), "MB", round(dur, 1), "s")
