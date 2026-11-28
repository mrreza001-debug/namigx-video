import React from 'react';
import type {Pose2D} from './Person2D';
import {EXPRESSIONS, Expr} from './Expressions';

// Cartoon-style character: big round head, big expressive eyes, thick dark outlines, simple body.
// Same coordinate box as Person2D (200 x 520, feet at y=520) and the same Pose2D input.
// Faces are driven by the expression library (Expressions.ts); teeth are always clipped inside the mouth.
const OL = '#22161a';
const SW = 6;
let uid = 0;

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

const Limb: React.FC<{x: number; y: number; a1: number; a2: number; l1: number; l2: number; c: string; w: number; end: React.ReactNode}> = ({x, y, a1, a2, l1, l2, c, w, end}) => (
  <g transform={`translate(${x},${y}) rotate(${a1})`}>
    <line x1={0} y1={0} x2={0} y2={l1} stroke={OL} strokeWidth={w + SW} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={l1} stroke={c} strokeWidth={w} strokeLinecap="round" />
    <g transform={`translate(0,${l1}) rotate(${a2})`}>
      <line x1={0} y1={0} x2={0} y2={l2} stroke={OL} strokeWidth={w + SW} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={l2} stroke={c} strokeWidth={w} strokeLinecap="round" />
      <g transform={`translate(0,${l2})`}>{end}</g>
    </g>
  </g>
);

// Mouth: returns the mouth outline path (centered at 0,0) for a type and opening, plus whether teeth show.
const mouthPath = (t: Expr['mouth'], o: number): {d: string; fill: boolean; upper: number; lower: number; sharp?: boolean} => {
  const W = 34; // half width (mouth never wider than ~68 units inside a 176-unit face)
  switch (t) {
    case 'smile': { const h = 10 + o * 16; return {d: `M${-W},-2 Q0,${h * 1.6} ${W},-2 Q0,${4 + o * 6} ${-W},-2 Z`, fill: o > 0.08, upper: o > 0.08 ? 7 : 0, lower: 0}; }
    case 'grin': { const h = 16 + o * 12; return {d: `M${-W - 4},-4 Q0,${h * 1.7} ${W + 4},-4 Q0,2 ${-W - 4},-4 Z`, fill: true, upper: 8, lower: 5}; }
    case 'laugh': { const h = 20 + o * 14; return {d: `M${-W - 2},-6 C${-W},${h} ${W},${h} ${W + 2},-6 Q0,0 ${-W - 2},-6 Z`, fill: true, upper: 8, lower: 6}; }
    case 'open': { const h = 6 + o * 18; return {d: `M-20,0 Q0,${-5} 20,0 Q0,${h * 1.8} -20,0 Z`, fill: true, upper: 5, lower: 0}; }
    case 'oval': { const ry = 8 + o * 14, rx = 12 + o * 5; return {d: `M${-rx},0 C${-rx},${-ry} ${rx},${-ry} ${rx},0 C${rx},${ry * 1.2} ${-rx},${ry * 1.2} ${-rx},0 Z`, fill: true, upper: o > 0.5 ? 4 : 0, lower: 0}; }
    case 'frown': return {d: `M-26,10 Q0,${-8 - o * 8} 26,10`, fill: false, upper: 0, lower: 0};
    case 'wobble': return o > 0.15
      ? {d: `M-24,4 Q-12,-6 0,2 Q12,-6 24,4 Q0,${14 + o * 16} -24,4 Z`, fill: true, upper: 5, lower: 0}
      : {d: 'M-24,4 Q-12,-4 0,3 Q12,-4 24,4', fill: false, upper: 0, lower: 0};
    case 'smirk': return {d: 'M-22,4 Q4,8 26,-6', fill: false, upper: 0, lower: 0};
    case 'clench': { const h = 10 + o * 8; return {d: `M-28,-2 L28,-2 Q30,${h} 0,${h + 2} Q-30,${h} -28,-2 Z`, fill: true, upper: h * 0.5, lower: h * 0.5}; }
    case 'scream': { const h = 22 + o * 20; return {d: `M-22,-4 C-26,${h} 26,${h} 22,-4 Q0,-10 -22,-4 Z`, fill: true, upper: 6, lower: 5}; }
    case 'yawn': { const h = 14 + o * 16; return {d: `M-16,0 C-18,${h} 18,${h} 16,0 C10,-8 -10,-8 -16,0 Z`, fill: true, upper: 0, lower: 0}; }
    case 'pout': return {d: 'M-10,2 Q0,-6 10,2 Q0,8 -10,2 Z', fill: true, upper: 0, lower: 0};
    case 'tight': return {d: 'M-22,2 L22,2', fill: false, upper: 0, lower: 0};
    case 'fakeSmile': return {d: `M-32,0 L32,0 Q30,14 0,15 Q-30,14 -32,0 Z`, fill: true, upper: 7, lower: 6};
    case 'monster': { const h = 50 + o * 30; return {d: `M-62,-6 C-62,${h} 62,${h} 62,-6 Q0,-16 -62,-6 Z`, fill: true, upper: 18, lower: 16, sharp: true}; }
    case 'flat': return {d: 'M-18,2 Q0,5 18,2', fill: false, upper: 0, lower: 0};
    default: { // smallSmile
      if (o > 0.08) { const h = 6 + o * 16; return {d: `M-22,0 Q0,-3 22,0 Q0,${h * 1.8} -22,0 Z`, fill: true, upper: 5, lower: 0}; }
      return {d: 'M-24,0 Q0,12 24,0', fill: false, upper: 0, lower: 0};
    }
  }
};

