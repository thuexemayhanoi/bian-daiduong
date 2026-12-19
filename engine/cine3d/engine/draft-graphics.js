const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const keys=new Set(['ocean-map','size-comparison','geo-timeline','source-card','chapter-safe','voice-recipe','doc-music','underwater-cues','whale-synthetic','bloop-synthetic']);
export const isDraftGraphic=b=>keys.has(b);
export function draftGraphic(d, mode){
 const tall=mode==='vertical',w=tall?450:768,h=tall?800:432,x=tall?33:48,ww=w-x*2;
 const bg='#102a38', light='#b2f4da', faint='#557783';
 const tx=(px,py,s,n=20,c='#fff2dc')=>`<text x="${px}" y="${py}" font-size="${n}" fill="${c}">${esc(s)}</text>`;
 const line=(x1,y1,x2,y2,c=faint,sw=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}"/>`;
 const rect=(xx,yy,a,b,fill,stroke=fill)=>`<rect x="${xx}" y="${yy}" width="${a}" height="${b}" rx="5" fill="${fill}" stroke="${stroke}"/>`;
 const svg=(body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${rect(0,0,w,h,bg)}<g font-family="system-ui,sans-serif">${tx(x,tall?90:63,d.title,31)}${body}${tx(x,h-(tall?63:28),'BẢN NHÁP · MINH HỌA',14,light)}</g></svg>`;
 if(d.builder==='ocean-map'){
   const [a,b,c,e]=d.bounds, mapH=tall?280:220,top=tall?155:110;
   const px=u=>x+ww*(u-a)/(b-a),py=v=>top+mapH*(e-v)/(e-c);
   const grid=[140,145,150].map(n=>line(px(n),top,px(n),top+mapH)+tx(px(n)+3,top+mapH-6,n+'°Đ',13)).join('')+[10,15].map(n=>line(x,py(n),x+ww,py(n))+tx(x+6,py(n)-5,n+'°B',13)).join('');
   const trench=[[[146,18],[145,16],[144,14],[143,12],[142.20,11.35]].map(([u,v])=>px(u)+','+py(v)).join(' ')];
   return svg(rect(x,top,ww,mapH,'#19495d',faint)+grid+`<polyline points="${trench}" fill="none" stroke="#efbb82" stroke-dasharray="6,6" stroke-width="2"/>`+
   d.points.map(([label,u,v])=>`<circle cx="${px(u)}" cy="${py(v)}" r="4" fill="${light}"/>`+tx(px(u)+9,py(v)-7,label,tall?15:18)).join('')+
   tx(x,top+mapH+28,d.labels[2]+' · '+d.labels[1],16)+tx(x,top+mapH+50,d.labels[3],14));
 }
 if(d.builder==='size-comparison'){
   const top=tall?185:105, step=tall?102:58, scale=ww/22, axis=top+3*step+42;
   return svg(line(x,axis,x+ww,axis,light,1)+[0,5,10,15,20].map(t=>line(x+t*scale,axis-5,x+t*scale,axis+6,light,1)+tx(x+t*scale,axis+25,t+' m',14)).join('')+d.dimensions_m.map((meters,i)=>{
     const y=top+i*step;
     return tx(x,y,d.labels[i],tall?21:19)+rect(x,y+9,meters*scale,12,['#93dbca','#f0ba86','#c0cbea','#70a9d7'][i]);
   }).join(''));
 }
 if(d.builder==='geo-timeline'){
   const y=tall?350:223, dt=d.million_years, p=m=>x+24+(dt[0]-m)/(dt[0]-dt[2])*(ww-48), b=p(dt[1]);
   return svg(rect(x+24,y-29,b-x-24,29,'#7c612e')+rect(b,y-29,x+ww-24-b,29,'#907578')+
    tx(x+30,y-38,d.labels[0],19)+tx(b-10,y+64,d.labels[1],18)+
    dt.map((v,i)=>line(p(v),y,p(v),y+17,light,2)+tx(i===0?x:i===1?b-57:x+ww-74,y+(i===2?103:35),d.labels[i+2],tall?14:17)).join(''));
 }
 if(d.builder==='source-card'){
   const y=tall?194:112,step=tall?140:78;
   return svg(d.labels.map((s,i)=>rect(x,y+i*step,ww,58,'#244857')+tx(x+15,y+i*step+36,s,tall?19:24)).join(''));
 }
 if(d.builder==='chapter-safe'){
   const y=tall?143:95,height=tall?486:248;
   return svg(`<rect x="${x+14}" y="${y}" width="${ww-40}" height="${height}" fill="#163745" stroke="${light}" stroke-dasharray="9,5"/>`+
    tx(x+30,y+90,d.labels[0],tall?24:33)+tx(x+30,y+129,d.labels[1],tall?13:19)+tx(x+30,y+height-16,'Không phải lề an toàn chính thức',tall?15:18));
 }
 const base=tall?415:279,A=tall?79:52;
 let shape='';
 if(d.builder!=='voice-recipe'||d.audio_status==='WAV_RENDERED_UNREVIEWED'){
   const data=Array.isArray(d.waveform)?d.waveform:[];
   if(data.length){shape=`<polyline fill="none" stroke="${light}" stroke-width="2" points="${data.map((v,i)=>[x+ww*i/(data.length-1),base-v*A].join(',')).join(' ')}"/>`;}
 }
 return svg(d.labels.map((s,i)=>tx(x,(tall?174:108)+i*(tall?36:24),s,tall?Math.min(19,640/s.length):17)).join('')+line(x,base,x+ww,base)+shape+tx(x,base+A+17,d.builder==='voice-recipe'&&!d.waveform?'CHƯA CÓ BẢN NGHE XÁC MINH':'DẠNG SÓNG TỪ KẾT QUẢ TỔNG HỢP',14,light));
}
