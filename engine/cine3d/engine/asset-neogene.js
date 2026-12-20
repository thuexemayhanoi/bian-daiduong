import * as T from 'three';
const V=(...p)=>new T.Vector3(...p);
const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.62,...props});
function attach(parent,item,x=0,y=0,z=0){
 item.position.set(x,y,z);parent.add(item);
 item.castShadow=item.receiveShadow=true;return item;
}
const group=(p,...v)=>attach(p,new T.Group(),...v);
const sphere=new T.SphereGeometry(1,20,16);
function bead(p,m,v,scale){
 const b=attach(p,new T.Mesh(sphere,m),...v);
 b.scale.set(...scale);return b;
}
function line(p,m,r,pts){
 const curve=new T.CatmullRomCurve3(pts.map(q=>V(...q)));
 return attach(p,new T.Mesh(new T.TubeGeometry(curve,pts.length*3,r,6,false),m));
}
// Rings follow z for the torso, x or y for paired or median fins.
function loft(parent,sections,map,shade){
 const N=48,positions=[],colors=[],idx=[];
 const rows=sections.length;
 for(let i=0;i<rows;i++)for(let j=0;j<N;j++){
   const a=2*Math.PI*j/N,c=Math.cos(a),s=Math.sin(a);
   positions.push(...map(...sections[i],c,s));
   colors.push(...shade(c,s,i,j).toArray());
   if(i===0)continue;
   const u=(i-1)*N+j,v=(i-1)*N+(j+1)%N;
   idx.push(u,v,u+N,v,v+N,u+N);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 return attach(parent,new T.Mesh(geo,mat('#ffffff',{vertexColors:true,side:T.DoubleSide})));
}
function foil(p,vertical,rows,top,bottom){
 const a=new T.Color(top),b=new T.Color(bottom);
 return loft(p,rows,(span,z,width,thickness,offset,c,s)=>vertical?
   [offset+thickness*s,span,z+width*c]:[span,offset+thickness*s,z+width*c],
   (c,s)=>a.clone().lerp(b,vertical?.12+.15*c:(1-s)*.5));
}
export function neogeneAnimal(whale){
 const g=new T.Group(),body=group(g),tail=group(body,0,0,-.91);
 const dark=mat('#131e23'),silver=mat('#96b2b4'),waterline=mat('#415861');
 const back=whale?'#435763':'#42566a',belly=whale?'#afa990':'#d0d4c8';
 const top=new T.Color(back),under=new T.Color(belly);
 // Total rest span 2.5 units. Head to last gill, exposed dorsal and tail height
 // are illustrative targets for the Cooper et al. reconstruction only.
 const rings=whale?
 [[-1.03,0,0,0],[-.95,.046,.052,0],[-.82,.055,.078,0],[-.68,.076,.102,0],[-.55,.104,.127,0],
 [-.35,.157,.168,.01],[-.13,.195,.191,.02],[.12,.217,.206,.025],[.35,.219,.207,.029],
 [.47,.215,.193,.029],[.62,.195,.163,.024],[.79,.168,.126,.012],[.92,.134,.098,.009],
 [1.04,.086,.071,.005],[1.086,.042,.045,.003],[1.1,0,0,0]]:
 [[-1.04,0,0,0],[-.96,.041,.049,0],[-.81,.053,.063,0],[-.67,.071,.085,0],[-.53,.096,.111,0],
 [-.35,.13,.146,.004],[-.17,.164,.181,.011],[0,.185,.204,.015],[.19,.199,.218,.016],
 [.38,.193,.214,.016],[.56,.172,.184,.019],[.71,.148,.145,.02],[.83,.117,.104,.022],
 [.94,.082,.07,.022],[1.025,.051,.045,.022],[1.079,.027,.023,.022],[1.10,0,0,.022]];
 const section=(z)=>{
   const i=rings.findIndex(q=>q[0]>=z);
   const a=rings[i-1],b=rings[i];
   return a.map((v,j)=>v+(b[j]-v)*(z-a[0])/(b[0]-a[0]));
 };
 const point=(side,z,f)=>{
   const [,w,h,y]=section(z);
   return [side*w*Math.sqrt(1-f*f),y+f*h,z];
 };
 loft(body,rings,(z,w,h,y,c,s)=>[w*c,y+h*s,z],(c,s,i,j)=>{
   const border=(whale?-.64:-.41)+.067*Math.sin(i*1.96+j*.13);
   const mix=T.MathUtils.smoothstep(border-s,-.23,.20);
   return top.clone().multiplyScalar(1.16-.32*s+.075*Math.sin(31*i+3*j)).lerp(under,mix);
 }).name='torso';
 const fins=[];
 if(whale){
   // A low, pale chin continuous with the rostrum instead of the old separate lower jaw.
   const folds=mat('#ada892');
   for(const s of [-1,1])line(body,folds,.006,[[.55,-.46],[.62,-.51],[.79,-.5],[.92,-.43],[1.04,-.33],[1.086,-.24],[1.1,0]].map(([z,f])=>point(s,z,f)));
 }
 for(const s of [-1,1]){
   const side=(z,h)=>point(s,z,h);
   const eye=side(whale?.613:.805,whale?-.05:.09);
   bead(body,waterline,eye,[.014,.024,.027]);
   bead(body,dark,[eye[0]+s*.006,eye[1],eye[2]],[.014,.018,.02]);
   bead(body,silver,[eye[0]+s*.018,eye[1]+.006,eye[2]+.004],[.002,.003,.004]);
   const fin=group(body,s*(whale?.178:.151),whale?-.058:-.071,whale?.365:.31);fins.push(fin);
   const profile=whale?
    [[0,0,.104,.033,0],[.059,-.023,.093,.027,-.045],[.131,-.092,.072,.02,-.099],
     [.182,-.17,.052,.015,-.136],[.204,-.235,.025,.008,-.155],[.21,-.262,0,0,-.16]]:
    [[0,0,.129,.036,0],[.094,-.044,.101,.03,-.027],[.204,-.135,.081,.021,-.061],
     [.307,-.22,.055,.013,-.099],[.384,-.278,.028,.008,-.107],[.43,-.314,0,0,-.097]];
   foil(fin,false,profile.map(([x,...v])=>[s*x,...v]),back,belly);
   if(whale){
     foil(tail,false,[[0,-.137,.138,.034,0],[s*.1,-.198,.126,.026,0],
       [s*.195,-.245,.107,.022,.014],[s*.31,-.366,.075,.014,.018],[s*.41,-.471,.038,.008,.026],
       [s*.454,-.49,0,0,.047]],back,belly);
     line(body,dark,.009,[[.546,-.27],[.62,-.31],[.79,-.27],[.92,-.19],[1.04,-.14],[1.086,-.08],[1.1,0]].map(([z,f])=>side(z,f)));
     for(let i=0;i<24;i++){
       const z=.621+.017*i;
       line(body,silver,.0029,[side(z,-.34),side(z,-.39),side(z+.005,-.455)]);
     }
     for(const f of [.5,.67,.79,.92]){
       line(body,waterline,.0029,[.16,.35,.47,.62,.79,.92,1.04].map(z=>side(z,-f)));
     }
     line(body,dark,.005,[side(.391,.989),side(.423,.976),side(.455,.992)]);
   }else{
     for(let i=0;i<5;i++){
       const z=.38+i*.035;
       line(body,dark,.006,[[z-.008,-.35],[z+.006,-.16],[z+.012,.1],[z,.36],[z-.017,.49]].map(([v,f])=>side(v,f))).name='gill';
     }
     line(body,dark,.008,[[.688,-.29],[.71,-.38],[.83,-.58],[.94,-.76],[.988,-.945],[1,-1]].map(([z,f])=>side(z,f)));
     line(body,dark,.005,[side(.981,-.18),side(.996,-.16),side(1.014,-.23)]);
     foil(body,false,[[s*.065,-.306,.079,.027,-.08],[s*.153,-.357,.07,.017,-.113],
       [s*.188,-.415,.042,.008,-.128],[s*.215,-.485,0,0,-.137]],back,belly);
   }
 }
 if(whale){
   foil(body,true,[[.113,-.4,.158,.039,0],[.158,-.422,.104,.029,0],
     [.201,-.49,.042,.02,0],[.223,-.548,0,0,0]],back,back);
 }else{
   foil(body,true,[[.158,.067,.219,.055,0],[.23,.033,.161,.04,0],[.29,.012,.114,.033,0],
     [.363,-.035,.064,.023,0],[.43,-.097,.031,.012,0],[.46,-.13,0,0,0]],back,back).name='dorsal';
   for(const s of [-1,1]){
     foil(body,true,[[s*.06,-.619,.105,.023,0],[s*.118,-.66,.057,.02,0],[s*.15,-.7,.031,.013,0],[s*.17,-.739,0,0,0]],back,belly);
     foil(tail,true,[[0,-.068,.097,.037,0],[s*.052,-.117,.094,.034,0],[s*.107,-.181,.083,.03,0],
       [s*.182,-.286,.065,.02,0],[s*.238,-.373,.042,.013,0],[s*(s>0?.286:.263),s>0?-.424:-.41,.019,.009,0],
       [s*(s>0?.33:.27),s>0?-.49:-.439,0,0,0]],back,back);
   }
 }
 tail.name='fluke';
 return {group:g,update(t,action){
   if(!Number.isFinite(t))throw Error('Nonfinite pose time');
   const p=t*(whale?2.8:3.4)*(action==='attack_surge'?1.38:1);
   tail.rotation[whale?'x':'y']=(whale?.36:.31)*Math.sin(p-.76);
   body.rotation[whale?'x':'y']=.059*Math.sin(p);
   body.rotation.z=.04*Math.sin(.63*p);
   fins.forEach((f,i)=>f.rotation.z=(i?1:-1)*.094*Math.sin(p+.57));
 }};
}

// A modern lamnid with a narrower peduncle and a distinct white flank margin.
export function whiteShark(){
 const root=new T.Group(),body=group(root),tail=group(body,0,0,-.887);
 const back='#566573',white='#e6e6dd',dark=mat('#101b20'),lip=mat('#574745');
 const rings=[
 [-1,0,0,0],[-.95,.032,.036,0],[-.87,.044,.045,0],[-.78,.049,.055,0],
 [-.64,.065,.075,0],[-.46,.093,.107,0],[-.26,.132,.148,.006],[-.05,.154,.185,.012],
 [.14,.171,.205,.014],[.31,.169,.206,.013],[.48,.158,.184,.009],[.61,.149,.167,.002],
 [.73,.133,.142,0],[.825,.114,.118,.001],[.91,.093,.094,.004],
 [.98,.076,.069,.01],[1.038,.052,.045,.015],[1.085,.023,.023,.02],[1.095,0,0,.023]];
 const grey=new T.Color(back),pale=new T.Color(white);
 loft(body,rings,(z,w,h,y,c,s)=>[w*c,y+h*s,z],(c,s,i,j)=>{
   const edge=-.22+.125*Math.sin(i*1.84)+.04*Math.cos(i*3.7+j*.35);
   return grey.clone().multiplyScalar(1.18-.52*s+.055*Math.cos(i*5+j)).lerp(pale,T.MathUtils.smoothstep(edge-s,-.04,.06));
 }).name='torso';
 const wings=[];
 for(const sign of [-1,1]){
   function surface(z,f){
     const i=rings.findIndex(q=>q[0]>=z),a=rings[i-1],b=rings[i];
     const [,w,h,y]=a.map((v,k)=>T.MathUtils.lerp(v,b[k],(z-a[0])/(b[0]-a[0])));
     return [sign*w*Math.sqrt(1-f*f),h*f+y,z];
   }
   const eye=surface(.833,.11);
   bead(body,mat('#30404c'),eye,[.012,.021,.023]);
   bead(body,dark,[eye[0]+sign*.006,eye[1],eye[2]],[.012,.017,.018]);
   bead(body,mat('#dee6ec'),[eye[0]+sign*.017,eye[1]+.005,.836],[.0016,.003,.003]);
   line(body,dark,.0045,[surface(.97,-.13),surface(.982,-.16),surface(.997,-.24)]);
   const mouth=[[.684,-.29],[.692,-.38],[.73,-.46],[.825,-.55],[.91,-.69],[.959,-.89],[.968,-1]];
   line(body,lip,.007,mouth.map(([z,h])=>surface(z,h-.045*(1+h))));
   line(body,dark,.005,mouth.map(([z,h])=>surface(z,h)));
   for(let k=0;k<5;k++){
     const z=.427+.033*k;
     line(body,dark,.004,[[z,-.36],[z+.009,-.15],[z+.014,.12],[z+.006,.36],[z-.013,.5]].map(v=>surface(...v))).name='gill';
   }
   const wing=group(body,sign*.134,-.065,.314);wings.push(wing);
   const shape=[[0,0,.135,.037,0],[.055,-.041,.119,.032,-.021],[.13,-.084,.095,.026,-.042],
     [.2,-.129,.084,.019,-.062],[.307,-.219,.065,.013,-.09],[.386,-.3,.036,.009,-.1],
     [.414,-.339,.022,.005,-.096],[.444,-.387,0,0,-.083]];
   loft(wing,shape,(x,z,w,h,y,c,s)=>[sign*x,y+h*s,z+w*c],
     (c,s,i)=>grey.clone().lerp(pale,(1-s)*.5).lerp(dark.color,T.MathUtils.smoothstep(i,4,6))).name='pectoral';
   foil(body,false,[[sign*.068,-.32,.084,.025,-.07],[sign*.127,-.369,.061,.018,-.103],
     [sign*.165,-.415,.034,.01,-.114],[sign*.18,-.476,0,0,-.108]],back,white);
   // Opposite small median fins and paired lateral keels.
   foil(body,true,[[sign*.053,-.625,.082,.016,0],[sign*.096,-.648,.042,.013,0],
     [sign*.13,-.69,.017,.007,0],[sign*.143,-.716,0,0,0]],sign>0?back:white,back);
   bead(body,mat(back),[sign*.042,0,-.801],[.022,.009,.129]).name='keel';
   foil(tail,true,[[0,-.061,.101,.038,0],[sign*.052,-.096,.084,.032,0],
     [sign*.113,-.168,.068,.026,0],[sign*.194,-.255,.057,.019,0],[sign*.25,-.324,.033,.011,0],
     [sign*.269,-.357,.019,.007,0],[sign*(sign>0?.329:.286),sign>0?-.456:-.401,0,0,0]],back,back);
 }
 foil(body,true,[[.162,.054,.216,.052,0],[.216,.033,.166,.043,0],[.277,.015,.11,.031,0],
   [.339,-.026,.077,.023,0],[.394,-.076,.041,.013,0],[.427,-.117,.015,.007,0],[.437,-.137,0,0,0]],back,back).name='dorsal';
 tail.name='fluke';
 return {group:root,update(t,action){
   const p=t*(action==='attack_surge'?4.75:3.25);
   body.rotation.y=.068*Math.sin(p);
   body.rotation.z=.034*Math.cos(.57*p);
   tail.rotation.y=.36*Math.sin(p-.92);
   wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.07*Math.cos(p+.46));
 }};
}
