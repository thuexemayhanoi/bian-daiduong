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
   const [a,b,c,e]=d.bounds, k=Math.cos((c+e)*Math.PI/360), mapH=tall?320:261, mapW=mapH*(b-a)*k/(e-c),top=tall?162:102,xx=x+4;
   const px=u=>xx+mapW*(u-a)/(b-a),py=v=>top+mapH*(e-v)/(e-c);
   const grid=[140,145,150].map(n=>line(px(n),top,px(n),top+mapH)+tx(px(n)-10,top+mapH+22,n+'°Đ',14)).join('')+[10,15].map(n=>line(xx,py(n),xx+mapW,py(n))+tx(xx+6,py(n)-5,n+'°B',14)).join('');
   const trench=[[148.4,18.2],[148.0,16],[147.3,14.3],[145.9,12.5],[144.3,11.65],[142.20,11.35]].map(([u,v])=>px(u)+','+py(v)).join(' ');
   const loc=d.points.map(([label,u,v],i)=>{
     const sx=px(u),sy=py(v),lx=sx+(i?-42:21),ly=sy+(i?47:-14),c=i?'#ffc887':light;
     return line(sx,sy,lx,ly-7,c,1)+`<circle cx="${sx}" cy="${sy}" r="4" fill="${c}"/>`+tx(lx,ly,label,tall?17:18,c);
   }).join('');
   const lx=p=>p?x:xx+mapW+32, ly=tall?550:151, g=lx(tall);
   return svg(rect(xx,top,mapW,mapH,'#173e53',faint)+grid+
    `<path d="M${xx+mapW-25} ${top+53} v-32 l7 10 m-7-10 l-7 10" stroke="#cce5df" fill="none" stroke-width="2"/>`+
    tx(xx+mapW-31,top+70,'B',14)+`<polyline points="${trench}" fill="none" stroke="#efbb82" stroke-dasharray="6,6" stroke-width="2"/>`+loc+
    tx(g,ly,'ĐIỂM ĐỊNH HƯỚNG',16,light)+line(g,ly+23,g+27,ly+23,'#efbb82',2)+tx(g+36,ly+29,d.labels[1]+' (xấp xỉ)',17)+
    tx(g,ly+63,'Tọa độ WGS 84 · sơ đồ đơn giản',15)+tx(g,ly+94,d.labels[3],14,'#a4c4cf'));
 }
 if(d.builder==='size-comparison'){
   const top=tall?185:105, step=tall?102:58, scale=ww/22, axis=top+3*step+42;
   return svg(line(x,axis,x+ww,axis,light,1)+[0,5,10,15,20].map(t=>line(x+t*scale,axis-5,x+t*scale,axis+6,light,1)+tx(x+t*scale,axis+25,t+' m',14)).join('')+d.dimensions_m.map((meters,i)=>{
     const y=top+i*step;
     return tx(x,y,d.labels[i],tall?21:19)+rect(x,y+9,meters*scale,12,['#93dbca','#f0ba86','#c0cbea','#70a9d7'][i]);
   }).join(''));
 }
 if(d.builder==='geo-timeline'){
   const y=tall?379:219, x0=x+12, xr=x+ww-12, dt=d.million_years;
   const p=m=>x0+(dt[0]-m)/(dt[0]-dt[2])*(xr-x0), b=p(dt[1]), colors=['#c39856','#c49ab9'];
   const periods=rect(x0,y-41,b-x0,41,colors[0])+rect(b,y-41,xr-b,41,colors[1])+
    tx(x0+9,y-14,d.labels[0],tall?20:24,'#151e27')+line(b+(xr-b)*.49,y-40,b+(xr-b)*.49,y-65,colors[1],2)+
    tx(tall?xr-81:xr-90,y-74,d.labels[1],tall?18:23,colors[1]);
   const age=dt.map((v,i)=>{
     const u=p(v),lx=i===0?x0:i===1?b-(tall?82:60):xr-(tall?75:101),ty=y+(i===2?87:43);
     return line(u,y,u,ty-19,light,1)+tx(lx,ty,d.labels[i+2],tall?14:19);
   }).join('');
   const stamp=tall?505:341;
   return svg(tx(x0,tall?146:109,'Mốc bắt đầu → gần hiện tại',tall?19:23,light)+periods+age+
    tx(x0,stamp,'ICS · phiên bản 2026/06',tall?16:18,'#b6ccd5'));
 }
 if(d.builder==='source-card'){
   const y=tall?158:102,step=tall?145:96;
   return svg(d.sources.map(([s,url,desc],i)=>{
     const yy=y+i*step, tx0=x+(tall?16:64), max=tall?18:23;
     return rect(x,yy,ww,tall?117:80,'#1c3a49','#315566')+
      (tall?'':tx(x+17,yy+31,'0'+(i+1),20,light))+
      tx(tx0,yy+(tall?28:24),s,max)+
      tx(tx0,yy+(tall?55:47),desc,tall?16:17,'#d1e2e8')+
      tx(tx0,yy+(tall?86:68),url,16,light);
   }).join(''));
 }
 if(d.builder==='chapter-safe'){
   const y=tall?125:93,height=tall?465:241,left=x+16,right=w-(tall?93:64),titleY=tall?272:156;
   return svg(`<rect x="${left}" y="${y}" width="${right-left}" height="${height}" fill="#143647" stroke="${light}" stroke-dasharray="9,5"/>`+
    rect(left+11,titleY-37,right-left-22,tall?111:92,'#1e4654')+
    tx(left+23,titleY,d.labels[0],tall?22:31)+tx(left+23,titleY+34,d.labels[1],tall?12:18,'#cce8e5')+
    tx(left+12,y+height-15,'Lề biên tập · kiểm lại trên điện thoại',tall?12:16,'#b9d3d7'));
 }
 const base=tall?415:279,A=tall?79:52;
 let shape='';
 if(d.builder!=='voice-recipe'||d.audio_status==='WAV_RENDERED_UNREVIEWED'){
   const data=Array.isArray(d.waveform)?d.waveform:[];
   if(data.length){shape=`<polyline fill="none" stroke="${light}" stroke-width="2" points="${data.map((v,i)=>[x+ww*i/(data.length-1),base-v*A].join(',')).join(' ')}"/>`;}
 }
 return svg(d.labels.map((s,i)=>tx(x,(tall?174:108)+i*(tall?36:24),s,tall?Math.min(19,640/s.length):17)).join('')+line(x,base,x+ww,base)+shape+tx(x,base+A+17,d.builder==='voice-recipe'&&!d.waveform?'CHƯA CÓ BẢN NGHE XÁC MINH':'DẠNG SÓNG TỪ KẾT QUẢ TỔNG HỢP',14,light));
}
