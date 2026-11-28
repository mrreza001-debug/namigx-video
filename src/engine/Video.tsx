import React, {useEffect} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {basePose, Look, Pose} from './Character';
import {Person2D, base2D, Pose2D} from './Person2D';
import {Home, Street, Classroom, Cat, Dog, Birds, Sea, Vacuum} from './Sets';
import {Stadium, Gate, MarchCrowd, Gas} from './Stadium';
import {CartoonPerson} from './Cartoon';
import {pickExpression} from './Expressions';
import * as THREE from 'three';

export type Line = {s: number; e: number; set: string; cam: string; act: Record<string, string>; fx?: Record<string, boolean>; text: string; ab?: {a: string; b: string}; card?: {tag: string; big: string; sub: string}; clock?: string};
export type Timeline = {audio: string; fps: number; total: number; lines: Line[]; words: {s: number; e: number; w: string}[]; env: number[]; looks: Record<string, Look>; recap?: string};

const ease = (t: number) => t * t * (3 - 2 * t);

const poseFor = (act: string, lf: number, mouth: number, f: number): {pose: Pose; dx: number; dy: number; yaw: number} => {
  const p = basePose();
  const blinkCycle = f % 110;
  p.blink = blinkCycle < 4 ? 1 - Math.abs(blinkCycle - 2) / 2 : 0;
  p.bob = Math.sin(f / 18) * 0.006;
  p.lArmZ += Math.sin(f / 18) * 0.02; p.rArmZ -= Math.sin(f / 18) * 0.02;
  let dx = 0, dy = 0, yaw = 0;
  const talking = ['talk', 'argue', 'phone', 'shock', 'think', 'point', 'smileAwkward', 'laugh', 'walkIn', 'climb'].includes(act);
  if (talking) p.mouth = mouth;
  if (act === 'talk' || act === 'argue') {
    p.rArmX = -0.5 - Math.sin(f / 7) * 0.25; p.rElbow = -0.9; p.rArmZ = 0.25;
    p.headYaw = Math.sin(f / 23) * 0.15; p.brow = act === 'argue' ? -0.8 : 0.3;
    if (act === 'argue') { p.lArmX = -0.6 - Math.sin(f / 5) * 0.3; p.lElbow = -1.0; p.torsoLean = 0.08; p.smile = -0.3; }
  }
  if (act === 'shock') {
    const k = Math.min(1, lf / 8);
    p.lArmX = -1.2 * k; p.rArmX = -1.2 * k; p.lElbow = -1.4 * k; p.rElbow = -1.4 * k; p.lArmZ = -0.5 * k; p.rArmZ = 0.5 * k;
    p.brow = 1; p.mouth = Math.max(mouth, 0.6 * k); dy = Math.max(0, Math.sin(Math.min(lf, 12) / 12 * Math.PI)) * 0.15; p.smile = -0.4; p.torsoLean = -0.08;
  }
  if (act === 'laugh') {
    p.torsoLean = 0.15 + Math.sin(f / 3) * 0.06; p.lArmX = -0.4; p.lElbow = -1.6; p.rArmX = -0.4; p.rElbow = -1.6;
    p.mouth = Math.max(mouth, 0.5 + Math.sin(f / 2.5) * 0.2); p.smile = 1; p.blink = 0.7; p.headPitch = -0.2;
  }
  if (act === 'point') { p.rArmX = -1.5; p.rElbow = -0.1; p.headPitch = -0.15; p.brow = 0.6; p.smile = 0.8; }
  if (act === 'phone') { p.rArmX = -0.6; p.rElbow = -2.4; p.rArmZ = 0.35; p.headYaw = 0.2; p.brow = 0.5; }
  if (act === 'think') { p.rArmX = -0.5; p.rElbow = -2.2; p.rArmZ = 0.2; p.headPitch = -0.15; p.headYaw = Math.sin(f / 30) * 0.3; p.brow = 0.4; p.smile = 0; }
  if (act === 'smileAwkward') { p.smile = 1; p.brow = 0.8; p.lArmX = -0.3; p.lElbow = -1.2; p.headYaw = Math.sin(f / 15) * 0.1; }
  if (act === 'walkIn') {
    const t = Math.min(1, lf / 60); dx = (1 - ease(t)) * -2.2; yaw = t < 1 ? Math.PI / 2 : 0;
    if (t < 1) { const w = Math.sin(f / 4); p.lLeg = w * 0.5; p.rLeg = -w * 0.5; p.lKnee = Math.max(0, -w) * 0.6; p.rKnee = Math.max(0, w) * 0.6; p.lArmX = -w * 0.4; p.rArmX = w * 0.4; p.bob = Math.abs(w) * 0.03; }
  }
  if (act === 'climb') {
    const w = Math.sin(f / 5); p.lArmX = -2.6 + w * 0.3; p.rArmX = -2.6 - w * 0.3; p.lElbow = -0.4; p.rElbow = -0.4; p.lLeg = -0.6 + w * 0.4; p.lKnee = 1.0; dy = 0.2 + Math.max(0, Math.sin(f / 10)) * 0.1;
  }
  return {pose: p, dx, dy, yaw};
};


