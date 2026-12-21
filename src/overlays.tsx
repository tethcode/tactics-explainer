import {useVideoConfig} from "remotion";

export const SCRIPT: [number, number, string][] = [
  [0.5, 6.5, "Guardiola's treble team had two shapes. One with the ball, one without."],
  [7, 16, "With the ball, a back four became a three-two-four-one. Stones stepped out of defence to sit beside Rodri."],
  [16, 26, "The plan: overload the centre, then play wide to isolate a winger one on one."],
  [26, 38, "Without it, they became a four-four-two. Stones dropped back, Rodri stepped up, and a number ten joined Haaland."],
  [38, 46, "Up front, Haaland scored thirty-six league goals, a Premier League record, and twelve in the Champions League."],
  [46, 55, "The result: eighty-nine points, the FA Cup, and a one-nil win over Inter."],
  [55, 60, "Which Pep system should we break down next? Comment below."],
];

export type Caption = {a: number; b: number; html: string};

export function buildCaptions(): Caption[] {
  const out: Caption[] = [];
  SCRIPT.forEach(([a, b, s]) => {
    const w = s.split(" ");
    const n = Math.ceil(w.length / 3);
    const d = (b - a) / n;
    for (let k = 0; k < n; k++) {
      const c = w.slice(k * 3, k * 3 + 3);
      let m = 0;
      c.forEach((x, j) => {
        if (x.length > c[m].length) m = j;
      });
      out.push({
        a: a + k * d,
        b: a + (k + 1) * d,
        html: c.map((x, j) => (j === m ? `<mark>${x}</mark>` : x)).join(" "),
      });
    }
  });
  return out;
}

const C = (x: number) => Math.min(1, Math.max(0, x));
const E = (x: number) => 1 - Math.pow(1 - C(x), 3);

/* ---------- formation badge ---------- */
export const FormationBadge: React.FC<{t: number}> = ({t}) => {
  if (t < 1.5 || t >= 46) return null;
  const B =
    t < 7
      ? ["WITHOUT THE BALL", "4-4-2", "Back four, midfield four, two up front"]
      : t < 16
      ? ["WITH THE BALL", "3-2-4-1", "Stones steps up beside Rodri"]
      : t < 26
      ? ["WITH THE BALL", "3-2-4-1", "Overload the centre, then isolate the winger"]
      : t < 38
      ? ["WITHOUT THE BALL", "4-4-2", "A number ten joins Haaland to press"]
      : ["FINISHING", "Haaland", "Lone striker in the 3-2-4-1"];

  return (
    <div
      style={{
        position: "absolute",
        left: "4%",
        bottom: "18%",
        background: "rgba(12,21,17,0.85)",
        borderLeft: "0.8vh solid #6cabdd",
        padding: "1.4vh 2.4vh",
        borderRadius: "0.8vh",
        maxWidth: "64%",
        zIndex: 3,
      }}
    >
      <div style={{fontSize: "2vh", fontWeight: 700, color: "#9fb3a6"}}>{B[0]}</div>
      <div style={{fontSize: "6vh", fontWeight: 900, lineHeight: 1.1, color: "#fff"}}>{B[1]}</div>
      <div style={{fontSize: "2.3vh", fontWeight: 600, marginTop: "0.4vh", color: "#fff"}}>{B[2]}</div>
    </div>
  );
};

/* ---------- title card ---------- */
export const TitleCard: React.FC<{t: number}> = ({t}) => {
  if (t >= 6.5) return null;
  const opacity = 1 - C((t - 5.5) / 1);
  return (
    <div
      style={{
        position: "absolute",
        top: "6%",
        left: 0,
        right: 0,
        textAlign: "center",
        fontWeight: 900,
        fontSize: "8.4vh",
        lineHeight: 1.05,
        textShadow: "0 0.4vh 2vh #000",
        opacity,
        zIndex: 3,
        color: "#fff",
      }}
    >
      Two shapes.
      <br />
      One treble.
      <div
        style={{
          display: "block",
          marginTop: "2vh",
          fontSize: "3vh",
          fontWeight: 700,
          color: "#cfe3f2",
        }}
      >
        Guardiola's 2022-23 Man City
      </div>
    </div>
  );
};

