import React from 'react';

type V3 = [number, number, number];
const Mat = ({c, r = 0.7, m = 0, e, ei = 0}: {c: string; r?: number; m?: number; e?: string; ei?: number}) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? '#000000'} emissiveIntensity={ei} />
);
export const B = ({p, s, c, r, m, e, ei, rot}: {p: V3; s: V3; c: string; r?: number; m?: number; e?: string; ei?: number; rot?: V3}) => (
  <mesh position={p} rotation={rot ?? [0, 0, 0]} castShadow receiveShadow><boxGeometry args={s} /><Mat c={c} r={r} m={m} e={e} ei={ei} /></mesh>
);
const Cyl = ({p, r1, r2, h, c, rot, e, ei}: {p: V3; r1: number; r2: number; h: number; c: string; rot?: V3; e?: string; ei?: number}) => (
  <mesh position={p} rotation={rot ?? [0, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[r1, r2, h, 20]} /><Mat c={c} e={e} ei={ei} /></mesh>
);
const Sph = ({p, r, c, sc, e, ei}: {p: V3; r: number; c: string; sc?: V3; e?: string; ei?: number}) => (
  <mesh position={p} scale={sc ?? [1, 1, 1]} castShadow><sphereGeometry args={[r, 20, 14]} /><Mat c={c} e={e} ei={ei} /></mesh>
);

/* ---------- animals & gadgets ---------- */
export const Cat = ({p, rotY = 0, f, sleeping = true, color = '#f4f1ea'}: {p: V3; rotY?: number; f: number; sleeping?: boolean; color?: string}) => {
  const br = sleeping ? 1 + Math.sin(f / 9) * 0.035 : 1;
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <Sph p={[0, 0.11, 0]} r={0.15} c={color} sc={[1.35, 0.75 * br, 1]} />
      <Sph p={[0.2, 0.13, 0.03]} r={0.085} c={color} />
      {[-1, 1].map((s) => (<mesh key={s} position={[0.22, 0.21, 0.03 + s * 0.045]} rotation={[0, 0, -0.2]}><coneGeometry args={[0.028, 0.06, 4]} /><Mat c={color} /></mesh>))}
      {[-1, 1].map((s) => (<mesh key={s} position={[0.285, 0.14, 0.03 + s * 0.03]}><boxGeometry args={[0.005, sleeping ? 0.003 : 0.02, 0.022]} /><Mat c="#222" /></mesh>))}
      <Sph p={[0.295, 0.115, 0.03]} r={0.011} c="#e89aa0" />
      {[0, 1, 2].map((i) => (<mesh key={i} position={[0.29, 0.11, 0.03 + (i - 1) * 0.02]} rotation={[0, 0, 0.1 * (i - 1)]}><boxGeometry args={[0.002, 0.002, 0.12]} /><Mat c="#ddd" /></mesh>))}
      <mesh position={[-0.2, 0.06, 0.1]} rotation={[0, 0.8 + Math.sin(f / 20) * 0.2, Math.PI / 2]}><capsuleGeometry args={[0.025, 0.22, 4, 8]} /><Mat c={color} /></mesh>
      <Sph p={[-0.05, 0.1, 0.1]} r={0.05} c="#d9b38c" sc={[1.2, 0.5, 0.6]} />
    </group>
  );
};

export const Dog = ({f, z = -6, y = 0, speed = 0.05, range = 9, color = '#a8743f'}: {f: number; z?: number; y?: number; speed?: number; range?: number; color?: string}) => {
  const x = ((f * speed) % range) - range / 2;
  const leg = Math.sin(f / 2.5) * 0.6;
  return (
    <group position={[x, y, z]}>
      <Sph p={[0, 0.32, 0]} r={0.16} c={color} sc={[1.8, 0.85, 0.8]} />
      <Sph p={[0.32, 0.45, 0]} r={0.11} c={color} />
      <Sph p={[0.43, 0.42, 0]} r={0.055} c={color} sc={[1.3, 0.8, 0.9]} />
      <Sph p={[0.48, 0.43, 0]} r={0.02} c="#111" />
      {[-1, 1].map((s) => (<Sph key={s} p={[0.3, 0.5, s * 0.08]} r={0.04} c="#6a4321" sc={[0.6, 1.4, 0.5]} />))}
      {[[0.2, 1], [0.2, -1], [-0.2, 1], [-0.2, -1]].map(([lx, s], i) => (
        <group key={i} position={[lx, 0.26, s * 0.08]} rotation={[0, 0, (i % 2 ? 1 : -1) * leg]}><mesh position={[0, -0.12, 0]}><capsuleGeometry args={[0.03, 0.17, 4, 8]} /><Mat c={color} /></mesh></group>
      ))}
      <mesh position={[-0.3, 0.42, 0]} rotation={[0, 0, 0.8 + Math.sin(f) * 0.3]}><capsuleGeometry args={[0.02, 0.16, 4, 6]} /><Mat c={color} /></mesh>
    </group>
  );
};