const pose2DFor = (act: string, lf: number, mouth: number, f: number): {p: Pose2D; dx: number; dy: number} => {
  const p = base2D();
  const bc = f % 110; p.blink = bc < 4 ? 1 - Math.abs(bc - 2) / 2 : 0;
  p.bob = Math.sin(f / 18) * 1.5; p.lSh += Math.sin(f / 18) * 2; p.rSh += Math.sin(f / 18) * 2;
  let dx = 0, dy = 0;
  const talk = ['talk', 'argue', 'phone', 'shock', 'think', 'point', 'smileAwkward', 'laugh', 'walkIn', 'climb', 'cry', 'shy', 'scary', 'scared', 'happy', 'sad', 'angry'].includes(act);
  if (talk) p.mouth = mouth;
  if (act === 'talk' || act === 'argue') { p.rSh = 30 + Math.sin(f / 7) * 12; p.rEl = 70 + Math.sin(f / 9) * 15; p.tilt = Math.sin(f / 23) * 4; p.turn = Math.sin(f / 31) * 0.5; p.brow = act === 'argue' ? -1 : 0.4;
    if (act === 'argue') { p.lSh = 40 + Math.sin(f / 5) * 15; p.lEl = 60; p.lean = 3; p.smile = -0.6; } }
  if (act === 'shock') { const k = Math.min(1, lf / 6); p.lSh = 150 * k; p.rSh = 150 * k; p.lEl = 30 * k; p.rEl = 30 * k; p.brow = 1.2; p.mouth = Math.max(mouth, 0.7 * k); p.smile = -0.5; dy = -Math.max(0, Math.sin(Math.min(lf, 10) / 10 * Math.PI)) * 30; }
  if (act === 'laugh') { p.lean = Math.sin(f / 3) * 3; p.lSh = 25; p.lEl = 110; p.rSh = 25; p.rEl = 110; p.mouth = Math.max(mouth, 0.55 + Math.sin(f / 2.5) * 0.2); p.smile = 1.4; p.blink = 0.75; p.tilt = Math.sin(f / 4) * 5; }
  if (act === 'point') { p.rSh = 95; p.rEl = 0; p.brow = 0.8; p.smile = 0.9; p.turn = 0.6; }
  if (act === 'phone') { p.rSh = 20; p.rEl = 150; p.tilt = 6; p.brow = 0.6; p.turn = 0.4; }
  if (act === 'think') { p.rSh = 15; p.rEl = 140; p.lSh = 10; p.lEl = 70; p.tilt = -6 + Math.sin(f / 30) * 3; p.turn = Math.sin(f / 30) * 0.8; p.brow = 0.7; p.smile = 0; }
  if (act === 'smileAwkward') { p.smile = 1.3; p.brow = 1; p.lSh = 20; p.lEl = 120; p.tilt = Math.sin(f / 15) * 3; }
  if (act === 'walkIn') { const t = Math.min(1, lf / 48); dx = (1 - t * t * (3 - 2 * t)) * -0.35; if (t < 1) { const w = Math.sin(f / 3.5); p.lHip = w * 12; p.rHip = -w * 12; p.lKnee = Math.max(0, -w) * 18; p.rKnee = Math.max(0, w) * 18; p.lSh = 6 + w * 10; p.rSh = 6 - w * 10; p.bob = Math.abs(w) * 5; } }
  if (act === 'cheer') { const w = Math.sin(f / 4); p.rSh = 158 + w * 10; p.rEl = 12 + w * 6; p.lSh = 140 - w * 12; p.lEl = 25; p.mouth = 0.35 + Math.abs(Math.sin(f / 5)) * 0.4; p.smile = 0.5; p.brow = 0.2; p.bob = -Math.abs(Math.sin(f / 6)) * 10; p.tilt = w * 3; }
  if (act === 'police') { const w = Math.sin(f / 5); p.rSh = 70 + w * 12; p.rEl = 25 + Math.max(0, w) * 35; p.lSh = 45; p.lEl = 70; p.brow = -1.1; p.smile = -0.6; p.lean = 4; p.tilt = -2; dx = -Math.min(1, lf / 40) * 0.05; const st = Math.sin(f / 4); p.lHip = st * 6; p.rHip = -st * 6; }
  if (act === 'cry') { p.rSh = 25; p.rEl = 140; p.lSh = 25; p.lEl = 140; p.tilt = 6; p.bob = Math.sin(f / 3) * 2; }
  if (act === 'shy') { p.lSh = 12; p.lEl = 60; p.rSh = 12; p.rEl = 60; p.tilt = -8; p.turn = -0.6; }
  if (act === 'scary') { p.lSh = 130 + Math.sin(f / 4) * 10; p.rSh = 130 + Math.cos(f / 4) * 10; p.lEl = 40; p.rEl = 40; p.lean = 4; dy = -Math.abs(Math.sin(f / 10)) * 10; }
  if (act === 'scared') { p.lSh = 35; p.lEl = 120; p.rSh = 35; p.rEl = 120; p.lean = -4; }
  if (act === 'happy') { p.lSh = 120 + Math.sin(f / 4) * 15; p.rSh = 120 - Math.sin(f / 4) * 15; p.lEl = 20; p.rEl = 20; p.bob = -Math.abs(Math.sin(f / 5)) * 12; }
  if (act === 'sad') { p.lSh = 4; p.rSh = 4; p.tilt = 8; p.lean = 3; }
  if (act === 'angry') { p.lSh = 40; p.lEl = 90; p.rSh = 40 + Math.sin(f / 4) * 15; p.rEl = 90; p.lean = 4; }
  (p as any).wave = f / 3;
  if (act === 'climb') { const w = Math.sin(f / 5); p.lSh = 165 + w * 8; p.rSh = 165 - w * 8; p.lEl = 10; p.rEl = 10; p.lHip = -20 + w * 10; p.lKnee = 40; dy = -20 - Math.max(0, Math.sin(f / 10)) * 15; }
  return {p, dx, dy};
};

