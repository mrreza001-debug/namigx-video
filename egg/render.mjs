// node render.mjs <v> --w= --h= [--nocap] [--cover] [--stills=1,2,3 --out=x.jpg] [--from=frame --to=frame --out=x.mp4]
import puppeteer from './engine/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import fs from 'node:fs'; import { spawn, execFileSync } from 'node:child_process';
import { startServer } from './engine/serve.mjs'; import { findChrome } from './engine/chrome.mjs';
const V = process.argv[2], a = Object.fromEntries(process.argv.slice(3).map(x => x.replace(/^--/, '').split(/=(.*)/s)).map(([k, v]) => [k, v ?? '1']));
const W = +(a.w || 720), H = +(a.h || 1280);
const { server, port } = await startServer();
const browser = await puppeteer.launch({ executablePath: findChrome(), headless: 'new', protocolTimeout: 0, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--force-device-scale-factor=1'] });
const page = await browser.newPage();
page.on('pageerror', e => { console.log('PAGEERROR', e.message); process.exit(1); });
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await page.setViewport({ width: W, height: H });
await page.goto(`http://127.0.0.1:${port}/engine/index.html?v=${V}&s=${a.s || 'film'}&w=${W}&h=${H}${a.nocap ? '&nocap=1' : ''}${a.cover ? '&cover=1' : ''}`);
await page.waitForFunction(() => window.__ready, { timeout: 180000 });
const meta = await page.evaluate(() => window.__meta);
const grab = async (t, type = 'image/jpeg') => { const u = await page.evaluate((t, type) => { window.render(t); return document.getElementById('out').toDataURL(type, .95); }, t, type); return Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'); };
if (a.stills) {
  const times = a.stills.split(',').map(Number), files = [];
  for (let i = 0; i < times.length; i++) { const f = `/tmp/egg_${V}_${i}.jpg`; fs.writeFileSync(f, await grab(times[i])); files.push(f); }
  if (files.length === 1) fs.copyFileSync(files[0], a.out);
  else {
    const tw = +(a.tw || 270), th = Math.round(tw * H / W), cols = +(a.cols || 6);
    const filt = files.map((_, i) => `[${i}:v]scale=${tw}:${th}[v${i}]`).join(';') + ';' + files.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join('|')}:fill=black`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap(f => ['-i', f]), '-filter_complex', filt, '-q:v', '3', a.out]);
  }
} else {
  const FPS = meta.FPS, N = Math.round(meta.DUR * FPS), from = +(a.from || 0), to = Math.min(N, +(a.to || N));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', a.out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t1 = Date.now();
  for (let i = from; i < to; i++) { const b = await grab(i / FPS); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if ((i - from) % 100 === 0) console.log(`frame ${i - from}/${to - from} ${((Date.now() - t1) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close(); server.close();
