import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
const folder=path.dirname(fileURLToPath(import.meta.url));
const deps=path.resolve(process.env.CINE3D_MODULES??path.join(folder,'../../../cine3d/node_modules'));
const asURL=f=>pathToFileURL(path.join(deps,f)).href;
const {chromium}=await import(asURL('playwright-core/index.mjs'));
const binary=process.env.CINE3D_CHROMIUM??(await import(asURL('@sparticuz/chromium/build/index.js')).then(m=>m.default.executablePath()));
const files={'/preview.html':[path.join(folder,'preview.html'),'text/html'],'/visual.mjs':[path.join(folder,'visual.mjs'),'application/javascript'],'/three.module.js':[path.join(deps,'three/build/three.module.js'),'application/javascript']};
const allowed=new Set(Array.from({length:10},(_,i)=>'AT'+(811+i)));
const selected=process.argv.slice(2);if(selected.some(id=>!allowed.has(id)))throw Error('Unknown ID');
await fs.mkdir(path.join(folder,'previews'),{recursive:true});
const server=http.createServer(async(req,res)=>{const route=new URL(req.url,'http://127.0.0.1').pathname; if(!Object.hasOwn(files,route)){res.writeHead(404).end();return;}try{res.writeHead(200,{'Content-Type':files[route][1]});res.end(await fs.readFile(files[route][0]));}catch{res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const results=[];
let browser;
try{
 browser=await chromium.launch({executablePath:binary,args:['--no-sandbox','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:990,height:313},deviceScaleFactor:1});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404 (Not Found)'))errors.push(m.text());});
 for (const id of selected.length?selected:allowed) {
   const start=performance.now();errors.length=0;
   await page.goto('http://127.0.0.1:'+server.address().port+'/preview.html?id='+id);
   await page.waitForFunction(()=>globalThis.PREVIEW_READY||globalThis.PREVIEW_ERROR,null,{timeout:20000});
   const s=await page.evaluate(()=>globalThis.PREVIEW_READY??{error:globalThis.PREVIEW_ERROR});
   if(s.error||errors.length)throw Error(id+' '+JSON.stringify({s,errors}));
   const output=path.join(folder,'previews',id+'.jpg');
   await page.screenshot({path:output,type:'jpeg',quality:87});
   if((await fs.stat(output)).size<6000)throw Error(id+' unexpectedly small preview');
   s.render_seconds=+((performance.now()-start)/1000).toFixed(3);
   results.push(s);console.log(id,s.renderer,s.motion_fraction,s.render_seconds);
 }
 const qa=path.join(folder,'visual-qa.json');if(selected.length){
   const past=JSON.parse(await fs.readFile(qa,'utf8').catch(()=> '[]')).filter(r=>!selected.includes(r.id));results.push(...past);results.sort((a,b)=>a.id.localeCompare(b.id));}
 await fs.writeFile(qa,JSON.stringify(results,null,2)+'\n');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
