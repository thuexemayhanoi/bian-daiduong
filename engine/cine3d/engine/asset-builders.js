import * as THREE from 'three';
import { makeExtraMarine } from './asset-marine-library.js';
import { draftGraphic,isDraftGraphic } from './draft-graphics.js';
import { buildDraftOceanFX } from './draft-ocean-fx.js';
import { draftRig } from './draft-registry.js';
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function buildPreviewAsset(def){
  if(def.builder==='effect-sampler')return buildDraftOceanFX(def);
  const draft=draftRig(def);if(draft)return draft;
  if(['lanternfish','seadevil-male','megalodon','marine-floc'].includes(def.builder))return makeExtraMarine(def);
  if(def.builder==='anglerfish-sv001')return buildAnglerfish(def);
  if(!Array.isArray(def.parts)||!def.parts.length)throw Error('No procedural builder set for '+def.id);
  const group=new THREE.Group(), poses=[];
  for(const v of def.parts){
    const geo=v.type==='box'?new THREE.BoxGeometry(...v.size):v.type==='sphere'?new THREE.SphereGeometry(1,24,16):v.type==='cone'?new THREE.ConeGeometry(...v.size,24):null;
    if(!geo)throw Error('Unsupported primitive: '+v.type);
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:v.color??'#627d7d',roughness:v.roughness??.62}));
    if(v.type==='sphere')m.scale.set(...v.size);
    m.position.set(...(v.at??[0,0,0]));m.rotation.set(...(v.rotate??[0,0,0]));m.castShadow=true;m.receiveShadow=true;group.add(m);
    poses.push([m,v.rotate??[0,0,0],v.motion]);
  }
  return {group,update:(t,act)=>{for(const [m,r,a] of poses){m.rotation.set(...r);if(a)m.rotation[a.axis]+=(a.amplitude??.1)*Math.sin((a.speed??2)*t+(a.phase??0))*(act==='idle'?0.12:1);}}};
}
function marianaDepth(a,mode){
  const p=mode==='vertical',w=p?450:768,h=p?800:432,x=p?32:44, axis=p?46:67, top=p?162:88, height=p?478:265;
  const y=v=>top+height*v/a.depth_max_m;
  const stops=[0,200,1000,4000,6000,11000];
  const palette=['#537f91','#325f74','#214759','#173749','#102c3e'];
  const bg=stops.slice(0,-1).map((z,i)=>`<rect x="${axis}" y="${y(z)}" width="${p?14:18}" height="${y(stops[i+1])-y(z)}" fill="${palette[i]}"/>`).join('');
  const ticks=a.depth_m.map((v,i)=>{
    const labelY=y(v)+([6,p?17:19,p?12:18,5,5,-5][i]);
    const xx=axis+(p?42:50), color=i===5?'#f9ce8b':i===4?'#9ae7d7':'#d5e8ec';
    return `<path d="M${axis} ${y(v)} H${axis+20} L${xx-7} ${labelY-5}" fill="none" stroke="${color}" stroke-width="${i===5?2:1}"/><text x="${xx}" y="${labelY}" fill="${color}" font-size="${p?15:18}" font-weight="${i===5?700:400}">${E(a.labels[i])}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="19" fill="#102b38"/><g font-family="system-ui,sans-serif"><text x="${x}" y="${p?81:53}" font-size="${p?26:30}" font-weight="700" fill="#f5ecd4">${E(a.title)}</text><text x="${x}" y="${p?112:75}" font-size="${p?14:15}" fill="#a9c6d1">Tỷ lệ tuyến tính theo chiều sâu · mét</text>${bg}${ticks}<path d="M${axis} ${y(11000)} h25" stroke="#92aeb8" stroke-width="1"/><text x="${axis+32}" y="${y(11000)+19}" fill="#9ab6c3" font-size="${p?13:14}">11.000 m · giới hạn thước</text><text x="${x}" y="${h-(p?80:19)}" font-size="${p?11:13}" fill="#c1d9d9">${E(a.footer)}</text></g></svg>`;
}
// Schematic of the adult female M. johnsonii, not a plate for measuring specimens.
function escaDiagram(a, mode){
  const p=mode==='vertical', w=p?450:768, h=p?800:432;
  const palette=['#ffd593','#a4ffe3','#ffb7bd'];
  const anchors=[[221,125],[269,95],[254,189]];
  const dot=(i,x,y,r=10,marker=false)=>`<g${marker?` data-marker="${i+1}"`:''}><circle cx="${x}" cy="${y}" r="${r}" fill="${palette[i]}" stroke="#102735" stroke-width="1.5"/><text x="${x}" y="${y}" dy=".35em" fill="#081923" text-anchor="middle" font-size="${r+2}" font-weight="800">${i+1}</text></g>`;
  const x=p?31:40, lx=p?40:464, ly=p?470:149;
  const legend=a.labels.map((label,i)=>{
    const y=ly+i*(p?67:66);
    return `<g data-legend="${i+1}">${dot(i,lx+10,y)}<text x="${lx+29}" y="${y+6}" font-size="19" font-weight="700">${E(label)}</text></g>`;
  }).join('');
  const ftx=p?30:24, fty=p?166:63, fs=p?1.06:1.26;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="esca-skin" x2="15%" y2="100%"><stop stop-color="#566978"/><stop offset="1" stop-color="#253542"/></linearGradient></defs>
    <rect width="${w}" height="${h}" rx="20" fill="#102735"/>
    <g font-family="system-ui,sans-serif" fill="#f7f1df">
    <text x="${x}" y="${p?78:56}" font-size="${p?30:32}" font-weight="800">${E(a.title)}</text>
    <text x="${x}" y="${p?109:83}" font-size="${p?15:16}" fill="#c9d9df">Cá quỷ đen cái · Melanocetus johnsonii</text>
    <g transform="translate(${ftx} ${fty}) scale(${fs})" stroke-linejoin="round">
      <path d="M58 171 Q39 159 17 149 Q27 181 16 208 l42-17Z M141 126 Q114 101 93 111 l29 31 M106 206 q-20 17-26 28 q33-5 53-21" fill="#324756" stroke="#788e9b" stroke-width="2"/>
      <path d="M56 170 Q88 158 113 141 Q164 104 209 126 Q246 126 266 153 Q277 158 292 159 Q286 167 275 175 L227 191 Q250 200 294 194 Q291 209 272 218 Q239 239 194 243 Q134 238 102 207 Q80 193 56 191Z" fill="url(#esca-skin)" stroke="#a4b4ba" stroke-width="2"/>
      <path d="M137 177 Q115 180 99 204 Q129 209 163 187Z" fill="#344b5a" stroke="#8d9fab" stroke-width="1.7"/>
      <path d="M289 163 Q268 176 226 189 Q234 201 291 196 Q276 208 256 206 Q229 205 219 193 Q220 184 236 177Z" fill="#09151d"/>
      <path d="M241 177 l7 9 -3-11 M253 173 l9 9 -4-11 M268 168 l9 9 -4-11 M246 201 l5-10 1 11 M258 201 l6-12 -1 12 M272 199 l6-12 -1 11" fill="#f2dfae"/>
      <circle cx="245" cy="150" r="5.3" fill="#f2da9d"/><circle cx="247" cy="150" r="2.6" fill="#111e27"/>
      <path d="M210 132 Q216 99 239 103 Q250 104 260 116" fill="none" stroke="#ffd593" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cx="264" cy="117" rx="9.5" ry="7" fill="#a4ffe3" stroke="#dbfff7" stroke-width="1.3"/>
      <path d="M221 125 L220 116 M269 95 L265 109 M254 189 L254 195" stroke="#d1dfe4" stroke-width="1.3"/>
      ${anchors.map(([u,v],i)=>dot(i,u,v,8.4,true)).join('')}
    </g>
    ${legend}
    <text x="${x}" y="${p?706:391}" font-size="${p?12:14}" fill="#c1d9d9">${E(a.footer)}</text>
    </g></svg>`;
}
export function graphicMarkup(a,mode){
  if(a.builder==='esca-diagram')return escaDiagram(a,mode);
  if(a.builder==='mariana-depth-scale')return marianaDepth(a,mode);
  if(isDraftGraphic(a.builder))return draftGraphic(a,mode);
  const portrait=mode==='vertical',w=portrait?450:768,h=portrait?800:432;
  const x=portrait?32:48, y=portrait?110:70, tx=x+(portrait?20:32);
  const head=E(a.title??a.id);
  if(a.builder==='truth-labels'){
    const icons=['01','02','03','04'], colors=['#7ee3ed','#f6c888','#eac1ed','#d7f0a4'];
    const descr=['Hình dựng minh họa','Theo truyện kể gốc','Còn cần kiểm chứng','Có căn cứ từ nguồn'];
    const grid=a.labels.map((v,i)=>{const bx=portrait?35:38+(i%2)*351,by=portrait?167+i*132:117+Math.floor(i/2)*120;
     return `<g transform="translate(${bx} ${by})"><rect width="${portrait?380:338}" height="99" rx="12" fill="#1c3946" stroke="${colors[i]}" stroke-width="2"/><rect x="14" y="15" width="49" height="69" rx="8" fill="${colors[i]}"/><text x="39" y="58" fill="#0e2733" text-anchor="middle" font-size="22" font-weight="800">${icons[i]}</text><text x="81" y="41" font-size="25" font-weight="700">${E(v)}</text><text x="81" y="72" font-size="18">${E(descr[i])}</text></g>`;}).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#102b38" rx="22"/><g font-family="system-ui,sans-serif" fill="#fff2db"><text x="${x}" y="${y}" font-size="32" font-weight="700">${head}</text>${grid}<text x="${x}" y="${h-34}" font-size="${portrait?12:16}">${E(a.footer)}</text></g></svg>`;
  }
  const depths=a.depth_m;
  const range=portrait?390:204;
  const ticks=(a.labels??[]).map((l,i)=>{
    const d=depths?range*depths[i]/(a.depth_max_m??depths.at(-1)):(portrait?52:56)*i, yy=y+72+d;
    const highlight=depths?.[i]===580, stroke=highlight?'#a3f9e5':'#e0b66f';
    return `<g><line x1="${tx}" y1="${yy}" x2="${tx+30}" y2="${yy}" stroke="${stroke}" stroke-width="2"/><text x="${tx+45}" y="${yy+6}" fill="${highlight?'#a3f9e5':'#f5ecd4'}" font-size="${portrait?19:20}">${E(l)}</text></g>`;}).join('');
  const diagram=`<rect x="${tx-4}" y="${y+71}" width="2" height="${depths?range:Math.max(70,(a.labels.length-1)*(portrait?52:56))}" fill="#e0b66f"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="22" fill="#102b38"/><path d="M0 ${h*.6} Q${w*.48} ${h*.36} ${w} ${h*.57} V${h} H0 Z" fill="#17455a"/><g font-family="system-ui,sans-serif" fill="#f5ecd4"><text x="${x}" y="${y}" font-size="${portrait?26:31}" font-weight="700">${head}</text>${diagram}${ticks}<text x="${x}" y="${h-42}" font-size="${portrait?13:17}" fill="#c1d9d9">${E(a.footer??'SƠ ĐỒ • KHÔNG PHẢI ẢNH TƯ LIỆU')}</text></g></svg>`;
}
function buildAnglerfish(def){
  // Deliberately procedural female seadevil proxy: not a scan or measured specimen.
  const g=new THREE.Group(), skin=new THREE.MeshStandardMaterial({color:'#242025',roughness:.76}), edge=new THREE.MeshStandardMaterial({color:'#392f31',roughness:.74});
  const mouth=new THREE.MeshStandardMaterial({color:'#071013',roughness:.86});
  const tooth=new THREE.MeshStandardMaterial({color:'#ddd6b5',roughness:.66});
  const light=new THREE.MeshStandardMaterial({color:'#caffde',emissive:'#81ffaf',emissiveIntensity:2.4,roughness:.47});
  const eye=new THREE.MeshStandardMaterial({color:'#372e2c',roughness:.27});
  const socket=new THREE.MeshStandardMaterial({color:'#161718',roughness:.85});
  const body=new THREE.Group();g.add(body);
  let z=0;
  const add=(root,geo,mat,p)=>{
    const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.castShadow=true;m.receiveShadow=true;root.add(m);return m;
  };
  function ell(root,p,s,m){
    const mesh=add(root,new THREE.SphereGeometry(1,32,22),m,p);mesh.scale.set(...s);return mesh;
  }
  const ellTail=new THREE.Group();ellTail.position.set(0,-.02,-.58);body.add(ellTail);
  // Contiguous skin loft; narrower caudal peduncle, elevated crown and low flattened snout.
  const profiles=[
    [-.76,.065,.077,.02],[-.62,.11,.15,.04],[-.43,.20,.24,.065],
    [-.18,.31,.35,.11],[.07,.39,.43,.14],[.31,.43,.46,.157],
    [.51,.42,.415,.158],[.66,.38,.32,.153],[.76,.31,.22,.136],[.846,.11,.09,.12],[.86,.003,.003,.12],
  ];
  const curveZ=new THREE.CatmullRomCurve3(profiles.map(([z,rx,ry])=>new THREE.Vector3(z,rx,ry)));
  const curveY=new THREE.CatmullRomCurve3(profiles.map(([z,,,y])=>new THREE.Vector3(z,y,0)));
  const pos=[],ix=[],tones=[],ring=36,steps=58;
  const baseColor=new THREE.Color('#19191e'), flankColor=new THREE.Color('#423338');
  for(let j=0;j<=steps;j++){
    const u=j/steps,{x:z,y:rx,z:ry}=curveZ.getPoint(u),cy=curveY.getPoint(u).y;
    for(let k=0;k<ring;k++){
      const t=k/ring*2*Math.PI,st=Math.sin(t),ct=Math.cos(t);
      const fine=1+.016*Math.sin(7*t+z*32)*Math.sin(19*z-5*t)+.009*Math.sin(12*t+57*z);
      pos.push(Math.max(.002,rx)*ct*fine,cy+Math.max(.002,ry)*st*fine,z);
      const c=baseColor.clone().lerp(flankColor,Math.min(.87,.17+.36*(1-Math.abs(st))+.12*Math.sin(9*z+3*t)*Math.cos(t*5-18*z)));
      tones.push(c.r,c.g,c.b);
      if(j<steps){const n=j*ring+k,m=j*ring+(k+1)%ring;ix.push(n,m,n+ring,m,m+ring,n+ring);}
    }
  }
  const surface=new THREE.BufferGeometry();surface.setIndex(ix);
  surface.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  surface.setAttribute('color',new THREE.Float32BufferAttribute(tones,3));surface.computeVertexNormals();
  add(body,surface,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:0}),[0,0,0]);
  ell(body,[0,-.086,.635],[.355,.232,.142],mouth);
  const jaw=new THREE.Group();jaw.position.set(0,-.22,.43);body.add(jaw);
  // The arched lip and tooth roots follow the same profile in mandibular space.
  function arc(root,points,r,material){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return add(root,new THREE.TubeGeometry(path,32,r,8,false),material,[0,0,0]);
  }
  const upperLip=q=>[q*.33,.022-.028*q*q,.845-.147*q*q];
  const lowerLip=q=>[q*.32,.031+.009*q*q,.46-.196*q*q];
  const arch=fn=>Array.from({length:17},(_,i)=>fn(i/8-1));
  arc(body,arch(upperLip),.029,edge);
  arc(jaw,arch(lowerLip),.037,edge);
  ell(jaw,[0,-.036,.145],[.34,.122,.29],skin);
  ell(jaw,[0,-.012,.245],[.325,.08,.215],skin);
  // The dark throat deforms between the two arcs as the jaw opens.
  const throat=new THREE.PlaneGeometry(1,1,32,10);
  mouth.side=THREE.DoubleSide;
  add(body,throat,mouth,[0,0,0]);
  const cheeks=[-1,1].map(side=>{
    const geo=new THREE.PlaneGeometry(1,1,8,8);
    const mat=skin.clone();mat.side=THREE.DoubleSide;
    add(body,geo,mat,[0,0,0]);
    return {geo,side};
  });
  function flex(){
    for(const {geo,side} of cheeks){
      const points=geo.attributes.position;
      for(let j=0;j<=8;j++){
        const v=j/8;
        const a=new THREE.Vector3(side*(.338+.028*v),.024,.702-.32*v);
        const b=new THREE.Vector3(side*(.315-.036*v),.026,.264-.23*v).applyQuaternion(jaw.quaternion).add(jaw.position);
        for(let i=0;i<=8;i++){
          const u=i/8,p=a.clone().lerp(b,u);
          points.setXYZ(j*9+i,p.x+side*.012*Math.sin(Math.PI*u),p.y,p.z);
        }
      }
      points.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
    }
    const pos=throat.attributes.position;
    for(let i=0;i<=32;i++){
      const q=i/16-1;
      const a=new THREE.Vector3(...upperLip(q));
      const b=new THREE.Vector3(...lowerLip(q)).applyQuaternion(jaw.quaternion).add(jaw.position);
      for(let k=0;k<=10;k++){
        const u=k/10,p=a.clone().lerp(b,u);
        pos.setXYZ(k*33+i,p.x,p.y,p.z-.02-.095*Math.sin(Math.PI*u)*(1-q*q));
      }
    }
    pos.needsUpdate=true;throat.computeVertexNormals();throat.computeBoundingSphere();
  }
  flex();
  // Thin membranes and rays joined at the fin base.
  const film=new THREE.MeshStandardMaterial({color:'#453937',side:THREE.DoubleSide,transparent:true,opacity:.78,roughness:.72});
  function fan(parent,baseA,baseB,outline){
    const path=new THREE.CatmullRomCurve3(outline.map(p=>new THREE.Vector3(...p)));
    const verts=[],idx=[];
    for(let i=0;i<=24;i++){
      const a=new THREE.Vector3(...baseA).lerp(new THREE.Vector3(...baseB),i/24),b=path.getPoint(i/24);
      verts.push(...a.toArray(),...b.toArray());
      if(i%3===0)arc(parent,[a.toArray(),a.clone().lerp(b,.59).toArray(),b.toArray()],.004,edge);
      const n=i*2;
      if(i)idx.push(n-2,n-1,n,n,n-1,n+1);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();
    add(parent,geo,film,[0,0,0]);
  }
  fan(ellTail,[0,.08,-.11],[0,-.04,-.11],[[0,.188,-.412],[0,.13,-.482],[0,-.043,-.516],[0,-.18,-.45],[0,-.178,-.41]]);
  fan(body,[0,.31,-.22],[0,.116,-.57],[[0,.34,-.24],[0,.45,-.40],[0,.435,-.50],[0,.18,-.666]]);
  fan(body,[0,-.16,-.29],[0,-.064,-.58],[[0,-.17,-.30],[0,-.28,-.43],[0,-.255,-.555],[0,-.10,-.675]]);
  ell(ellTail,[0,.025,-.114],[.095,.104,.187],skin);
  const fins=[];
  for(const side of [-1,1]){
    ell(body,[side*.314,.223,.635],[.080,.082,.082],skin);
    ell(body,[side*.366,.23,.656],[.044,.047,.05],eye);
    ell(body,[side*.392,.234,.675],[.029,.030,.029],socket);
    ell(body,[side*.41,.25,.689],[.006,.006,.006],new THREE.MeshStandardMaterial({color:'#718591',roughness:.19}));
    arc(body,[[side*.30,.064,.735],[side*.345,-.01,.64],[side*.361,-.085,.51],[side*.326,-.145,.45]],.041,skin);
    const peg=new THREE.Group();peg.position.set(side*.28,.006,-.085);body.add(peg);fins.push(peg);
    fan(peg,[0,.055,0],[0,-.052,.026],[[side*.13,.085,-.23],[side*.18,.02,-.269],[side*.209,-.11,-.25],[side*.139,-.134,-.15]]);
  }
  function fang(root,p,dir,length,radius,roll){
    // A taper curved into the mouth, not a uniform row of straight cones.
    const profile=[[0,1],[.27,.85],[.59,.57],[.84,.31],[1,.018]],v=[],idx=[],n=8;
    for(let j=0;j<profile.length;j++){
      const [u,r]=profile[j];
      for(let i=0;i<n;i++){
        const q=2*Math.PI*i/n;
        v.push(Math.cos(q)*r*radius+Math.pow(u,1.7)*length*.25,u*length,Math.sin(q)*r*radius);
        if(j<profile.length-1){const k=j*n+i,l=j*n+(i+1)%n;idx.push(k,k+n,l,l,k+n,l+n);}
      }
    }
    const geo=new THREE.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();
    const f=add(root,geo,tooth,p);
    f.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...dir).normalize());f.rotateY(roll);
  }
  const upper=[.136,.079,.166,.103,.059,.151,.096,.173,.067,.137,.09];
  const lower=[.092,.138,.067,.12,.15,.064,.118,.091,.157,.078,.116];
  for(let j=0;j<11;j++){
    const q=(j-5)/5+.012*Math.sin(j*1.83);
    fang(body,upperLip(q),[-q*.21,-1,.12],upper[j],.009+(j%3)*.0018,1.2+q*.84);
    fang(jaw,lowerLip(q),[-q*.22,1,-.13],lower[j],.009+(j%3)*.0016,-1.9+q*.61);
  }
  const lure=new THREE.Group();lure.position.set(0,.459,.284);body.add(lure);
  const pts=[new THREE.Vector3(0,0,.17),new THREE.Vector3(.001,.19,.22),new THREE.Vector3(.014,.25,.30),new THREE.Vector3(.034,.218,.414),new THREE.Vector3(.048,.141,.461)];
  add(lure,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),26,.016,8,false),edge,[0,0,0]);
  ell(lure,[.048,.136,.463],[.053,.040,.064],light);
  // Match inverse-square attenuation in 12 cm macro and enlarged staging rigs.
  const glow=new THREE.PointLight('#8dffc0',0,.55,2);glow.position.set(.048,.136,.50);lure.add(glow);
  g.userData={id:def.id,parts:['body','jaw','tail','lure','fins','eyes','teeth']};
  return {group:g,update:(t,action='idle_swim')=>{
    z=Number(t)||0;const p=z*4,bite=action==='attack_surge';
    ellTail.rotation.y=Math.sin(p-.8)*(bite?.31:.12);lure.rotation.x=.05*Math.sin(p*.61);lure.rotation.z=.04*Math.sin(p*.79);
    jaw.rotation.x=bite?.51+.06*Math.sin(p):.19+.052*Math.sin(p*.7);body.rotation.z=.044*Math.sin(p*.51);
    const pulse=.78+.22*Math.sin(z*1.3)*Math.sin(z*.37+1);light.emissiveIntensity=1.35*pulse;
    const scale=g.getWorldScale(new THREE.Vector3()).z;
    // Three caps inverse-square attenuation at 100 for very small world distances.
    glow.intensity=Number(def.esca_light??1.6)*.068*pulse*Math.max(scale*scale,.01/.045);
    glow.distance=.57*scale;
    fins.forEach((fin,i)=>{fin.rotation.y=(i?1:-1)*.14*Math.sin(p+.5);});
    flex();
  }};
}
