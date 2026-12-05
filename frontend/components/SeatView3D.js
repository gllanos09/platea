'use client';

import { PerformanceMonitor, SpotLight } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { arcTier, carpetTexture, chairGeometries, hashOf, personGeometries, pitchTexture, pleatedCurtain, woodTexture } from '@/components/three/geometry';
import Performers from '@/components/three/Performers';
import StageScreen from '@/components/three/StageScreen';

const EYE_HEIGHT = 1.2; // altura de los ojos de una persona sentada (m)
const STAGE_H = 1.1; // altura del escenario

// Dimensiones de cada tipo de sala.
const HALLS = {
  THEATER: { stageW: 17, stageD: 7.4, wallX: 12.5, backZ: 17.5, ceiling: 13, archX: 9.6, archTop: 9.6, focus: new THREE.Vector3(0, 2.4, -3), overview: [0, 10.5, 16.5] },
  AUDITORIUM: { stageW: 13, stageD: 6.2, wallX: 8.5, backZ: 15, ceiling: 9.5, archX: 7.6, archTop: 7.6, focus: new THREE.Vector3(0, 2.6, -3), overview: [0, 7.6, 14.2] },
  // Estadio: cancha centrada en el origen. En conciertos el escenario va al norte (z < 0).
  STADIUM: { stageW: 20, stageD: 7, stageZ: -15, pitchW: 30, pitchL: 46, focus: new THREE.Vector3(0, 0, 0), concertFocus: new THREE.Vector3(0, 4, -19), overview: [0, 30, 44] },
};

const VELVET = new THREE.Color('#8e1530');
const COLORS = {
  held: new THREE.Color('#9b7a3a'),
  mine: new THREE.Color('#ffb21e'),
  selected: new THREE.Color('#ffffff'),
};
const CLOTHES = ['#1d1f2b', '#2b2027', '#3a3f4f', '#4a2f2a', '#20302b', '#5a5a62', '#6b2737', '#2c3e64'].map((c) => new THREE.Color(c));
const SKIN = ['#c99a7a', '#a9775a', '#e2b99a', '#8a5a3e', '#b98a6a'].map((c) => new THREE.Color(c));

const dummy = new THREE.Object3D();
// Orientación de cada butaca: en el teatro miran al centro del arco; en el estadio, cada tribuna mira a la cancha.
const yawOf = (s, template) => {
  if (template === 'THEATER') return Math.atan2(s.x, s.z + 5);
  if (template === 'STADIUM') {
    if (Math.abs(s.x) > HALLS.STADIUM.pitchW / 2) return Math.sign(s.x) * (Math.PI / 2);
    if (s.z < -HALLS.STADIUM.pitchL / 2) return Math.PI;
  }
  return 0;
};

