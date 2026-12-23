/* Cinematic, illustrative procedural VFX. Runtime: same Three.js r170 as Cine3D. */
import * as THREE from 'three';
const TAU=Math.PI*2;
export const descriptors=Object.freeze({
  AT811:{name:'Quét laser ROV trên đáy biển',action:'Quét mặt cắt địa hình minh họa bằng một mặt phẳng mỏng và đường xung.',color:'#102939'},
  AT812:{name:'Bụi bùn khi chạm đáy',action:'Nở bụi bùn từ điểm va chạm rồi loãng dần, có vòng lan theo nền.',color:'#172b30'},
  AT813:{name:'Dải bọt tách mũi tàu',action:'Hai dải bọt có nhịp chảy tách sang hai bên khi mũi tàu lướt.',color:'#082a42'},
  AT814:{name:'Túi khí thoát từ xác tàu',action:'Chuỗi bọt lớn nổi từ khe ván và tách thành bọt con.',color:'#0c2c47'},
  AT815:{name:'Ánh vàng bắt đèn trên kho báu',action:'Vệt lóe ngắn quét trên các cạnh kim loại, dùng để lộ kho báu CGI.',color:'#182235'},
  AT816:{name:'Quầng đèn lồng chập chờn',action:'Nguồn sáng cục bộ, ngọn lửa, quầng trượt và muội đèn trong không khí.',color:'#251d22'},
  AT817:{name:'Mặt sóng âm minh họa',action:'Vòng xung lan và đánh dấu tiếp xúc, không dùng để chỉ vị trí thực.',color:'#10273b'},
  AT818:{name:'Mảnh trầm tích khi vệ sinh hiện vật',action:'Các mảnh bám nhỏ tách khỏi hiện vật khi mô phỏng thao tác làm sạch.',color:'#2a302c'},
  AT819:{name:'Vệt mực loang hòa vào nước biển',action:'Chuyển cảnh bằng mặt phẳng có shader khuếch tán, không phải ảnh tư liệu.',color:'#11243d'},
  AT820:{name:'Ván mục đổ và phân mảnh',action:'Các mảnh ván tách và lật khỏi liên kết khi công trình gỗ hư sập.',color:'#22252a'},
});
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const ease=t=>Math.max(0,Math.min(1,t));
const mod=(a,b)=>((a%b)+b)%b;
const std=(color,rest={})=>new THREE.MeshStandardMaterial({color,roughness:.76,...rest});
const basic=(color,opacity=1,rest={})=>new THREE.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity>=1,...rest});
function mesh(g,geo,m,p=[0,0,0]){const out=new THREE.Mesh(geo,m);out.position.fromArray(p);g.add(out);return out;}
function floor(g,m,r=5){let f=mesh(g,new THREE.CircleGeometry(r,64),std(m),[0,-.17,0]);f.rotation.x=-Math.PI/2;return f;}
function ring(g,c,r=.96,width=.024){let o=mesh(g,new THREE.TorusGeometry(r,width,8,68),basic(c,.8,{blending:THREE.AdditiveBlending}),[0,.02,0]);o.rotation.x=-Math.PI/2;return o;}
function line(g,pts,c,alpha=1){const geo=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));const m=new THREE.LineBasicMaterial({color:c,transparent:alpha<1,opacity:alpha});const result=new THREE.Line(geo,m);g.add(result);return result;}
function cloud(g,r,n,sz,colors,flat=false){
  const geom=flat?new THREE.TetrahedronGeometry(1):new THREE.IcosahedronGeometry(1,1);
  const sprites=[];for(let i=0;i<n;i++){const range=colors[i%colors.length];const o=mesh(g,geom,std(range,{flatShading:true,transparent:true,opacity:.79,depthWrite:false}));o.scale.setScalar(sz*(.45+r()*1.2));sprites.push([o,r(),r(),r(),r()]);}return sprites;
}
function lampHalo(g,color,scale=1,depth=true) {
 const mat=new THREE.ShaderMaterial({uniforms:{h:{value:new THREE.Color(color)},gain:{value:.7}},transparent:true,depthWrite:false,depthTest:depth,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec2 v; uniform vec3 h; uniform float gain; void main(){vec2 q=v-0.5; float a=exp(-length(q)*length(q)*14.)*(1.-smoothstep(.21,.49,length(q)));gl_FragColor=vec4(h,a*gain);}'});
 return mesh(g,new THREE.PlaneGeometry(scale,scale),mat);
}
const setup={
 AT811(g,r){floor(g,'#203955');const rocks=new THREE.Group();g.add(rocks);
   for(let i=0;i<20;i++){let x=r()*5-2.5,z=r()*4-2;let o=mesh(rocks,new THREE.DodecahedronGeometry(.16+r()*.39,0),std(i%3?'#365b62':'#67765c'),[x,.05,z]);o.scale.y=.66;}
   const scan=new THREE.Group();g.add(scan);const fan=mesh(scan,new THREE.PlaneGeometry(4.3,2.5),basic('#38e8dd',.15,{side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),[0,1.25,0]);
   line(scan,[[-2.12,.06,0],[2.12,.06,0]],'#83fff5');line(scan,[[-2.12,0,0],[-2.12,2.5,0],[2.12,2.5,0],[2.12,0,0]],'#52ebea',.48);
   const unit=mesh(g,new THREE.BoxGeometry(.55,.29,.6),std('#b49d45'),[-2.1,2.65,0]);const aperture=mesh(unit,new THREE.SphereGeometry(.16,12,8),basic('#92fffb'),[.05,-.15,.26]);
   return t=>{scan.position.z=Math.sin(t*2)*1.45;unit.position.z=scan.position.z;fan.material.opacity=.12+.055*Math.sin(t*7);aperture.scale.setScalar(.90+.12*Math.cos(t*9));};},
 AT812(g,r){floor(g,'#46483c');const cloudP=cloud(g,r,82,.14,['#977549','#b59366','#675946']);const rr=ring(g,'#b29f67',1,.025);
   for(let i=0;i<11;i++)mesh(g,new THREE.DodecahedronGeometry(.15+r()*.115,0),std('#4c514d'),[Math.cos(i)*2.2,-.03,Math.sin(i)*2.1]);
   const weight=mesh(g,new THREE.CylinderGeometry(.27,.34,.27,9),std('#565452'),[0,.14,0]);
   return t=>{const u=ease(t/2.4),e=ease(t*1.9);weight.position.y=.12+.47*Math.max(0,1-3*t);rr.scale.setScalar(.45+2.4*u);rr.material.opacity=(1-u)*.34;
     for(const [o,a,b,c,d] of cloudP){const phi=TAU*a,rad=(.11+2.2*e)*(.2+.8*b);o.position.set(rad*Math.cos(phi),.06+(c*.33+.64)*(1-0.38*u)*Math.sin(e*Math.PI*.56)*d,rad*Math.sin(phi));o.material.opacity=.42*(1-u)**1.25;}};},
 AT813(g,r){floor(g,'#135874');
   const boat=mesh(g,new THREE.ConeGeometry(.64,1.7,7),std('#683e35'),[0,.08,-.52]);boat.rotation.x=Math.PI/2;boat.scale.y=.85;
   const froth=cloud(g,r,78,.08,['#b6dddc','#e8f8ec','#55a6bd']);
   let heels=[];for(let s of [-1,1]){let curve=line(g,Array.from({length:23},(_,i)=>[s*(.35+i*.075),.02,-.7+i*.16]),'#b5edee',.53);heels.push(curve);}
   return t=>{boat.position.x=.12*Math.sin(2*t);for(let j=0;j<froth.length;j++){const [o,a,b,c,d]=froth[j],u=mod(a+t*(.28+b*.9),1),s=j%2?1:-1;o.position.set(s*(.31+u*(1.35+b*.47)),.016+.18*(1-u)*c+Math.sin(t*5+j)*.047,-.61+u*3.85);o.scale.y=o.scale.x*(.35+d*.33);o.material.opacity=.9*(1-u);}};},
 AT814(g,r){floor(g,'#20445b'); const crateMat=std('#513e36');
   for(let i=0;i<6;i++){const plank=mesh(g,new THREE.BoxGeometry(2,.13,.3),crateMat,[0,-.02,(i-3)*.34]);plank.rotation.z=.09*(i-2);}
   const geo=new THREE.SphereGeometry(.12,14,10), bubbleMat=std('#90ebf2',{metalness:.2,roughness:.09,transparent:true,opacity:.63,depthWrite:false});
   const dummy=[];for(let i=0;i<40;i++){const bubble=mesh(g,geo,bubbleMat.clone());dummy.push([bubble,r(),r(),r()]);}
   const ripple=ring(g,'#93e9f4',1,.015);
   return t=>{for(const [o,a,b,c] of dummy){const u=mod(t*.34+a,1);o.position.set((b-.5)*(.4+u*1.4)+.1*Math.sin(u*12+c),u*2.85,(c-.5)*(.42+u));o.scale.setScalar((1.8-u)*(.35+b*1.23));o.material.opacity=.58*Math.sin(Math.PI*ease(u*1.06));}const p=mod(t*.81,1);ripple.position.set(0,2.7,0);ripple.scale.setScalar(.12+.82*p);ripple.material.opacity=(1-p)*.55;};},
 AT815(g,r){floor(g,'#414b51');
   const coins=[];for(let i=0;i<13;i++){const x=(r()-.5)*3.3,z=(r()-.5)*2.2;const co=mesh(g,new THREE.CylinderGeometry(.18+r()*.07,.18+r()*.07,.06,20),std('#b18739',{metalness:.59,roughness:.29}),[x,.02+r()*.23,z]);co.rotation.set(r()*.85,r(),r()*.8);coins.push(co);}
   const spread=[];for(let j=0;j<coins.length;j++){const co=coins[j],lx=lampHalo(g,'#fcb753',.65);lx.position.copy(co.position).add(new THREE.Vector3(0,.13,.03));
     const star=new THREE.Group();g.add(star);star.position.copy(lx.position);const mat=basic('#fff0c4',.72,{side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
     mesh(star,new THREE.PlaneGeometry(.48,.022),mat);mesh(star,new THREE.PlaneGeometry(.024,.48),mat);
     spread.push([lx,star,mat,j]);}
   return t=>{for(const [gl,sp,mat,j] of spread){const a=Math.max(0,Math.sin(t*4+j*.85))**8;gl.material.uniforms.gain.value=.85*a;sp.scale.setScalar(.32+.68*a);sp.rotation.z=t*.8;mat.opacity=.88*a;}};},
 AT816(g,r){floor(g,'#482d2b');const body=std('#966437',{metalness:.25,roughness:.46});
   mesh(g,new THREE.CylinderGeometry(.42,.50,.15,12),body,[0,.15,0]);mesh(g,new THREE.CylinderGeometry(.46,.28,.22,12),body,[0,1.12,0]);for(let i=0;i<6;i++){const a=TAU*i/6;mesh(g,new THREE.CylinderGeometry(.027,.027,.81,6),body,[.37*Math.cos(a),.63,.37*Math.sin(a)]);}
   const flame=mesh(g,new THREE.SphereGeometry(.19,16,10),basic('#ffcb4e'),[0,.58,0]);flame.scale.y=1.7;
   const halo=lampHalo(g,'#ed9543',2.9);halo.position.set(0,.58,.08);
   const pool=lampHalo(g,'#ba693d',3.1);pool.rotation.x=-Math.PI/2;pool.position.set(0,-.156,0);
   const soot=cloud(g,r,26,.036,['#ae875c','#765e53']);
   const light=new THREE.PointLight('#ffa84c',6,5,1.3);light.position.set(0,.57,0);g.add(light);
   return t=>{let a=.90+Math.sin(t*11.5)*.12+Math.sin(t*19.3)*.095;flame.scale.y=1.71*a;flame.position.x=.05*Math.sin(t*12);halo.material.uniforms.gain.value=a*.70;pool.material.uniforms.gain.value=.52*a;light.intensity=a*5.8;
      for(const [o,b,c,d] of soot){const u=mod(b+t*.32,1);o.position.set((c-.5)*u+Math.sin(u*4+t)*.13,1.05+u*1.8,(d-.5)*u);o.material.opacity=.38*(1-u);}};},
 AT817(g,r){floor(g,'#102b47');const markers=[];
   for(let i=0;i<8;i++){const a=TAU*i/8,m=mesh(g,new THREE.TetrahedronGeometry(.1),basic('#55f7df',.50),[1.69*Math.cos(a),-.02,1.69*Math.sin(a)]);markers.push(m);}
   const pings=[ring(g,'#40dbff'),ring(g,'#58fbd5'),ring(g,'#8ef8ff')];
   for(let i=0;i<10;i++)mesh(g,new THREE.IcosahedronGeometry(.11+r()*.12,0),std('#35546b'),[3.3*Math.cos(i),-.01,3.3*Math.sin(i)]);
   const src=mesh(g,new THREE.OctahedronGeometry(.28),basic('#9cfff1'),[0,.16,0]);
   return t=>{for(let i=0;i<3;i++){const u=mod(t*.44+i/3,1);pings[i].scale.setScalar(.17+3.15*u);pings[i].material.opacity=.87*(1-u);}
     src.rotation.y=t*1.7;for(let i=0;i<markers.length;i++){const o=markers[i],a=Math.sin(t*10+i*.22);o.material.opacity=.23+.7*Math.max(0,a)**5;o.position.y=-.02+.34*Math.max(0,a)**3;}};},
 AT818(g,r){floor(g,'#645b41');const pot=mesh(g,new THREE.LatheGeometry([[.35,0],[.50,.10],[.58,.38],[.52,.62],[.30,.78],[.25,.93],[.30,.97],[.38,.94]].map(v=>new THREE.Vector2(...v))),std('#a56b4d',{side:THREE.DoubleSide}),[0,-.07,0]);pot.scale.setScalar(1.63);
   const guard=ring(g,'#efd094',1,.014);guard.scale.setScalar(1.14);guard.material.opacity=.4;
   const grains=cloud(g,r,63,.08,['#a38155','#d0a876','#988b58'],true);
   const brushPivot=new THREE.Group();g.add(brushPivot);const stick=mesh(brushPivot,new THREE.CylinderGeometry(.065,.065,.78,8),std('#694d37'),[0,.42,0]);mesh(brushPivot,new THREE.CylinderGeometry(.108,.134,.20,10),std('#deab66'),[0,-.06,0]);
   return t=>{const x=.74*Math.sin(t*2.1);brushPivot.position.set(x,1.1+.25*Math.abs(x),.78);brushPivot.rotation.z=-.63*Math.sin(t*2.1);
     for(const [o,a,b,c,d] of grains){const u=mod(t*.47+a,1),f=u*(.65+.7*b);o.position.set(x*.54+(c-.55)*(.38+f*2.75),.54+Math.sin(Math.PI*u)*(.35+d*.65),.52+u*.93+b*.35);o.material.opacity=(1-u)**.6*.82;o.rotation.set(t+b,u*4,c);}};},
 AT819(g,r){floor(g,'#293e59');
   const terrain=new THREE.Group();g.add(terrain);for(let i=0;i<12;i++){mesh(terrain,new THREE.DodecahedronGeometry(.31+r()*.28,0),std('#344964'),[(r()-.5)*4,.03,(r()-.5)*2.1]);}
   const mat=new THREE.ShaderMaterial({uniforms:{t:{value:0}},side:THREE.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
   fragmentShader:'varying vec2 v; uniform float t; void main(){vec2 x=(v-.5)*vec2(1.65,1.);x.x+=.07*sin(12.*x.y+2.3*t); x.y+=.076*sin(10.*x.x-1.4*t);float r=length(x);float w=.15+.19*t;float wob=.031*sin(26.*x.x+18.*x.y)+.033*sin(31.*x.y-14.*x.x-t);float d=1.-smoothstep(w*.4,w,r+wob);d*=(1.-smoothstep(.05,.36,r));float veil=d*(.81+.18*sin(8.*x.x+5.*x.y+t));gl_FragColor=vec4(.043+.29*d,.19+.12*d,.39+.24*d,veil);}'});
   const ink=mesh(g,new THREE.PlaneGeometry(5.2,3.75,1,1),mat,[0,.92,.74]);ink.rotation.x=-.12;
   return t=>{mat.uniforms.t.value=mod(t,3);ink.position.x=.20*Math.sin(t*1.4);terrain.rotation.y=Math.cos(t*.4)*.12;};},
 AT820(g,r){floor(g,'#4d4c41');
   let beam=mesh(g,new THREE.BoxGeometry(3.4,.23,.27),std('#594435'),[0,.15,-.67]);beam.rotation.y=.26;
   const parts=[];for(let i=0;i<18;i++){const w=.28+r()*.69,h=.082+r()*.11,depth=.11+r()*.21;const o=mesh(g,new THREE.BoxGeometry(w,h,depth),std(['#755945','#937354','#593e2e'][i%3],{flatShading:true}));parts.push([o,i,r(),r(),r()]);}
   return t=>{for(const [o,i,a,b,c] of parts){const u=ease((t-.38-a*.42)/1.75),x=(i%6-2.5)*.52,z=(Math.floor(i/6)-1)*.27,drift=(b-.5)*(1.4+c*.9)*u;o.position.set(x+drift,.41*Math.pow(1-u,1.8)+Math.sin(Math.PI*u)*.51*(.3+a)+.012,z+(c-.5)*(1.65+a)*u);o.rotation.set(u*(2*a-.92),u*2.4*b,u*(1.3*c-.38));}beam.rotation.z=.059*Math.sin(t*5)*Math.exp(-t);};},
};
/** buildTreasureVFX(id,{withStand:true}) returns independent Group, and update(seconds).
 * Layer into any Cine3D Three.js scene; caller controls the camera, transforms and lighting.
 */
export function buildTreasureVFX(id,{withStand=true}={}){
 if(!Object.hasOwn(setup,id))throw Error('Unknown FX '+id);
 const group=new THREE.Group(), random=rng(0xf220+Number(id.slice(2)));
 group.name=id;
 const f=setup[id](group,random);
 if(!withStand){for(const child of [...group.children])if(child.geometry?.type==='CircleGeometry')group.remove(child);}
 function update(t){if(!Number.isFinite(t)||t<0)throw Error('Expected finite elapsed seconds >= 0');f(t);}
 update(0);
 return {group,update,background:new THREE.Color(descriptors[id].color),camera:{position:[4.35,3.44,5.3],target:[0,.94,0]}};
}
