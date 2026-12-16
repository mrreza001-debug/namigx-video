function pill(g, text, x, y, size, age, ink, fill) {
  const W = ctx.W; g.font = `${size}px Cap`; let w = g.measureText(text).width + size * 1.2;
  if (w > W * .94) { size *= W * .94 / w; w = W * .94; g.font = `${size}px Cap`; }
  const pop = age < .25 ? .6 + .4 * Math.sin(Math.min(1, age / .25) * 1.9) / Math.sin(1.9) : 1;
  g.save(); g.translate(x, y); g.scale(pop, pop); g.beginPath(); g.roundRect(-w / 2, -size * .82, w, size * 1.64, size * .5); g.fillStyle = fill; g.fill(); g.lineWidth = size * .1; g.strokeStyle = '#ffffff'; g.stroke();
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, size * .08); g.restore();
}
function card(g, rows, age, U) {
  const W = ctx.W, H = ctx.H, land = W > H; let size = (land ? 62 : 64) * U; g.font = `${size}px Cap`;
  const tw = Math.max(...rows.map(r => g.measureText(r).width)), f = Math.min(1, W * .84 / tw); size *= f; g.font = `${size}px Cap`;
  const bw = tw * f + size * 1.4, bh = size * 3.9, y = H * (land ? .17 : .2), pop = age < .3 ? .5 + .5 * Math.sin(Math.min(1, age / .3) * 1.9) / Math.sin(1.9) : 1;
  g.save(); g.translate(W / 2, y); g.scale(pop, pop);
  g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, size * .6); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = size * .12; g.strokeStyle = '#2a1a2c'; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1a2c'; g.fillText(rows[0], 0, -size * 1.05); g.fillStyle = '#b8202e'; g.fillText(rows[1], 0, size * .1);
  const s = size * .8; g.fillStyle = '#1f7a4a'; g.beginPath(); g.roundRect(-s * 3.4, size * .85, s * 6.8, s * 1.1, s * .5); g.fill();
  g.fillStyle = '#ffffff'; g.font = `${s * .72}px Cap`; g.fillText('YORUMA YAZ ▼', 0, size * .85 + s * .6);
  g.restore();
}