/* ---------- Butacas y público ---------- */
function Seats({ seats, zonesById, selected, template }) {
  const selectedId = selected?.id;
  const up = useRef();
  const frame = useRef();
  const torso = useRef();
  const head = useRef();
  const geo = useMemo(() => ({ ...chairGeometries(), ...personGeometries() }), []);

  useLayoutEffect(() => {
    seats.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, yawOf(s, template), 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      up.current.setMatrixAt(i, dummy.matrix);
      frame.current.setMatrixAt(i, dummy.matrix);
    });
    up.current.instanceMatrix.needsUpdate = true;
    frame.current.instanceMatrix.needsUpdate = true;
  }, [seats, template]);

  useLayoutEffect(() => {
    const tmp = new THREE.Color();
    seats.forEach((s, i) => {
      // Tapizado de terciopelo con un toque del color de la zona (la zona exacta se ve en el mapa 2D).
      let c;
      if (s.id === selectedId) c = COLORS.selected;
      else if (s.mine) c = COLORS.mine;
      else if (s.status === 'HELD') c = COLORS.held;
      else c = tmp.copy(VELVET).lerp(new THREE.Color(zonesById[s.zoneId]?.color ?? '#8e1530'), 0.28);
      up.current.setColorAt(i, c);

      // Público sentado en las butacas vendidas: muestra cuánto tapan las cabezas de adelante.
      // En el estadio se mira de costado a lo largo de la fila: ocultamos al público pegado a tu asiento.
      const neighbor = template === 'STADIUM' && selected && Math.hypot(s.x - selected.x, s.z - selected.z) < 3.2 && Math.abs(s.y - selected.y) < 0.3;
      const occupied = s.status === 'SOLD' && s.id !== selectedId && !neighbor;
      const r = hashOf(s.id);
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, yawOf(s, template) + (r - 0.5) * 0.3, 0);
      dummy.scale.setScalar(occupied ? 0.92 + r * 0.16 : 0);
      dummy.updateMatrix();
      torso.current.setMatrixAt(i, dummy.matrix);
      head.current.setMatrixAt(i, dummy.matrix);
      torso.current.setColorAt(i, CLOTHES[Math.floor(r * CLOTHES.length)]);
      head.current.setColorAt(i, SKIN[Math.floor(r * 97) % SKIN.length]);
    });
    up.current.instanceColor.needsUpdate = true;
    torso.current.instanceMatrix.needsUpdate = true;
    head.current.instanceMatrix.needsUpdate = true;
    torso.current.instanceColor.needsUpdate = true;
    head.current.instanceColor.needsUpdate = true;
  }, [seats, selectedId, selected, zonesById, template]);

  const n = seats.length;
  return (
    <group>
      <instancedMesh ref={up} args={[geo.upholstery, null, n]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={frame} args={[geo.frame, null, n]} frustumCulled={false}>
        <meshStandardMaterial color="#2a1c16" roughness={0.5} metalness={0.15} />
      </instancedMesh>
      <instancedMesh ref={torso} args={[geo.torso, null, n]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={head} args={[geo.head, null, n]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

/* ---------- Gradas ---------- */
function Tiers({ seats, template, carpet }) {
  const tiers = useMemo(() => {
    const rows = new Map();
    for (const s of seats) {
      const r = rows.get(s.row) ?? { y: s.y, z: s.z, dist: Math.hypot(s.x, s.z + 5) };
      rows.set(s.row, r);
    }
    const list = [...rows.values()];
    if (template === 'THEATER') {
      return list.map((r) => {
        const balcony = r.y > 3;
        const base = balcony ? 3.9 : 0;
        return { geometry: arcTier({ rIn: r.dist - 0.5, rOut: r.dist + 0.5, half: balcony ? 0.62 : 0.66, cz: -5, height: Math.max(r.y - base, 0.02) }), base };
      });
    }
    if (template === 'STADIUM') {
      // Un escalón de concreto por fila, del largo de la fila.
      const bounds = new Map();
      for (const s of seats) {
        if (s.y < 0.1) continue; // sillas sobre el césped
        const b = bounds.get(s.row) ?? { minX: s.x, maxX: s.x, minZ: s.z, maxZ: s.z, y: s.y };
        b.minX = Math.min(b.minX, s.x);
        b.maxX = Math.max(b.maxX, s.x);
        b.minZ = Math.min(b.minZ, s.z);
        b.maxZ = Math.max(b.maxZ, s.z);
        bounds.set(s.row, b);
      }
      return [...bounds.values()].map((b) => ({
        concrete: true,
        box: [b.maxX - b.minX + 1, b.y, b.maxZ - b.minZ + 1],
        pos: [(b.minX + b.maxX) / 2, b.y / 2, (b.minZ + b.maxZ) / 2],
      }));
    }
    return list.map((r) => ({ box: [11.6, Math.max(r.y, 0.02), 0.96], pos: [0, Math.max(r.y, 0.02) / 2, r.z] }));
  }, [seats, template]);

  return (
    <group>
      {tiers.map((t, i) =>
        t.geometry ? (
          <mesh key={i} geometry={t.geometry} position={[0, t.base, 0]} receiveShadow>
            <meshStandardMaterial map={carpet} color="#b06070" roughness={0.95} />
          </mesh>
        ) : (
          <mesh key={i} position={t.pos} receiveShadow>
            <boxGeometry args={t.box} />
            {t.concrete ? <meshStandardMaterial color="#8d8a92" roughness={0.95} /> : <meshStandardMaterial map={carpet} color="#b06070" roughness={0.95} />}
          </mesh>
        )
      )}
    </group>
  );
}

/* ---------- Balcón (solo teatro) ---------- */
function Balcony() {
  const parapet = useMemo(() => arcTier({ rIn: 17.25, rOut: 17.45, half: 0.62, cz: -5, height: 1.05 }), []);
  const rail = useMemo(() => arcTier({ rIn: 17.2, rOut: 17.5, half: 0.62, cz: -5, height: 0.07 }), []);
  const slab = useMemo(() => arcTier({ rIn: 17.2, rOut: 22, half: 0.62, cz: -5, height: 0.4 }), []);
  return (
    <group>
      <mesh geometry={slab} position={[0, 3.5, 0]}>
        <meshStandardMaterial color="#3a1420" roughness={0.9} />
      </mesh>
      <mesh geometry={parapet} position={[0, 3.9, 0]}>
        <meshStandardMaterial color="#5a1a28" roughness={0.7} />
      </mesh>
      <mesh geometry={rail} position={[0, 4.95, 0]}>
        <meshStandardMaterial color="#c9a052" metalness={0.85} roughness={0.3} />
      </mesh>
      {[-0.45, 0.45].map((a) => (
        <mesh key={a} position={[Math.sin(a) * 17.6, 1.75, -5 + Math.cos(a) * 17.6]}>
          <cylinderGeometry args={[0.22, 0.26, 3.5, 16]} />
          <meshStandardMaterial color="#c9a052" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Escenario, telones y sala ---------- */
function Hall({ template, carpet, wood }) {
  const H = HALLS[template];
  const theater = template === 'THEATER';
  const curtainLeg = useMemo(() => pleatedCurtain(2.4, H.archTop, 6, 0.12), [H.archTop]);
  const valance = useMemo(() => pleatedCurtain(H.archX * 2, 1.6, 26, 0.1), [H.archX]);
  const backCurtain = useMemo(() => pleatedCurtain(H.stageW + 1, H.archTop + 1, 30, 0.16), [H.stageW, H.archTop]);
  const velvet = (
    <meshPhysicalMaterial color={theater ? '#7d0f22' : '#2a2433'} roughness={0.75} sheen={1} sheenColor={theater ? '#ff5a78' : '#8a7fa0'} sheenRoughness={0.5} side={THREE.DoubleSide} />
  );
  const wallMat = <meshStandardMaterial color={theater ? '#3d1220' : '#2b2533'} roughness={0.9} />;
  const gold = <meshStandardMaterial color="#c9a052" metalness={0.8} roughness={0.32} />;
  const depth = H.backZ + 1;

  return (
    <group>
      {/* Piso de la sala (alfombra) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, H.backZ / 2]} receiveShadow>
        <planeGeometry args={[H.wallX * 2, H.backZ + 0.5]} />
        <meshStandardMaterial map={carpet} roughness={1} />
      </mesh>

      {/* Escenario de madera */}
      <mesh position={[0, STAGE_H / 2, -H.stageD / 2]} receiveShadow>
        <boxGeometry args={[H.stageW, STAGE_H, H.stageD]} />
        <meshStandardMaterial color="#2a1810" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, STAGE_H + 0.002, -H.stageD / 2]} receiveShadow>
        <planeGeometry args={[H.stageW, H.stageD]} />
        <meshStandardMaterial map={wood} roughness={0.45} metalness={0.05} />
      </mesh>
      {/* Candilejas */}
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[-H.stageW / 2 + 1 + (i * (H.stageW - 2)) / 10, STAGE_H + 0.05, -0.15]}>
          <boxGeometry args={[0.3, 0.08, 0.12]} />
          <meshStandardMaterial color="#fff2c4" emissive="#ffd27a" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      ))}

      {/* Telón de fondo, bambalinas laterales y bambalinón */}
      <mesh geometry={backCurtain} position={[0, STAGE_H + H.archTop / 2, -H.stageD + 0.15]}>
        {velvet}
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} geometry={curtainLeg} position={[side * (H.archX - 1.3), STAGE_H + H.archTop / 2 - 0.5, -0.35]}>
          {velvet}
        </mesh>
      ))}
      <mesh geometry={valance} position={[0, STAGE_H + H.archTop - 1.1, -0.3]}>
        {velvet}
      </mesh>

      {/* Marco del proscenio con filete dorado */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (H.archX + 0.6), H.ceiling / 2, 0]}>
            <boxGeometry args={[1.2, H.ceiling, 1]} />
            {wallMat}
          </mesh>
          <mesh position={[side * (H.archX + 0.02), (H.archTop + STAGE_H) / 2, 0.52]}>
            <boxGeometry args={[0.12, H.archTop + STAGE_H, 0.06]} />
            {gold}
          </mesh>
        </group>
      ))}
      <mesh position={[0, (H.ceiling + H.archTop + STAGE_H) / 2, 0]}>
        <boxGeometry args={[H.archX * 2 + 2.4, H.ceiling - H.archTop - STAGE_H, 1]} />
        {wallMat}
      </mesh>
      <mesh position={[0, H.archTop + STAGE_H, 0.52]}>
        <boxGeometry args={[H.archX * 2 + 0.1, 0.12, 0.06]} />
        {gold}
      </mesh>

      {/* Paredes laterales con pilastras, apliques y palcos */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * H.wallX, H.ceiling / 2, depth / 2]} rotation={[0, (-side * Math.PI) / 2, 0]}>
            <planeGeometry args={[depth, H.ceiling]} />
            {wallMat}
          </mesh>
          {Array.from({ length: Math.floor(depth / 3.2) }, (_, k) => {
            const z = 1.6 + k * 3.2;
            return (
              <group key={k}>
                <mesh position={[side * (H.wallX - 0.15), H.ceiling / 2, z]}>
                  <boxGeometry args={[0.3, H.ceiling, 0.5]} />
                  <meshStandardMaterial color={theater ? '#4e1828' : '#363040'} roughness={0.8} />
                </mesh>
                <mesh position={[side * (H.wallX - 0.35), 2.6, z]}>
                  <sphereGeometry args={[0.13, 12, 10]} />
                  <meshStandardMaterial color="#ffe2a8" emissive="#ffc46b" emissiveIntensity={2.5} toneMapped={false} />
                </mesh>
              </group>
            );
          })}
          {theater &&
            [3.4, 6.4].map((y) =>
              [3.5, 7.5, 11.5].map((z) => (
                <group key={`${y}-${z}`} position={[side * (H.wallX - 0.7), y, z]}>
                  <mesh>
                    <boxGeometry args={[1.4, 0.9, 2.6]} />
                    <meshStandardMaterial color="#4a1424" roughness={0.8} />
                  </mesh>
                  <mesh position={[-side * 0.72, 0.47, 0]}>
                    <boxGeometry args={[0.06, 0.06, 2.6]} />
                    {gold}
                  </mesh>
                </group>
              ))
            )}
        </group>
      ))}

      {/* Pared del fondo con puertas y señales de salida */}
      <mesh position={[0, H.ceiling / 2, H.backZ]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[H.wallX * 2, H.ceiling]} />
        {wallMat}
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (H.wallX - 1.6), 0, H.backZ - 0.05]}>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.4, 2.3, 0.08]} />
            <meshStandardMaterial color="#1a0f12" />
          </mesh>
          <mesh position={[0, 2.6, -0.02]}>
            <boxGeometry args={[0.6, 0.22, 0.04]} />
            <meshStandardMaterial color="#21d07a" emissive="#21d07a" emissiveIntensity={2} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Techo con araña central */}
      <mesh position={[0, H.ceiling, depth / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[H.wallX * 2, depth]} />
        <meshStandardMaterial color={theater ? '#24101a' : '#1d1a24'} roughness={1} />
      </mesh>
      <group position={[0, H.ceiling - 1.4, H.backZ * 0.5]}>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.1, Math.sin(i * 1.7) * 0.15, Math.sin(a) * 1.1]}>
              <sphereGeometry args={[0.09, 10, 8]} />
              <meshStandardMaterial color="#fff1cf" emissive="#ffd58a" emissiveIntensity={3} toneMapped={false} />
            </mesh>
          );
        })}
        <mesh>
          <torusGeometry args={[1.1, 0.04, 8, 40]} />
          {gold}
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Estadio: cancha, tribunas, torres de luz y escenario ---------- */
function Stadium({ concert, wood }) {
  const S = HALLS.STADIUM;
  const grass = useMemo(() => pitchTexture(S.pitchW, S.pitchL, { lines: !concert }), [S.pitchW, S.pitchL, concert]);
  const outerW = S.pitchW + 26;
  const outerL = S.pitchL + 26;
  return (
    <group>
      {/* Pista atlética y explanada */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[outerW + 30, outerL + 30]} />
        <meshStandardMaterial color="#3b2a2a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[S.pitchW + 6, S.pitchL + 6]} />
        <meshStandardMaterial color="#a4463a" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[S.pitchW, S.pitchL]} />
        <meshStandardMaterial map={grass} roughness={0.9} />
      </mesh>

      {/* Arcos (solo en partidos) */}
      {!concert &&
        [-1, 1].map((side) => (
          <group key={side} position={[0, 0, side * (S.pitchL / 2 - 1)]}>
            {[-1.8, 1.8].map((x) => (
              <mesh key={x} position={[x, 0.9, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 1.8, 10]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            ))}
            <mesh position={[0, 1.8, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 3.7, 10]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0.9, side * 0.6]}>
              <boxGeometry args={[3.6, 1.8, 0.02]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.25} />
            </mesh>
          </group>
        ))}

      {/* Muro perimetral detrás de las tribunas */}
      {[
        [0, -outerL / 2, outerW, 0.6],
        [0, outerL / 2, outerW, 0.6],
        [-outerW / 2, 0, 0.6, outerL],
        [outerW / 2, 0, 0.6, outerL],
      ].map(([x, z, w, d], k) => (
        <mesh key={k} position={[x, 3.5, z]}>
          <boxGeometry args={[w, 7, d]} />
          <meshStandardMaterial color="#4a4652" roughness={0.9} />
        </mesh>
      ))}
      {/* Torres de iluminación en las esquinas */}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz]) => (
        <group key={`${sx}${sz}`} position={[sx * (outerW / 2 - 1), 0, sz * (outerL / 2 - 1)]}>
          <mesh position={[0, 9, 0]}>
            <cylinderGeometry args={[0.25, 0.4, 18, 10]} />
            <meshStandardMaterial color="#6b6874" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[0, 18.5, 0]} rotation={[0, Math.atan2(sx, sz), 0]}>
            <boxGeometry args={[3.2, 2, 0.4]} />
            <meshStandardMaterial color="#fffbe8" emissive="#fff4cc" emissiveIntensity={3} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Escenario de concierto sobre el lado norte */}
      {concert && (
        <group position={[0, 0, S.stageZ]}>
          <mesh position={[0, STAGE_H / 2, -S.stageD / 2]} receiveShadow castShadow>
            <boxGeometry args={[S.stageW, STAGE_H, S.stageD]} />
            <meshStandardMaterial color="#141018" roughness={0.6} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, STAGE_H + 0.002, -S.stageD / 2]}>
            <planeGeometry args={[S.stageW, S.stageD]} />
            <meshStandardMaterial map={wood} roughness={0.5} />
          </mesh>
          {/* Estructura de luces (truss) */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * (S.stageW / 2 - 0.4), 6, -S.stageD + 0.6]}>
              <boxGeometry args={[0.5, 12, 0.5]} />
              <meshStandardMaterial color="#2b2b33" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 12, -S.stageD + 0.6]}>
            <boxGeometry args={[S.stageW, 0.5, 0.5]} />
            <meshStandardMaterial color="#2b2b33" metalness={0.6} roughness={0.4} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[-S.stageW / 2 + 2 + (i * (S.stageW - 4)) / 8, 11.6, -S.stageD + 1]}>
              <sphereGeometry args={[0.22, 12, 10]} />
              <meshStandardMaterial color={i % 2 ? '#ff3d8b' : '#3db7ff'} emissive={i % 2 ? '#ff3d8b' : '#3db7ff'} emissiveIntensity={3} toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function StadiumLighting({ showMode, concert }) {
  const ambient = useRef();
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 2);
    const target = concert && showMode ? 0.25 : 0.7;
    ambient.current.intensity += (target - ambient.current.intensity) * k;
  });
  return (
    <>
      <ambientLight ref={ambient} intensity={0.7} color="#eef2ff" />
      <hemisphereLight args={['#cfe0ff', '#1d2a1a', 0.6]} />
      <directionalLight position={[18, 30, 20]} intensity={1.6} color="#fff6e0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
      <directionalLight position={[-18, 30, -20]} intensity={0.9} color="#e8efff" />
      {concert && (
        <>
          <pointLight position={[-6, 10, HALLS.STADIUM.stageZ - 2]} intensity={120} distance={30} color="#ff3d8b" />
          <pointLight position={[6, 10, HALLS.STADIUM.stageZ - 2]} intensity={120} distance={30} color="#3db7ff" />
        </>
      )}
    </>
  );
}

