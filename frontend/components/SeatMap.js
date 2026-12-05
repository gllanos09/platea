'use client';

import { memo, useMemo, useRef } from 'react';
import { money } from '@/lib/format';

const STATUS_LABEL = { AVAILABLE: 'disponible', HELD: 'reservada', SOLD: 'vendida' };
// Más lejos que esto (en metros de la sala) el toque no selecciona nada: evita elegir por accidente.
const MAX_PICK_DISTANCE = 0.9;

// Marca que acompaña al color para que el estado no dependa solo de él.
export function SeatMark({ status, x = 0, y = 0, s = 1 }) {
  if (status === 'SOLD') {
    return (
      <g stroke="#6a6676" strokeWidth={0.06 * s} strokeLinecap="round" pointerEvents="none">
        <line x1={x - 0.11 * s} y1={y - 0.12 * s} x2={x + 0.11 * s} y2={y + 0.08 * s} />
        <line x1={x + 0.11 * s} y1={y - 0.12 * s} x2={x - 0.11 * s} y2={y + 0.08 * s} />
      </g>
    );
  }
  if (status === 'HELD') {
    return <line x1={x - 0.11 * s} y1={y - 0.02 * s} x2={x + 0.11 * s} y2={y - 0.02 * s} stroke="#8a6d1f" strokeWidth={0.06 * s} strokeLinecap="round" pointerEvents="none" />;
  }
  return null;
}

// Vista superior de la sala: x → horizontal, z (distancia al escenario) → vertical.
// Medidas del estadio (deben coincidir con backend/src/lib/venueTemplates.js).
const PITCH = { w: 30, l: 46, stageZ: -15, stageD: 7, stageW: 20 };

