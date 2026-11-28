import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {B} from './Sets';

type V3 = [number, number, number];
const hash = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- text / flag textures (drawn on a canvas, so no fonts or images are needed) ---------- */
const useCanvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, key: string) =>
  useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d')!; draw(g);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

const drawFlag = (g: CanvasRenderingContext2D, kind: string, w: number, h: number) => {
  if (kind === 'pal') {
    g.fillStyle = '#111'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#fff'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#149954'; g.fillRect(0, 2 * h / 3, w, h / 3);
    g.fillStyle = '#e4312b'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.42, h / 2); g.lineTo(0, h); g.fill();
  } else if (kind === 'tr') {
    g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w * 0.38, h / 2, h * 0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e30a17'; g.beginPath(); g.arc(w * 0.42, h / 2, h * 0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? h * 0.05 : h * 0.125; const a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(w * 0.58 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); }
    g.fill();
  } else {
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff' : '#111'; g.fillRect(0, i * h / 6, w, h / 6); }
  }
};

export const Flag3D: React.FC<{p: V3; kind: string; f: number; w?: number; h?: number; rotY?: number; ph?: number}> = ({p, kind, f, w = 1.8, h = 1.2, rotY = 0, ph = 0}) => {
  const tex = useCanvasTex(240, 160, (g) => drawFlag(g, kind, 240, 160), 'flag' + kind);
  const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 12, 4), [w, h]);
  useLayoutEffect(() => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, Math.sin(x * 3 + f / 4 + ph) * 0.12 * ((x + w / 2) / w)); }
    pos.needsUpdate = true; geo.computeVertexNormals();
  }, [f, geo, ph, w]);
  const sway = Math.sin(f / 9 + ph) * 0.12;
  return (
    <group position={p} rotation={[0, rotY, sway]}>
      <mesh position={[0, -h / 2 - 0.4, 0]}><cylinderGeometry args={[0.03, 0.03, h + 1.4, 6]} /><meshStandardMaterial color="#8a6a44" /></mesh>
      <mesh geometry={geo} position={[w / 2, 0, 0]}><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.8} /></mesh>
    </group>
  );
};

