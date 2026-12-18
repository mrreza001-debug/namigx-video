import puppeteer from '/home/claude/kodlaciz/yumurta-stili/engine/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const shots = JSON.parse(process.argv[2]); const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--ignore-gpu-blocklist', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); await p.setViewport({ width: 720, height: 960 }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
await p.goto('http://localhost:8765/viewer/test.html', { waitUntil: 'load', timeout: 120000 }); await new Promise(r => setTimeout(r, 15000));
for (const [i, s] of shots.entries()) { await p.evaluate(s => window.__shot(...s), s); await new Promise(r => setTimeout(r, 800)); await p.screenshot({ path: `out/shot_${i}.jpg`, quality: 85, type: 'jpeg' }); console.log('shot', i); }
await b.close();
