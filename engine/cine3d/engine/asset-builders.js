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
  const g=new THREE.Group(), skin=new THREE.MeshStandardMaterial({color:'#151c22',roughness:.76}), edge=new THREE.MeshStandardMaterial({color:'#333842',roughness:.74});
  const mouth=new THREE.MeshStandardMaterial({color:'#071013',roughness:.86});
  const tooth=new THREE.MeshStandardMaterial({color:'#ddd6b5',roughness:.66});
  const light=new THREE.MeshStandardMaterial({color:'#caffde',emissive:'#81ffaf',emissiveIntensity:.8,roughness:.47});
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
  ell(body,[0,.035,-.13],[.41,.45,.61],skin);
  ell(body,[0,.14,.25],[.43,.49,.45],skin);
  ell(body,[0,.19,.53],[.39,.34,.33],skin);
  ell(body,[0,-.08,.67],[.402,.33,.133],mouth);
  const jaw=new THREE.Group();jaw.position.set(0,-.22,.43);body.add(jaw);
  ell(jaw,[0,-.085,.195],[.43,.22,.335],edge);
  ell(jaw,[0,-.133,.105],[.43,.17,.32],skin);
  const el=(points,thick,root,mat)=>{
    const s=new THREE.Shape();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.closePath();return add(root,new THREE.ExtrudeGeometry(s,{bevelEnabled:false,depth:thick}),mat,[0,0,0]);
  };
  let jfin=el([[0,.10],[-.21,.035],[-.41,.232],[-.48,.02],[-.46,-.26],[-.25,-.11],[0,-.09]],.019,ellTail,edge);jfin.rotation.y=Math.PI/2;
  ell(ellTail,[0,.025,-.14],[.117,.119,.235],skin);
  for(const side of [-1,1]){
    ell(body,[side*.338,.23,.62],[.093,.085,.10],edge);
    ell(body,[side*.392,.24,.633],[.046,.047,.053],eye);
    ell(body,[side*.417,.245,.654],[.031,.033,.029],socket);
    const peg=new THREE.Group();peg.position.set(side*.37,-.01,-.24);body.add(peg);
    const fin=el([[0,0],[side*.24,.02],[side*.229,-.30],[side*.06,-.124]],.014,peg,edge);
    fin.rotation.y=side*.4;fin.rotation.x=.29;
  }
  function fang(root,p,dir,length){
    const con=add(root,new THREE.ConeGeometry(.015,length,9),tooth,p);
    con.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...dir).normalize());
  }
  for(let j=0;j<11;j++){
    const q=(j-5)/5, x=q*.337, h=.09+.07*(1-Math.abs(q))*(j%3===0?1.24:.65), k=.823-.105*q*q;
    fang(body,[x,.004,k],[-q*.20,-1,.16],h*1.18);
    fang(jaw,[x*.90,.066,.331-.071*q*q],[-q*.22,1,-.20],h*.89);
  }
  const lure=new THREE.Group();lure.position.set(0,.459,.284);body.add(lure);
  const pts=[new THREE.Vector3(0,0,0),new THREE.Vector3(.004,.225,.034),new THREE.Vector3(.011,.32,.25),new THREE.Vector3(.045,.24,.465),new THREE.Vector3(.048,.134,.529)];
  add(lure,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),26,.026,8,false),edge,[0,0,0]);
  ell(lure,[.048,.121,.529],[.058,.067,.056],light);
  g.userData={id:def.id,parts:['body','jaw','tail','lure','fins','eyes','teeth']};
  return {group:g,update:(t,action='idle_swim')=>{
    z=Number(t)||0;const p=z*4,bite=action==='attack_surge';
    ellTail.rotation.y=Math.sin(p-.8)*(bite?.31:.12);lure.rotation.x=.05*Math.sin(p*.61);lure.rotation.z=.04*Math.sin(p*.79);
    jaw.rotation.x=bite?.51+.06*Math.sin(p):.19+.052*Math.sin(p*.7);body.rotation.z=.044*Math.sin(p*.51);
  }};
}