// screen layout per set/camera: x (0..1), feet y (0..1), height (0..1 of frame), flip (face left)
const L2D: Record<string, Record<string, Record<string, {x: number; y: number; h: number; flip?: boolean}>>> = {
  home: {wide: {murat: {x: 0.33, y: 0.8, h: 0.42}, baba: {x: 0.68, y: 0.79, h: 0.41, flip: true}},
    baba: {baba: {x: 0.55, y: 0.98, h: 0.7, flip: true}, murat: {x: 0.08, y: 0.98, h: 0.66}},
    murat: {murat: {x: 0.45, y: 0.98, h: 0.7}, baba: {x: 0.95, y: 0.98, h: 0.66, flip: true}},
    tv: {murat: {x: 0.22, y: 0.9, h: 0.5}, baba: {x: 0.08, y: 0.92, h: 0.5}},
    floor: {murat: {x: 0.8, y: 0.86, h: 0.48, flip: true}, baba: {x: 0.88, y: 0.88, h: 0.48, flip: true}}},
  school: {wide: {a: {x: 0.3, y: 0.82, h: 0.4}, b: {x: 0.7, y: 0.8, h: 0.42, flip: true}, c: {x: 0.5, y: 0.86, h: 0.36}},
    board: {a: {x: 0.68, y: 0.95, h: 0.62, flip: true}, b: {x: 0.2, y: 0.97, h: 0.55}},
    desk: {a: {x: 0.45, y: 0.99, h: 0.68}, b: {x: 0.9, y: 0.97, h: 0.6, flip: true}},
    door: {a: {x: 0.5, y: 0.88, h: 0.5}, b: {x: 0.2, y: 0.9, h: 0.48}}},
  stadium: {stand: {a: {x: 0.3, y: 0.97, h: 0.58}, b: {x: 0.76, y: 0.98, h: 0.62, flip: true}, c: {x: 0.56, y: 0.99, h: 0.5}},
    pitch: {p1: {x: 0.3, y: 0.94, h: 0.6}, p2: {x: 0.72, y: 0.94, h: 0.6, flip: true}},
    calm: {p1: {x: 0.3, y: 0.96, h: 0.58}, p3: {x: 0.72, y: 0.96, h: 0.58, flip: true}},
    gate: {a: {x: 0.32, y: 0.95, h: 0.6}, b: {x: 0.74, y: 0.96, h: 0.62, flip: true}}},
  street: {door: {murat: {x: 0.48, y: 0.86, h: 0.52}, baba: {x: 0.76, y: 0.87, h: 0.5, flip: true}},
    medium: {murat: {x: 0.36, y: 0.92, h: 0.6}, baba: {x: 0.75, y: 0.92, h: 0.58, flip: true}, c: {x: 0.72, y: 0.93, h: 0.57}, b: {x: 0.78, y: 0.93, h: 0.62, flip: true}},
    murat: {murat: {x: 0.5, y: 0.99, h: 0.72}, baba: {x: 0.95, y: 0.99, h: 0.68, flip: true}},
    wide: {murat: {x: 0.42, y: 0.78, h: 0.3}, baba: {x: 0.6, y: 0.78, h: 0.29, flip: true}}},
};

