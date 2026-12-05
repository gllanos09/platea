'use client';

// Artistas en el escenario según la categoría del evento, con animaciones sutiles.
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';

const SKIN = ['#c99a7a', '#a9775a', '#e2b99a', '#8a5a3e'];

function Human({ position = [0, 0, 0], rotation = 0, outfit = '#141018', skin = 0, seated = false, anim = 'idle', phase = 0, accent }) {
  const body = useRef();
  const armL = useRef();
  const armR = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (!body.current) return;
    if (anim === 'sway') {
      body.current.rotation.z = Math.sin(t * 1.6) * 0.05;
      armR.current.rotation.x = -0.9 + Math.sin(t * 3.2) * 0.25; // como tocando un arco
    } else if (anim === 'conduct') {
      armR.current.rotation.x = -1.6 + Math.sin(t * 2.4) * 0.5;
      armR.current.rotation.z = Math.cos(t * 2.4) * 0.35;
      armL.current.rotation.x = -1.2 + Math.sin(t * 2.4 + 1) * 0.3;
    } else if (anim === 'dance') {
      body.current.rotation.y = rotation + Math.sin(t * 1.1) * 1.2;
      body.current.position.y = position[1] + Math.abs(Math.sin(t * 2.2)) * 0.18;
      armL.current.rotation.z = 2.4 + Math.sin(t * 2.2) * 0.4;
      armR.current.rotation.z = -2.4 - Math.sin(t * 2.2) * 0.4;
    } else if (anim === 'run') {
      body.current.position.x = position[0] + Math.sin(t * 0.5) * 1.6;
      body.current.position.y = position[1] + Math.abs(Math.sin(t * 6)) * 0.08;
      armL.current.rotation.x = Math.sin(t * 6) * 0.7;
      armR.current.rotation.x = -Math.sin(t * 6) * 0.7;
    } else if (anim === 'talk') {
      body.current.rotation.y = rotation + Math.sin(t * 0.6) * 0.35;
      armR.current.rotation.x = -0.6 + Math.sin(t * 1.8) * 0.35;
    } else {
      body.current.rotation.z = Math.sin(t * 0.9) * 0.02;
    }
  });

  const hip = seated ? 0.5 : 0.9;
  return (
    <group ref={body} position={position} rotation={[0, rotation, 0]}>
      {/* piernas */}
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={seated ? [x, hip - 0.02, -0.22] : [x, hip / 2, 0]} rotation={seated ? [Math.PI / 2, 0, 0] : [0, 0, 0]} castShadow>
          <capsuleGeometry args={[0.085, seated ? 0.38 : hip - 0.2, 4, 8]} />
          <meshStandardMaterial color="#1b1822" roughness={0.8} />
        </mesh>
      ))}
      {seated &&
        [-0.1, 0.1].map((x) => (
          <mesh key={`s${x}`} position={[x, hip / 2 - 0.02, -0.44]} castShadow>
            <capsuleGeometry args={[0.075, hip - 0.2, 4, 8]} />
            <meshStandardMaterial color="#1b1822" roughness={0.8} />
          </mesh>
        ))}
      {/* torso */}
      <mesh position={[0, hip + 0.32, 0]} castShadow>
        <capsuleGeometry args={[0.19, 0.38, 4, 12]} />
        <meshStandardMaterial color={outfit} roughness={0.7} />
      </mesh>
      {accent && (
        <mesh position={[0, hip + 0.42, -0.17]}>
          <boxGeometry args={[0.12, 0.3, 0.02]} />
          <meshStandardMaterial color={accent} roughness={0.5} />
        </mesh>
      )}
      {/* cabeza */}
      <mesh position={[0, hip + 0.8, 0]} castShadow>
        <sphereGeometry args={[0.125, 16, 12]} />
        <meshStandardMaterial color={SKIN[skin % SKIN.length]} roughness={0.6} />
      </mesh>
      <mesh position={[0, hip + 0.86, 0.03]}>
        <sphereGeometry args={[0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#120d0a" roughness={0.9} />
      </mesh>
      {/* brazos (pivotan en el hombro) */}
      <group ref={armL} position={[-0.27, hip + 0.55, 0]} rotation={[0, 0, 0.12]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.06, 0.45, 4, 8]} />
          <meshStandardMaterial color={outfit} roughness={0.7} />
        </mesh>
      </group>
      <group ref={armR} position={[0.27, hip + 0.55, 0]} rotation={[0, 0, -0.12]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.06, 0.45, 4, 8]} />
          <meshStandardMaterial color={outfit} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