const TeethRow: React.FC<{y: number; h: number; down: boolean; sharp?: boolean; blood?: boolean; n: number}> = ({y, h, down, sharp, blood, n}) => {
  const w = 140, tw = w / n;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x0 = -w / 2 + i * tw;
        const d = sharp
          ? `M${x0},${y} L${x0 + tw / 2},${y + (down ? h : -h)} L${x0 + tw},${y} Z`
          : `M${x0 + 0.5},${y} h${tw - 1} v${down ? h : -h} h${-(tw - 1)} Z`;
        const red = blood && i % 3 === 0;
        return (<g key={i}>
          <path d={d} fill="#fffdf6" stroke="#b9b2a6" strokeWidth={0.8} />
          {red && <path d={`M${x0 + tw * 0.25},${y} l${tw * 0.25},${down ? h * 0.8 : -h * 0.8} l${tw * 0.25},${down ? -h * 0.8 : h * 0.8} Z`} fill="#b3001b" />}
        </g>);
      })}
    </g>
  );
};

export const CartoonPerson: React.FC<{look: any; pose: Pose2D; x: number; y: number; h: number; flip?: boolean; expr: string; f: number; mouth: number}> = ({look, pose: p, x, y, h, flip, expr, f, mouth}) => {
  const ex: Expr = EXPRESSIONS[expr] ?? EXPRESSIONS.neutral;
  const id = React.useMemo(() => `cm${++uid}`, []);
  const s = h / 520;
  const skin = look.skin ?? '#f7e3c8';
  const shirt = look.shirt ?? '#f2a900';
  const pants = look.pants ?? '#2e3550';
  const hair = look.hair ?? '#e0632a';
  const fem = look.gender === 'f';
  const stick = look.style === 'stickman';
  const limbC = stick ? '#151515' : undefined;
  const handC = stick ? '#151515' : skin;
  const faceFill = ex.tint ?? (stick ? '#fbfaf6' : skin);
  const tremble = ex.tremble ? Math.sin(f * 2.1) * ex.tremble : 0;
  const o = Math.max(0, Math.min(1, ex.open + mouth * 0.8));
  const blinkCycle = f % 96;
  const blink = blinkCycle < 4 ? 1 - Math.abs(blinkCycle - 2) / 2 : 0;
  const lx = ex.look[0] + p.turn * 4, ly = ex.look[1];
  const mp = mouthPath(ex.mouth, o);
  const monster = ex.mouth === 'monster';
  const mouthY = monster ? 172 : 176;

  const Eye = ({cx}: {cx: number}) => {
    const cy = 118;
    if (ex.eye === 'monster') return (<g><ellipse cx={cx} cy={cy} rx={24} ry={27} fill="#050505" stroke={OL} strokeWidth={SW} /><circle cx={cx} cy={cy + 2} r={4.5} fill="#fff7c2" /><circle cx={cx} cy={cy + 2} r={10} fill="#fff7c2" opacity={0.22} /></g>);
    if (ex.eye === 'closedHappy') return <path d={`M${cx - 20},${cy + 6} Q${cx},${cy - 16} ${cx + 20},${cy + 6}`} stroke={OL} strokeWidth={SW} fill="none" strokeLinecap="round" />;
    if (ex.eye === 'closedSad') return <path d={`M${cx - 20},${cy - 2} Q${cx},${cy + 12} ${cx + 20},${cy - 2}`} stroke={OL} strokeWidth={SW} fill="none" strokeLinecap="round" />;
    if (ex.eye === 'closedCalm') return <path d={`M${cx - 20},${cy + 2} Q${cx},${cy + 10} ${cx + 20},${cy + 2}`} stroke={OL} strokeWidth={SW} fill="none" strokeLinecap="round" />;
    const ry = (ex.eye === 'wide' ? 30 : ex.eye === 'half' ? 16 : ex.eye === 'squint' ? 11 : 26) * Math.max(0.1, 1 - blink);
    const rx = ex.eye === 'wide' ? 26 : 24;
    const red = ex.tears;
    return (<g>
      <clipPath id={`${id}e${cx}`}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={red ? '#ffe9e9' : '#ffffff'} stroke={red ? '#d0233a' : OL} strokeWidth={SW} />
      <g clipPath={`url(#${id}e${cx})`}>
        <circle cx={cx + lx} cy={cy + 3 + ly} r={ex.pupil} fill="#141414" />
        <circle cx={cx + lx + 3} cy={cy - 1 + ly} r={Math.max(1.5, ex.pupil * 0.3)} fill="#fff" />
      </g>
      {(ex.eye === 'half' || ex.eye === 'squint') && <path d={`M${cx - rx},${cy - ry + 2} Q${cx},${cy - ry - 4} ${cx + rx},${cy - ry + 2}`} stroke={OL} strokeWidth={SW - 1} fill="none" />}
    </g>);
  };

  const hs = look.hairStyle ?? 'short';
  const browCol = look.beard && look.beard !== 'none' ? hair : OL;
  return (
    <g transform={`translate(${x + tremble},${y}) scale(${flip ? -s : s},${s}) translate(-100,-520)`}>
      <ellipse cx={100} cy={517} rx={60} ry={9} fill="#000" opacity={0.3} />
      <g transform={`translate(0,${p.bob})`}>
        <Limb x={84} y={372} a1={p.lHip} a2={p.lKnee} l1={70} l2={66} c={limbC ?? pants} w={stick ? 8 : 13} end={<ellipse cx={-8} cy={4} rx={20} ry={10} fill={look.shoes ?? '#1d1d1d'} stroke={OL} strokeWidth={SW - 2} />} />
        <Limb x={116} y={372} a1={p.rHip} a2={p.rKnee} l1={70} l2={66} c={limbC ?? pants} w={stick ? 8 : 13} end={<ellipse cx={8} cy={4} rx={20} ry={10} fill={look.shoes ?? '#1d1d1d'} stroke={OL} strokeWidth={SW - 2} />} />
        <g transform={`rotate(${p.lean},100,370)`}>
          <Limb x={70} y={232} a1={p.lSh} a2={-p.lEl} l1={58} l2={54} c={limbC ?? shirt} w={stick ? 8 : 14} end={<circle cx={0} cy={6} r={stick ? 10 : 11} fill={handC} stroke={OL} strokeWidth={SW - 2} />} />
          {stick && !look.jacket && <line x1={100} y1={206} x2={100} y2={372} stroke="#151515" strokeWidth={9} strokeLinecap="round" />}
          {(!stick || look.jacket) && (fem && look.dress
            ? <path d="M70,222 Q100,212 130,222 L150,380 Q100,392 50,380 Z" fill={shirt} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            : <path d="M68,222 Q100,210 132,222 L136,372 Q100,382 64,372 Z" fill={shirt} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />)}
          {(!stick || look.jacket) && <path d="M100,216 L100,372" stroke={shade(shirt, 0.72)} strokeWidth={10} opacity={0.55} />}
          {(!stick || look.jacket) && <path d="M100,216 L100,372" stroke="#ffffff" strokeWidth={3} opacity={0.6} />}
          {(!stick || look.jacket) && <path d="M84,214 L100,232 L116,214" fill="none" stroke={OL} strokeWidth={4} strokeLinejoin="round" />}
          {stick && look.belly > 0 && <ellipse cx={100} cy={300} rx={34 + look.belly * 46} ry={62 + look.belly * 22} fill={shirt} stroke={OL} strokeWidth={SW - 1} />}
          {stick && look.belly > 0.5 && <path d={`M${100 - (20 + look.belly * 30)},318 Q100,${336 + look.belly * 10} ${100 + 20 + look.belly * 30},318`} fill="none" stroke={OL} strokeWidth={3} opacity={0.45} />}
          {stick && look.dress && <path d="M100,236 L62,346 Q100,356 138,346 Z" fill={shirt} stroke={OL} strokeWidth={SW - 1} strokeLinejoin="round" />}
          {stick && look.jacket && [270, 310].map((y) => <circle key={y} cx={112} cy={y} r={6} fill="#e0a21a" stroke={OL} strokeWidth={2} />)}
          {look.hood && <path d="M56,226 Q100,196 144,226 L140,250 Q100,232 60,250 Z" fill={shade(shirt, 0.8)} stroke={OL} strokeWidth={SW - 2} />}
          {!look.dress && !stick && <rect x={64} y={358} width={72} height={16} rx={6} fill={pants} stroke={OL} strokeWidth={SW - 2} />}
          <Limb x={130} y={232} a1={-p.rSh} a2={p.rEl} l1={58} l2={54} c={limbC ?? shirt} w={stick ? 8 : 14} end={<circle cx={0} cy={6} r={stick ? 10 : 11} fill={handC} stroke={OL} strokeWidth={SW - 2} />} />
          {/* head */}
          <g transform={`rotate(${p.tilt},100,200)`}>
            {look.hood && <circle cx={100} cy={116} r={100} fill={shade(shirt, 0.75)} stroke={OL} strokeWidth={SW} />}
            {hs === 'ponytail' && <path d="M168,70 C214,74 226,150 196,214 C190,170 182,120 160,96 Z" fill={hair} stroke={OL} strokeWidth={SW - 1} strokeLinejoin="round" />}
            {hs === 'long' && <path d="M14,110 C10,190 30,230 60,236 L140,236 C170,230 190,190 186,110 Z" fill={hair} stroke={OL} strokeWidth={SW} />}
            <circle cx={100} cy={118} r={88} fill={faceFill} stroke={OL} strokeWidth={SW} />
            <circle cx={70} cy={80} r={26} fill="#ffffff" opacity={0.16} />
            {!look.hood && !stick && <ellipse cx={13} cy={126} rx={11} ry={17} fill={faceFill} stroke={OL} strokeWidth={SW - 1} />}
            {!look.hood && !stick && <ellipse cx={187} cy={126} rx={11} ry={17} fill={faceFill} stroke={OL} strokeWidth={SW - 1} />}
            {!look.hood && hs === 'ponytail' && <path d="M14,112 C10,46 58,18 100,18 C146,18 190,46 186,112 C172,82 150,64 120,60 C108,74 86,80 62,74 C40,80 24,94 14,112 Z" fill={hair} stroke={OL} strokeWidth={SW - 1} strokeLinejoin="round" />}
            {!look.hood && hs === 'ponytail' && <circle cx={172} cy={70} r={11} fill={look.bow ?? '#e0336b'} stroke={OL} strokeWidth={3} />}
            {!look.hood && hs === 'bowl' && <path d="M12,118 C8,40 60,18 100,18 C140,18 192,40 188,118 C176,96 170,74 150,68 C120,62 80,62 50,68 C30,74 24,96 12,118 Z" fill={hair} stroke={OL} strokeWidth={SW - 1} />}
            {!look.hood && hs !== 'bald' && hs !== 'helmet' && hs !== 'bowl' && hs !== 'ponytail' && (hs === 'curly'
              ? <g>{[[40, 62], [62, 42], [88, 32], [114, 32], [140, 42], [162, 62], [30, 88], [170, 88]].map(([cx, cy], i) => (<circle key={i} cx={cx} cy={cy} r={22} fill={i % 2 ? hair : shade(hair, 0.85)} stroke={OL} strokeWidth={SW - 2} />))}</g>
              : <path d="M16,104 C14,52 52,22 100,22 C150,22 188,52 184,104 L168,84 L160,104 L146,70 L132,96 L118,62 L104,92 L92,58 L80,94 L66,64 L56,98 L44,76 L34,104 Z" fill={hair} stroke={OL} strokeWidth={SW - 1} strokeLinejoin="round" />)}
            {!look.hood && hs !== 'bald' && hs !== 'curly' && hs !== 'helmet' && hs !== 'bowl' && hs !== 'ponytail' && <path d="M60,40 L74,66 M96,30 L100,58 M134,40 L124,64" stroke={shade(hair, 0.7)} strokeWidth={4} strokeLinecap="round" />}
            {hs === 'bald' && !look.hood && <path d="M40,70 Q100,30 160,70" stroke="#ffffff" strokeWidth={6} opacity={0.35} fill="none" />}
            {/* brows */}
            {[-1, 1].map((sd) => (
              <path key={sd} d={`M${100 + sd * 46},${84 + ex.browY - ex.brow * 0.5} L${100 + sd * 14},${84 + ex.browY + ex.brow * 0.5}`} stroke={browCol} strokeWidth={7} strokeLinecap="round" />
            ))}
            <Eye cx={70} />
            <Eye cx={130} />
            {look.glasses && <g fill="none" stroke={OL} strokeWidth={4}><circle cx={70} cy={118} r={31} /><circle cx={130} cy={118} r={31} /><path d="M101,116 L99,116 M39,112 L14,104 M161,112 L186,104" /></g>}
            {/* nose */}
            <path d="M100,134 Q94,148 102,150" stroke={OL} strokeWidth={4} fill="none" strokeLinecap="round" />
            {/* cheeks */}
            <ellipse cx={44} cy={154} rx={12 + ex.blush * 10} ry={7 + ex.blush * 5} fill="#ff4d5e" opacity={0.15 + ex.blush * 0.6} />
            <ellipse cx={156} cy={154} rx={12 + ex.blush * 10} ry={7 + ex.blush * 5} fill="#ff4d5e" opacity={0.15 + ex.blush * 0.6} />
            {look.beard === 'full' && <path d="M24,150 C34,208 70,214 100,214 C130,214 166,208 176,150 C160,176 140,190 100,192 C60,190 40,176 24,150 Z" fill={hair} stroke={OL} strokeWidth={SW - 2} />}
            {look.beard === 'stubble' && <path d="M30,150 C40,200 70,206 100,206 C130,206 160,200 170,150 C150,180 130,190 100,190 C70,190 50,180 30,150 Z" fill={hair} opacity={0.28} />}
            {/* mouth: teeth are clipped to the mouth shape so they can never leave it */}
            <g transform={`translate(100,${mouthY})`}>
              <clipPath id={`${id}m`}><path d={mp.d} /></clipPath>
              {mp.fill ? (<g>
                <path d={mp.d} fill={monster ? '#120305' : '#5a1220'} stroke={OL} strokeWidth={SW - 1} strokeLinejoin="round" />
                <g clipPath={`url(#${id}m)`}>
                  {mp.upper > 0 && <TeethRow y={-12} h={mp.upper + 12} down n={monster ? 22 : 14} sharp={mp.sharp} blood={monster} />}
                  {mp.lower > 0 && <TeethRow y={monster ? 62 : 40} h={mp.lower + (monster ? 30 : 20)} down={false} n={monster ? 22 : 14} sharp={mp.sharp} blood={monster} />}
                  {!monster && <ellipse cx={0} cy={22 + o * 10} rx={14} ry={8} fill="#e2687a" />}
                </g>
                <path d={mp.d} fill="none" stroke={OL} strokeWidth={SW - 1} strokeLinejoin="round" />
                {monster && [-36, -6, 28].map((dx, i) => (<path key={i} d={`M${dx},40 q3,${8 + ((f * 0.6 + i * 13) % 26)} 0,${14 + ((f * 0.6 + i * 13) % 26)}`} stroke="#b0001a" strokeWidth={5} strokeLinecap="round" fill="none" />))}
              </g>) : <path d={mp.d} fill="none" stroke={OL} strokeWidth={SW - 1} strokeLinecap="round" />}
            </g>
            {look.moustache && <path d="M76,166 Q100,152 124,166 Q100,160 76,166 Z" fill={hair} stroke={OL} strokeWidth={3} />}
            {fem && !mp.fill && <path d="M86,178 Q100,184 114,178" stroke="#d12b4b" strokeWidth={4} fill="none" />}
            {/* tears: steady streams + drops that fall smoothly */}
            {ex.tears && [70, 130].map((cx, i) => (<g key={i}>
              <path d={`M${cx - 8},142 C${cx - 14},175 ${cx - 6},205 ${cx - 10},228`} stroke="#4fb3ff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
              {[0, 1].map((k) => { const ty = 150 + ((f * 2.5 + k * 55 + i * 25) % 110); return <path key={k} d={`M${cx - 10},${ty} q-6,10 0,14 q6,-4 0,-14 Z`} fill="#6cc4ff" stroke="#2a7fd0" strokeWidth={1.5} />; })}
            </g>))}
            {ex.sweat && <path d={`M172,${68 + ((f * 0.8) % 30)} q-7,12 0,16 q7,-4 0,-16 Z`} fill="#9fd8ff" stroke="#2a7fd0" strokeWidth={2} />}
            {/* extras: drawn steady (no blinking on/off) */}
            {ex.extra === 'dots' && [0, 1, 2].map((k) => (<circle key={k} cx={196 + k * 14} cy={40 - k * 16} r={5 + k * 3} fill="#fff" stroke={OL} strokeWidth={3} opacity={0.85 + 0.15 * Math.sin(f / 14 + k)} />))}
            {ex.extra === 'question' && <text x={186} y={28} fontSize={52} fontWeight={900} fontFamily="DejaVu Sans" fill="#ffffff" stroke={OL} strokeWidth={3}>?</text>}
            {ex.extra === 'exclaim' && <text x={186} y={28} fontSize={52} fontWeight={900} fontFamily="DejaVu Sans" fill="#ffd400" stroke={OL} strokeWidth={3}>!</text>}
            {ex.extra === 'zzz' && <text x={180} y={30 - (f % 40) * 0.3} fontSize={30} fontWeight={900} fontFamily="DejaVu Sans" fill="#ffffff" stroke={OL} strokeWidth={2}>z z</text>}
            {ex.extra === 'vein' && <path d="M150,52 l10,-8 m-4,14 l12,-4 m-18,-4 l-6,-10" stroke="#d0001e" strokeWidth={5} strokeLinecap="round" />}
            {ex.extra === 'sparkle' && [[178, 30], [24, 34]].map(([sx, sy], i) => (<path key={i} transform={`translate(${sx},${sy}) scale(${0.9 + 0.15 * Math.sin(f / 10 + i)})`} d="M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3 Z" fill="#fff7b0" stroke="#e0b000" strokeWidth={1.5} />))}
            {ex.extra === 'heart' && <path transform={`translate(188,30) scale(${1 + 0.08 * Math.sin(f / 8)})`} d="M0,8 C-14,-4 -8,-16 0,-8 C8,-16 14,-4 0,8 Z" fill="#ff3b5c" stroke={OL} strokeWidth={2} />}
            {ex.extra === 'cloud' && <path d="M168,40 q8,-14 20,-4 q12,-8 16,6 q10,4 0,12 l-36,0 q-10,-6 0,-14 Z" fill="#9aa0a6" stroke={OL} strokeWidth={2} />}
            {look.mole && <circle cx={138} cy={168} r={3} fill="#4a2c1c" />}
            {look.acne && [[52, 120], [148, 112], [62, 176], [140, 182], [118, 60], [80, 52], [34, 140], [166, 146], [96, 196], [126, 150]].slice(0, Math.round(10 * (typeof look.acne === 'number' ? look.acne : 1))).map(([ax, ay], i) => (<circle key={'ac' + i} cx={ax} cy={ay} r={4 + (i % 3)} fill="#e0505a" opacity={0.75} />))}
          </g>
        </g>
      </g>
    </g>
  );
};