const CAMS: Record<string, Record<string, {pos: [number, number, number]; look: [number, number, number]}>> = {
  home: {wide: {pos: [0.6, 2.3, 6.8], look: [0, 1.2, -1]}, baba: {pos: [1.6, 1.75, 3.2], look: [0.9, 1.45, -0.6]}, murat: {pos: [-1.2, 1.75, 3.0], look: [-0.7, 1.45, -0.4]}, tv: {pos: [1.2, 1.9, 4.8], look: [2.4, 1.3, -2]}, floor: {pos: [-0.6, 1.4, 3.6], look: [-1.2, 0.5, -1.8]}},
  school: {wide: {pos: [0, 2.4, 6.5], look: [0, 1.3, -1]}, board: {pos: [0.8, 1.8, 3.2], look: [0.4, 1.8, -3.5]}, desk: {pos: [-1.2, 1.6, 3.0], look: [-0.6, 1.0, -0.5]}, door: {pos: [2.5, 1.8, 4.5], look: [2.0, 1.4, -1]}},
  stadium: {stand: {a: {x: 0.3, y: 0.97, h: 0.58}, b: {x: 0.76, y: 0.98, h: 0.62, flip: true}, c: {x: 0.56, y: 0.99, h: 0.5}},
    pitch: {p1: {x: 0.3, y: 0.94, h: 0.6}, p2: {x: 0.72, y: 0.94, h: 0.6, flip: true}},
    calm: {p1: {x: 0.3, y: 0.96, h: 0.58}, p3: {x: 0.72, y: 0.96, h: 0.58, flip: true}},
    gate: {a: {x: 0.32, y: 0.95, h: 0.6}, b: {x: 0.74, y: 0.96, h: 0.62, flip: true}}},
  stadium: {wide: {pos: [26, 20, 36], look: [0, 1, -8]}, stand: {pos: [0, 5.2, -15], look: [0, 6.5, -36]}, pitch: {pos: [0, 1.7, 2], look: [0, 1.6, -12]}, calm: {pos: [0, 1.9, -19], look: [0, 4, -34]}, news: {pos: [-22, 14, 30], look: [0, 2, -10]}, gate: {pos: [0, 1.8, 9], look: [0, 3, -4]}},
  street: {door: {pos: [0.3, 1.75, 4.6], look: [0.1, 1.25, -0.4]}, medium: {pos: [-0.3, 1.7, 3.6], look: [-0.1, 1.35, 0.4]}, murat: {pos: [0.2, 1.75, 2.8], look: [-0.1, 1.5, 0.6]}, wide: {pos: [0.8, 2.6, 8.5], look: [0, 1.5, 0]}},
};

// stickman-video-director inspired looks, done in code: B6 warm painted comedy, B4 stark thriller light, B2 soft colorful
const GRADE: Record<string, {filter: string; overlay: string}> = {
  b6: {filter: 'saturate(1.12) contrast(1.05)', overlay: 'radial-gradient(circle at 50% 40%, rgba(255,214,150,0.10), rgba(120,60,20,0.22) 100%)'},
  b4: {filter: 'contrast(1.28) saturate(0.72) brightness(0.92)', overlay: 'radial-gradient(circle at 50% 42%, rgba(0,0,0,0) 30%, rgba(0,8,20,0.72) 100%)'},
  b2: {filter: 'saturate(1.18) brightness(1.04)', overlay: 'linear-gradient(180deg, rgba(255,236,200,0.10), rgba(255,190,200,0.10))'},
};

