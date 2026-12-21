"""
Generates public/voice.mp3 from the 7 script lines using Piper.
Fits every line bidirectionally (slows down if too short, speeds up if too long)
so the voice ends exactly when the caption window ends.

Requires: piper-tts + ffmpeg + ffprobe
"""

import os
import subprocess

VOICE = os.environ.get(
    "PIPER_VOICE",
    "en_GB-northern_english_male-medium.onnx"
)

# Start with natural Piper pacing; the script will fit each line to the window
LENGTH_SCALE = "1.0"
SENTENCE_SILENCE = "0.12"
TOTAL = 60
OUT = "public"

# [start, end, text]
SCRIPT = [
    [0.5, 6.8, "Two shapes. One treble. Here's how Pep Guardiola did it."],
    [7.0, 15.8, "With the ball, a back four becomes a three-two-four-one. Stones steps into midfield beside Rodri."],
    [16.0, 25.8, "Overload the centre. Then play wide, isolate the winger, one on one."],
    [26.0, 37.8, "Without it, they drop into a four-four-two. Stones returns to defence. A number ten joins Haaland."],
    [38.0, 45.8, "Up front, Haaland scored thirty-six league goals. A Premier League record. And twelve in the Champions League."],
    [46.0, 54.8, "The result. Eighty-nine points. The FA Cup. And a one-nil win over Inter in the final."],
    [55.0, 59.8, "Which Pep system should we break down next? Comment below."]
]

BROADCAST_FILTER = (
    "highpass=f=90,"
    "acompressor=threshold=-18dB:ratio=3:attack=5:release=50,"
    "equalizer=f=2500:t=q:w=1:g=3"
)

def run(*cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{r.stderr}")
    return r.stdout

def duration(path):
    return float(run(
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=nw=1:nk=1", path
    ))

def piper_synth(text, path):
    p = subprocess.run(
        ["piper", "-m", VOICE, "--length-scale", LENGTH_SCALE, "--sentence-silence", SENTENCE_SILENCE, "-f", path],
        input=text, text=True, capture_output=True
    )
    if p.returncode != 0:
        raise RuntimeError(f"Piper failed:\n{p.stderr}")

def main():
    os.makedirs("build", exist_ok=True)
    os.makedirs(OUT, exist_ok=True)

    files = []
    for i, (a, b, text) in enumerate(SCRIPT):
        raw = f"build/line{i}.wav"
        piper_synth(text, raw)

        polished = f"build/pol{i}.wav"
        run("ffmpeg", "-y", "-i", raw, "-af", BROADCAST_FILTER, polished)

        dur = duration(polished)
        target = (b - a) - 0.15  # leave 150ms breathing room before next line
        
        # Bidirectional fit: atempo can slow down to 0.5 and speed up to 2.0
        f = dur / target
        
        if f < 0.5:
            f = 0.5
        elif f > 2.0:
            f = 2.0
            
        if abs(f - 1.0) > 0.01:
            fit = f"build/fit{i}.wav"
            run("ffmpeg", "-y", "-i", polished, "-filter:a", f"atempo={f:.4f}", fit)
        else:
            fit = polished
            
        files.append((fit, a))
        print(f"line {i}: {dur:.2f}s natural, speed {f:.2f}x, target {target:.1f}s")

    # Mix all clips at exact start times
    cmd = ["ffmpeg", "-y"]
    for p, _ in files:
        cmd += ["-i", p]
    parts = [f"[{k}]adelay={int(a * 1000)}|{int(a * 1000)}[a{k}]" for k, (_, a) in enumerate(files)]
    mix = "".join(f"[a{k}]" for k in range(len(files)))
    flt = ";".join(parts) + f";{mix}amix=inputs={len(files)}:normalize=0:duration=longest[o]"
    cmd += ["-filter_complex", flt, "-map", "[o]", "-t", str(TOTAL), f"{OUT}/voice.mp3"]
    run(*cmd)
    print("Wrote", f"{OUT}/voice.mp3")

if __name__ == "__main__":
    main()
