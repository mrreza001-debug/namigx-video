import puppeteer from '/home/claude/kodlaciz/yumurta-stili/engine/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import { spawn } from 'child_process';
const [mode, arg] = process.argv.slice(2); const Wd = 720, Ht = 1280;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 0, args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); await p.setViewport({ width: Wd, height: Ht }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
await p.goto('http://localhost:8765/viewer/anim_test.html?capture', { waitUntil: 'load', timeout: 0 });
await p.waitForFunction('window.ready === true', { timeout: 0 });
const grab = async t => { const d = await p.evaluate(t => { window.render(t); return document.querySelector('canvas').toDataURL('image/jpeg', .9); }, t); return Buffer.from(d.split(',')[1], 'base64'); };
if (mode === 'stills') { const fs = await import('fs'); for (const [i, t] of JSON.parse(arg).entries()) { fs.writeFileSync(`out/a_${i}.jpg`, await grab(t)); console.log('still', t); } }
else { const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', 'out/anim_raw.mp4']);
  const N = 450; const t0 = Date.now(); for (let f = 0; f < N; f++) { ff.stdin.write(await grab(f / 30)); if (f % 30 === 0) console.log('frame', f, ((Date.now() - t0) / 1000) | 0, 's'); } ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
await b.close();
