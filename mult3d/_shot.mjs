import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT='/home/claude/namigx-video', [page_, out]=process.argv.slice(2);
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,s)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){s.writeHead(404);s.end();return;}s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(d);});}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
await pg.goto(`http://localhost:${srv.address().port}/${page_}`);await pg.waitForFunction(()=>window.done,{timeout:120000});
await pg.screenshot({path:out,type:'jpeg',quality:92});await b.close();srv.close();
