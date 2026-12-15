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

