// Lightweight, deterministic ocean environments for Cine3D V2. Original procedural geometry.
import * as THREE from 'three';
import { rng } from './util.js';

const CONFIG = {
  reef_shallows: ['#146d87', '#719b8e', 4, 34, 2.6, true],
  kelp_forest: ['#18555b', '#445d45', 3, 28, 1.9, true],
  open_ocean: ['#17476d', '#32465d', 5, 48, 1.5, true],
  twilight_zone: ['#102e4b', '#293949', 3, 30, 1.15, false],
  abyss_plain: ['#071725', '#344253', 2, 25, .85, false],
  hydrothermal_vents: ['#0c2029', '#41484b', 2, 25, 1.25, false],
  shipwreck_site: ['#123b48', '#59645d', 3, 32, 1.65, false],
};
const mat = (color, roughness=.82) => new THREE.MeshStandardMaterial({color, roughness});
function mesh(g, geo, m, p, s) {
  const x=new THREE.Mesh(geo,m); x.position.set(...p); if(s)x.scale.set(...s);
  x.receiveShadow=true; g.add(x); return x;
}
// Open-water twilight, optional to preserve the framing of legacy scenes.
function twilightColumn(r, mode){
  const group=new THREE.Group();
  const horizon=new THREE.Mesh(new THREE.SphereGeometry(145,32,18),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,
    uniforms:{down:{value:new THREE.Color('#030d19')},mid:{value:new THREE.Color('#10334c')},up:{value:new THREE.Color('#326f83')}},
    vertexShader:`varying vec3 vDirection;
      void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 vDirection;uniform vec3 down,mid,up;
      // Low frequency variation from suspended matter. No surface or sun disk.
      float scatter(vec3 p){
        return sin(p.y*2.+sin(p.z))*cos(p.x+p.z)+.42*sin(4.*p.y+cos(p.x*3.)+p.z);
      }
      void main(){
        vec3 d=normalize(vDirection);
        float y=d.y+.036*scatter(d*3.)+.011*scatter(d*8.);
        vec3 c=mix(mid,up,smoothstep(-.24,.83,y));
        c=mix(c,down,smoothstep(-.09,.78,-y));
        c*=1.+.11*scatter(d*6.)+.045*scatter(d*19.);
        c.g+=.0026*scatter(d*4.)*smoothstep(-.7,.6,y);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  horizon.name='twilight-diffuse-ambient';horizon.renderOrder=-10;group.add(horizon);
  const dust=[];
  if(mode!=='off'){
    // A soft, irregular alpha kernel avoids square point sprites in the close layer.
    const edge=24,pixels=new Uint8Array(edge*edge*4);
    for(let j=0;j<edge;j++)for(let i=0;i<edge;i++){
      const x=(i+.5)/edge*2-1,y=(j+.5)/edge*2-1;
      const k=(j*edge+i)*4;
      pixels[k]=pixels[k+1]=pixels[k+2]=255;
      pixels[k+3]=Math.round(255*Math.pow(Math.max(0,1-Math.hypot(x*1.08,y*.93)),1.75));
    }
    const sprite=new THREE.DataTexture(pixels,edge,edge,THREE.RGBAFormat);
    sprite.minFilter=sprite.magFilter=THREE.LinearFilter;sprite.needsUpdate=true;
    for(const [count,width,range,radius,opacity,speed] of [
      [mode==='full'?3600:2100,49,42,.165,.61,.045],
      [mode==='full'?560:330,24,20,.118,.51,.072],
    ]){
      const points=new Float32Array(count*3);
      for(let i=0;i<count;i++){
        points[i*3]=(r()-.5)*width;points[i*3+1]=(r()-.5)*range;points[i*3+2]=(r()-.5)*width;
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.BufferAttribute(points,3));
      const o=new THREE.Points(geo,new THREE.PointsMaterial({
        color:'#96b7c5',map:sprite,size:radius,transparent:true,opacity,depthWrite:false,
      }));
      // Fade particles before crossing the lens. A point at the near plane can fill the frame.
      o.material.onBeforeCompile=shader=>{
        shader.vertexShader='varying float fade;\n'+shader.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\nfade=smoothstep(.55,2.4,-mvPosition.z);');
        shader.fragmentShader='varying float fade;\n'+shader.fragmentShader.replace('#include <map_particle_fragment>',
          '#include <map_particle_fragment>\ndiffuseColor.a*=fade;');
      };
      o.name='twilight-marine-snow';dust.push({o,speed,range,origin:points.slice()});group.add(o);
    }
  }
  return {group,props:{},anchors:{},bg:'#10334c',
    update(t){
      for(const {o,speed,range,origin} of dust){
        const p=o.geometry.attributes.position;
        o.position.x=.32*Math.sin(speed*t);
        for(let i=0;i<p.count;i++){
          const sink=t*speed*(.65+.7*(i%17)/16);
          p.setY(i,THREE.MathUtils.euclideanModulo(origin[i*3+1]+range/2-sink,range)-range/2);
          p.setZ(i,origin[i*3+2]+.13*Math.sin(i+t*speed*2));
        }
        p.needsUpdate=true;
      }
    },
    fog:{color:'#10334c',near:5,far:54},
    light:{sky:'#7098b0',ground:'#071522',fill:.38,sun:'#8db8d0',sunI:.12,sunDir:[0,7,2],rim:'#69abc1',rimI:.14,shadowExtent:12},
  };
}
export function oceanSet(name, look, options={}) {
  const [bg,ground,near,far,sunI,shallow]=CONFIG[name];
  const G=new THREE.Group(), r=rng(Number(options.seed??741)>>>0), props={};
  const mode=options.waterFX??'basic';
  if(!['off','basic','full'].includes(mode))throw new Error('invalid waterFX');
  if(name==='twilight_zone'&&options.midwaterColumn===true)return twilightColumn(r,mode);
  const sediment=name==='abyss_plain'&&options.abyssSediment===true;
  const movers=[], beams=[], drifting=[];
  const rock=new THREE.IcosahedronGeometry(1,1);
  const floor=new THREE.PlaneGeometry(sediment?120:90,sediment?120:90,sediment?96:24,sediment?96:24);
  floor.rotateX(-Math.PI/2);
  const v=floor.attributes.position;
  for(let i=0;i<v.count;i++)v.setY(i,-.22+.19*Math.sin(v.getX(i)*.23)*Math.cos(v.getZ(i)*.29));
  if(sediment){
    const colors=new Float32Array(v.count*3),tone=new THREE.Color(),low=new THREE.Color('#4e5658'),high=new THREE.Color('#938b7b');
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),z=v.getZ(i);
      v.setY(i,-.19+.088*Math.sin(x*.31+z*.13)+.041*Math.sin(z*1.17-x*.23)+.024*(r()-.5));
      tone.lerpColors(low,high,THREE.MathUtils.clamp(.52+.16*Math.cos(z*.69+x*.12)+.13*Math.sin(x*1.09)+.42*(r()-.5),0,1));
      colors.set(tone.toArray(),3*i);
    }
    floor.setAttribute('color',new THREE.BufferAttribute(colors,3));
  }
  floor.computeVertexNormals();
  let substrate=mat(ground);
  if(sediment){
    const n=512,bytes=new Uint8Array(n*n*4),grain=rng(9185);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=i*2*Math.PI/n,w=j*2*Math.PI/n;
      const bedform=12*Math.sin(w*4+Math.cos(u*2))+7*Math.sin(u*5+2*Math.sin(w*3));
      const c=Math.round(196+bedform+74*(grain()-.5)),k=4*(j*n+i);
      bytes.set([c,c,c,255],k);
    }
    const texture=new THREE.DataTexture(bytes,n,n);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(17,17);
    texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
    texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
    substrate=new THREE.MeshStandardMaterial({vertexColors:true,map:texture,bumpMap:texture,bumpScale:.022,roughness:.94});
  }
  const bed=mesh(G,floor,substrate,[0,-.4,0]);
  if(sediment){
    bed.name='abyss-sediment-bed';
    // The directional engine light below is off. This local light stands for an instrument.
    const lamp=new THREE.SpotLight('#d7e7ec',420*Number(options.lamp??1),36,.63,.80,1.9);  // options.lamp scales the instrument light (darker abyss)
    lamp.name='abyss-instrument-light';
    lamp.castShadow=true;
    lamp.shadow.mapSize.set(1024,1024);
    lamp.shadow.camera.near=1;
    lamp.shadow.normalBias=.008;
    lamp.shadow.bias=-.00012;
    lamp.position.set(-4,5,7);lamp.target.position.set(0,-.7,-4);G.add(lamp.target,lamp);
    // Sample the actual two triangles of each bed cell, including the seeded height jitter.
    function bedY(x,z){
      const u=(x+60)*96/120,w=(z+60)*96/120;
      const col=Math.floor(u),row=Math.floor(w),i=97*row+col;
      const a=u-col,b=w-row;
      return bed.position.y+(a+b<=1 ?
        v.getY(i)*(1-a-b)+v.getY(i+1)*a+v.getY(i+97)*b :
        v.getY(i+98)*(a+b-1)+v.getY(i+97)*(1-a)+v.getY(i+1)*(1-b));
    }
    const pebble=new THREE.IcosahedronGeometry(1,0),m=mat('#675e50',.93);
    for(let i=0;i<24;i++){
      const x=(r()-.5)*22,z=(r()-.5)*26, a=.075+.32*r()**2;
      const y=bedY(x,z)-.02*a;
      const o=mesh(G,pebble,m,[x,y,z],[a,a*(.19+r()*.30),a*(.53+r()*.58)]);
      o.rotation.y=r()*Math.PI*2;
      o.castShadow=true;
    }
    // Small detrital fragments follow the local sediment height, independent of the legacy RNG stream.
    const flecks=rng(options.seed??9105);
    const grains=new THREE.InstancedMesh(pebble,mat('#706a5d',.94),850);
    const chip=new THREE.Object3D();
    for(let i=0;i<grains.count;i++){
      const x=(flecks()-.5)*16,z=4-flecks()*18;
      const y=bedY(x,z);
      const size=.014+.052*flecks()**4;
      chip.position.set(x,y,z);
      chip.rotation.y=flecks()*Math.PI;
      chip.scale.set(size,.37*size,size*(.45+flecks()));
      chip.updateMatrix();
      grains.setMatrixAt(i,chip.matrix);
    }
    grains.castShadow=grains.receiveShadow=true;
    G.add(grains);
  }
  const stone=mat(name==='hydrothermal_vents'?'#41484b':'#46585e');
  if(name!=='open_ocean'&&!sediment)for(let i=0;i<34;i++){
    const x=(r()-.5)*45,z=(r()-.5)*45;
    if(Math.hypot(x,z)<4)continue;
    const a=.3+r()*1.25;
    const o=mesh(G,rock,stone,[x,-.3,z],[a,a*(.35+r()*.6),a]);
    o.rotation.y=r()*6.28;
  }
  if(name==='reef_shallows'){
    const colors=['#d76e57','#c49353','#a86ca5','#d1b18d'].map(c=>mat(c));
    const twig=new THREE.CylinderGeometry(.06,.12,1,7);
    for(let i=0;i<18;i++){
      const x=(r()-.5)*28,z=(r()-.5)*26;
      if(Math.hypot(x,z)<3)continue;
      for(let j=0;j<4;j++){
        const o=mesh(G,twig,colors[i%4],[x+(j-1.5)*.24,.2+r()*.25,z],[1,.7+r()*.75,1]);
        o.rotation.z=(j-1.5)*.25;
      }
    }
  }
  if(name==='kelp_forest'){
    const leaf=mat('#577d43'), geo=new THREE.SphereGeometry(1,10,6);
    for(let i=0;i<20;i++){
      const x=(r()-.5)*32,z=(r()-.5)*32;
      if(Math.hypot(x,z)<3)continue;
      const k=new THREE.Group(); k.position.set(x,-.4,z); G.add(k);
      const height=2+r()*4;
      for(let j=0;j<5;j++){
        const o=mesh(k,geo,leaf,[(j%2?1:-1)*.24,height*(j+.5)/5,0],[.35,height*.16,.08]);
        o.rotation.z=(j%2?1:-1)*.4;
      }
      movers.push({o:k,phase:r()*6.28});
    }
  }
  if(name==='shipwreck_site'){
    const hull=new THREE.Group(); G.add(hull); hull.position.set(0,.4,-5); hull.rotation.z=.12;
    const rust=mat('#665747'), iron=mat('#394747');
    const bottom=mesh(hull,new THREE.CylinderGeometry(1.3,1.0,8,16,1,true,0,Math.PI),rust,[0,.1,0]);
    bottom.rotation.set(Math.PI/2,0,Math.PI);
    for(const x of [-1.25,1.25])mesh(hull,new THREE.BoxGeometry(.18,1.25,8),rust,[x,.65,0]);
    mesh(hull,new THREE.BoxGeometry(2.6,.14,8),iron,[0,.15,0]);
    mesh(hull,new THREE.BoxGeometry(2.1,1.35,2.6),rust,[0,1.15,-1.3]);
    for(let j=0;j<3;j++)mesh(hull,new THREE.BoxGeometry(.9,.35,.05),iron,[0,1.35,-2.64+j*.06]);
    for(const z of [-2.8,2.8])mesh(hull,new THREE.CylinderGeometry(.07,.12,3,8),iron,[0,1.85,z]);
    for(let i=0;i<12;i++)mesh(G,new THREE.BoxGeometry(.35+r(),.12,.25+r()),iron,[(r()-.5)*14,.05,-5+(r()-.5)*11]);
  }
  if(name==='hydrothermal_vents'){
    const mineral=mat('#494744');
    for(let i=0;i<5;i++){
      const x=(i-2)*1.45,z=-3+(r()-.5)*3,h=.8+r()*2.4;
      mesh(G,new THREE.CylinderGeometry(.22,.56,h,9),mineral,[x,h/2-.4,z]);
      const rim=mesh(G,new THREE.TorusGeometry(.2,.075,7,12),mineral,[x,h-.4,z]);rim.rotation.x=Math.PI/2;
      if(mode!=='off'){
        const plume=new THREE.Group();plume.position.set(x,h-.4,z);G.add(plume);
        const pm=new THREE.MeshBasicMaterial({color:'#759099',transparent:true,opacity:.12,depthWrite:false});
        for(let j=0;j<7;j++){
          const o=mesh(plume,rock,pm,[0,j*.36,0],[.2+j*.08,.35,.2+j*.08]);
          drifting.push({o,y:j*.36,phase:r()*6.28});
        }
      }
      for(let j=0;j<6;j++){
        const tube=mesh(G,new THREE.CylinderGeometry(.035,.05,.42,6),mat('#c9beb0'),[x+(r()-.5)*1.2,-.1,z+(r()-.5)*1.2]);
        mesh(tube,new THREE.SphereGeometry(.065,8,6),mat('#b64f37'),[0,.22,0]);
      }
    }
  }
  // Haze uses the engine's distance fog; low-cost rays and caustics are visual approximations, not fluid simulation.
  if(shallow && mode!=='off'){
    const rayMat=new THREE.MeshBasicMaterial({color:'#a5f5ef',transparent:true,opacity:.037,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
    const rayGeo=new THREE.ConeGeometry(1.4,14,12,1,true);
    for(let i=0;i<(mode==='full'?7:3);i++){
      const b=mesh(G,rayGeo,rayMat,[(i-3)*4,7,-8+r()*7],[1,1,1]);
      b.rotation.z=.22; beams.push({o:b,x:b.position.x,phase:r()*6.28});
    }
    const causticMat=new THREE.MeshBasicMaterial({color:'#9af5da',transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
    const ring=new THREE.RingGeometry(.85,1,16);
    for(let i=0;i<(mode==='full'?36:16);i++){
      const o=mesh(G,ring,causticMat,[(r()-.5)*25,-.39,(r()-.5)*25],[1.6,.7,1]);o.rotation.x=-Math.PI/2;
      movers.push({o,phase:r()*6.28,caustic:true});
    }
  }
  // Translate a seeded particle cloud (no frame-to-frame randomness, fingerprints see world transforms).
  let dust;
  if(mode!=='off'){
    const count=sediment?(mode==='full'?190:85):(mode==='full'?520:180), p=new Float32Array(count*3);
    for(let i=0;i<count;i++){p[3*i]=(r()-.5)*48;p[3*i+1]=r()*15;p[3*i+2]=(r()-.5)*48;}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));
    dust=new THREE.Points(geo,new THREE.PointsMaterial({color:'#9ac7cf',size:sediment?.032:.045,transparent:true,opacity:sediment?.22:.42,depthWrite:false}));
    G.add(dust);
  }
  const update=T=>{
    if(dust)dust.position.set(.55*Math.sin(T*.13),.25*Math.sin(T*.2),.45*Math.cos(T*.11));
    for(const {o,phase,caustic} of movers){
      if(caustic){o.scale.x=1.6+.18*Math.sin(T*.9+phase);o.scale.y=.7+.11*Math.cos(T*.7+phase);}
      else o.rotation.z=.10*Math.sin(T*.7+phase);
    }
    for(const {o,x,phase} of beams)o.position.x=x+.45*Math.sin(T*.25+phase);
    for(const {o,y,phase} of drifting){o.position.y=y+.15*Math.sin(T*.6+phase);o.position.x=.14*Math.sin(T*.8+phase);}
  };
  if(sediment)return {group:G,props,anchors:{},update,bg,fog:{color:bg,near:4,far:36},light:{sky:'#4c6277',ground:'#282421',fill:.20,sunI:0,rimI:0,shadowExtent:14}};
  return {group:G,props,anchors:{},update,bg,fog:{color:bg,near,far},light:{sky:'#a6dbe7',ground:'#344d5b',fill:.7,sun:'#b7edfa',sunI,sunDir:[5,9,8],rim:'#61bce1',rimI:.7,shadowExtent:15}};
}
export const OCEAN_SETS=Object.fromEntries(Object.keys(CONFIG).map(name=>[name,(look,o)=>oceanSet(name,look,o)]));