const camDz = (f: number) => 0.22 * Math.sin(f / 380);

// Places cartoon characters on the 3D floor: projects a 1.55 m tall person through the same camera,
// so characters keep believable sizes next to furniture and stand on the floor in every shot.
const FLOOR: Record<string, number> = {home: 0, street: 0.14, school: 0};
const placeActors = (cam: {pos: [number, number, number]; look: [number, number, number]}, set: string, f: number, W: number, H: number, n: number) => {
  const c = new THREE.PerspectiveCamera(42, W / H, 0.1, 320);
  c.position.set(cam.pos[0] + Math.sin(f / 70) * 0.12, cam.pos[1] + Math.sin(f / 90) * 0.04, cam.pos[2] - camDz(f));
  c.lookAt(cam.look[0], cam.look[1], cam.look[2]); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const fy = FLOOR[set] ?? 0;
  const dir = new THREE.Vector3(cam.look[0] - cam.pos[0], 0, cam.look[2] - cam.pos[2]).normalize();
  const right = new THREE.Vector3(-dir.z, 0, dir.x);
  const proj = (v: THREE.Vector3) => { const q = v.clone().project(c); return {x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H}; };
  const target = n >= 3 ? 0.42 : 0.5;
  let base = new THREE.Vector3(), hpx = 0, feet = 0;
  for (let d = 1.6; d < 12; d += 0.1) {
    base = new THREE.Vector3(c.position.x, fy, c.position.z).addScaledVector(dir, d);
    const a = proj(base), b = proj(base.clone().setY(fy + 1.55));
    hpx = a.y - b.y; feet = a.y;
    if (hpx <= target * H && feet <= 0.84 * H) break;
  }
  const spread = n === 1 ? [0] : n === 2 ? [-0.55, 0.55] : [-0.85, 0.85, 0];
  // horizontal spacing in screen terms: two actors ~40% of the width apart, never off-screen
  const c0 = proj(base), c1 = proj(base.clone().addScaledVector(right, 1));
  const pxPerM = Math.max(1, Math.abs(c1.x - c0.x));
  const gap = (n >= 3 ? 0.36 : 0.42) * W;
  return spread.map((o) => {
    const meters = o === 0 ? 0 : Math.sign(o) * (n >= 3 ? gap : gap / 2) / pxPerM;
    const w = base.clone().addScaledVector(right, meters);
    const a = proj(w), b = proj(w.clone().setY(fy + 1.55));
    const hh = (a.y - b.y) * 1.05;
    const x = Math.min(W * 0.8, Math.max(W * 0.2, W / 2 + (a.x - c0.x) + (c0.x - W / 2) * 0.3));
    return {x, y: a.y, h: hh, flip: o > 0};
  });
};

const Cam: React.FC<{pos: [number, number, number]; look: [number, number, number]; f: number}> = ({pos, look, f}) => {
  const {camera} = useThree();
  const drift = Math.sin(f / 70) * 0.12;
  camera.position.set(pos[0] + drift, pos[1] + Math.sin(f / 90) * 0.04, pos[2] - camDz(f));
  camera.lookAt(look[0], look[1], look[2]);
  camera.updateProjectionMatrix();
  return null;
};

const Subs: React.FC<{words: Timeline['words']; t: number}> = ({words, t}) => {
  if (!words.length || t > words[words.length - 1].e + 0.3) return null;
  let idx = words.findIndex((w) => t >= w.s && t < w.e);
  if (idx < 0) { idx = words.findIndex((w) => w.s > t) - 1; if (idx < 0) return null; }
  const start = Math.floor(idx / 4) * 4;
  const chunk = words.slice(start, start + 4);
  const lineOf = (ws: typeof chunk) => ws.map((w, i) => {
    const gi = start + chunk.indexOf(w);
    const on = gi === idx && t >= w.s && t < w.e + 0.05;
    return (
      <span key={i} style={{display: 'inline-block', margin: '0 0.3em', fontFamily: 'DejaVu Sans, sans-serif', fontWeight: 900, fontSize: 40, lineHeight: '52px', height: 52,
        color: on ? '#FFD400' : '#FFFFFF', WebkitTextStroke: '2.5px #000000', textShadow: '0 4px 10px rgba(0,0,0,.85)',
        transform: `scale(${on ? 1.12 : 1})`, transformOrigin: 'center center', verticalAlign: 'middle'}}>{w.w}</span>
    );
  });
  const total = chunk.reduce((a, w) => a + w.w.length, 0);
  const rows = total > 20 ? [chunk.slice(0, 2), chunk.slice(2)] : [chunk];
  return (
    <div style={{position: 'absolute', bottom: '3.5%', left: 0, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
      {rows.filter((r) => r.length).map((r, ri) => (<div key={ri} style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: 56, whiteSpace: 'nowrap'}}>{lineOf(r)}</div>))}
    </div>
  );
};

