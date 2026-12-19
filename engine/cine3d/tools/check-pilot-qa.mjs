import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../../../',import.meta.url);
const targets=JSON.parse(fs.readFileSync(new URL('engine/pilots/qa-targets.json',root),'utf8')).targets;
assert.equal(targets.length,13);
assert.equal(new Set(targets.map(x=>x.id)).size,13);
const file=process.argv[2];
const measured=file?JSON.parse(fs.readFileSync(file,'utf8')):{};
const rows=targets.map(r=>{
 const v=measured[r.id];
 if(v?.not_applicable===true&&r.waive&&typeof v.reason==='string'&&v.reason.length>=12&&v.reviewer) return {id:r.id,status:'NOT_APPLICABLE',reason:v.reason};
 if(!v||typeof v.score!=='number'||v.score<0||v.score>10||!v.reviewer) return {id:r.id,status:'PENDING'};
 const missing=r.evidence.filter(e=>!v.evidence?.[e]||String(v.evidence[e]).trim().length<4);
 return {id:r.id,score:v.score,min:r.min,status:missing.length?'MISSING_EVIDENCE':v.score<r.min?'FAILED':'PASS',missing};
});
const ready=rows.every(r=>r.status==='PASS'||r.status==='NOT_APPLICABLE');
console.log(JSON.stringify({ready,warning:'Evidence is declared by reviewers; this tool does not grade images/audio or authorize production.',rows},null,2));
if(!ready)process.exitCode=3;
