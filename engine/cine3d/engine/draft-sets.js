// Procedural, unreviewed visual studies. Scene scale is for inspection, not a site survey.
import * as T from 'three';
import { rng } from './util.js';

const waveTags = new Set(['pack-ice', 'rogue-sea', 'bermuda-storm', 'biolum-surf', 'sailing-era']);
const archaeology = new Set(['thonis', 'pavlopetri', 'baiae', 'port-royal', 'dwarka', 'atlit', 'kekova', 'yonaguni', 'doggerland', 'atlantis']);

export function buildSetDraft(def) {
  const d=def.scene;
  if(!d?.profile || !d?.colors?.length) throw new Error('Missing set profile: '+def.id);
  const p=d.profile, R=rng(d.seed), root=new T.Group(), updates=[], palette=d.colors;
  root.name=def.id+' '+p; root.userData={assetId:def.id,review:'draft',notSurvey:true};
  const C={};
  function mat(c,light=false,opacity=1) {
    const k=[c,light,opacity].join('/');
    return C[k]??=(light?new T.MeshBasicMaterial({color:c,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide}):
      new T.MeshStandardMaterial({color:c,roughness:.80,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide}));
  }
  function mesh(g,c,x,y,z,sx=1,sy=1,sz=1,par=root,light=false,opacity=1) {
    const m=new T.Mesh(g,mat(c,light,opacity)); m.position.set(x,y,z);m.scale.set(sx,sy,sz);
    m.castShadow=opacity===1&&!light;m.receiveShadow=!light;par.add(m);return m;
  }
  function group(x=0,y=0,z=0,parent=root){let q=new T.Group();q.position.set(x,y,z);parent.add(q);return q;}
  const boxGeo=new T.BoxGeometry(1,1,1), rockGeo=new T.IcosahedronGeometry(1,1), sphereGeo=new T.SphereGeometry(1,10,6);
  const box=(c,x,y,z,w,h,l,g=root)=>mesh(boxGeo,c,x,y,z,w,h,l,g);
  const rock=(c,x,y,z,w,h,l,g=root)=>{const q=mesh(rockGeo,c,x,y,z,w,h,l,g);q.rotation.y=R()*6.28;return q;};
  const cyl=(c,x,y,z,h,r1,r2=r1,n=9,g=root)=>mesh(new T.CylinderGeometry(r1,r2,h,n),c,x,y,z,1,1,1,g);
  const ell=(c,x,y,z,w,h,l,g=root)=>mesh(sphereGeo,c,x,y,z,w,h,l,g);
  const tone=(i)=>palette[((i+palette.length)%palette.length)]??'#556969';
  const jitter=(v=1)=> (R()-.5)*v;
  function line(c,points,thick,g=root,light=false,opacity=1){
    const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
    return mesh(new T.TubeGeometry(path,Math.max(6,(points.length-1)*4),thick,5,false),c,0,0,0,1,1,1,g,light,opacity);
  }
  function plane(c,base=-.3,g=root,fn=(x,z)=>.12*Math.sin(x*.3)*Math.sin(z*.39),size=68, divisions=40) {
    const geo=new T.PlaneGeometry(size,size,divisions,divisions);geo.rotateX(-Math.PI/2);
    const a=geo.attributes.position;
    for(let i=0;i<a.count;i++)a.setY(i,fn(a.getX(i),a.getZ(i)));geo.computeVertexNormals();
    return mesh(geo,c,0,base,0,1,1,1,g);
  }
  function scatter(n,xz=36,kind=1,base=-.22) {
    for(let i=0;i<n;i++) {
      const x=jitter(xz),z=jitter(xz),w=(.24+R()*1.2)*kind;
      rock(tone(i),x,base+R()*.25,z,w,w*(.24+R()*.5),w*(.65+R()*.5));
    }
  }
  function dust(num=170,y=12,opacity=.52,size=.08,c='#abc3ca',spread=54) {
    const v=new Float32Array(3*num);
    for(let j=0;j<num;j++){v[3*j]=jitter(spread);v[3*j+1]=-1+R()*y;v[3*j+2]=jitter(spread);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(v,3));
    const point=new T.Points(geo,new T.PointsMaterial({color:c,size,transparent:true,opacity,depthWrite:false}));
    root.add(point);updates.push(t=>point.position.set(.7*Math.sin(t*.18),.26*Math.sin(t*.12)-.08*t,.4*Math.cos(t*.2)));
  }
  function coral(x,z,h) {
    const col=tone(1+Math.floor(R()*(palette.length-1))),g=group(x,.05,z);
    for(let i=0;i<7;i++) {
      const a=i*Math.PI*2/7, w=.25+R()*.36, k=.38+R()*.72;
      const py=[Math.cos(a)*w,h*k,Math.sin(a)*w];
      line(col,[[0,0,0],[py[0]*.45,py[1]*.55,py[2]*.4],py],.047*h,g);
      if(i%2===0)line(col,[[py[0]*.55,py[1]*.62,py[2]*.55],[py[0]*1.12,py[1]*.75,py[2]*1.1]],.027*h,g);
    }
  }
  function kelp(x,z,h,col=tone(1),width=1) {
    let g=group(x,0,z), f=R()*6.3;
    line(col,[[0,0,0],[.34,h*.36,.16],[-.21,h*.72,.2],[.36,h,.04]],.037*width,g);
    for(let j=1;j<11;j++) {
      const s=j%2?1:-1,y=h*(j+.6)/12, x0=s*(.24+R()*.37)*width;
      const leaf=ell(j%3?tone(1):tone(2),x0,y,.12,(.48+R()*.2)*width,.075*width,.18*width,g);
      leaf.rotation.z=s*(.18+R()*.40);
    }
    updates.push(t=>{g.rotation.z=.08*Math.sin(t*.37+f);g.rotation.x=.03*Math.cos(t*.28+f);});
  }
  function segment(x,y,z,length,angle,w=.72,h=.62,col=tone(1)) {
    const g=group(x,y,z);g.rotation.y=angle;
    for(let i=0;i<Math.ceil(length/.76);i++){
      const nx=Math.ceil(length/.76), s=length/nx;
      box((i%3)?col:tone(2),((i+.5)/nx-.5)*length,.27+jitter(.04),0,s*.95,h+jitter(.08),w,g);
    }
    return g;
  }
  function foundation(x,z,w,l,r=0,h=.5) {
    const g=group(x,0,z);g.rotation.y=r;
    // Four low parallel wall remnants; separate parts permit irregular edges.
    for (const [a,b,len,angle] of [[0,l/2,w,0],[0,-l/2,w,0],[-w/2,0,l,Math.PI/2],[w/2,0,l,Math.PI/2]]) {
      const n=Math.max(2,Math.ceil(len/.8));
      for(let i=0;i<n;i++){const f=(i+.5)/n-.5;box(tone(1+i%2),a+Math.cos(angle)*len*f,.28,b+Math.sin(angle)*len*f,len/n*.88,h+jitter(.13),.56,g).rotation.y=-angle;}
    }
    return g;
  }
  function column(x,z,r=.42,h=3.1,c=tone(1),type='plain'){
    box(c,x,.13,z,r*3,.25,r*3);
    const m=cyl(c,x,h/2,z,h,r*.83,r, type==='fluted'?16:9);
    cyl(tone(2),x,h+.08,z,.28,r*1.30,r*1.05,11);
    if(type==='fluted')for(let j=0;j<12;j++){const a=j*6.283/12;cyl(tone(2),x+Math.cos(a)*r*.86,h*.48,z+Math.sin(a)*r*.86,h*.84,.034,.046,5);}
    return m;
  }
  function arch(x,z,r=2,width=.63,height=1.65,color=tone(1),rotation=0){
    const g=group(x,0,z);g.rotation.y=rotation;
    for(const sign of [-1,1])for(let j=0;j<4;j++)box(color,sign*r,(j+.5)*height/4,0,width,height*.235,width,g);
    const n=11;
    for(let j=0;j<n;j++){
      const a=(j+.5)*Math.PI/n;
      box(j%3?color:tone(2),r*Math.cos(a),height+r*Math.sin(a),0,width,.95*r*Math.PI/n,width,g).rotation.z=a;
    }
    return g;
  }
  function pottery(x,z,s,orientation=0){
    const g=group(x,s*.89,z);g.rotation.z=orientation;
    const coords=[[0,-1],[.15,-.94],[.36,-.62],[.48,-.14],[.42,.14],[.28,.45],[.24,.63],[.30,.65],[.31,.75]];
    const geo=new T.LatheGeometry(coords.map(v=>new T.Vector2(...v)),12);
    mesh(geo,tone(3),0,0,0,s,s,s,g);
    for(const i of [-1,1])line(tone(3),[[i*.22*s,.53*s,0],[i*.54*s,.52*s,0],[i*.46*s,.09*s,0]],.058*s,g);
    return g;
  }
  function foam(x,z,y,width,col=tone(2),opacity=.38) {
    let pts=[];for(let j=0;j<12;j++)pts.push([x+(j-5.5)*width/11,y+Math.sin(j*.7)*.07,z+Math.sin(j*.55)*.38]);
    const g=group();line(col,pts,.037,g,true,opacity);
    updates.push(t=>{g.position.z=Math.sin(t*.5+x*.12)*.42;g.position.y=.13*Math.sin(t*.8+z*.31);});
  }
  const steepCrest=p==='rogue-sea'&&d.crestStyle==='steep-forward-face';
  const crestZ=(x,t)=>-4+t*.42+(steepCrest?.55*Math.sin(.29*x+.34*t)+.20*Math.sin(.83*x-.56*t):0);
  function waves(waveAmp=1,col=tone(0),crest=tone(2),rogue=false) {
    const detail=['rogue-sea','bermuda-storm','biolum-surf','sailing-era','sargasso'].includes(p);
    const seg=detail?105:55,geo=new T.PlaneGeometry(88,88,seg,seg);geo.rotateX(-Math.PI/2);
    const a=geo.attributes.position;
    const c=new T.Color(),s=new T.Color(col),h=new T.Color(crest),vertices=new Float32Array(a.count*3);
    const ocean=mesh(geo,col,0,-.2,0);ocean.material=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:detail?.38:.49,metalness:.08,side:T.DoubleSide});
    const paint=t=>{
      for(let i=0;i<a.count;i++){
        let x=a.getX(i),z=a.getZ(i),y=waveAmp*(.48*Math.sin(z*.49+t*.68+x*.08)+.20*Math.cos(x*.48-z*.28-t*.43)+.11*Math.sin(x*.88+z*.92+t*.37));
        if(rogue){
          const dz=z-crestZ(x,t);
          // Positive z is forward. Compress that face without a discontinuity
          // at the crest; this heightfield cannot depict an overturning lip.
          const q=steepCrest?dz*(1+.40*Math.tanh(.88*dz)):dz;
          y+=waveAmp*1.65*Math.exp(-q*q*.26)*Math.exp(-x*x*.0036);
        }
        const ripple=detail?.047*Math.sin(x*2.1+z*2.9-t*1.88)+.039*Math.cos(x*.72-z*3.15+t*1.39):0;
        a.setY(i,y+ripple);
        const curve=detail?(p==='biolum-surf'?.11:p==='rogue-sea'?.48:.40):.67;
        const q=Math.min(.83,Math.max(0,(y/waveAmp-(detail?.32:.21))*curve));
        c.copy(s).lerp(h,detail?Math.max(0,q+.033*Math.sin(x*1.5-z*1.01)):Math.min(.91,Math.max(0,(y/waveAmp-.21)*.67)));c.toArray(vertices,3*i);
      }
      a.needsUpdate=true;
      if(!geo.attributes.color)geo.setAttribute('color',new T.BufferAttribute(vertices,3));
      geo.attributes.color.needsUpdate=true;geo.computeVertexNormals();
    };
    paint(0);updates.push(paint);
    return (x,z)=>{
      const sx=Math.min(seg,Math.max(0,(x+44)*seg/88));
      const sz=Math.min(seg,Math.max(0,(z+44)*seg/88));
      const ix=Math.min(seg-1,Math.floor(sx)),iz=Math.min(seg-1,Math.floor(sz));
      const u=sx-ix,v=sz-iz,j=ix+iz*(seg+1);
      const nw=a.getY(j),ne=a.getY(j+1),sw=a.getY(j+seg+1),se=a.getY(j+seg+2);
      // Match the index diagonal of PlaneGeometry, not a smoother replacement surface.
      return ocean.position.y+(u+v<=1?nw*(1-u-v)+ne*u+sw*v:se*(u+v-1)+ne*(1-v)+sw*(1-u));
    };
  }
  function seabedRing(radius,width,c,drop=0,depth=.55,base=.2,steps=40){
    const g=group();
    for(let i=0;i<steps;i++){
      const a=i*2*Math.PI/steps,rr=radius+jitter(.14),s=.8+R()*.38;
      rock(c,Math.cos(a)*rr,base+jitter(.09)+drop,Math.sin(a)*rr,width*s,depth*s,2*Math.PI*radius/steps*.65,g).rotation.y=-a;
    }
    return g;
  }

  if(archaeology.has(p)){
    const shoreGravel=[];
    const geoVariation=['thonis','pavlopetri','baiae','port-royal','dwarka'].includes(p);
    const sediment=plane(tone(0),-.37,root,geoVariation?(x,z)=>.075*Math.sin(.42*z+.27*x)+.022*Math.sin(1.1*z)*Math.cos(.77*x):undefined);
    if(p==='kekova')sediment.name='Kekova outer seabed';
    if(geoVariation){
      const a=sediment.geometry.attributes.position,rgb=new Float32Array(a.count*3);
      const low=new T.Color(tone(0)).multiplyScalar(.70),hi=new T.Color(tone(0)).lerp(new T.Color('#bfba9a'),.23), ink=new T.Color();
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),z=a.getZ(i);
        const f=.42+.12*Math.sin(.58*x+z*.14)+.16*Math.sin(.49*z-.1*x)*Math.cos(.48*x)+.094*Math.sin(2.4*x+z*1.7);
        ink.copy(low).lerp(hi,Math.max(.04,Math.min(.94,f))).toArray(rgb,i*3);
      }
      sediment.geometry.setAttribute('color',new T.BufferAttribute(rgb,3));
      sediment.material=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true, roughness:.98});
      for(let j=0;j<36;j++){
        const x=jitter(20),z=jitter(18),s=.10+R()*.26,c=j%3===0?'#777a72':'#807a66';
        if(Math.abs(x)<3&&Math.abs(z)<3)continue;
        rock(c,x,-.28+R()*.12,z,.83*s,.35*s,1.17*s);
      }
    }else{
      const start=root.children.length;
      scatter(25,33,.53,-.14);
      if(p==='kekova')shoreGravel.push(...root.children.slice(start));
      if(p==='doggerland' && d.exposeChannel===true){
        root.remove(sediment,...root.children.slice(start));
      }
    }
    if(p==='thonis'){
      // BC008: reveal fragments instead of presenting a complete, asserted sanctuary plan.
      const masonry=['#7f734f','#776f61','#a28761','#877654','#9d906c'];
      const worn=d.slabFinish==='chipped-stone';
      const oldSand=new T.Color('#776d53'),tint=new T.Color(),shade=new T.Color();
      const slabMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
      function chipped(px,py,pz,k,col){
        // Unevenly fractured corners of generic paving, not a surveyed artifact.
        const u=.42,v=.36;
        const cut=Array.from({length:4},(_,i)=>.045+.15*(.5+.5*Math.sin(k*2.31+i*3.17))**1.65);
        const [a,b,c,d]=cut;
        const shape=new T.Shape();
        [[-u+a,-v],[u-b,-v],[u,-v+b],[u,v-c],[u-c,v],[-u+d,v],[-u,v-d],[-u,-v+a]]
          .forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
        shape.closePath();
        const geo=new T.ExtrudeGeometry(shape,{depth:.144,steps:1,bevelEnabled:false});
        geo.rotateX(-Math.PI/2);geo.translate(0,-.072,0);
        const p0=geo.attributes.position,rgb=new Float32Array(p0.count*3);
        tint.set(col);
        for(let i=0;i<p0.count;i++){
          const x=p0.getX(i),z=p0.getZ(i),y=p0.getY(i);
          const rough=.014*Math.sin(x*11.8+k*.51)+.012*Math.cos(z*9.2-x*3.7-k*.7);
          p0.setY(i,y+(y>0?rough:rough*.31));
          const fleck=.5+.5*Math.sin(x*6.9+z*8.5+k)*Math.cos(z*8.1-x*5.3);
          shade.copy(tint).lerp(oldSand,.10+fleck*.42).multiplyScalar(y>0?1.02:.84).toArray(rgb,3*i);
        }
        geo.setAttribute('color',new T.BufferAttribute(rgb,3));geo.computeVertexNormals();
        const stone=mesh(geo,col,px,py,pz);stone.material=slabMat;return stone;
      }
      for(let z=0;z<9;z++)for(let x=0;x<13;x++){
        const px=(x-6)*.89,pz=(z-5)*.77;
        if((x<2&&z>5)||(x>9&&z===0)||R()<.15)continue;
        const c=masonry[Math.floor(R()*masonry.length)],y=.055+jitter(.05);
        const B=worn?chipped(px,y,pz,x+z*13,c):box(c,px,y,pz,.84,.144,.72);
        B.name='BC008 paving slab';B.rotation.y=jitter(.067);
      }
      for(const [x,z,h] of [[-4.3,-3,2.7],[-1.85,-2.7,1.14],[.76,-3.7,.64],[3.05,-3.7,2.32]]){
        const r=.41+R()*.055, c=masonry[2];box(masonry[0],x,.16,z,r*3,.28,r*3);
        const kCount=Math.floor(h/.36);
        for(let k=0;k<kCount;k++)cyl(k%2?masonry[2]:masonry[3],x+jitter(.045),.30+(k+.5)*.36,z+jitter(.04),.35,r*(1-k*.013),r*(1-k*.013),13);
        if(h>2)for(let k=0;k<2;k++)cyl(masonry[2+k],x,.34+kCount*.36+k*.18,z,.191,.50+k*.11,.48+k*.086,11);
      }
      function statue(x,z,pose,ss){
        const g=group(x,.25,z);g.rotation.set(pose*-.4,.22+R()*.6,pose*.62);g.scale.setScalar(ss);
        const c='#857966',shadow='#696054',accent='#a29073';
        box(shadow,0,.09,0,1.15,.21,.86,g);
        // CGI generic carved stone, not a real person's likeness or copy of a catalog statue.
        for(const q of [-1,1]){
          ell(c,q*.16,.66,-.014,.13,.47,.135,g);
          box(shadow,q*.15,.232,.074,.26,.15,.34,g);
        }
        ell(c,0,1.17,-.021,.31,.44,.22,g);ell(accent,0,1.54,0,.35,.42,.23,g);
        ell(c,0,1.94,.004,.133,.21,.135,g);ell(c,0,2.144,.035,.18,.238,.16,g);
        ell(shadow,0,2.304,-.026,.214,.168,.203,g);
        for(const q of [-1,1]){
          const band=box(shadow,q*.174,2.157,-.021,.13,.385,.29,g);band.rotation.z=q*-.04;
          ell(accent,q*.11,2.045,.171,.111,.088,.034,g);
        }
        for(const q of [-1,1]){
          line(c,[[q*.38,1.64,.02],[q*.39,1.25,.05],[q*.28,.96,.116]],.106,g);
          for(let i=0;i<3;i++)line(shadow,[[q*(.075+i*.07),1.20,.239],[q*(.067+i*.064),.79,.186],[q*(.062+i*.062),.48,.153]],.013,g);
        }
      }
      statue(-4.2,.25,.25,1.32);statue(3.8,-.20,-.63,.84);
      for(let i=0;i<9;i++)pottery(jitter(10),jitter(7)+.72,.20+R()*.20,jitter(1.5));
      for(let i=0;i<29;i++){const x=jitter(13),z=jitter(12),r=.12+R()*.38;rock(masonry[i%5],x,.11,z,r,.11+R()*.14,r*.65);}
    }
    if(p==='pavlopetri'){
      const shades=['#9e9675','#86866c','#a4a089','#999277'];
      const footprints=[[-5,-4,5.8,4.2,.082],[3,-5,5.6,4.6,.05],[-5.8,3,4.4,5,.14],[4.1,3,5.5,4.0,.09],[1.6,8.1,3.4,3.3,.17]];
      const seated=d.foundationStyle==='seated-stones';
      sediment.name='BC009 sediment';
      const ray=new T.Raycaster(),at=new T.Vector3(),origin=new T.Vector3();
      const up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
      function anchor(stone,name,sink){
        stone.name=name;
        if(!seated)return;
        stone.updateWorldMatrix(true,false);sediment.updateWorldMatrix(true,false);
        at.setFromMatrixPosition(stone.matrixWorld);
        ray.set(origin.set(at.x,2,at.z),down);
        const surface=ray.intersectObject(sediment,false)[0];
        ray.set(origin.set(at.x,-2,at.z),up);
        const foot=ray.intersectObject(stone,false)[0];
        if(!surface||!foot)throw Error('BC009 missing contact ray');
        // Parents have yaw only; the vertical correction is valid in local space.
        stone.position.y+=surface.point.y-foot.point.y-sink;
      }
      function wall(x,z,len,a,g,omit){
        const n=Math.ceil(len/.74), d0=len/n;
        for(let i=0;i<n;i++){
          if((omit&&Math.abs((i+.5)/n-.5)<.157)||R()<.07)continue;
          const d=((i+.5)/n-.5)*len, h=.19+R()*.16;
          for(let k=0;k<2;k++){
            const ofs=(k-.5)*.21;
            const xx=x+d*Math.cos(a)-ofs*Math.sin(a)+jitter(.12),yy=h*.34+jitter(.06),zz=z+d*Math.sin(a)+ofs*Math.cos(a)+jitter(.102), w=d0*(.49+R()*.111), depth=.182+R()*.083;
            const deb=(i+k*3)%5===0?box(shades[(i+k)%shades.length],xx,yy,zz,w*1.48,h*1.24,depth*1.54,g):rock(shades[(i+k)%shades.length],xx,yy,zz,w,h*.77,depth,g);
            deb.rotation.set(jitter(.092),a+jitter(.22),jitter(.135));
            anchor(deb,'BC009 wall stone',.038);
          }
        }
      }
      for(const [x,z,w,l,a] of footprints){
        const g=group(x,.016,z);g.rotation.y=a;
        wall(0,-l*.5,w,0,g,false);wall(0,l*.5,w,0,g,true);wall(-w*.5,0,l,Math.PI*.5,g,false);wall(w*.5,0,l,Math.PI*.5,g,false);
        if(x>0)wall(0,.15,w*.97,0,g,true);
      }
      for(let i=0;i<48;i++){
        const d=-13+i*.5;
        const step=rock(shades[i%4],Math.sin(d*.23)*.46+jitter(1.05),-.014,d,.11+R()*.27,.043+R()*.055,.19+R()*.22);
        anchor(step,'BC009 path stone',.018);
      }
    }
    if(p==='baiae'){
      // BC010: generic geometric tessellation, chipped border; not the surviving Baiae mosaic pattern.
      const xdim=9.7,zdim=9.0, B=['#cdbb9b','#aea794','#736c66','#574d48','#ae896b'];
      const bedded=d.mosaicStyle==='bedded-tesserae', bedTop=-.014;
      if(bedded)sediment.name='BC010 ground';
      const tiles=[], co=new T.Color(), tmp=new T.Object3D();
      for(let iz=0;iz<51;iz++)for(let ix=0;ix<53;ix++){
        const x=(ix-26)*.182,z=(iz-25)*.176;
        if((ix>44&&iz>42)||((ix-8)**2+(iz-6)**2<29)||R()<.035)continue;
        const edge=Math.min(26-Math.abs(ix-26),25-Math.abs(iz-25)),r=Math.hypot(x,z);
        const angle=Math.atan2(z,x), d=Math.abs(Math.sin(6*angle)), odd=(Math.floor((x+5)/.77)+Math.floor((z+5)/.77))%2;
        const j=edge<2?3:edge===3?4:edge<5?2:r<.89?3:r<2.5&&(d<.28||r>2.25)?2:r<2.52?1:r<3.06?3:odd?1:0;
        tiles.push([x,z,j,.84+.24*R(),.05+jitter(.013),jitter(.045)]);
      }
      if(bedded){
        // Continuous illustrative mortar bank, not a measured Baiae section.
        // Keep the irregular boundary outside the outermost tesserae.
        const outline=[[-4.91,-4.61],[-3.1,-4.55],[-1.7,-4.72],[.3,-4.61],
          [2.22,-4.67],[3.16,-4.54],[4.96,-4.62],[4.98,-2.61],[4.88,-.8],
          [5.07,1.65],[4.91,4.63],[3.32,4.56],[1.61,4.73],[-.83,4.6],
          [-2.35,4.68],[-3.67,4.57],[-4.95,4.63],[-5.04,2.28],[-4.94,.20],[-5.07,-2.21]];
        const shape=new T.Shape();
        outline.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
        shape.closePath();
        const bed=new T.ExtrudeGeometry(shape,{depth:.64,steps:1,bevelEnabled:false});
        bed.rotateX(-Math.PI/2);
        const mortar=mesh(bed,'#7a7261',0,bedTop-.64,0);
        mortar.name='BC010 mortar';
      }else{
        const mortar=box('#817966',0,-.107,0,xdim,.186,zdim);
        mortar.name='BC010 mortar';
        sediment.name='BC010 ground';
      }
      for(let k=0;k<21;k++){
        const sa=k%2?1:-1,z=-4.7+k*.467;
        rock('#978b77',sa*(4.72+R()*.3),-.127,z,.17+R()*.21,.105+R()*.072,.14+R()*.22);
      }
      const tile=new T.InstancedMesh(boxGeo, new T.MeshStandardMaterial({color:'#ffffff',roughness:.83}),tiles.length);
      for(let i=0;i<tiles.length;i++){
        const [x,z,j,r,y,r0]=tiles[i];const sit=bedded?bedTop+.029*.5-.007+(y-.05)*.32:y;tmp.position.set(x,sit,z);tmp.scale.set(.166,.029,.161);tmp.rotation.set(0,r0,0);tmp.updateMatrix();tile.setMatrixAt(i,tmp.matrix);tile.setColorAt(i,co.set(B[j]).multiplyScalar(r));
      }
      tile.name='BC010 tesserae';tile.receiveShadow=true;root.add(tile);
      for(const [x,z,h] of [[-5,-4.8,2.9],[5,-4,2.6],[-4.9,3.5,.94],[4.96,4.7,3.2]])column(x,z,.28,h,'#a99e91','fluted');
      arch(0,-4.6,2.02,.73,1.3,'#a39a86');
      for(let i=0;i<22;i++){const x=jitter(13),z=jitter(13);if(Math.abs(x)<4.7&&Math.abs(z)<4.4)continue;rock(B[i%B.length],x,.07,z,.11+R()*.30,.07+R()*.17,.16+R()*.31);}
    }
    if(p==='port-royal'){
      const brick=['#805648','#875b51','#79564d','#68544b'];
      const damaged=d.spalledBrick===true;
      if(damaged)sediment.updateMatrixWorld(true);
      sediment.name='Port Royal seabed';
      const rubbleRay=new T.Raycaster(undefined,new T.Vector3(0,-1,0),0,5);
      const rubbleBounds=new T.Box3();
      const patina=['#745448','#87655a','#69564c','#765e50','#805c4c','#67544b'];
      const spalls=damaged?[.12,.24,.32].map((fracture,i)=>{
        const outline=new T.Shape();
        const rim=[[-.46,-.46],[.46,-.46],[.46,.46-fracture],[.46-fracture,.46],[-.41,.46],[-.46,.34]];
        rim.forEach(([x,y],j)=>j?outline.lineTo(x,y):outline.moveTo(x,y));outline.closePath();
        const g=new T.ExtrudeGeometry(outline,{depth:.84,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:.035,bevelThickness:.06});
        g.translate(0,0,-.42);
        if(i===1)g.rotateZ(Math.PI);
        return g;
      }):null;
      function masonry(x,z,w,len,levels,rot){
        const g=group(x,0,z);g.rotation.y=rot;
        for(const [x0,z0,l,a] of [[0,-len*.5,w,0],[-w*.5,0,len,Math.PI*.5],[w*.5,0,len,Math.PI*.5],[0,len*.5,w,0]]){
          const gg=group(x0,0,z0,g);gg.rotation.y=a;
          let count=Math.ceil(l/.38), b=l/count;
          for(let k=0;k<levels;k++)for(let j=0;j<count;j++){
            if(k>0&&(R()<.10+k*.013||Math.sin(j*.51+x)>.8&&k>2))continue;
            const bx=((j+.5)/count-.5)*l+(k%2?b*.24:0),by=.09+k*.155+jitter(.021),bz=jitter(.042);
            const seed=j*13+k*17+Math.round((x+8)*19)+(a===0?3:0)+Math.round((z0+7)*11);
            const exposed=damaged&&k>0&&(k===levels-1||seed%7===0);
            const unit=exposed?mesh(spalls[seed%3],patina[seed%6],bx,by,bz,b*.93,.144,.46,gg):
              box(damaged?patina[seed%6]:brick[(j+k)%4],bx,by,bz,b*.94,.144,.46,gg);
            unit.rotation.y=jitter(.08);
            unit.name=exposed?'Port Royal spalled brick':'Port Royal wall brick';
          }
        }
      }
      masonry(-3.1,-3.6,7.95,5.3,5,.05);masonry(5.0,-6.3,4.83,4.5,4,-.11);
      for(let i=0;i<8;i++){
        const x=-7+i*.43;
        for(let j=0;j<8;j++){if(j===5&&i%3===0||i%3===1&&j>5)continue;box(i%3?'#665545':'#6f5d50',x,.082+jitter(.045),.8+j*.68,.37,.105,.65).rotation.y=jitter(.038);}
      }
      for(let i=0;i<14;i++){
        const x=jitter(13),z=jitter(12)+.23; if(i%3!==0)pottery(x,z,.29+R()*.43,jitter(1.33));
        else{ const B=box('#605348',x,.171,z,.48,.45,.43);B.rotation.set(jitter(.38),jitter(2),jitter(.36));}
      }
      for(let i=0;i<25;i++){
        const x=jitter(13),z=jitter(12),s=.117+R()*.31;
        const v=(i%3===0)?box(brick[i%4],x,.051,z,s,.082,.15+R()*.19):rock(brick[i%4],x,.011,z,s,.07+R()*.1,.15+R()*.19);
        v.rotation.set(jitter(.24),jitter(2.15),jitter(.1));v.name='Port Royal loose masonry chip';
        if(damaged){
          rubbleRay.ray.origin.set(x,2,z);
          const hit=rubbleRay.intersectObject(sediment,false)[0];
          if(hit){
            rubbleBounds.setFromObject(v,true);
            v.position.y+=hit.point.y-rubbleBounds.min.y-.025;
          }
        }
      }
      for(let i=0;i<7;i++){
        const v=box('#675646',-4.2+i*.65,.21+jitter(.095),-2.72+jitter(.85),.15,.24,2.2);v.rotation.set(jitter(.17),jitter(.77),jitter(.18));
      }
    }
    if(p==='dwarka'){
      // BC012: broken quay alignments plus isolated stone-anchor types, not an epic city's walls.
      const stone=['#827f6c','#aca58a','#8c876d','#a09979'];
      for(const x of [-4.8,4.6])for(let k=0;k<17;k++){
        if(k===5||k===8&&x<0||k===12&&x>0)continue;
        let z=-10.4+k*.81,h=.33+R()*.29;const u=box(stone[k%4],x+jitter(.41),.11+h*.28,z,.89,.37,.77);u.rotation.set(jitter(.16),jitter(.32),jitter(.12));
        if(k%3!==0)rock(stone[(k+2)%4],x+jitter(.19),h*.73,z,.49,.15+R()*.15,.39+R()*.12);
      }
      const weathered=d.anchorFinish==='weathered-rims';
      const holes=[[0,.54,.16],[-.29,-.32,.126],[.31,-.29,.125]];
      function anchor(x,z,a,s){
        const pts=[[0,1.14],[.29,.77],[.85,-.40],[.65,-.64],[-.67,-.67],[-.78,-.43],[-.32,.81]];
        const sh=new T.Shape();pts.forEach((j,i)=>i?sh.lineTo(...j):sh.moveTo(...j));sh.closePath();
        for(const [u,v,r] of holes){
          const slot=new T.Path();slot.absellipse(u,v,r,r*.83,0,Math.PI*2,true);sh.holes.push(slot);
        }
        const geo=new T.ExtrudeGeometry(sh,{depth:.18,steps:1,bevelEnabled:true,bevelSize:weathered?.052:.035,bevelThickness:weathered?.041:.025,bevelSegments:weathered?3:1,curveSegments:9});
        geo.rotateX(-Math.PI/2);const g=group(x,.026,z);g.rotation.y=a;g.scale.setScalar(s);
        const a0=geo.attributes.position;
        const rgb=weathered?new Float32Array(a0.count*3):null;
        const gray=new T.Color(stone[0]), ochre=new T.Color('#9a8264'), c=new T.Color();
        for(let i=0;i<a0.count;i++){
          const u=a0.getX(i),v=a0.getZ(i),h=a0.getY(i);
          const scuff=weathered?.013*Math.sin(9.2*u+v*3.5+a)*Math.sin(7.9*v-u):0;
          a0.setY(i,h+.022*Math.sin(4.3*u+v)*Math.sin(3*v)+scuff);
          if(weathered){
            // Muted patches and darker aperture walls; no material or age attribution.
            const rough=.5+.30*Math.sin(11*u+3*v+a)+.19*Math.cos(8*v-2.1*u);
            const rim=Math.min(...holes.map(([x0,z0,r])=>Math.abs(Math.hypot(u-x0,(v+z0)/.83)-r)));
            const darken=.22*Math.exp(-rim*rim/.004)*(1-T.MathUtils.smoothstep(h,.05,.17));
            c.copy(gray).lerp(ochre,.13+.44*rough).multiplyScalar(1-.19*rough-darken).toArray(rgb,3*i);
          }
        }
        if(rgb)geo.setAttribute('color',new T.BufferAttribute(rgb,3));
        geo.computeVertexNormals();
        const anchor=mesh(geo,stone[0],0,.01,0,1,1,1,g);
        anchor.name='BC012 stone anchor';
        if(weathered)anchor.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide});
      }
      for(const [x,z,a,s] of [[-.8,1.5,.34,1.15],[1.65,3.7,-.52,.84],[-2.05,5.1,1.41,.77]])anchor(x,z,a,s);
      for(let i=0;i<21;i++)rock(stone[i%4],jitter(13),.075,jitter(15)+1,.12+R()*.51,.07+R()*.18,.10+R()*.31);
    }
    // BC013–017: distinct site motifs; these forms are not surveyed plans.
    if(['atlit','kekova','yonaguni','atlantis'].includes(p)){
      const weathered=p==='atlit' && d.stoneWeathering===true;
      const freshStone=(x,z,y,h,L,W,material,skew=.23,layer=-1)=>{
        const shape=new T.Shape(),bedrock=layer>=0;
        const cross=[[-.50,-.25],[-.23,-.53],[.32,-.46],[.55,-.16],[.45,.34],[.15,.52],[-.42,.42]];
        const points=cross.map(([u,v])=>new T.Vector2((u+jitter(skew))*L,(v+jitter(skew))*W));
        points.forEach((pt,j)=>{
          if(j===0)shape.moveTo(pt.x,pt.y);else shape.lineTo(pt.x,pt.y);
          if(bedrock){
            const end=points[(j+1)%points.length],dx=end.x-pt.x,dz=end.y-pt.y;
            const span=Math.hypot(dx,dz), cut=.22+.12*Math.sin(layer*.9+j*1.8);
            // Irregular fractures along the scarp, but retain predominantly straight joint edges.
            for(const [t,chip] of [[cut,0],[cut+.13,.13+.09*Math.sin(layer+j)],[cut+.29,.024],[.82,-.04]]){
              shape.lineTo(pt.x+t*dx-chip*dz/span,pt.y+t*dz+chip*dx/span);
            }
          }
        });shape.closePath();
        const geo=new T.ExtrudeGeometry(shape,{depth:h,steps:weathered?4:bedrock?6:1,bevelEnabled:true,
          bevelThickness:weathered?Math.min(.10,h*.25):Math.min(.058,h*.19),
          bevelSize:weathered?Math.min(.092,Math.min(L,W)*.16):.053,bevelSegments:weathered?2:1});
        geo.rotateX(-Math.PI/2);
        const p0=geo.attributes.position;
        for(let i=0;i<p0.count;i++){
          const X=p0.getX(i),Y=p0.getY(i),Z=p0.getZ(i);
          p0.setY(i,Y+.052*Math.sin(2*X+Z)+.034*Math.cos(.8*X-2*Z));
          p0.setX(i,X+.10*Y*Math.sin(.5+Z));
          if(bedrock){
            const height=T.MathUtils.clamp(Y/h,0,1);
            p0.setY(i,Y+.052*Math.sin(.95*X+Z*.74+layer)+.019*X-.012*Z);
            p0.setX(i,X+(.07*Math.sin(Z*1.78+layer)+.034*Math.sin(Z*6.2))*Math.sin(height*Math.PI));
          }
          if(weathered){
            // Pinching and shear across the courses break the machined prism silhouette.
            // Same coordinates receive the same deformation on both sides of each seam.
            const level=T.MathUtils.clamp(Y/h,0,1);
            const phase=x*2.1+z*1.7;
            const gain=.98+.08*Math.sin(Y*9+X*7-Z*5+phase)-.18*level*level;
            p0.setX(i,X*gain+.092*level*Math.sin(phase+3*Z));
            p0.setZ(i,Z*gain+.064*level*Math.cos(phase+4*X));
            p0.setY(i,p0.getY(i)+.032*Math.sin(phase+13*X-7*Z+6*Y));
          }
        }geo.computeVertexNormals();
        if(weathered){
          const n=geo.attributes.normal, shared=new Map(), q=new T.Vector3();
          const key=(i)=>[p0.getX(i),p0.getY(i),p0.getZ(i)].map(v=>Math.round(v*1e5)).join(':');
          for(let i=0;i<p0.count;i++){
            const k=key(i);
            if(!shared.has(k))shared.set(k,new T.Vector3());
            shared.get(k).add(q.fromBufferAttribute(n,i));
          }
          for(const avg of shared.values())avg.normalize();
          for(let i=0;i<p0.count;i++){
            q.fromBufferAttribute(n,i).lerp(shared.get(key(i)),.74).normalize();
            n.setXYZ(i,q.x,q.y,q.z);
          }
        }
        const tint=new T.Color(material),c=tint.clone(),rgb=new Float32Array(p0.count*3);
        for(let i=0;i<p0.count;i++){
          const X=p0.getX(i)+x,Y=p0.getY(i),Z=p0.getZ(i)+z;
          const mottling=1+.10*Math.sin(X*2.7+Z*.53)-.11*Math.cos(Z*3.35-Y*.4);
          c.copy(tint).multiplyScalar(mottling).lerp(new T.Color('#838778'),.23/(1+2.7*Y*Y));if(weathered){
            const patch=.5+.5*Math.sin(X*11+Z*3.3)*Math.cos(Z*9-Y*8);
            const edge=T.MathUtils.clamp((.26-Y)*.95+.19*patch,0,.38);
            c.lerp(new T.Color('#636851'),edge).multiplyScalar(.96+.09*patch);
          }
          if(bedrock){
            const lamina=.5+.5*Math.sin(Y*25.0-X*.44+Z*.26+.42*Math.sin(X*2.1+Z));
            c.multiplyScalar(.88+.19*lamina).lerp(new T.Color('#65736e'),.13);
          }
          c.toArray(rgb,3*i);
        }
        geo.setAttribute('color',new T.BufferAttribute(rgb,3));
        const m=mesh(geo,material,x,y,z);m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.91});return m;
      };
      if(p==='atlit'){
        for(let j=0;j<7;j++){
          const a=(-.67+j*.83),x=Math.cos(a)*(2.45+jitter(.26)),z=Math.sin(a)*(2.2+jitter(.28)),h=.84+R()*.85;
          const b=freshStone(x,z,-.26,h,.52+R()*.64,.37+R()*.37,tone(1+j%2),.18);
          b.rotation.set(jitter(.40),-a+jitter(.22),jitter(.31));
        }
        const inner=freshStone(-.15,.12,-.18,.14,1.34,.83,tone(2));inner.rotation.y=.6;
        for(const [x,z,dx,dz,n] of [[-6,-2.7,1,0,6],[-6,1.6,1,0,5],[3.8,-4.5,.15,.72,6],[7.1,-4.4,-.7,.05,5]]){
          for(let i=0;i<n;i++)if(i!==2)freshStone(x+dx*i,z+dz*i,-.18,.16+R()*.17,.74,.60,tone(1+i%2));
        }
        const well=group(4.7,0,4.1);
        const ring=cyl(tone(0),0,-.14,0,.095,1.0,.95,18,well);
        ring.material=new T.MeshStandardMaterial({color:'#46443b',roughness:.95});
        for(let i=0;i<21;i++){
          const a=i*6.283/21,r=1.2+jitter(.10);
          const b=freshStone(4.7+r*Math.cos(a),4.1+r*Math.sin(a),-.19,.29+R()*.17,.41,.39,tone(1+i%2));b.rotation.y=a;
        }
      }
      if(p==='kekova'){
        // One hillside with discontinuous cuts; not a free-standing stairway.
        const shelf=d.shoreBench===true;
        const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
        const bed=plane(tone(2),0,root,(x,z)=>{
          const axis=x-.08*z,amp=Math.max(0,1-Math.abs(z+3.5)/14);
          const slope=-.4+amp*3.6/(1+Math.exp(-1.4*(axis+2.0)))+.29*amp*Math.sin(.84*z+1.2*x);
          if(!shelf)return slope;
          // Bench follows the coast, then tapers into intact uphill ground in the distance.
          const offset=.28*Math.sin(z*.84)+.20*Math.sin(z*1.9);
          const bank=smooth(-2.5,1,x+offset);
          const rear=1-smooth(-9.2,-4.8,z);
          const far=smooth(6.9,10.6,x+offset);
          const rise=1-(1-rear)*(1-far);
          const platform=-.29+bank*.17+.047*Math.sin(x*1.1+z*.52);
          const strata=.085*rise*Math.sin(4.1*x+.8*z+Math.sin(z));
          return T.MathUtils.lerp(platform,slope,rise)+strata;
        },48,shelf?80:40);
        bed.name='Kekova continuous hillside';
        sediment.updateMatrixWorld(true);
        for(const pebble of shoreGravel)pebble.name='Kekova shore gravel';
        bed.updateMatrixWorld(true);
        const bedRay=new T.Raycaster(undefined,undefined,0,10);
        const yAt=(x,z)=>{
          bedRay.ray.origin.set(x,5,z);
          bedRay.ray.direction.set(0,-1,0);
          return bedRay.intersectObjects([bed,sediment],false)[0]?.point.y??-.29;
        };
        const seatBounds=new T.Box3();
        const seat=(obj,embed)=>{
          seatBounds.setFromObject(obj,true);
          obj.position.y+=yAt(obj.position.x,obj.position.z)-seatBounds.min.y-embed;
        };
        if(shelf)for(const pebble of shoreGravel)seat(pebble,.30*pebble.scale.y);
        for(let j=0;j<4;j++){
          const e=1.18+j*.56;
          for(let k=0;k<5;k++){
            const b=freshStone(e-6,(-2+k)*2.42-3.7,-.37+j*.59,1.05+j*.16,2.55+j*.14,3.65,tone(1+(j+k)%2),.15);
            b.rotation.y=.08+jitter(.14);
          }
        }
        for(let j=0;j<9;j++){
          const b=freshStone(-4.7+j*.46,3.15+.13*Math.sin(j*.67),-.22+j*.19,.35, .68,1.54+R()*.21,tone(1+j%2),.12);
          b.rotation.y=.04+jitter(.07);
        }
        for(const [x,z,dx,dz,n] of [[-.22,.2,.72,.05,8],[3.9,.3,.04,.78,7],[4.9,-3.1,.72,.12,4]]){
          for(let k=0;k<n;k++)if(k!==2&&k!==6){
            const wx=x+dx*k,wz=z+dz*k,h=.22+R()*.13;
            const wall=freshStone(wx,wz,-.18,h,.74,.70,tone(1+k%2));
            wall.name='Kekova low wall block';
            if(shelf)seat(wall,.055);
          }
        }
      }
      if(p==='yonaguni'){
        // Offset bedrock shelves with a few straight fractures, not masonry/stairs.
        const jointed=d.jointedShelves===true;
        const beds=[-.39,.31,.85,1.55,2.02,2.77,3.14];
        for(let j=0;j<7;j++){
          const y=jointed?beds[j]:-.39+j*.58,z=-4.4+j*.19;
          const h=jointed?(beds[j+1]??(beds[j]+.54))-y+.23:.73-j*.012;
          const b=freshStone(-1.55+j*.18,z,y,h,16.1-j*1.37,13.2-j*1.00,tone(jointed?1:1+j%2),.09,jointed?j:-1);
          b.rotation.y=.14+j*.039;
          if(j<5)freshStone(4.7-j*.53,(jointed?2.46:3.7)-j*.88,y-.1,jointed?h:.62,
            3.65,3.2,tone(jointed?1:1+j%2),.18,jointed?j+7:-1).rotation.y=-.31+j*.04;
        }
        for(let i=0;i<18;i++){
          const x=jitter(23),z=jitter(7)+5.3;
          freshStone(x,z,-.27,.10+R()*.32,.3+R()*1.50,.20+R()*1.24,tone(1+i%2),.29).rotation.y=jitter(1.7);
        }
      }
      if(p==='atlantis'){
        // Legend, not underwater archaeology. Leave channels between land rings.
        const eroded=d.erodedRings===true;
        const ring=(r,w,h,base,n,phase,color)=>{
          if(eroded){
            // Irregular land belts, not neat rows of identical masonry blocks.
            // Preserve RNG state of untouched central architecture.
            for(let i=0;i<n*16;i++)R();
            const sectors=r<5?9:r<8?12:13;
            const tau=Math.PI*2, span=tau/sectors;
            const tint=new T.Color(color),lo=new T.Color('#4d605d'),c=new T.Color();
            const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
            for(let j=0;j<sectors;j++){
              if(r>8&&[2,7].includes(j))continue;
              const lead=.025+.047*(.5+.5*Math.sin(j*2.7+r));
              const tail=.028+.10*(.5+.5*Math.cos(j*1.45-r));
              const start=(j+phase+lead)*span,end=(j+1+phase-tail)*span;
              const shape=new T.Shape(), steps=11;
              const edge=(a,side)=>r+side*w*(.47+.085*Math.sin(a*8+r)+.057*Math.cos(a*19-r))+ .09*Math.sin(a*4+r);
              const push=(a,side,first=false)=>{
                const rr=edge(a,side),x=rr*Math.cos(a),z=rr*Math.sin(a);
                if(first)shape.moveTo(x,-z);else shape.lineTo(x,-z);
              };
              for(let k=0;k<=steps;k++)push(T.MathUtils.lerp(start,end,k/steps),1,k===0);
              for(let k=steps;k>=0;k--)push(T.MathUtils.lerp(start,end,k/steps),-1);
              shape.closePath();
              const height=h*(.74+.24*Math.sin(j*2.9+r))+.075;
              const geo=new T.ExtrudeGeometry(shape,{depth:height,steps:2,bevelEnabled:true,bevelSegments:1,bevelSize:.047,bevelThickness:.062});
              geo.rotateX(-Math.PI/2);
              const a0=geo.attributes.position, cols=new Float32Array(a0.count*3);
              for(let i=0;i<a0.count;i++){
                const x=a0.getX(i),y=a0.getY(i),z=a0.getZ(i);
                const p=.5+.5*Math.sin(2.08*x+1.18*z+1.9*j)*Math.cos(1.45*z+2*x);
                a0.setY(i,y+(.095*Math.sin(2.9*x+1.51*z)+.055*Math.sin(5.3*z-x))*(.48+.52*Math.min(1,Math.max(0,y/height))));
                c.copy(tint).lerp(lo,.18+.28*p).multiplyScalar(.87+.13*p).toArray(cols,3*i);
              }
              geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.computeVertexNormals();
              const belt=mesh(geo,color,0,base,0);belt.material=material;belt.name='Atlantis fictional eroded belt '+r;
            }
            return;
          }
          for(let i=0;i<n;i++){
            const a=(i+phase)*2*Math.PI/n,ra=r+jitter(.21);
            const b=freshStone(Math.cos(a)*ra,Math.sin(a)*ra,base,h+.05*R(),w,.92*r*2*Math.PI/n,color,.075);
            b.rotation.y=-a;
          }
        };
        ring(3.55,1.13,.33,-.24,42,.25,tone(1));
        ring(6.18,1.25,.22,-.22,56,.12,tone(2));
        ring(9.2,1.45,.23,-.24,68,.52,tone(1));
        const par=group(0,-.07,0);
        cyl(tone(1),0,.20,0,.43,2.68,2.7,28,par);
        cyl(tone(2),0,.57,0,.34,2.29,2.52,28,par);
        for(let i=0;i<9;i++){
          if(i===3||i===8)continue;
          const a=i*6.283/9;
          const b=column(1.81*Math.cos(a),1.81*Math.sin(a),.24,1.7+R()*.65,tone(1),'fluted');
          if(i===6)b.rotation.z=.20;
        }
        arch(.08,-.6,.79,.34,.77,tone(2),.20);
        for(const z of [2.9,4.7,7.3])freshStone(0,z,-.07,.26,1.13,1.64,tone(2));
      }
    }
    if(p==='doggerland'){
      // A visibly incised palaeochannel, not a surveyed bathymetry or intact trees.
      const exposed=d.exposeChannel===true;
      const trace=x=>1.9*Math.sin(x*.14)-x*.14;
      const relief=(x,z)=>.55+.25*Math.sin(x*.12)+.13*Math.cos(z*.31)-2.10*Math.exp(-((z-trace(x))**2)/5.1)+.58*Math.exp(-((z-trace(x)-4.7)**2)/43)+.14*Math.sin(1.2*x+z)*Math.cos(.86*z);
      const terrain=plane(tone(0),-.24,root,relief,exposed?68:63,exposed?64:40);
      terrain.name='Doggerland palaeochannel surface';
      terrain.updateMatrixWorld(true);
      const bedRay=new T.Raycaster(undefined,new T.Vector3(0,-1,0),0,12);
      const yAt=(x,z)=>{
        bedRay.ray.origin.set(x,6,z);
        return bedRay.intersectObject(terrain,false)[0]?.point.y??(relief(x,z)-.24);
      };
      const a=terrain.geometry.attributes.position,c0=new T.Color('#645b49'),c1=new T.Color('#8d805d'),c2=new T.Color('#566355'),car=new Float32Array(a.count*3);
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),z=a.getZ(i),u=.5+.15*Math.sin(.53*x+.39*z)+.2*Math.cos(.74*x-.32*z);
        const channelTint=exposed?.23:.41;
        const incision=(z-trace(x))**2;
        c1.clone().lerp(c0,u+.055*Math.sin(2.2*x+z)).lerp(c2,channelTint*Math.exp(-incision/5.4)).toArray(car,3*i);
      }
      terrain.geometry.setAttribute('color',new T.BufferAttribute(car,3));
      terrain.material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
      for(let i=0;i<32;i++){
        const x=jitter(31),z=trace(x)+(R()>.5?-1:1)*(2.55+R()*4.5),y=exposed?yAt(x,z)-.035:relief(x,z)-.27,h=.18+R()*.52;
        const b=group(x,y,z);b.name='Doggerland schematic vegetation';b.rotation.y=R()*6.28;
        line('#514b38',[[0,0,0],[.05,h*.6,.04],[.05,h,.11]],.027,b);
        for(let j=0;j<3;j++)line('#555542',[[0,0,0],[jitter(.33),h*.4,jitter(.23)],[jitter(.78),h*.56,jitter(.56)]],.014,b);
      }
      for(let i=0;i<31;i++){
        const x=jitter(32),z=trace(x)+jitter(9);
        const pebble=rock(tone(i%3),x,relief(x,z)-.28,z,.22+R()*.77,.07+R()*.17,.19+R()*.62);
        pebble.name='Doggerland sediment clast';
        if(exposed)pebble.position.y=yAt(x,z)+.61*pebble.scale.y;
      }
    }
    dust(140,12,.34,.055);
  } else if(waveTags.has(p)) {
    const amp={ 'pack-ice':.47,'rogue-sea':2.58,'bermuda-storm':1.77,'biolum-surf':.62,'sailing-era':.90 }[p];
    const waveSurface=waves(amp,tone(0),tone(2),p==='rogue-sea');
    if(p==='pack-ice'){
      // BC019: layered polygonal floes rather than isolated sphere-like ice.
      const floes=[[-7,-5,4.7],[-6,1,3.5],[-10,4,2.7],[1,0,2.8],[4,-5,3.9],[5,2.8,3.3],[-1,-11,3.6],[6,-13,5],[-10,-12,4.8],[8,8,2.4],[-5,8,2.1],[-2,5.2,1.6]];
      for(let i=0;i<35;i++)floes.push([jitter(58),-12-R()*28,.35+R()*2.4]);
      const buildIce=(g,v)=>{
        const n=7+Math.floor(R()*7), pts=[];
        for(let j=0;j<n;j++){
          const a=j*6.283/n+.19*R(),r=.50+.43*R()+.09*Math.sin(j*2.79);
          pts.push([v*r*Math.cos(a),(.66+.07*Math.sin(2*a))*v*r*Math.sin(a)]);
        }
        const shape=new T.Shape();pts.forEach((q,j)=>j?shape.lineTo(...q):shape.moveTo(...q));shape.closePath();
        const slab=new T.ExtrudeGeometry(shape,{depth:.22+v*.076,steps:1,bevelEnabled:true,bevelThickness:.054,bevelSize:.076,bevelSegments:1,material:0,extrudeMaterial:1});
        slab.rotateX(-Math.PI/2);
        const ice=new T.Mesh(slab,[mat(tone(1)),mat(tone(2))]);ice.castShadow=ice.receiveShadow=true;g.add(ice);
        for(let j=0;j<Math.ceil(v*4);j++){
          const a=R()*6.283,r=R()*v*.44,x=Math.cos(a)*r,z=Math.sin(a)*r*.61;
          rock(j%3===0?tone(2):tone(1),x,.24+v*.073,z,.13+R()*.42,.06+R()*.10,.08+R()*.26,g);
        }
        if(v>1.9){
          const h=.24+v*.076;
          line('#9aadb3',[[v*.03,h,-v*.22],[-v*.13,h,-v*.10],[-v*.035,h,v*.055],[-v*.16,h,v*.16]],.017,g);
          line('#a1b2b7',[[-v*.033,h,v*.056],[v*.108,h,v*.061],[v*.173,h,v*.165]],.014,g);
          for(let j=0;j<5;j++)ell('#91adb6',jitter(v*.73),h-.023,jitter(v*.70),.097+R()*.20,.017,.044+R()*.14,g);
        }
      };
      const seated=d.iceMotion==='local-waterline';
      const up=new T.Vector3(0,1,0),normal=new T.Vector3(),tilt=new T.Quaternion();
      for(const [x,z,v] of floes){
        const g=group(x,0,z);g.rotation.y=R()*6.28;buildIce(g,v);
        g.name='BC019 floe';
        if(seated){
          const yaw=g.quaternion.clone(),span=Math.max(.38,.56*v),draft=.30*(.22+.076*v);
          updates.push(()=>{
            // Approximate rigid heave/roll over the rendered surface, not ice dynamics.
            const west=waveSurface(x-span,z),east=waveSurface(x+span,z);
            const north=waveSurface(x,z-span),south=waveSurface(x,z+span);
            g.position.y=.68*waveSurface(x,z)+.08*(west+east+north+south)-draft;
            const gain=.68/(2*span);
            normal.set((west-east)*gain,1,(north-south)*gain).normalize();
            g.quaternion.copy(tilt.setFromUnitVectors(up,normal)).multiply(yaw);
          });
        }else updates.push(t=>{g.position.y=.13*Math.sin(t*.63+z*.43);g.rotation.z=.037*Math.sin(t*.31+x);});
      }
      // The legacy floating tubes do not sit on the water and read as drawn strokes.
      if(!seated)for(let k=0;k<13;k++)foam(jitter(32),jitter(29),.14+R()*.16,.3+R()*2,tone(2),.43);
    }
    if(p==='rogue-sea'||p==='bermuda-storm'||p==='biolum-surf'||p==='sailing-era'){
      // BC020, 021, 026, 031: fine crest particles follow the same analytic height as the sea.
      // These are illustrative wave shapes, never an estimate of a historical wave or storm.
      const mode=p==='rogue-sea'?0:p==='bermuda-storm'?1:p==='biolum-surf'?2:3;
      const patchy=mode===2&&d.glowStyle==='surface-patches';
      const n=[2150,1700,3000,1250][mode], poss=new Float32Array(3*n), origins=[],rgb=new Float32Array(3*n);
      const dark=new T.Color(mode===2?'#167a9b':'#86969f'),light=new T.Color(mode===2?'#86e0ee':'#d8e7e9'),ink=new T.Color();
      for(let i=0;i<n;i++){
        origins.push(jitter(mode===2?41:58),jitter(45),R(),R()*.8+.2);
        ink.copy(dark).lerp(light,R()*R()*.97).toArray(rgb,i*3);
      }
      const baseGlow=patchy?rgb.slice():null;
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(poss,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));
      const cloud=new T.Points(g,new T.PointsMaterial({vertexColors:true,size:[.075,.11,.067,.10][mode],transparent:true,opacity:mode===2?.9:.66,depthWrite:false,blending:mode===2?T.AdditiveBlending:T.NormalBlending}));
      if(mode===0)cloud.name='BC020 crest foam';
      cloud.frustumCulled=false;root.add(cloud);
      const Y=(x,z,t)=>-.2+amp*(.48*Math.sin(z*.49+t*.68+x*.08)+.20*Math.cos(x*.48-z*.28-t*.43)+.11*Math.sin(x*.88+z*.92+t*.37))+
                            (mode===0?amp*1.65*Math.exp(-((z+4-t*.42)**2)*.26)*Math.exp(-x*x*.0036):0);
      updates.push(t=>{
        for(let i=0;i<n;i++){
          let x=origins[4*i],z=origins[4*i+1],r=origins[4*i+2],v=origins[4*i+3];
          if(mode===0&&i<n*.53)z=steepCrest
            ?crestZ(x,t)-.48+1.9*(r-.46)+.11*Math.sin(.79*x+t*.68)
            :-4+t*.42+(r-.5)*2.77+.28*Math.sin(.38*x);
          else{
            const band=Math.round((z*.49+x*.08-1.47)/6.283)*6.283+1.47;
            z=(band-t*.68-x*.08)/.49+(r-.5)*(mode===2?3.5:2.05)+.28*Math.sin(x*.39+t*.34);
            if(mode===2)z+=(.33*Math.sin(x*.62)+.51*Math.cos(x*.15))*v;
          }
          const px=x+.11*Math.sin(t*.26+i*.4);
          if(patchy){
            // Woven crest fragments and a shorter, softer trail: stylized agitation,
            // not a fluid simulation or a measured dinoflagellate flash.
            const bend=.78*Math.sin(x*.24+origins[4*i+1]*.13+t*.55)
                       +.34*Math.sin(x*.91+z*.31-t*.71);
            const trail=r<.72?(r-.34)*.88:(r-.72)*5.4+.3344;
            z+=(trail-(r-.5)*3.5)+bend;
            const patch=.52+.31*Math.sin(px*.71+z*.28-t*.81)
                            +.26*Math.cos(px*.34-z*.77+t*.72);
            const flare=T.MathUtils.smoothstep(patch,.31,.76);
            const pulse=.83+.17*Math.sin(t*4.1+(px+z)*1.8+v*6.28);
            const shimmer=(.056+1.26*flare*flare)*pulse*Math.exp(-.92*Math.max(0,trail));
            const off=3*i;
            rgb[off]=baseGlow[off]*shimmer;rgb[off+1]=baseGlow[off+1]*shimmer;rgb[off+2]=baseGlow[off+2]*shimmer;
          }
          poss[3*i]=px;
          poss[3*i+1]=steepCrest?waveSurface(px,z)+.019+.095*r*r:
            patchy?waveSurface(px,z)+.014+.022*r:Y(x,z,t)+.025+r*(mode===0?.24:.083);
          poss[3*i+2]=z;
        }
        g.attributes.position.needsUpdate=true;
        if(patchy)g.attributes.color.needsUpdate=true;
      });
      if(mode===1){
        for(let i=0;i<8;i++)ell(['#5c6671','#464f60','#515969'][i%3],-22+i*6.7,8.1+jitter(1.3),-25+jitter(9),5.2+R()*4, .64+R()*.48,3.1+R()*4.2);
        if(d.rainStyle==='descending-shafts'){
          // Three uneven precipitation cores. An illustrative downdraft, not a vortex
          // or a reconstruction of a real Bermuda storm.
          const count=2200,pa=new Float32Array(count*6),ca=new Float32Array(count*8),drops=[];
          const base=new T.Color('#a2b0bf');
          for(let i=0;i<count;i++){
            const band=i%3,dx=(R()+R()+R()-1.5)*[7.8,5.8,9.0][band];
            drops.push([[-12,-1,9][band]+dx,[-23,-19,-26][band]+jitter(5.4),
              7.2+R()*.8,R(),.41+R()*.36,.48+R()*.49,.16+.22*R(),dx]);
            for(let end=0;end<2;end++)base.toArray(ca,8*i+4*end);
          }
          const geo=new T.BufferGeometry();
          geo.setAttribute('position',new T.BufferAttribute(pa,3).setUsage(T.DynamicDrawUsage));
          geo.setAttribute('color',new T.BufferAttribute(ca,4).setUsage(T.DynamicDrawUsage));
          const rain=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
          rain.name='BC021 descending rain';rain.frustumCulled=false;root.add(rain);
          updates.push(t=>{
            for(let i=0;i<count;i++){
              const [x,z,top,phase,speed,len,opacity,dx]=drops[i];
              const f=T.MathUtils.euclideanModulo(phase+t*speed,1),fall=top*f;
              const px=x+.22*fall,pz=z+.07*fall,y=top-fall;
              const ex=px+.22*len,ez=pz+.07*len,sy=y-len;
              const floor=waveSurface(ex,ez);
              const gain=T.MathUtils.smoothstep(f,.066,.20)*(1-T.MathUtils.smoothstep(f,.76,.934))*
                         T.MathUtils.smoothstep(sy-floor,.05,.80);
              const clip=Math.min(len,Math.max(0,y-floor-.025));
              const j=i*6,k=i*8;
              pa[j]=px;pa[j+1]=y;pa[j+2]=pz;
              pa[j+3]=px+.22*clip;pa[j+4]=y-clip;pa[j+5]=pz+.07*clip;
              const alpha=gain*opacity*Math.exp(-.022*dx*dx);
              ca[k+3]=alpha*.42;ca[k+7]=alpha;
            }
            geo.attributes.position.needsUpdate=true;
            geo.attributes.color.needsUpdate=true;
          });
        }else{
          const shaft=group();
          for(let i=0;i<125;i++){
            const x=jitter(40),z=-20+jitter(13),y=2.5+R()*5;
            line('#7893aa',[[x,y,z],[x-.25,y-.63,z+.08]],.012,shaft,true,.20);
          }
          updates.push(t=>{shaft.position.x=.41*Math.sin(t*.45);shaft.position.y=.65*Math.sin(t*.67);});
        }
      }
      if(mode===3){
        // A low, distant coast silhouette; no modern structure or stand-in historic vessel.
        const q=group(0,0,-22.5);
        plane(tone(3),0,q,(x,z)=>{
          const width=Math.max(0,1-Math.abs(x+7)/24);
          return -1.2+width*(3.25+.35*Math.sin(x*.85)+.91*Math.cos(x*.23))*Math.exp(-((z+.035*x*x)**2)/17);
        },61);
        for(let i=0;i<6;i++){
          const x=-20+i*4.8,h=.62+1.09*Math.exp(-((x+10)**2)/72)+R()*.47;
          rock(tone(3),x,.07,-23-R()*4.4,2.3,h,3.9);
        }
      }
    }
  } else {
    if(p==='reef'){
      // BC001: a clustered shallow reef shelf and a narrow open sand lane.
      const lift=(x,z)=>-.31+.055*Math.sin(x*.65+z*.4)+.48*Math.exp(-((x+5)**2/37+(z+4)**2/56));
      const reefSand=plane(tone(0),0,root,lift);
      const sandV=reefSand.geometry.attributes.position;
      const sandRgb=new Float32Array(3*sandV.count), c0=new T.Color('#7c917c'), c1=new T.Color('#e2cda9'), sc=new T.Color();
      for(let i=0;i<sandV.count;i++){
        const x=sandV.getX(i),z=sandV.getZ(i), reefShelf=.15*Math.sin(x*.17)*Math.cos(z*.35), rip=.075*Math.sin(z*.44+x*.12), mottling=.11*Math.sin(x*1.81+z*.75)*Math.cos(z*.88-x*.41);
        sc.copy(c0).lerp(c1,Math.max(.1,Math.min(.83,.51+reefShelf+rip+mottling))).toArray(sandRgb,i*3);
      }
      reefSand.geometry.setAttribute('color',new T.BufferAttribute(sandRgb,3));
      reefSand.material=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.96});
      const tapered=d.coralStyle==='tapered-growth';
      const growthTip=new T.Color('#e8cda2');
      function branch(col,points,r,parent,taper){
        const m=line(col,points,r,parent);
        if(!tapered)return m;
        const g=m.geometry,{path,tubularSegments,radialSegments}=g.parameters;
        const attr=g.attributes.position, rgb=new Float32Array(attr.count*3);
        const base=new T.Color(col),mixCol=new T.Color(),axis=new T.Vector3(),v=new T.Vector3();
        for(let i=0;i<=tubularSegments;i++){
          const f=i/tubularSegments, shrink=1-(1-taper)*f*f;
          path.getPointAt(f,axis);
          mixCol.copy(base).lerp(growthTip,.41*Math.max(0,(f-.55)/.45)**2);
          for(let j=0;j<=radialSegments;j++){
            const k=i*(radialSegments+1)+j;
            v.fromBufferAttribute(attr,k).sub(axis).multiplyScalar(shrink).add(axis);
            attr.setXYZ(k,v.x,v.y,v.z);mixCol.toArray(rgb,3*k);
          }
        }
        g.setAttribute('color',new T.BufferAttribute(rgb,3));g.computeVertexNormals();
        m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide});
        return m;
      }
      const st=['#5e7174','#7a7a62','#7e9090','#81927e'];
      const co=['#d87968','#b97d62','#b29868','#a7889b','#bdad83','#aead85'];
      for(let i=0;i<43;i++){
        const x=jitter(28),z=jitter(23)-2.8;if((x>1.6&&x<4.5&&z>-5)||Math.hypot(x-2,z-5)<2.0)continue;
        const r=.55+R()*.82,y=lift(x,z),gx=group(x,y,z);gx.rotation.y=R()*6.3;
        rock(st[i%4],0,.01,0,r*1.24,r*.43,r,gx);
        if(i%3===0){
          const c=co[i%6],count=8;for(let j=0;j<count;j++){
            const a=j*6.28/count,h0=.48+R()*r,w0=.30+R()*.50;
            const base=[Math.cos(a)*w0,.20+R()*.2,Math.sin(a)*w0], tip=[Math.cos(a)*w0*.76,h0+.23,Math.sin(a)*w0*.74];
            branch(c,[base,[base[0]*.81,(base[1]+tip[1])*.54,base[2]*.82],tip],r*.059,gx,.56);
            for(let k=0;k<3;k++){
              const off=tapered?.18+.057*k+.047*Math.sin(j*2+i):.20+k*.05;
              const phi=tapered?a+(k-1)*.69+.17*Math.cos(i+j):a+.55*k;
              branch(c,[[tip[0],tip[1]-.20-k*.095,tip[2]],[tip[0]+Math.cos(phi)*off,tip[1]+k*.032,tip[2]+Math.sin(phi)*off]],r*.032,gx,.32);
            }
            const cap=tapered?new T.Color(c).lerp(growthTip,.33).getHexString():null;
            ell(tapered?'#'+cap:c,tip[0],tip[1]-.018,tip[2],r*(tapered?.033:.068),r*(tapered?.043:.081),r*(tapered?.033:.061),gx);
          }
        }else if(i%3===1){
          for(let j=0;j<11;j++){
            const a=j*2.40,q=.18+.56*(j/11), rr=r*(.22+.11*R());
            const e=rock(co[i%6],Math.cos(a)*q*r,y*.06+r*.22+(1-q)*r*.64,Math.sin(a)*q*r,rr*1.1,rr*.75,rr,gx);e.rotation.z=jitter(.3);
          }
        }else{
          for(let j=0;j<5;j++){
            const a=j*2.4,q=.24+j*.083;
            const rr=.31+r*.37;const r0=ell(co[i%6],Math.cos(a)*q*r,.35+j*.12*r,Math.sin(a)*q*r,rr,.062,rr*.78,gx);r0.rotation.z=jitter(.21);
          }
        }
      }
      for(let i=0;i<33;i++){
        const x=jitter(25),z=jitter(22), geo=new T.RingGeometry(.13+.08*R(),.24+.09*R(),17);
        geo.rotateX(-Math.PI/2);
        const q=mesh(geo,'#a9e6df',x,lift(x,z)+.026,z,.8+R(),1,.45+R(),root,true,.15);
        const phase=R()*6.28;updates.push(t=>{q.scale.x=1+.22*Math.sin(t*.63+phase);q.rotation.y=.11*Math.sin(t*.49+phase);});
      }
      dust(92,10,.36,.055);
    }
    if(p==='kelp'){
      // BC002: holdfast to fronds, tapered wavy blades, repeated in broken clusters.
      const anchored=d.kelpStyle==='anchored-fronds';
      const ground=(x,z)=>-.43+.11*Math.sin(.4*x+.19*z)+.08*Math.sin(.44*z);
      plane(tone(0),0,root,ground);
      for(let j=0;j<35;j++){
        const x=jitter(32),z=jitter(34),s=.21+R()*.8;
        rock(j%2?'#60645a':'#727469',x,ground(x,z)+s*.10,z,s*1.2,s*.49,s*.66);
      }
      const blade=(L,W,color,x,y,sgn,g,phase)=>{
        const v=[], idx=[],N=17;
        for(let j=0;j<=N;j++){
          const u=j/N, ww=W*Math.max(.012,Math.sin(u*Math.PI)**.81);
          for(let k=-1;k<=1;k++){
            v.push(x+sgn*u*L,
              y+u*(.24+L*.16)+Math.sin(u*5+phase)*u*.15+k*ww*Math.sin(u*5)*.11,
              k*ww+.19*Math.sin(u*5+phase)*u);
          }
        }
        for(let j=0;j<N;j++)for(let k=0;k<2;k++){
          const i=j*3+k;idx.push(i,i+1,i+3,i+1,i+4,i+3);
        }
        const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.setIndex(idx);b.computeVertexNormals();
        const bladeMesh=mesh(b,color,0,0,0,1,1,1,g);
        bladeMesh.material=new T.MeshStandardMaterial({color,roughness:.83,emissive:color,emissiveIntensity:.26,side:T.DoubleSide});
      };
      const clusters=[[-7,-3],[4,-7],[-5,5],[6,3],[-.3,-12]];
      for(let j=0;j<39;j++){
        const [a,b]=clusters[j%clusters.length],x=a+jitter(6),z=b+jitter(7),h=2.05+R()*6.8;
        const g=group(x,ground(x,z),z),phase=R()*6.3;
        g.rotation.y=R()*6.3;
        const f=.34+R()*.52;
        const stem=line(tone(1),[[0,0,0],[-f*.5,h*.31,0],[f*.37,h*.66,0],[f,h,.11]],.034+R()*.018,g);
        const attachments=[];
        const geom=stem.geometry;
        // TubeGeometry uses equidistant rings; interpolate those rendered centers, not the unsampled spline.
        const rings=anchored?Array.from({length:geom.parameters.tubularSegments+1},(_,i)=>
          geom.parameters.path.getPointAt(i/geom.parameters.tubularSegments)):[];
        function atHeight(y){
          const i=rings.findIndex(v=>v.y>=y);
          if(i<1)return rings[i<0?rings.length-1:0].clone();
          const a=rings[i-1],b=rings[i];
          return a.clone().lerp(b,(y-a.y)/(b.y-a.y));
        }
        for(let k=0;k<7;k++){
          const a=k*6.28/7;line('#7a7247',[[0,.20,0],[Math.cos(a)*.22,.093,Math.sin(a)*.22],[Math.cos(a)*.44,0,Math.sin(a)*.41]],.027,g);
        }
        for(let k=1;k<12;k++){
          const u=k/12,y=u*h,sgn=k%2===0?1:-1,x0=f*(u*.85-.31*Math.sin(u*5)),col=['#788645','#9d884f','#626c3e','#555c38'][k%4];
          const len=.43+(.48+R()*.67)*Math.sin(u*Math.PI*.74);
          if(anchored){
            const p0=atHeight(y), branch=group(p0.x,p0.y,p0.z,g);
            attachments.push([branch,p0]);
            blade(len,.16+R()*.105,col,0,0,sgn,branch,phase);
            if(k%2===0)ell('#a49255',sgn*.07,0,0,.079,.067,.063,branch);
          }else{
            blade(len,.16+R()*.105,col,x0,y,sgn,g,phase);
            if(k%2===0)ell('#a49255',x0+sgn*.08,y,0,.079,.067,.063,g);
          }
        }
        if(anchored){
          const attr=geom.attributes.position,orig=attr.array.slice();
          const bow=y=>Math.max(0,Math.min(1,y/h))**2;
          updates.push(t=>{
            // Weight the flex above the holdfast. Blades and stipe use the same offset.
            const gust=.52*Math.sin(t*.77+phase*.35)+.11*Math.sin(t*1.13+j*.29);
            const dx=h*.092*gust,dz=h*.047*Math.cos(t*.51+phase*.42);
            for(let i=0;i<orig.length;i+=3){
              const w=bow(orig[i+1]);attr.array[i]=orig[i]+dx*w;attr.array[i+2]=orig[i+2]+dz*w;
            }
            attr.needsUpdate=true;geom.computeVertexNormals();stem.frustumCulled=false;
            for(const [branch,p0] of attachments){
              const w=bow(p0.y);
              branch.position.set(p0.x+dx*w,p0.y,p0.z+dz*w);
              branch.rotation.z=.11*w*Math.cos(t*.83+phase);
            }
          });
        }else updates.push(t=>{g.rotation.z=.081*Math.sin(t*.75+phase);g.rotation.x=.044*Math.cos(t*.54+phase);});
      }
      dust(133,13,.36,.052);
    }
    if(p==='open'){
      if(d.lightField==='soft-surface'){
        // Illustrative radiance field for this preview, not a calibrated optics model.
        const field=new T.Mesh(new T.SphereGeometry(175,32,16),new T.ShaderMaterial({
          side:T.BackSide, depthWrite:false,
          uniforms:{
            elapsed:{value:0}, deepWater:{value:new T.Color('#09273e')},
            sideWater:{value:new T.Color('#206186')}, surfaceTint:{value:new T.Color('#6bc9cb')}
          },
          vertexShader:`
            varying vec3 worldPoint;
            void main(){
              worldPoint=(modelMatrix*vec4(position,1.)).xyz;
              gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
          fragmentShader:`
            uniform float elapsed;
            uniform vec3 deepWater, sideWater, surfaceTint;
            varying vec3 worldPoint;
            void main(){
              vec3 ray=normalize(worldPoint-cameraPosition);
              float depth=max(1.,23.-cameraPosition.y);
              float top=smoothstep(.02,.74,ray.y);
              float transit=depth/max(.12,ray.y);
              vec2 surface=cameraPosition.xz+ray.xz*transit;
              float r=sin(.71*surface.x+.90*surface.y+elapsed*.42);
              float s=sin(.51*surface.x-.79*surface.y-elapsed*.31+.37*r);
              float ripples=pow(max(0.,.5+.26*r+.24*s),3.);
              float veiling=exp(-transit*.026);
              vec3 water=mix(deepWater,sideWater,smoothstep(-.85,.25,ray.y));
              float upper=top*veiling;
              vec3 rgb=mix(water,surfaceTint,clamp(upper*(.61+.31*ripples),0.,.75));
              gl_FragColor=vec4(rgb,1.);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`
        }));
        field.name='open-ocean-radiance-field';
        field.renderOrder=-10;
        root.add(field);
        updates.push(t=>{field.material.uniforms.elapsed.value=t;});
        dust(230,19,.24,.066,'#83aec4');
      }else{
        plane(tone(0),-12,root,()=>.0);
        for(let i=0;i<5;i++)mesh(new T.ConeGeometry(1.62,21,12,1,true),tone(1),i*5-10,8,-8-i*.3,1,1,1,root,true,.051).rotation.z=.19;
        dust(230,19,.42,.09);
      }
    }
    if(p==='vent'){
      // BC006: irregular mineral chimneys, open apertures and a seeded effluent point field.
      const floor=(x,z)=>-.37+.10*Math.sin(x*.58)*Math.cos(z*.39)+.17*Math.sin(x*.29+z*.2);
      plane(tone(0),0,root,floor);
      for(let j=0;j<49;j++){
        const x=jitter(29),z=jitter(30),s=.12+R()*1.2;
        rock(j%4?'#404746':'#697274',x,floor(x,z),z,s*1.2,s*.43,s);
      }
      const spots=[[-4,-3,3.4],[.7,-3.7,4.5],[2.8,-3.3,2.9],[-2.2,.6,2.0],[4,-.7,2.2],[-5,3,1.45],[.5,2.3,2.35]];
      const sulf=['#53524a','#756c58','#454440','#806f5b','#6b6255'];
      const collar=d.ventMouth==='continuous-collar';
      const softPlume=d.plumeStyle==='soft-grains';
      let plumeSprite=null;
      if(softPlume){
        // A diffuse CGI diagnostic, not a model of chemistry or fluid speed.
        const size=32, pixels=new Uint8Array(size*size*4);
        for(let y=0;y<size;y++)for(let x=0;x<size;x++){
          const dx=(x+.5-size/2)/(size/2),dy=(y+.5-size/2)/(size/2);
          const alpha=Math.max(0,1-dx*dx-dy*dy)**2;
          const i=4*(y*size+x);pixels[i]=pixels[i+1]=pixels[i+2]=255;
          pixels[i+3]=Math.round(alpha*255);
        }
        plumeSprite=new T.DataTexture(pixels,size,size,T.RGBAFormat);
        plumeSprite.magFilter=T.LinearFilter;plumeSprite.minFilter=T.LinearFilter;
        plumeSprite.needsUpdate=true;
      }
      for(let j=0;j<spots.length;j++){
        const [x,z,h]=spots[j],g=group(x,floor(x,z),z),rad=.28+R()*.22, bend=jitter(.58);
        const wall=new T.BufferGeometry(),v=[],tri=[],hue=[],ns=16,ny=17;
        const c=new T.Color(), warm=new T.Color('#827361'), coal=new T.Color('#3f4140');
        for(let n=0;n<=ny;n++){
          const u=n/ny,r0=rad*(1.22-.45*u)+.052*Math.sin(u*16+j);
          for(let k=0;k<ns;k++){
            const a=k*2*Math.PI/ns,r=r0*(.84+.31*R()+.17*Math.sin(3*a+j));
            v.push(bend*u+Math.cos(a)*r,h*u+.054*Math.sin(k*2.2+n*.8),Math.sin(a)*r*1.1+.043*Math.sin(u*12));
            c.copy(coal).lerp(warm,.19+.40*R()+.05*Math.sin(n*.8)).toArray(hue,hue.length);
            if(n<ny){const i=n*ns+k,b=n*ns+(k+1)%ns;tri.push(i,i+ns,b,b,i+ns,b+ns);}
          }
        }
        if(collar){
          // The mineral lip shares the outer wall's last vertices. The inner throat is recessed and uncapped.
          const outer=ny*ns, inner=new T.Color('#23292a'), edge=new T.Color(sulf[(j+1)%5]);
          for(let stage=0;stage<3;stage++){
            const scale=[.88,.61,.58][stage], toneMix=[.13,.48,.94][stage];
            for(let k=0;k<ns;k++){
              const s=3*(outer+k), lip=Math.sin(k*2.39996+j);
              const taper=scale+(stage===0?.045:.033)*lip;
              v.push(bend+(v[s]-bend)*taper,
                v[s+1]+[.056+.033*lip,.022+.019*lip,-(.34+rad*.72)][stage],
                v[s+2]*taper);
              c.copy(edge).lerp(inner,toneMix).multiplyScalar(.87+.13*lip).toArray(hue,hue.length);
              const r=outer+stage*ns,i=r+k,b=r+(k+1)%ns;
              tri.push(i,i+ns,b,b,i+ns,b+ns);
            }
          }
        }
        wall.setAttribute('position',new T.Float32BufferAttribute(v,3));wall.setAttribute('color',new T.Float32BufferAttribute(hue,3));
        wall.setIndex(tri);wall.computeVertexNormals();
        const column=new T.Mesh(wall,new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.94,side:T.DoubleSide}));
        column.castShadow=column.receiveShadow=true;g.add(column);
        for(let k=0;k<9;k++){
          const a=R()*6.28,u=.07+R()*.84,r0=rad*(1.22-.45*u);
          rock(sulf[k%sulf.length],bend*u+Math.cos(a)*r0*.79,u*h,Math.sin(a)*r0*.82,.10+R()*.14,.07+R()*.27,.12+R()*.07,g);
        }
        // An earthen aperture and mineral rim, not a yellow painted cap.
        const rimTilt=jitter(.12);
        if(!collar){
          const rim=mesh(new T.TorusGeometry(rad*.65,.042+rad*.065,6,10),sulf[(j+1)%5],bend,h+.11,0,1,1,1,g);
          rim.rotation.x=-Math.PI/2;rim.rotation.z=rimTilt;
          cyl('#262f2e',bend,h+.09,0,.054,rad*.52,rad*.54,10,g);
        }
        const pn=j<4?480:210, rgb=[], bases=[], po=new Float32Array(pn*3);
        for(let k=0;k<pn;k++){bases.push(R(),R()*6.28,R(),R()*.8+.2);const c=new T.Color(k%4===0?'#56605d':'#343c3c');rgb.push(c.r,c.g,c.b);}
        const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(po,3));bg.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
        const plume=new T.Points(bg,new T.PointsMaterial({
          vertexColors:true,size:softPlume ? .31+.035*(j%2) : .128+.026*(j%2),transparent:true,
          opacity:softPlume ? .53 : .67,depthWrite:false,map:plumeSprite
        }));
        plume.frustumCulled=false;g.add(plume);
        updates.push(t=>{
          for(let k=0;k<pn;k++){
            const [u,a,s,w]=bases.slice(4*k,4*k+4),y=((u+t*.10*w)%1+1)%1 * 4.65,r=(.045+y*.145)*s;
            const drift=.19*Math.sin(y*.93+t*.21)-(softPlume ? .19*Math.sin(t*.21) : 0);
            po[3*k]=bend+y*.16+drift+Math.cos(a+t*.12)*r;
            po[3*k+1]=h+.085+y;po[3*k+2]=.15*y-.19*Math.sin(y*.37)+Math.sin(a+t*.12)*r;
          }
          bg.attributes.position.needsUpdate=true;
        });
      }
      dust(137,13,.31,.068);
    }
    if(p==='wreck'){
      // BC007: cracked wooden wreck section: bilateral taper of the keel and irregular surviving ribs.
      const y0=(x,z)=>-.39+.095*Math.sin(.3*x+.32*z)+.17*Math.cos(z*.27);
      const drift=d.sedimentStyle==='asymmetric-burial';
      const g=group(0,-.27,-1.62);g.rotation.set(.011,-.36,-.13);
      g.name='BC007 hull';
      let ground=y0;
      if(drift){
        // Local deposit around one quarter of an anonymous timber wreck.
        // Geometry is visually illustrative, not a site model or scour prediction.
        const bed=new T.PlaneGeometry(68,68,72,72);bed.rotateX(-Math.PI/2);
        const attr=bed.attributes.position,rgb=new Float32Array(attr.count*3);
        const c=new T.Color(),base=new T.Color(tone(0)),bank=new T.Color('#958875');
        for(let i=0;i<attr.count;i++){
          const x=attr.getX(i),z=attr.getZ(i),dz=z-g.position.z;
          const u=.9359*x+.3523*dz,v=-.3523*x+.9359*dz;
          const seam=(u-.82+.39*Math.sin(.46*v));
          const burial=.59*Math.exp(-(seam*seam/3.8+(v+1.75)**2/17.5));
          const toe=.14*Math.exp(-((u-2.7)**2/6+(v-1.9)**2/24));
          const ripple=.042*Math.sin(4.1*u+.62*v)*Math.exp(-(u*u/50+v*v/120));
          const grain=Math.sin(1.66*x+.93*z)*Math.cos(2.28*z-.44*x);
          attr.setY(i,y0(x,z)+burial+toe+ripple);
          c.copy(base).lerp(bank,.12+.72*burial+.33*toe)
            .multiplyScalar(1+.079*grain+.039*Math.sin(.76*u-.24*v)).toArray(rgb,3*i);
        }
        bed.setAttribute('color',new T.BufferAttribute(rgb,3));bed.computeVertexNormals();
        const m=mesh(bed,tone(0),0,0,0);
        m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});
        m.name='BC007 depositional bed';m.updateMatrixWorld(true);
        const ray=new T.Raycaster(),from=new T.Vector3(),down=new T.Vector3(0,-1,0);
        ground=(x,z)=>{
          ray.set(from.set(x,3,z),down);
          return ray.intersectObject(m,false)[0]?.point.y??y0(x,z);
        };
      }else{
        // Keep placement and render order of the original scene.
        const bed=plane(tone(0),0,root,y0);bed.name='BC007 depositional bed';
      }
      root.remove(g);
      for(let i=0;i<26;i++){const x=jitter(29),z=jitter(29),r=.19+R()*.79;rock(i%3?'#52625c':'#67716a',x,ground(x,z),z,r,r*.47,r);}
      root.add(g);
      const timber=['#5f5446','#776554','#685546','#4e5147','#746252','#534b40'];
      const uWidth=z=>(.51+1.57*Math.pow(Math.max(0,1-(z/8.4)**2),.79));
      line('#5e5447',[[0,.08,-8],[0,.075,-3],[0,.08,3],[0,.38,7.9]],.21,g).name='BC007 keel';
      for(let j=0;j<20;j++){
        const z=-7.8+j*.78, w=uWidth(z);
        for(const sign of [-1,1]){
          if((z>-.2&&z<3.8&&sign===1&&j%3!==0)||(j%5===0&&R()<.70))continue;
          const max=.93+R()*.79, x0=sign*w, y=.84+R()*.25;
          line(timber[(j+1)%6],[[sign*.18,.16,z],[x0*.50,.39,z-.007],[x0*.83,y*.73,z-.10],[x0*.98,max,z-.20]],.062+R()*.052,g);
          if(j%3!==0)for(let k=0;k<3;k++){
            if(z>2&&sign===-1&&k===2)continue;
            const B=box(timber[(j+k)%6],x0*(.53+k*.195),.45+.32*k,z+.12,.11,.22,.64+.12*R(),g);
            B.rotation.x=jitter(.13);B.rotation.z=sign*(-.26+k*.075);
          }
        }
      }
      for(let j=0;j<7;j++){
        const x=j*.44-1.33;
        for(let n=0;n<16;n++){
          const z=-6.65+n*.81;
          if(Math.abs(x)>uWidth(z)*.75||z>-.6&&z<3.8&&(j+n)%3!==0||R()< .15)continue;
          const q=box(timber[(j+n)%6],x,.69+R()*.058,z,.36,.102,.73+R()*.045,g);q.rotation.y=jitter(.047);
          if((n+j)%5===0)q.rotation.x=jitter(.15);
          if((j+n)%3===0)line(timber[(j+n+3)%6],[[x-.043,q.position.y+.054,z-.267],[x-.063,q.position.y+.056,z+.025],[x-.031,q.position.y+.054,z+.264]],.011,g);
        }
      }
      const beam=box(timber[0],-.36,.99,-2.70,.16,.18,4.63,g);beam.rotation.set(.12,-.83,-.11);
      for(let j=0;j<23;j++){
        const s=.22+R()*.89,x=jitter(10.7),z=jitter(19);
        if(Math.abs(x)<uWidth(z)+.4&&Math.abs(z)<8)continue;
        const b=box(timber[j%6],x,ground(x,z)+(drift?.018:.1),z,.17+s*.09,.10,s*2.1);
        b.name='BC007 debris timber';b.rotation.y=R()*6.3;
      }
      dust(188,14,.40,.074);
    }
    if(p==='hadal'){
      // BC018: sediment-dominated hadal floor, with banks receding out of the lamp cone.
      // Heights and camera distances are exhibition units, explicitly not trench bathymetry.
      const g=new T.PlaneGeometry(68,68,86,86);g.rotateX(-Math.PI/2);
      const a=g.attributes.position, rgb=new Float32Array(a.count*3);
      const normalNoise=(x,z)=>.56*Math.sin(.58*x+.25*z)+.27*Math.sin(1.42*z-.42*x)+.17*Math.sin(2.16*x+1.55*z);
      const level=(x,z)=>{
        const shift=1.4*Math.sin(z*.082)+.044*z;
        const edge=Math.max(0,Math.abs(x-shift)-5.4-1.2*Math.sin(z*.12));
        return -.29+.028*z+.10*normalNoise(x,z)+.048*Math.sin(z*.91+x*.33)+(.160+.036*Math.cos(z*.28))*edge**1.27;
      };
      const dim=new T.Color(tone(0)), lit=new T.Color(tone(1)), gray=new T.Color(tone(2)), col=new T.Color();
      const mottled=d.sedimentFinish==='mottled';
      const rand=rng((d.seed^0x17D35)>>>0);
      const coarse=Float32Array.from({length:17*17},()=>rand());
      const fine=Float32Array.from({length:37*37},()=>rand());
      function sedimentPatch(n,grid,u,v){
        const x=u*(n-1),z=v*(n-1);
        const i=Math.min(n-2,Math.floor(x)),j=Math.min(n-2,Math.floor(z));
        const a=x-i,b=z-j, sx=a*a*(3-2*a),sz=b*b*(3-2*b);
        return T.MathUtils.lerp(T.MathUtils.lerp(grid[j*n+i],grid[j*n+i+1],sx),
          T.MathUtils.lerp(grid[(j+1)*n+i],grid[(j+1)*n+i+1],sx),sz);
      }
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),z=a.getZ(i),y=level(x,z);a.setY(i,y);
        const breakup=.14*(normalNoise(x+12,z-7)+1)+.06*Math.cos(3.0*z+Math.sin(x))+.04*Math.sin(5.1*x-.3*z);
        const beam=Math.exp(-((x-1.1)**2/39+(z-1.6)**2/160));
        const ridge=Math.min(.19,Math.max(0,y*.028));
        col.copy(dim).lerp(lit,Math.max(0,Math.min(.95,beam*.76+breakup*.42+ridge))).lerp(gray,.06+Math.max(0,breakup*.32));
        if(mottled){
          // Break up a uniformly lit bed without inventing rocks, changing grade or moving the lamp.
          const u=(x+34)/68,v=(z+34)/68;
          const shade=.47+.83*sedimentPatch(17,coarse,u,v)+.23*sedimentPatch(37,fine,u,v);
          col.multiplyScalar(shade);
        }
        col.toArray(rgb,i*3);
      }
      g.setAttribute('color',new T.BufferAttribute(rgb,3));g.computeVertexNormals();
      const texN=128,grayPixels=new Uint8Array(texN*texN*4),tau=Math.PI*2;
      let state=d.seed>>>0;
      for(let z=0;z<texN;z++)for(let x=0;x<texN;x++){
        state=(Math.imul(1664525,state)+1013904223)>>>0;
        const i=4*(z*texN+x), f=x/texN*tau, q=z/texN*tau;
        const v=Math.round(124+19*Math.sin(2*f+3*q)+17*Math.cos(f-5*q)+4*Math.sin(9*q+Math.sin(3*f))+((state>>>24)-128)*.31);
        grayPixels[i]=grayPixels[i+1]=grayPixels[i+2]=v;grayPixels[i+3]=255;
      }
      const micro=new T.DataTexture(grayPixels,texN,texN,T.RGBAFormat);micro.wrapS=micro.wrapT=T.RepeatWrapping;
      micro.repeat.set(12,12);micro.magFilter=T.LinearFilter;micro.minFilter=T.LinearMipmapLinearFilter;micro.generateMipmaps=true;micro.needsUpdate=true;
      const bed=new T.Mesh(g,new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.97,bumpMap:micro,bumpScale:.043}));bed.receiveShadow=true;root.add(bed);
      // Sediment protrusions only: a sparse, low-relief population softened by deposition.
      // Limit hard exposed rock to the margins instead of scattering boulders across the basin.
      const noduleCols=['#596262','#65706e','#686f6b','#77786d','#555f60'];
      for(let i=0;i<83;i++){
        const x=jitter(18),z=jitter(29),s=.018+.18*(R()**2.3),h=s*(.28+R()*.26);
        const v=rock(noduleCols[i%5],x,level(x,z)+h*.42+.012,z,s,h,s*(.44+R()*.67));
        v.rotation.z=jitter(.36);v.rotation.x=jitter(.16);
      }
      for(let i=0;i<23;i++){
        const x=(i%2?1:-1)*(9.4+R()*7.3),z=-6+jitter(33),s=.29+R()*1.22,h=s*(.16+R()*.32);
        const v=rock(tone(i%7===0?0:3),x,level(x,z)+h*.14,z,s*(.78+R()),h,s*(.49+R()));
        v.rotation.z=jitter(.31);
      }
      // A constrained lamp pool hints at documentary vehicle lighting, never sunlight.
      const lamp=new T.SpotLight('#d6e6fa',46,17,Math.PI*.228,.65,1.55);
      lamp.position.set(-2.1,2.8,6.2);lamp.target.position.set(1.4,-.4,-3.3);
      root.add(lamp,lamp.target);
      dust(84,8,.26,.052,'#a9bbc2',38);
    }
    if(p==='sargasso'){
      const surfaceFronds=d.raftStyle==='surface-fronds';
      const waveY=waves(.38,tone(0),tone(2));
      const fields=[[-9,3],[-4,2],[-1,4],[2,1],[5,-1],[9,-3],[12,-5],[6,5]];
      const frondGeo=new T.SphereGeometry(1,7,4);
      for(let i=0;i<fields.length;i++){
        const [x,z]=fields[i],g=group(x,surfaceFronds?0:.13,z);
        const stems=[];
        const col=['#716644','#897445','#aa8e51','#8d8253'];
        for(let j=0;j<17;j++){
          const f=j*2.399,c=.25+.59*Math.sqrt(j),a=Math.sin(f)*c,b=Math.cos(f)*c*.54,v=.5+R()*.66;
          const plant=group(a,R()*.075,b,g);plant.rotation.y=f;
          if(surfaceFronds){
            const f0=.8+.24*R();
            plant.scale.set(f0,1,.69+.52*R());
            stems.push(plant);
          }
          line(col[(i+j)%4],[[0,0,-.32*v],[.12,.03,0],[-.14,.08,.40*v]],.022,plant);
          for(let k=0;k<5;k++){
            const side=k%2?-1:1,zz=-.23+k*.14;
            const w=surfaceFronds?.13+.10*R():.16,L=surfaceFronds?.05+.057*R():.079;
            const leaf=mesh(frondGeo,col[surfaceFronds?(i+j+k)%4:k%4],side*.11,.064,zz,w*v,.024,L*v,plant);
            leaf.rotation.y=side*(surfaceFronds?.25+.51*R():.43);
            if(k%2===0)mesh(frondGeo,col[2],side*.065,.064,zz+.06,.042,.042,.044,plant);
          }
        }
        if(surfaceFronds)updates.push(t=>{
          g.position.x=x+.08*Math.sin(t*.43+i);
          g.position.z=z+.11*Math.sin(t*.27+i*.8);
          for(const plant of stems){
            plant.position.y=waveY(g.position.x+plant.position.x,g.position.z+plant.position.z)-.025;
          }
        });
        else updates.push(t=>{g.position.y=-.13+.14*Math.sin(z*.49+t*.68+x*.08)+.066*Math.cos(x*.48-z*.28-t*.43);g.rotation.x=.082*Math.sin(t*.58+z);});
      }
    }
    if(p==='bluehole'){
      // A continuous karst wall/floor, not rings of submerged pebbles.
      const cut=d.holeStyle==='jointed-karst';
      const broken=cut||d.holeStyle==='broken-karst';
      const clamp01=v=>Math.max(0,Math.min(1,v));
      const radius=(a)=>7.5+.55*Math.sin(a*3+.2)+.40*Math.cos(a*7);
      const h=(x,z)=>{
        const a=Math.atan2(z,x),r=Math.hypot(x,z),R0=radius(a);
        const dist=r-R0,fade=Math.exp(-(dist*dist)/5.1);
        const scar=broken?fade*(.24*Math.sin(a*9+r*1.7)+.16*Math.cos(a*17-r*2.6)+.16*Math.sin(x*3.5+z*2.9)):0;
        const joints=cut?.17*Math.exp(-((dist+.42)**2)/1.8)*
          (.7*Math.cos(2.6*x+1.1*z+.35*Math.sin(1.3*z))+.3*Math.cos(1.5*x-3.2*z)):0;
        return -10.2+scar+joints+10.0/(1+Math.exp(-(r-R0)*2.21))+.48*Math.sin(x*.79+z*.31)*Math.sin(z*.91)+1.2*Math.cos(4*a+r*.42)*Math.exp(-((r-R0)**2)/8);
      };
      const g=new T.PlaneGeometry(43,43,broken?133:83,broken?133:83);g.rotateX(-Math.PI/2);const a=g.attributes.position,colors=new Float32Array(a.count*3), low=new T.Color(tone(3)),u=new T.Color(tone(1)),b=new T.Color(tone(2)),c=new T.Color();
      const limestone=new T.Color('#a3a38b');
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),z=a.getZ(i),y=h(x,z);
        a.setY(i,y);c.copy(low).lerp(u,clamp01((y+8.6)/8.7)).lerp(b,.10+.11*Math.sin(z*1.92-x*.31));
        if(broken){
          const r=Math.hypot(x,z),turn=Math.atan2(z,x),d0=r-radius(turn);
          const exposed=Math.exp(-(d0*d0)/2.3);
          const pattern=.5+.3*Math.sin(2.65*y+.24*x+.31*z)+.2*Math.cos(3.17*x-2.28*z);
          const upper=clamp01((y+5.5)/5.5);
          c.lerp(limestone,((.20+.53*pattern)*exposed*upper)+.06*upper)
           .multiplyScalar(.70+.30*clamp01((y+9.5)/7.2));
          if(cut){
            const seam=Math.max(0,.6-Math.abs(Math.sin(1.3*x+.55*z+.175*Math.sin(1.3*z))))/.6;
            c.multiplyScalar(1-.23*seam*Math.exp(-((d0+.42)**2)/1.8));
          }
        }
        c.toArray(colors,3*i);
      }
      g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
      const m=mesh(g,tone(0),0,0,0);m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide});
      const ray=cut?new T.Raycaster():null,down=new T.Vector3(0,-1,0),start=new T.Vector3();
      m.updateWorldMatrix(true,false);
      for(let k=0;k<34;k++){
        const turn=R()*6.283,r=radius(turn)+1.1+R()*3.2,x=Math.cos(turn)*r,z=Math.sin(turn)*r,s=.19+R()*.82;
        if(cut){
          ray.set(start.set(x,5,z),down);
          const hit=ray.intersectObject(m,false)[0];
          if(!hit)throw new Error('BC023 fallen stone outside terrain');
          const stone=rock(tone(1+k%2),x,hit.point.y-s*.09,z,s,s*.23,s*.63);
          stone.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),hit.face.normal));
        }else rock(tone(1+k%2),x,h(x,z)+.06,z,s,s*.23,s*.63);
      }
      dust(145,12,.35,.066);
    }
    if(p==='brine'){
      // Mottled low beach around a highly local sharp halocline, no dry retaining wall.
      const soft=d.brineStyle==='soft-interface';
      const edge=a=>1+.034*Math.sin(a*4)+.076*Math.cos(a*3+.6)+.016*Math.sin(11*a);
      const rr=(x,z)=>Math.hypot(x*.87,z*1.27),a0=(x,z)=>Math.atan2(z*1.27,x*.87);
      const bed=plane(tone(0),0,root,(x,z)=>-.36+.13*Math.exp(-((rr(x,z)-6.1*edge(a0(x,z)))**2)/.68)+.09*Math.sin(.81*x)*Math.cos(.69*z));
      if(soft){
        // CGI tonal boundary, not physical refraction or a salinity measurement.
        const ns=96,nr=24,pos=[],rgb=[],tri=[],rim=new T.Color('#667a71'),deep=new T.Color('#344e55'),c=new T.Color();
        for(let j=0;j<=nr;j++)for(let k=0;k<ns;k++){
          const a=k*2*Math.PI/ns,f=Math.max(.0001,j/nr),r=edge(a)*6.12*f;
          const x=Math.cos(a)*r/.87,z=Math.sin(a)*r/1.27;
          pos.push(x,0,z);
          const cloud=.08*(1+Math.cos(.85*x+.42*z)*Math.sin(1.35*z-.21*x));
          const lip=Math.exp(-((f-.927)**2)/(.0011+.001*(.5+.5*Math.sin(3*a))));
          c.copy(deep).lerp(rim,.10+cloud+lip*(.24+.13*Math.cos(5*a-.9))).toArray(rgb,rgb.length);
          if(j<nr){
            const i=j*ns+k,h=j*ns+(k+1)%ns;
            tri.push(i,h,i+ns,h,h+ns,i+ns);
          }
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
        g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(tri);g.computeVertexNormals();
        const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:0}));
        m.position.y=-.152;m.receiveShadow=true;root.add(m);
        // Restrained micro-surface movement, tapering out at the shoreline.
        const attr=g.attributes.position;
        updates.push(t=>{
          for(let j=0;j<=nr;j++)for(let k=0;k<ns;k++){
            const i=j*ns+k,f=j/nr,x=pos[3*i],z=pos[3*i+2];
            attr.setY(i,(1-f*f)*(.007*Math.sin(x*2+z*1.35-t*.52)+.004*Math.sin(z*2.5-x*.63+t*.37)));
          }
          attr.needsUpdate=true;g.computeVertexNormals();
        });
      }else{
        const shape=new T.Shape();
        for(let k=0;k<84;k++){
          const a=k*6.283/84,r=edge(a)*6.12,u=Math.cos(a)*r/ .87,v=Math.sin(a)*r/1.27;
          if(k)shape.lineTo(u,v);else shape.moveTo(u,v);
        }shape.closePath();
        const surface=new T.ShapeGeometry(shape);surface.rotateX(-Math.PI/2);
        const m=mesh(surface,tone(3),0,-.152,0);
        m.material=new T.MeshStandardMaterial({color:'#3b5055',roughness:.29,metalness:.13});
        const prof=[];
        for(let k=0;k<=126;k++){
          const a=k*6.283185307/126,r=6.12*edge(a);
          prof.push([Math.cos(a)*r/.87,-.136+.006*Math.sin(11*a),Math.sin(a)*r/1.27]);
        }
        line('#7b938b',prof,.020,root,true,.48);
      }
      // The visible, triangulated bed is authoritative for pebble contact.
      const bedRay=soft?new T.Raycaster():null, down=new T.Vector3(0,-1,0), start=new T.Vector3();
      bed.updateWorldMatrix(true,false);
      function bedContact(x,z,height){
        bedRay.set(start.set(x,3,z),down);
        const y=bedRay.intersectObject(bed,false)[0]?.point.y;
        if(!Number.isFinite(y))throw new Error('BC024 pebble outside seabed');
        return y+height*.28;
      }
      for(let i=0;i<69;i++){
        const a=R()*6.283,r=6.13*edge(a)+R()*.33,x=Math.cos(a)*r/.87,z=Math.sin(a)*r/1.27,s=.057+R()*.166;
        const originalY=-.145+R()*.05, height=.026+R()*.046;
        const v=ell(i%3===0?'#7f8b77':'#939288',x,soft?bedContact(x,z,height):originalY,z,s,height,s*.49);v.rotation.y=-a;
      }
      for(let i=0;i<24;i++){
        const x=jitter(27),z=jitter(24);
        if(rr(x,z)<7.2)continue;
        const s=.17+R()*.51,height=.07+R()*.12;
        rock(tone(i%3),x,soft?bedContact(x,z,height):-.28,z,s,height,s*.72);
      }
      dust(155,13,.35,.063);
    }
    if(p==='seamount'){
      const grounded=d.seamountStyle==='grounded-scree';
      const exposed=grounded||d.seamountStyle==='exposed-spurs';
      const clamp01=v=>Math.max(0,Math.min(1,v));
      const H=(x,z)=>{
        const a=Math.atan2(z+6,x),r=Math.hypot(x*.91,(z+6)*1.1);
        const base=8.3*Math.exp(-(((r+.64*Math.sin(5*a)+.38*Math.cos(9*a))/9)**2));
        const spur=exposed?clamp01(r/2.6)*Math.exp(-(((r-6.6)/4.9)**2))*(.53*Math.sin(a*7+r*.29)+.31*Math.cos(a*11-r*.47)):0;
        return -.56+base+spur+.54*Math.sin(.57*x+z*.3)*Math.sin(z*.73)+.47*Math.sin(7*a)*Math.min(.7,base*.19)+.18*Math.sin(1.7*x+.3*z)*Math.cos(1.5*z);
      };
      const rockLight=new T.Color('#889788'),sand=new T.Color('#a6a18a');
      const sediment=(x,z,y)=>{
        const steep=Math.hypot(H(x+.24,z)-H(x-.24,z),H(x,z+.24)-H(x,z-.24))/.48;
        return clamp01((3.65-y)*.24+(1-steep)*.39+.2*Math.sin(x*.63-z*.45));
      };
      const g=new T.PlaneGeometry(57,57,exposed?109:69,exposed?109:69);g.rotateX(-Math.PI/2);const a=g.attributes.position, colors=new Float32Array(a.count*3), c=new T.Color(),c0=new T.Color(tone(0)),c1=new T.Color(tone(2));
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),z=a.getZ(i),y=H(x,z);a.setY(i,y);
        const band=.29+.25*Math.sin(y*1.35+.21*x+z*.18)+.11*Math.sin(x+z*1.6);
        c.copy(c0).lerp(c1,band);
        if(exposed){
          const grain=.5+.28*Math.sin(2.07*x+1.73*z)*Math.cos(2.37*z-.78*x)+.22*Math.sin(2.93*x-.43*z);
          c.lerp(rockLight,.13+.33*grain).lerp(sand,.58*sediment(x,z,y));
        }
        c.toArray(colors,3*i);
      }g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
      const m=mesh(g,tone(0),0,0,0);m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});
      const down=new T.Vector3(0,-1,0), start=new T.Vector3(), ray=grounded?new T.Raycaster():null;
      m.updateWorldMatrix(true,false);
      function slopeBed(x,z){
        ray.set(start.set(x,16,z),down);
        const hit=ray.intersectObject(m,false)[0];
        if(!hit)throw new Error('BC025 scree placement outside terrain');
        return hit;
      }
      for(let i=0;i<52;i++){
        const x=jitter(23),z=jitter(22)-5,sz=.18+R()*.69;
        const y=H(x,z);
        if(grounded){
          const s=sediment(x,z,y),h=sz*(.22+.22*(1-s)+.08*Math.sin(i*2.39996));
          const color=new T.Color(tone(i%3)).lerp(sand,.40*s).lerp(rockLight,.09*(1-s));
          // Place within the visible mesh, leaving a low cap instead of a floating boulder.
          const hit=slopeBed(x,z), normal=hit.face.normal;
          const q=rock('#'+color.getHexString(),x,hit.point.y-h*.42,z,sz,h,sz*(.49+.25*(1+Math.cos(i*2.39996))));
          const align=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal);
          q.quaternion.premultiply(align);
          q.material=q.material.clone();
          q.material.flatShading=true;
        }else rock(tone(i%3),x,y-.04,z,sz,sz*.38,sz*.77);
      }
      for(let k=0;k<8;k++){
        const x=jitter(18),z=jitter(18)-4;
        const y=H(x,z),h=.37+R()*.83;
        if(exposed&&sediment(x,z,y)>.58)continue;
        const q=group(x,grounded?slopeBed(x,z).point.y-.018:y,z);
        for(let j=0;j<5;j++)line(tone(2),[[0,0,0],[jitter(.32),h*.51,jitter(.27)],[jitter(.74),h*(.85+R()*.25),jitter(.59)]],.034,q);
      }dust(185,13,.36,.075);
    }
    if(p==='snow'){
      // Depth layers plus soft aggregate flecks, not flakes of actual ice.
      const movingLight=d.snowStyle==='drifting-through-light';
      const lit=movingLight||d.snowStyle==='lit-aggregates';
      let sprite=null;
      if(lit){
        const side=32,rgba=new Uint8Array(side*side*4);
        for(let row=0;row<side;row++)for(let col=0;col<side;col++){
          const x=(col+.5-side/2)/(side/2), y=(row+.5-side/2)/(side/2);
          const lobe=(cx,cy,sx,sy)=>Math.max(0,1-((x-cx)/sx)**2-((y-cy)/sy)**2)**1.4;
          const alpha=.78*lobe(-.18,.09,.68,.48)+.43*lobe(.35,-.13,.46,.31);
          const k=4*(row*side+col);
          rgba[k]=rgba[k+1]=rgba[k+2]=255;rgba[k+3]=Math.round(255*Math.min(1,alpha));
        }
        sprite=new T.DataTexture(rgba,side,side,T.RGBAFormat);
        sprite.minFilter=sprite.magFilter=T.LinearFilter;sprite.needsUpdate=true;
      }
      const n=1550,bases=[],pA=new Float32Array(3*n),cA=new Float32Array((movingLight?4:3)*n),color=new T.Color();
      const intrinsic=movingLight?new Float32Array(3*n):null, cold=new T.Color('#527f97');
      const smooth=v=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
      function beam(x,y,z){
        const radial=((x+.5+.12*z)/5)**2+((y-4.4)/3.1)**2+((z-.5)/10)**2;
        return .21+.79*Math.exp(-radial);
      }
      for(let i=0;i<n;i++){
        bases.push(jitter(36),R()*13,jitter(30),R()*.45+.08);
        color.set('#c5d4d6').lerp(cold,i%4*.22);
        if(movingLight)color.toArray(intrinsic,3*i);
        else{
          if(lit)color.multiplyScalar(beam(bases[4*i],bases[4*i+1],bases[4*i+2]));
          color.toArray(cA,3*i);
        }
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pA,3));geo.setAttribute('color',new T.BufferAttribute(cA,movingLight?4:3));
      const pts=new T.Points(geo,new T.PointsMaterial({vertexColors:true,map:sprite,size:lit?.22:.118,sizeAttenuation:true,transparent:true,opacity:lit?.70:.56,depthWrite:false}));
      pts.frustumCulled=false;root.add(pts);
      updates.push(t=>{for(let i=0;i<n;i++){
        const k=4*i,j=3*i;
        const x=bases[k]+.137*Math.sin(t*.33+i*.16), y=((bases[k+1]-t*bases[k+3])%13+13)%13, z=bases[k+2]+.25*Math.cos(t*.13+i);
        pA[j]=x;pA[j+1]=y;pA[j+2]=z;
        if(movingLight){
          // A staging light in world space, not a measured light field. Hide the domain seam.
          const gain=beam(x,y,z);
          cA[k]=intrinsic[j]*gain;cA[k+1]=intrinsic[j+1]*gain;cA[k+2]=intrinsic[j+2]*gain;
          cA[k+3]=smooth(y/.75)*smooth((13-y)/.75);
        }
      }geo.attributes.position.needsUpdate=true;if(movingLight)geo.attributes.color.needsUpdate=true;});
      for(const [x,y,z,s0] of [[-1.25,4,3.4,.19],[.6,4.9,1.5,.12],[1.6,3.4,-3.5,.15],[-.7,5.6,-4.1,.11]]){
        const g=group(x,y,z);
        for(let j=0;j<11;j++){
          const theta=j*2.399,rad=R()*s0*.49,r=.032+R()*.052;
          ell(j%3?'#a8bdbf':'#677f87',Math.cos(theta)*rad,jitter(s0*.9),Math.sin(theta)*rad,r,.45*r,r,g);
        }
        updates.push(t=>{g.rotation.y=t*.37+z;g.position.y=y-t*.11;});
      }
    }
    if(p==='overflow'){
      // Schematic density current along a slope, not a visible waterfall in real footage.
      const H=(x,z)=>4.25/(1+Math.exp((z+.5)*.51))+.27*Math.sin(x*.52)*Math.cos(z*.32)-.94*Math.exp(-x*x/23);
      const ground=plane(tone(0),-.28,root,H,49);
      const attr=ground.geometry.attributes.position,rgb=new Float32Array(3*attr.count),c0=new T.Color(tone(1)),c1=new T.Color(tone(3)),color=new T.Color();
      for(let i=0;i<attr.count;i++){
        const x=attr.getX(i),z=attr.getZ(i),shade=.62*Math.exp(-x*x/18)+.14*Math.sin(z*1.14+.5*x);
        color.copy(c0).lerp(c1,.21+shade).toArray(rgb,3*i);
      }
      ground.geometry.setAttribute('color',new T.BufferAttribute(rgb,3));
      ground.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});
      const layered=d.tracerStyle==='layered-overflow';
      const groundY=(x,z)=>{
        const n=ground.geometry.parameters.widthSegments, side=ground.geometry.parameters.width;
        const u0=(x/side+.5)*n,v0=(z/side+.5)*n;
        const ix=Math.floor(u0),iz=Math.floor(v0),u=u0-ix,v=v0-iz,i=ix+iz*(n+1);
        const a=attr.getY(i),b=attr.getY(i+1),c=attr.getY(i+n+1),e=attr.getY(i+n+2);
        return ground.position.y+(u+v<=1?a*(1-u-v)+b*u+c*v:e*(u+v-1)+b*(1-v)+c*(1-u));
      };
      const n=2100,bases=[],pA=new Float32Array(3*n),stride=layered?4:3,cA=new Float32Array(stride*n),c=new T.Color();
      const midInk=new T.Color(tone(2)),edgeInk=new T.Color('#7f9ca9');
      for(let i=0;i<n;i++){
        const v=R(),x=(R()+R()+R()-1.5)*5.3;
        bases.push(x,v,.14+R()*.72,R()*.32+.05);
        const colorSeed=R();
        const cross=Math.min(1,Math.abs(x)/3.45);
        if(layered)c.copy(edgeInk).lerp(midInk,(1-cross)*(.67+.33*colorSeed)).toArray(cA,i*stride);
        else c.set('#687f87').lerp(midInk,colorSeed*.66).toArray(cA,i*stride);
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pA,3));geo.setAttribute('color',new T.BufferAttribute(cA,stride));
      const pts=new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:layered?.112:.104,transparent:true,opacity:layered?.86:.68,depthWrite:false}));pts.frustumCulled=false;root.add(pts);
      updates.push(t=>{for(let i=0;i<n;i++){
        const at=i*4,x=bases[at],a=bases[at+1],y=bases[at+2],s0=bases[at+3];
        const motion=(a+t*s0*.19)%1;
        const phase=(motion+1)%1,z=-12+26*phase;
        if(layered){
          // Schematic tracer motion: a confined bottom core with a wider, fainter
          // margin downstream. No measured current speed or mixing coefficient.
          const lateral=Math.min(1,Math.abs(x)/3.45);
          const downstream=T.MathUtils.smoothstep(z,-1,9);
          const X=x*(.64+(.24+.45*lateral)*downstream)+(.14+.38*downstream*lateral)*Math.sin(z*.64+i*.22);
          pA[3*i]=X;
          pA[3*i+1]=groundY(X,z)+.057+(y-.14)*(.30+.51*lateral*downstream);
          pA[3*i+2]=z;
          const envelope=T.MathUtils.smoothstep(phase,0,.11)*(1-T.MathUtils.smoothstep(phase,.84,1));
          const packet=.81+.19*Math.sin(z*.64+i*.31-.42*t);
          cA[i*stride+3]=envelope*packet*(.35+.65*(1-lateral)**1.4);
        }else{
          const X=x*(1+.34*Math.tanh(z*.22))+.49*Math.sin(z*.43+i*.08);
          pA[3*i]=X;pA[3*i+1]=H(X,z)+y-.18;pA[3*i+2]=z;
        }
      }geo.attributes.position.needsUpdate=true;if(layered)geo.attributes.color.needsUpdate=true;});
      for(let i=0;i<36;i++){
        const x=(i%2?1:-1)*(4+R()*8),z=jitter(25),r=.32+R();
        rock(tone(i%3),x,H(x,z)-.27,z,r,r*.36,r*.89);
      }
    }
    if(p==='mesozoic'||p==='neogene'){
      plane(tone(0),-.40,root,(x,z)=>p==='neogene'?.72*Math.sin(x*.094)+.39*Math.cos(z*.31)+.08*Math.sin(1.9*z+.045*x*x):.22*Math.sin(x*.18)+.39*Math.cos(z*.24));
      scatter(34,42,.86);
      if(p==='neogene'){
        for(let i=0;i<15;i++)rock(tone(1+i%2),i*2.1-16,.48+R()*.42,-11+jitter(6),1.9+R(),.37+R()*.44,1.5+R());
        for(let i=0;i<9;i++){
          const x=jitter(28),z=jitter(27);
          for(let j=0;j<3;j++)rock(tone(1+j%2),x+.38*j,.16+j*.12,z+.26*j,.62+j*.13,.13+(j%2)*.17,.83+j*.14);
        }
        for(let i=0;i<7;i++){const x=jitter(28),z=jitter(24)-2.5;kelp(x,z,.70+R()*1.30,tone(2),.51);}
      }else{
        // BC029: generalized shelf, with extinct cephalopod silhouettes as corroborating context.
        // No index fossil/species attribution or conflation of two ages.
        const compact=d.shellStyle==='ribbed-whorls';
        function ribbedShell(K,index){
          // Closed paired flanks with a shared rounded rim. External spiral relief
          // and ribs are illustrative: no cutaway chambers or taxonomic claim.
          const angular=64,steps=12,pos=[],rgb=[],tri=[],top=[],bottom=[];
          const face=new T.Color(index%2?'#9a8263':'#826c53'), groove=new T.Color('#49392f'),
                lip=new T.Color(index%2?'#d2b388':'#b59468'), color=new T.Color(), spin=index*.71;
          function add(x,y,z,c){
            const i=pos.length/3;pos.push(x,y,z);c.toArray(rgb,i*3);return i;
          }
          function ring(k,sign){
            const u=k/steps,out=[];
            for(let j=0;j<angular;j++){
              const a=j/angular*Math.PI*2, outer=Math.cos(a+spin-.42);
              const shoulder=(.5+.5*outer)**16;
              const rounded=1+.043*Math.cos(2*a+spin)+u**5*(.100*outer-.13*shoulder);
              const rib=(.5+.5*Math.cos((18+index%3)*a-4.2*u+1.2*Math.sin(a+spin)))**4;
              const swirl=6.8*u+2.9*u*u-a+spin;
              const seam=(.5+.5*Math.cos(swirl))**6;
              const flank=Math.sqrt(Math.max(0,1-u*u));
              const envelope=T.MathUtils.smoothstep(u,.04,.23)*(1-T.MathUtils.smoothstep(u,.82,1));
              const height=K*flank*(.10+.153*Math.sin(u*Math.PI*.77)+envelope*(.025*rib-.138*seam));
              const r=K*.75*u*rounded*(1+.012*rib*u);
              color.copy(face).lerp(lip,.36+.35*rib*envelope+.17*u)
                   .lerp(groove,.92*seam*envelope);
              out.push(add(r*Math.cos(a),sign*height,r*Math.sin(a),color));
            }
            return out;
          }
          const apexTop=add(0,.10*K,0,face),apexBottom=add(0,-.10*K,0,face);
          for(let k=1;k<steps;k++){top.push(ring(k,1));bottom.push(ring(k,-1));}
          const rim=ring(steps,0);top.push(rim);bottom.push(rim);
          function faces(rings,apex,flip){
            const emit=(a,b,c)=>flip?tri.push(a,c,b):tri.push(a,b,c);
            for(let j=0;j<angular;j++){
              const j1=(j+1)%angular;
              emit(apex,rings[0][j1],rings[0][j]);
              for(let k=1;k<rings.length;k++){
                const inner=rings[k-1],outer=rings[k];
                emit(inner[j],outer[j1],outer[j]);emit(inner[j],inner[j1],outer[j1]);
              }
            }
          }
          faces(top,apexTop,false);faces(bottom,apexBottom,true);
          const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
          geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(tri);geo.computeVertexNormals();
          return geo;
        }
        for(let i=0;i<14;i++){
          const x=i<4?-2.7+i*1.6:jitter(19),z=i<4?3.9+(i%2)*1.2:jitter(18),ground=-.40+.22*Math.sin(x*.18)+.39*Math.cos(z*.24),g=group(x,ground+.081+R()*.066,z);
          g.rotation.set(1.49,jitter(.28),R()*6.28);
          const K=.60+R()*.66,n=39,pts=[];
          if(compact){
            const skew=g.rotation.y,spin=g.rotation.z;
            g.rotation.set(.08*Math.cos(z*.24),spin,skew*.23);
            // The compact shells are partly buried in soft sediment.
            g.position.y=ground+.11*K;
            const m=new T.Mesh(ribbedShell(K,i),new T.MeshStandardMaterial({vertexColors:true,roughness:.86}));
            m.name="BC029 shell";m.castShadow=m.receiveShadow=true;g.add(m);
            continue;
          }
          for(let j=0;j<n;j++){
            const u=j/(n-1),a=u*Math.PI*3.8,r=K*(.08+.61*u*u);
            pts.push([Math.sin(a)*r,Math.cos(a)*r,0]);
            if(j>16&&j%3===0)ell(tone(1),Math.sin(a)*r,Math.cos(a)*r,.02,.107*K,.1*K,.094*K,g);
          }
          line(i%2?tone(2):'#ae9874',pts,.095*K,g);
        }
        for(let i=0;i<20;i++){
          const x=jitter(24),z=-3-R()*9,s=.58+R()*.91;
          rock(tone(i%3),x,-.12+.08*R(),z,s,s*.27,s*.81);
        }
      }
      dust(190,18,.36,.076);
    }
  }
  if(!root.children.length)throw Error('Unhandled BC template: '+p);
  const bg=new T.Color(d.background), depth=Number(d.fogFar||46);
  const fog=new T.Fog(bg, d.fogNear??3, depth);
  const cameras=(d.cameras??[[[11,7,15],[0,.7,0]],[[-11,3.5,15],[0,1.1,-2]],[[.9,19,11],[0,0,0]]]).map(v=>({position:v[0],target:v[1]}));
  function update(t=0){for(const fn of updates)fn(Number.isFinite(t)?t:0);}
  update(0);
  return {group:root,update,background:bg,fog,cameras};
}
