import React from 'react';
import type {Look} from './Character';

// 2D pose, angles in degrees. Arm angle 0 = hanging down, positive = raised outward/up.
export type Pose2D = {
  lSh: number; rSh: number; lEl: number; rEl: number;
  lHip: number; rHip: number; lKnee: number; rKnee: number;
  tilt: number; turn: number; lean: number; bob: number;
  mouth: number; blink: number; brow: number; smile: number;
};
export const base2D = (): Pose2D => ({lSh: 6, rSh: 6, lEl: 8, rEl: 8, lHip: 0, rHip: 0, lKnee: 0, rKnee: 0, tilt: 0, turn: 0, lean: 0, bob: 0, mouth: 0, blink: 0, brow: 0, smile: 0.3});

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `rgb(${r},${g},${b})`;
};
const OL = '#2a1c14';

const Hand: React.FC<{skin: string; flip?: boolean}> = ({skin, flip}) => (
  <g transform={flip ? 'scale(-1,1)' : undefined}>
    <path d="M-11,0 C-13,10 -12,20 -8,26 L8,26 C12,20 13,10 11,0 Z" fill={skin} stroke={OL} strokeWidth={2} />
    {[-7, -2.5, 2, 6.5].map((x, i) => (
      <g key={i}>
        <rect x={x - 2.2} y={22} width={4.4} height={[11, 13, 12.5, 10][i]} rx={2.2} fill={skin} stroke={OL} strokeWidth={1.6} />
        <rect x={x - 1.3} y={22 + [11, 13, 12.5, 10][i] - 3.2} width={2.6} height={2.4} rx={1} fill="#f6dcd2" />
      </g>
    ))}
    <path d="M10,6 C17,9 18,15 15,19 C13,21 11,19 10,16" fill={skin} stroke={OL} strokeWidth={1.6} />
  </g>
);

const FlagCloth: React.FC<{kind: string; wave: number}> = ({kind, wave}) => {
  const W = 92, Hh = 60;
  const wv = (x: number) => Math.sin(x / 18 + wave) * 4 * (x / W);
  const band = (y0: number, y1: number, c: string, k: number) => (
    <path key={k} d={`M0,${y0} ${[0, 23, 46, 69, 92].map((x) => `L${x},${y0 + wv(x)}`).join(' ')} L${W},${y1 + wv(W)} ${[92, 69, 46, 23, 0].map((x) => `L${x},${y1 + wv(x)}`).join(' ')} Z`} fill={c} />
  );
  return (
    <g>
      {kind === 'pal' && (<g>{band(0, 20, '#111111', 1)}{band(20, 40, '#ffffff', 2)}{band(40, 60, '#139a43', 3)}<path d={`M0,0 L38,${30 + wv(38)} L0,60 Z`} fill="#d7191f" /></g>)}
      {kind === 'tr' && (<g>{band(0, 60, '#e30a17', 1)}<circle cx={36} cy={30 + wv(36)} r={15} fill="#fff" /><circle cx={40} cy={30 + wv(40)} r={12} fill="#e30a17" /><path d={`M58,${30 + wv(58)} l-9,-3 l5,8 l0,-10 l-5,8 Z`} fill="#fff" /></g>)}
      {kind === 'bjk' && (<g>{band(0, 30, '#111', 1)}{band(30, 60, '#fff', 2)}</g>)}
      <path d={`M0,0 ${[23, 46, 69, 92].map((x) => `L${x},${wv(x)}`).join(' ')} L92,${60 + wv(92)} ${[69, 46, 23, 0].map((x) => `L${x},${60 + wv(x)}`).join(' ')} Z`} fill="none" stroke={OL} strokeWidth={2} />
    </g>
  );
};

const Arm: React.FC<{side: -1 | 1; sh: number; el: number; look: Look; flag?: string; wave?: number}> = ({side, sh, el, look, flag, wave = 0}) => {
  const sleeve = look.shirt;
  const world = -side * sh + side * el;
  return (
    <g transform={`translate(${100 + side * 50},158) rotate(${-side * sh})`}>
      <path d="M-14,-6 C-17,30 -15,60 -12,90 L12,90 C15,60 16,30 14,-6 C8,-14 -8,-14 -14,-6 Z" fill={sleeve} stroke={OL} strokeWidth={2.2} />
      <path d="M-4,10 C-6,40 -5,65 -3,85" stroke={shade(sleeve, 0.8)} strokeWidth={3} fill="none" opacity={0.6} />
      <g transform={`translate(0,88) rotate(${side * el})`}>
        <path d="M-11,0 C-12,30 -10,55 -9,80 L9,80 C10,55 12,30 11,0 Z" fill={look.skin} stroke={OL} strokeWidth={2.2} />
        <rect x={-13} y={-4} width={26} height={12} rx={4} fill={shade(sleeve, 0.9)} stroke={OL} strokeWidth={2} />
        <g transform="translate(0,78)"><Hand skin={look.skin} flip={side < 0} /></g>
        {flag && (<g>
          <rect x={-3} y={60} width={6} height={190} rx={3} fill="#8a6a44" stroke={OL} strokeWidth={1.5} />
          <g transform={`translate(0,248) rotate(${-world})`}><FlagCloth kind={flag} wave={wave} /></g>
        </g>)}
      </g>
    </g>
  );
};

