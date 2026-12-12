# Rebuilds a clip at exactly 30 fps from its screencast frames: each frame is repeated for as many
# 1/30 s ticks as it was on screen, then encoded as an image sequence (no stretched timing).
import os, sys, subprocess, shutil
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name, out, w, h = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
d = os.path.join(root, "footage/.frames", name)
lines = open(os.path.join(d, "list.txt")).read().split("\n")
pairs = [(lines[i][6:-1], float(lines[i + 1].split()[1])) for i in range(0, len(lines) - 1, 2) if lines[i + 1].startswith("duration")]
seq = os.path.join(d, "seq"); shutil.rmtree(seq, ignore_errors=True); os.makedirs(seq)
n, clock = 0, 0.0
for f, dur in pairs:
    clock += dur
    while n < round(clock * 30):
        os.symlink(f, os.path.join(seq, f"{n:06d}.jpg")); n += 1
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-i", os.path.join(seq, "%06d.jpg"),
  "-vf", f"scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:white,format=yuv420p",
  "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-an", os.path.join(root, out)], check=True)
print(out, n / 30)