export const Banner: React.FC<{p: V3; text: string; w: number; h: number; bg?: string; fg?: string; rotY?: number; f?: number}> = ({p, text, w, h, bg = '#111', fg = '#fff', rotY = 0, f = 0}) => {
  const tex = useCanvasTex(1024, Math.round(1024 * h / w), (g) => {
    const H = Math.round(1024 * h / w); g.fillStyle = bg; g.fillRect(0, 0, 1024, H);
    g.fillStyle = fg; g.font = `900 ${Math.round(H * 0.55)}px DejaVu Sans, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 512, H / 2, 990);
  }, 'ban' + text + bg + fg + w + h);
  return (<mesh position={p} rotation={[0, rotY, Math.sin(f / 13) * 0.01]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} side={THREE.DoubleSide} /></mesh>);
};

/* ---------- instanced crowd ---------- */
export type Spot = {x: number; y: number; z: number; col: string; skin: string; ph: number; amp: number; rotY: number; up: boolean};
export const Crowd: React.FC<{spots: Spot[]; f: number; jump?: number; scale?: number}> = ({spots, f, jump = 1, scale = 1}) => {
  const body = useRef<THREE.InstancedMesh>(null), head = useRef<THREE.InstancedMesh>(null), arm = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!body.current || !head.current || !arm.current) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), sc = new THREE.Vector3(scale, scale, scale);
    spots.forEach((s, i) => {
      const j = Math.max(0, Math.sin(f / 3.2 + s.ph)) * 0.16 * s.amp * jump * scale;
      q.setFromEuler(e.set(0, s.rotY, 0));
      m.compose(new THREE.Vector3(s.x, s.y + 0.36 * scale + j, s.z), q, sc); body.current!.setMatrixAt(i, m); body.current!.setColorAt(i, c.set(s.col));
      m.compose(new THREE.Vector3(s.x, s.y + 0.83 * scale + j, s.z), q, sc); head.current!.setMatrixAt(i, m); head.current!.setColorAt(i, c.set(s.skin));
      const a = s.up ? Math.sin(f / 4 + s.ph) * 0.35 : 0;
      q.setFromEuler(e.set(0, s.rotY, s.up ? a : 0));
      m.compose(new THREE.Vector3(s.x + (s.up ? 0.18 * scale : 0.25 * scale), s.y + (s.up ? 1.0 : 0.32) * scale + j, s.z), q, s.up ? sc : new THREE.Vector3(scale, scale * 0.6, scale));
      arm.current!.setMatrixAt(i, m); arm.current!.setColorAt(i, c.set(s.up ? s.skin : s.col));
    });
    [body, head, arm].forEach((r) => { r.current!.instanceMatrix.needsUpdate = true; if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true; });
  }, [f, spots, jump, scale]);
  const n = spots.length;
  return (
    <group>
      <instancedMesh ref={body} args={[undefined, undefined, n]} castShadow><boxGeometry args={[0.44, 0.62, 0.3]} /><meshStandardMaterial roughness={0.85} /></instancedMesh>
      <instancedMesh ref={head} args={[undefined, undefined, n]}><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial roughness={0.7} /></instancedMesh>
      <instancedMesh ref={arm} args={[undefined, undefined, n]}><boxGeometry args={[0.09, 0.5, 0.09]} /><meshStandardMaterial roughness={0.8} /></instancedMesh>
    </group>
  );
};

const SKINS = ['#e8b896', '#d9a07a', '#c98e66', '#f0c8a8', '#b87a52'];
// a stand: rows climbing away from the pitch. origin = front-centre; dir = unit vector pointing away from pitch (x or z axis)
const standSpots = (o: V3, axis: 'x' | 'z', sign: number, len: number, rows: number, fill: (i: number, r: number, t: number) => string | null, seed: number): Spot[] => {
  const out: Spot[] = []; let k = 0;
  for (let r = 0; r < rows; r++) {
    const n = Math.floor(len / 0.62);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1); const col = fill(i, r, t); k++;
      if (!col) continue;
      const along = -len / 2 + t * len + (hash(k, seed) - 0.5) * 0.18;
      const depth = 0.6 + r * 0.82;
      const y = o[1] + 0.55 + r * 0.56;
      const x = axis === 'z' ? o[0] + along : o[0] + sign * depth;
      const z = axis === 'z' ? o[2] + sign * depth : o[2] + along;
      out.push({x, y, z, col, skin: SKINS[Math.floor(hash(k, seed + 2) * SKINS.length)], ph: hash(k, seed + 3) * 6.28, amp: 0.4 + hash(k, seed + 4), rotY: axis === 'z' ? (sign < 0 ? 0 : Math.PI) : (sign < 0 ? Math.PI / 2 : -Math.PI / 2), up: hash(k, seed + 5) > 0.72});
    }
  }
  return out;
};

const StandShell: React.FC<{o: V3; axis: 'x' | 'z'; sign: number; len: number; rows: number; seat: string; roof?: boolean}> = ({o, axis, sign, len, rows, seat, roof = true}) => (
  <group>
    {Array.from({length: rows}).map((_, r) => {
      const depth = 0.6 + r * 0.82, y = o[1] + r * 0.56;
      const p: V3 = axis === 'z' ? [o[0], y + 0.27, o[2] + sign * depth] : [o[0] + sign * depth, y + 0.27, o[2]];
      const s: V3 = axis === 'z' ? [len + 1, 0.56 + r * 0.0, 0.84] : [0.84, 0.56, len + 1];
      const seatP: V3 = axis === 'z' ? [p[0], p[1] + 0.34, p[2] + sign * 0.18] : [p[0] + sign * 0.18, p[1] + 0.34, p[2]];
      const seatS: V3 = axis === 'z' ? [len, 0.12, 0.3] : [0.3, 0.12, len];
      return (<group key={r}><B p={p} s={s} c={r % 2 ? '#8d9097' : '#9a9da4'} r={0.95} /><B p={seatP} s={seatS} c={seat} r={0.6} /></group>);
    })}
    {/* back wall + roof */}
    {(() => {
      const depth = 0.6 + rows * 0.82 + 0.3, top = o[1] + rows * 0.56;
      const wp: V3 = axis === 'z' ? [o[0], top / 2 + 1.5, o[2] + sign * depth] : [o[0] + sign * depth, top / 2 + 1.5, o[2]];
      const ws: V3 = axis === 'z' ? [len + 1.2, top + 3, 0.4] : [0.4, top + 3, len + 1.2];
      const rp: V3 = axis === 'z' ? [o[0], top + 3.2, o[2] + sign * depth * 0.55] : [o[0] + sign * depth * 0.55, top + 3.2, o[2]];
      const rs: V3 = axis === 'z' ? [len + 1.6, 0.25, depth * 1.1] : [depth * 1.1, 0.25, len + 1.6];
      return (<group><B p={wp} s={ws} c="#5c6068" />{roof && <B p={rp} s={rs} c="#d8dde3" m={0.4} r={0.4} />}
        {roof && Array.from({length: 7}).map((_, i) => { const a = -len / 2 + (i / 6) * len; const pp: V3 = axis === 'z' ? [o[0] + a, top + 3.6, o[2] + sign * depth * 0.55] : [o[0] + sign * depth * 0.55, top + 3.6, o[2] + a];
          return <mesh key={i} position={pp}><boxGeometry args={axis === 'z' ? [0.5, 0.15, depth * 1.05] : [depth * 1.05, 0.15, 0.5]} /><meshStandardMaterial color="#ffffff" emissive="#fff7da" emissiveIntensity={1.4} /></mesh>; })}
      </group>);
    })()}
  </group>
);

const Pitch: React.FC = () => {
  const L = 52, W = 34;
  const line = (p: V3, s: V3, k: string) => <B key={k} p={p} s={s} c="#f4f4f4" r={0.6} />;
  return (
    <group>
      {Array.from({length: 13}).map((_, i) => (<B key={i} p={[0, 0, -L / 2 + (i + 0.5) * (L / 13)]} s={[W + 6, 0.02, L / 13]} c={i % 2 ? '#2f8a3c' : '#38a047'} r={0.95} />))}
      <B p={[0, -0.02, 0]} s={[W + 14, 0.02, L + 16]} c="#7a4a32" r={0.95} />
      {line([0, 0.02, -L / 2], [W, 0.02, 0.12], 'g1')}{line([0, 0.02, L / 2], [W, 0.02, 0.12], 'g2')}
      {line([-W / 2, 0.02, 0], [0.12, 0.02, L], 's1')}{line([W / 2, 0.02, 0], [0.12, 0.02, L], 's2')}
      {line([0, 0.02, 0], [W, 0.02, 0.12], 'h')}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}><ringGeometry args={[4.5, 4.62, 64]} /><meshStandardMaterial color="#f4f4f4" /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          {line([0, 0.02, sd * (L / 2 - 8)], [20, 0.02, 0.12], 'pb' + sd)}{line([-10, 0.02, sd * (L / 2 - 4)], [0.12, 0.02, 8], 'pl' + sd)}{line([10, 0.02, sd * (L / 2 - 4)], [0.12, 0.02, 8], 'pr' + sd)}
          {line([0, 0.02, sd * (L / 2 - 3)], [9, 0.02, 0.12], 'gb' + sd)}
          {/* goal */}
          {[-3.6, 3.6].map((x) => (<mesh key={x} position={[x, 1.22, sd * L / 2]}><cylinderGeometry args={[0.07, 0.07, 2.44, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>))}
          <mesh position={[0, 2.44, sd * L / 2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 7.3, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <mesh position={[0, 1.22, sd * (L / 2 + 1)]}><boxGeometry args={[7.2, 2.4, 2]} /><meshStandardMaterial color="#ffffff" wireframe transparent opacity={0.5} /></mesh>
        </group>
      ))}
    </group>
  );
};

const Players: React.FC<{f: number; stopped?: boolean}> = ({f, stopped}) => (
  <group>
    {Array.from({length: 22}).map((_, i) => {
      const home = i < 11; const ph = i * 1.7;
      const bx = (hash(i, 9) - 0.5) * 26, bz = (hash(i, 10) - 0.5) * 36 + (home ? -4 : 4);
      const x = stopped ? (hash(i, 11) - 0.5) * 8 : bx + Math.sin(f / 40 + ph) * 3;
      const z = stopped ? -18 + hash(i, 12) * 6 : bz + Math.cos(f / 50 + ph) * 3;
      const shirt = i === 0 ? '#f2c500' : i === 11 ? '#1e88e5' : home ? '#f7f7f7' : '#c8102e';
      return (<group key={i} position={[x, 0, z]}>
        <mesh position={[0, 0.45, 0]}><boxGeometry args={[0.28, 0.5, 0.2]} /><meshStandardMaterial color={home && i !== 0 ? '#111' : shirt} /></mesh>
        <mesh position={[0, 1.05, 0]}><boxGeometry args={[0.44, 0.62, 0.26]} /><meshStandardMaterial color={shirt} /></mesh>
        <mesh position={[0, 1.55, 0]}><sphereGeometry args={[0.16, 10, 8]} /><meshStandardMaterial color={SKINS[i % 5]} /></mesh>
      </group>);
    })}
    {!stopped && <mesh position={[Math.sin(f / 30) * 8, 0.12, Math.cos(f / 45) * 10]}><sphereGeometry args={[0.12, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>}
  </group>
);

const Floodlight: React.FC<{p: V3; rotY: number}> = ({p, rotY}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[0, 14, 0]}><cylinderGeometry args={[0.35, 0.6, 28, 10]} /><meshStandardMaterial color="#9aa0a8" metalness={0.5} /></mesh>
    <mesh position={[0, 28.6, 0]} rotation={[0.5, 0, 0]}><boxGeometry args={[5, 2.6, 0.4]} /><meshStandardMaterial color="#dfe6ee" /></mesh>
    {Array.from({length: 12}).map((_, i) => (<mesh key={i} position={[-2 + (i % 4) * 1.33, 28.0 + Math.floor(i / 4) * 0.8, 0.35]} rotation={[0.5, 0, 0]}><circleGeometry args={[0.32, 14]} /><meshStandardMaterial color="#ffffff" emissive="#fffbe8" emissiveIntensity={3} /></mesh>))}
  </group>
);

export const Gas: React.FC<{f: number; lf: number; c: V3; spread?: number; n?: number}> = ({f, lf, c, spread = 6, n = 34}) => (
  <group>
    {Array.from({length: n}).map((_, i) => {
      const g = Math.min(1, lf / 50);
      const x = c[0] + (hash(i, 21) - 0.5) * spread * (0.4 + g), y = c[1] + hash(i, 22) * 2.5 * g + Math.sin(f / 20 + i) * 0.2, z = c[2] + (hash(i, 23) - 0.5) * spread * 0.6;
      const r = (0.5 + hash(i, 24) * 1.1) * (0.3 + g);
      return (<mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 12, 10]} /><meshStandardMaterial color={i % 3 ? '#f2efe6' : '#f6c48a'} transparent opacity={0.22 + 0.12 * hash(i, 25)} depthWrite={false} /></mesh>);
    })}
  </group>
);

const FlyingSeats: React.FC<{lf: number; from: V3}> = ({lf, from}) => (
  <group>
    {Array.from({length: 9}).map((_, i) => {
      const t0 = i * 9, t = (lf - t0) / 24; if (t < 0) return null;
      const tt = t % 1.6;
      const x = from[0] + (hash(i, 31) - 0.5) * 10 + (hash(i, 34) - 0.5) * 3 * tt;
      const y = from[1] + 3.5 * tt - 4.9 * tt * tt * 1.2;
      const z = from[2] + 4 * tt;
      if (y < 0.1) return null;
      return (<mesh key={i} position={[x, y, z]} rotation={[tt * 7 + i, tt * 5, tt * 3]}><boxGeometry args={[0.45, 0.4, 0.08]} /><meshStandardMaterial color="#1f5fb8" /></mesh>);
    })}
  </group>
);

export const Stadium: React.FC<{f: number; lf: number; fx: Record<string, any>; score: string}> = ({f, lf, fx, score}) => {
  const L = 52, W = 34;
  const north = useMemo(() => standSpots([0, 0, -L / 2 - 4], 'z', -1, 44, 18, (i, r, t) => (hash(i * 31 + r, 1) < 0.06 ? null : hash(i + r * 97, 2) < 0.55 ? '#141414' : '#f2f2f2'), 1), []);
  const south = useMemo(() => standSpots([0, 0, L / 2 + 4], 'z', 1, 44, 16, (i, r) => (hash(i * 13 + r, 3) < 0.25 ? null : hash(i + r * 7, 4) < 0.6 ? '#151515' : '#efefef'), 2), []);
  const east = useMemo(() => standSpots([W / 2 + 5, 0, 0], 'x', 1, 54, 14, (i, r) => (hash(i * 7 + r, 5) < 0.3 ? null : hash(i + r, 6) < 0.5 ? '#1a1a1a' : '#ececec'), 3), []);
  // west: tiny away section (red) far corner, empty buffer, then home fans
  const west = useMemo(() => standSpots([-W / 2 - 5, 0, 0], 'x', -1, 54, 14, (i, r, t) => (t > 0.78 ? (hash(i + r, 7) < 0.55 ? '#c8102e' : null) : t > 0.62 ? null : hash(i * 3 + r, 8) < 0.35 ? null : hash(i + r * 5, 9) < 0.55 ? '#161616' : '#f0f0f0'), 4), []);
  const policeLine = useMemo(() => Array.from({length: 26}).map((_, i): any => ({x: -20 + i * 1.6 + (hash(i, 41) - 0.5) * 0.3, y: 0, z: -L / 2 - 2.6, col: '#1b2540', skin: '#1b2438', ph: i, amp: 0, rotY: Math.PI, up: false})), []);
  const policeIn = useMemo(() => Array.from({length: 18}).map((_, i): any => ({x: -6 + (hash(i, 51) * 12), y: 0.55 + Math.floor(hash(i, 52) * 5) * 0.56, z: -L / 2 - 4.6 - Math.floor(hash(i, 52) * 5) * 0.82, col: '#1b2540', skin: '#1b2438', ph: i, amp: 0, rotY: 0, up: false})), []);
  const stopped = !!fx.stopped || !!fx.gas;
  return (
    <group>
      <Pitch />
      <Players f={f} stopped={stopped} />
      {/* advertising boards */}
      {[-1, 1].map((sd) => (<group key={sd}>
        <Banner p={[0, 0.5, sd * (L / 2 + 2.2)]} text="BATUMI  •  AVRUPA LİGİ  •  FAIR PLAY" w={40} h={1} bg="#0d2b6b" fg="#ffffff" rotY={sd > 0 ? Math.PI : 0} />
        <Banner p={[sd * (W / 2 + 2.6), 0.5, 0]} text="RESPECT  •  BATUMI ARENA  •  2026" w={50} h={1} bg="#ff6a00" fg="#111111" rotY={sd > 0 ? -Math.PI / 2 : Math.PI / 2} />
      </group>))}
      <StandShell o={[0, 0, -L / 2 - 4]} axis="z" sign={-1} len={44} rows={18} seat="#24324d" />
      <StandShell o={[0, 0, L / 2 + 4]} axis="z" sign={1} len={44} rows={16} seat="#24324d" />
      <StandShell o={[W / 2 + 5, 0, 0]} axis="x" sign={1} len={54} rows={14} seat="#1f5fb8" />
      <StandShell o={[-W / 2 - 5, 0, 0]} axis="x" sign={-1} len={54} rows={14} seat="#1f5fb8" />
      <Crowd spots={north} f={f} jump={fx.gas ? 0.3 : 1} />
      <Crowd spots={south} f={f} jump={0.6} />
      <Crowd spots={east} f={f} jump={0.4} />
      <Crowd spots={west} f={f} jump={0.4} />
      <Crowd spots={policeLine} f={f} jump={0} />
      {fx.gas && <Crowd spots={policeIn} f={f} jump={0} />}
      {/* riot shields in front of the police line */}
      {policeLine.map((s: any, i: number) => (<mesh key={i} position={[s.x, 0.7, s.z + 0.3]}><boxGeometry args={[0.6, 1.0, 0.04]} /><meshStandardMaterial color="#cfe3f5" transparent opacity={0.45} /></mesh>))}
      {/* flags waving in the north stand */}
      {(fx.flag || fx.banner || fx.gas) && [[-14, 'pal'], [-8, 'tr'], [-3, 'pal'], [3, 'bjk'], [8, 'pal'], [14, 'tr'], [18, 'pal']].map(([x, k], i) => (
        <Flag3D key={i} p={[x as number, 4.6 + (i % 3) * 1.4, -L / 2 - 6 - (i % 3) * 2.5]} kind={k as string} f={f} ph={i * 1.3} w={2.2} h={1.4} />
      ))}
      {fx.flag && <Flag3D p={[-1.5, 7.2, -L / 2 - 9]} kind="pal" f={f} w={6} h={3.6} ph={0.4} />}
      {fx.banner && <Banner p={[0, 2.8, -L / 2 - 4.9]} text="FREEDOM FOR PALESTINE" w={24} h={2.2} bg="#111111" fg="#ffffff" f={f} />}
      {fx.gas && <Gas f={f} lf={lf} c={[0, 2.5, -L / 2 - 5]} spread={16} n={40} />}
      {fx.seats && <FlyingSeats lf={lf} from={[0, 4, -L / 2 - 6]} />}
      {/* scoreboard on the south roof */}
      <Banner p={[0, 15.5, L / 2 + 12]} text={score} w={14} h={3} bg="#050505" fg="#ffd400" rotY={Math.PI} />
      <Floodlight p={[-W / 2 - 16, 0, -L / 2 - 14]} rotY={Math.PI / 4} />
      <Floodlight p={[W / 2 + 16, 0, -L / 2 - 14]} rotY={-Math.PI / 4} />
      <Floodlight p={[-W / 2 - 16, 0, L / 2 + 14]} rotY={Math.PI * 0.75} />
      <Floodlight p={[W / 2 + 16, 0, L / 2 + 14]} rotY={-Math.PI * 0.75} />
      {/* Batumi skyline + mountains beyond the stadium */}
      {Array.from({length: 14}).map((_, i) => (<mesh key={i} position={[-70 + i * 11, 8 + hash(i, 61) * 14, -95]}><boxGeometry args={[7, 16 + hash(i, 61) * 28, 6]} /><meshStandardMaterial color="#1b2238" emissive="#ffcf7a" emissiveIntensity={0.06} /></mesh>))}
      {Array.from({length: 6}).map((_, i) => (<mesh key={'m' + i} position={[-90 + i * 36, 0, -140]}><coneGeometry args={[30, 40 + hash(i, 62) * 20, 5]} /><meshStandardMaterial color="#141a2c" /></mesh>))}
    </group>
  );
};

/* ---------- outside the stadium: gate, barriers, police vans, queue ---------- */
export const Gate: React.FC<{f: number}> = ({f}) => {
  const queue = useMemo(() => Array.from({length: 120}).map((_, i): Spot => ({x: (hash(i, 71) - 0.5) * 16, y: 0, z: 1 + hash(i, 72) * 8, col: hash(i, 73) < 0.55 ? '#141414' : '#f0f0f0', skin: SKINS[i % 5], ph: hash(i, 74) * 6, amp: 0.3, rotY: Math.PI, up: hash(i, 75) > 0.8})), []);
  const blink = Math.floor(f / 6) % 2;
  return (
    <group>
      <B p={[0, -0.05, 2]} s={[60, 0.1, 40]} c="#3a3e46" r={0.95} />
      {/* stadium facade */}
      <B p={[0, 6, -4]} s={[40, 12, 1]} c="#c9ced6" r={0.6} />
      {Array.from({length: 16}).map((_, i) => (<B key={i} p={[-19 + i * 2.5, 6, -3.4]} s={[0.25, 12, 0.3]} c="#8f96a0" m={0.3} />))}
      {Array.from({length: 7}).map((_, i) => (<mesh key={'w' + i} position={[-15 + i * 5, 9, -3.45]}><planeGeometry args={[3.6, 2.2]} /><meshStandardMaterial color="#ffe9b0" emissive="#ffd98a" emissiveIntensity={0.6} /></mesh>))}
      <Banner p={[0, 12.8, -3.3]} text="BATUMI ARENA" w={16} h={2} bg="#0d2b6b" fg="#ffffff" />
      {/* gate opening + turnstiles */}
      <B p={[0, 2, -3.45]} s={[8, 4, 0.2]} c="#151515" />
      {Array.from({length: 5}).map((_, i) => (<group key={'t' + i}><B p={[-3.2 + i * 1.6, 0.55, -2.6]} s={[0.4, 1.1, 0.8]} c="#a8adb5" m={0.6} r={0.3} /><B p={[-2.6 + i * 1.6, 0.9, -2.6]} s={[0.8, 0.06, 0.06]} c="#e0e0e0" m={0.8} /></group>))}
      {/* steel barriers */}
      {Array.from({length: 10}).map((_, i) => (<group key={'b' + i}>
        <B p={[-11 + i * 2.4, 0.55, 0]} s={[2.2, 0.06, 0.06]} c="#cfd3d8" m={0.7} />
        <B p={[-11 + i * 2.4, 0.95, 0]} s={[2.2, 0.06, 0.06]} c="#cfd3d8" m={0.7} />
        {[-1, 1].map((s) => (<B key={s} p={[-11 + i * 2.4 + s * 1.05, 0.5, 0]} s={[0.06, 1.0, 0.06]} c="#cfd3d8" m={0.7} />))}
      </group>))}
      {/* police vans with flashing lights */}
      {[-14, 13].map((x, i) => (<group key={'v' + i} position={[x, 0, 3]} rotation={[0, i ? -0.3 : 0.3, 0]}>
        <B p={[0, 1.2, 0]} s={[2.2, 2.0, 5]} c="#f4f4f4" r={0.4} />
        <B p={[0, 1.3, 0]} s={[2.22, 0.4, 5.02]} c="#1b3c8c" />
        <B p={[0, 1.6, 2.5]} s={[2.0, 0.8, 0.05]} c="#2a3a4a" m={0.6} r={0.2} />
        {[-1, 1].map((s) => (<B key={s} p={[s * 0.5, 2.3, 1.5]} s={[0.6, 0.18, 0.3]} c={s * (blink ? 1 : -1) > 0 ? '#ff2030' : '#2060ff'} e={s * (blink ? 1 : -1) > 0 ? '#ff2030' : '#2060ff'} ei={2.5} />))}
        {[-1, 1].map((s) => [-1.6, 1.6].map((z) => (<mesh key={s + '' + z} position={[s * 1.1, 0.4, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.4, 0.4, 0.3, 16]} /><meshStandardMaterial color="#111" /></mesh>)))}
      </group>))}
      <Crowd spots={queue} f={f} jump={0.4} />
      {/* street lamps */}
      {[-18, -6, 6, 18].map((x) => (<group key={'l' + x}><mesh position={[x, 3, 8]}><cylinderGeometry args={[0.08, 0.1, 6, 8]} /><meshStandardMaterial color="#555" /></mesh><mesh position={[x, 6.1, 8]}><sphereGeometry args={[0.3, 12, 10]} /><meshStandardMaterial color="#fff2c8" emissive="#ffd98a" emissiveIntensity={2} /></mesh></group>))}
      {/* palm trees (Batumi seafront) */}
      {[-22, 22].map((x) => (<group key={'p' + x} position={[x, 0, -1]}><mesh position={[0, 3, 0]}><cylinderGeometry args={[0.2, 0.3, 6, 8]} /><meshStandardMaterial color="#6b4a2a" /></mesh>
        {Array.from({length: 7}).map((_, i) => (<mesh key={i} position={[Math.cos(i) * 1.2, 6, Math.sin(i) * 1.2]} rotation={[Math.sin(i) * 0.6, i, Math.cos(i) * 0.6]}><boxGeometry args={[2.6, 0.06, 0.5]} /><meshStandardMaterial color="#2f6b2a" /></mesh>))}</group>))}
      <Floodlight p={[-12, 0, -16]} rotY={0} />
      <Floodlight p={[12, 0, -16]} rotY={0} />
    </group>
  );
};

/* ---------- march through Batumi streets ---------- */
export const MarchCrowd: React.FC<{f: number}> = ({f}) => {
  const spots = useMemo(() => Array.from({length: 90}).map((_, i): Spot => ({x: -12 + hash(i, 81) * 24, y: 0.14, z: 0.6 + hash(i, 82) * 2.2, col: hash(i, 83) < 0.6 ? '#141414' : '#f0f0f0', skin: SKINS[i % 5], ph: hash(i, 84) * 6, amp: 0.5, rotY: -Math.PI / 2 + 0.6, up: hash(i, 85) > 0.6})), []);
  const moved = spots.map((s) => ({...s, x: ((s.x + 12 + f * 0.02) % 24) - 12}));
  return (
    <group>
      <Crowd spots={moved} f={f} jump={0.8} scale={0.9} />
      {[[-8, 'pal'], [-4, 'tr'], [1, 'pal'], [5, 'bjk'], [9, 'tr']].map(([x, k], i) => (
        <Flag3D key={i} p={[(((x as number) + 12 + f * 0.02) % 24) - 12, 2.6, 1.0 + (i % 2) * 0.8]} kind={k as string} f={f} ph={i} w={1.3} h={0.85} />
      ))}
    </group>
  );
};
