// node mult/render.mjs <tl.json (relative to repo root)> <out.mp4> [fps=24] [scale=2]  -> silent 4K (2160x3840) video
//      node mult/render.mjs <tl.json> stills <dir> <t1,t2,...> [scale]
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); }).listen(0);
const [tlPath, a2, a3, a4, a5] = process.argv.slice(2);
const stills = a2 === 'stills';
const scale = Number(stills ? (a5 || 1) : (a4 || 2));
const browser = await chromium.launch({ args: ['--disable-gpu', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
await page.goto(`http://localhost:${server.address().port}/mult/w169/index.html?tl=/${tlPath}`);
await page.waitForFunction(() => window.renderAt && window.DURATION, { timeout: 60000 });
await page.evaluate(() => window.ready);
const shot = () => page.screenshot({ type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
if (stills) {
  fs.mkdirSync(a3, { recursive: true });
  for (const t of a4.split(',').map(Number)) { await page.evaluate(t => window.renderAt(t), t); fs.writeFileSync(path.join(a3, `t_${t.toFixed(2)}.jpg`), await shot()); console.log('still', t); }
} else {
  const fps = Number(a3 || 24), dur = await page.evaluate(() => window.DURATION), n = Math.ceil(dur * fps);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', a2], { stdio: ['pipe', 'inherit', 'inherit'] });
  const T0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.renderAt(t), i / fps);
    const b = await shot(); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 120 === 0) console.log(`frame ${i}/${n} ${((Date.now() - T0) / (i + 1)).toFixed(0)} ms/frame`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('RENDER_DONE', n, 'frames', Math.round((Date.now() - T0) / 1000), 's');
}
await browser.close(); server.close();