function Chair({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.42, 0.05, 0.42]} />
        <meshStandardMaterial color="#1d1a22" />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.45]} />
        <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function MusicStand({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 1.1]} />
        <meshStandardMaterial color="#222" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.12, 0.02]} rotation={[-0.5, 0, 0]}>
        <boxGeometry args={[0.45, 0.32, 0.01]} />
        <meshStandardMaterial color="#f4efe6" emissive="#fff3d6" emissiveIntensity={0.15} />
      </mesh>
    </group>
  );
}

function MicStand({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 1.5]} />
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.52, -0.04]}>
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshStandardMaterial color="#333" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 0.04, 20]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
    </group>
  );
}

// El escenario tiene su piso a la altura `floor`; el borde frontal está en z = 0.
// Partido: dos equipos en formación 4-4-2 sobre la cancha (z < 0 local, z > 0 visitante).
function Match() {
  const ball = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ball.current) ball.current.position.set(Math.sin(t * 0.7) * 6, 0.22 + Math.abs(Math.sin(t * 2.4)) * 0.6, Math.sin(t * 0.43) * 9);
  });
  const lines = [
    [0.1, [0]],
    [0.28, [-9, -3, 3, 9]],
    [0.55, [-9, -3, 3, 9]],
    [0.8, [-3, 3]],
  ];
  const team = (side, color) =>
    lines.flatMap(([depth, xs], li) =>
      xs.map((x, k) => (
        <Human
          key={`${side}-${li}-${k}`}
          position={[x, 0, side * (22 - depth * 21)]}
          rotation={side > 0 ? 0 : Math.PI}
          outfit={li === 0 ? '#f5c518' : color}
          skin={(li + k) % 4}
          anim={li === 0 ? 'idle' : 'run'}
          phase={li * 1.7 + k}
        />
      ))
    );
  return (
    <group>
      {team(-1, '#e7e5e4')}
      {team(1, '#b91c1c')}
      <mesh ref={ball} castShadow>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
    </group>
  );
}

