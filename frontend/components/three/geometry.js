// Geometrías y texturas procedurales de la sala (sin modelos externos).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const box = (w, h, d, x = 0, y = 0, z = 0, rx = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx) g.rotateX(rx);
  g.translate(x, y, z);
  return g;
};

// Butaca: tapizado (asiento + respaldo) y estructura (apoyabrazos + laterales) por separado,
// para pintar el tapizado por instancia y la estructura de un solo color.
export function chairGeometries() {
  const upholstery = mergeGeometries([
    box(0.46, 0.11, 0.44, 0, 0.44, -0.01), // cojín
    box(0.46, 0.54, 0.09, 0, 0.76, 0.21, -0.14), // respaldo inclinado
  ]);
  const frame = mergeGeometries([
    box(0.05, 0.62, 0.5, -0.255, 0.31, 0), // lateral izq.
    box(0.05, 0.62, 0.5, 0.255, 0.31, 0), // lateral der.
    box(0.07, 0.04, 0.46, -0.255, 0.64, -0.02), // apoyabrazos
    box(0.07, 0.04, 0.46, 0.255, 0.64, -0.02),
    box(0.46, 0.5, 0.03, 0, 0.7, 0.265, -0.14), // dorso del respaldo
  ]);
  return { upholstery, frame };
}

// Público sentado: torso y cabeza (separados para variar ropa y tono de piel).
export function personGeometries() {
  const torso = new THREE.CapsuleGeometry(0.17, 0.3, 4, 10);
  torso.translate(0, 0.72, 0.04);
  const head = new THREE.SphereGeometry(0.105, 14, 10);
  head.translate(0, 1.13, 0.03);
  return { torso, head };
}

// Sector anular extruido hacia arriba (grada curva o balcón).
// Centro del arco en (0, cz); ángulos medidos desde +z hacia +x.
export function arcTier({ rIn, rOut, half, cz, height, segments = 48 }) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = -half + (2 * half * i) / segments;
    pts.push(new THREE.Vector2(rOut * Math.sin(t), -(cz + rOut * Math.cos(t))));
  }
  for (let i = segments; i >= 0; i--) {
    const t = -half + (2 * half * i) / segments;
    pts.push(new THREE.Vector2(rIn * Math.sin(t), -(cz + rIn * Math.cos(t))));
  }
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: height, bevelEnabled: false, steps: 1 });
  g.rotateX(-Math.PI / 2); // (x, s, d) → (x, d, -s): la extrusión pasa a ser altura
  return g;
}

// Tela con pliegues verticales (telones).
export function pleatedCurtain(width, height, folds = 14, depth = 0.18) {
  const g = new THREE.PlaneGeometry(width, height, folds * 8, 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setZ(i, Math.sin((x / width) * folds * Math.PI * 2) * depth);
  }
  g.computeVertexNormals();
  return g;
}

function canvasTexture(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Tablones de madera del escenario.
export function woodTexture(repeat) {
  return canvasTexture(
    512,
    512,
    (ctx, w, h) => {
      const planks = 8;
      for (let i = 0; i < planks; i++) {
        const shade = 40 + ((i * 37) % 18);
        ctx.fillStyle = `hsl(24, 42%, ${shade - 14}%)`;
        ctx.fillRect(0, (i * h) / planks, w, h / planks);
        for (let k = 0; k < 40; k++) {
          ctx.strokeStyle = `hsla(24, 40%, ${shade - 24}%, 0.25)`;
          ctx.beginPath();
          const y = (i * h) / planks + Math.random() * (h / planks);
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(0, ((i + 1) * h) / planks - 2, w, 2);
        ctx.fillRect(((i * 173) % w), (i * h) / planks, 2, h / planks);
      }
    },
    repeat
  );
}

// Alfombra con un patrón sutil.
export function carpetTexture(repeat) {
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#3a0c18';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = `rgba(${90 + Math.random() * 40}, 20, 40, 0.25)`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      ctx.strokeStyle = 'rgba(214, 160, 70, 0.12)';
      ctx.lineWidth = 3;
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    },
    repeat
  );
}

// Pseudoaleatorio estable a partir del id de la butaca (misma ropa en cada render).
export function hashOf(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

// Césped con franjas y líneas de cancha (para el estadio). w × l en metros.
export function pitchTexture(w, l, { lines = true } = {}) {
  const ppm = 24; // píxeles por metro
  return canvasTexture(
    Math.round(w * ppm),
    Math.round(l * ppm),
    (ctx, W, H) => {
      const stripes = 12;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 ? '#2f7d32' : '#38913b';
        ctx.fillRect(0, (i * H) / stripes, W, H / stripes + 1);
      }
      if (!lines) return;
      const m = (v) => v * ppm;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      const pad = m(1);
      ctx.strokeRect(pad, pad, W - 2 * pad, H - 2 * pad);
      ctx.beginPath();
      ctx.moveTo(pad, H / 2);
      ctx.lineTo(W - pad, H / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, m(4), 0, Math.PI * 2);
      ctx.stroke();
      for (const top of [true, false]) {
        const y0 = top ? pad : H - pad;
        const s = top ? 1 : -1;
        ctx.strokeRect(W / 2 - m(8), top ? y0 : y0 - m(7), m(16), m(7)); // área grande
        ctx.strokeRect(W / 2 - m(4), top ? y0 : y0 - m(2.5), m(8), m(2.5)); // área chica
        ctx.beginPath();
        ctx.arc(W / 2, y0 + s * m(5), m(3.5), top ? 0.25 * Math.PI : 1.25 * Math.PI, top ? 0.75 * Math.PI : 1.75 * Math.PI);
        ctx.stroke();
      }
    },
    [1, 1]
  );
}
