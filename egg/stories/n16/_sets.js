  // ------- new places for 16 Dec -------
  const flag = (g, x, z) => { cyl(g, .035, .035, 2.6, '#d9a441', x, 1.3, z, 10); ball(g, .07, '#e8c060', x, 2.66, z); add(g, new THREE.PlaneGeometry(1.1, .74), K.canvasBasic(330, 222, (c, W, H) => { c.fillStyle = D('#d8202e'); c.fillRect(0, 0, W, H); c.fillStyle = D('#ffffff'); c.beginPath(); c.arc(120, 111, 56, 0, 6.29); c.fill(); c.fillStyle = D('#d8202e'); c.beginPath(); c.arc(136, 111, 45, 0, 6.29); c.fill(); c.fillStyle = D('#ffffff'); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI + i * Math.PI / 5, r = i % 2 ? 12 : 30; c[i ? 'lineTo' : 'moveTo'](200 + Math.cos(a) * r, 111 + Math.sin(a) * r); } c.fill(); }), x + .58, 2.18, z, false); };
  const office = (g, night) => {
    room(g, { paper: night ? K.damask('#3a4a80', '#2c3868') : K.damask('#a8c4e0', '#86a6c8'), floor: 'marble', wins: [-3.6, 3.6], view: night ? 'night' : 'day', curtain: '#a8323f', dado: '#6a3f26' });
    sign(g, 'CUMHURBAŞKANLIĞI', 0, 3.35, -5.7, 2.5, '#8a1f2a'); flag(g, -2.6, -3.0); flag(g, 2.0, -3.0);
    rbox(g, 1.0, 1.9, .2, '#7a2a30', 0, 1.15, -2.25, .1); torus(g, .5, .07, '#d9a441', 0, 2.1, -2.2, Math.PI);
    rbox(g, 2.7, .12, .9, '#8a532f', 0, .86, -.95); rbox(g, 2.6, .78, .1, '#6a3f26', 0, .41, -.55); rbox(g, .7, .1, .04, '#d9a441', 0, .55, -.49);
    lathe(g, [[0, 0], [.14, 0], [.02, .06], [.02, .3], [.16, .34], [0, .42]], '#2f6a5a', -1.1, .92, -1.1);
    for (const x of [.85, 1.12]) rbox(g, .36, .08, .3, '#e8dcc0', x, .96 + (x - .85) * .2, -1.1);
    rug(g, '#8a2f3a'); K.chandelier(g, 0, 5.0, -3.5, .8);
  };
  makeSet('baskan', (g) => office(g, false), DAY);
  makeSet('baskanGece', (g) => office(g, true), NIGHT);
  makeSet('yemekhane', (g) => {
    room(g, { paper: K.damask('#f8dc9a', '#e8c478'), floor: 'marble', wins: [-3.8, 3.8], curtain: '#2f7a6a' });
    sign(g, 'OKUL YEMEKHANESİ', 0, 3.3, -5.7, 2.6, '#2f6a5a'); K.clockFace(g, 2.4, 3.2, -5.8, .4);
    rbox(g, 3.6, .1, .8, '#c8965a', 0, .76, -.8); for (const x of [-1.6, 1.6]) rbox(g, .12, .72, .6, '#8a532f', x, .36, -.8); rbox(g, 3.5, .5, .06, '#a86b3c', 0, .45, -.45);
    for (const x of [-3.2, 3.2]) { rbox(g, 1.6, .1, .7, '#c8965a', x, .7, -2.8); for (const s of [-.6, .6]) rbox(g, .1, .7, .5, '#8a532f', x + s, .35, -2.8); }
  }, DAY);
  makeSet('okulyolu', (g, d) => {
    K.marbleFloor(g, 40, 22, '#b8b4a8', '#a8a498', 1.0); K.skyDrum(g, 'day');
    add(g, new THREE.PlaneGeometry(14, 2.9), mat('#4a4a58'), 0, .006, -1.75, false).rotation.x = -Math.PI / 2;
    for (let x = -6.4; x < 6.5; x += .8) if (Math.abs(x) > 1.2) rbox(g, .42, .012, .09, '#f4ecd8', x, .014, -1.75, .004);
    d.zebra = []; for (let i = 0; i < 9; i++) d.zebra.push(rbox(g, 1.6, .014, .17, '#fdfaf0', 0, .02, -3.0 + i * .31, .004));
    K.facade(g, 0, -6.4, 5.2, '#f0b878', 3, 'İLKOKUL', '#1f4a7a'); K.facade(g, -5.4, -6.6, 4.4, '#e8d0a0', 2); K.facade(g, 5.4, -6.6, 4.4, '#a8c0d8', 2);
    K.tree(g, -3.0, -3.8, .9); K.tree(g, 3.0, -3.8, .9);
    d.pole = new THREE.Group(); g.add(d.pole); const x = 1.45, z = -3.15;
    cyl(d.pole, .05, .07, 2.5, '#2a2a38', x, 1.25, z, 12); rbox(d.pole, .32, .66, .24, '#22222e', x, 2.75, z, .08);
    d.red = ball(d.pole, .1, basic(HDR(2.6, .3, .2)), x, 2.9, z + .13); d.green = ball(d.pole, .1, basic(HDR(.3, 2.4, .6)), x, 2.62, z + .13);
    d.bars = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const px = s * (1.1 + i * .38); const b = new THREE.Group(); g.add(b); cyl(b, .03, .03, .55, '#e8b23e', px, .28, -.15, 8); rbox(b, .38, .06, .04, '#e8b23e', px, .5, -.15, .01); d.bars.push(b); }
  }, DAY);
  makeSet('meydan', (g) => {
    K.marbleFloor(g, 30, 20, '#d8ccb4', '#b09a80', .9); K.skyDrum(g, 'day');
    K.facade(g, -6, -7.4, 4.4, '#e0b080', 3, 'BELEDİYE', '#2f4a7a'); K.facade(g, -1.5, -7.6, 4.4, '#e8d0a0', 3); K.facade(g, 3.0, -7.4, 4.4, '#d8a8a0', 3, 'KIRAATHANE', '#6a3a1f'); K.facade(g, 7.4, -7.6, 4.4, '#a8c0d8', 3);
    K.fountain(g, .2, -4.2); K.tree(g, -3.6, -3.6, .9); K.tree(g, 4.0, -3.6, .9); K.lampPost(g, -2.6, -2.4); K.lampPost(g, 2.8, -2.4); K.bench(g, -4.0, -1.8);
  }, DAY);
  makeSet('meydanGece', (g) => {
    K.marbleFloor(g, 30, 20, '#9a8a90', '#80707a', .9); K.skyDrum(g, 'night');
    K.facade(g, -6, -7.4, 4.4, '#c89a80', 3, 'BELEDİYE', '#2f4a7a'); K.facade(g, -1.5, -7.6, 4.4, '#b8a0b0', 3); K.facade(g, 3.0, -7.4, 4.4, '#c8b090', 3);
    K.fountain(g, .2, -4.2); K.lampPost(g, -2.6, -2.4, true); K.lampPost(g, 2.8, -2.4, true); K.bench(g, -4.0, -1.8);
  }, DUSK);
  makeSet('salon', (g, d) => {
    room(g, { paper: K.damask('#f0b8a0', '#d89a84'), wins: [-3.8, 3.8], curtain: '#3a7a9a' });
    K.sofa(g, -2.6, -3.2, '#2f7a6a'); K.bookshelf(g, 3.4, -5.4, 1.6, 2.8); rug(g, '#6a3a8a'); K.chandelier(g, 0, 4.8, -3.5, .7);
    d.table = new THREE.Group(); g.add(d.table);
    rbox(d.table, 1.5, .09, .7, '#8a532f', .25, .76, -.85); for (const x of [-.4, .9]) rbox(d.table, .09, .72, .55, '#6a3f26', x, .36, -.85);
  }, WARM);
  makeSet('agac', (g, d) => {   // the neighbour's apple tree
    K.marbleFloor(g, 30, 20, '#8fb868', '#86ae60', 1.6); K.skyDrum(g, 'day');
    K.facade(g, -5.2, -6.4, 4.4, '#e8c8a0', 2); K.facade(g, 4.8, -6.6, 4.4, '#a8c0d8', 2);
    d.tree = new THREE.Group(); d.tree.position.set(.9, 0, -1.7); g.add(d.tree);
    cyl(d.tree, .16, .24, 2.0, '#8a532f', 0, 1.0, 0, 10); cyl(d.tree, .06, .09, 1.0, '#8a532f', -.45, 1.95, .1, 8).rotation.z = 1.2;
    for (const [x, y, z, r] of [[0, 2.85, 0, .85], [-.6, 2.55, 0, .55], [.65, 2.55, 0, .6], [0, 3.45, 0, .55]]) ball(d.tree, r, '#4f9a4a', x, y, z);
    d.apples = []; for (let i = 0; i < 34; i++) { const a = i * 2.399, h = 1 - 2 * ((i + .5) / 34), r = Math.sqrt(1 - h * h); d.apples.push(ball(d.tree, .075, '#d8302e', Math.cos(a) * r * .9, 2.85 + h * .8, Math.abs(Math.sin(a)) * r * .9 + .05)); }
    d.ground = []; for (let i = 0; i < 26; i++) d.ground.push(ball(g, .085, '#d8302e', -.9 + ((i * 37) % 29) / 29 * 2.9, .09, -1.15 + ((i * 17) % 11) / 11 * .9));
    for (let i = 0; i < 9; i++) rbox(g, .12, .8, .06, '#f4ecd8', -3.9 + i * .28, .4, -3.0, .02); rbox(g, 2.5, .08, .05, '#f4ecd8', -2.8, .55, -2.96, .02);
  }, DAY);
  makeSet('camur', (g, d) => {
    K.marbleFloor(g, 40, 22, '#b89a74', '#a88a66', 1.4); K.skyDrum(g, 'day');
    for (const [x, z, s] of [[-5.4, -4.6, 1.1], [-2.0, -5.2, .9], [1.6, -4.8, 1.0], [5.2, -5.0, 1.15], [8.4, -4.4, 1.0]]) K.tree(g, x, z, s);
    d.mud = new THREE.Group(); g.add(d.mud);
    for (const [x, z, r] of [[.9, -1.55, .75], [1.6, -1.35, .5], [.35, -1.4, .45]]) add(d.mud, new THREE.CircleGeometry(r, 28), mat('#6a4628'), x, .012 + r * .004, z, false).rotation.x = -Math.PI / 2;
  }, DAY);
  makeSet('insaat', (g, d) => {
    K.marbleFloor(g, 40, 22, '#c8b498', '#b8a488', 1.2); K.skyDrum(g, 'day');
    K.facade(g, -6, -6.8, 4.4, '#e8d0a0', 2); K.facade(g, 6, -6.8, 4.4, '#d8a8a0', 2);
    add(g, new THREE.PlaneGeometry(4.2, 3.2), mat('#d8c8a8'), .9, 1.6, -2.7, false);
    rbox(g, 1.15, 2.1, .08, '#4a2f20', .9, 1.05, -2.66); ball(g, .06, '#e8b23e', 1.3, 1.05, -2.58); sign(g, 'ŞANTİYE', .9, 2.7, -2.64, 2.0, '#8a5a1a');
    d.wall = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { const x = .9 - 1.25 + c * .5 + (r % 2 ? .12 : -.12); const b = rbox(g, .47, .235, .26, r % 3 ? '#c8583a' : '#b84a32', x, .13 + r * .25, -2.3, .02); b.userData = { r, c, x }; d.wall.push(b); }
    for (let i = 0; i < 12; i++) rbox(g, .47, .23, .26, '#c8583a', -3.2 + (i % 4) * .5, .12 + Math.floor(i / 4) * .24, -1.7, .02);
    for (const s of [-1, 1]) cyl(g, .04, .04, 3.6, '#c8965a', 3.9 + s * .6, 1.8, -2.4, 8); for (const y of [1.2, 2.4, 3.5]) rbox(g, 1.5, .08, .5, '#a86b3c', 3.9, y, -2.4, .02);
  }, DAY);
  makeSet('gures', (g) => {
    K.marbleFloor(g, 30, 20, '#d8ccb4', '#b09a80', .9); K.skyDrum(g, 'day');
    K.facade(g, -5, -7.2, 4.4, '#d8a8a0', 3, 'KIRAATHANE', '#6a3a1f'); K.facade(g, -.4, -7.4, 4.4, '#e8d0a0', 3); K.facade(g, 4.2, -7.2, 4.4, '#a8c0d8', 3);
    K.tree(g, -3.8, -3.4, 1); K.tree(g, 3.8, -3.4, 1); sign(g, 'BİLEK GÜREŞİ', 0, 2.75, -3.4, 2.6, '#8a1f2a');
    cyl(g, .42, .42, .07, '#8a532f', 0, .96, -.95, 28); cyl(g, .07, .09, .94, '#6a3f26', 0, .48, -.95, 10); cyl(g, .3, .32, .06, '#6a3f26', 0, .03, -.95, 24);
  }, DAY);
  makeSet('nehir', (g, d) => {   // storm on the river bank
    K.marbleFloor(g, 40, 14, '#7a8a5a', '#6a7a4e', 1.4); K.skyDrum(g, 'night');
    K.facade(g, -7.2, -3.4, 3.4, '#c89a80', 2); K.facade(g, 7.2, -3.4, 3.4, '#b8a0b0', 2);
    d.water = add(g, new THREE.PlaneGeometry(9.6, 5), basic(D('#3a6aa8'), { transparent: true, opacity: .92 }), 0, .03, -5.0, false); d.water.rotation.x = -Math.PI / 2;
    d.waves = []; for (let i = 0; i < 36; i++) { const b = ball(g, .2, basic(D('#8ab8e0')), -4.4 + (i % 12) * .8, .02, -3.0 - Math.floor(i / 12) * 1.1); b.scale.set(1.8, .25, .5); d.waves.push(b); }
    d.bags = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) { const b = ball(g, .2, r % 2 ? '#c8a870' : '#b8985e', -3.6 + c * .6 + (r % 2 ? .3 : 0), .13 + r * .2, -2.35); b.scale.set(1.6, .65, 1); b.userData.n = r * 13 + ((c * 5) % 13); d.bags.push(b); }
  }, DARK);