/* ---------- Haaland stat chips ---------- */
export const StatChips: React.FC<{t: number}> = ({t}) => {
  const chips: {show: boolean; top: string; value: string; label: string}[] = [
    {
      show: t >= 39.5 && t < 46,
      top: "26%",
      value: "36 league goals",
      label: "A Premier League record",
    },
    {
      show: t >= 42 && t < 46,
      top: "44%",
      value: "12 Champions League goals",
      label: "Top scorer in the competition",
    },
  ];
  return (
    <>
      {chips.map((c, i) =>
        c.show ? (
          <div
            key={i}
            style={{
              position: "absolute",
              right: "4%",
              top: c.top,
              background: "#ffd60a",
              color: "#111",
              fontWeight: 900,
              fontSize: "3.6vh",
              padding: "1vh 2vh",
              borderRadius: "0.8vh",
              lineHeight: 1.15,
              zIndex: 3,
            }}
          >
            {c.value}
            <div
              style={{
                fontStyle: "normal",
                fontSize: "2vh",
                fontWeight: 700,
                display: "block",
              }}
            >
              {c.label}
            </div>
          </div>
        ) : null
      )}
    </>
  );
};

/* ---------- treble result cards ---------- */
export const ResultCards: React.FC<{t: number}> = ({t}) => {
  if (t < 46 || t >= 55) return null;

  const cards = [
    {t0: 46.3, a: "Premier League", b: "89 points", c: "Arsenal finished second on 84"},
    {t0: 48.8, a: "FA Cup final", b: "2-1 v Man United", c: "Gündoğan scored both goals"},
    {t0: 51.3, a: "Champions League final", b: "1-0 v Inter", c: "Rodri, 68th minute"},
  ];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(12,21,17,0.92)",
        padding: "6%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "2.2vh",
        zIndex: 5,
      }}
    >
      {cards.map((c, i) => {
        const op = E((t - c.t0) / 0.5);
        const ty = (1 - E((t - c.t0) / 0.5)) * 18;
        return (
          <div
            key={i}
            style={{
              background: "#16241c",
              borderLeft: "0.8vh solid #6cabdd",
              padding: "1.4vh 2.4vh",
              borderRadius: "0.8vh",
              opacity: op,
              transform: `translateY(${ty}px)`,
            }}
          >
            <div style={{fontSize: "2.2vh", fontWeight: 700, color: "#9fb3a6"}}>{c.a}</div>
            <div style={{fontSize: "5vh", fontWeight: 900, lineHeight: 1.15, color: "#fff"}}>{c.b}</div>
            <div style={{fontSize: "2.2vh", fontWeight: 600, color: "#cfe3f2"}}>{c.c}</div>
          </div>
        );
      })}
      <div
        style={{
          fontSize: "2.2vh",
          color: "#9fb3a6",
          textAlign: "center",
          opacity: E((t - 53) / 0.5),
        }}
      >
        Only the second English club to win the treble
      </div>
    </div>
  );
};

/* ---------- CTA ---------- */
export const CTA: React.FC<{t: number}> = ({t}) => {
  if (t < 55) return null;
  const op = E((t - 55) / 0.5);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(12,21,17,0.92)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: op,
        zIndex: 5,
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontWeight: 900,
          fontSize: "8vh",
          lineHeight: 1.1,
          color: "#fff",
        }}
      >
        Which Pep system next?
        <div
          style={{
            display: "block",
            marginTop: "2vh",
            fontSize: "3.4vh",
            color: "#ffd60a",
            fontWeight: 700,
          }}
        >
          Comment below
        </div>
      </div>
    </div>
  );
};

/* ---------- schematic note ---------- */
export const SchematicNote: React.FC<{t: number}> = ({t}) => {
  if (t >= 46) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: "2%",
        right: "3%",
        fontSize: "1.8vh",
        color: "#9fb3a6",
        zIndex: 3,
      }}
    >
      Schematic positions · generic opponent
    </div>
  );
};

/* ---------- caption overlay (unchanged) ---------- */
export const CaptionOverlay: React.FC<{t: number; captions: Caption[]}> = ({t, captions}) => {
  const active = captions.find((c) => t >= c.a && t < c.b);
  if (!active) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "4%",
        right: "4%",
        bottom: "14%",
        textAlign: "center",
        fontWeight: 900,
        fontSize: "6vh",
        lineHeight: 1.15,
        color: "#fff",
        textTransform: "uppercase",
        textShadow: "0 0 4px #000, 0 0 4px #000, 0 2px 2px #000",
        zIndex: 4,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "-10%",
          right: "-10%",
          top: "-40%",
          bottom: "-40%",
          background:
            "linear-gradient(transparent, rgba(0,0,0,0.8) 35%, rgba(0,0,0,0.8) 65%, transparent)",
          zIndex: -1,
        }}
      />
      <span dangerouslySetInnerHTML={{__html: active.html}} />
      <style>{`mark{background:#ffd60a;color:#111;padding:0 .15em;text-shadow:none}`}</style>
    </div>
  );
};