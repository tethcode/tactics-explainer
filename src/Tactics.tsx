import {useEffect, useRef, useState} from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import * as THREE from "three";
import {buildPitch, CITY, OPP, GOLD, F} from "./pitch";
import {IN, OUT, OP, makePlayer, makeBall, NAMES} from "./players";
import {
  TitleCard, FormationBadge, StatChips, ResultCards, CTA, SchematicNote,
} from "./overlays";
import {VoiceCaptions} from "./VoiceCaptions";

const BK: (number | string)[][] = [
  [0,"p",0],[17,"p",0],[18.2,"p",2],[19.5,"p",3],[20.8,"p",5],[22.1,"p",7],
  [23.5,"p",6],[26,"p",6],[28,"x",0,2],[33.5,"x",24,10],[38,"x",24,10],
  [40,"p",5],[41.5,"p",7],[43,"p",10],[44.8,"x",1,-52],[60,"x",1,-52],
];
const bp = (k: (number|string)[], P: [number,number][]): [number,number] =>
  k[1] === "p" ? P[k[2] as number] : [k[2] as number, k[3] as number];

const RG: [number, number, number][] = [
  [3,7,16],[6,23,26],[3,29.5,37],[5,29.5,37],[7,29.5,37],[10,38,46],
];

const CK: [number, [number,number,number], [number,number,number]][] = [
  [0,[0,118,108],[0,0,0]],
  [7,[0,110,102],[0,0,8]],
  [16,[0,100,64],[0,0,-6]],
  [26,[0,112,98],[0,0,10]],
  [38,[0,92,44],[0,0,-18]],
  [46,[0,118,102],[0,0,0]],
  [60,[0,118,102],[0,0,0]],
];

