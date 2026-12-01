'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

// Punto al que mira el público: centro del escenario, a la altura de los artistas.
const STAGE_FOCUS = new THREE.Vector3(0, 2.1, -3);
const EYE_HEIGHT = 1.15; // altura de los ojos de una persona sentada (m)

const COLORS = {
  sold: new THREE.Color('#3a3344'),
  held: new THREE.Color('#8a7340'),
  mine: new THREE.Color('#f5a524'),
  selected: new THREE.Color('#ffffff'),
};

const dummy = new THREE.Object3D();

// Las butacas del teatro están en arco: giran para mirar al centro del escenario.
function seatYaw(seat, template) {
  if (template !== 'THEATER') return 0;
  return Math.atan2(seat.x, seat.z + 5);
}

function Seats({ seats, zonesById, selectedId, template }) {
  const bases = useRef();
  const backs = useRef();
  const risers = useRef();
  const people = useRef();

  // Geometría: solo depende de las posiciones (no cambian durante el evento).
  useLayoutEffect(() => {
    seats.forEach((s, i) => {
      const yaw = seatYaw(s, template);
      dummy.rotation.set(0, yaw, 0);

      dummy.position.set(s.x, s.y + 0.42, s.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bases.current.setMatrixAt(i, dummy.matrix);

      const back = new THREE.Vector3(0, 0, 0.22).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      dummy.position.set(s.x + back.x, s.y + 0.72, s.z + back.z);
      dummy.updateMatrix();
      backs.current.setMatrixAt(i, dummy.matrix);

      const h = Math.max(s.y, 0.001);
      dummy.position.set(s.x, h / 2, s.z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      risers.current.setMatrixAt(i, dummy.matrix);
    });
    for (const ref of [bases, backs, risers]) ref.current.instanceMatrix.needsUpdate = true;
  }, [seats, template]);

  // Colores y "personas" sentadas en butacas vendidas: se actualizan con cada polling.
  useLayoutEffect(() => {
    seats.forEach((s, i) => {
      let color;
      if (s.id === selectedId) color = COLORS.selected;
      else if (s.mine) color = COLORS.mine;
      else if (s.status === 'SOLD') color = COLORS.sold;
      else if (s.status === 'HELD') color = COLORS.held;
      else color = new THREE.Color(zonesById[s.zoneId]?.color ?? '#888');
      bases.current.setColorAt(i, color);
      backs.current.setColorAt(i, color);

      const occupied = s.status === 'SOLD' && s.id !== selectedId;
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(s.x, s.y + 0.78, s.z + 0.08); // cabeza a ~1.1 m del piso
      dummy.scale.setScalar(occupied ? 1 : 0);
      dummy.updateMatrix();
      people.current.setMatrixAt(i, dummy.matrix);
    });
    bases.current.instanceColor.needsUpdate = true;
    backs.current.instanceColor.needsUpdate = true;
    people.current.instanceMatrix.needsUpdate = true;
  }, [seats, selectedId, zonesById]);

  const n = seats.length;
  return (
    <group>
      <instancedMesh ref={risers} args={[null, null, n]} frustumCulled={false}>
        <boxGeometry args={[0.56, 1, 0.96]} />
        <meshStandardMaterial color="#231c2c" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={bases} args={[null, null, n]} frustumCulled={false}>
        <boxGeometry args={[0.46, 0.12, 0.42]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={backs} args={[null, null, n]} frustumCulled={false}>
        <boxGeometry args={[0.46, 0.55, 0.08]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      {/* Público ya sentado: muestra qué tanto tapan las cabezas de adelante */}
      <instancedMesh ref={people} args={[null, null, n]} frustumCulled={false}>
        <capsuleGeometry args={[0.16, 0.34, 4, 10]} />
        <meshStandardMaterial color="#2a2233" roughness={0.9} />
      </instancedMesh>
    </group>
  );
}

function Performer({ position, color = '#2b2233', height = 1.75 }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <capsuleGeometry args={[0.24, height - 0.5, 4, 12]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
    </group>
  );
}

function Stage({ template }) {
  const isTheater = template === 'THEATER';
  return (
    <group>
      {/* Piso de la sala */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 8]}>
        <planeGeometry args={[60, 50]} />
        <meshStandardMaterial color="#17121d" roughness={1} />
      </mesh>

      {/* Tarima */}
      <mesh position={[0, 0.55, -3.6]}>
        <boxGeometry args={[17, 1.1, 7.2]} />
        <meshStandardMaterial color="#4a3426" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.11, -3.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[17, 7.2]} />
        <meshStandardMaterial color="#5b4030" roughness={0.45} />
      </mesh>

      {/* Fondo: telón (teatro) o pantalla (auditorio) */}
      {isTheater ? (
        <mesh position={[0, 5.2, -7.2]}>
          <boxGeometry args={[19, 10.5, 0.3]} />
          <meshStandardMaterial color="#7a1626" roughness={0.85} />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 5.2, -7.2]}>
            <boxGeometry args={[19, 10.5, 0.3]} />
            <meshStandardMaterial color="#1c1824" roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.6, -7]}>
            <planeGeometry args={[11, 5.4]} />
            <meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[0, 4.6, -6.98]}>
            <planeGeometry args={[7, 1]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
          </mesh>
        </>
      )}

      {/* Marco del proscenio */}
      <mesh position={[-9.3, 5.2, 0]}>
        <boxGeometry args={[1.4, 10.5, 1]} />
        <meshStandardMaterial color="#2a2233" />
      </mesh>
      <mesh position={[9.3, 5.2, 0]}>
        <boxGeometry args={[1.4, 10.5, 1]} />
        <meshStandardMaterial color="#2a2233" />
      </mesh>
      <mesh position={[0, 10, 0]}>
        <boxGeometry args={[20, 1.6, 1]} />
        <meshStandardMaterial color="#2a2233" />
      </mesh>
      {isTheater && (
        <>
          <mesh position={[-7.6, 5.2, -0.3]}>
            <boxGeometry args={[2.2, 9, 0.2]} />
            <meshStandardMaterial color="#8b1a2c" roughness={0.85} />
          </mesh>
          <mesh position={[7.6, 5.2, -0.3]}>
            <boxGeometry args={[2.2, 9, 0.2]} />
            <meshStandardMaterial color="#8b1a2c" roughness={0.85} />
          </mesh>
        </>
      )}

      {/* Artistas / ponente */}
      {isTheater ? (
        <>
          <Performer position={[0, 1.1, -2.2]} color="#f5b544" />
          <Performer position={[-3.2, 1.1, -3.4]} />
          <Performer position={[3.2, 1.1, -3.4]} />
          <Performer position={[-5.5, 1.1, -4.6]} />
          <Performer position={[5.5, 1.1, -4.6]} />
          <mesh position={[-1.6, 1.6, -5.2]}>
            <boxGeometry args={[2.2, 1, 1.3]} />
            <meshStandardMaterial color="#0f0c12" roughness={0.3} />
          </mesh>
        </>
      ) : (
        <>
          <Performer position={[-4.5, 1.1, -2.5]} color="#f5b544" />
          <mesh position={[-4.5, 1.65, -1.7]}>
            <boxGeometry args={[0.9, 1.1, 0.6]} />
            <meshStandardMaterial color="#2a2233" />
          </mesh>
        </>
      )}
    </group>
  );
}