export const Birds = ({f, y = 6, z = -14}: {f: number; y?: number; z?: number}) => (
  <group>
    {[0, 1, 2, 3].map((i) => {
      const x = ((f * 0.04 + i * 2.3) % 16) - 8;
      const flap = Math.sin(f / 3 + i) * 0.7;
      return (
        <group key={i} position={[x, y + Math.sin(f / 20 + i) * 0.3 + i * 0.25, z - i]}>
          <Sph p={[0, 0, 0]} r={0.06} c="#2b2b2b" sc={[1.6, 0.8, 0.8]} />
          {[-1, 1].map((s) => (<mesh key={s} position={[0, 0.02, s * 0.1]} rotation={[s * flap, 0, 0]}><boxGeometry args={[0.1, 0.008, 0.2]} /><Mat c="#333" /></mesh>))}
        </group>
      );
    })}
  </group>
);

export const Sea = ({f, z = -18, night = false}: {f: number; z?: number; night?: boolean}) => (
  <group position={[0, 0, z]}>
    {Array.from({length: 14}).map((_, i) => (
      <mesh key={i} position={[(i - 7) * 2.2, 0.12 + Math.sin(f / 10 + i * 0.9) * 0.12, Math.cos(f / 14 + i) * 0.3]} rotation={[-Math.PI / 2 + Math.sin(f / 12 + i) * 0.06, 0, 0]}>
        <planeGeometry args={[2.4, 6]} /><meshStandardMaterial color={night ? '#123a5c' : '#2a7fb8'} roughness={0.25} metalness={0.2} />
      </mesh>
    ))}
    {Array.from({length: 10}).map((_, i) => (
      <mesh key={'f' + i} position={[(i - 5) * 3 + Math.sin(f / 15 + i) * 0.4, 0.26 + Math.sin(f / 10 + i) * 0.1, 2.6]}><boxGeometry args={[1.2, 0.03, 0.12]} /><meshStandardMaterial color="#e8f4ff" /></mesh>
    ))}
  </group>
);

export const SmartSpeaker = ({p, glow, f}: {p: V3; glow: boolean; f: number}) => (
  <group position={p}>
    <Cyl p={[0, 0.09, 0]} r1={0.07} r2={0.08} h={0.18} c="#2d2f33" />
    <mesh position={[0, 0.185, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.06, 0.01, 8, 24]} /><Mat c="#38c6ff" e="#38c6ff" ei={glow ? 1.5 + Math.sin(f / 3) : 0.1} /></mesh>
  </group>
);

export const Vacuum = ({p, rotY = 0}: {p: V3; rotY?: number}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Cyl p={[0, 0.05, 0]} r1={0.17} r2={0.17} h={0.08} c="#e7e7ea" />
    <Cyl p={[0, 0.095, 0]} r1={0.06} r2={0.06} h={0.02} c="#333" e="#3cff7a" ei={0.8} />
    <mesh position={[0.15, 0.03, 0.05]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.01, 6]} /><Mat c="#555" /></mesh>
  </group>
);

