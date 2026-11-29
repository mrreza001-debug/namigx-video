// poses.js — body language for makePerson(): actionPose(action, t, k) returns {pose, face, mouthK, move}
// Joint convention (from /zach-d-films): arm hangs -Y. Sh.x<0 = arm forward/up, lSh.z>0 / rSh.z<0 = arm out to the side.
// El.x<0 = forearm bends forward. Hip.x<0 = leg forward, Kn.x>0 = shin back. head.x>0 = look down, head.y = turn.
export const STAND = { lSh: [0.05, 0, 0.12], rSh: [0.05, 0, -0.12], lEl: [-0.22, 0, 0], rEl: [-0.22, 0, 0], lHip: [0, 0, 0.04], rHip: [0, 0, -0.04] };
const S = Math.sin;
const add = (a, b) => { const o = { ...a }; for (const k in b) { if (k === 'drop') { o.drop = (o.drop || 0) + b.drop; continue; } const v = o[k] || [0, 0, 0]; o[k] = [v[0] + b[k][0], v[1] + b[k][1], v[2] + b[k][2]]; } return o; };
const breathe = (t) => ({ chest: [0.015 * S(t * 2.1), 0, 0], head: [0.01 * S(t * 1.3 + 1), 0.04 * S(t * 0.5), 0] });
const SIT = { lHip: [-1.45, 0, 0.08], rHip: [-1.45, 0, -0.08], lKn: [1.45, 0, 0], rKn: [1.45, 0, 0], drop: -0.47, lSh: [-0.3, 0, 0.1], rSh: [-0.3, 0, -0.1], lEl: [-0.9, 0, 0], rEl: [-0.9, 0, 0] };

export function walkCycle(t, speed = 1, amp = 1) {
  const p = t * 6.5 * speed, a = 0.5 * amp;
  return {
    lHip: [-S(p) * a, 0, 0.03], rHip: [S(p) * a, 0, -0.03],
    lKn: [Math.max(0, S(p + 1.6)) * a * 1.3, 0, 0], rKn: [Math.max(0, -S(p + 1.6)) * a * 1.3, 0, 0],
    lSh: [S(p) * a * 0.7, 0, 0.1], rSh: [-S(p) * a * 0.7, 0, -0.1], lEl: [-0.35, 0, 0], rEl: [-0.35, 0, 0],
    chest: [0.04, S(p) * 0.08, 0], drop: -Math.abs(S(p)) * 0.02 * amp,
  };
}