const Leg: React.FC<{side: -1 | 1; hip: number; knee: number; look: Look}> = ({side, hip, knee, look}) => (
  <g transform={`translate(${100 + side * 21},282) rotate(${hip})`}>
    <path d="M-20,-4 C-21,40 -18,80 -16,118 L16,118 C18,80 21,40 20,-4 Z" fill={look.pants} stroke={OL} strokeWidth={2.2} />
    <path d={`M${side * 6},10 C${side * 7},50 ${side * 6},90 ${side * 5},115`} stroke={shade(look.pants, 0.75)} strokeWidth={2.5} fill="none" />
    {(look as any).shorts && <path d="M-19,58 C-18,80 -17,100 -16,118 L16,118 C17,100 18,80 19,58 Z" fill={look.skin} stroke={OL} strokeWidth={2} />}
    <g transform={`translate(0,116) rotate(${knee})`}>
      <path d="M-16,0 C-16,40 -14,80 -13,104 L13,104 C14,80 16,40 16,0 Z" fill={(look as any).shorts ? look.skin : look.pants} stroke={OL} strokeWidth={2.2} />
      {(look as any).shorts && (<g><path d="M-15,30 C-15,60 -14,85 -13,104 L13,104 C14,85 15,60 15,30 Z" fill={(look as any).socks} stroke={OL} strokeWidth={2} /><rect x={-15} y={30} width={30} height={6} fill="#fff" opacity={0.8} /></g>)}
      <g transform={`translate(${side * 6},104)`}>
        <path d={`M-18,0 L18,0 C${side > 0 ? 34 : 22},2 ${side > 0 ? 38 : 26},14 ${side > 0 ? 30 : 18},18 L-20,18 C-22,10 -21,4 -18,0 Z`} transform={side < 0 ? 'scale(-1,1)' : undefined} fill={look.shoes} stroke={OL} strokeWidth={2.2} />
        <rect x={-21} y={15} width={side > 0 ? 54 : 54} height={6} rx={3} transform={side < 0 ? 'scale(-1,1)' : undefined} fill="#ececec" stroke={OL} strokeWidth={1.5} />
        {[-6, 0, 6].map((x) => (<line key={x} x1={x - 4} y1={4} x2={x + 4} y2={7} stroke="#fafafa" strokeWidth={1.6} />))}
      </g>
    </g>
  </g>
);

const Eye: React.FC<{cx: number; look: Look; blink: number; turn: number; side: -1 | 1}> = ({cx, look, blink, turn, side}) => {
  const open = Math.max(0.08, 1 - blink);
  return (
    <g transform={`translate(${cx},${78}) scale(1,${open})`}>
      <ellipse cx={0} cy={0} rx={9} ry={6.2} fill="#fdfcf8" stroke={OL} strokeWidth={1.6} />
      <circle cx={turn * 2.5} cy={0.5} r={4.4} fill={look.eye} />
      <circle cx={turn * 2.5} cy={0.5} r={2.2} fill="#0b0b0b" />
      <circle cx={turn * 2.5 + 1.4} cy={-1.2} r={1.1} fill="#fff" />
      <path d="M-9.5,-1 C-6,-8 6,-8 9.5,-1" fill="none" stroke={OL} strokeWidth={2.4} />
      {[-7, -3.5, 0, 3.5, 7].map((x, i) => (<line key={i} x1={x} y1={-5.5 + Math.abs(x) * 0.25} x2={x + side * 1.2 + (x > 0 ? 1 : -1)} y2={-9 + Math.abs(x) * 0.25} stroke={OL} strokeWidth={1.1} />))}
      <path d="M-8,4.5 C-3,7 3,7 8,4.5" fill="none" stroke={shade(look.skin, 0.8)} strokeWidth={1.2} />
    </g>
  );
};

