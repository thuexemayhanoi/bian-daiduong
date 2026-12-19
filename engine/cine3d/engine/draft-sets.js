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
  function plane(c,base=-.3,g=root,fn=(x,z)=>.12*Math.sin(x*.3)*Math.sin(z*.39),size=68) {
    const geo=new T.PlaneGeometry(size,size,40,40);geo.rotateX(-Math.PI/2);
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
  function waves(waveAmp=1,col=tone(0),crest=tone(2),rogue=false) {
    const geo=new T.PlaneGeometry(88,88,55,55);geo.rotateX(-Math.PI/2);
    const a=geo.attributes.position;
    const c=new T.Color(),s=new T.Color(col),h=new T.Color(crest),vertices=new Float32Array(a.count*3);
    const ocean=mesh(geo,col,0,-.2,0);ocean.material=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.49,metalness:.08,side:T.DoubleSide});
    const paint=t=>{
      for(let i=0;i<a.count;i++){
        let x=a.getX(i),z=a.getZ(i),y=waveAmp*(.48*Math.sin(z*.49+t*.68+x*.08)+.20*Math.cos(x*.48-z*.28-t*.43)+.11*Math.sin(x*.88+z*.92+t*.37));
        if(rogue) y+=waveAmp*1.65*Math.exp(-((z+4-t*.42)**2)*.26)*Math.exp(-x*x*.0036);
        a.setY(i,y);
        c.copy(s).lerp(h,Math.min(.91,Math.max(0,(y/waveAmp-.21)*.67)));c.toArray(vertices,3*i);
      }
      a.needsUpdate=true;
      if(!geo.attributes.color)geo.setAttribute('color',new T.BufferAttribute(vertices,3));
      geo.attributes.color.needsUpdate=true;geo.computeVertexNormals();
    };
    paint(0);updates.push(paint);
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
    plane(tone(0),-.4);scatter(25,33,.53,-.14);
    if(p==='thonis'){
      box(tone(2),0,.09,0,12,.2,8);
      for(const x of [-4,-1.3,1.3,4])column(x,-3.2,.5,2.5+(Math.abs(x)%3)*.41,tone(1));
      for(const [x,z,a] of [[-5.2,0,.09],[5.2,-.6,-.17]]){
        const g=group(x,0,z);g.rotation.z=a;
        for(const s of [-1,1])box(tone(1),s*.24,.7,0,.43,1.45,.55,g);
        box(tone(1),0,1.91,0,1.08,1.02,.57,g);ell(tone(2),0,2.67,0,.34,.44,.30,g);
        box(tone(2),0,3.00,.05,.79,.21,.59,g);
      }
      for(let i=0;i<11;i++)pottery(jitter(11),jitter(7)+1,.27+R()*.21,jitter(1.2));
    }
    if(p==='pavlopetri'){
      for(const [x,z,w,l,ang] of [[-5,-4,6,4,.10],[3,-5,6,5,.06],[-6,3,4.4,5,.10],[4,3,6,4,.07],[0,8,3,3,.12]])foundation(x,z,w,l,ang,.29+R()*.27);
      for(let i=0;i<34;i++)box(tone(2),jitter(1.7),.012,-13+i*.73,.55,.045,.62).rotation.y=jitter(.59);
    }
    if(p==='baiae'){
      box(tone(1),0,.02,0,11,.12,11);
      for(let ix=-6;ix<7;ix++)for(let iz=-6;iz<7;iz++){
        const r=Math.max(Math.abs(ix),Math.abs(iz)),checker=(ix+iz)%2===0;
        box(r===6?tone(3):tone(checker?1:2),ix*.7,.10,iz*.7,.67,.046,.67);
      }
      for(const x of [-5,5])for(const z of [-5,1,6])column(x,z,.35,2.8+R()*.8,tone(1),'fluted');
      arch(0,-4,2.25,.68,1.5,tone(2));
    }
    if(p==='port-royal'){
      foundation(-3,-4,8,6,0,1.18);foundation(5,-6,4,5,0,.82);
      for(let j=0;j<6;j++)box(tone(2),j*.67-5,.19,4,.59,.21,7.4);
      for(let i=0;i<11;i++) {
        const x=jitter(13),z=jitter(11)+1;pottery(x,z,.46+R()*.28,jitter(.95));
        if(i%2===0)box(tone(3),x+.8,.22,z,.75,.55,.62).rotation.y=jitter(2);
      }
      for(let i=0;i<7;i++)box(tone(3),4.5+i*.72,.24,6.8,.33,.6,2.2).rotation.y=jitter(.25);
    }
    if(p==='dwarka'){
      for(const x of [-4,4]) {
        segment(x,-.06,-3,12,Math.PI/2,1.2,1.1,tone(1));
        for(let k=0;k<9;k++)box(tone(2),x,.62+jitter(.18),-7+k*1.45,1.05,.46,1.25).rotation.y=jitter(.16);
      }
      for(let i=0;i<5;i++){
        const g=group(-4+i*2,0,4+jitter(2));g.rotation.y=jitter(2);
        for(const x of [-.31,.31])rock(tone(1),x,.16,0,.38,.21,.72,g);
        rock(tone(1),0,.16,-.48,.5,.24,.42,g);
      }
    }
    if(p==='atlit'){
      for(let j=0;j<7;j++){const a=j*6.28/7;const g=rock(tone(1),Math.cos(a)*2.28,1.05,Math.sin(a)*2.28,.30,1.36,.55);g.rotation.z=jitter(.24);}
      foundation(-5.1,-3,3.5,5.4,.34,.40);foundation(5,-3,4.7,4.4,-.31,.41);
      seabedRing(1.08,.29,tone(2),0,.34,.21,18).position.set(5,0,4);
    }
    if(p==='kekova'){
      for(let i=0;i<12;i++){
        box(tone(1+i%2),-4+i*.44,.15+i*.24,-2,1.15,.36+i*.13,5.1);
        if(i>4)for(let j=0;j<4;j++)rock(tone(2),-.3+i*.61,.30+i*.34,-7+j*3.4,1.7,.48,1.48);
      }
      for(const z of [-4,1,6])foundation(6.5,z,3.3,3.8,-.11,.31);
    }
    if(p==='yonaguni'){
      for(let j=0;j<8;j++){
        const s=j*.56;box(tone(1+j%2),-.7+s*.48,.24+j*.42,-4.6+j*.13,18-j*1.34,.46,13-j*.89).rotation.y=.13;
      }
      for(let i=0;i<14;i++)rock(tone(2),jitter(22),-.07,jitter(14)+5,1.15,.47,1.7);
    }
    if(p==='doggerland'){
      plane(tone(0),-.19,root,(x,z)=>.36+.86*Math.sin(x*.06)+.46*Math.cos(z*.2)-1.0*Math.exp(-((z-x*.25)**2)/15));
      for(let i=0;i<25;i++){
        const x=jitter(35),z=jitter(25);
        for(let j=0;j<5;j++)line(tone(1),[[x,0,z],[x+jitter(.65),.35+R()*.52,z+jitter(.35)],[x+jitter(1),.5+R()*.66,z+jitter(.7)]],.031);
      }
      for(let i=0;i<13;i++)rock(tone(2),jitter(23),-.10,jitter(23),.73+R(),.2,.55+R());
    }
    if(p==='atlantis'){
      for(const [r,w,c] of [[4.5,.45,tone(1)],[7,.49,tone(2)],[10,.45,tone(1)]])seabedRing(r,w,c,0,.24,.18,44);
      for(let i=0;i<8;i++){const a=i*Math.PI*2/8;column(Math.sin(a)*3,Math.cos(a)*3,.30,2.2+R(),tone(1),'fluted');}
      cyl(tone(2),0,.31,0,.62,1.3,1.65,19);arch(0,-1.3,1.15,.42,.9,tone(1));
    }
    dust(140,12,.34,.055);
  } else if(waveTags.has(p)) {
    const amp={ 'pack-ice':.47,'rogue-sea':2.58,'bermuda-storm':1.77,'biolum-surf':.62,'sailing-era':.90 }[p];
    waves(amp,tone(0),tone(2),p==='rogue-sea');
    if(p==='pack-ice'){
      for(let i=0;i<36;i++){
        const x=jitter(47),z=jitter(45),g=group(x,0,z);g.rotation.y=R()*6.28;
        const v=.65+R()*2.9;
        const o=rock(tone(1+i%2),0,.26,0,v,.40+v*.18,v*(.47+R()*.54),g);o.rotation.z=jitter(.22);
        if(i%3===0)rock(tone(3),-.18*v,.12,.2*v,.87*v,.26,.8*v,g);
        updates.push(t=>{g.position.y=.18*Math.sin(t*.63+z*.48);g.rotation.z=.08*Math.sin(t*.31+x);});
      }
    }
    if(p==='rogue-sea'||p==='bermuda-storm'){
      for(let i=0;i<29;i++)foam(jitter(54),jitter(39),.42+R()*.59,2.3+R()*6,tone(2),.47);
      if(p==='rogue-sea')for(let i=0;i<9;i++)foam(-12+i*3,-4+jitter(.55),2.85+jitter(.35),3.5,tone(2),.65);
      if(p==='bermuda-storm'){
        for(let i=0;i<9;i++)ell(tone(3),jitter(46),9+jitter(2),-15+jitter(20),4+R()*3,.52+R(),2+R()*2);
        const cloud=group();line(tone(2),[[-1,10,-22],[0,7,-22],[-.5,6.7,-22],[.3,4.8,-22],[.26,3.9,-22]],.038,cloud,true,.47);
        updates.push(t=>cloud.visible=Math.cos(t*1.27)>.92);
      }
    }
    if(p==='biolum-surf'){
      for(let i=0;i<29;i++)foam(jitter(58),jitter(39),.27+jitter(.14),2.9+R()*5,tone(2),.70);
      dust(340,1.23,.73,.14,tone(2),57);
    }
    if(p==='sailing-era'){
      for(let i=0;i<13;i++)foam(jitter(49),jitter(47),.32+jitter(.16),1.2+R()*3,tone(2),.35);
      for(let i=0;i<9;i++)rock(tone(3),i*5-18,1.4+R(),-20-R()*6,4,.80+R(),4);
    }
  } else {
    if(p==='reef'){plane(tone(0),-.33);scatter(32,33,.82);for(let i=0;i<26;i++)coral(jitter(28),jitter(25),.61+R()*1.8);dust(115,11,.40,.06);}
    if(p==='kelp'){plane(tone(0),-.38);scatter(24,31,1);for(let j=0;j<24;j++)kelp(jitter(29),jitter(29),3+R()*7);dust(165,13,.34,.065);}
    if(p==='open'){plane(tone(0),-12,root,()=>.0);for(let i=0;i<5;i++)mesh(new T.ConeGeometry(1.62,21,12,1,true),tone(1),i*5-10,8,-8-i*.3,1,1,1,root,true,.051).rotation.z=.19;dust(230,19,.42,.09);}
    if(p==='vent'){
      plane(tone(0),-.38);scatter(46,28,.95);
      for(let j=0;j<9;j++){
        const x=jitter(13),z=jitter(12),h=1.2+R()*4.1;
        cyl(tone(1),x,h/2,z,h,.25+R()*.31,.49+R()*.27,7+Math.floor(R()*5));cyl(tone(2),x,h,z,.25,.31,.5,7);
        const g=group(x,h,z);
        for(let k=0;k<18;k++){
          const q=mesh(rockGeo,tone(3),jitter(.35),k*.25,jitter(.35),.25+k*.035,.30+k*.025,.25+k*.025,g,true,.12);
          updates.push(t=>{q.position.y=(k*.25+(t*.33)%4.5)%4.5;q.position.x=.29*Math.sin(k+t*.7);});
        }
      }
      dust(230,15,.46,.085);
    }
    if(p==='wreck'){
      plane(tone(0),-.4);scatter(45,40,.82);
      const g=group(0,.81,-2);g.rotation.z=.23;g.rotation.y=-.37;
      box(tone(1),0,.30,0,3.2,.38,15.5,g);
      for(let z=-7;z<8;z+=.85)for(const x of [-1.66,1.66])if(R()>.21)box(tone(2),x,.72,z,.14,.44+R()*1.4,.82,g).rotation.z=x>0?.11:-.10;
      for(let i=0;i<13;i++)box(tone(1),jitter(3.3),.46,-6.5+i,.19,.34,.85,g).rotation.y=jitter();
      box(tone(1),.08,1.0,-1.9,2.56,1.14,3.0,g);
      for(let i=0;i<3;i++)cyl(tone(1),jitter(1.3),1.61,1.6+i*1.25,2.2,.085,.122,7,g).rotation.z=jitter(.30);
      dust(220,14,.52,.09);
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
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),z=a.getZ(i),y=level(x,z);a.setY(i,y);
        const breakup=.14*(normalNoise(x+12,z-7)+1)+.06*Math.cos(3.0*z+Math.sin(x))+.04*Math.sin(5.1*x-.3*z);
        const beam=Math.exp(-((x-1.1)**2/39+(z-1.6)**2/160));
        const ridge=Math.min(.19,Math.max(0,y*.028));
        col.copy(dim).lerp(lit,Math.max(0,Math.min(.95,beam*.76+breakup*.42+ridge))).lerp(gray,.06+Math.max(0,breakup*.32));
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
      waves(.38,tone(0),tone(2));
      for(let i=0;i<22;i++){
        let x=jitter(45),z=jitter(37),g=group(x,.16,z),ss=.6+R()*1.5;
        for(let j=0;j<15;j++){const a=j*2.14, q=R()*ss;ell(tone(1+j%2),Math.cos(a)*q,.02+R()*.11,Math.sin(a)*q,.19+R()*.32,.055,.14+R()*.18,g);}
        updates.push(t=>g.position.y=.15+.18*Math.sin(z*.31+t*.53));
      }
    }
    if(p==='bluehole'){
      plane(tone(0),-10.5);
      for(let k=0;k<5;k++) seabedRing(7.4+k*.46,1.35,tone(1+k%2),-k*1.55,.91,.03,37);
      cyl(tone(3),0,-8.5,0,.02,10.5,10.5,32);
      for(let i=0;i<15;i++){const a=R()*6.28;coral(Math.sin(a)*9.4,Math.cos(a)*9.4,.46+R()*.79);}
      dust(155,14,.42,.07);
    }
    if(p==='brine'){
      plane(tone(0),-.3,root,(x,z)=>Math.min(.12,Math.max(-.11,(Math.hypot(x*.77,z*1.2)-6)*.054)));
      const br=cyl(tone(3),0,.02,0,.048,6.2,6.2,49);br.scale.set(1.19,1,.81);
      const rim=seabedRing(6.38,.40,tone(1),0,.21,.12,48);rim.scale.set(1.19,1,.81);
      for(let k=0;k<32;k++){const a=R()*6.28,r=6.4+R()*.62;rock(tone(2),1.19*r*Math.sin(a),.11,.81*r*Math.cos(a),.26,.11,.32);}
      dust(169,12,.34,.054);
    }
    if(p==='seamount'){
      plane(tone(0),-.37);
      for(let i=0;i<6;i++){
        const h=8.5-i*.6,w=8.2-i*.8;
        rock(tone(i%3),i*.29,h*.28-1,-7+i*1.17,w,h*.57,w*.8);
      }
      for(let i=0;i<26;i++)rock(tone(1+i%2),jitter(20),.64,jitter(11)-6,1.19+R(),.6+R()*.53,1.72+R());
      for(let k=0;k<6;k++)coral(jitter(9),jitter(8)+1,.46+R()*1.1);dust(195,13,.43,.08);
    }
    if(p==='snow'){
      plane(tone(0),-10.0,root,()=>0);
      dust(480,24,.66,.105,tone(1),44);dust(240,19,.29,.058,tone(2),60);
      for(let i=0;i<38;i++){
        const g=group(jitter(27),R()*14,jitter(25)), r=.025+R()*.036,y0=g.position.y;
        for(let j=0;j<5;j++)rock(tone(1+j%2),jitter(.15),jitter(.12),jitter(.14),r,.78*r,1.1*r,g);
        updates.push(t=>{g.rotation.y=t*.31+i;g.position.y=y0-.094*t+.09*Math.sin(t*.51+i);});
      }
    }
    if(p==='overflow'){
      plane(tone(0),-.23,root,(x,z)=>4.6/(1+Math.exp((z+.5)*.9))+.10*Math.sin(x*.66)*Math.cos(z*.42));
      for(let i=0;i<16;i++){
        const x=i*.71-5.1,g=group();const t=R()*3.9;
        line(tone(2),[[x,4.8,-8],[x,4.43,-3.4],[x+.2,3.63,-1.2],[x+.46,1.47,2.7],[x+.63,.78,8.4]],.085+jitter(.04),g,true,.15);
        updates.push(s=>{g.position.x=.33*Math.sin(s*.17+t);g.position.z=.35*Math.sin(s*.4+t);});
      }
      for(let i=0;i<17;i++)rock(tone(1),jitter(31),.04,jitter(15)+8,1.1+R(),.58+R(),.63+R());dust(230,16,.42,.088);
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
        for(let i=0;i<20;i++){
          const x=jitter(30),z=jitter(29),g=group(x,.20,z);g.rotation.x=1.18;g.rotation.z=R()*6.28;
          const n=15,pts=[];for(let j=0;j<n;j++){const a=j*.48,r=j*.035;pts.push([Math.sin(a)*r,Math.cos(a)*r,0]);}
          line(tone(2),pts,.062,g);box(tone(1),0,-.10,-.17,.78,.22,.41,g);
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