/* ---------- HOME: living room + bedroom corner (40+ objects) ---------- */
const HOME_THEMES: Record<string, Record<string, string>> = {
  a: {floor: '#9b6b43', line: '#7d5233', back: '#efe2c8', side: '#e8d6b6', rug1: '#8b2f3a', rug2: '#c58a3e', sofa: '#3f5f8f', arm: '#36527c', cur: '#b2413e', pouf: '#7c4b8f', pil1: '#f0c04a', pil2: '#e46c4a'},
  // b = new default room (Namiq 29 Nov: change the old room): sage-green walls, light oak floor, grey sofa, teal curtains
  b: {floor: '#c9a27a', line: '#b08a62', back: '#cfe0c8', side: '#bfd4b6', rug1: '#2f6f73', rug2: '#e8dcc6', sofa: '#8a8f98', arm: '#767b85', cur: '#2e8c86', pouf: '#e3a33b', pil1: '#f4a3b5', pil2: '#ffd166', stripe: '#c2d6ba'},
  // c = cozy lavender bedroom-living room
  c: {floor: '#a87c5a', line: '#8e6648', back: '#e3dcf2', side: '#d8cfee', rug1: '#5b4b8a', rug2: '#f3e9d2', sofa: '#d9736b', arm: '#c25f58', cur: '#6c5aa6', pouf: '#4fa3a5', pil1: '#ffffff', pil2: '#ffd166', stripe: '#d6cdeb'},
};
export const Home: React.FC<{f: number; lightsOff?: boolean; tvOn?: boolean; speakerGlow?: boolean; theme?: string}> = ({f, lightsOff, tvOn, speakerGlow, theme = 'b'}) => {
  const lamp = lightsOff ? 0 : 1;
  const T = HOME_THEMES[theme] ?? HOME_THEMES.b;
  return (
    <group>
      <B p={[0, -0.05, 0]} s={[12, 0.1, 10]} c={T.floor} r={0.6} />
      {Array.from({length: 11}).map((_, i) => (<B key={i} p={[-5.5 + i * 1.1, 0.001, 0]} s={[0.01, 0.002, 10]} c={T.line} />))}
      <B p={[0, 2.6, -4]} s={[12, 5.3, 0.15]} c={T.back} />
      {T.stripe && Array.from({length: 13}).map((_, i) => (<B key={'st' + i} p={[-5.8 + i * 0.95, 1.6, -3.92]} s={[0.32, 3.2, 0.005]} c={T.stripe} />))}
      {T.stripe && <B p={[0, 3.25, -3.9]} s={[12, 0.08, 0.04]} c="#ffffff" />}
      <B p={[-5.9, 2.6, 0]} s={[0.15, 5.3, 10]} c={T.side} />
      <B p={[0, 0.06, -3.9]} s={[12, 0.12, 0.05]} c="#ffffff" />
      {/* rug */}
      <B p={[0.2, 0.01, -0.6]} s={[3.6, 0.02, 2.4]} c={T.rug1} r={1} />
      <B p={[0.2, 0.012, -0.6]} s={[3.2, 0.02, 2.0]} c={T.rug2} r={1} />
      {/* sofa */}
      <B p={[-1.6, 0.25, -2.6]} s={[2.6, 0.5, 1.0]} c={T.sofa} />
      <B p={[-1.6, 0.75, -3.05]} s={[2.6, 0.7, 0.25]} c={T.sofa} />
      <B p={[-2.95, 0.5, -2.6]} s={[0.25, 0.55, 1.0]} c={T.arm} />
      <B p={[-0.25, 0.5, -2.6]} s={[0.25, 0.55, 1.0]} c={T.arm} />
      <B p={[-2.1, 0.62, -2.75]} s={[0.5, 0.4, 0.15]} c={T.pil1} rot={[-0.2, 0.1, 0]} />
      <B p={[-1.1, 0.62, -2.75]} s={[0.5, 0.4, 0.15]} c={T.pil2} rot={[-0.2, -0.1, 0]} />
      {/* pouf + coffee table + items */}
      <Cyl p={[1.9, 0.22, -0.6]} r1={0.35} r2={0.35} h={0.44} c={T.pouf} />
      <B p={[0.2, 0.42, -1.0]} s={[1.4, 0.06, 0.7]} c="#5b3a22" />
      {[[-0.4, -1.25], [0.8, -1.25], [-0.4, -0.75], [0.8, -0.75]].map(([x, z], i) => (<B key={i} p={[x, 0.2, z]} s={[0.06, 0.4, 0.06]} c="#4a2e1a" />))}
      <B p={[-0.1, 0.47, -1.0]} s={[0.25, 0.04, 0.18]} c="#2d6cdf" />
      <B p={[0.35, 0.46, -0.95]} s={[0.08, 0.015, 0.16]} c="#111" />
      <Cyl p={[0.6, 0.5, -1.05]} r1={0.04} r2={0.035} h={0.1} c="#ffffff" />
      <B p={[0.0, 0.452, -0.8]} s={[0.17, 0.012, 0.05]} c="#222" />
      {/* TV + stand */}
      <B p={[3.6, 0.35, -3.5]} s={[2.0, 0.7, 0.5]} c="#3b2a1e" />
      <B p={[3.6, 1.55, -3.85]} s={[1.9, 1.1, 0.06]} c="#111" r={0.3} />
      <B p={[3.6, 1.55, -3.81]} s={[1.8, 1.0, 0.01]} c={tvOn ? '#ffb347' : '#151a22'} e={tvOn ? '#ff9a3c' : '#000'} ei={tvOn ? 1.2 : 0} />
      <SmartSpeaker p={[2.9, 0.7, -3.4]} glow={!!speakerGlow} f={f} />
      <B p={[4.3, 0.75, -3.4]} s={[0.25, 0.08, 0.15]} c="#222" />
      {/* bookshelf with books */}
      <B p={[-5.5, 1.2, -2.0]} s={[0.4, 2.4, 1.6]} c="#6d4527" />
      {[0.5, 1.1, 1.7].map((y, j) => Array.from({length: 7}).map((_, i) => (
        <B key={j + '-' + i} p={[-5.35, y + 0.2, -2.6 + i * 0.18]} s={[0.25, 0.38, 0.12]} c={['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#16a085', '#d35400'][(i + j) % 7]} />
      )))}
      {/* bed corner */}
      <B p={[-4.2, 0.3, 2.3]} s={[2.0, 0.4, 2.6]} c="#6a4327" />
      <B p={[-4.2, 0.55, 2.3]} s={[1.9, 0.2, 2.5]} c="#f7f7f7" />
      <B p={[-4.2, 0.68, 2.6]} s={[1.92, 0.08, 1.9]} c="#6fa8dc" />
      <B p={[-4.2, 0.72, 1.3]} s={[0.9, 0.16, 0.45]} c="#ffffff" />
      <B p={[-4.2, 0.9, 1.02]} s={[2.0, 1.0, 0.1]} c="#5a3820" />
      <B p={[-2.9, 0.3, 1.1]} s={[0.5, 0.6, 0.5]} c="#7a4e2d" />
      <Cyl p={[-2.9, 0.75, 1.1]} r1={0.08} r2={0.12} h={0.3} c="#e5d3b3" e="#ffd27a" ei={lamp * 0.6} />
      <B p={[-2.8, 0.62, 1.25]} s={[0.08, 0.01, 0.15]} c="#111" />
      {/* wardrobe + curtains + window */}
      <B p={[-5.5, 1.3, 3.8]} s={[0.6, 2.6, 1.6]} c="#8a5a35" />
      <B p={[-5.18, 1.3, 3.8]} s={[0.02, 2.4, 0.02]} c="#3a2618" />
      <B p={[1.0, 2.5, -3.9]} s={[1.8, 1.4, 0.05]} c="#9fd3ff" e="#bfe5ff" ei={0.3} />
      <B p={[1.0, 2.5, -3.88]} s={[0.04, 1.4, 0.06]} c="#ffffff" />
      <B p={[0.0, 2.4, -3.82]} s={[0.4, 2.0, 0.05]} c={T.cur} r={1} />
      <B p={[2.0, 2.4, -3.82]} s={[0.4, 2.0, 0.05]} c={T.cur} r={1} />
      <Cyl p={[1.0, 3.45, -3.8]} r1={0.02} r2={0.02} h={2.6} c="#c9a74a" rot={[0, 0, Math.PI / 2]} />
      {/* chandelier */}
      <Cyl p={[0, 4.6, -1]} r1={0.01} r2={0.01} h={0.8} c="#333" />
      <Cyl p={[0, 4.15, -1]} r1={0.35} r2={0.15} h={0.2} c="#d4af37" e="#fff1c2" ei={lamp * 0.8} />
      {[0, 1, 2, 3, 4].map((i) => (<Sph key={i} p={[Math.cos(i * 1.25) * 0.3, 4.0, -1 + Math.sin(i * 1.25) * 0.3]} r={0.06} c="#fff6d8" e="#fff1c2" ei={lamp * 1.5} />))}
      {/* sockets, switch, power strip, adapter, phone, plant, frames, medal, clock, shoes, AC */}
      <B p={[-1.0, 0.3, -3.92]} s={[0.12, 0.12, 0.02]} c="#ffffff" />
      <B p={[2.4, 0.3, -3.92]} s={[0.12, 0.12, 0.02]} c="#ffffff" />
      <B p={[-5.82, 1.2, 0.5]} s={[0.02, 0.14, 0.09]} c="#ffffff" />
      <B p={[2.5, 0.03, -3.6]} s={[0.4, 0.05, 0.1]} c="#f2f2f2" />
      <B p={[2.45, 0.08, -3.6]} s={[0.06, 0.06, 0.05]} c="#222" />
      <B p={[-2.85, 0.605, 0.95]} s={[0.07, 0.01, 0.14]} c="#1a1a1a" />
      <Cyl p={[5.2, 0.25, -3.2]} r1={0.22} r2={0.16} h={0.5} c="#b86b3a" />
      {[0, 1, 2, 3, 4, 5].map((i) => (<Sph key={i} p={[5.2 + Math.cos(i) * 0.15, 0.75 + (i % 3) * 0.15, -3.2 + Math.sin(i) * 0.15]} r={0.17} c="#3d8b3d" />))}
      <B p={[-2.5, 2.4, -3.9]} s={[0.7, 0.5, 0.04]} c="#c9a74a" />
      <B p={[-2.5, 2.4, -3.87]} s={[0.6, 0.4, 0.01]} c="#7fb3d5" />
      <B p={[-3.5, 2.6, -3.9]} s={[0.4, 0.55, 0.04]} c="#5a3820" />
      <Cyl p={[-4.5, 2.5, -3.88]} r1={0.08} r2={0.08} h={0.02} c="#d4af37" rot={[Math.PI / 2, 0, 0]} />
      <B p={[-4.5, 2.7, -3.88]} s={[0.05, 0.3, 0.01]} c="#c0392b" />
      <Cyl p={[3.6, 3.3, -3.88]} r1={0.25} r2={0.25} h={0.03} c="#ffffff" rot={[Math.PI / 2, 0, 0]} />
      <B p={[3.6, 3.38, -3.85]} s={[0.02, 0.18, 0.01]} c="#111" rot={[0, 0, f / 60]} />
      <B p={[-1.5, 3.9, -3.85]} s={[1.0, 0.3, 0.25]} c="#f5f5f5" />
      <B p={[-1.5, 3.78, -3.72]} s={[0.9, 0.03, 0.05]} c="#ccc" />
      <B p={[4.8, 0.05, 1.5]} s={[0.12, 0.08, 0.28]} c="#1f1f1f" />
      <B p={[5.0, 0.05, 1.55]} s={[0.12, 0.08, 0.28]} c="#1f1f1f" />
      <B p={[4.6, 0.05, 2.6]} s={[0.6, 0.02, 0.4]} c="#8b6f47" />
      <Cyl p={[4.0, 0.15, 0.5]} r1={0.15} r2={0.12} h={0.3} c="#7f8c8d" />
      <B p={[-0.8, 0.02, 1.5]} s={[0.3, 0.02, 0.4]} c="#2c3e50" />
      {/* extra details */}
      <B p={[0.9, 0.48, -1.2]} s={[0.22, 0.03, 0.16]} c="#e67e22" />
      <Cyl p={[0.1, 0.5, -1.15]} r1={0.05} r2={0.04} h={0.08} c="#c0392b" />
      <B p={[-3.9, 0.02, -0.5]} s={[0.6, 0.02, 0.9]} c="#d35400" />
      <B p={[1.8, 3.2, -3.9]} s={[0.5, 0.7, 0.03]} c="#2d3436" />
      <B p={[1.8, 3.2, -3.88]} s={[0.42, 0.62, 0.01]} c="#fdcb6e" />
      <B p={[4.6, 2.2, -3.9]} s={[0.8, 0.05, 0.25]} c="#6b4426" />
      {[0, 1, 2].map((i) => (<Cyl key={'vs' + i} p={[4.35 + i * 0.25, 2.35, -3.82]} r1={0.05} r2={0.06} h={0.25} c={['#74b9ff', '#fd79a8', '#55efc4'][i]} />))}
      <B p={[-1.6, 0.03, -1.7]} s={[0.35, 0.05, 0.15]} c="#f0f0f0" />
      <B p={[3.2, 0.02, -2.8]} s={[0.9, 0.02, 0.5]} c="#34495e" />
      <B p={[-5.3, 2.8, 1.5]} s={[0.05, 0.8, 1.2]} c="#a29bfe" />
      {/* light */}
      <pointLight position={[0, 3.8, -1]} intensity={lamp * 18} distance={14} color="#ffe7b8" />
    </group>
  );
};