const C = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { x = C(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const Tactics: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const mountRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [ready, setReady] = useState(false);

  const refs = useRef<{
    scene?: THREE.Scene;
    cam?: THREE.PerspectiveCamera;
    renderer?: THREE.WebGLRenderer;
    cm?: THREE.Group[];
    om?: THREE.Group[];
    ball?: THREE.Mesh;
    ballGlow?: THREE.Sprite;
    trail?: THREE.Mesh;
    trailBuf?: Float32Array;
    trailGeo?: THREE.BufferGeometry;
    hsL?: THREE.Mesh;
    hsR?: THREE.Mesh;
    mid?: THREE.Mesh;
    arr?: THREE.Mesh[];
    rings?: {ring: THREE.Mesh; halo: THREE.Mesh}[];
  }>({});

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;

    const renderer = new THREE.WebGLRenderer({antialias: true});
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setSize(1080, 1920);
    renderer.setPixelRatio(1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1210);
    scene.fog = new THREE.Fog(0x0a1210, 110, 230);
    const cam = new THREE.PerspectiveCamera(52, 1080 / 1920, 0.1, 300);

    scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x1a2a1a, 0.55));
    const key = new THREE.DirectionalLight(0xfff4e0, 1.15);
    key.position.set(28, 70, 38);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -70; key.shadow.camera.right = 70;
    key.shadow.camera.top = 70; key.shadow.camera.bottom = -70;
    key.shadow.camera.near = 1; key.shadow.camera.far = 220;
    key.shadow.bias = -0.0006;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffe4c4, 0.35);
    rim.position.set(-40, 30, -50);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.25);
    fill.position.set(-10, 20, 60);
    scene.add(fill);

    buildPitch(scene);

    const cm = IN.map(() => {
      const p = makePlayer(CITY, 0x0d1220); scene.add(p); return p;
    });
    const om = OP.map(() => {
      const p = makePlayer(OPP, 0x1a1a1a); scene.add(p); return p;
    });

    const ball = makeBall();
    scene.add(ball);

    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowCanvas.height = 128;
    const gl = glowCanvas.getContext("2d")!;
    const gg = gl.createRadialGradient(64, 64, 4, 64, 64, 64);
    gg.addColorStop(0, "rgba(255,255,255,0.9)");
    gg.addColorStop(0.35, "rgba(255,255,255,0.35)");
    gg.addColorStop(1, "rgba(255,255,255,0)");
    gl.fillStyle = gg; gl.fillRect(0, 0, 128, 128);
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    const ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, transparent: true, depthWrite: false, opacity: 0.55,
      blending: THREE.AdditiveBlending, color: 0xffffff,
    }));
    ballGlow.scale.set(4.2, 4.2, 1);
    scene.add(ballGlow);

    const zone = (w: number, l: number, x: number, z: number, c: number) => {
      const m = new THREE.Mesh(F(new THREE.PlaneGeometry(w, l)),
        new THREE.MeshBasicMaterial({
          color: c, transparent: true, opacity: 0.18,
          depthWrite: false, blending: THREE.AdditiveBlending,
        }));
      m.position.set(x, 0.06, z); m.visible = false; scene.add(m); return m;
    };
    const hsL = zone(12, 62, -14, -4, GOLD);
    const hsR = zone(12, 62, 14, -4, GOLD);
    const mid = zone(28, 30, 0, 14, CITY);
    const arr = [-1, 1].map((s) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 16),
        new THREE.MeshBasicMaterial({color: GOLD, transparent: true, opacity: 0.85}));
      m.rotation.z = (-s * Math.PI) / 2;
      m.position.set(s * 19, 1.5, 6);
      m.visible = false; scene.add(m); return m;
    });

    const rings = IN.map(() => {
      const r = new THREE.Mesh(F(new THREE.RingGeometry(2.4, 3.2, 28)),
        new THREE.MeshBasicMaterial({
          color: GOLD, transparent: true, opacity: 0.95,
          blending: THREE.AdditiveBlending,
        }));
      r.position.y = 0.07; r.visible = false; scene.add(r);
      const halo = new THREE.Mesh(F(new THREE.RingGeometry(3.1, 3.4, 28)),
        new THREE.MeshBasicMaterial({
          color: GOLD, transparent: true, opacity: 0.35,
          blending: THREE.AdditiveBlending,
        }));
      halo.position.y = 0.06; halo.visible = false; scene.add(halo);
      return {ring: r, halo};
    });

    const TRAIL_PTS = 12;
    const trailBuf = new Float32Array(TRAIL_PTS * 2 * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute("position", new THREE.BufferAttribute(trailBuf, 3));
    const trailIdx: number[] = [];
    for (let i = 0; i < TRAIL_PTS - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      trailIdx.push(a, b, c, b, d, c);
    }
    trailGeo.setIndex(trailIdx);
    const trail = new THREE.Mesh(trailGeo, new THREE.MeshBasicMaterial({
      color: GOLD, transparent: true, opacity: 0.85,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    trail.frustumCulled = false;
    scene.add(trail);

    refs.current = {
      scene, cam, renderer, cm, om, ball, ballGlow,
      trail, trailBuf, trailGeo, hsL, hsR, mid, arr, rings,
    };
    setReady(true);

    return () => {
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    if (!ready || !refs.current.scene) return;
    const {
      scene, cam, renderer, cm, om, ball, ballGlow,
      trail, trailBuf, trailGeo, hsL, hsR, mid, arr, rings,
    } = refs.current;
    if (!scene || !cam || !renderer || !cm || !om || !ball || !ballGlow ||
        !trail || !trailBuf || !trailGeo || !hsL || !hsR || !mid || !arr || !rings) return;

    const b =
      t < 7 ? 1 :
      t < 10.5 ? 1 - sm((t - 7) / 3.5) :
      t < 26 ? 0 :
      t < 29.5 ? sm((t - 26) / 3.5) :
      t < 38 ? 1 :
      t < 41.5 ? 1 - sm((t - 38) / 3.5) : 0;

    const P: [number, number][] = IN.map((p, i) => [
      lerp(p[0], OUT[i][0], b),
      lerp(p[1], OUT[i][1], b),
    ]);

    P.forEach((p, i) => {
      cm[i].position.set(p[0], 0, p[1]);
      cm[i].rotation.y = Math.atan2(-p[0], -p[1]) * 0.15;
    });

    let i = 0;
    while (i < BK.length - 2 && t >= (BK[i + 1][0] as number)) i++;
    const a = BK[i], c = BK[i + 1];
    const u = C((t - (a[0] as number)) / ((c[0] as number) - (a[0] as number)));
    const A = bp(a, P), B = bp(c, P);
    const mv = A[0] !== B[0] || A[1] !== B[1];
    const bx = lerp(A[0], B[0], sm(u));
    const bz = lerp(A[1], B[1], sm(u));
    const by = 0.9 + (mv ? Math.sin(Math.PI * u) * 2.6 : 0);
    ball.position.set(bx, by, bz);
    if (mv) {
      const ang = (t * 3.2) % (Math.PI * 2);
      ball.rotation.x = Math.sin(ang) * 0.4;
      ball.rotation.z = Math.cos(ang) * 0.4;
      ball.rotation.y += 0.02;
    }
    ballGlow.position.set(bx, by, bz);
    ballGlow.material.opacity = 0.45 + Math.sin(t * 8) * 0.08;

    const sh = (1 - b) * Math.max(-12, Math.min(12, bx * 0.4));
    OP.forEach((p, k) => {
      om[k].position.set(p[0] + (k ? sh : 0), 0, p[1] + 18 * b);
    });

    if (t >= 17 && t < 25.5) {
      const pts: [number, number][] = [];
      for (let k = 1; k <= 6; k++) if ((BK[k][0] as number) <= t) pts.push(bp(BK[k], P));
      pts.push([bx, bz]);
      const res: [number, number][] = [];
      const TRAIL_PTS = 12;
      for (let k = 0; k < TRAIL_PTS; k++) {
        const f = (k / (TRAIL_PTS - 1)) * (pts.length - 1);
        const lo = Math.floor(f);
        const hi = Math.min(pts.length - 1, lo + 1);
        const fr = f - lo;
        res.push([lerp(pts[lo][0], pts[hi][0], fr), lerp(pts[lo][1], pts[hi][1], fr)]);
      }
      for (let k = 0; k < TRAIL_PTS; k++) {
        const p = res[k];
        const prev = res[Math.max(0, k - 1)];
        const next = res[Math.min(TRAIL_PTS - 1, k + 1)];
        const dx = next[0] - prev[0], dz = next[1] - prev[1];
        const len = Math.hypot(dx, dz) || 1;
        const nx = -dz / len, nz = dx / len;
        const w = 0.35 * (1 - (k / TRAIL_PTS) * 0.6);
        trailBuf[k * 6 + 0] = p[0] + nx * w; trailBuf[k * 6 + 1] = 0.5; trailBuf[k * 6 + 2] = p[1] + nz * w;
        trailBuf[k * 6 + 3] = p[0] - nx * w; trailBuf[k * 6 + 4] = 0.5; trailBuf[k * 6 + 5] = p[1] - nz * w;
      }
      trailGeo.attributes.position.needsUpdate = true;
      trailGeo.computeVertexNormals();
      trail.visible = true;
    } else trail.visible = false;

    hsL.visible = hsR.visible = t >= 16 && t < 26;
    mid.visible = t >= 29.5 && t < 38;
    arr.forEach((m) => (m.visible = t >= 31 && t < 37));

    let j = 0;
    while (j < CK.length - 2 && t >= CK[j + 1][0]) j++;
    const k = sm((t - CK[j][0]) / (CK[j + 1][0] - CK[j][0]));
    const p0 = CK[j][1], p1 = CK[j + 1][1];
    const l0 = CK[j][2], l1 = CK[j + 1][2];
    cam.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
    cam.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));

    P.forEach((q, n) => {
      const on = RG.some((r) => r[0] === n && t >= r[1] && t < r[2]);
      rings[n].ring.visible = on;
      rings[n].halo.visible = on;
      rings[n].ring.position.x = q[0];
      rings[n].ring.position.z = q[1];
      rings[n].halo.position.x = q[0];
      rings[n].halo.position.z = q[1];
      if (on) {
        const pulse = 1 + Math.sin(t * 6 + n) * 0.06;
        rings[n].ring.scale.setScalar(pulse);
        rings[n].halo.scale.setScalar(pulse * 1.05);
      }
    });

    cam.updateMatrixWorld();
    P.forEach((q, n) => {
      const el = labelRefs.current[n];
      if (!el) return;
      const v = new THREE.Vector3(q[0], 5.4, q[1]).project(cam);
      el.style.left = `${((v.x + 1) / 2) * 100}%`;
      el.style.top = `${((1 - v.y) / 2) * 100}%`;
      el.style.opacity = t < 46 ? "1" : "0";
      const on = RG.some((r) => r[0] === n && t >= r[1] && t < r[2]);
      el.style.color = on ? "#ffd60a" : "#fff";
    });

    renderer.render(scene, cam);
  }, [t, ready]);

  return (
    <AbsoluteFill style={{background: "#0a1210"}}>
      <div ref={mountRef} style={{position: "absolute", inset: 0}} />
      <div style={{position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2}}>
        {NAMES.map((name, i) => (
          <div
            key={name}
            ref={(el) => { labelRefs.current[i] = el; }}
            style={{
              position: "absolute",
              transform: "translate(-50%, -100%)",
              fontWeight: 700,
              fontSize: "2vh",
              whiteSpace: "nowrap",
              textShadow: "0 0 4px #000, 0 0 4px #000",
              color: "#fff",
            }}
          >
            {name}
          </div>
        ))}
      </div>
      <SchematicNote t={t} />
      <TitleCard t={t} />
      <FormationBadge t={t} />
      <StatChips t={t} />
      <ResultCards t={t} />
      <CTA t={t} />
      <VoiceCaptions />
    </AbsoluteFill>
  );
};