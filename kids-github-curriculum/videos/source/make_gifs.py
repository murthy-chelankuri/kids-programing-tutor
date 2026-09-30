"""Cut one silent, looping GIF per scene from the finished MP4 (for embedding in lessons)."""
import subprocess, sys, os
sys.argv = [sys.argv[0]]          # make_video reads argv at import; keep it empty
import make_video as mv

OUT = "gifs"
os.makedirs(OUT, exist_ok=True)
WANT = ["save", "gitgithub", "three", "history", "branch", "merge", "pushpull", "pr"]
for sc in mv.timeline:
    if sc["key"] not in WANT:
        continue
    start, dur = sc["start"] + 0.35, sc["dur"] - 0.7      # skip the white fades
    out = f"{OUT}/{sc['key']}.gif"
    vf = ("fps=12,scale=640:-1:flags=lanczos,split[a][b];"
          "[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{start:.2f}", "-t", f"{dur:.2f}",
                    "-i", "git-joke-book-adventure.mp4", "-vf", vf, "-loop", "0", out], check=True)
    print(out, round(os.path.getsize(out) / 1e6, 2), "MB", round(dur, 1), "s")