/* ---------- STREET at night/day with house door, road, sea (45+ objects) ---------- */
export const Street: React.FC<{f: number; night?: boolean; speakerGlow?: boolean}> = ({f, night, speakerGlow}) => (
  <group>
    <B p={[0, -0.05, 0]} s={[30, 0.1, 30]} c={night ? '#3a3f47' : '#6d7480'} r={0.9} />
    {/* sidewalk + curb */}
    <B p={[0, 0.07, 1.5]} s={[30, 0.14, 4]} c={night ? '#6f6a63' : '#b5ab9c'} />
    <B p={[0, 0.08, 3.5]} s={[30, 0.16, 0.15]} c="#d9d4cc" />
    {Array.from({length: 15}).map((_, i) => (<B key={i} p={[-14 + i * 2, 0.145, 1.5]} s={[0.02, 0.01, 4]} c="#58534d" />))}
    {/* road lines + crosswalk + manhole */}
    {Array.from({length: 10}).map((_, i) => (<B key={'l' + i} p={[-13 + i * 3, 0.005, 6.5]} s={[1.4, 0.01, 0.15]} c="#f5f5f5" />))}
    {Array.from({length: 6}).map((_, i) => (<B key={'z' + i} p={[5.5, 0.006, 4.5 + i * 0.7]} s={[2.2, 0.01, 0.35]} c="#f0f0f0" />))}
    <Cyl p={[-3, 0.006, 7.5]} r1={0.4} r2={0.4} h={0.01} c="#2a2a2a" />
    {/* house facade */}
    <B p={[0, 2.6, -0.6]} s={[7, 5.3, 0.3]} c="#d8b48a" />
    <B p={[0, 5.4, -0.4]} s={[7.6, 0.3, 0.8]} c="#7b3f2a" />
    <B p={[0, 1.15, -0.44]} s={[1.2, 2.3, 0.08]} c="#5b3a22" />
    <B p={[0, 1.15, -0.4]} s={[1.0, 2.1, 0.02]} c="#6e4628" />
    <Sph p={[0.38, 1.1, -0.36]} r={0.04} c="#d4af37" />
    <B p={[0.85, 1.4, -0.42]} s={[0.18, 0.3, 0.04]} c="#1f2329" />
    <B p={[0.85, 1.45, -0.4]} s={[0.12, 0.08, 0.01]} c={speakerGlow ? '#38c6ff' : '#203040'} e="#38c6ff" ei={speakerGlow ? 1.4 + Math.sin(f / 3) * 0.6 : 0} />
    <Cyl p={[0.85, 1.32, -0.39]} r1={0.03} r2={0.03} h={0.01} c="#111" rot={[Math.PI / 2, 0, 0]} />
    <B p={[0, 0.05, 0.1]} s={[1.6, 0.1, 0.8]} c="#8d8d8d" />
    <B p={[0, 0.07, 0.4]} s={[0.9, 0.02, 0.5]} c="#6b4a2b" />
    {[-2.3, 2.3].map((x) => (
      <group key={x}>
        <B p={[x, 1.7, -0.43]} s={[1.3, 1.1, 0.05]} c={night ? '#ffd27a' : '#9fd3ff'} e="#ffcf70" ei={night ? 0.9 : 0} />
        <B p={[x, 1.7, -0.4]} s={[0.05, 1.1, 0.06]} c="#ffffff" />
        <B p={[x, 1.1, -0.3]} s={[1.5, 0.08, 0.25]} c="#ffffff" />
        {[-0.4, 0, 0.4].map((dx) => (<Sph key={dx} p={[x + dx, 1.25, -0.3]} r={0.12} c="#c0392b" />))}
      </group>
    ))}
    <B p={[0, 3.9, -0.43]} s={[1.3, 0.9, 0.05]} c={night ? '#2a3550' : '#9fd3ff'} />
    <B p={[-1.0, 2.5, -0.4]} s={[0.25, 0.08, 0.02]} c="#c9a74a" />
    {/* street lamp(s) */}
    {[-5, 5.5].map((x) => (
      <group key={x}>
        <Cyl p={[x, 2.0, 3.2]} r1={0.06} r2={0.09} h={4} c="#2b2b2b" />
        <B p={[x, 4.0, 3.0]} s={[0.4, 0.15, 0.3]} c="#2b2b2b" />
        <Sph p={[x, 3.88, 3.0]} r={0.12} c="#fff2c4" e="#ffe08a" ei={night ? 2.5 : 0.2} />
        {night && <pointLight position={[x, 3.7, 3.0]} intensity={20} distance={10} color="#ffd890" />}
      </group>
    ))}
    {/* trees, bench, bin, hydrant, signs, bus stop, traffic light, car, bike */}
    {[-8, 8.5].map((x) => (
      <group key={'t' + x}>
        <Cyl p={[x, 1.0, 2.2]} r1={0.12} r2={0.18} h={2} c="#5b3a22" />
        <Sph p={[x, 2.5, 2.2]} r={0.9} c="#2f7a3a" />
        <Sph p={[x + 0.5, 2.2, 2.4]} r={0.6} c="#3c8f48" />
      </group>
    ))}
    <B p={[-3.2, 0.45, 2.6]} s={[1.6, 0.08, 0.45]} c="#8b5a2b" />
    <B p={[-3.2, 0.75, 2.85]} s={[1.6, 0.4, 0.06]} c="#8b5a2b" />
    {[-3.9, -2.5].map((x) => (<B key={x} p={[x, 0.25, 2.6]} s={[0.06, 0.4, 0.4]} c="#222" />))}
    <Cyl p={[-4.6, 0.45, 2.9]} r1={0.25} r2={0.2} h={0.75} c="#2e6b3f" />
    <Cyl p={[3.5, 0.35, 3.1]} r1={0.12} r2={0.14} h={0.6} c="#c0392b" />
    <Sph p={[3.5, 0.68, 3.1]} r={0.12} c="#c0392b" />
    <Cyl p={[7, 1.3, 3.2]} r1={0.04} r2={0.04} h={2.6} c="#888" />
    <B p={[7, 2.5, 3.2]} s={[0.6, 0.6, 0.04]} c="#1f5fbf" />
    <B p={[7, 2.5, 3.22]} s={[0.35, 0.08, 0.01]} c="#ffffff" />
    <Cyl p={[-10.5, 1.6, 3.2]} r1={0.06} r2={0.06} h={3.2} c="#333" />
    <B p={[-10.5, 3.3, 3.2]} s={[0.3, 0.8, 0.25]} c="#222" />
    {[['#ff3b30', 3.55], ['#ffcc00', 3.3], ['#34c759', 3.05]].map(([c, y], i) => (<Sph key={i} p={[-10.5, y as number, 3.34]} r={0.08} c={c as string} e={c as string} ei={(Math.floor(f / 48) % 3) === i ? 2 : 0.05} />))}
    <group position={[-6.5, 0, 6.2]}>
      <B p={[0, 0.5, 0]} s={[3.2, 0.7, 1.5]} c="#d63031" r={0.3} m={0.3} />
      <B p={[-0.2, 1.05, 0]} s={[1.8, 0.5, 1.4]} c="#b71c1c" r={0.3} />
      <B p={[-0.2, 1.05, 0.71]} s={[1.6, 0.4, 0.01]} c="#9ec9e6" />
      {[[-1.1, 0.75], [1.1, 0.75], [-1.1, -0.75], [1.1, -0.75]].map(([x, z], i) => (<Cyl key={i} p={[x, 0.3, z]} r1={0.3} r2={0.3} h={0.2} c="#111" rot={[Math.PI / 2, 0, 0]} />))}
      <Sph p={[1.6, 0.6, 0.5]} r={0.08} c="#fff" e="#fff6c8" ei={night ? 2 : 0} />
      <Sph p={[1.6, 0.6, -0.5]} r={0.08} c="#fff" e="#fff6c8" ei={night ? 2 : 0} />
    </group>
    <group position={[2.6, 0, 2.7]}>
      <Cyl p={[-0.4, 0.33, 0]} r1={0.3} r2={0.3} h={0.04} c="#222" rot={[Math.PI / 2, 0, 0]} />
      <Cyl p={[0.4, 0.33, 0]} r1={0.3} r2={0.3} h={0.04} c="#222" rot={[Math.PI / 2, 0, 0]} />
      <B p={[0, 0.55, 0]} s={[0.8, 0.05, 0.05]} c="#2980b9" rot={[0, 0, 0.3]} />
      <B p={[-0.15, 0.8, 0]} s={[0.25, 0.04, 0.1]} c="#111" />
    </group>
    <B p={[10, 1.3, 2.8]} s={[2.6, 2.5, 0.08]} c="#9ec9e6" r={0.2} />
    <B p={[10, 2.65, 2.4]} s={[2.8, 0.1, 1.0]} c="#555" />
    {/* neighbouring buildings with windows */}
    {[-10, 10].map((x) => (
      <group key={'b' + x}>
        <B p={[x, 3.5, -1.5]} s={[6, 7, 1.5]} c={x < 0 ? '#b8a48c' : '#9aa7b8'} />
        {Array.from({length: 12}).map((_, i) => (<B key={i} p={[x - 2 + (i % 4) * 1.3, 1.5 + Math.floor(i / 4) * 2, -0.74]} s={[0.7, 0.9, 0.04]} c={night && (i * 7 + x) % 3 === 0 ? '#ffd27a' : '#34495e'} e="#ffcf70" ei={night && (i * 7 + x) % 3 === 0 ? 0.8 : 0} />))}
      </group>
    ))}
  </group>
);

