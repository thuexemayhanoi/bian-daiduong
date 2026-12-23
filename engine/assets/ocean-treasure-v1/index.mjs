/** Asset adapter for the Cine3D/Three.js scene graph. No global registry mutation. */
const modules={
  ships:()=>import('./ships/assets.mjs'),
  treasure:()=>import('./objects/assets.mjs'),
  props:()=>import('./objects/assets.mjs'),
  characters:()=>import('./crew-survey/assets.mjs'),
  survey:()=>import('./crew-survey/assets.mjs'),
  environments:()=>import('./environments/assets.mjs')
};
export async function buildTreasureAsset(THREE, row) {
  if(!modules[row.category]) throw new Error('Not a mesh category: '+row.category);
  const m=await modules[row.category](), root=await m.build(THREE,row.id);
  if(!root?.isObject3D) throw new Error(row.id+' is not a Three Object3D');
  root.name=row.id+' '+row.name;
  return {root,applyPose: typeof m.pose==='function' && root.userData.animated!==false && row.animated!==false ? t=>m.pose(THREE,root,row.id,t) : null};
}
