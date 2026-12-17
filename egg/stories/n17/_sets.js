  // ------- new places for 17 Dec -------
  makeSet('berber', (g) => {
    room(g, { paper: K.damask('#a8d0c8', '#86b4ac'), floor: 'marble', wins: [-4.4, 4.4], curtain: '#2f4a7a' });
    sign(g, 'BERBER', 0, 3.3, -5.7, 2.4, '#2f4a7a');
    for (const x of [-.2]) { rbox(g, 1.7, 1.9, .1, '#c8922e', x, 1.9, -2.7, .05); add(g, new THREE.PlaneGeometry(1.5, 1.7), mat('#d8ecf4'), x, 1.9, -2.64, false); }
    rbox(g, 2.6, .1, .5, '#8a532f', -.2, .86, -2.5); for (let i = 0; i < 6; i++) lathe(g, [[0, 0], [.06, 0], [.06, .18], [.025, .24], [0, .26]], ['#e8485a', '#3f8fbe', '#f0c455'][i % 3], -1.2 + i * .4, .92, -2.45);
    cyl(g, .12, .12, .9, '#f4ecd8', 3.0, 1.9, -3.4, 16); for (let i = 0; i < 4; i++) torus(g, .125, .045, i % 2 ? '#d8302e' : '#2f4ac0', 3.0, 1.62 + i * .2, -3.4).rotation.x = 1.2;
  }, DAY);
  makeSet('sinif', (g) => {
    room(g, { paper: K.damask('#f8dc9a', '#e8c478'), wins: [-4.4, 4.4], curtain: '#2f7a6a' });
    rbox(g, 3.6, 1.7, .08, '#8a532f', 0, 2.3, -5.6, .03); add(g, new THREE.PlaneGeometry(3.4, 1.5), K.canvasBasic(680, 300, (c, W, H) => { c.fillStyle = D('#1f4a3a'); c.fillRect(0, 0, W, H); c.fillStyle = D('#f4f8f0'); c.font = '64px Cap'; c.textAlign = 'center'; c.fillText('ÖDEV KONTROLÜ', W / 2, 120); c.font = '48px Cap'; c.fillText('2 + 2 = 4', W / 2, 220); }), 0, 2.3, -5.53, false);
    rbox(g, 2.4, .1, .8, '#a86b3c', 0, .82, -.9); rbox(g, 2.3, .74, .08, '#8a532f', 0, .4, -.55);
    for (let i = 0; i < 7; i++) rbox(g, .42, .045, .32, ['#fdfaf0', '#d8e8ff', '#ffe8d0'][i % 3], .75 + (i % 2) * .03, .9 + i * .048, -.9, .006);
  }, WARM);
  const clockRow = (g) => { const at = [[-3.4, 3.0], [-2.4, 2.2], [-1.3, 3.3], [1.4, 3.3], [2.4, 2.3], [3.5, 3.0], [0, 3.6]]; at.forEach(([x, y], i) => K.clockFace(g, x, y, -5.8, i % 3 ? .34 : .46)); };
  makeSet('saatci', (g) => {
    room(g, { paper: K.damask('#c89a80', '#a87a64'), wins: [-5.0, 5.0], curtain: '#1f5c52' });
    sign(g, 'SAATÇİ', 0, 2.55, -5.7, 2.2, '#6a3f26'); clockRow(g); K.bookshelf(g, -4.3, -5.4, 1.4, 2.4);
    rbox(g, 3.0, .12, .9, '#8a532f', 0, .84, -.9); rbox(g, 2.9, .78, .1, '#6a3f26', 0, .4, -.5);
    lathe(g, [[0, 0], [.14, 0], [.02, .06], [.02, .34], [.16, .38], [0, .46]], '#2f6a5a', -1.2, .9, -1.0);
    for (let i = 0; i < 6; i++) torus(g, .06 + (i % 3) * .015, .018, '#d9a441', .7 + (i % 3) * .24, .92, -.75 - Math.floor(i / 3) * .25).rotation.x = Math.PI / 2;
  }, WARM);
  makeSet('balkon', (g) => {   // a flower pot falls from a balcony above a little girl
    K.marbleFloor(g, 34, 18, '#b8b0a8', '#a8a098', .8); K.skyDrum(g, 'day');
    K.facade(g, -6.4, -5.8, 4.4, '#e0b080', 2, 'BAKKAL', '#2f6a3a'); K.facade(g, 6.2, -5.8, 4.4, '#a8c0d8', 2);
    rbox(g, 4.2, 5.4, .3, '#f0c090', .6, 2.7, -3.6, .05);
    for (const y of [1.3, 3.7]) for (const x of [-.7, 1.9]) { rbox(g, .9, 1.1, .08, '#efe6d2', x, y, -3.43); rbox(g, .74, .94, .06, '#5a8ab0', x, y, -3.38); }
    rbox(g, 1.9, .14, .9, '#efe6d2', 1.0, 2.95, -3.05); for (let i = 0; i < 9; i++) cyl(g, .025, .025, .5, '#2a2a38', .14 + i * .215, 3.27, -2.65, 8); rbox(g, 1.95, .07, .08, '#2a2a38', 1.0, 3.53, -2.65);
    rbox(g, .9, 1.9, .1, '#8a532f', .1, .95, -3.42); K.tree(g, -3.0, -3.2, .85); K.lampPost(g, 3.7, -2.6);
    for (const [x, c] of [[2.2, '#e8485a'], [2.5, '#ffd24a'], [2.75, '#ff8fb0']]) { cyl(g, .012, .012, .24, '#3f7a3a', x, .12, -1.5, 6); ball(g, .07, c, x, .27, -1.5); }
  }, DAY);