/* ---------- SCHOOL classroom (45+ objects) ---------- */
export const Classroom: React.FC<{f: number}> = ({f}) => (
  <group>
    <B p={[0, -0.05, 0]} s={[12, 0.1, 10]} c="#b8a07a" r={0.7} />
    {Array.from({length: 12}).map((_, i) => (<B key={'t' + i} p={[-5.5 + i, 0.002, 0]} s={[0.01, 0.002, 10]} c="#9a835e" />))}
    <B p={[0, 2.6, -4]} s={[12, 5.3, 0.15]} c="#dfe9e1" />
    <B p={[-5.9, 2.6, 0]} s={[0.15, 5.3, 10]} c="#d3e0d6" />
    <B p={[0, 0.5, -3.9]} s={[12, 1.0, 0.05]} c="#9fb8a6" />
    {/* blackboard with writing */}
    <B p={[0.4, 2.2, -3.88]} s={[4.2, 1.8, 0.06]} c="#2f4f3a" r={0.9} />
    <B p={[0.4, 1.26, -3.8]} s={[4.3, 0.06, 0.16]} c="#8a6a45" />
    {['2x + 5 = 15', 'x = 5', 'SINAV'].map((t, i) => (<B key={t} p={[-0.8 + i * 1.1, 2.6 - i * 0.35, -3.84]} s={[0.9, 0.06, 0.01]} c="#f2f2f2" />))}
    {[0, 1, 2, 3].map((i) => (<B key={'ch' + i} p={[-1.4 + i * 0.12, 1.3, -3.75]} s={[0.08, 0.02, 0.02]} c="#ffffff" />))}
    <B p={[2.2, 1.3, -3.75]} s={[0.18, 0.06, 0.08]} c="#5a3a22" />
    {/* teacher desk + items */}
    <B p={[2.8, 0.75, -2.6]} s={[1.8, 0.08, 0.9]} c="#7a4e2d" />
    <B p={[2.8, 0.38, -2.9]} s={[1.7, 0.7, 0.06]} c="#6b4426" />
    <B p={[2.4, 0.82, -2.6]} s={[0.3, 0.06, 0.22]} c="#c0392b" />
    <B p={[2.4, 0.87, -2.6]} s={[0.28, 0.04, 0.2]} c="#2980b9" />
    <Cyl p={[3.3, 0.86, -2.5]} r1={0.05} r2={0.04} h={0.14} c="#f5f5f5" />
    <Sph p={[3.0, 0.84, -2.8]} r={0.07} c="#d63031" />
    <B p={[2.9, 0.8, -2.3]} s={[0.4, 0.01, 0.3]} c="#ffffff" />
    {/* student desks + chairs + bags */}
    {[[-2.6, -1.2], [-0.6, -1.2], [1.4, -1.2], [-2.6, 0.6], [-0.6, 0.6], [1.4, 0.6]].map(([x, z], i) => (
      <group key={'d' + i}>
        <B p={[x, 0.72, z]} s={[1.2, 0.06, 0.6]} c="#c99a5b" />
        {[[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].map(([dx, dz], k) => (<B key={k} p={[x + dx, 0.36, z + dz]} s={[0.04, 0.72, 0.04]} c="#555" />))}
        <B p={[x, 0.45, z + 0.6]} s={[0.5, 0.05, 0.45]} c="#2e6b9f" />
        <B p={[x, 0.75, z + 0.82]} s={[0.5, 0.55, 0.05]} c="#2e6b9f" />
        <B p={[x - 0.2, 0.76, z]} s={[0.25, 0.02, 0.32]} c="#ffffff" />
        <B p={[x + 0.25, 0.76, z - 0.05]} s={[0.15, 0.01, 0.02]} c="#f1c40f" rot={[0, 0.4, 0]} />
        <B p={[x + 0.4, 0.2, z + 0.4]} s={[0.3, 0.4, 0.15]} c={['#e74c3c', '#8e44ad', '#16a085', '#f39c12', '#2c3e50', '#d35400'][i]} />
      </group>
    ))}
    {/* windows with sky + radiator */}
    {[-1.5, 1.5].map((z) => (<group key={'w' + z}><B p={[-5.82, 2.6, z]} s={[0.05, 1.6, 1.6]} c="#a8dcff" e="#cfeeff" ei={0.4} /><B p={[-5.8, 2.6, z]} s={[0.06, 1.6, 0.05]} c="#fff" /><B p={[-5.75, 0.6, z]} s={[0.12, 0.6, 1.4]} c="#e6e6e6" /></group>))}
    {/* clock, posters, map, flag, globe, shelf, bin, plant */}
    <Cyl p={[-2.8, 3.7, -3.88]} r1={0.28} r2={0.28} h={0.04} c="#ffffff" rot={[Math.PI / 2, 0, 0]} />
    <B p={[-2.8, 3.78, -3.84]} s={[0.02, 0.2, 0.01]} c="#111" rot={[0, 0, f / 50]} />
    <B p={[-2.8, 3.74, -3.84]} s={[0.02, 0.13, 0.01]} c="#111" rot={[0, 0, f / 600]} />
    <B p={[-3.6, 2.2, -3.9]} s={[0.8, 1.0, 0.03]} c="#f6e58d" />
    <B p={[-3.6, 2.4, -3.88]} s={[0.6, 0.1, 0.01]} c="#e17055" />
    <B p={[3.6, 2.4, -3.9]} s={[1.4, 0.9, 0.03]} c="#74b9ff" />
    <B p={[3.4, 2.4, -3.88]} s={[0.5, 0.4, 0.01]} c="#55efc4" />
    <B p={[3.9, 2.5, -3.88]} s={[0.4, 0.3, 0.01]} c="#fab1a0" />
    <B p={[-4.6, 3.0, -3.9]} s={[0.6, 0.4, 0.02]} c="#e30a17" />
    <Sph p={[-4.62, 3.0, -3.88]} r={0.08} c="#ffffff" />
    <Cyl p={[4.8, 0.95, -3.3]} r1={0.03} r2={0.1} h={0.25} c="#2d3436" />
    <Sph p={[4.8, 1.25, -3.3]} r={0.2} c="#0984e3" />
    <B p={[5.2, 0.9, -1.5]} s={[0.4, 1.8, 1.4]} c="#8a5a35" />
    {[0.4, 0.9, 1.4].map((y, j) => Array.from({length: 6}).map((_, i) => (<B key={j + '-' + i} p={[5.05, y + 0.15, -2.05 + i * 0.22]} s={[0.2, 0.3, 0.14]} c={['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#16a085'][(i + j) % 6]} />)))}
    <Cyl p={[4.6, 0.25, 1.8]} r1={0.2} r2={0.16} h={0.5} c="#636e72" />
    <Cyl p={[-5.2, 0.25, 3.2]} r1={0.22} r2={0.16} h={0.5} c="#b86b3a" />
    {[0, 1, 2, 3, 4].map((i) => (<Sph key={'pl' + i} p={[-5.2 + Math.cos(i) * 0.15, 0.75 + (i % 2) * 0.2, 3.2 + Math.sin(i) * 0.15]} r={0.18} c="#3d8b3d" />))}
    <B p={[4.2, 1.2, 3.9]} s={[1.0, 2.4, 0.06]} c="#7a4e2d" />
    <Sph p={[3.8, 1.2, 3.85]} r={0.04} c="#d4af37" />
    {[-2, 0, 2].map((x) => (<group key={'lamp' + x}><B p={[x, 4.9, -0.5]} s={[1.4, 0.06, 0.3]} c="#fafafa" e="#ffffff" ei={0.9} /></group>))}
    <pointLight position={[0, 4.2, -0.5]} intensity={16} distance={14} color="#ffffff" />
  </group>
);
