import * as THREE from "three";
import {CITY, OPP} from "./pitch";

export const NAMES = [
  "Ederson","Akanji","Dias","Stones","Aké","Rodri",
  "B. Silva","De Bruyne","Gündoğan","Grealish","Haaland",
];

export const IN: [number, number][] = [
  [0,41],[15,22],[0,26],[-6,9],[-15,22],[6,11],
  [30,-12],[11,-10],[-11,-8],[-30,-12],[0,-32],
];
export const OUT: [number, number][] = [
  [0,42],[17,25],[6,27],[-6,27],[-17,25],[7,12],
  [21,10],[-6,-4],[-7,12],[-21,10],[6,-6],
];
export const OP: [number, number][] = [
  [0,-46],[-22,-34],[-7,-34],[7,-34],[22,-34],
  [-22,-22],[-7,-22],[7,-22],[22,-22],[-6,-10],[6,-10],
];

export function makePlayer(color: number, shortsColor = 0x0d1220) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({color, roughness: 0.6, metalness: 0.05});
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.35, 2.1, 14), bodyMat);
  torso.position.y = 2.55;
  torso.castShadow = true;
  g.add(torso);
  const shortsMat = new THREE.MeshStandardMaterial({color: shortsColor, roughness: 0.7});
  const shorts = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.15, 0.75, 14), shortsMat);
  shorts.position.y = 1.15;
  shorts.castShadow = true;
  g.add(shorts);
  const legMat = new THREE.MeshStandardMaterial({color: 0xf1d8b5, roughness: 0.7});
  const legs = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.1, 0.55), legMat);
  legs.position.y = 0.55;
  legs.castShadow = true;
  g.add(legs);
  const boots = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.28, 0.95),
    new THREE.MeshStandardMaterial({color: 0x101010, roughness: 0.5})
  );
  boots.position.set(0, 0.12, 0.2);
  boots.castShadow = true;
  g.add(boots);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 14, 10),
    new THREE.MeshStandardMaterial({color: 0xf1d8b5, roughness: 0.65})
  );
  head.position.y = 4.25;
  head.castShadow = true;
  g.add(head);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.64, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({color: 0x2a1a10, roughness: 0.85})
  );
  hair.position.y = 4.32;
  g.add(hair);
  return g;
}

export function makeBall() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const x = canvas.getContext("2d")!;
  x.fillStyle = "#f6f6f6";
  x.fillRect(0, 0, 512, 256);
  const grad = x.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(0,0,0,0.18)");
  grad.addColorStop(0.5, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.18)");
  x.fillStyle = grad;
  x.fillRect(0, 0, 512, 256);
  const rows = 5, cols = 8, pw = 512 / cols, ph = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const cx = col * pw + pw / 2 + (r % 2 ? pw / 2 : 0);
      const cy = r * ph + ph / 2;
      const rad = Math.min(pw, ph) * 0.34;
      x.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (k === 0) x.moveTo(px, py);
        else x.lineTo(px, py);
      }
      x.closePath();
      x.fillStyle = "#141414";
      x.fill();
      x.strokeStyle = "rgba(255,255,255,0.12)";
      x.lineWidth = 1.4;
      x.stroke();
      x.strokeStyle = "rgba(30,30,30,0.35)";
      x.lineWidth = 1;
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
        x.beginPath();
        x.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        x.lineTo(cx + Math.cos(a) * rad * 1.85, cy + Math.sin(a) * rad * 1.85);
        x.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.encoding = THREE.sRGBEncoding;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.55,
    metalness: 0.05,
    emissive: 0xffffff,
    emissiveIntensity: 0.06,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1.05, 48, 32), mat);
  ball.castShadow = true;
  return ball;
}