// ------------------------------------------------------------------ shots (16 Dec: "Ya yarın uyanırken dünyadaki tek insan sen olsaydın?")
const P = (name, x, z, o = {}) => ({ name, x, z, ...o });
const ARDA = (x, z, o) => P('arda', x, z, o);
const ST = (s, a, b, c, o = {}) => ({ s, a, b, c, ...o });
const wig = t => Math.sin(t * 6);
const UP = [95, 60], HOLD = [70, 80], HI = [150, 20], DOWN = [12, 8];
const C = (x, y, z, sp, az = 0, el = 5) => [x, y, z, sp, az, el];
const pr = (k, x, y, z, o = {}) => ({ k, x, y, z, ...o });
const held = (k, name, side, o = {}) => ({ k, hold: [name, side], x: 0, y: 0, z: 0, ...o });
const burst = (x, y, z, u, to) => pr('flour', x, y, z, { p: u, to });
const gold2 = () => [pr('gold', -.9, .93, -3.1), pr('gold', .9, .93, -3.1)];
const cnt = () => [pr('counter', -2.6, 0, -.85), pr('simit', -2.9, 1.0, -.85), pr('simit', -2.5, 1.0, -.85)];
const sat = (o) => P('satici', .95, -2.45, o);
const kitP = () => [pr('pot', -.65, .86, -.85), pr('bowl', .7, .92, -.75)];
const other = (u, o = {}) => P('can', mix(3.6, 1.0, S(clamp(u * 1.1))), -1.1, { walking: u < .9, expr: 'smile', look: -.9, ...o });

