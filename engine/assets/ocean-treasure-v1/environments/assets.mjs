// Original deterministic modular set meshes. Y is up; each group retains a local origin.
// These are deliberately stylized location cues, not survey models or real wreck coordinates.
export const ids = Array.from({length:20}, (_,i)=>`BC${801+i}`);
const palette = {
  wood:0x66453a, paleWood:0xa27852, iron:0x4d574f, copper:0xba8854,
  sand:0xc8a771, pumice:0x665f60, granite:0x888e96, basalt:0x44434c,
  green:0x506d47, kelp:0x678d48, cream:0xe5ce99, deep:0x174051,
  surf:0x68b1b5, water:0x347785, canvas:0xf2cc8f, moss:0x586a40,
  soil:0x887052, red:0xaa5b45, slate:0x59636b, black:0x2e333c,
  chalk:0xf1e8c9, amber:0xd28e3b, blue:0x4e81bc
};
function seeded(seed){
  let state=seed>>>0;
  return ()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
}
function rig(T,id) {
  const root = new T.Group(); root.name=id;
  const rand=seeded(Number(id.slice(2)));
  const materials = new Map();
  const mat = (key) => {
    if(!materials.has(key)){
      const m = new T.MeshStandardMaterial({color:palette[key],roughness:key==='water'?0.42:0.87,
        metalness:key==='copper'||key==='iron'?0.35:0.0,flatShading:true,side:T.DoubleSide});
      m.name=key; materials.set(key,m);
    }
    return materials.get(key);
  };
  let serial=0;
  function mesh(name,geo,key,p,parent=root){
    const m=new T.Mesh(geo,mat(key));m.position.set(...p);m.name=`${name}-${serial++}`;
    m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  function box(name,x,y,z,w,h,d,key,parent=root){return mesh(name,new T.BoxGeometry(w,h,d),key,[x,y,z],parent);}
  function cyl(name,x,y,z,rTop,rBottom,h,key,parent=root,n=9){
    return mesh(name,new T.CylinderGeometry(rTop,rBottom,h,n),key,[x,y,z],parent);
  }
  function ball(name,x,y,z,w,h,d,key,parent=root){
    const m=mesh(name,new T.IcosahedronGeometry(1,1),key,[x,y,z],parent);m.scale.set(w,h,d);
    m.rotation.y=rand()*6.283; return m;
  }
  function beam(name,a,b,r,key,parent=root){
    const A=new T.Vector3(...a), B=new T.Vector3(...b);
    const mid=A.clone().add(B).multiplyScalar(.5);
    const m=cyl(name,...mid.toArray(),r,r,A.distanceTo(B),key,parent,7);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()); return m;
  }
  function ground(name,w,d,base,key,fn=()=>0){
    const geo=new T.PlaneGeometry(w,d,30,26);geo.rotateX(-Math.PI/2);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++) p.setY(i,fn(p.getX(i),p.getZ(i)));
    geo.computeVertexNormals();
    return mesh(name,geo,key,[0,base,0]);
  }
  function scatter(name,n,range,key,y=0,scale=.4,parent=root){
    for(let i=0;i<n;i++){
      const x=(rand()-.5)*range[0],z=(rand()-.5)*range[1],s=scale*(.4+rand());
      ball(name,x,y+s*.25,z,s,s*(.3+rand()*.5),s*(.8+rand()*.5),key,parent);
    }
  }
  function group(name,parent=root){const m=new T.Group();m.name=name;parent.add(m);return m;}
  function mark(m,kind,amp,phase=0) {m.userData.treasureMotion={kind,amp,phase,y:m.position.y,baseQ:m.quaternion.toArray()};}
  function roof(x,y,z,w,d,h,parent=root,key='red'){
    for(const side of [-1,1]){
      const m=box('roof-slope',x+side*w/4,y+h/2,z,Math.hypot(w/2,h),.12,d,key,parent);
      m.rotation.z=-side*Math.atan2(h,w/2);
    }
  }
  function pier(x,z,w,d,y=.65){
    const g=group('pier-module');
    for(let i=0;i<13;i++)box('deck-plank',x-w/2+(i+.5)*w/13,y,z,w/13-.018,.16,d,i%3?'wood':'paleWood',g);
    for(const side of [-1,1]) for(let i=0;i<4;i++)
      cyl('pier-pile',x+side*w*.43,y*.12,z+d*((i+.5)/4-.5),.14,.19,y*2.6,'wood',g,8);
    return g;
  }
  function doorhouse(x,z,w,d,h,key='cream',y=0,parent=root){
    box('building-core',x,y+h/2,z,w,h,d,key,parent);roof(x,y+h,z,w+.25,d+.3,.64,parent);
    box('door',x-.15,y+.72,z+d/2+.022,.58,1.44,.04,'wood',parent);
    for(const dx of [-.8,.8])box('window',x+dx,y+h*.63,z+d/2+.035,.39,.47,.05,'slate',parent);
  }
  function debris(i,x,y,z,angle=0,parent=root){const m=box('timber-fragment',x,y,z,.18,.19,1.1+rand()*1.8,i%2?'wood':'iron',parent);m.rotation.y=angle;return m;}
  function reeds(x,z,scale=.95,parent=root){
    for(let i=0;i<6;i++){
      const m=beam('grass-blade',[x+i*.06,0,z],[x+i*.07+.18,scale*(.5+rand()),z+(rand()-.5)*.4],.034,'kelp',parent);
      mark(m,'roll',.12,i);
    }
  }
  function posts(x,y,z,w,d,parent=root){
    for(const i of [-1,1])for(const j of [-1,1]) cyl('corner-post',x+i*w/2,y,z+j*d/2,.09,.12,1.7,'wood',parent);
  }
  function tube(name, points, rad, color,parent=root){
    const v=points.map(p=>new T.Vector3(...p));
    return mesh(name,new T.TubeGeometry(new T.CatmullRomCurve3(v),20,rad,7,false),color,[0,0,0],parent);
  }
  function mullion(x,y,z,w,d,parent=root){
    box('crossbar',x,y,z,w,.09,.08,'wood',parent);
    box('outer-bar',x,y,z,.07,d,.08,'wood',parent);
  }
  return {root,rand,group,mesh,box,cyl,ball,beam,ground,scatter,pier,doorhouse,roof,debris,reeds,posts,tube,mullion,mark};
}
const sets=[
  // 801 – granite headland: a shelf and stack in the swell, with exposed strata.
  ({ground,box,ball,rand,mark})=>{
    const sea=ground('exposed-swell',22,17,-.4,'water',(x,z)=>.16*Math.sin(z*.9+x*.32));mark(sea,'bob',.075);
    for(let i=0;i<13;i++) {
      const z=-7.4+i*1.12, y=2.2+.8*Math.cos(z*.4), x=-6.3+1.2*Math.sin(i*.48);
      box('cliff-block',x,y/2,z,5.3,y+1.3,1.34,'granite').rotation.z=(rand()-.5)*.18;
      box('cliff-top',x,y+.62,z,4.8,.28,1.35,'green');
      ball('talus',x+2.4,.16,z,.8,.55,.62,'pumice');
    }
    for(let j=0;j<5;j++)ball('sea-stack',2.7,.04+j*.59,-4.9,1.1-j*.08,.52,.94-j*.06,'granite');
  },
  // 802 – surveyable rippled sand shelf, concept imagery, not a discovery.
  ({ground,scatter,ball,reeds,rand})=>{
    ground('cross-rippled-shelf',23,17,-.12,'sand',(x,z)=>.12*Math.sin(z*3.0+x*.37)*Math.cos(x*.35)+.2*Math.sin(x*.4));
    scatter('verifiable-looking-but-generic-cobbles',45,[21,15],'slate',.06,.23);
    for(let i=0;i<15;i++){
      const x=-10+i*1.4,z=-5+Math.sin(i*.7)*1.5;
      ball('broken-ledge',x,.3+rand()*.18,z,1.5,.45,.65,'granite');
    }
    for(let i=0;i<8;i++)reeds(-7+i*2,6+Math.sin(i),.43);
  },
  // 803 – cutaway cargo hold with exposed transverse ribs and a center aisle.
  ({box,beam,cyl,pier})=>{
    pier(0,0,6.4,13,.24);
    for(let i=0;i<9;i++){
      const z=-5.7+i*1.38;
      for(const s of [-1,1]){
        beam('frame-knee',[s*2.4,.18,z],[s*3.15,1.3,z],.18,'paleWood');
        beam('rib-rise',[s*3.15,1.3,z],[s*3.43,3.0,z],.17,'wood');
      }
      if(i<4)beam('overhead-rib',[-3.4,3,z],[3.4,3,z],.14,'wood');
    }
    for(const s of [-1,1]) for(let i=0;i<9;i++){
      const z=-5.7+i*1.38;
      box('hold-batten',s*3.22,1.8,z,.18,.39,1.29,'wood');
      if(i%3===0)box('stacked-cargo-shape',s*2.18,.79,z,.89,1.02,.84,'paleWood');
      if(i%3===1)cyl('tied-barrel',s*2.08,.73,z,.44,.43,.95,'wood');
    }
    box('aft-partition',0,1.28,-6.1,6.35,1.94,.22,'wood');
  },
  // 804 – period-inspired salvage/exploration archive with map desk, not an actual period room.
  ({box,pier,mullion,beam})=>{
    pier(0,0,12.4,8,.18);
    box('warm-plaster-back-wall',0,2.0,-3.8,12.5,3.8,.2,'cream');
    box('side-wall',-6.1,1.96,0,.24,3.8,7.6,'paleWood');
    for(let i=0;i<8;i++)box('back-stud',-5.7+i*1.6,1.99,-3.61,.095,3.7,.11,'wood');
    box('desk-top',1.7,1.09,.9,4.7,.18,2,'wood');
    for(const x of [-.3,3.7]) for(const z of [.2,1.62])box('desk-leg',x,.6,z,.17,1.02,.17,'wood');
    box('blank-chart',1.2,1.193,.68,1.31,.025,1.1,'canvas').rotation.y=.25;
    box('folded-reference-sheet',2.7,1.21,1.1,.79,.04,.72,'chalk').rotation.y=-.26;
    for(let y=0;y<4;y++){
      box('archive-shelf',-3.25,.64+y*.72,-3.11,4.5,.13,.92,'wood');
      for(let i=0;i<6;i++)box('folio',-5.1+i*.66,.88+y*.72,-3.14,.4,.37,.55,i%2?'copper':'moss');
    }
    box('window-opening-stylized',3.97,2.48,-3.655,1.9,1.52,.04,'slate');mullion(3.97,2.48,-3.60,1.9,1.52);
    beam('roof-brace',[0,3.6,-3.72],[-1.32,2.9,-3.72],.12,'wood');
  },
  // 805 — Melaka-style sheltered river quay, generic timber trading buildings.
  ({ground,pier,doorhouse,box,cyl,mark})=>{
    const sea=ground('sheltered-estuary',23,18,-.42,'water',(x,z)=>.045*Math.cos(z*2+x));mark(sea,'bob',.027);
    box('backshore',-1.25,-.11,-5.94,20.5,.54,6.12,'soil');
    pier(-.6,-2.7,19,2.4,.25);pier(4.7,1.0,2.2,7.5,.25);
    for(let i=0;i<5;i++)doorhouse(-8.75+i*3.83,-5.71,2.62,2.25,1.9+(i%3)*.24,i%2?'cream':'paleWood',.16);
    for(let j=0;j<5;j++)cyl('quay-pole',-8+j*3.51,.52,-1.42,.13,.16,1.64,'wood');
  },
  // 806 — strait shoal with two offset shoal bars and a curving dark channel.
  ({ground,ball,reeds,rand})=>{
    ground('channel-bank-transition',23,17,-.2,'sand',(x,z)=>2.6*Math.exp(-Math.pow((x-Math.sin(z*.3)*2.3)/2.7,2))*Math.cos(z*.20)**2);
    for(let i=0;i<20;i++){
      const z=-8+rand()*16,x=(i%2?-1:1)*(4.3+rand()*4);
      ball('broken-coral-head',x,.08,z,.28+rand()*.7,.13+rand()*.42,.3,'pumice');
    }
    for(let i=0;i<8;i++)reeds(-7+i*2.05,-6+Math.sin(i*.6),.4);
  },
  // 807 — reinforced cargo transfer platform, a movable diorama with rack-and-pulley silhouette.
  ({ground,pier,posts,beam,box,tube,cyl})=>{
    ground('quayside-stone-base',15,12,-.17,'sand');pier(0,0,11.7,8,.4);
    posts(0,1.18,-1.1,6.4,3.3);
    for(const x of [-3.2,3.2]) for(const z of [-2.75,.55])
      box('gantry-post',x,1.8,z,.21,2.9,.23,'wood');
    beam('gantry-header',[-3.4,3.3,-1.1],[3.4,3.3,-1.1],.18,'paleWood');
    beam('gantry-diagonal',[-3.2,2.12,-1.1],[-1.88,3.3,-1.1],.1,'wood');
    for(let x=-3;x<=3;x+=1.2) box('crated-shape',x,.89,2.15,.9,.8,1.2,'paleWood');
    const p=cyl('display-pulley',0,3.0,-1.15,.41,.41,.14,'iron');p.rotation.x=Math.PI/2;
    tube('suspended-tackle-outline',[[-.2,2.86,-1.15],[-.28,1.83,-1.17],[0,.95,-1.12],[.31,1.83,-1.18],[.21,2.85,-1.13]],.047,'black');
    box('loading-skid',0,.53,-1.1,2.1,.1,1.27,'wood');
  },
  // 808 — conceptual coral-and-silt wreck bedding; no named wreck is depicted.
  ({ground,scatter,ball,box,debris,rand})=>{
    ground('coral-bedding',23,17,-.17,'sand',(x,z)=>.115*Math.sin(x*.45+z*.51)+.075*Math.cos(z*1.13));
    scatter('broken-coral',50,[20,15],'cream',-.01,.23);
    for(let i=0;i<18;i++) {
      const a=i*2.399,x=Math.cos(a)*(2.7+i*.19),z=Math.sin(a)*(2.2+i*.14);
      debris(i,x,.14,z,a);
    }
    for(let i=0;i<9;i++){
      const x=-6+i*1.5;
      box('ballast-bed-chunk',x,.21,-.1,.5+rand()*.31,.4+rand()*.32,.71,'slate').rotation.y=i%2?.37:-.31;
    }
    ball('coral-pillar',-6,.48,-3.95,1.08,.99,.66,'slate');
  },
  // 809 — volcanic coast, stacked irregular basalt, with vegetation above.
  ({ground,cyl,ball,mark})=>{
    const sea=ground('crossing-coastal-swell',24,17,-.42,'water',(x,z)=>.10*Math.sin(x*1.50+z*.3));mark(sea,'bob',.045);
    for(let i=0;i<7;i++)for(let j=0;j<8;j++){
      const x=-10+i*1.28,z=-7+j*1.82,h=1.05+i*.31+.7*Math.cos(j*.64+i*.32);
      cyl('basalt-column',x,h*.42,z,.72,.93,h,'basalt',undefined,6).rotation.y=j*.13+i*.25;
      if(i>3)ball('top-green-cap',x,h*.92,z,.62,.29,.61,'green');
    }
    for(let j=0;j<10;j++)ball('wave-washed-block',-2.45+Math.sin(j)*1.17,.02,-7+j*1.5,.91,.37,.69,'slate');
  },
  // 810 — illustrative rock shelter in which disputed clues can be represented without real directions.
  ({ground,ball,box,scatter})=>{
    ground('rock-shelter-floor',17,13,-.16,'soil',(x,z)=>.04*Math.sin(z*2));
    for(let i=0;i<10;i++){
      const z=-5+i*.93;
      ball('left-hewn-wall',-3.7+.45*Math.cos(i*.43),1.31,z,1.27,2.4,1.16,'basalt');
      ball('right-hewn-wall',3.95+.51*Math.sin(i*.56),1.48,z,1.47,2.55,1.04,'pumice');
      ball('vault-crown',-.15,3.16+.3*Math.sin(i),z,4.48,.72,1.24,'basalt');
    }
    box('anonymous-display-ledge',1.22,.43,-3.81,2.4,.73,1.3,'granite');
    scatter('loose-gravel',25,[5,11],'slate',-.02,.2);
  },
  // 811 — reading room set for a disputed-source sequence. No real cipher or geolocator.
  ({pier,box,mullion,cyl})=>{
    pier(0,0,11.8,8.8,.12);
    box('hushed-back-wall',0,2.0,-4.15,11.7,3.9,.17,'slate');
    box('hearth-base',-3.52,.32,-3.47,3.65,.58,1.45,'granite');
    for(const x of [-4.66,-2.38])box('hearth-side',x,1.11,-3.8,.63,1.45,.74,'pumice');
    box('mantel',-3.52,1.94,-3.82,3.15,.32,.9,'wood');
    box('blank-notepaper',1.6,1.016,1.1,1.1,.035,.74,'canvas').rotation.y=.2;
    cyl('round-table',1.65,.89,1.02,1.48,1.48,.19,'wood',undefined,18);
    cyl('central-table-foot',1.65,.41,1.02,.39,.45,.79,'paleWood');
    for(let i=0;i<4;i++){box('dark-shelf',2.9,.69+i*.69,-3.59,4.6,.14,.68,'wood');
      for(let j=0;j<9;j++)box('book-spine',.96+j*.47,.96+i*.69,-3.31,.22,.39,.16,j%3===1?'red':'copper');
    }
    box('research-board-blank',-3.05,2.73,-4.04,3.66,.85,.08,'cream');
    mullion(-3.05,2.73,-3.97,3.68,.87);
  },
  // 812 — small stylized coastal settlement exterior, concept establishing view.
  ({ground,box,doorhouse,ball,beam})=>{
    ground('weathered-settlement-terrace',24,17,-.12,'soil',(x,z)=>.13*Math.sin(z*.5));
    box('terrace-step',0,.38,-5.16,19.8,.75,5,'pumice');
    box('stone-path',0,.12,.5,2.25,.23,12,'granite');
    for(const sign of [-1,1])for(let i=0;i<3;i++){
      const x=sign*(3.2+i*2.65),z=-3.91-1.1*Math.sin(i);
      doorhouse(x,z,2.4,1.89,1.85,i%2?'cream':'paleWood',.76);
    }
    for(const sign of [-1,1]){
      beam('tree-trunk',[sign*3.2,0,2.85],[sign*3.4,2.32,2.91],.16,'wood');
      ball('tree-crown',sign*3.42,2.39,2.9,1.37,.82,1.46,'green');
    }
  },
  // 813 — storm surface topography, not a reenactment of specific damage or sinking motion.
  ({ground,mark,box})=>{
    const sea=ground('broad-crossing-storm-crests',24,18,-.18,'deep',
      (x,z)=>.61*Math.sin(z*1.17+x*.39)+.35*Math.cos(z*.69-x*.93)+.18*Math.sin(z*2.55));
    mark(sea,'bob',.13);
    for(let i=0;i<11;i++)for(let j=0;j<8;j++){
      const z=-7.3+i*1.48,x=-10.3+j*2.9;
      const y=.61*Math.sin(z*1.17+x*.39)+.35*Math.cos(z*.69-x*.93)+.18*Math.sin(z*2.55);
      if(y>.29){const m=box('crest-stylized-foam',x,y-.10,z,1.38,.06,.17,'surf');m.rotation.y=-.27;mark(m,'bob',.13);}
    }
  },
  // 814 — Campeche-region broad sediment with illustrative marine research grid, no coordinates.
  ({ground,scatter,beam,ball})=>{
    ground('gentle-expanse',24,19,-.17,'sand',(x,z)=>.16*Math.sin(x*.18+z*.37)+.07*Math.cos(z*.9));
    for(let i=0;i<6;i++){const x=-6+i*2.4;beam('survey-reconstruction-grid',[x,.13,-5],[x,.13,5],.035,'blue');}
    for(let i=0;i<6;i++){const z=-5+i*2;beam('survey-reconstruction-grid',[-6,.135,z],[6,.135,z],.035,'blue');}
    for(const x of [-6,6])for(const z of [-5,5])ball('generic-marking-node',x,.27,z,.23,.18,.23,'amber');
    scatter('unidentified-sediment-stones',30,[19,15],'soil',0,.23);
  },
  // 815 — coastal ground transition with mangrove-root meshes, historic shoreline unspecified.
  ({ground,box,beam,ball,rand,mark})=>{
    const water=ground('shallow-tidal-channel',24,18,-.38,'water',(x,z)=>.041*Math.sin(x*1.5+z*.51));mark(water,'bob',.024);
    box('broad-muddy-backshore',0,-.38,-4.9,23.5,.98,7.9,'soil');
    for(let i=0;i<11;i++){
      const x=-10+i*2,z=-3.65+Math.sin(i)*2.12,h=2.0+rand()*1.55, y=z<-.95?.11:-.34;
      beam('mangrove-trunk',[x,y,z],[x+.25,y+h,z-.19],.14,'wood');
      for(let j=0;j<5;j++){
        const a=j*1.25664+i*.14;
        beam('above-ground-root',[x,y+.67,z],[x+Math.cos(a)*.66,y+.04,z+Math.sin(a)*.65],.074,'wood');
      }
      ball('irregular-mangrove-canopy',x+.15,y+h,z,.92,.65,.96,i%3?'green':'kelp');
      ball('canopy-secondary',x+.68,y+h-.21,z-.25,.61,.43,.65,'moss');
    }
  },
  // 816 — interpretation exhibit drawn from public history, generic layout.
  ({box,pier,mullion})=>{
    pier(0,0,14,9,.16);
    box('gallery-back',0,2.14,-4.10,13.85,4,.19,'cream');
    box('gallery-side',-6.9,2.05,0,.18,3.83,8.3,'slate');
    for(let i=0;i<3;i++){
      const x=-4.51+i*4.5;
      box('blank-label-block',x,2.72,-3.98,3.2,1.0,.05,'slate');
      mullion(x,2.72,-3.91,3.2,1.0);
      box('exhibit-plinth',x,.64,-1.92,2.54,.78,1.38,'black');
      box('stand-upper-timber',x,.92,-1.92,2.45,.11,1.35,'paleWood');
      for(const s of [-1,1])box('suggested-frame-outline',x+s*1.12,1.26,-1.52,.07,.61,.07,'copper');
    }
    box('gallery-central-intro-plinthe',1.66,.64,1.7,2.81,.84,1.65,'cream');
  },
  // 817 — generic inlet mudflat and sandbar, not mapped Beaufort Inlet bathymetry.
  ({ground,ball,reeds,scatter,mark})=>{
    const sea=ground('calm-inlet-water',24,18,-.28,'water',(x,z)=>.04*Math.sin(z*1.88+x*.19));mark(sea,'bob',.02);
    for(let i=0;i<14;i++){
      const x=-10+i*1.45,z=-4+Math.sin(i*.4)*2.06;
      ball('tidal-sandbar-dune',x,-.13,z,2.00,.59,1.25,'sand');
    }
    for(let i=0;i<8;i++)reeds(-8+i*2,5.6+Math.sin(i)*.76,.56);
    scatter('floating-debris-abstract-shape',15,[19,12],'soil',-.23,.15);
  },
  // 818 — colonial harbor street and partial pier, deliberately generalized.
  ({ground,pier,box,doorhouse,beam,mark})=>{
    const sea=ground('corresponding-harbor-water',24,18,-.44,'water',(x,z)=>.05*Math.sin(x*.41+z*1.02));mark(sea,'bob',.02);
    box('wharf-street-platform',0,-.14,-4.72,23.7,.64,8.28,'sand');pier(0,-.22,17.85,1.75,.25);pier(-4.49,2.26,2.03,4.25,.25);
    for(let i=0;i<7;i++){
      const x=-9+i*3, z=-4.78+(i%2)*.5;
      doorhouse(x,z,2.38,2.65,1.91+(i%3)*.32,i%2?'paleWood':'cream',.18);
      beam('porch-front-sill',[x-.8,.45,z+1.44],[x+.91,.45,z+1.44],.077,'wood');
    }
  },
  // 819 — shipwreck excavation interpretation, illustrative grid and recording tray.
  ({ground,box,beam,ball,scatter,debris})=>{
    ground('shallow-excavation-sediment',23,17,-.25,'sand',(x,z)=>.28*Math.exp(-(x*x+z*z)/49)+.05*Math.sin(z*4.0));
    for(let i=0;i<6;i++){
      const z=-4.1+i*1.64,x=-6+i*2.4;
      beam('excavation-side-square',[-6,.32,z],[6,.32,z],.035,'copper');
      beam('excavation-cross-square',[x,.34,-4.1],[x,.34,4.1],.035,'copper');
    }
    for(let j=0;j<12;j++){
      const x=-5.4+j*.98,z=Math.sin(j*.46)*1.24;
      debris(j,x,.28,z,j*.42);
      if(j%2===0)ball('unidentified-encrustation',x+.27,.30,z+.41,.42,.23,.29,'pumice');
    }
    box('empty-recording-tray',4.74,.38,3.22,1.59,.12,.9,'blue');
    scatter('anchoring-marker-stones',28,[20,14],'soil',-.08,.18);
  },
  // 820 — conservation bench with unfilled baths and archival rack; no chemical recipe.
  ({box,pier,cyl})=>{
    pier(0,0,14.5,9.5,.16);
    box('lab-back-wall',0,2.08,-4.41,14.3,3.89,.17,'cream');
    for(const x of [-3.52,3.1]){
      box('bench-polymer-top',x,1.15,-.72,4.65,.14,2.14,'slate');
      for(const d of [-1.0,1.0])for(const z of [-1.55,.1])box('bench-leg',x+d*1.85,.66,z,.17,.9,.17,'iron');
      box('vessel-bottom',x,1.24,-.72,2.78,.08,1.47,'blue');
      for(const d of [-1,1]){
        box('vessel-end',x+d*1.38,1.48,-.72,.09,.46,1.46,'blue');
        box('vessel-side',x,1.48,-.72+d*.71,2.78,.46,.09,'blue');
      }
      cyl('empty-stand',x+.99,1.31,.16,.15,.15,.09,'black');
    }
    for(let i=0;i<3;i++){
      box('archive-shelf',0,.67+i*.86,-3.97,12.12,.13,.75,'iron');
      for(let j=0;j<9;j++)box('catalog-tray',-5.2+j*1.3,.865+i*.86,-3.89,.68,.28,.59,j%2?'red':'cream');
    }
  }
];
export function build(THREE,id) {
  const i=ids.indexOf(id);
  if(i<0)throw new RangeError('Unknown Ocean Treasure environment: '+id);
  const q=rig(THREE,id);sets[i](q);
  q.root.userData.assetId=id;
  q.root.userData.classification='CGI MINH HỌA · draft; no location or measurement claim';
  q.root.userData.unitNotes='Approximate scene units, align y=0 when placing existing cast. No surveyed coordinates.';
  return q.root;
}
export function pose(THREE,root,_id,t=0){
  const zAxis = new THREE.Vector3(0,0,1), tilt = new THREE.Quaternion();
  root.traverse(o=>{const m=o.userData.treasureMotion;if(!m)return;
    const v=(Math.sin(t*1.7+m.phase)-Math.sin(m.phase))*m.amp;
    if(m.kind==='bob')o.position.y=m.y+v;else if(m.kind==='roll'){o.quaternion.fromArray(m.baseQ);if(v)o.quaternion.multiply(tilt.setFromAxisAngle(zAxis,v));}
  });
}

// Optional Cine3D ocean-set contract. A caller can register this factory under
// its own set key; existing engine set tables remain unchanged.
export function buildSet(THREE,id){
  const group=build(THREE,id);
  const underWater=['BC802','BC806','BC808','BC814','BC819'].includes(id);
  const bg=underWater?'#174051':'#6f8490';
  return {group,props:{},anchors:{},bg,fog:{color:bg,near:18,far:55},
    light:{sky:underWater?'#b4dce2':'#f4e9cd',ground:'#364851',
      fill:underWater?.68:.85,sun:underWater?'#b4ecff':'#ffead3',sunI:underWater?1.65:2.1,
      sunDir:[5,9,8],rim:'#82bacf',rimI:.6,shadowExtent:17},
    update(t){pose(THREE,group,id,t);}
  };
}