/* ---------- Iluminación de la función ---------- */
function Lighting({ template, showMode, category }) {
  const H = HALLS[template];
  const ambient = useRef();
  const hemi = useRef();
  const house = useRef();
  const key = useRef();
  const left = useRef();
  const right = useRef();
  const targets = useRef([]);
  const { scene } = useThree();

  const spots = useMemo(() => {
    const vivid = category === 'CONCIERTO' || category === 'STANDUP' || category === 'DANZA';
    return [
      { ref: key, pos: [0, H.ceiling - 0.6, 6], target: [0, STAGE_H, -2], color: '#fff1d6', intensity: 260, angle: 0.42 },
      { ref: left, pos: [-H.archX + 1.2, H.archTop + 0.5, -1], target: [-1.5, STAGE_H, -3], color: vivid ? '#ff3d8b' : '#ffb27a', intensity: 160, angle: 0.38 },
      { ref: right, pos: [H.archX - 1.2, H.archTop + 0.5, -1], target: [1.5, STAGE_H, -3], color: vivid ? '#3db7ff' : '#9fc0ff', intensity: 160, angle: 0.38 },
    ];
  }, [H, category]);

  useLayoutEffect(() => {
    const objs = spots.map((s, i) => {
      const o = new THREE.Object3D();
      o.position.set(...s.target);
      scene.add(o);
      s.ref.current.target = o;
      targets.current[i] = o;
      return o;
    });
    return () => objs.forEach((o) => scene.remove(o));
  }, [spots, scene]);

  useFrame(({ clock }, dt) => {
    const k = 1 - Math.exp(-dt * 2);
    // Al mirar desde la butaca se "apagan las luces de sala", como cuando empieza la función.
    ambient.current.intensity += ((showMode ? 0.1 : 0.5) - ambient.current.intensity) * k;
    hemi.current.intensity += ((showMode ? 0.1 : 0.4) - hemi.current.intensity) * k;
    house.current.intensity += ((showMode ? 8 : 60) - house.current.intensity) * k;
    // Reflectores de color que barren el escenario.
    const t = clock.elapsedTime;
    if (targets.current[1]) targets.current[1].position.x = -1.5 + Math.sin(t * 0.6) * 2.5;
    if (targets.current[2]) targets.current[2].position.x = 1.5 + Math.sin(t * 0.6 + Math.PI) * 2.5;
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.5} color="#ffe9d6" />
      <hemisphereLight ref={hemi} args={['#ffd9b0', '#2a0f1a', 0.4]} />
      {spots.map((s, i) => (
        <SpotLight
          key={i}
          ref={s.ref}
          position={s.pos}
          color={s.color}
          intensity={s.intensity}
          angle={s.angle}
          penumbra={0.5}
          distance={30}
          attenuation={12}
          anglePower={4}
          opacity={0.55}
          castShadow={i === 0}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
      ))}
      <pointLight ref={house} position={[0, H.ceiling - 2, H.backZ * 0.5]} intensity={60} distance={40} color="#ffcf8f" />
    </>
  );
}

