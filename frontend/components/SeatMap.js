'use client';

import { memo, useMemo } from 'react';
import { money } from '@/lib/format';

const STATUS_LABEL = { AVAILABLE: 'disponible', HELD: 'reservada', SOLD: 'vendida' };

// Vista superior de la sala: x → horizontal, z (distancia al escenario) → vertical.
function SeatMap({ seats, zonesById, selectedId, onSelect }) {
  const { box, rows, stage } = useMemo(() => {
    const xs = seats.map((s) => s.x);
    const zs = seats.map((s) => s.z);
    const minX = Math.min(...xs) - 1.2;
    const maxX = Math.max(...xs) + 0.8;
    const maxZ = Math.max(...zs) + 0.8;
    const minZ = Math.min(...zs) - 2.8; // deja espacio para dibujar el escenario sobre la primera fila
    const firstOfRow = new Map();
    for (const s of seats) {
      const cur = firstOfRow.get(s.row);
      if (!cur || s.number < cur.number) firstOfRow.set(s.row, s);
    }
    const stage = { x: minX + 0.9, y: minZ + 0.3, w: maxX - minX - 1.6, h: 1.5 };
    return { box: { minX, minZ, w: maxX - minX, h: maxZ - minZ }, rows: [...firstOfRow.values()], stage };
  }, [seats]);

  return (
    <svg
      viewBox={`${box.minX} ${box.minZ} ${box.w} ${box.h}`}
      className="h-auto w-full select-none"
      role="group"
      aria-label="Mapa de butacas. El escenario está arriba."
    >
      <defs>
        <linearGradient id="stage" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e0245e" stopOpacity="0.04" />
          <stop offset="1" stopColor="#e0245e" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <rect x={stage.x} y={stage.y} width={stage.w} height={stage.h} rx={0.4} fill="url(#stage)" stroke="#e0245e" strokeOpacity="0.45" strokeWidth={0.04} />
      <text x={stage.x + stage.w / 2} y={stage.y + stage.h / 2 + 0.2} textAnchor="middle" fontSize={0.55} fill="#be1a4d" fontWeight="600" letterSpacing={0.2}>
        ESCENARIO
      </text>

      {rows.map((s) => (
        <text key={s.row} x={s.x - 0.55} y={s.z + 0.14} textAnchor="end" fontSize={0.36} fill="#6b6377">
          {s.row}
        </text>
      ))}

      {seats.map((s) => {
        const zone = zonesById[s.zoneId];
        const selected = s.id === selectedId;
        const taken = !s.mine && s.status !== 'AVAILABLE';
        const fill = s.mine ? '#f5a524' : taken ? (s.status === 'SOLD' ? '#cfc8d6' : '#e5cf9a') : zone?.color;
        return (
          <g key={s.id} className="cursor-pointer transition-opacity hover:opacity-75" onClick={() => onSelect(s.id)} role="button" aria-label={`Fila ${s.row} butaca ${s.number}`}>
            <title>
              {`Fila ${s.row} · Butaca ${s.number} · ${zone?.name} ${money(zone?.price)} · ${s.mine ? 'tuya' : STATUS_LABEL[s.status]}`}
            </title>
            {/* Butaca: respaldo + asiento */}
            <rect x={s.x - 0.21} y={s.z - 0.22} width={0.42} height={0.4} rx={0.1} fill={fill} opacity={taken ? 0.9 : 1} stroke={selected ? '#16121d' : s.mine ? '#92400e' : 'none'} strokeWidth={selected ? 0.08 : 0.05} />
            <rect x={s.x - 0.15} y={s.z + 0.12} width={0.3} height={0.07} rx={0.03} fill="#16121d" opacity={0.18} />
          </g>
        );
      })}
    </svg>
  );
}

export default memo(SeatMap);