const LONG = {
  a1: ST('kuyumcu', C(0, 1.45, -2.6, 4.2, -8, 4), C(0, 1.4, -2.9, 2.8, 0, 4), (u) => [ARDA(mix(-1.9, -.9, u), -1.2, { expr: 'worried', look: .6, armR: HOLD })], { cu: 'arda', props: () => [held('simit', 'arda', 1), ...gold2()] }),
  a2: ST('kuyumcu', C(-.8, 1.4, -1.6, 2.6, 6, 3), C(-.6, 1.45, -1.6, 1.8, 0, 3), () => [ARDA(-.9, -1.2, { expr: 'surprised', talk: true, armL: HI, armR: HI })], { cu: 'arda', props: gold2 }),
  a3: ST('cadde', C(0, 1.6, -1.4, 8.4, 0, 6), C(0, 1.8, -1.4, 10.4, 0, 8), () => [ARDA(0, -1.2, { expr: 'worried', look: .2 })], { cu: null }),
  b1: ST('yatak', C(.15, 1.4, -1.2, 3.4, 10, 9), C(.30, 1.45, -1.2, 2.3, 0, 6), (u) => [ARDA(.45, -.85, { expr: 'neutral', blink: u < .3 ? 1 : undefined, look: .4 })], { cu: 'arda' }),
  b2: ST('yatak', C(.45, 1.5, -1.4, 4.4, -12, 12), C(.35, 1.4, -1.2, 3.0, -4, 8), (u) => [ARDA(.45, -.85, { expr: 'worried', look: mix(-.7, .7, u), lookY: .3 })], { cu: null }),
  b3: ST('yatak', C(.30, 1.45, -1.2, 2.4, 8, 3), C(.30, 1.5, -1.2, 1.7, 2, 3), () => [ARDA(.45, -.85, { expr: 'worried', talk: true, armL: [100, 20], armR: [100, 20], look: .6 })], { cu: 'arda', th: ['arda', 'ANNE?', .3, 'soft'] }),
  b4: ST('yatak', C(1.0, 1.45, -1.2, 3.2, -6, 5), C(1.6, 1.45, -1.2, 2.4, -3, 4), (u) => [ARDA(mix(.45, 1.45, S(clamp(u * 1.2))), -.85, { expr: 'surprised', walking: u < .8, look: .9 })], { cu: null }),
  b4a: ST('mutfak', C(0, 1.4, -1.6, 4.0, -10, 9), C(-.3, 1.35, -1.6, 3.0, -2, 7), (u) => [ARDA(mix(2.2, .7, clamp(u * 1.5)), -1.6, { expr: 'worried', walking: u < .66, look: -.6 })], { cu: null, props: kitP }),
  b5: ST('ayna', C(-.9, 1.3, -1.5, 2.6, 10, 4), C(-.9, 1.45, -1.5, 2.0, 2, 3), () => [ARDA(-1.0, -1.5, { expr: 'neutral', look: .2, talk: true })], { cu: 'arda' }),
  c1: ST('cadde', C(-1.0, 1.5, -1.2, 5.6, -10, 7), C(.4, 1.45, -1.2, 4.6, 4, 6), (u) => [ARDA(mix(-3, .4, u), -1.2, { expr: 'surprised', walking: true, fast: true, look: .6 })], { move: true }),
  c2: ST('cadde', C(5.0, 1.5, -1.2, 5.8, 8, 6), C(5.8, 1.5, -1.2, 4.6, 0, 5), (u) => [ARDA(mix(2.4, 5.0, u), -1.1, { expr: 'worried', walking: true, look: .9 })], { move: true }),
  c3: ST('dolmus', C(-.5, 1.6, -1.0, 4.4, -8, 5), C(0, 1.55, -1.0, 3.6, 2, 4), (u, t) => [ARDA(-.2, -.8, { expr: 'grin', talk: true, armL: [95 + wig(t) * 15, 60], armR: [95 - wig(t) * 15, 60] })], { cu: 'arda' }),
  c4: ST('cadde', C(-2.4, 1.4, -2.0, 3.6, 8, 4), C(-2.7, 1.4, -2.0, 2.6, 2, 3), (u, t) => [ARDA(-2.3, -2.6, { expr: 'laugh', armR: [150, 30 + wig(t * 3) * 10], look: .6 })], { cu: 'arda', th: ['arda', 'TÜÜÜT!', .35, 'angry'] }),
  c4a: ST('cadde', C(.6, 2.0, -2.4, 6.0, 0, 12), C(.6, 2.2, -2.4, 5.0, 4, 10), (u) => [ARDA(mix(-1.5, .2, u), -1.2, { expr: 'neutral', walking: true, look: .5, lookY: .3 })], { move: true }),
  c4b: ST('cadde', C(0, 1.3, -1.2, 3.8, -8, 5), C(.2, 1.35, -1.2, 3.0, 0, 4), (u, t) => [ARDA(0, -1.2, { expr: 'worried', look: Math.sin(t * 5) * .9, armR: UP })], { cu: 'arda' }),
  d1: ST('sokak', C(-1.5, 1.3, -1.2, 3.4, 8, 6), C(-1.7, 1.35, -1.2, 2.5, 0, 5), (u) => [ARDA(mix(0, -1.2, S(clamp(u * 1.3))), -1.1, { expr: 'smile', walking: u < .7, look: -.8 })], { props: cnt }),
  d2: ST('sokak', C(-1.5, 1.3, -1.2, 3.4, 8, 6), C(-1.7, 1.35, -1.2, 2.5, 0, 5), (u) => [ARDA(-1.0, -1.1, { expr: 'surprised', look: -.8, armR: u > .3 ? HOLD : [110, 10] })], { props: (u) => [u > .3 ? held('simit', 'arda', 1) : pr('simit', -1.9, 1.15, -1.0), pr('counter', -2.6, 0, -.85), pr('simit', -2.9, 1.0, -.85)] }),
  d3: ST('sokak', C(-.9, 1.25, -1.1, 2.6, -8, 5), C(-.9, 1.25, -1.1, 1.9, -2, 4), (u) => [ARDA(-.8, -1.1, { expr: 'grin', look: -.3, armR: HOLD })], { props: (u) => [held('simit', 'arda', 1), pr('coin', mix(-1.1, -2.5, S(u)), 1.1 + Math.sin(u * Math.PI) * .45, -.9, { rz: u * 9 }), pr('counter', -2.6, 0, -.85)] }),
  d4: ST('sokak', C(-1.2, 1.35, -1.2, 3.6, 8, 5), C(-1.6, 1.4, -1.2, 2.3, 2, 4), (u, t) => [ARDA(-1.0, -1.1, { expr: 'laugh', mouth: Math.abs(wig(t * 2)), look: -.2, armR: [60, 90] })], { cu: 'arda', props: () => [held('simit', 'arda', 1), pr('counter', -2.6, 0, -.85)] }),
  d4a: ST('sokak', C(-2.4, 1.5, -1.0, 3.0, 0, 5), C(-2.3, 1.5, -1.0, 2.2, -4, 4), (u) => [ARDA(-1.9, -1.4, { expr: 'surprised', look: -.8, lookY: .5 })], { props: () => [pr('counter', -2.6, 0, -.85)] }),
  e1: ST('karakol', C(1.4, 1.45, -.6, 4.0, -8, 5), C(.8, 1.45, -.5, 3.0, 0, 4), (u) => [ARDA(mix(3.2, .9, S(u)), -.4, { expr: 'neutral', walking: u < .8, look: -.8 })], { move: true }),
  e2: ST('karakol', C(.3, 1.2, -.9, 2.4, 8, 8), C(.45, 1.1, -.9, 1.7, 0, 6), () => [ARDA(-.2, -.4, { expr: 'focused', look: .8, lookY: -.4 })], { cu: 'arda' }),
  e3: ST('karakol', C(-.2, 1.4, -.4, 2.8, 8, 4), C(-.2, 1.45, -.4, 2.0, 0, 3), () => [ARDA(-.3, -.4, { expr: 'surprised', talk: true, armR: [120, 20] })], { cu: 'arda', props: () => [held('phone', 'arda', 1, { s: 1.4 })] }),
  e4: ST('karakol', C(-.2, 1.4, -.4, 2.2, -8, 3), C(-.3, 1.45, -.4, 1.5, 0, 2), (u) => [ARDA(-.3, -.4, { expr: 'worried', look: .2, lookY: .4, armR: [130, 20] })], { cu: 'arda', props: () => [held('phone', 'arda', 1, { s: 1.4 })], th: ['arda', 'ZZZZT...', .5] }),
  e5: ST('karakol', C(.2, 1.3, -.7, 3.0, 8, 6), C(.0, 1.3, -.6, 2.2, 0, 5), (u, t) => [ARDA(-.2, -.4, { expr: 'focused', look: .6, lookY: -.5, armL: [70, 25 + wig(t * 2) * 8] })], { cu: 'arda', props: () => [held('pen', 'arda', -1)] }),
  e5a: ST('karakol', C(-.3, 1.3, -.7, 3.2, -8, 5), C(-.1, 1.3, -.6, 2.4, 0, 4), (u, t) => [ARDA(-.2, -.4, { expr: 'worried', look: .5, lookY: -.5, armL: [70, 25 + wig(t * 2) * 8] })], { cu: 'arda', props: () => [held('pen', 'arda', -1)] }),
  f1: ST('ofis', C(-.5, 1.15, -1.1, 3.0, 6, 8), C(.0, 1.1, -1.1, 2.4, -2, 7), (u) => [ARDA(mix(-2.2, -.9, u), -.6, { expr: 'surprised', walking: u < .8, look: .8 })], { props: () => [pr('cup', -.55, .92, -.95)] }),
  f2: ST('ofis', C(-.8, 1.4, -1.6, 3.4, -10, 4), C(-1.0, 1.45, -1.6, 2.5, -3, 3), (u, t) => [ARDA(-1.05, -1.6, { expr: 'laugh', tilt: Math.sin(t * 3) * 14, armL: HI })], { cu: 'arda' }),
  f3: ST('ofis', C(.2, 1.7, -1.9, 4.6, 6, 6), C(.5, 1.65, -1.9, 3.6, 0, 5), (u, t) => [ARDA(.3, -1.6, { expr: 'proud', talk: true, armR: [85, 40 + wig(t) * 20] })], { cu: 'arda' }),
  f3a: ST('ofis', C(-.5, 1.3, -1.2, 3.0, -6, 5), C(-.4, 1.3, -1.2, 2.3, 0, 4), (u) => [ARDA(-.4, -1.0, { expr: 'surprised', armR: HOLD, look: .4 })], { props: () => [held('sheet', 'arda', 1)] }),
  f4: ST('ofis', C(0, 1.3, -1.0, 2.6, 8, 4), C(0, 1.35, -1.0, 1.8, 0, 3), (u, t) => [ARDA(0, -1.0, { expr: 'worried', look: .2, armL: [90 + wig(t * 3) * 30, 40], armR: [90 - wig(t * 3) * 30, 40] })], { cu: 'arda' }),
  g1: ST('pazar', C(-.2, 1.35, -1.2, 5.2, 8, 6), C(-.2, 1.4, -1.1, 4.0, 0, 5), (u) => [ARDA(mix(-2.6, -.9, u), -.6, { expr: 'surprised', walking: u < .8, look: .8 })], { move: true }),
  g2: ST('pazar', C(-.5, 1.35, -.9, 2.8, 6, 5), C(-.7, 1.4, -.9, 2.0, 0, 4), () => [ARDA(-.9, -.6, { expr: 'smile', look: .1, armR: HOLD })], { cu: 'arda', props: () => [held('apple', 'arda', 1)] }),
  g3: ST('pazar', C(-.5, 1.35, -.9, 3.2, -8, 5), C(-.7, 1.4, -.9, 2.2, 0, 4), (u, t) => [ARDA(-.9, -.6, { expr: 'laugh', mouth: Math.abs(wig(t * 2)), armL: [70, 80], armR: [70, 80] })], { cu: 'arda', props: () => [held('crate', 'arda', -1, { s: .6 })] }),
  g4: ST('pazar', C(-.4, 1.4, -.9, 3.6, 8, 6), C(-.5, 1.4, -.9, 2.8, 0, 5), (u) => [ARDA(-.9, -.6, { expr: u > .55 ? 'surprised' : 'smile', look: .1, armR: u < .3 ? UP : DOWN, lookY: u < .3 ? .5 : -.5 })], { props: (u) => [pr('apple', -.7 + u * .1, u < .35 ? 1.2 + Math.sin(u / .35 * Math.PI) * .9 : Math.max(.1, 1.2 - (u - .35) * 2.5), -.7, { rz: u * 8 })] }),
  g4a: ST('pazar', C(-1.0, 1.0, -1.2, 3.4, -6, 6), C(-.7, 1.0, -1.2, 2.6, 0, 5), (u) => [ARDA(-.9, -.6, { expr: 'smirk', look: .8, lookY: .4 })], { props: () => [pr('crate', 3.6, .95, -1.9)] }),
  g4b: ST('pazar', C(-.6, 1.3, -1.0, 3.4, 8, 5), C(-.9, 1.3, -1.0, 2.4, 0, 4), (u) => [ARDA(-.9, -.6, { expr: 'surprised', look: .5, lookY: .5 })], { cu: 'arda', cat: [.9, -.6] }),
  h1: ST('kuyumcu', C(0, 1.5, -2.6, 4.8, 10, 4), C(-.4, 1.4, -2.8, 3.4, 0, 4), (u) => [ARDA(mix(-3, -1.2, S(clamp(u * 1.2))), -1.2, { expr: 'surprised', walking: u < .75, look: .6 })], { props: gold2 }),
  h2: ST('kuyumcu', C(-.6, 1.5, -1.8, 3.0, -6, 4), C(-.3, 1.5, -1.8, 2.2, 0, 3), () => [ARDA(-1.0, -1.3, { expr: 'surprised', armL: HI, armR: HI })], { cu: 'arda', props: gold2 }),
  h3: ST('kuyumcu', C(-.8, 1.45, -1.6, 2.8, 8, 3), C(-.9, 1.5, -1.6, 1.8, 0, 3), (u, t) => [ARDA(-.9, -1.3, { expr: 'proud', look: .2, bob: -Math.abs(Math.sin(t * 5)) * 8, armL: HI, armR: HI })], { cu: 'arda', props: () => [...gold2(), held('gold', 'arda', 1, { s: .7 })] }),
  h4: ST('kuyumcu', C(-.8, 1.4, -1.6, 2.4, -8, 3), C(-.9, 1.45, -1.6, 1.7, 0, 2), () => [ARDA(-.9, -1.3, { expr: 'worried', look: .3, armR: HOLD, armL: HOLD })], { cu: 'arda', props: () => [held('simit', 'arda', 1), held('gold', 'arda', -1, { s: .7 })] }),
  h4a: ST('kuyumcu', C(.2, 1.4, -1.2, 3.4, 10, 3), C(-.2, 1.45, -1.3, 2.6, 0, 2), () => [ARDA(-.9, -1.3, { expr: 'worried', look: .9, armR: HOLD, armL: HOLD })], { cu: 'arda', props: () => [held('gold', 'arda', -1, { s: .7 })] }),
  i1: ST('aksam', C(-.6, 1.6, -1.8, 5.8, -10, 8), C(0, 1.45, -1.5, 4.0, 2, 6), (u) => [ARDA(mix(-2.6, -.6, u), -1.0, { expr: 'neutral', walking: true, look: .8 })], { move: true }),
  i2: ST('parkGece', C(.1, 1.1, -.8, 3.6, 8, 8), C(.0, 1.1, -.8, 2.8, 0, 6), (u, t) => { const a = Math.sin(t * 2.4) * .4; return [ARDA(-.3, -.7 - 1.9 * Math.sin(a), { expr: 'neutral', look: .3, y: -.28 + 1.9 * (1 - Math.cos(a)) - .15 })]; }, { props: (u, tl, t) => [pr('swing', -.3, 2.4, -.7, { rx: Math.sin(t * 2.4) * .4 })] }),
  i3: ST('parkGece', C(-.3, 1.3, -.8, 3.2, -8, 5), C(-.6, 1.35, -.7, 2.5, 0, 4), (u, t) => { const a = Math.sin(t * 3.2) * .55; return [ARDA(-.3, -.7 - 1.9 * Math.sin(a), { expr: 'worried', look: .3, y: -.28 + 1.9 * (1 - Math.cos(a)) - .15 })]; }, { props: (u, tl, t) => [pr('swing', -.3, 2.4, -.7, { rx: Math.sin(t * 3.2) * .55 })] }),
  i3a: ST('aksam', C(-.9, 1.3, -1.2, 4.0, 8, 6), C(-.4, 1.35, -1.2, 3.0, -2, 5), (u) => [ARDA(mix(-1.6, .2, u), -1.0, { expr: 'worried', walking: true, look: .9 })], { move: true }),
  i4: ST('mutfak', C(.2, 1.35, -1.6, 3.0, -8, 5), C(.6, 1.4, -1.6, 2.2, 0, 4), () => [ARDA(.7, -1.6, { expr: 'neutral', look: -.8 })], { cu: 'arda', props: () => [pr('bowl', -.3, .92, -.65), pr('bowl', .85, .92, -.7), pr('bowl', .25, .92, -.75)] }),
  i5: ST('mutfak', C(-.2, 1.35, -1.6, 3.0, 8, 5), C(-.65, 1.4, -1.6, 2.0, 0, 4), () => [ARDA(.7, -1.6, { expr: 'worried', look: -.9, bg: true })], { props: () => [pr('bowl', -.3, .92, -.65), pr('bowl', .85, .92, -.7)] }),
  i6: ST('mutfak', C(.3, 1.35, -1.6, 3.2, -8, 5), C(.7, 1.4, -1.6, 1.9, 0, 3), () => [ARDA(.7, -1.6, { expr: 'worried', talk: true, look: -.9, armL: [55, 100] })], { cu: 'arda' }),
  i6a: ST('yatak', C(-.4, 1.4, -1.2, 3.6, 10, 5), C(1.2, 1.4, -1.2, 3.0, -4, 5), (u) => [ARDA(mix(-1.0, 1.2, u), -.85, { expr: 'worried', walking: true, look: .7 })], { move: true }),
  i7: ST('yatak', C(1.4, 1.5, -1.2, 2.8, 0, 4), C(1.7, 1.5, -1.2, 2.0, 0, 3), () => [ARDA(.45, -.85, { expr: 'worried', look: .9, lookY: .3 })], { cu: null }),
  j1: ST('mutfak', C(.6, 1.2, -1.2, 2.8, 8, 10), C(.6, 1.15, -1.1, 2.2, 0, 9), (u, t) => [ARDA(.7, -1.6, { expr: 'surprised', look: -.2, lookY: -.5 })], { props: (u, tl, t) => [pr('phoneDown', .35, .9, -.6, { rz: Math.sin(t * 40) * .08 })], th: ['arda', 'TRİİİN!', .3, 'angry'] }),
  j2: ST('mutfak', C(.2, 1.35, -1.6, 3.0, -8, 5), C(.6, 1.4, -1.6, 2.2, 0, 4), () => [ARDA(.7, -1.6, { expr: 'worried', look: .2, armL: [75, 60] })], { cu: 'arda', props: () => [held('phone', 'arda', -1)] }),
  j3: ST('mutfak', C(.4, 1.4, -1.6, 2.6, 8, 4), C(.7, 1.45, -1.6, 1.7, 0, 3), () => [ARDA(.7, -1.6, { expr: 'surprised', look: .2, armL: [75, 60] })], { cu: 'arda', props: () => [held('phone', 'arda', -1)] }),
  j4: ST('mutfak', C(.3, 1.35, -1.6, 2.8, -8, 4), C(.7, 1.4, -1.6, 1.9, 0, 3), () => [ARDA(.7, -1.6, { expr: 'smile', look: .2, armL: [75, 60] })], { cu: 'arda', props: () => [held('phone', 'arda', -1)] }),
  j5: ST('sokak', C(-.6, 1.4, -1.2, 5.0, -10, 9), C(.6, 1.35, -1.2, 3.8, 4, 6), (u) => [ARDA(mix(-2.6, -.4, u), -1.1, { expr: 'smile', walking: true, fast: true, look: .8 }), other(u)], { move: true }),
  j5a: ST('sokak', C(.2, 1.35, -1.1, 3.6, 8, 5), C(.0, 1.4, -1.1, 2.7, 0, 4), () => [ARDA(-.4, -1.1, { expr: 'smile', look: .8 }), P('can', .95, -1.1, { expr: 'smile', look: -.9, talk: true })], { cu: null }),
  j6: ST('sokak', C(-.4, 1.3, -1.1, 3.2, -8, 4), C(-.2, 1.35, -1.1, 2.3, 0, 3), () => [ARDA(-.4, -1.1, { expr: 'smile', talk: true, look: .8, armR: HOLD }), P('can', .95, -1.1, { expr: 'surprised', look: -.9 })], { cu: 'arda', props: () => [held('simit', 'arda', 1)] }),
  j7: ST('sokak', C(.1, 1.3, -1.1, 3.4, 8, 4), C(.2, 1.35, -1.1, 2.4, 0, 3), (u, t) => [ARDA(-.4, -1.1, { expr: 'laugh', bob: -Math.abs(Math.sin(t * 10)) * 10, look: .8 }), P('can', .95, -1.1, { expr: 'laugh', talk: u < .5, look: -.9, bob: -Math.abs(Math.sin(t * 10 + 1)) * 10 })], { cu: null }),
};