/* ---------- Cámara ---------- */
function CameraRig({ target, focus, yawRef }) {
  const { camera } = useThree();
  const look = useRef(focus.clone());
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 3.2); // suavizado independiente de los FPS
    camera.position.lerp(target, k);
    tmp.copy(focus).sub(target).applyAxisAngle(new THREE.Vector3(0, 1, 0), yawRef.current).add(target);
    look.current.lerp(tmp, k);
    camera.lookAt(look.current);
  });
  return null;
}

export default function SeatView3D({ seats, zones, selected, mode, template, category, videoUrl, imageUrl }) {
  const tpl = HALLS[template] ? template : 'THEATER';
  const H = HALLS[tpl];
  const zonesById = useMemo(() => Object.fromEntries(zones.map((z) => [z.id, z])), [zones]);
  const yaw = useRef(0);
  const drag = useRef(null);
  const [hq, setHq] = useState(true); // calidad alta; baja sola si el equipo va lento
  const textures = useMemo(() => ({ carpet: carpetTexture([10, 10]), wood: woodTexture([3, 2]) }), []);

  const stadium = tpl === 'STADIUM';
  const concert = stadium && category !== 'DEPORTE';
  const fromSeat = mode === 'seat' && selected;
  const target = fromSeat ? new THREE.Vector3(selected.x, selected.y + EYE_HEIGHT + (stadium ? 0.35 : 0), selected.z) : new THREE.Vector3(...H.overview);
  const focus = fromSeat ? (concert ? H.concertFocus : H.focus) : new THREE.Vector3(0, 1.4, stadium ? 0 : 1);

  // Al cambiar de butaca, se vuelve a mirar de frente.
  const key = fromSeat ? selected.id : 'overview';
  const lastKey = useRef(key);
  if (lastKey.current !== key) {
    lastKey.current = key;
    yaw.current = 0;
  }

  return (
    <Canvas
      shadows
      camera={{ position: H.overview, fov: 55, near: 0.05, far: 220 }}
      dpr={hq ? [1, 1.75] : 1}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerDown={(e) => (drag.current = e.clientX)}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
      onPointerMove={(e) => {
        if (drag.current == null || !fromSeat) return;
        yaw.current = THREE.MathUtils.clamp(yaw.current - (e.clientX - drag.current) * 0.004, -1, 1);
        drag.current = e.clientX;
      }}
      style={{ touchAction: 'pan-y', cursor: fromSeat ? 'grab' : 'default' }}
    >
      <PerformanceMonitor onDecline={() => setHq(false)} />
      <color attach="background" args={[stadium ? '#0b1020' : '#07050a']} />
      <fog attach="fog" args={stadium ? ['#0b1020', 70, 140] : ['#07050a', 30, 70]} />

      {stadium ? (
        <>
          <StadiumLighting showMode={Boolean(fromSeat)} concert={concert} />
          <Stadium concert={concert} wood={textures.wood} />
        </>
      ) : (
        <>
          <Lighting template={tpl} showMode={Boolean(fromSeat)} category={category} />
          <Hall template={tpl} carpet={textures.carpet} wood={textures.wood} />
        </>
      )}
      {tpl === 'THEATER' && <Balcony />}
      <Tiers seats={seats} template={tpl} carpet={textures.carpet} />
      <Seats seats={seats} zonesById={zonesById} selected={selected} template={tpl} />
      {(!stadium || concert) && (
        <group position={[0, 0, stadium ? H.stageZ : 0]}>
          <StageScreen
            videoUrl={videoUrl}
            imageUrl={imageUrl}
            width={stadium ? 14 : tpl === 'THEATER' ? 8.5 : 8}
            position={[0, STAGE_H + (stadium ? 6 : tpl === 'THEATER' ? 5.4 : 4.1), -H.stageD + 0.45]}
          />
          <Performers category={category} floor={STAGE_H} stageWidth={H.stageW} />
        </group>
      )}
      {stadium && !concert && <Performers category="DEPORTE" />}

      {!fromSeat && selected && (
        <mesh position={[selected.x, selected.y + (stadium ? 3 : 1.8), selected.z]} rotation={[Math.PI, 0, 0]} scale={stadium ? 2.2 : 1}>
          <coneGeometry args={[0.32, 0.65, 16]} />
          <meshStandardMaterial color="#ffb21e" emissive="#ffb21e" emissiveIntensity={2} toneMapped={false} />
        </mesh>
      )}

      <CameraRig target={target} focus={focus} yawRef={yaw} />

      {hq && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.9} luminanceSmoothing={0.2} />
          <Vignette offset={0.28} darkness={0.65} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
