// Original procedural ship study meshes. Y up; +X forward; working scale ≈ metres.
// Draft dimensions are illustrative and must not be read as documented vessel dimensions.
const designs = {
 PT801:{kind:'english-merchant',L:39,B:9.8,D:5.0,F:1.15,A:2.65,rig:'merchant',masts:[[-.27,13],[-.02,19],[.24,15]],bands:3,cargo:3},
 PT802:{kind:'open-cargo-study',L:29,B:10.9,D:4.9,F:.75,A:1.25,rig:'none',cut:true,cargo:14,bands:2},
 PT803:{kind:'storm-break',L:39,B:9.8,D:5,F:1.15,A:2.65,rig:'merchant',masts:[[-.27,13],[-.02,19],[.24,15]],bands:3,cargo:6,state:'damaged'},
 PT804:{kind:'portuguese-nau',L:43,B:14.6,D:7.4,F:3,A:5.2,rig:'nau',masts:[[-.29,16],[-.05,26],[.27,21]],bands:4,cargo:1},
 PT805:{kind:'nau-stern-collapse',L:32,B:14.6,D:7.4,F:2.4,A:5.2,rig:'nau',masts:[[-.29,16],[-.05,26],[.27,21]],bands:2,cargo:5,state:'wreck',profile:'stern'},
 PT806:{kind:'carreira-escort',L:31,B:8.1,D:4.8,F:1.85,A:2,rig:'caravel',masts:[[-.26,13],[.03,16],[.30,14]],bands:2,cargo:1},
 PT807:{kind:'indian-ocean-prize',L:49,B:13.8,D:6.45,F:1.8,A:4,rig:'prize',masts:[[-.26,18],[-.02,24],[.26,20]],bands:3,cargo:2},
 PT808:{kind:'pirate-snow',L:26,B:6.25,D:3.55,F:.9,A:1.2,rig:'snow',masts:[[-.06,15],[.25,12]],bands:2,cargo:2},
 PT809:{kind:'ships-longboat',L:9.7,B:2.45,D:1.2,F:.34,A:.24,rig:'oars',masts:[],bands:0,cargo:0,open:true},
 PT810:{kind:'spanish-flota-nao',L:42,B:12.3,D:6.2,F:2.55,A:3.95,rig:'flota',masts:[[-.27,15],[-.035,24],[.25,18.5]],bands:4,cargo:4},
 PT811:{kind:'archaeology-rib-field',L:31,B:10.2,D:5.8,F:.7,A:1.1,rig:'none',masts:[],bands:0,cargo:7,state:'wreck',profile:'ribs'},
 PT812:{kind:'flota-supply-sloop',L:21.7,B:6.1,D:3.45,F:.45,A:.8,rig:'packet',masts:[[-.22,11.5],[.12,14.7]],bands:1,cargo:4},
 PT813:{kind:'la-concorde-refit',L:36,B:9.35,D:5.05,F:1.12,A:2.5,rig:'refit',masts:[[-.285,14],[-.045,21],[.22,18.5]],bands:3,cargo:3},
 PT814:{kind:'low-keel-site-study',L:28,B:8.6,D:4.6,F:.35,A:.6,rig:'none',masts:[],bands:0,cargo:3,state:'wreck',profile:'scour'},
 PT815:{kind:'adventure-sloop',L:18.7,B:4.8,D:2.6,F:.5,A:.65,rig:'sloop',masts:[[.07,13.8]],bands:1,cargo:2},
};

const hullColors = [0x673e24,0x805034,0x98653e,0x603a24,0x945f39,0x723f28];
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function helpers(T,g) {
 const boxg=new T.BoxGeometry(1,1,1);
 const cylg=new T.CylinderGeometry(1,1,1,10);
 const q=new T.Vector3(0,1,0);
 function mesh(geo,mat,parent=g,name='') { const m=new T.Mesh(geo,mat);m.name=name;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function box(x,y,z,sx,sy,sz,mat,parent=g,name=''){const m=mesh(boxg,mat,parent,name);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m;}
 function link(a,b,r,mat,parent=g,name=''){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);if(v.length()<1e-6)return;const m=mesh(cylg,mat,parent,name);m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(q,v.clone().normalize());m.scale.set(r,v.length(),r);return m;}
 function surf(rows,cols,vertex,mat,parent=g,name='',invert=false){
   const positions=[],tri=[];
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)positions.push(...vertex(i/rows,j/cols));
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;if(invert)tri.push(a,b+1,b,a,a+1,b+1);else tri.push(a,b,b+1,a,b+1,a+1);}
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(tri);geo.computeVertexNormals();
   return mesh(geo,mat,parent,name);
 }
 return {box,link,mesh,surf};
}