const Hair: React.FC<{look: Look}> = ({look}) => {
  const c = look.hair, d = shade(look.hair, 0.75);
  if ((look.hairStyle as string) === 'helmet') return null;
  if (look.hairStyle === 'bald') return (<ellipse cx={92} cy={44} rx={10} ry={5} fill="#ffffff" opacity={0.35} />);
  if (look.hairStyle === 'curly') return (
    <g>
      {[[70, 50], [80, 38], [93, 32], [107, 32], [120, 38], [130, 50], [66, 64], [134, 64]].map(([x, y], i) => (<circle key={i} cx={x} cy={y} r={12} fill={i % 2 ? c : d} stroke={OL} strokeWidth={1.6} />))}
      <path d="M68,62 C72,42 128,42 132,62 C120,50 80,50 68,62 Z" fill={c} />
    </g>
  );
  return (
    <g>
      <path d="M64,72 C60,40 80,26 100,26 C122,26 141,40 136,72 C133,58 126,50 116,48 C104,54 86,54 74,50 C69,56 66,64 64,72 Z" fill={c} stroke={OL} strokeWidth={2} />
      <path d="M78,40 C90,34 112,34 124,42" stroke={d} strokeWidth={2.5} fill="none" />
      <path d="M86,36 C95,32 104,33 112,36" stroke={shade(look.hair, 1.25)} strokeWidth={1.8} fill="none" opacity={0.7} />
      <path d="M65,72 C64,82 66,90 68,94 L71,94 C70,86 70,78 71,70 Z" fill={c} />
      <path d="M135,72 C136,82 134,90 132,94 L129,94 C130,86 130,78 129,70 Z" fill={c} />
      {look.hairStyle === 'long' && <path d="M64,72 C58,110 62,140 70,150 L78,120 M136,72 C142,110 138,140 130,150 L122,120" fill={c} stroke={OL} strokeWidth={2} />}
    </g>
  );
};