export const StoryVideo: React.FC<Timeline> = (tl) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const line = tl.lines.find((l) => t >= l.s && t < l.e) ?? tl.lines[tl.lines.length - 1];
  const lf = Math.max(0, f - Math.round(line.s * fps));
  const mouth = Math.min(1, (tl.env[f] ?? 0) * 1.4);
  const fx = line.fx ?? {};
  const night = !!fx.night || line.set === 'stadium';
  const cam = (CAMS[line.set] ?? CAMS.home)[line.cam] ?? Object.values(CAMS[line.set] ?? CAMS.home)[0];
  const flick = fx.lightsFlicker && lf > 40 ? true : false;
  const speakerActor = (line as any).speaker ?? Object.keys(line.act).find((k) => ['talk', 'argue', 'phone', 'shock', 'think', 'point', 'smileAwkward', 'walkIn', 'climb', 'cry', 'shy', 'scary', 'scared', 'happy', 'sad', 'angry', 'laugh'].includes(line.act[k]));

  const actors: Record<string, [number, number, number]> = line.set === 'home' ? {murat: [-0.8, 0, -0.3], baba: [1.0, 0, -0.6]} : {murat: [0, 0.14, 0.9], baba: [1.5, 0.14, 1.2]};
  const yaws: Record<string, number> = line.set === 'home' ? {murat: 0.35, baba: -0.35} : {murat: 0, baba: -0.3};
  const vacT = lf / fps;
  const flash = interpolate(lf, [0, 4], [0.5, 0], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: night ? '#0b1430' : '#9cc9f0', filter: GRADE[(tl as any).grade]?.filter, transform: (fx.gas || fx.seats) ? `translate(${Math.sin(f * 1.7) * 4}px,${Math.cos(f * 2.3) * 3}px)` : undefined}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 42, near: 0.1, far: 320, position: cam.pos}}>
        <Cam pos={cam.pos} look={cam.look} f={f} />
        <color attach="background" args={[night ? '#0b1430' : (line.set === 'home' ? '#e9dcc2' : '#9cc9f0')]} />
        <fog attach="fog" args={[night ? '#0b1430' : '#bcd8f0', line.set === 'stadium' ? 70 : 18, line.set === 'stadium' ? 260 : 60]} />
        <ambientLight intensity={night ? 0.35 : (flick ? 0.12 : 0.55)} />
        <hemisphereLight args={[night ? '#3a4a80' : '#ffffff', '#5a4630', night ? 0.4 : 0.6]} />
        <directionalLight position={[4, 9, 6]} intensity={night ? 0.25 : (flick ? 0.1 : 1.1)} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
        {line.set === 'stadium' && <pointLight position={[0, 30, -20]} intensity={1.2} distance={120} decay={0.6} />}
        {line.set === 'stadium' && <directionalLight position={[-20, 30, 25]} intensity={1.0} />}
        {line.set === 'stadium' ? (line.cam === 'gate' ? <Gate f={f} /> : <Stadium f={f} lf={lf} fx={fx as any} score={fx.score ? 'BJK 2 - 1 HBS' : 'BJK 0 - 0 HBS'} />) : line.set === 'school' ? (<group><Classroom f={f} /><Birds f={f} y={6} z={-12} /></group>) : line.set === 'home' ? (
          <group>
            <Home f={f} lightsOff={flick} tvOn={!!fx.tvOn} speakerGlow={!!fx.speakerGlow} theme={(fx as any).room ?? (tl as any).room ?? 'b'} />
            {!fx.vacuumChase && <Cat p={[-4.0, 0.76, 2.4]} rotY={0.5} f={f} />}
            {fx.vacuumChase && (() => {
              const a = vacT * 2.2;
              const cx = Math.cos(a) * 1.3 - 0.4, cz = Math.sin(a) * 0.9 - 1.0;
              const jumped = vacT > 2.2;
              return (<group>
                <Vacuum p={[cx, 0, cz]} rotY={-a} />
                <Cat p={jumped ? [-1.6, 1.12, -3.0] : [Math.cos(a + 0.7) * 1.3 - 0.4, 0, Math.sin(a + 0.7) * 0.9 - 1.0]} rotY={jumped ? 0 : -a - 1.6} f={f} sleeping={false} />
              </group>);
            })()}
            {!fx.vacuumChase && <Vacuum p={[3.0, 0, 0.6]} rotY={0.4} />}
          </group>
        ) : (
          <group>
            <Street f={f} night={night} speakerGlow={!!fx.speakerGlow} />
            {fx.march && <MarchCrowd f={f} />}
            {fx.gas && <Gas f={f} lf={lf} c={[0.5, 0.6, 1.4]} spread={6} n={26} />}
            <Sea f={f} night={night} z={-22} />
            <Dog f={f} z={5.2} y={0} speed={0.06} range={22} />
            <Birds f={f} y={night ? 7 : 6} z={-10} />
            <Cat p={[-2.6, 0.5, 2.6]} rotY={0.3} f={f} color="#2b2b2b" />
            {night && <mesh position={[6, 9, -25]}><sphereGeometry args={[1.2, 24, 16]} /><meshBasicMaterial color="#fff6d6" /></mesh>}
          </group>
        )}
      </ThreeCanvas>
      {GRADE[(tl as any).grade] && <AbsoluteFill style={{background: GRADE[(tl as any).grade].overlay, pointerEvents: 'none'}} />}
      {(fx as any).dark && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.88) 55%, rgba(0,0,0,0.97) 100%)'}} />}
      {(fx as any).redFlash && lf < 60 && <AbsoluteFill style={{background: `rgba(160,0,20,${0.2 * Math.max(0, Math.sin(lf / 9))})`}} />}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', left: 0, top: 0}}>
        {Object.keys(line.act).map((id, si) => {
          const act = line.act[id];
          const lays = Object.values((L2D[line.set] ?? L2D.home)[line.cam] ?? {});
          const named = ((L2D[line.set] ?? L2D.home)[line.cam] ?? {})[id];
          const lay = named ?? lays[si];
          if (!act || !tl.looks[id] || !lay) return null;
          const {p, dx, dy} = pose2DFor(act, lf, id === speakerActor ? mouth : 0, f);
          const lk: any = tl.looks[id];
          if (lk.style === 'cartoon' || lk.style === 'stickman') {
            const ids = Object.keys(line.act).filter((k) => line.act[k] && tl.looks[k]);
            const slot = line.set !== 'stadium' ? placeActors(cam, line.set, f, width, height, ids.length)[ids.indexOf(id)] : null;
            const hh = slot ? slot.h : lay.h * height * 0.8;
            const xx = slot ? slot.x + dx * width : (lay.x + dx) * width;
            const yy = slot ? slot.y : Math.min(lay.y, 0.99) * 0.83 * height;
            const expr = pickExpression(act, line.text, id === speakerActor);
            return <CartoonPerson key={id} look={lk} pose={p} x={xx} y={yy + dy * (hh / 520)} h={hh} flip={slot ? slot.flip : lay.flip} expr={expr} f={f} mouth={id === speakerActor ? mouth : 0} />;
          }
          return <Person2D key={id} look={tl.looks[id]} pose={p} x={(lay.x + dx) * width} y={lay.y * height + dy * (lay.h * height / 520)} h={lay.h * height} flip={lay.flip} />;
        })}
      </svg>
      {flash > 0 && <AbsoluteFill style={{background: '#000', opacity: flash}} />}
      {(fx.abQuestion || fx.abShow) && line.ab && (
        <div style={{position: 'absolute', top: '9%', width: '100%', display: 'flex', justifyContent: 'center', gap: 28}}>
          {(['a', 'b'] as const).map((k) => (
            <div key={k} style={{width: '40%', background: k === 'a' ? 'rgba(230,57,70,.92)' : 'rgba(29,120,230,.92)', borderRadius: 26, padding: '22px 18px', color: '#fff', fontFamily: 'DejaVu Sans, sans-serif', fontWeight: 900, fontSize: 40, textAlign: 'center', border: '5px solid #fff', boxShadow: '0 8px 24px rgba(0,0,0,.5)', transform: `scale(${interpolate(lf, [0, 8], [0.6, 1], {extrapolateRight: 'clamp'})})`}}>
              <div style={{fontSize: 84, lineHeight: 1}}>{k.toUpperCase()}</div>{line.ab![k]}
            </div>
          ))}
        </div>
      )}
      {line.set === 'stadium' && line.cam !== 'gate' && (
        <div style={{position: 'absolute', top: '4.5%', left: '5%', display: 'flex', alignItems: 'stretch', borderRadius: 14, overflow: 'hidden', fontFamily: 'DejaVu Sans, sans-serif', fontWeight: 900, fontSize: 30, boxShadow: '0 6px 18px rgba(0,0,0,.5)'}}>
          <div style={{background: '#111', color: '#fff', padding: '10px 16px'}}>BJK</div>
          <div style={{background: '#fff', color: '#111', padding: '10px 16px'}}>{fx.score ? '2 - 1' : '0 - 0'}</div>
          <div style={{background: '#c8102e', color: '#fff', padding: '10px 16px'}}>HBS</div>
          <div style={{background: '#1d2a44', color: '#ffd400', padding: '10px 14px'}}>{fx.score ? 'MS' : (line.clock ?? (fx.stopped ? "26'" : "18'"))}</div>
        </div>)}
      {(fx.stopped || fx.gas) && line.set === 'stadium' && (
        <div style={{position: 'absolute', top: '10.5%', left: '5%', background: Math.floor(f / 12) % 2 ? '#e30a17' : '#b0000e', color: '#fff', fontFamily: 'DejaVu Sans, sans-serif', fontWeight: 900, fontSize: 30, padding: '8px 16px', borderRadius: 10}}>⏸ MAÇ DURDU</div>)}
      {line.card && (() => {
        const k = interpolate(lf, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
        return (<AbsoluteFill style={{background: `rgba(5,10,25,${0.45 * k})`}}>
          <div style={{position: 'absolute', top: '22%', left: '7%', width: '86%', transform: `translateY(${(1 - k) * 40}px)`, opacity: k, background: 'linear-gradient(160deg,#0f1c3d,#1a2f63)', border: '4px solid #ffd400', borderRadius: 28, padding: '30px 28px', fontFamily: 'DejaVu Sans, sans-serif', color: '#fff', boxShadow: '0 16px 40px rgba(0,0,0,.6)'}}>
            <div style={{fontSize: 28, fontWeight: 900, color: '#ffd400', letterSpacing: 1}}>{line.card.tag}</div>
            <div style={{fontSize: 74, fontWeight: 900, lineHeight: 1.1, marginTop: 12}}>{line.card.big}</div>
            <div style={{fontSize: 36, fontWeight: 700, marginTop: 10, color: '#dfe7ff'}}>{line.card.sub}</div>
          </div>
        </AbsoluteFill>);
      })()}
      {fx.score && (<div style={{position: 'absolute', top: '24%', width: '100%', textAlign: 'center', fontFamily: 'DejaVu Sans, sans-serif', fontWeight: 900, color: '#fff', fontSize: 96, WebkitTextStroke: '4px #000', textShadow: '0 8px 20px rgba(0,0,0,.8)', transform: `scale(${interpolate(lf, [0, 8], [0.5, 1], {extrapolateRight: 'clamp'})})`}}>BJK 2 - 1 HBS</div>)}
      {line.set === 'stadium' && <div style={{position: 'absolute', bottom: '3%', left: 0, width: '100%', height: 52, background: 'rgba(200,16,46,.95)', overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
        <div style={{background: '#fff', color: '#c8102e', fontFamily: 'DejaVu Sans, sans-serif', fontWeight: 900, fontSize: 26, padding: '0 14px', height: '100%', display: 'flex', alignItems: 'center', zIndex: 2}}>SON DAKİKA</div>
        <div style={{whiteSpace: 'nowrap', color: '#fff', fontFamily: 'DejaVu Sans, sans-serif', fontWeight: 800, fontSize: 26, transform: `translateX(${720 - (f * 4) % 2600}px)`}}>BATUM, GÜRCİSTAN • 26 KASIM 2026 • UEFA AVRUPA LİGİ 5. HAFTA • BEŞİKTAŞ 2-1 HAPOEL BEER SHEVA • MAÇ 30 DAKİKA DURDU</div>
      </div>}
      <Subs words={tl.words} t={t} />
      <Audio src={staticFile(tl.audio)} />
    </AbsoluteFill>
  );
};