const mix=(a,b,t)=>a+(b-a)*t;
function station(d,x){
 const u=x>0?x/(.51*d.L):-x/(.52*d.L);
 const width = x>=0 ? Math.max(.008,Math.pow(Math.max(0,1-u*u),.58)) : mix(d.open ? .07 : .25,1,Math.pow(Math.max(0,1-u*u),.65));
 const deck = (.57*d.D) + (x>=0?d.F:d.A)*Math.pow(u,2.35);
 const keel = -.5*d.D + (.24*d.D)*Math.pow(u,3.3);
 return {width:d.B*.5*width,deck,keel};
}

function profile(d,x,belt,side,rag=0){
 const s=station(d,x);
 const w=(.035+.965*Math.pow(Math.sin(belt*Math.PI*.5),.82))*(1+.08*Math.sin(Math.PI*belt));
 return [x,mix(s.keel,s.deck,belt)+rag,side*w*s.width];
}

function gear(T,d,g,h,m,state,R){
 const {box,link,surf,mesh}=h;
 const deckAt=x=>station(d,x).deck;
 function mast(x,len,n,rig){
   const y=deckAt(x), z=0, r=d.B*.027;
   link([x,y-.12,z],[x-.035*d.L,y+len,z],r,m.dark,g,'mât / mast');
   // Distinct sections for period sail plans, not just fabric/material switches.
   const mizzen=(rig==='nau'||rig==='caravel'||rig==='flota') && n===0;
   const lateen=mizzen || (rig==='caravel'&&n===2);
   const gaff=rig==='sloop'||(rig==='packet'&&n===0);
   if(lateen || gaff){
     const gl=lateen ? .55*d.L : .42*d.L,low=y+len*.35,hi=y+len*.90;
     const points=lateen?[[x-gl*.49,low,-.02],[x+gl*.51,hi,.1],[x-gl*.39,y+len*.08,.18]]:[[x,hi,.01],[x-gl*.82,hi-len*.20,.12],[x-gl*.72,y+len*.20,.05],[x,y+len*.25,.02]];
     link(points[0],points[1],r*.41,m.dark,g,'diagonal yard');
     if(gaff)link(points[2],points[3],r*.40,m.dark,g,'boom');
     surf(15,13,(u,v)=>{const p=points, a=lateen?p[2]:p[3],b=p[2];const w=.17*d.B*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);return [mix(mix(p[0][0],p[1][0],v),mix(a[0],b[0],v),u),mix(mix(p[0][1],p[1][1],v),mix(a[1],b[1],v),u),w+.04];},m.sail,g,lateen?'lateen canvas':'gaff canvas');
   } else {
     const t=(rig==='nau'||rig==='flota')?2:(d.L>30?3:2);
     for(let k=0;k<t;k++){
       const by=y+len*(.18+k*.22), ht=len*(k===0?.24:.19);
       const hw=d.B*(.60-k*.115)*(n===1 ? 1.07 : .90);
       const ox=x-.025*d.L;
       link([ox,by+ht,-hw],[ox,by+ht,hw],r*.39,m.dark,g,'square yard');
       surf(13,18,(u,v)=>{const z=(2*v-1)*hw*(.84+.16*u),bulge=Math.sin(Math.PI*u)*Math.cos((v-.5)*Math.PI);return [ox + (.15*d.B)*bulge,by+ht*u+(.66*(1-u))*Math.sin(v*Math.PI),z];},m.sail,g,'square course');
       for(let j of [-1,1])link([ox,by+ht,hw*j],[x-r,Math.min(y+len-.1,by+ht+len*.12),0],.024,m.rope,g,'yard lift');
     }
     box(x-.02*d.L,y+len*.68,0,.085*d.L,.17,.23*d.B,m.dark,g,'mast top');
   }
   // A snow has a square-rigged mainmast and a separate slim trysail mast.
   if(rig==='snow'&&n===0){
     const tx=x-d.B*.20, t0=y+len*.13, t1=y+len*.66, reach=d.L*.21;
     link([tx,y,0],[tx,t1+.4,0],r*.40,m.dark,g,'snow trysail staff');
     link([tx,t1,0],[tx-reach,t1-len*.14,0],r*.24,m.dark,g,'trysail gaff');
     surf(11,14,(u,v)=>{
       const upper=t1-v*len*.14, lower=t0+v*len*.06;
       return [tx-reach*v*(1-u*.23),mix(upper,lower,u),.14*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)];
     },m.sail,g,'snow trysail canvas');
   }
   for(const s of [-1,1])for(const i of [-1,0,1]){
     const b=[x-i*.067*d.L,y+.15,s*d.B*.38],a=[x-len*.015,y+len*.66,0];
     link(a,b,.024,m.rope,g,'shroud');
     if(i===0)for(let k=1;k<5;k++){
      const yk=mix(y,a[1],k*.15),zk=mix(b[2],a[2],k*.15);
      link([x-.054*d.L,yk,zk],[x+.054*d.L,yk,zk],.015,m.rope,g,'ratline');
     }
   }
   return [x-len*.02,y+len,0];
 }
 if(d.rig==='oars' && state!=='wreck'){
   for(const x of [-.31,-.16,-.01,.15,.31]){
     const px=d.L*x;
     box(px,deckAt(px)-d.D*.32,0,.13,d.D*.13,d.B*.75,m.deck,g,'thwart');
     if(x<.3 && x>-.3)for(const s of [-1,1]){
       const a=[px,deckAt(px)-.15,s*.33],b=[px-.41,deckAt(px)-.51,s*d.B*.95];
       link(a,b,.041,m.dark,g,'oar shaft');
       const paddle=box(b[0]-.14,b[1],b[2]+s*.17,.40,.085,.60,m.deck,g,'oar blade');
       paddle.rotation.y=s*.20;
     }
   }
 } else if(state!=='wreck'&&d.masts?.length) {
   const ends=[];
   for(let n=0;n<d.masts.length;n++){
    const [x,len]=d.masts[n];
    if(state==='damaged' && n===1){
     const b=[x*d.L,deckAt(x*d.L),0];
     link(b,[b[0]+2.2,b[1]+len*.33,6.1],d.B*.032,m.damaged,g,'snapped main mast');
     continue;
    }
    ends.push(mast(x*d.L,len*(state==='damaged' ? .84 : 1),n,d.rig));
   }
   for(let i=1;i<ends.length;i++)link(ends[i-1],ends[i],.032,m.rope,g,'mast stay');
   const x=d.L*.43,y=deckAt(x),bx=d.L*.64,by=y+d.L*.13;
   link([x,y,0],[bx,by,0],d.B*.024,m.dark,g,'bowsprit');
   if(ends.length)link(ends.at(-1),[bx,by,0],.042,m.rope,g,'forestay');
   if(d.rig==='sloop'||d.rig==='snow'||d.rig==='refit') {
    const [ax,ay]=ends.at(-1);
    surf(10,15,(u,v)=>[mix(mix(ax,bx,v),ax+.02*d.L,u),mix(mix(ay,by,v),y+.8,u),.24*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)],m.sail,g,'forward stay sail');
   }
 }
}

