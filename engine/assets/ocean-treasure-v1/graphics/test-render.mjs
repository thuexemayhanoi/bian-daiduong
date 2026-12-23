/** Tests Cine3D's Three.js integration on actual Chromium frames via SwiftShader.
 * Usage: node test-render.mjs /path/to/node_modules /path/to/chromium
 */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';

const [deps='/tmp/treasure-fx-deps/node_modules', executablePath='/tmp/chromium'] = process.argv.slice(2);
const require = createRequire(pathToFileURL(path.join(path.resolve(deps), 'dummy.cjs')));
const {chromium} = require('playwright-core');
const threeModule = path.join(path.dirname(require.resolve('three')), 'three.module.js');
const base = path.dirname(fileURLToPath(import.meta.url));
const server = createServer(async (req,res) => {
  const url = new URL(req.url,'http://localhost');
  const pathname = url.pathname;
  try {
    if (pathname==='/') {
      res.setHeader('Content-Type','text/html'); res.end('<!DOCTYPE html><meta charset="utf-8"><body style="margin:0"></body>'); return;
    }
    const f = ['/three.module.js','/three.core.js'].includes(pathname) ?
      path.join(path.dirname(threeModule),path.basename(pathname)) :
      /^\/(?:assets\.mjs|previews\/DH\d{3}\.png|plates\/DH\d{3}\.svg)$/.test(pathname) ? path.join(base,pathname) : null;
    if (!f) {res.writeHead(404);res.end();return;}
    res.setHeader('Content-Type', /.png$/.test(f) ? 'image/png' : /.svg$/.test(f) ? 'image/svg+xml' : 'application/javascript');
    res.end(await readFile(f));
  } catch { res.writeHead(404);res.end(); }
});
await new Promise(r => server.listen(0,'127.0.0.1',r));
let browser;
try {
  browser = await chromium.launch({executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:960,height:540}});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const results = await page.evaluate(async()=>{
    const THREE = await import('/three.module.js');
    const {ids,build,previewURL} = await import('/assets.mjs');
    const render = new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
    render.setClearColor(0x010205);
    render.setSize(640,360);
    render.outputColorSpace = THREE.SRGBColorSpace;
    document.body.append(render.domElement);
    const camera = new THREE.OrthographicCamera(-8,8,4.5,-4.5,.1,50);
    camera.position.z=12;
    const ctx=render.getContext(), results=[];
    for (const id of ids) {
      const start=performance.now();
      const tf=await new THREE.TextureLoader().loadAsync(previewURL(id));
      const draft=build(THREE,id,tf);
      const obj=draft.children[0];
      const scene=new THREE.Scene(); scene.add(draft);

      // SVG text boxes must stay inside the authored safe area.
      const raw=await (await fetch('/plates/'+id+'.svg')).text();
      const xml=new DOMParser().parseFromString(raw,'image/svg+xml');
      const svg=document.importNode(xml.documentElement,true);
      svg.style.position='fixed'; svg.style.left='-4000px';
      document.body.append(svg);
      await document.fonts.ready;
      const boxes=[...svg.querySelectorAll('text')].map(n=>{
        const q=n.getBBox(); return {text:n.textContent,x:q.x,w:q.width,y:q.y,h:q.height};
      });
      const leaks=boxes.filter(q=>q.x<63 || q.x+q.w>1210 || q.y<52 || q.y+q.h>673);
      svg.remove();

      const samples=[];
      for (const t of [0,0.12,0.24]) {
        camera.position.x=t; camera.position.y=t*0.25; camera.lookAt(0,0,0);
        render.render(scene,camera);
        const px=new Uint8Array(640*360*4);
        ctx.readPixels(0,0,640,360,ctx.RGBA,ctx.UNSIGNED_BYTE,px);
        let colorful=0,bright=0,signature=5381;
        for(let i=0;i<px.length;i+=16){
          signature=((signature*33)^px[i]^((px[i+1]<<9)|(px[i+2]<<17)))>>>0;
          if(px[i+2]>10)colorful++;
          if(px[i]>145)bright++;
        }
        samples.push({t,colorful,bright,signature});
      }
      results.push({id,stage:'Cine3D / Three.js MeshBasicMaterial texture',image_dimensions:[tf.image.width,tf.image.height],scene_bounds:new THREE.Box3().setFromObject(draft).getSize(new THREE.Vector3()).toArray(),frames:samples,svg_safe_margin_violations:leaks,
                    render_integration_seconds:Number(((performance.now()-start)/1000).toFixed(4)),glError:ctx.getError()});
      tf.dispose(); obj.geometry.dispose(); obj.material.dispose();
    }
    render.dispose();
    return results;
  });
  assert.equal(errors.length,0,JSON.stringify(errors));
  for (const a of results){
    assert.deepEqual(a.image_dimensions,[1280,720]);
    assert.deepEqual(a.scene_bounds,[16,9,0]);
    assert.equal(a.glError,0);
    assert.ok(a.frames.every(f=>f.colorful>48000 && f.bright>200),JSON.stringify(a));
    assert.ok(new Set(a.frames.map(f=>f.signature)).size>=2,JSON.stringify(a));
    assert.deepEqual(a.svg_safe_margin_violations,[],JSON.stringify(a));
  }
  assert.equal(new Set(results.map(a=>a.frames[0].signature)).size,15);
  const output=path.join(base,'qa-render.json');
  await writeFile(output,JSON.stringify({renderer:'Chromium headless + ANGLE SwiftShader CPU',viewport:[640,360],criteria:'3 actual frame readbacks per asset, 15 unique plates, safe-area text bounds, loaded 1280×720 textures, scene bounds and no GL errors; not editorial acceptance',results},null,2)+'\n');
  console.log('PASS',results.length,'assets,',results.flatMap(r=>r.frames).length,'actual texture render frames');
} finally {
  if(browser) await browser.close();
  server.close();
}
