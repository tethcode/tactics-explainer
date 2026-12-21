import * as THREE from "three";

export const CITY = 0x6cabdd;
export const OPP = 0xc0392b;
export const GOLD = 0xffd60a;

export const F = (g: THREE.BufferGeometry) => {
  g.rotateX(-Math.PI / 2);
  return g;
};

export function buildPitch(scene: THREE.Scene) {
  // mowing stripes
  const stripeGeo = new THREE.PlaneGeometry(68, 10.5);
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(
      F(stripeGeo),
      new THREE.MeshStandardMaterial({
        color: i % 2 ? 0x2b7a45 : 0x327f4c,
        roughness: 0.95,
        metalness: 0,
      })
    );
    m.position.set(0, 0, -47.25 + i * 10.5);
    m.receiveShadow = true;
    scene.add(m);
  }

  // grass texture overlay
  const grassCanvas = document.createElement("canvas");
  grassCanvas.width = grassCanvas.height = 256;
  const gctx = grassCanvas.getContext("2d")!;
  gctx.fillStyle = "#000";
  gctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    gctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`;
    gctx.fillRect(Math.random() * 256, Math.random() * 256, 1, 1);
  }
  const grassTex = new THREE.CanvasTexture(grassCanvas);
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.repeat.set(8, 12);
  const overlay = new THREE.Mesh(
    F(new THREE.PlaneGeometry(68, 105)),
    new THREE.MeshBasicMaterial({
      map: grassTex,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  overlay.position.y = 0.01;
  scene.add(overlay);

  // lines
  const WH = new THREE.MeshBasicMaterial({color: 0xffffff});
  const ln = (x: number, z: number, w: number, l: number) => {
    const m = new THREE.Mesh(F(new THREE.PlaneGeometry(w, l)), WH);
    m.position.set(x, 0.03, z);
    scene.add(m);
  };
  const box = (cx: number, cz: number, w: number, l: number) => {
    ln(cx, cz - l / 2, w, 0.35);
    ln(cx, cz + l / 2, w, 0.35);
    ln(cx - w / 2, cz, 0.35, l);
    ln(cx + w / 2, cz, 0.35, l);
  };
  box(0, 0, 68, 105);
  ln(0, 0, 68, 0.35);
  const cc = new THREE.Mesh(F(new THREE.RingGeometry(9, 9.35, 64)), WH);
  cc.position.y = 0.03;
  scene.add(cc);
  const spot = new THREE.Mesh(F(new THREE.CircleGeometry(0.55, 16)), WH);
  spot.position.set(0, 0.03, 0);
  scene.add(spot);
  [-1, 1].forEach((s) => {
    box(0, s * 44.25, 40.3, 16.5);
    box(0, s * 49.75, 18.3, 5.5);
    const pen = new THREE.Mesh(F(new THREE.CircleGeometry(0.55, 16)), WH);
    pen.position.set(0, 0.03, s * 37);
    scene.add(pen);
    const arc = new THREE.Mesh(
      F(new THREE.RingGeometry(9, 9.3, 48, 1, 0, Math.PI)),
      WH
    );
    arc.position.set(0, 0.03, s * 37);
    arc.rotation.y = s > 0 ? Math.PI : 0;
    scene.add(arc);
  });
}