function cargo(T,d,g,h,m,R,exposed) {
 const c = new T.CylinderGeometry(.5,.5,1,16);
 const {box,mesh}=h;
 for(let i=0;i<d.cargo;i++){
   const x=(R()-.5)*d.L*.49,z=(R()-.5)*d.B*.60, y=exposed?(d.state==='wreck'?-.31*d.D:.05*d.D):station(d,x).deck+.34;
   const a=.46+R()*.64;
   if(i%3!==1) {
    const b=mesh(c,i%2===0?m.dark:m.damaged,g,'shipping barrel');
    b.scale.set(a,a*1.14,a);b.position.set(x,y+a*.42,z);
    for(const gy of [-.27,.27]){
      const rim=mesh(c,m.iron,g,'barrel hoop');rim.scale.set(a*1.025,a*.09,a*1.025);rim.position.set(x,b.position.y+gy*a,z);
    }
   } else {
    const b=box(x,y+a*.30,z,a*1.15,a*.68,a*.85,m.deck,g,'planked cargo crate');
    b.rotation.y=R()*1.2;
    for(const dx of [-.32,.32])box(dx*a,.51,0,.12,.10,1.10,m.dark,b,'crate band');
   }
 }
}
function hull(T,d,g,h,m,R,state) {
 const {box,link,surf}=h,dry=state!=='wreck',left=d.L*-.498,right=d.L*.506;
 const ribbed=state==='wreck'&&d.profile==='ribs',scour=state==='wreck'&&d.profile==='scour';
 const strips= dry?11:8;
 // Generalized loft: separate bands of timber follow the body stations.
 for(const side of [-1,1])for(let j=0;j<strips;j++){
    if(d.cut&&side===1&&j>=4) continue;
    if(ribbed&&j>=3) continue;
    if(scour&&j>=2) continue;
    const bottom=j/strips,top=(j+.982)/strips;
    let spans=[[left,right]];
    if(!dry)spans=d.profile==='stern'&&j>=4?[[left,-d.L*.14]]:[[left,-d.L*(.08+j*.02)],[d.L*(.02+j*.035),right]];
    if(state==='damaged'&&side===1&&j>=5)spans=[[left,-d.L*.08],[d.L*.14,right]];
    for(const [a,b] of spans){
     const endJitter=(dry&&state!=='damaged')?0:.043*d.D*Math.sin(j*11.4);
     surf(20,1,(u,v)=>{let x=mix(a,b,u)+endJitter*Math.sin(v*Math.PI)*Math.sin(u*17.3);const rag=(!dry&&j>1)?Math.sin(u*28+j)*.031*d.D:0;return profile(d,x,mix(bottom,top,v),side,rag);},dry?m.hull[j%m.hull.length]:m.wreck[j%m.wreck.length],g,'hull strake');
    }
 }
 if(dry&&!d.open&&!d.cut){
    surf(28,15,(u,v)=>{const x=mix(left,right,u),s=station(d,x);return [x,s.deck+.035,(v*2-1)*s.width];},m.deck,g,'cambered weather deck');
    for(let j=-5;j<=5;j++){
      const k=j/5.25;
      let p=null;
      for(let i=0;i<=16;i++){
        const x=mix(left,right,i/16),s=station(d,x),c=[x,s.deck+.052,k*s.width];
        if(p)link(p,c,.023,m.dark,g,'deck plank seam');
        p=c;
      }
    }
    for(const v of [-1,1]){
      let before=null;
      for(let i=0;i<=19;i++){
        const x=mix(left,right,i/19),s=station(d,x),a=[x,s.deck+.19,v*s.width*.985];
        if(before && !(state==='damaged'&&v===1&&i>=8&&i<=12))link(before,a,.083,m.dark,g,'cap rail');
        if(i%2===0)link([x,s.deck,v*s.width*.985],a,.064,m.dark,g,'stanchion');
        before=a;
      }
    }
    const aftH=Math.max(.36,d.A*(d.rig==='nau' ? .57 : .42)), aftX=-d.L*.347;
    const y=station(d,aftX).deck;
    box(aftX,y+aftH*.42,0,.17*d.L,aftH,.67*d.B,m.damaged,g,'stern cabin');
    const cover=box(aftX,y+aftH*.96,0,.18*d.L,.18,.73*d.B,m.deck,g,'upper stern deck');
    cover.rotation.z=-.19;
    for(let i=0;i<5;i++)box(aftX-d.L*.086,y+aftH*.48,(i-2)*d.B*.104,.14,.25*d.D,.082*d.B,m.window,g,'stern light');
    for(let i=0;i<d.bands;i++)box(aftX-d.L*.09,y+aftH*.16+i*.19,0,.19,.075,d.B*.66,m.trim,g,'stern moulding');
    for(let i=0;i<d.bands;i++) {
     const x=d.L*.36,y=station(d,x).deck+i*.13;
     box(x,y+.14,0,.095*d.L,.10,.46*d.B,m.deck,g,'foredeck terrace');
    }
    const rudder=box(-d.L*.497,-d.D*.21,0,.055*d.L,d.D*.94,.15,m.dark,g,'sternpost rudder');rudder.rotation.z=-.13;
 } else {
   const num=d.open?15:23;
   for(let i=1;i<=num;i++){
     const x=mix(left,right,i/(num+1)), s=station(d,x);
     if(!dry&&d.profile==='stern'&&i>13)continue;
     let p=profile(d,x,0,-1);
     for(let k=1;k<=16;k++){
      const a=(k-8)/8, belt=Math.abs(a)*(dry?.965:Math.min(.96,.32+R()*.6));
      const next=profile(d,x,belt,a<0?-1:1);
      link(p,next,d.B*(d.open ? .016 : .026),dry?m.dark:m.wreck[i%m.wreck.length],g,'open oak frame / rib');
      p=next;
     }
     if(d.cut &&i%3===0)box(x,s.keel+.29,0,.11*d.L,.13,s.width*1.29,m.deck,g,'hold floorboard');
   }
   if(!dry){
    const sprawling=d.profile==='scour'?23:13;
    for(let i=0;i<sprawling;i++){
      const x=(R()-.5)*d.L,z=(R()-.5)*d.B*1.6,y=station(d,x).keel+.18*(R()-.5);
      const o=box(x,y,z,(.06+R()*.15)*d.L,.16,(.09+R()*.09)*d.B,m.wreck[i%3],g,'detached hull timber');
      o.rotation.set(.28*R(),R()*Math.PI,(R()-.5)*.48);
    }
   }
 }
 // Two structural wales per side, shortened for wrecks.
 if(dry&&!d.open&&!d.cut)for(const side of [-1,1])for(const t of [.64,.88]){
   let p=null;
   for(let i=0;i<=24;i++){
     const x=mix(left,right,i/24),a=profile(d,x,t,side);a[2]+=side*.045;
     if(p&&!(state==='damaged'&&side===1&&i>8&&i<17))link(p,a,.097,m.dark,g,'longitudinal wale');
     p=a;
   }
 }
}
export function build(THREE,id,variant){
 const d=designs[id];
 if(!d)throw new RangeError('Unknown ocean treasure ship: '+id);
 const state=variant??d.state??'intact';
 if(!['intact','damaged','wreck'].includes(state))throw new RangeError('Unknown hull condition: '+state);
 const T=THREE,g = new T.Group(), h=helpers(T,g), R=rand(+id.slice(2));
 const C=(color,roughness=.84,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const m={
 hull:hullColors.map(x=>C(x)),deck:C(0xa4784d),dark:C(0x472d1d),rope:C(0x78624b), damaged:C(0x6e452c),
 window:C(0x244352,.39,.04),iron:C(0x42474a,.65,.4),trim:C(d.rig==='nau'?0xb98437:0x977650,.63,.15),
 sail:C(state==='damaged'?0xb1a089:0xd3c8a9,.94),wreck:[C(0x4b5342),C(0x576752),C(0x665c42)]
 };
 g.name=id+' '+d.kind+' · CGI illustrative';
 hull(T,d,g,h,m,R,state);
 cargo(T,{...d,state},g,h,m,R,!!d.cut||state==='wreck');
 gear(T,d,g,h,m,state,R);
 // A presentation rig's gentle roll, not hydrodynamics. It leaves world position unchanged.
 g.userData={id,units:'m (illustrative working scale)',condition:state,
   attribution:'original procedural geometry; citations are evidence/reference only',
   evidence:'CGI minh họa, không phải bản sao khảo cổ',
   pose(t) { g.rotation.x = state==='wreck' ? (d.profile==='stern' ? .22 : .07) : d.cut ? 0 : (.045*Math.sin(t*1.2)+(state==='damaged' ? .16 : 0)); }
 };
 g.userData.pose(0);
 return g;
}

export function pose(THREE,object,id,t){
 if(object.userData.id!==id || !Number.isFinite(t))throw new TypeError('invalid ship pose');
 object.userData.pose?.(t);
}
export const ids=Object.freeze(Object.keys(designs));