export const Person2D: React.FC<{look: Look & {gender?: string; dress?: boolean; lip?: string}; pose: Pose2D; x: number; y: number; h: number; flip?: boolean}> = ({look, pose: p, x, y, h, flip}) => {
  const s = h / 520;
  const skin = look.skin, skinD = shade(skin, 0.86), beard = look.hair;
  const mouthOpen = Math.max(0, Math.min(1, p.mouth));
  const sm = p.smile;
  const gid = `sk${skin.slice(1)}`;
  const fem = (look as any).gender === 'f';
  const lipC = (look as any).lip ?? (fem ? '#c0392b' : '#b8574e');
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) translate(-100,-520)`}>
      <defs>
        <radialGradient id={gid} cx="45%" cy="38%" r="70%"><stop offset="0%" stopColor={shade(skin, 1.08)} /><stop offset="100%" stopColor={skinD} /></radialGradient>
      </defs>
      <ellipse cx={100} cy={517} rx={62} ry={8} fill="#000" opacity={0.22} />
      <g transform={`translate(0,${p.bob})`}>
        <Leg side={-1} hip={p.lHip} knee={p.lKnee} look={look} />
        <Leg side={1} hip={p.rHip} knee={p.rKnee} look={look} />
        <g transform={`rotate(${p.lean},100,280)`}>
          {/* back arm first */}
          <Arm side={-1} sh={p.lSh} el={p.lEl} look={look} />
          {/* torso: broad chest, V shape */}
          <path d="M52,152 C60,140 80,136 100,136 C120,136 140,140 148,152 C152,190 146,240 138,282 L62,282 C54,240 48,190 52,152 Z" fill={look.shirt} stroke={OL} strokeWidth={2.4} />
          <path d="M70,170 C80,180 120,180 130,170" stroke={shade(look.shirt, 0.82)} strokeWidth={2.5} fill="none" />
          <path d="M100,150 L100,280" stroke={shade(look.shirt, 0.8)} strokeWidth={1.8} />
          {[170, 196, 222, 248].map((cy) => (<circle key={cy} cx={103} cy={cy} r={2.6} fill="#f2f2f2" stroke={OL} strokeWidth={0.8} />))}
          <rect x={114} y={176} width={20} height={18} rx={2} fill="none" stroke={shade(look.shirt, 0.7)} strokeWidth={1.8} />
          <path d="M84,136 L100,158 L116,136 L108,134 L100,146 L92,134 Z" fill={shade(look.shirt, 1.1)} stroke={OL} strokeWidth={1.8} />
          <rect x={62} y={272} width={76} height={12} rx={3} fill="#3a2618" stroke={OL} strokeWidth={1.8} />
          <rect x={94} y={272} width={12} height={12} rx={2} fill="#d4af37" stroke={OL} strokeWidth={1.2} />
          {/* neck */}
          <path d="M88,112 L88,138 C94,143 106,143 112,138 L112,112 Z" fill={skinD} stroke={OL} strokeWidth={2} />
          {/* head */}
          <g transform={`rotate(${p.tilt},100,110)`}>
            {/* ears */}
            {[-1, 1].map((sd) => (
              <g key={sd} transform={`translate(${100 + sd * (37 - p.turn * sd * 2)},82)`}>
                <ellipse cx={0} cy={0} rx={7} ry={12} fill={skin} stroke={OL} strokeWidth={2} />
                <path d={`M${sd * -1},-6 C${sd * 3},-3 ${sd * 3},4 ${sd * -1},7`} stroke={shade(skin, 0.7)} strokeWidth={1.8} fill="none" />
              </g>
            ))}
            {/* oval face with defined jaw */}
            <path d="M64,70 C64,40 80,30 100,30 C120,30 136,40 136,70 C136,92 131,106 120,114 C112,120 106,123 100,123 C94,123 88,120 80,114 C69,106 64,92 64,70 Z" fill={`url(#${gid})`} stroke={OL} strokeWidth={2.4} />
            <path d="M82,112 C90,119 110,119 118,112" stroke={shade(skin, 0.78)} strokeWidth={1.6} fill="none" opacity={0.7} />
            {look.beard === 'stubble' && <path d="M68,84 C70,104 84,121 100,121 C116,121 130,104 132,84 C126,96 118,100 100,100 C82,100 74,96 68,84 Z" fill={beard} opacity={0.32} />}
            {look.beard === 'full' && <path d="M66,80 C67,106 82,128 100,128 C118,128 133,106 134,80 C128,92 120,96 112,96 C108,104 92,104 88,96 C80,96 72,92 66,80 Z" fill={beard} stroke={OL} strokeWidth={1.8} />}
            {look.beard === 'goatee' && <path d="M90,108 C92,120 108,120 110,108 C105,112 95,112 90,108 Z" fill={beard} stroke={OL} strokeWidth={1.6} />}
            <Hair look={look} />
            {/* brows */}
            <path d={`M78,${64 - p.brow * 3} C83,${59 - p.brow * 3} 90,${59 - p.brow * 2} 95,${63 + p.brow * 1}`} stroke={beard} strokeWidth={4.2} strokeLinecap="round" fill="none" />
            <path d={`M105,${63 + p.brow * 1} C110,${59 - p.brow * 2} 117,${59 - p.brow * 3} 122,${64 - p.brow * 3}`} stroke={beard} strokeWidth={4.2} strokeLinecap="round" fill="none" />
            <Eye cx={87 + p.turn * 3} look={look} blink={p.blink} turn={p.turn} side={-1} />
            <Eye cx={113 + p.turn * 3} look={look} blink={p.blink} turn={p.turn} side={1} />
            {/* nose */}
            <path d={`M${100 + p.turn * 4},76 C${98 + p.turn * 4},86 ${95 + p.turn * 4},92 ${96 + p.turn * 4},95 C${99 + p.turn * 4},98 ${104 + p.turn * 4},97 ${106 + p.turn * 4},94`} stroke={shade(skin, 0.62)} strokeWidth={2.2} fill="none" strokeLinecap="round" />
            <circle cx={96 + p.turn * 4} cy={95} r={1.3} fill={shade(skin, 0.5)} />
            <circle cx={104 + p.turn * 4} cy={95} r={1.3} fill={shade(skin, 0.5)} />
            {/* cheeks */}
            <ellipse cx={79} cy={92} rx={7} ry={4} fill="#e8897a" opacity={0.25} />
            <ellipse cx={121} cy={92} rx={7} ry={4} fill="#e8897a" opacity={0.25} />
            {/* mouth */}
            <g transform={`translate(${100 + p.turn * 3},106)`}>
              <path d={`M-12,${-sm * 2} C-6,${2 + mouthOpen * 10 + sm * 3} 6,${2 + mouthOpen * 10 + sm * 3} 12,${-sm * 2} C6,${-1} -6,${-1} -12,${-sm * 2} Z`} fill={mouthOpen > 0.05 ? '#5a1616' : lipC} stroke={OL} strokeWidth={1.6} />
              {mouthOpen > 0.25 && <path d={`M-8,0.5 L8,0.5 L7,${2.5 + mouthOpen * 2} L-7,${2.5 + mouthOpen * 2} Z`} fill="#fbfbfb" />}
              {mouthOpen > 0.45 && <ellipse cx={0} cy={2 + mouthOpen * 8} rx={5} ry={2.4} fill="#d96b6b" />}
              <path d={`M-12,${-sm * 2} C-6,-4 6,-4 12,${-sm * 2}`} stroke={fem ? lipC : "#9c463f"} strokeWidth={fem ? 3.4 : 2.4} fill="none" />
            </g>
            {fem && [-1, 1].map((sd) => (<circle key={"er" + sd} cx={100 + sd * 37} cy={96} r={3.2} fill="#f1c40f" stroke={OL} strokeWidth={1} />))}
            {look.moustache && <path d={`M${86 + p.turn * 3},101 C${92 + p.turn * 3},96 ${108 + p.turn * 3},96 ${114 + p.turn * 3},101 C${108 + p.turn * 3},100 ${102 + p.turn * 3},101 ${100 + p.turn * 3},99 C${98 + p.turn * 3},101 ${92 + p.turn * 3},100 ${86 + p.turn * 3},101 Z`} fill={beard} stroke={OL} strokeWidth={1.4} />}
            {look.mole && <circle cx={118} cy={100} r={1.8} fill="#4a2c1c" />}
            {(look.hairStyle as string) === 'helmet' && (<g>
              <path d="M58,76 C56,36 78,20 100,20 C122,20 144,36 142,76 L136,78 C134,52 120,40 100,40 C80,40 66,52 64,78 Z" fill="#1b2438" stroke={OL} strokeWidth={2.4} />
              <path d="M66,60 C72,50 128,50 134,60 L136,104 C120,112 80,112 64,104 Z" fill="#9fc3e6" opacity={0.28} stroke="#cfe3f5" strokeWidth={2} />
              <path d="M70,62 C80,56 92,55 100,56" stroke="#ffffff" strokeWidth={2} opacity={0.6} fill="none" />
              <rect x={90} y={24} width={20} height={6} rx={2} fill="#d4af37" />
            </g>)}
          </g>
          {(look as any).police && (<g>
            <path d="M60,160 C70,150 130,150 140,160 L136,262 L64,262 Z" fill="#101624" stroke={OL} strokeWidth={2} />
            <rect x={70} y={200} width={60} height={18} rx={3} fill="#f2f2f2" />
            <text transform={flip ? "translate(200,0) scale(-1,1)" : undefined} x={100} y={214} textAnchor="middle" fontFamily="DejaVu Sans" fontWeight={900} fontSize={14} fill="#101624">POLICE</text>
            {[176, 236].map((y) => (<rect key={y} x={64} y={y} width={72} height={5} fill="#c9d22b" opacity={0.9} />))}
          </g>)}
          {(look as any).kit && (<g>
            {(look as any).kit === 'bjk' && <path d="M93,140 L107,140 L110,282 L90,282 Z" fill="#111" />}
            {(look as any).kit === 'hbs' && <path d="M60,150 L140,150 L140,160 L60,160 Z" fill="#fff" opacity={0.85} />}
            <text transform={flip ? "translate(200,0) scale(-1,1)" : undefined} x={100} y={232} textAnchor="middle" fontFamily="DejaVu Sans" fontWeight={900} fontSize={34} fill={(look as any).kit === 'bjk' ? '#c8102e' : '#ffffff'} stroke={OL} strokeWidth={1}>{(look as any).num}</text>
          </g>)}
          {(look as any).scarf && (<g>
            <path d="M74,136 C86,148 114,148 126,136 L128,146 C114,158 86,158 72,146 Z" fill="#111" stroke={OL} strokeWidth={1.6} />
            {[80, 92, 104, 116].map((x) => (<rect key={x} x={x} y={141} width={6} height={9} fill="#fff" />))}
            <path d="M112,148 L120,210 L108,212 L104,150 Z" fill="#111" stroke={OL} strokeWidth={1.5} />
            {[166, 184, 200].map((y) => (<rect key={y} x={107} y={y} width={12} height={6} fill="#fff" />))}
          </g>)}
          {(look as any).dress && <path d="M60,270 L140,270 L158,380 L42,380 Z" fill={look.shirt} stroke={OL} strokeWidth={2.4} />}
          {/* front arm last */}
          <Arm side={1} sh={p.rSh} el={p.rEl} look={look} flag={(look as any).flag} wave={(p as any).wave ?? 0} />
        </g>
      </g>
    </g>
  );
};