// returns { pose, face, talk (0..1 hand gesture strength) }
export function actionPose(action = 'idle', t = 0, opt = {}) {
  const b = breathe(t);
  const talkArm = (k = 1) => ({ rSh: [-0.35 - 0.15 * S(t * 3.1) * k, 0, -0.18], rEl: [-1.0 - 0.35 * S(t * 4.2 + 1) * k, 0.2, 0], lSh: [-0.12 + 0.08 * S(t * 2.3) * k, 0, 0.14], lEl: [-0.5 - 0.2 * S(t * 3.3) * k, 0, 0] });
  switch (action) {
    case 'talk': return { pose: add({ ...STAND, ...talkArm() }, b), face: opt.face || 'neutral' };
    case 'explain': return { pose: add({ ...STAND, ...talkArm(1.5), lSh: [-0.5 - 0.2 * S(t * 2.7), 0, 0.3], lEl: [-1.2, 0, 0] }, b), face: opt.face || 'happy' };
    case 'happy': return { pose: add({ ...STAND, lSh: [0.05, 0, 0.25], rSh: [0.05, 0, -0.25] }, { ...b, drop: Math.abs(S(t * 5)) * 0.015 }), face: 'happy' };
    case 'laugh': return { pose: add({ ...STAND, chest: [-0.15 + 0.05 * S(t * 12), 0, 0], lSh: [-0.2, 0, 0.3], rSh: [-0.2, 0, -0.3], lEl: [-1.4, 0, 0], rEl: [-1.4, 0, 0] }, b), face: 'laugh' };
    case 'cheer': return { pose: add({ ...STAND, lSh: [-0.2, 0, 2.6 + 0.15 * S(t * 7)], rSh: [-0.2, 0, -2.6 - 0.15 * S(t * 7)], lEl: [-0.2, 0, 0], rEl: [-0.2, 0, 0] }, { drop: -Math.abs(S(t * 6)) * 0.05 }), face: 'happy' };
    case 'wave': return { pose: add({ ...STAND, rSh: [-0.2, 0, -2.5], rEl: [-0.5 + 0.4 * S(t * 9), 0, 0] }, b), face: 'happy' };
    case 'point': return { pose: add({ ...STAND, rSh: [-1.45, 0.2, -0.15], rEl: [-0.1, 0, 0] }, b), face: opt.face || 'neutral' };
    case 'shock': return { pose: add({ ...STAND, chest: [-0.12, 0, 0], lSh: [-0.7, 0, 0.6], rSh: [-0.7, 0, -0.6], lEl: [-1.8, 0, 0], rEl: [-1.8, 0, 0], head: [-0.1, 0, 0] }, { drop: -0.02 }), face: 'shock' };
    case 'scared': return { pose: add({ ...STAND, chest: [0.25, 0, 0], lSh: [-1.0, 0, 0.3], rSh: [-1.0, 0, -0.3], lEl: [-2.0, 0, 0], rEl: [-2.0, 0, 0], lHip: [-0.3, 0, 0.1], rHip: [-0.3, 0, -0.1], lKn: [0.6, 0, 0], rKn: [0.6, 0, 0], drop: -0.1 + 0.01 * S(t * 30) }, {}), face: 'scared' };
    case 'cry': return { pose: add({ ...STAND, chest: [0.22 + 0.03 * S(t * 8), 0, 0], head: [0.35, 0, 0], lSh: [-0.95, 0, 0.22], rSh: [-0.95, 0, -0.22], lEl: [-2.2, 0, 0], rEl: [-2.2, 0, 0] }, {}), face: 'cry' };
    case 'sad': return { pose: add({ ...STAND, chest: [0.18, 0, 0], head: [0.35, 0, 0], lSh: [0.1, 0, 0.05], rSh: [0.1, 0, -0.05] }, b), face: 'sad' };
    case 'tired': return { pose: add({ ...STAND, chest: [0.2, 0, 0.02], head: [0.25, 0, 0.08], lSh: [0.1, 0, 0.04], rSh: [0.1, 0, -0.04], lEl: [-0.1, 0, 0], rEl: [-0.1, 0, 0] }, b), face: 'tired' };
    case 'think': return { pose: add({ ...STAND, rSh: [-0.55, 0, 0.15], rEl: [-2.35, 0.3, 0], lSh: [-0.35, 0, 0.25], lEl: [-1.35, 0, 0], head: [-0.05, 0.15, 0.12] }, b), face: 'think' };
    case 'angry': return { pose: add({ ...STAND, chest: [0.05, 0, 0], lSh: [0.2, 0, 0.6], rSh: [0.2, 0, -0.6], lEl: [-1.5, -0.8, 0], rEl: [-1.5, 0.8, 0], head: [-0.06, 0, 0] }, b), face: 'angry' };
    case 'shy': return { pose: add({ ...STAND, head: [0.3, 0.3, 0.15], lSh: [0.25, 0, 0.05], rSh: [0.25, 0, -0.05], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] }, b), face: 'shy' };
    case 'phone': return { pose: add({ ...STAND, rSh: [-0.6, 0, -0.05], rEl: [-1.4, 0, 0], lSh: [-0.5, 0, 0.1], lEl: [-1.3, 0, 0], head: [0.35, 0, 0] }, b), face: opt.face || 'neutral', hold: { prop: 'phone', hand: 'rWr' } };
    case 'call': return { pose: add({ ...STAND, rSh: [-0.25, 0, -0.05], rEl: [-2.5, 0, 0.2] }, b), face: opt.face || 'neutral', hold: { prop: 'phone', hand: 'rWr' } };
    case 'eat': return { pose: add({ ...SIT, rSh: [-0.7 + 0.2 * S(t * 4), 0, -0.1], rEl: [-1.6 - 0.4 * S(t * 4), 0, 0], head: [0.15, 0, 0] }, b), face: 'neutral', sit: true };
    case 'sit': return { pose: add({ ...SIT }, b), face: opt.face || 'neutral', sit: true };
    case 'sitTalk': return { pose: add({ ...SIT, rSh: [-0.5 - 0.15 * S(t * 3), 0, -0.2], rEl: [-1.2 - 0.3 * S(t * 4), 0, 0] }, b), face: opt.face || 'neutral', sit: true };
    case 'sitSad': return { pose: add({ ...SIT, chest: [0.25, 0, 0], head: [0.35, 0, 0] }, b), face: 'sad', sit: true };
    case 'sitPhone': return { pose: add({ ...SIT, rSh: [-0.7, 0, -0.05], rEl: [-1.3, 0, 0], lSh: [-0.6, 0, 0.1], lEl: [-1.2, 0, 0], head: [0.4, 0, 0] }, b), face: opt.face || 'neutral', sit: true, hold: { prop: 'phone', hand: 'rWr' } };
    case 'tavla': return { pose: add({ ...SIT, chest: [0.25, 0, 0], head: [0.35, 0, 0], rSh: [-0.95 - 0.25 * Math.max(0, S(t * 2.5)), 0.2, -0.15], rEl: [-0.7, 0, 0] }, b), face: opt.face || 'happy', sit: true };
    case 'watchTV': return { pose: add({ ...SIT, chest: [-0.08, 0, 0], head: [-0.03, 0, 0] }, b), face: opt.face || 'neutral', sit: true };
    case 'walk': return { pose: walkCycle(t, 1, 1), face: opt.face || 'neutral', walk: 1 };
    case 'run': return { pose: { ...walkCycle(t, 1.7, 1.6), chest: [0.25, 0, 0] }, face: opt.face || 'neutral', walk: 2.4 };
    case 'kneel': return { pose: { lHip: [-1.5, 0, 0.1], lKn: [1.5, 0, 0], rHip: [0.1, 0, -0.1], rKn: [1.6, 0, 0], drop: -0.42, chest: [0.15, 0, 0] }, face: opt.face || 'sad' };
    case 'lie': return { pose: { lSh: [0, 0, 0.2], rSh: [0, 0, -0.2] }, face: 'tired', lie: true };
    case 'wake': return { pose: { chest: [0.3 - 0.3 * Math.min(1, t / 1.5), 0, 0], head: [0.2, 0.3 * S(t * 2), 0], lSh: [-0.6, 0, 0.3], rSh: [-0.6, 0, -0.3], lEl: [-1.2, 0, 0], rEl: [-1.2, 0, 0], ...SIT, drop: -0.85 }, face: t < 0.8 ? 'tired' : 'shock', sitGround: true };
    case 'hug': return { pose: add({ ...STAND, lSh: [-1.3, 0, 0.5], rSh: [-1.3, 0, -0.5], lEl: [-1.0, -0.5, 0], rEl: [-1.0, 0.5, 0], head: [0.1, 0.3, 0] }, b), face: 'happy' };
    case 'carry': return { pose: add({ ...STAND, lSh: [-0.9, 0, 0.2], rSh: [-0.9, 0, -0.2], lEl: [-0.8, 0, 0], rEl: [-0.8, 0, 0] }, b), face: opt.face || 'neutral' };
    case 'play': return { pose: add({ ...SIT, lSh: [-0.9, 0, 0.3], lEl: [-1.4, 0, 0], rSh: [-0.6, 0, -0.2], rEl: [-1.2 - 0.25 * S(t * 10), 0, 0], head: [0.15, -0.2, 0] }, b), face: 'happy', sit: true, hold: { prop: 'guitar', hand: 'root' } };
    case 'sleep': return { pose: {}, face: 'tired', lie: true };
    case 'fall': { const k = Math.min(1, t / 0.7); return { pose: { chest: [-0.4 * k, 0, 0], lSh: [-2 * k, 0, 0.6], rSh: [-2 * k, 0, -0.6] }, face: 'shock', fall: k }; }
    default: return { pose: add({ ...STAND }, b), face: opt.face || 'neutral' };
  }
}
