import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),repo=path.resolve(here,'../../..'),pkg=process.env.TREASURE_NODE_MODULES??path.join(repo,'engine/cine3d/node_modules');
const pw=await import(pathToFileURL(path.join(pkg,'playwright-core/index.mjs')));
const {createRequire}=await import('node:module');
const req=createRequire(path.join(path.dirname(pkg),'package.json'));
const sp=process.env.CINE3D_CHROMIUM?null:req('@sparticuz/chromium').default;
const dir=path.relative(repo,here).replaceAll(path.sep,'/');
const server=http.createServer(async(req,res)=>{try{
 const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(u.includes('..')||u.includes('\\'))throw Error('Invalid path');
 const f=u.startsWith('/three/')?path.join(pkg,'three/build',u.slice(7)):u.startsWith('/three-addons/')?path.join(pkg,'three/examples/jsm',u.slice(14)):u.startsWith('/'+dir+'/')||u.startsWith('/engine/cine3d/engine/')?path.join(repo,u):null;
 if(!f)throw Error('No file');
 const b=await fs.readFile(f);res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':'application/javascript; charset=utf-8');res.end(b);
 }catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await pw.chromium.launch({executablePath:process.env.CINE3D_CHROMIUM??await sp.executablePath(),args:[...(sp?.args??[]),'--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:900,height:312}});
 page.on('pageerror',e=>console.error(e));
 await page.goto('http://127.0.0.1:'+server.address().port+'/'+dir+'/preview.html');
 await page.waitForFunction(()=>Boolean(window.renderAsset),null,{timeout:15000});
 const rows=(await Promise.all(process.argv.slice(2).map(f=>fs.readFile(f,'utf8').then(JSON.parse)))).flat();
 for(const row of rows){
  const start=performance.now();let metrics;
  try{
   metrics=await page.evaluate(row=>window.renderAsset(row),row);
   const preview=dir+'/previews/'+row.id+'.jpg',evidence=dir+'/evidence/'+row.id+'.json';
   await page.screenshot({path:path.join(repo,preview),type:'jpeg',quality:76});
   const ok=metrics.viewPixels.every(x=>x.area>=180&&x.clipped<50&&x.area<54000);
   const result={...metrics,preview,evidence,render_seconds:+((performance.now()-start)/1e3).toFixed(3),qa:ok?3:0,status:ok?'DRAFT PASS':'HOLD',note:ok?'3 angles rendered, visible coverage/edges and finite geometry verified; silhouette, archival proportion, lighting and close-up detail not production-approved.':'Pixel coverage or framing needs review.'};
   await fs.writeFile(path.join(repo,evidence),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
  }catch(e){console.error(row.id+': '+e.message);process.exitCode=1;}
 }
}finally{await browser?.close();server.close();}