function SeatMap({ seats, zonesById, selectedId, onSelect, template, category }) {
  const stadium = template === 'STADIUM';
  const match = stadium && category === 'DEPORTE';
  const svgRef = useRef(null);

  const { box, rows, stage } = useMemo(() => {
    const xs = seats.map((s) => s.x);
    const zs = seats.map((s) => s.z);
    const minX = Math.min(...xs) - 1.2;
    const maxX = Math.max(...xs) + 0.8;
    const maxZ = Math.max(...zs) + 0.8;
    // Deja espacio para dibujar el escenario sobre la primera fila (en el estadio, el escenario está en la cancha).
    const minZ = stadium ? Math.min(Math.min(...zs) - 1.2, PITCH.stageZ - PITCH.stageD - 1) : Math.min(...zs) - 2.8;
    const firstOfRow = new Map();
    for (const s of seats) {
      const cur = firstOfRow.get(s.row);
      if (!cur || s.number < cur.number) firstOfRow.set(s.row, s);
    }
    const stage = stadium
      ? { x: -PITCH.stageW / 2, y: PITCH.stageZ - PITCH.stageD, w: PITCH.stageW, h: PITCH.stageD }
      : { x: minX + 0.9, y: minZ + 0.3, w: maxX - minX - 1.6, h: 1.5 };
    return { box: { minX, minZ, w: maxX - minX, h: maxZ - minZ }, rows: stadium ? [] : [...firstOfRow.values()], stage };
  }, [seats, stadium]);
  const scale = stadium ? 1.8 : 1; // butacas más grandes en el estadio (están más separadas)

  // Las butacas miden pocos píxeles en un celular: el toque elige la butaca más cercana al dedo.
  function pick(e) {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    let best = null;
    let bestD = Infinity;
    for (const s of seats) {
      const d = Math.hypot(s.x - pt.x, s.z - pt.y);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    if (best && bestD <= MAX_PICK_DISTANCE) onSelect(best.id);
  }

  // Teclado: las flechas recorren las butacas en el sentido indicado.
  function onKeyDown(e) {
    const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const dir = dirs[e.key];
    if (!dir) return;
    e.preventDefault();
    const current = seats.find((s) => s.id === selectedId);
    if (!current) {
      onSelect(seats[Math.floor(seats.length / 2)].id);
      return;
    }
    let best = null;
    let bestScore = Infinity;
    for (const s of seats) {
      const dx = s.x - current.x;
      const dz = s.z - current.z;
      const along = dx * dir[0] + dz * dir[1];
      if (along <= 0.05) continue;
      const across = Math.abs(dx * dir[1] - dz * dir[0]);
      const score = along + across * 3; // prioriza seguir en la misma fila o columna
      if (score < bestScore) {
        bestScore = score;
        best = s;
      }
    }
    if (best) onSelect(best.id);
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`${box.minX} ${box.minZ} ${box.w} ${box.h}`}
      className="h-auto w-full cursor-pointer select-none rounded-lg"
      tabIndex={0}
      role="application"
      aria-label={`Mapa de butacas. ${match ? 'La cancha está al centro' : 'El escenario está arriba'}. Usa las flechas para recorrer las butacas.`}
      onClick={pick}
      onKeyDown={onKeyDown}
    >
      <defs>
        <linearGradient id="stage" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e0245e" stopOpacity="0.04" />
          <stop offset="1" stopColor="#e0245e" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      {stadium && (
        <g pointerEvents="none">
          <rect x={-PITCH.w / 2} y={-PITCH.l / 2} width={PITCH.w} height={PITCH.l} rx={0.6} fill="#e3f1e1" stroke="#7fb27a" strokeWidth={0.15} />
          {match && (
            <g fill="none" stroke="#7fb27a" strokeWidth={0.15}>
              <line x1={-PITCH.w / 2} y1={0} x2={PITCH.w / 2} y2={0} />
              <circle cx={0} cy={0} r={4} />
              <rect x={-8} y={-PITCH.l / 2} width={16} height={7} />
              <rect x={-8} y={PITCH.l / 2 - 7} width={16} height={7} />
            </g>
          )}
          {match && (
            <text x={0} y={-1} textAnchor="middle" fontSize={1.6} fill="#4d8a48" fontWeight="700" letterSpacing={0.4}>
              CANCHA
            </text>
          )}
        </g>
      )}
      {!match && (
        <>
          <rect x={stage.x} y={stage.y} width={stage.w} height={stage.h} rx={0.4} fill="url(#stage)" stroke="#e0245e" strokeOpacity="0.45" strokeWidth={0.04 * scale} />
          <text x={stage.x + stage.w / 2} y={stage.y + stage.h / 2 + 0.2 * scale} textAnchor="middle" fontSize={0.55 * scale * 1.4} fill="#be1a4d" fontWeight="600" letterSpacing={0.2}>
            ESCENARIO
          </text>
        </>
      )}

      {rows.map((s) => (
        <text key={s.row} x={s.x - 0.55} y={s.z + 0.14} textAnchor="end" fontSize={0.36} fill="#6b6377">
          {s.row}
        </text>
      ))}

      {seats.map((s) => {
        const zone = zonesById[s.zoneId];
        const selected = s.id === selectedId;
        const taken = !s.mine && s.status !== 'AVAILABLE';
        const fill = s.mine ? '#f5a524' : taken ? (s.status === 'SOLD' ? '#e4e1e8' : '#f1e3bd') : zone?.color;
        return (
          <g key={s.id} className="transition-opacity hover:opacity-75">
            <title>
              {`Fila ${s.row} · Butaca ${s.number} · ${zone?.name} ${money(zone?.price)} · ${s.mine ? 'tuya' : STATUS_LABEL[s.status]}`}
            </title>
            {/* Butaca: respaldo + asiento */}
            {stadium ? (
              <rect x={s.x - 0.38} y={s.z - 0.36} width={0.76} height={0.72} rx={0.18} fill={fill} stroke={selected ? '#16121d' : s.mine ? '#92400e' : 'none'} strokeWidth={selected ? 0.16 : 0.08} />
            ) : (
              <>
                <rect x={s.x - 0.21} y={s.z - 0.22} width={0.42} height={0.4} rx={0.1} fill={fill} stroke={selected ? '#16121d' : s.mine ? '#92400e' : 'none'} strokeWidth={selected ? 0.08 : 0.05} />
                <rect x={s.x - 0.15} y={s.z + 0.12} width={0.3} height={0.07} rx={0.03} fill="#16121d" opacity={0.18} />
              </>
            )}
            {taken && <SeatMark status={s.status} x={s.x} y={s.z} s={scale} />}
          </g>
        );
      })}
    </svg>
  );
}

export default memo(SeatMap);
