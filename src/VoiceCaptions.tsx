import React from "react";
import {Audio, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import words from "./words.json";

type W = {text: string; start: number; end: number; line: number};
const W_ARR = words as W[];

const LINES: W[][] = [];
for (let i = 0; i < 7; i++) {
  LINES.push(W_ARR.filter((w) => w.line === i));
}

export const VoiceCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const line = LINES.find(
    (g) => g.length > 0 && t >= g[0].start - 0.05 && t < g[g.length - 1].end + 0.15
  );

  return (
    <>
      <Audio src={staticFile("voice.mp3")} />
      {line && (
        <div
          style={{
            position: "absolute",
            left: "4%",
            right: "4%",
            bottom: 250,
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
          {line.map((w, i) => {
            const active = t >= w.start && t < w.end + 0.08;
            return (
              <span
                key={i}
                style={
                  active
                    ? {background: "#ffd60a", color: "#111", padding: "0 .15em", textShadow: "none"}
                    : undefined
                }
              >
                {w.text}{" "}
              </span>
            );
          })}
        </div>
      )}
    </>
  );
};