// ---- short: same pictures, cut to its sentences
const SHORTS = {
  s1: { ...LONG.c1, c: (u) => [ARDA(mix(-2.6, .3, u), -1.2, { expr: 'surprised', walking: true, fast: true, talk: true, look: .6, armL: HI })], a: C(-1.4, 1.5, -1.2, 4.8, -10, 6), b: C(.2, 1.45, -1.2, 3.6, 4, 5) },
  s2: LONG.c3,
  s3: LONG.d1,
  s4: LONG.d3,
  s5: LONG.e2,
  s6: LONG.e4,
  s7: LONG.h2,
  s8: LONG.i1,
  s9: LONG.j1,
  s10: { ...LONG.j3, th: ['arda', 'BU ŞEHİR BANA AİT!', .6, 'angry'] },
};

// ---- extra short: "Ya plastik olmasaydı?"
const EK = {
  n1: ST('mutfak', C(0, 1.3, -1.3, 3.2, 8, 7), C(.5, 1.25, -1.4, 2.2, 0, 5), (u) => [ARDA(.7, -1.6, { expr: u < .4 ? 'neutral' : 'surprised', look: -.2, armL: [60, 90], armR: [60, 90] })], { cu: 'arda', props: (u) => [held('tbrush', 'arda', 1), held('bottle', 'arda', -1), ...(u > .3 ? [burst(.45, 1.0, -1.4, clamp((u - .3) * 1.4), [.45, .3]), burst(.95, 1.0, -1.4, clamp((u - .4) * 1.4), [.95, .3])] : [])] }),
  n2: ST('mutfak', C(-.2, 1.2, -1.2, 3.4, -8, 8), C(-.3, 1.15, -1.1, 2.6, 0, 7), (u) => [ARDA(.7, -1.6, { expr: 'worried', look: -.6, lookY: -.4 })], { props: (u) => [pr('bottle', -.3, 0, -.5, { rz: 1.5 }), burst(-.65, .9, -.9, clamp(u * 1.2), [-.65, .2])] }),
  n3: ST('mutfak', C(.4, 1.4, -1.6, 2.6, 8, 4), C(.7, 1.45, -1.6, 1.7, 0, 3), (u) => [ARDA(.7, -1.6, { expr: 'worried', look: .2, armL: [75, 60] })], { cu: 'arda', props: (u) => [held('phone', 'arda', -1), burst(.35, 1.0, -1.5, clamp(u * 1.3), [.35, .3])] }),
  n4: ST('pazar', C(.0, 1.5, -1.0, 4.4, 8, 6), C(-.2, 1.6, -.8, 2.8, 0, 4), (u) => [ARDA(-.7, -.6, { expr: 'surprised', look: .8 }), sat({ expr: 'surprised', talk: true, look: -.6, armL: HI })], { cu: 'satici', th: ['satici', 'TORBA YOK!', .45, 'angry'] }),
  n5: ST('pazar', C(-.4, 1.45, -.6, 3.0, -6, 3), C(-.5, 1.5, -.6, 2.0, 0, 3), (u, t) => [ARDA(-.7, -.6, { expr: 'laugh', mouth: 0, armL: [60, 70], armR: [60, 70], bob: -Math.abs(Math.sin(t * 6)) * 6 })], { cu: 'arda', props: () => [pr('apple', -.95, 1.2, -.5), pr('apple', -.75, 1.35, -.5), pr('apple', -.55, 1.25, -.5), pr('apple', -.85, 1.05, -.5), pr('apple', -.6, 1.05, -.5)] }),
  n6: ST('mutfak', C(-.2, 1.35, -1.6, 3.4, 10, 5), C(-.55, 1.4, -1.6, 2.4, 0, 4), (u, t) => [P('momKisa', -.65, -1.6, { expr: 'worried', look: .2, armL: [70 + wig(t) * 15, 60], armR: [70 - wig(t) * 15, 60] }), ARDA(.7, -1.6, { expr: 'worried', look: -.8 })], { cu: 'momKisa', props: (u) => [burst(-.65, 1.5, -1.4, clamp(u * 1.3), [-.65, .9])] }),
  n7: ST('mutfak', C(0, 1.2, -1.3, 3.8, -10, 8), C(0, 1.2, -1.3, 3.0, 4, 6), (u, t) => [P('momKisa', -.65, -1.6, { expr: 'smile', look: .8, armR: [65, 60 + wig(t) * 15] }), ARDA(.7, -1.6, { expr: 'smile', look: -.9 })], { props: () => [pr('pot', -.65, .86, -.85), pr('cup', .2, .92, -.75), held('spoon', 'momKisa', 1)] }),
  n8: ST('mutfak', C(-.1, 1.4, -1.6, 2.8, 6, 3), C(-.65, 1.5, -1.6, 1.8, 0, 2), (u) => [P('momKisa', -.65, -1.6, { expr: 'smile', talk: true, look: .8, armR: [80, 40] }), ARDA(.7, -1.6, { expr: 'surprised', look: -.9 })], { cu: 'momKisa', props: () => [held('stick', 'momKisa', 1)] }),
  n9: ST('mutfak', C(.4, 1.4, -1.6, 2.6, -8, 4), C(.7, 1.45, -1.6, 1.7, 0, 3), (u, t) => [ARDA(.7, -1.6, { expr: u < .5 ? 'surprised' : 'laugh', look: .1, mouth: Math.abs(wig(t * 3)), armR: [80 + wig(t * 3) * 20, 40] })], { cu: 'arda', props: () => [held('stick', 'arda', 1)] }),
};
const BOOK = { long: LONG, short: SHORTS, ek: EK };