function CameraRig({ target, focus, yawRef }) {
  const { camera } = useThree();
  const look = useRef(focus.clone());
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 3.5); // suavizado independiente de los FPS
    camera.position.lerp(target, k);
    // Mirar alrededor arrastrando: gira el punto de mira alrededor de la cámara.
    tmp.copy(focus).sub(target).applyAxisAngle(new THREE.Vector3(0, 1, 0), yawRef.current).add(target);
    look.current.lerp(tmp, k);
    camera.lookAt(look.current);
  });
  return null;
}

export default function SeatView3D({ seats, zones, selected, mode, template }) {
  const zonesById = useMemo(() => Object.fromEntries(zones.map((z) => [z.id, z])), [zones]);
  const yaw = useRef(0);
  const drag = useRef(null);

  const overview = template === 'THEATER' ? new THREE.Vector3(0, 13, 25) : new THREE.Vector3(0, 9.5, 21);
  const overviewFocus = new THREE.Vector3(0, 1.2, 2.5);
  const fromSeat = mode === 'seat' && selected;

  const target = fromSeat ? new THREE.Vector3(selected.x, selected.y + EYE_HEIGHT, selected.z) : overview;
  const focus = fromSeat ? STAGE_FOCUS : overviewFocus;

  // Al cambiar de butaca, se vuelve a mirar de frente.
  const key = fromSeat ? selected.id : 'overview';
  const lastKey = useRef(key);
  if (lastKey.current !== key) {
    lastKey.current = key;
    yaw.current = 0;
  }

  return (
    <Canvas
      camera={{ position: [0, 13, 25], fov: 55, near: 0.05, far: 200 }}
      dpr={[1, 2]}
      onPointerDown={(e) => (drag.current = e.clientX)}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
      onPointerMove={(e) => {
        if (drag.current == null || !fromSeat) return;
        yaw.current = THREE.MathUtils.clamp(yaw.current - (e.clientX - drag.current) * 0.004, -0.9, 0.9);
        drag.current = e.clientX;
      }}
      style={{ touchAction: 'pan-y', cursor: fromSeat ? 'grab' : 'default' }}
    >
      <color attach="background" args={['#0c0a10']} />
      <fog attach="fog" args={['#0c0a10', 35, 80]} />
      <ambientLight intensity={0.9} />
      <hemisphereLight args={["#ffe7c2", "#1a1320", 0.9]} />
      <spotLight position={[0, 12, 6]} angle={0.5} penumbra={0.6} intensity={420} color="#ffd9a0" />
      <spotLight position={[-7, 10, 4]} angle={0.45} penumbra={0.7} intensity={220} color="#ffb4c8" />
      <spotLight position={[7, 10, 4]} angle={0.45} penumbra={0.7} intensity={220} color="#a8c8ff" />
      <pointLight position={[0, 8, 12]} intensity={160} color="#7c6a99" />

      <Stage template={template} />
      <Seats seats={seats} zonesById={zonesById} selectedId={selected?.id} template={template} />
      {!fromSeat && selected && (
        <mesh position={[selected.x, selected.y + 1.6, selected.z]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.35, 0.7, 16]} />
          <meshStandardMaterial color="#f5b544" emissive="#f5b544" emissiveIntensity={0.8} />
        </mesh>
      )}
      <CameraRig target={target} focus={focus} yawRef={yaw} />
    </Canvas>
  );
}
