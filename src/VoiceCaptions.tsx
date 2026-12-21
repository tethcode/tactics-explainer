import React from "react";
import {Audio, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

// Must match the SCRIPT in voiceover.py exactly
const SCRIPT: [number, number, string][] = [
  [0.5, 6.8, "Two shapes. One treble. Here's how Pep Guardiola did it."],
  [7.0, 15.8, "With the ball, a back four becomes a three-two-four-one. Stones steps into midfield beside Rodri."],
  [16.0, 25.8, "Overload the centre. Then play wide, isolate the winger, one on one."],
  [26.0, 37.8, "Without it, they drop into a four-four-two. Stones returns to defence. A number ten joins Haaland."],
  [38.0, 45.8, "Up front, Haaland scored thirty-six league goals. A Premier League record. And twelve in the Champions League."],
  [46.0, 54.8, "The result. Eighty-nine points. The FA Cup. And a one-nil win over Inter in the final."],
  [55.0, 59.8, "Which Pep system should we break down next? Comment below."]
];

type Chunk = {a: number; b: number; words: string[]; active: number};

const CH: Chunk[] = [];
SCRIPT.forEach(([a, b, s]) => {
  const w = s.split(" ");
  const n = Math.ceil(w.length / 3);
  const d = (b - a) / n;
  for (let k = 0; k < n; k++) {
    const c = w.slice(k * 3, k * 3 + 3);
    let m = 0;
    c.forEach((x, j) => { if (x.length > c[m].length) m = j; });
    CH.push({
      a: a + k * d,
      b: a + (k + 1) * d,
      words: c,
      active: m
    });
  }
});

export const VoiceCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const chunk = CH.find((c) => t >= c.a && t < c.b);

  return (
    <>
      <Audio src={staticFile("voice.mp3")} />
      {chunk && t < 46 && (
        <div
          style={{
            position: "absolute",
            left: "4%",
            right: "4%",
            bottom: 140,
            textAlign: "center",
            fontFamily: "Montserrat, Arial, sans-serif",
            fontWeight: 900,
            fontSize: 64,
            lineHeight: 1.15,
            color: "#fff",
            textTransform: "uppercase",
            textShadow: "0 0 8px #000, 0 0 8px #000",
          }}
        >
          {chunk.words.map((w, i) => (
            <span
              key={i}
              style={
                i === chunk.active
                  ? {background: "#ffd60a", color: "#111", padding: "0 .15em", textShadow: "none"}
                  : undefined
              }
            >
              {w}{" "}
            </span>
          ))}
        </div>
      )}
    </>
  );
};