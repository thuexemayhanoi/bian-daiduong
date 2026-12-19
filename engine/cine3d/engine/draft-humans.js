// First-pass original maritime silhouettes. Human features intentionally anonymous.
// +Y up; +Z front. Poses are direct functions of time, not pose deltas.
import * as T from 'three';
const v=(x,y,z)=>new T.Vector3(x,y,z);
const geom={
 sphere:new T.SphereGeometry(1,16,10), box:new T.BoxGeometry(1,1,1), cyl:new T.CylinderGeometry(1,1,1,16),
 cone:new T.ConeGeometry(1,1,16), ring:new T.TorusGeometry(1,.12,6,24)
};
const finish=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const specs={
 NG001:{style:'diver',top:0x193b48,lower:0x223342,trim:0xe6b740,skin:0x344b54,water:true},
 NG002:{style:'science',top:0x719cad,lower:0x283e55,trim:0xc88637,skin:0x887969,pose:'clipboard'},
 NG003:{style:'sail',top:0xaaa282,lower:0x577085,trim:0xab5c40,skin:0x76604b,pose:'heave'},
 NG004:{style:'captain',top:0x283d58,lower:0x8c846d,trim:0xd0ab62,skin:0x736158,pose:'spyglass'},
 NG005:{style:'fisher',top:0x40596e,lower:0x38445a,trim:0xc8ac71,skin:0x876f58,pose:'basket'},
 NG006:{style:'crew',top:0xc96e33,lower:0xa65f40,trim:0xe8c280,skin:0x76736d,pose:'panel'},
 NG007:{style:'archaeology',top:0x383353,lower:0x263b53,trim:0xcd9c46,skin:0x415565,water:true,pose:'survey'},
 NG008:{style:'deck',top:0x213b59,lower:0x233449,trim:0xdae1df,skin:0x887664,pose:'lookout'},
 NG009:{style:'citizen',top:0xcbbd95,lower:0xa88e6b,trim:0xaf674c,skin:0x7d6954,pose:'jar'},
 NG010:{style:'legend',top:0x437687,lower:0x316e70,trim:0x67a6a7,skin:0x697b72,water:true,pose:'tail'}
};
function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
function mesh(p,kind,m,at,scale,rx=0,ry=0,rz=0){
 const o=new T.Mesh(geom[kind]??kind,m);o.position.set(...at);o.scale.set(...scale);o.rotation.set(rx,ry,rz);
 o.castShadow=true;o.receiveShadow=true;p.add(o);return o;
}
const ball=(p,m,at,scale)=>mesh(p,'sphere',m,at,scale);
const box=(p,m,at,scale,rx,ry,rz)=>mesh(p,'box',m,at,scale,rx,ry,rz);
const tube=(p,m,at,scale,rx,ry,rz)=>mesh(p,'cyl',m,at,scale,rx,ry,rz);
function capsule(p,m,r,l,x=1,z=1,offset=0){
 return mesh(p,new T.CapsuleGeometry(r,Math.max(.001,l-2*r),4,8),m,[0,-l*.5+offset,0],[x,1,z]);
}
function lathe(p,m,points,at){
 return mesh(p,new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),20),m,at,[1,1,1]);
}
function line(p,m,ps,r=.009){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(a=>v(...a))),12,r,6,false),m,[0,0,0],[1,1,1]);
}
function wedge(p,m,points,at,rx=0){
 const s=new T.Shape();s.moveTo(...points[0]);points.slice(1).forEach(q=>s.lineTo(...q));s.closePath();
 return mesh(p,new T.ExtrudeGeometry(s,{depth:.021,bevelEnabled:false}),m,at,[1,1,1],rx);
}
function roundBrim(h,trim,dark,w=.14){
 tube(h,dark,[0,.111,0],[w,.027,w*.89]);
 tube(h,trim,[0,.140,-.009],[w*.77,.046,w*.69]);
}
function tank(r,shell,light,dark){
 const q=group(r,0,.29,-.172);
 capsule(q,shell,.074,.47,.95,1,.235);
 tube(q,dark,[0,.231,0],[.057,.018,.057]);
 tube(q,light,[0,.263,0],[.031,.039,.031]);
 for(const y of [-.12,.12])tube(q,dark,[0,y,0],[.077,.022,.077]);
}
function scuba(r,h,pal,arch){
 const {top,low,dark,trim,glass,metal}=pal;
 tank(r,metal,trim,dark);
 for(const s of [-1,1]){
   box(r,low,[s*.087,.234,.126],[.046,.363,.023],0,0,-s*.09);
   ball(r,trim,[s*.138,.093,.115],[.055,.112,.043]);
 }
 box(r,dark,[0,.05,.124],[.345,.037,.045]);
 ball(h,dark,[0,.009,.089],[.105,.049,.038]);
 ball(h,glass,[0,.013,.116],[.086,.034,.018]);
 ball(h,metal,[0,-.054,.097],[.051,.032,.021]);
 line(r,dark,[[.03,.57,-.19],[.154,.591,-.051],[.155,.541,.086],[.07,.507,.079],[0,.502,.092]],.013);
 if(arch)box(r,trim,[0,.02,.12],[.082,.061,.03]);
}
function addSmallJar(p,pal){
 const q=group(p,.001,-.021,.063);
 lathe(q,pal.trim,[[0,0],[.048,.012],[.074,.073],[.066,.111],[.029,.161],[.039,.182],[0,.19]],[0,-.102,.023]);
 for(const s of [-1,1])line(q,pal.trim,[[s*.028,.076,.03],[s*.069,.057,.03],[s*.070,.014,.03],[s*.063,.005,.03]],.009);
}
function held(r,l,pal,s,cfg){
 const {trim,metal,dark,paper}=pal;
 if(cfg.pose==='clipboard'||cfg.pose==='survey'){
   box(r,dark,[0,-.05,.051],[.146,.204,.016],-.23);
   box(r,paper,[0,-.053,.065],[.115,.168,.008],-.23);
   box(r,metal,[0,.041,.063],[.067,.023,.015],-.23);
   for(let i=0;i<4;i++)box(r,trim,[0,-.023-i*.027,.076-i*.007],[.07,.003,.004],-.23);
   if(cfg.pose==='survey'){
     box(l,trim,[0,-.028,.041],[.075,.057,.046]);
     tube(l,metal,[0,-.031,.068],[.034,.039,.034],Math.PI*.5);
     ball(l,dark,[0,-.031,.091],[.024,.023,.009]);
   }
 }else if(cfg.pose==='spyglass'){
   const q=group(r,0,-.012,.067);
   tube(q,dark,[0,0,.055],[.027,.173,.027],Math.PI*.5);
   tube(q,trim,[0,0,.144],[.041,.035,.041],Math.PI*.5);
   tube(q,trim,[0,0,-.035],[.031,.028,.031],Math.PI*.5);
 }else if(cfg.pose==='heave'){
   for(let i=0;i<3;i++)mesh(r,'ring',trim,[0,-.041,.052+i*.018],[.102,.119,.095],Math.PI*.29+i*.11,0,i*.4);
   line(r,trim,[[0,-.028,.075],[.087,-.12,.087],[.111,-.162,.123]],.011);
 }else if(cfg.pose==='basket'){
   const q=group(r,0,-.051,.055);
   lathe(q,trim,[[0,-.12],[.07,-.12],[.12,-.083],[.13,.031],[.106,.035],[.099,-.071],[0,-.081]],[0,0,0]);
   line(q,trim,[[-.12,.027,0],[-.093,.121,0],[0,.165,0],[.093,.121,0],[.12,.027,0]],.012);
   for(let i=0;i<3;i++)tube(q,dark,[0,-.088+i*.049,0],[.101+i*.01,.004,.101+i*.01]);
 }else if(cfg.pose==='jar')addSmallJar(r,pal);
 else if(cfg.pose==='panel'){
   box(r,dark,[0,-.019,.04],[.11,.174,.028],-.2);
   box(r,trim,[0,.026,.054],[.077,.065,.012],-.2);
   for(const x of [-.028,0,.028])ball(r,metal,[x,-.064,.058],[.008,.009,.004]);
 }
}
function apparel(r,h,pal,cfg){
 const {top,low,trim,metal,dark,paper}=pal, s=cfg.style;
 if(cfg.water&&s!=='legend'){scuba(r,h,pal,s==='archaeology');return;}
 if(s==='science'){
   roundBrim(h,low,top,.121);box(h,top,[0,.109,.099],[.158,.021,.113]);
   for(const x of [-.112,.112])box(r,trim,[x,.206,.124],[.055,.302,.022],0,0,-x*.73);
   box(r,trim,[0,.105,.142],[.31,.034,.018]);
 }else if(s==='sail'){
   tube(h,dark,[0,.115,0],[.124,.022,.111]);ball(h,low,[0,.113,-.017],[.109,.048,.095]);
   for(const x of [-.037,.037])box(r,trim,[x,.415,.137],[.044,.11,.019],0,0,-x*3.4);
   box(r,trim,[0,.07,.12],[.282,.045,.017]);
 }else if(s==='captain'){
   tube(h,dark,[0,.124,0],[.142,.023,.129]);
   for(let j=0;j<3;j++){
     const q=group(h,0,.139,0);q.rotation.y=j*Math.PI*2/3;
     ball(q,dark,[0,.003,.088],[.138,.043,.035]);
     box(q,trim,[0,.014,.117],[.189,.008,.01]);
   }
   lathe(r,top,[[0,-.263],[.174,-.263],[.167,-.195],[.134,.095],[0,.095]],[0,0,0]);
   for(const x of [-.144,.144])box(r,trim,[x,.425,0],[.082,.022,.121]);
   for(let j=0;j<5;j++)for(const x of [-.041,.041])ball(r,trim,[x,.33-j*.054,.146],[.014,.014,.008]);
 }else if(s==='fisher'){
   mesh(h,'cone',trim,[0,.151,0],[.202,.124,.193]);
   tube(h,dark,[0,.093,0],[.204,.007,.195]);
   box(r,trim,[0,.08,.121],[.321,.055,.021]);
   box(r,metal,[0,.383,.141],[.153,.052,.018],0,0,.23);
 }else if(s==='crew'){
   roundBrim(h,top,dark,.103);
   box(r,trim,[0,.205,.141],[.015,.345,.01]);
   for(const x of [-.082,.082])box(r,low,[x,.262,.134],[.091,.07,.022]);
 }else if(s==='deck'){
   roundBrim(h,paper,dark,.132);
   tube(h,paper,[0,.12,0],[.127,.029,.115]);
   box(r,trim,[0,.352,-.137],[.243,.161,.021]);
   for(const x of [-.072,.072])box(r,trim,[x,.358,.131],[.043,.145,.021],0,0,-x*5.2);
 }else if(s==='citizen'){
   lathe(r,top,[[0,-.468],[.173,-.468],[.171,-.32],[.148,.155],[0,.155]],[0,0,0]);
   for(const x of [-.097,-.051,0,.051,.097])box(r,low,[x,-.306,.135],[.017,.305,.021],0,0,-x*.7);
   box(r,trim,[0,.09,.123],[.293,.047,.017]);
   box(r,trim,[.054,.275,.138],[.082,.395,.022],0,0,.56);
 }else if(s==='legend'){
   ball(h,low,[0,-.038,-.058],[.111,.154,.072]);
   for(const x of [-.065,.065])ball(h,low,[x,-.112,-.021],[.044,.165,.053]);
   box(r,trim,[0,.071,.132],[.257,.043,.013]);
 }
}
export function buildHumanDraft(def){
 const cfg=specs[def.id];
 if(!cfg)throw new TypeError('Unknown human draft ID: '+def.id);
 const p={
  top:finish(cfg.top),low:finish(cfg.lower),trim:finish(cfg.trim,.69),skin:finish(cfg.skin),
  dark:finish(0x223039),metal:finish(0x88a0a3,.38,.1),glass:finish(0x64bdc0,.31,.12),paper:finish(0xd2ddd7)
 };
 const root=group(new T.Group());root.name=def.id+' anonymous procedural silhouette';
 const body=group(root,0,.918,0),h=group(body,0,.542,0);
 ball(body,p.top,[0,.259,0],[.176,.234,.136]);
 ball(body,p.low,[0,.026,-.007],[.139,.104,.119]);
 tube(body,p.skin,[0,.473,.003],[.055,.112,.059]);
 ball(h,p.skin,[0,.012,.002],[.099,.126,.089]); // featureless: no eyes, mouth or nose
 const arms=[], legs=[], hands=[];
 for(const s of [-1,1]){
   const shoulder=group(body,s*.170,.378,0), elbow=group(shoulder,0,-.275,0),hand=group(elbow,0,-.228,0);
   capsule(shoulder,p.top,.054,.296,1,.95,.009);capsule(elbow,p.top,.039,.237,1,.99,.009);
   ball(hand,cfg.water?p.low:p.skin,[0,-.01,0],[.043,.061,.027]);
   arms.push([shoulder,elbow]);hands.push(hand);
   if(cfg.style!=='legend'){
     const hip=group(body,s*.087,0,-.005),k=group(hip,0,-.403,0),foot=group(k,0,-.384,.005);
     capsule(hip,p.low,.069,.414,1,.99,.01);capsule(k,p.low,.052,.41,.93,.91,.013);
     ball(foot,cfg.style==='citizen'?p.skin:p.dark,[0,-.038,.057],[.06,.051,.108]);
     if(cfg.water)wedge(foot,p.trim,[[-.041,0],[.041,0],[.076,.26],[-.072,.25]],[0,-.055,.1],Math.PI*.5);
     legs.push([hip,k,foot]);
   }
 }
 let tail=[];
 if(cfg.style==='legend'){
   let parent=body,y=-.022;
   for(const [r,l] of [[.142,.37],[.108,.32],[.066,.27]]){
     parent=group(parent,0,y,0);capsule(parent,p.low,r,l,1,.89);
     lathe(parent,p.trim,[[0,-.05],[r*1.01,-.05],[r*1.008,-.027],[0,-.026]],[0,-.062,0]);
     y=-l+.046;tail.push(parent);
   }
   const f=group(parent,0,y,0);tail.push(f);
   for(const s of [-1,1])wedge(f,p.trim,[[0,.048],[s*.14,-.035],[s*.22,-.195],[s*.13,-.16],[s*.048,-.118],[0,-.092]],[0,0,-.013]);
 }
 apparel(body,h,p,cfg);held(hands[1],hands[0],p,1,cfg);
 const update=(t,act='idle')=>{
   const work=act!=='idle'&&act!=='stand';
   const w=Math.sin(t*3.1),f=Math.sin(t*1.8), breathe=Math.sin(t*2.1);
   body.rotation.set(0,.025*f,.017*w);body.position.y=.918+.008*breathe;h.rotation.set(.018*breathe,.07*f,0);
   for(let i=0;i<2;i++){
     const s=i===0?-1:1,[a,e]=arms[i];
     a.rotation.set(-.045+.03*w,0,s*(.095+.021*f));e.rotation.set(-.11-.034*f,0,0);
     if(legs[i]){
       const [hip,k,foot]=legs[i];hip.rotation.set(.018*breathe,0,s*.014);k.rotation.set(.015,0,0);foot.rotation.set(0,0,0);
     }
   }
   tail.forEach((o,i)=>o.rotation.set(.12*Math.sin(t*2.6-i*.55),.12*Math.sin(t*2-i*.55),.05*f));
   if(!work)return;
   if(cfg.water){
     body.rotation.x=cfg.style==='legend'?.94:1.42;body.position.y=.884+.04*breathe;
     h.rotation.x=cfg.style==='legend'?-.24:-.43;
     if(cfg.style==='legend'){
       arms[0][0].rotation.x=-1.58+.14*w;arms[1][0].rotation.x=-1.58-.14*w;
       tail.forEach((o,i)=>o.rotation.x=.39*Math.sin(t*2.8-i*.66));
     }else{
       for(let i=0;i<2;i++){
         const s=i===0?-1:1,[hip,k,foot]=legs[i];
         hip.rotation.x=s*.28*w;k.rotation.x=.32+s*.17*f;foot.rotation.x=-.24;
         arms[i][0].rotation.x=cfg.pose==='survey'?-1.70:-2.08+s*.24*w;
         arms[i][1].rotation.x=cfg.pose==='survey'?-.43:-.35;
       }
     }
     return;
   }
   if(cfg.pose==='clipboard'||cfg.pose==='panel'){
     body.rotation.x=.16;h.rotation.x=.19;arms[1][0].rotation.x=-.55;arms[1][1].rotation.x=-1.02;
     arms[0][0].rotation.x=-.48+.16*w;arms[0][1].rotation.x=-.71;
   }else if(cfg.pose==='heave'){
     body.rotation.x=.18+.12*w;body.rotation.y=.15*f;
     for(let i=0;i<2;i++){arms[i][0].rotation.x=-1.07+.23*w;arms[i][1].rotation.x=-.54+.31*w;legs[i][0].rotation.x=i?.09:-.34;legs[i][1].rotation.x=.31;}
   }else if(cfg.pose==='spyglass'){
     body.rotation.y=.22*f;arms[1][0].rotation.set(-1.20,0,.22);arms[1][1].rotation.x=-1.02;h.rotation.y=.14*f;
   }else if(cfg.pose==='basket'||cfg.pose==='jar'){
     body.rotation.x=.19+.05*w;arms[1][0].rotation.x=-.55;arms[1][1].rotation.x=-.7;
     arms[0][0].rotation.x=-.6+.15*w;arms[0][1].rotation.x=-.64;legs[0][0].rotation.x=-.21;legs[0][1].rotation.x=.27;
   }else if(cfg.pose==='lookout'){
     body.rotation.y=.27*f;h.rotation.y=.25*f;arms[1][0].rotation.set(-.93,0,.33);arms[1][1].rotation.x=-1.23;
   }
 };
 update(0,'idle');
 return {group:root,update};
}
