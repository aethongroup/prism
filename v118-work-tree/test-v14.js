(async()=>{
 const r={};
 const tr=S.tracks.find(t=>t.kind==='text')||newTrack('text');
 const c=baseClip('text');c.text={str:'STYLE',size:120,weight:'800',font:'Inter, system-ui, sans-serif',color:'#ffffff',align:'center',spacing:0,lineH:1.25};c.start=0;c.dur=4;
 tr.clips.push(c);sortTrack(tr);S.sel={clipId:c.id};
 curTab='text';buildTabs();
 const chips=[...document.querySelectorAll('#tabBody .chips button')].map(b=>b.textContent);
 r.presets=chips.filter(x=>['Neon','Minimal','Shadow','Outline','Boxed'].includes(x));
 const pv=document.getElementById('preview');const ctx=pv.getContext('2d');
 const sample=()=>{S.t=1;drawPreview();const d=ctx.getImageData(0,0,pv.width,pv.height).data;let s=0;for(let i=0;i<d.length;i+=4000)s+=d[i]+d[i+1]*2+d[i+2]*3;return s;};
 r.changes={};
 for(const p of['Neon','Boxed','Outline']){
   const b=[...document.querySelectorAll('#tabBody .chips button')].find(b2=>b2.textContent===p);
   if(!b){r.changes[p]='missing';continue;}
   b.click();
   r.changes[p]={sum:sample(),color:c.text.color,outlineW:c.text.outlineW||0,bg:c.text.bg||null};
 }
 return r;
})()