export default function Performers({ category, floor, stageWidth }) {
  if (category === 'DEPORTE') return <Match />;

  const f = floor;
  if (category === 'CONCIERTO') {
    // Orquesta en semicírculo + director en podio.
    const musicians = [];
    [
      [3.2, 7],
      [4.6, 9],
    ].forEach(([r, n], row) => {
      for (let i = 0; i < n; i++) {
        const a = -1.1 + (2.2 * i) / (n - 1);
        musicians.push({ x: Math.sin(a) * r, z: -1.6 - Math.cos(a) * r * 0.8 - row * 0.3, rot: -a * 0.6, key: `${row}-${i}` });
      }
    });
    return (
      <group>
        {musicians.map((m, k) => (
          <group key={m.key}>
            <Chair position={[m.x, f, m.z]} />
            <Human position={[m.x, f, m.z]} rotation={m.rot + Math.PI} seated anim="sway" phase={k * 0.7} skin={k} outfit="#111016" />
            <MusicStand position={[m.x * 0.82, f, m.z + 0.55]} />
          </group>
        ))}
        <mesh position={[0, f + 0.1, -0.9]} receiveShadow castShadow>
          <cylinderGeometry args={[0.45, 0.5, 0.2, 24]} />
          <meshStandardMaterial color="#2a1a14" />
        </mesh>
        <Human position={[0, f + 0.2, -0.9]} rotation={0} anim="conduct" outfit="#0d0c10" accent="#f2f2f2" />
        {/* piano de cola simplificado */}
        <group position={[-stageWidth / 2 + 2.2, f, -3.6]} rotation={[0, 0.5, 0]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <boxGeometry args={[1.5, 0.35, 2]} />
            <meshStandardMaterial color="#050506" metalness={0.4} roughness={0.15} />
          </mesh>
          {[-0.6, 0.6].map((x) => (
            <mesh key={x} position={[x, 0.35, 0.8]}>
              <cylinderGeometry args={[0.06, 0.05, 0.7]} />
              <meshStandardMaterial color="#050506" />
            </mesh>
          ))}
        </group>
      </group>
    );
  }
  if (category === 'STANDUP') {
    return (
      <group>
        <Human position={[0, f, -1.2]} rotation={Math.PI} anim="talk" outfit="#2b3a55" skin={1} />
        <MicStand position={[0, f, -0.75]} />
        <mesh position={[0.9, f + 0.38, -1.6]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.76, 20]} />
          <meshStandardMaterial color="#1c1c1c" />
        </mesh>
      </group>
    );
  }
  if (category === 'CONFERENCIA') {
    return (
      <group>
        <Human position={[-3.2, f, -1.8]} rotation={Math.PI + 0.3} anim="talk" outfit="#2d2a3a" accent="#e0245e" skin={2} />
        <mesh position={[-4.2, f + 0.55, -1.4]} castShadow>
          <boxGeometry args={[0.8, 1.1, 0.55]} />
          <meshStandardMaterial color="#efe9df" roughness={0.6} />
        </mesh>
        <mesh position={[-4.2, f + 0.75, -1.12]}>
          <boxGeometry args={[0.5, 0.18, 0.01]} />
          <meshStandardMaterial color="#e0245e" emissive="#e0245e" emissiveIntensity={0.5} />
        </mesh>
        {[2.5, 3.4, 4.3].map((x, k) => (
          <group key={x}>
            <Chair position={[x, f, -2.6]} />
            <Human position={[x, f, -2.6]} rotation={Math.PI - 0.4} seated skin={k + 1} outfit={['#3b4a6b', '#5a3b4d', '#2e2e2e'][k]} />
          </group>
        ))}
      </group>
    );
  }
  if (category === 'DANZA') {
    return (
      <group>
        {[
          [0, -1.6],
          [-2.4, -2.6],
          [2.4, -2.6],
          [-1.2, -3.8],
          [1.2, -3.8],
        ].map(([x, z], k) => (
          <Human key={k} position={[x, f, z]} rotation={Math.PI} anim="dance" phase={k * 0.9} outfit={k === 0 ? '#f6f1f8' : '#d9cce6'} skin={k} />
        ))}
      </group>
    );
  }
  // TEATRO / INFANTIL: elenco con escenografía.
  const kids = category === 'INFANTIL';
  return (
    <group>
      <Human position={[-1.6, f, -1.8]} rotation={Math.PI + 0.5} anim="talk" outfit={kids ? '#f5a524' : '#5b1020'} skin={0} />
      <Human position={[1.4, f, -2.2]} rotation={Math.PI - 0.6} anim="talk" phase={1.5} outfit={kids ? '#2f9e6b' : '#1f2a44'} skin={2} />
      <Human position={[0.2, f, -3.6]} rotation={Math.PI} anim="idle" outfit={kids ? '#3b82f6' : '#3a3030'} skin={1} />
      <mesh position={[-3.6, f + 0.4, -3]} castShadow>
        <boxGeometry args={[1.6, 0.8, 0.8]} />
        <meshStandardMaterial color={kids ? '#f472b6' : '#3a2418'} />
      </mesh>
      {kids ? (
        <group position={[4, f, -4]}>
          <mesh position={[0, 1, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.2, 2]} />
            <meshStandardMaterial color="#7a4a26" />
          </mesh>
          <mesh position={[0, 2.4, 0]} castShadow>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#3fa34d" />
          </mesh>
        </group>
      ) : (
        <mesh position={[3.6, f + 1.6, -5]} castShadow>
          <boxGeometry args={[0.1, 3.2, 2]} />
          <meshStandardMaterial color="#2b2118" />
        </mesh>
      )}
    </group>
  );
}
