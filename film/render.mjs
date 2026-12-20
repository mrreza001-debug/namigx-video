// node render.mjs scale fps from to  -> frames/f00000.jpg (skips frames already on disk, so it can resume)
import puppeteer from 'puppeteer-core';import fs from 'fs';
const [,,sc,fps,from,to]=process.argv;fs.mkdirSync('frames',{recursive:true});
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();await p.setViewport({width:Math.round(1080*sc),height:Math.round(1920*sc)});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/out/film.html?s='+sc);await p.waitForFunction('window.ready',{timeout:60000});
const t0=Date.now();let n=0;
for(let f=+from;f<+to;f++){const fn=`frames/f${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(fn))continue;const d=await p.evaluate(t=>window.renderAt(t),f/fps);fs.writeFileSync(fn,Buffer.from(d.split(',')[1],'base64'));n++;if(n%30==0)console.log(f,((Date.now()-t0)/n/1000).toFixed(2),'s/frame');}
await b.close();console.log('done');
