// Plantillas de sala. Unidades en metros.
// El escenario está centrado en x = 0, con su borde frontal en z = 0.
// El público está en z > 0. "y" es la altura del piso de cada butaca.

const ROWS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const SEAT_WIDTH = 0.55;

function round(n) {
  return Math.round(n * 100) / 100;
}

// Fila curva (teatro): butacas sobre un arco cuyo centro está detrás del escenario.
function curvedRow({ radius, seats, y, centerZ }) {
  const step = SEAT_WIDTH / radius; // ángulo entre butacas
  const start = -((seats - 1) * step) / 2;
  return Array.from({ length: seats }, (_, i) => {
    const theta = start + i * step;
    return { x: round(radius * Math.sin(theta)), y: round(y), z: round(centerZ + radius * Math.cos(theta)) };
  });
}

// Fila recta con pasillo central (auditorio).
function straightRow({ seats, y, z, aisle = 1.2 }) {
  const half = seats / 2;
  return Array.from({ length: seats }, (_, i) => {
    const offset = i < half ? -(half - i - 0.5) * SEAT_WIDTH - aisle / 2 : (i - half + 0.5) * SEAT_WIDTH + aisle / 2;
    return { x: round(offset), y: round(y), z: round(z) };
  });
}

export const TEMPLATES = {
  THEATER: {
    label: 'Teatro (platea curva + mezzanine)',
    zones: [
      { key: 'VIP', name: 'Platea VIP', color: '#e11d48' },
      { key: 'PLATEA', name: 'Platea', color: '#7c3aed' },
      { key: 'MEZZANINE', name: 'Mezzanine', color: '#0891b2' },
    ],
    build() {
      const seats = [];
      // Platea: 10 filas (A–J). A–C VIP.
      for (let i = 0; i < 10; i++) {
        const row = ROWS[i];
        const positions = curvedRow({ radius: 7 + i * 0.95, seats: 12 + i * 2, y: i * 0.18, centerZ: -5 });
        positions.forEach((p, idx) =>
          seats.push({ row, number: idx + 1, zoneKey: i < 3 ? 'VIP' : 'PLATEA', ...p })
        );
      }
      // Mezzanine: 4 filas elevadas (K–N), más atrás.
      for (let j = 0; j < 4; j++) {
        const row = ROWS[10 + j];
        const positions = curvedRow({ radius: 18 + j * 1.0, seats: 30 + j * 2, y: 4.5 + j * 0.45, centerZ: -5 });
        positions.forEach((p, idx) => seats.push({ row, number: idx + 1, zoneKey: 'MEZZANINE', ...p }));
      }
      return seats;
    },
  },
  AUDITORIUM: {
    label: 'Auditorio (filas rectas escalonadas)',
    zones: [
      { key: 'FRONT', name: 'Delantera', color: '#e11d48' },
      { key: 'MIDDLE', name: 'Central', color: '#7c3aed' },
      { key: 'BACK', name: 'Posterior', color: '#0891b2' },
    ],
    build() {
      const seats = [];
      for (let i = 0; i < 12; i++) {
        const row = ROWS[i];
        const zoneKey = i < 4 ? 'FRONT' : i < 8 ? 'MIDDLE' : 'BACK';
        const positions = straightRow({ seats: 16, y: i * 0.38, z: 3 + i * 0.95 });
        positions.forEach((p, idx) => seats.push({ row, number: idx + 1, zoneKey, ...p }));
      }
      return seats;
    },
  },
};

// Estadio a escala reducida: cancha centrada en el origen (x = ancho, z = largo).
// En conciertos el escenario se arma sobre el lado norte de la cancha (z < 0) y se agregan butacas en el campo.
export const STADIUM = { pitchW: 30, pitchL: 46, standGap: 4.5, rows: 6, rowDepth: 0.9, rowRise: 0.55, stageFrontZ: -15 };

function stadiumStand({ prefix, zoneKey, side, count, fixed }) {
  const seats = [];
  for (let r = 0; r < STADIUM.rows; r++) {
    const row = `${prefix}-${ROWS[r]}`;
    const offset = Math.abs(fixed) + r * STADIUM.rowDepth; // cada fila se aleja de la cancha y sube
    for (let i = 0; i < count; i++) {
      const along = round(-(count - 1) / 2 + i); // butacas cada 1 m (bloques de tribuna)
      const y = round(0.6 + r * STADIUM.rowRise);
      const pos = side === 'x' ? { x: round(Math.sign(fixed) * offset), z: along } : { x: along, z: round(Math.sign(fixed) * offset) };
      seats.push({ row, number: i + 1, zoneKey, y, ...pos });
    }
  }
  return seats;
}

const STADIUM_ZONES = {
  CAMPO: { key: 'CAMPO', name: 'Campo', color: '#e11d48' },
  OCCIDENTE: { key: 'OCCIDENTE', name: 'Occidente', color: '#7c3aed' },
  ORIENTE: { key: 'ORIENTE', name: 'Oriente', color: '#0891b2' },
  NORTE: { key: 'NORTE', name: 'Norte', color: '#16a34a' },
  SUR: { key: 'SUR', name: 'Sur', color: '#ea580c' },
};

TEMPLATES.STADIUM = {
  label: 'Estadio (cancha + 4 tribunas)',
  zones: Object.values(STADIUM_ZONES),
  zonesFor(category) {
    const z = STADIUM_ZONES;
    return category === 'DEPORTE' ? [z.OCCIDENTE, z.ORIENTE, z.NORTE, z.SUR] : [z.CAMPO, z.OCCIDENTE, z.ORIENTE, z.SUR];
  },
  build({ category } = {}) {
    const { pitchW, pitchL, standGap } = STADIUM;
    const sideX = pitchW / 2 + standGap;
    const endZ = pitchL / 2 + standGap;
    const seats = [
      ...stadiumStand({ prefix: 'OCC', zoneKey: 'OCCIDENTE', side: 'x', count: 45, fixed: -sideX }),
      ...stadiumStand({ prefix: 'ORI', zoneKey: 'ORIENTE', side: 'x', count: 45, fixed: sideX }),
      ...stadiumStand({ prefix: 'SUR', zoneKey: 'SUR', side: 'z', count: 29, fixed: endZ }),
    ];
    if (category === 'DEPORTE') {
      seats.push(...stadiumStand({ prefix: 'NOR', zoneKey: 'NORTE', side: 'z', count: 29, fixed: -endZ }));
    } else {
      // Campo: sillas sobre la cancha frente al escenario.
      for (let r = 0; r < 10; r++) {
        for (let i = 0; i < 28; i++) {
          seats.push({ row: `CAM-${ROWS[r]}`, number: i + 1, zoneKey: 'CAMPO', x: round(-10.8 + i * 0.8), y: 0, z: round(STADIUM.stageFrontZ + 3 + r * 1.1) });
        }
      }
    }
    return seats;
  },
};

export function zonesFor(template, category) {
  return template.zonesFor ? template.zonesFor(category) : template.zones;
}

export function getTemplate(key) {
  const t = TEMPLATES[key];
  if (!t) throw new Error(`Plantilla desconocida: ${key}`);
  return t;
}
