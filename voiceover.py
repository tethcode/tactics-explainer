"""
Makes public/voice.mp3, public/words.json, and src/words.json from the SAME
script lines as the HTML explainer.

Setup:  pip install "edge-tts>=6.1.9"  (also needs ffmpeg + ffprobe)
Run:    python voiceover.py
"""
import asyncio, json, os, subprocess, sys
import edge_tts

VOICE = "en-GB-ThomasNeural"
RATE = "+0%"
TOTAL = 60
OUT = "public"
SRC = "src"

SCRIPT = [
    [0.5, 6.5, "Guardiola's treble team had two shapes. One with the ball, one without."],
    [7, 16, "With the ball, a back four became a three-two-four-one. Stones stepped out of defence to sit beside Rodri."],
    [16, 26, "The plan: overload the centre, then play wide to isolate a winger one on one."],
    [26, 38, "Without it, they became a four-four-two. Stones dropped back, Rodri stepped up, and a number ten joined Haaland."],
    [38, 46, "Up front, Haaland scored thirty-six league goals, a Premier League record, and twelve in the Champions League."],
    [46, 55, "The result: eighty-nine points, the FA Cup, and a one-nil win over Inter."],
    [55, 60, "Which Pep system should we break down next? Comment below."],
]

def run(*cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"{' '.join(cmd)}\n{r.stderr}")
    return r.stdout

def duration(path):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration",
                     "-of", "default=nw=1:nk=1", path))

async def synth(text, path):
    try:
        comm = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
    except TypeError:
        print("ERROR: edge-tts too old. Run: pip install -U 'edge-tts>=6.1.9'")
        sys.exit(1)
    words = []
    with open(path, "wb") as f:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append((ch["text"], s, s + ch["duration"] / 1e7))
    return words

async def main():
    os.makedirs("build", exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(SRC, exist_ok=True)

    all_words, files = [], []
    for i, (a, b, text) in enumerate(SCRIPT):
        raw = f"build/line{i}.mp3"
        words = await synth(text, raw)
        if not words:
            raise RuntimeError(f"line {i}: no WordBoundary events — edge-tts version issue")
        dur = duration(raw)
        f = max(1.0, dur / (b - a - 0.15))
        if f > 1.3:
            print(f"WARNING line {i}: needs {f:.2f}x. Shorten text or widen window. Capping at 1.3x.")
            f = 1.3
        fixed = f"build/fit{i}.mp3"
        run("ffmpeg", "-y", "-i", raw, "-filter:a", f"atempo={f:.4f}", fixed)
        files.append((fixed, a))
        for w, s, e in words:
            all_words.append({
                "text": w,
                "start": round(a + s / f, 3),
                "end": round(a + e / f, 3),
                "line": i,
            })
        print(f"line {i}: {dur:.2f}s natural, speed {f:.2f}x, window {b - a:.1f}s")

    cmd = ["ffmpeg", "-y"]
    for p, _ in files:
        cmd += ["-i", p]
    parts = [f"[{k}]adelay={int(a * 1000)}|{int(a * 1000)}[a{k}]" for k, (_, a) in enumerate(files)]
    mix = "".join(f"[a{k}]" for k in range(len(files)))
    flt = ";".join(parts) + f";{mix}amix=inputs={len(files)}:normalize=0:duration=longest[o]"
    cmd += ["-filter_complex", flt, "-map", "[o]", "-t", str(TOTAL), f"{OUT}/voice.mp3"]
    run(*cmd)

    payload = json.dumps(all_words, ensure_ascii=False, indent=1)
    with open(f"{OUT}/words.json", "w", encoding="utf-8") as fh:
        fh.write(payload)
    with open(f"{SRC}/words.json", "w", encoding="utf-8") as fh:
        fh.write(payload)
    print(f"Done: {OUT}/voice.mp3, {OUT}/words.json, {SRC}/words.json ({len(all_words)} words)")

asyncio.run(main())