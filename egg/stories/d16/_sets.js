  makeSet('ayna', (g, d) => {   // hall with a tall mirror: what it shows is only the empty wall behind the viewer
    room(g, { paper: K.damask('#f0c8a0', '#d8a074'), wins: [-4.6, 4.6], curtain: '#3a7a9a' });
    rbox(g, 1.7, 2.6, .12, '#c8922e', 0, 1.55, -2.6, .06);
    add(g, new THREE.PlaneGeometry(1.46, 2.34), K.canvasBasic(256, 410, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, D('#bfd8e8')); gr.addColorStop(.5, D('#d8ecf4')); gr.addColorStop(1, D('#9ab8d0')); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = D('#a86b3c'); c.fillRect(20, 300, 216, 14); c.fillStyle = D('#eef6fa'); c.save(); c.rotate(-.5); c.fillRect(-120, 210, 420, 22); c.fillRect(-140, 250, 420, 9); c.restore(); }), 0, 1.55, -2.53, false);
    rbox(g, 2.0, .16, .5, '#8a532f', 0, .14, -2.5); rug(g, '#2f7a6a');
  }, DAY);
  makeSet('karakol', (g, d) => {
    room(g, { paper: K.damask('#a8c0b8', '#8aa89e'), wins: [-4.6, 4.6], curtain: '#2a3a5a' });
    sign(g, 'POLİS KARAKOLU', 0, 3.7, -5.7, 3.6, '#1c2a52'); K.clockFace(g, 2.4, 3.6, -5.8, .4); K.bookshelf(g, -5.6, -5.6, 1.3, 2.6);
    rbox(g, 2.7, .12, 1.0, '#8a532f', 0, .84, -.95); rbox(g, 2.6, .76, .1, '#6a3f26', 0, .4, -.55);
    for (const x of [.7, .95]) rbox(g, .5, .06 + (x - .7) * .2, .36, '#e8dcc0', x, .94, -1.1);
    lathe(g, [[0, 0], [.14, 0], [.02, .06], [.02, .3], [.16, .34], [0, .42]], '#2f6a5a', -1.05, .9, -1.1);
  }, WARM);
  makeSet('aksam', (g, d) => {   // street at dusk
    K.marbleFloor(g, 30, 18, '#9a8a8a', '#8a7a80', .8); K.skyDrum(g, 'night');
    K.facade(g, -5.4, -5.4, 4.4, '#c89a80', 2, 'BAKKAL', '#2f6a3a'); K.facade(g, -.9, -5.6, 4.4, '#b8a0b0', 3); K.facade(g, 3.7, -5.5, 4.4, '#c8b090', 2, 'ECZANE', '#1f5c52');
    K.lampPost(g, -3.4, -2.6, true); K.lampPost(g, 3.2, -2.6, true); K.bench(g, 1.9, -2.3);
  }, DUSK);
  makeSet('pazar', (g, d) => {
    K.marbleFloor(g, 30, 18, '#c8b498', '#a88a70', .8); K.skyDrum(g, 'day');
    K.facade(g, -6, -6.6, 4.4, '#e0b080', 2); K.facade(g, -1.4, -6.8, 4.4, '#e8d0a0', 3); K.facade(g, 3.2, -6.6, 4.4, '#a8c0d8', 2); K.facade(g, 7.6, -6.8, 4.4, '#d8a8a0', 2);
    for (const [sx, col] of [[0, '#e8485a'], [-3.6, '#2f8ae0'], [3.6, '#3fae6e']]) {
      for (const s of [-1, 1]) cyl(g, .035, .035, 2.6, '#6a3f26', sx + s * 1.35, 1.3, -2.55, 8);
      for (let i = 0; i < 10; i++) rbox(g, .29, .08, 1.1, i % 2 ? '#f4ecd8' : col, sx - 1.31 + i * .29, 2.66, -2.35, .02).rotation.x = .28;
      rbox(g, 2.7, .1, 1.0, '#a86b3c', sx, .78, -1.9); rbox(g, 2.6, .7, .08, '#6a3f26', sx, .38, -1.45);
      for (let i = 0; i < 3; i++) { const x = sx - .85 + i * .85; rbox(g, .7, .1, .7, '#c8965a', x, .9, -1.9); for (const [dx, dz, w, dd] of [[0, .34, .7, .05], [0, -.34, .7, .05], [.34, 0, .05, .7], [-.34, 0, .05, .7]]) rbox(g, w, .2, dd, '#d8a86a', x + dx, 1.0, -1.9 + dz, .02); }
    }
  }, DAY);
  makeSet('bahce', (g, d) => {   // blossoming orchard without fruit
    K.marbleFloor(g, 30, 18, '#8fb868', '#86ae60', 1.6); K.skyDrum(g, 'day');
    for (const [x, z, s] of [[-3.6, -3.0, 1.15], [0, -3.8, 1.25], [3.6, -3.0, 1.15], [-6.4, -5, 1.1], [6.4, -5, 1.1], [-1.9, -6.4, 1], [2.0, -6.4, 1]]) {
      K.tree(g, x, z, s, '#5a9a4a');
      for (let i = 0; i < 46; i++) { const a = i * 2.399, h = 1 - 2 * ((i + .5) / 46), r = Math.sqrt(1 - h * h); ball(g, .065 * s, i % 3 ? '#fff4f8' : '#ffc8dc', x + Math.cos(a) * r * .98 * s, (2.45 + h * .72) * s, z + Math.abs(Math.sin(a)) * r * .98 * s); }
    }
    for (const x of [-2.6, 2.6]) { for (const s of [-1, 1]) rbox(g, .07, 2.3, .07, '#a86b3c', x + s * .3, 1.1, -2.2).rotation.z = s * .1; for (let i = 0; i < 6; i++) rbox(g, .6 - i * .03, .05, .07, '#c8965a', x, .25 + i * .35, -2.2); }
  }, DAY);
  makeSet('kuyumcu', (g, d) => {
    K.marbleFloor(g, 30, 18, '#d8d0c0', '#9a8a80', .8); K.skyDrum(g, 'day');
    add(g, new THREE.PlaneGeometry(9, 5), K.painted(K.stoneTex({ base: '#d8b890', rep: [3, 2] })), 0, 2.5, -3.6, false);
    sign(g, 'KUYUMCU', 0, 3.5, -3.45, 2.6, '#4a1f4a');
    add(g, new THREE.PlaneGeometry(2.6, 1.9), basic(D('#2c3e66')), 0, 1.85, -3.55, false);
    for (const s of [-1, 1]) rbox(g, .16, 2.1, .3, '#d9a441', s * 1.38, 1.85, -3.45); for (const y of [.86, 2.86]) rbox(g, 2.9, .14, .4, '#d9a441', 0, y, -3.4);
    lathe(g, [[0, 0], [.3, 0], [.34, .1], [.33, .48], [.2, .56], [0, .56]], basic(D('#f0a81e')), 0, .93, -3.15); cyl(g, .22, .22, .1, '#c8413e', 0, 1.53, -3.15);
    sign(g, 'BAL', 0, 1.18, -2.78, .46, '#6a4a1a');
    for (const s of [-1, 1]) K.column(g, s * 2.4, -3.3, 3.6, .2);
  }, DAY);
  makeSet('cadde', (g, d) => {   // wide avenue, cars standing with doors open, tram and bus parked
    K.marbleFloor(g, 40, 18, '#9a98a4', '#8a8894', .9); K.skyDrum(g, 'day');
    K.facade(g, -8, -7.2, 4.4, '#e0b080', 3, 'BANKA', '#2f4a7a'); K.facade(g, -3.4, -7.4, 4.4, '#e8c8a0', 3, 'KAHVE', '#6a3a1f'); K.facade(g, 1.2, -7.3, 4.4, '#a8c0d8', 3); K.facade(g, 5.8, -7.4, 4.4, '#d8a8a0', 3, 'ECZANE', '#2f6a4a'); K.facade(g, 10.4, -7.3, 4.4, '#e2c9a0', 3);
    K.sportsCar(g, -3.2, -3.9, '#d8302e'); K.sportsCar(g, 2.6, -4.2, '#f0b41e'); K.bus(g, 7.4, -4.6, { text: 'KADIKÖY' });
    K.lampPost(g, -5.6, -2.8); K.lampPost(g, 4.6, -2.8); K.tree(g, -.4, -2.9, .85); trafficLight(g, 0.6, -2.4);
  }, DAY);
