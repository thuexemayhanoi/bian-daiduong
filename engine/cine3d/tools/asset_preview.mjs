#!/usr/bin/env node
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const lemo=process.env.LEMO_ROOT || path.join(repo,'engine/cine3d');
const bins=process.env.CINE3D_CHROMIUM;
if(bins && !path.isAbsolute(bins))throw Error('CINE3D_CHROMIUM needs an absolute path');
const args=process.argv.slice(2);
const stage=args.includes('--stage');
if(stage)args.splice(args.indexOf('--stage'),1);
const clip=args.includes('--clip');
if(clip)args.splice(args.indexOf('--clip'),1);
const motion=args.includes('--motion');
if(motion)args.splice(args.indexOf('--motion'),1);
const at=args.indexOf('--out');
let output=path.join(repo,'previews');
if(at>=0){if(!args[at+1])throw Error('--out requires a directory');output=path.resolve(args[at+1]);args.splice(at,2);}
const ids=args.flatMap(x=>x.split(',')).filter(Boolean);
if(!ids.length||ids.some(x=>!/^(SV|PT|BC|NG|DH|AT|XP)\d{3}$/.test(x)))throw Error('Usage: asset_preview.mjs ID[,ID] ... [--out DIR] [--motion] [--clip] [--stage]');
if(stage&&ids.some(id=>id!=='SV001'))throw Error('--stage is calibrated for SV001 only');
const catalog=JSON.parse(await fs.readFile(path.join(repo,'engine/assets/catalog.json'),'utf8'));
const extra=ids.some(x=>x.startsWith('XP'))?JSON.parse(await fs.readFile(path.join(repo,'engine/assets/supplements.json'),'utf8')):[];
const byId=new Map([...catalog,...extra].map(x=>[x.id,x]));
for(const id of ids){if(!byId.has(id))throw Error('Unknown ID '+id);await fs.access(path.join(repo,'engine/assets',id+'.json'));}
await fs.mkdir(output,{recursive:true});
const {chromium}=await import(pathToFileURL(path.join(lemo,'node_modules/playwright-core/index.mjs')).href);
const mime={'.html':'text/html;charset=utf-8','.mjs':'application/javascript','.js':'application/javascript','.json':'application/json','.wav':'audio/wav','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer(async(req,res)=>{
 try{
  const u=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(u.includes('..')||u.includes('\\')){res.writeHead(400).end();return;}
  let f;
  if(u.startsWith('/three-addons/'))f=path.resolve(lemo,'node_modules/three/examples/jsm',u.slice(14));
  else if(u.startsWith('/three/'))f=path.resolve(lemo,'node_modules/three/build',u.slice(7));
  else if(/^\/engine\/(assets\/[^/]+\.(json|wav)|(cine3d\/(tools\/asset_preview\.html|engine\/[a-z0-9_-]+\.js)))$/i.test(u))f=path.resolve(repo,'.'+u);
  else{res.writeHead(404).end();return;}
  const bytes=await fs.readFile(f);res.writeHead(200,{'content-type':mime[path.extname(f)]??'application/octet-stream','cache-control':'no-store'});res.end(bytes);
 }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser,fail=0;
try{
 browser=await chromium.launch({...(bins?{executablePath:bins}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1280,height:870},deviceScaleFactor:1});
 page.on('pageerror', e=>console.error('preview page:',e.message));
 page.on('response', r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))console.error('preview fetch:',r.status(),r.url());});
 for(const id of ids){
  const started=Date.now();
  try{
    await page.goto('http://127.0.0.1:'+server.address().port+'/engine/cine3d/tools/asset_preview.html?id='+id+(motion?'&motion=1':'')+(clip?'&clip=1':'')+(stage?'&stage=1':''));
    await page.waitForFunction(()=>globalThis.PREVIEW_READY||globalThis.PREVIEW_ERROR,null,{timeout:45000});
    const info=await page.evaluate(()=>({ready:globalThis.PREVIEW_READY,error:globalThis.PREVIEW_ERROR,metrics:globalThis.PREVIEW_METRICS}));
    if(!info.ready)throw Error(info.error);
    await page.screenshot({path:path.join(output,id+'.jpg'),type:'jpeg',quality:92});
    if(clip){
      const frames=await page.evaluate(()=>globalThis.CLIP);
      if(!frames || frames.length!==info.metrics.clip.frames)throw Error('Missing clip frames');
      for(const [i,data] of frames.entries()){
        await fs.writeFile(path.join(output,id+'-'+String(i).padStart(3,'0')+'.png'),Buffer.from(data.split(',')[1],'base64'));
      }
    }
    const result={id,width:1280,height:870,profile:'FAST/CPU',elapsed_sec:+((Date.now()-started)/1000).toFixed(3),...info.metrics,visual_review:'PENDING'};
    await fs.writeFile(path.join(output,id+'.json'),JSON.stringify(result,null,2)+'\n');
    console.log(JSON.stringify(result));
    if(motion){
      const d=result.motionDiagnostic;
      if(!d||d.frames!==48||!Number.isFinite(d.maxFrameLumaStep)||d.extent[1]>.96||d.area[0]<250||d.highlightFraction[1]>.03||d.maxFrameLumaStep>12)throw Error('Motion diagnostic exceeded technical limits: '+JSON.stringify(d));
    }
  }catch(e){fail++;console.error(id+': '+e.message);}
 }
}finally{await browser?.close();server.close();}
if(fail)process.exitCode=1;