// ------------------------------------------------------------------ props (built once per slot, placed every frame)
function paperDraw(m, p) {
  const c = m.map.image, g = c.getContext('2d'); g.fillStyle = D('#fdfaf0'); g.fillRect(0, 0, 512, 300); g.strokeStyle = D('#c8d0e0'); g.lineWidth = 3; for (let y = 90; y < 300; y += 80) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
  const rows = ['ANNE,', 'BURADAYIM']; let n = Math.round(p * 14); g.fillStyle = D('#1f2440'); g.font = '76px Cap'; g.textBaseline = 'middle';
  rows.forEach((r, k) => { let x = 256 - g.measureText(r).width / 2; for (let i = 0; i < r.length && n > 0; i++, n--) { g.save(); g.translate(x, 100 + k * 110 + ((i * 7) % 5 - 2) * 7); g.rotate(((i * 13) % 7 - 3) * .07); g.fillText(r[i], 0, 0); g.restore(); x += g.measureText(r[i]).width; } });
  m.map.needsUpdate = true;
}
const MAKE = {
  simit: g => { torus(g, .12, .045, '#c87a2e', 0, 0, 0); for (let i = 0; i < 14; i++) { const a = i * .449; ball(g, .011, '#fff0c8', Math.cos(a) * .12, Math.sin(a) * .12, .045); } },
  counter: g => { rbox(g, 1.2, .9, .6, '#8a532f', 0, .45, 0); rbox(g, 1.34, .08, .7, '#efe8da', 0, .92, 0); },
  broom: g => { cyl(g, .02, .02, 1.0, '#a86b3c', 0, .25, 0, 8); lathe(g, [[0, 0], [.04, 0], [.16, .26], [0, .26]], '#e0b04a', 0, .72, 0).rotation.x = 0; },
  ball: g => { ball(g, .17, '#f4f0ff', 0, 0, 0); for (const [x, y, z] of [[0, 0, 1], [.8, .5, .3], [-.8, .4, .4], [.2, -.9, .4], [-.3, .9, .3]]) ball(g, .05, '#2a2638', x * .14, y * .14, z * .14); },
  orange: g => { ball(g, .095, '#ff9a1e', 0, 0, 0); ball(g, .018, '#3f7a3a', .01, .095, .02); },
  cup: g => { lathe(g, [[0, 0], [.09, 0], [.12, .2], [.1, .2], [.08, .04], [0, .04]], '#f4f0ff', 0, 0, 0); torus(g, .055, .016, '#f4f0ff', .13, .1, 0); cyl(g, .09, .09, .01, '#6a3f26', 0, .17, 0); },
  phone: g => { rbox(g, .14, .26, .03, '#20202c', 0, .04, .03, .02); rbox(g, .11, .21, .01, basic(HDR(1.1, 1.6, 2.0)), 0, .04, .05, .01); },
  phoneDown: g => { rbox(g, .26, .03, .15, '#20202c', 0, .01, 0, .012); ball(g, .012, '#8a8fb0', .09, .03, -.04); },
  photo: g => { rbox(g, .3, .36, .02, '#fdfaf0', 0, .1, .06, .01); add(g, new THREE.PlaneGeometry(.25, .27), K.canvasBasic(256, 280, (c, W, H) => { c.fillStyle = D('#bfe4ff'); c.fillRect(0, 0, W, H); c.fillStyle = D('#d8902a'); c.beginPath(); c.roundRect(60, 180, 136, 110, 50); c.fill(); c.fillStyle = D('#ffffff'); c.strokeStyle = D('#2a1a2c'); c.lineWidth = 8; c.beginPath(); c.ellipse(128, 120, 76, 72, 0, 0, 6.29); c.fill(); c.stroke(); c.fillStyle = D('#3c2218'); c.beginPath(); c.ellipse(128, 68, 66, 30, -.2, 0, 6.29); c.fill(); c.fillStyle = D('#2a1a2c'); for (const s of [-1, 1]) { c.beginPath(); c.arc(128 + s * 26, 124, 9, 0, 6.29); c.fill(); } c.beginPath(); c.arc(128, 145, 24, .2, 2.9); c.stroke(); }), 0, .12, .075, false); },
  pen: g => { cyl(g, .016, .016, .3, '#2f4ac0', 0, .06, 0, 8); lathe(g, [[0, 0], [.016, .05], [0, .05]], '#e8c060', 0, -.14, 0, 8); },
  paper: g => { const c = document.createElement('canvas'); c.width = 512; c.height = 300; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }); add(g, new THREE.PlaneGeometry(.95, .557), m, 0, 0, 0, false); g.userData.paper = m; },
  unbag: g => { rbox(g, .24, .32, .16, '#e8d8b0', 0, .1, .05, .06); rbox(g, .26, .06, .17, '#c8a870', 0, .27, .05); add(g, new THREE.PlaneGeometry(.2, .1), K.canvasBasic(256, 128, (c, W, H) => { c.fillStyle = D('#c8413e'); c.fillRect(0, 0, W, H); c.fillStyle = D('#fff'); c.font = '90px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UN', 128, 70); }), 0, .1, .14, false); },
  flour: g => { g.userData.dots = []; const m = new THREE.MeshBasicMaterial({ color: HDR(1.05, 1.05, 1.02) }); for (let i = 0; i < 150; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.012 + (i % 5) * .005, 8, 6), m); b.layers.set(1); g.add(b); g.userData.dots.push(b); } },
  bowl: g => { lathe(g, [[0, 0], [.09, 0], [.2, .11], [.17, .11], [0, .05]], '#f4f0ff', 0, -.05, 0); cyl(g, .15, .15, .01, '#e8a040', 0, .035, 0); },
  pot: g => { lathe(g, [[0, 0], [.22, 0], [.24, .26], [.2, .28], [0, .3]], '#c8413e', 0, 0, 0); ball(g, .04, '#2a2638', 0, .33, 0); },
  spoon: g => { cyl(g, .012, .012, .3, '#b8bcc8', 0, .08, .02, 8); ball(g, .04, '#b8bcc8', 0, .24, .02).scale.set(1, 1.3, .4); },
  crate: g => { rbox(g, .6, .06, .4, '#c8965a', 0, 0, 0); for (const [x, z, w, d] of [[0, .2, .6, .04], [0, -.2, .6, .04], [.3, 0, .04, .4], [-.3, 0, .04, .4]]) rbox(g, w, .18, d, '#d8a86a', x, .09, z, .015); },
  brush: g => { cyl(g, .012, .012, .34, '#8a532f', 0, .1, .02, 8); lathe(g, [[0, 0], [.025, 0], [.05, .08], [0, .13]], '#ffd24a', 0, .27, .02, 10); },
  bread: g => { const b = ball(g, .17, '#d8963a', 0, .04, .05); b.scale.set(1.35, .72, .9); for (const x of [-.08, 0, .08]) rbox(g, .025, .02, .16, '#a86b2e', x, .16, .05, .008).rotation.y = .4; },
  bee: g => { const b = ball(g, .075, '#ffc81e', 0, 0, 0); b.scale.set(1.3, 1, 1); for (const x of [-.02, .045]) torus(g, .07, .014, '#2a1a2c', x, 0, 0).rotation.y = Math.PI / 2; ball(g, .045, '#2a1a2c', -.11, .01, 0); ball(g, .012, '#ffffff', -.125, .025, .04); const wm = basic(HDR(.95, 1.05, 1.2), { transparent: true, opacity: .75 }); g.userData.wings = [-1, 1].map(s => { const w = ball(g, .05, wm, .01, .09, s * .045); w.scale.set(.8, 1.3, .25); return w; }); },
  pop: g => { g.userData.rays = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const r = rbox(g, .09, .022, .01, basic(HDR(2.4, 1.6, .4)), 0, 0, 0, .008); r.rotation.z = a; r.userData.a = a; g.userData.rays.push(r); } },
  gold: g => { for (let i = 0; i < 3; i++) rbox(g, .34, .09, .18, '#e8b630', (i - 1) * .2, .05 + (i === 1 ? .09 : 0), 0, .03); ball(g, .045, basic(HDR(2.6, 2.1, .6)), .1, .24, .1); },
  coin: g => { cyl(g, .07, .07, .015, '#f0c040', 0, 0, 0, 16).rotation.x = Math.PI / 2; },
  apple: g => { ball(g, .1, '#d8302e', 0, 0, 0); ball(g, .016, '#3f7a3a', 0, .1, 0); },
  sheet: g => { rbox(g, .3, .4, .01, '#fdfaf0', 0, .05, .05, .004); },
  tbrush: g => { rbox(g, .03, .3, .03, '#e8f4ff', 0, .1, .02, .012); rbox(g, .05, .07, .04, '#4aa0e0', 0, .27, .02, .01); },
  bottle: g => { lathe(g, [[0, 0], [.07, 0], [.075, .22], [.03, .3], [.03, .34], [0, .34]], basic(HDR(.75, .95, 1.2), { transparent: true, opacity: .55 }), 0, 0, 0); },
  stick: g => { cyl(g, .014, .018, .38, '#a86b3c', 0, .1, .02, 8); ball(g, .02, '#6a4a2c', 0, .3, .02); for (const [y, r] of [[.24, .3], [.17, -.3]]) rbox(g, .09, .014, .014, '#a86b3c', r * .1, y, .03, .005).rotation.z = r; },
  swing: g => { for (const s of [-1, 1]) cyl(g, .012, .012, 1.9, '#6a3f26', s * .42, -.95, 0, 6); rbox(g, 1.0, .07, .34, '#c8965a', 0, -1.92, 0, .02); for (const s of [-1, 1]) cyl(g, .035, .035, .5, '#4a3a2c', s * .42, .05, 0, 8).rotation.z = Math.PI / 2; },
};
const pool = {};
function placeProps(list, set, t) {
  for (const o of Object.values(pool)) o.visible = false;
  const n = {};
  for (const p of list) {
    const id = p.k + (n[p.k] = (n[p.k] || 0) + 1);
    let o = pool[id]; if (!o) { o = pool[id] = new THREE.Group(); MAKE[p.k](o); scene.add(o); }
    o.visible = true; o.scale.setScalar(p.s || 1); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
    if (p.hold) { const toon = toons[p.hold[0] + '1']; const h = toon && toon.hand(p.hold[1]); if (!h) { o.visible = false; continue; } o.position.copy(h); o.position.z += .03; }
    else o.position.set(set.x + p.x, p.y, p.z);
    if (p.k === 'paper') paperDraw(o.userData.paper, p.p ?? 1);
    if (p.k === 'bee') o.userData.wings.forEach((w, i) => w.rotation.x = Math.sin(t * 55) * .6 * (i ? 1 : -1));
    if (p.k === 'pop') o.userData.rays.forEach(r => { const d = .1 + .16 * p.p; r.position.set(Math.cos(r.userData.a) * d, Math.sin(r.userData.a) * d, 0); r.visible = p.p < .99; });
    if (p.k === 'flour') {                       // a thrown handful: flies from the hand to the face, then drifts down
      o.position.set(set.x, 0, 0); const k = p.p;
      o.userData.dots.forEach((b, i) => { const hs = k2 => { const v = Math.sin(i * k2 + 1.3) * 43758.5453; return v - Math.floor(v); }, a = hs(12.9898), c = hs(78.233), e = hs(39.425); const q = clamp(k * 1.5 - a * .45); b.visible = k > 0 && q > 0 && k < .995;
        const tx = p.to[0] + (c - .5) * .8, ty = p.to[1] + (e - .5) * .9; b.position.set(mix(p.x, tx, q), mix(p.y, ty, q) + Math.sin(q * Math.PI) * .35 * (e - .3) - Math.max(0, k - .7) * .9 * a, p.z + (a - .5) * .35 + .12); });
    }
  }
}
