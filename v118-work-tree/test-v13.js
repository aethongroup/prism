(async()=>{
 const r={};
 // text curve
 const tr=S.tracks.find(t=>t.kind==='text')||newTrack('text');
 const c=baseClip('text');c.text={str:'CURVE',size:120,weight:'800',font:'Inter, system-ui, sans-serif',color:'#33ff88',align:'center',spacing:0,lineH:1.25};c.start=0;c.dur=4;
 tr.clips.push(c);sortTrack(tr);S.sel={clipId:c.id};
 const pv=document.getElementById('preview');const ctx=pv.getContext('2d');
 const colX=(t)=>{S.t=t;drawPreview();let minX=1e9,maxX=-1,minYtop=1e9,maxYtop=-1;
   for(let x=200;x<1080;x+=4){const d=ctx.getImageData(x,260,1,1).data;if(d[1]>200&&d[0]<120){if(x<minX)minX=x;if(x>maxX)maxX=x;}}
   return {minX,maxX};};
 // flat: letters aligned at y=360; sample top row y=300 to detect arc: with curve, center rises (drawn at -R rotated) so outer letters lower
 c.text.curve=0;S.t=1;drawPreview();
 const flat=ctx.getImageData(300,300,680,120).data;let flatSum=0;for(let i=0;i<flat.length;i+=4)flatSum+=flat[i+1];
 c.text.curve=60;drawPreview();
 const cur=ctx.getImageData(300,300,680,120).data;let curSum=0;for(let i=0;i<cur.length;i+=4)curSum+=cur[i+1];
 r.curveChangesPixels=(flatSum!==curSum);r.flatSum=flatSum;r.curSum=curSum;
 // curve slider exists
 curTab='text';buildTabs();
 r.curveSlider=!![...document.querySelectorAll('#tabBody label')].find(l=>l.textContent==='Curve');
 // nudge + split all
 curTab='edit';buildTabs();
 r.hasNudge=!![...document.querySelectorAll('#tabBody .chips button')].find(b=>b.textContent==='+0.1s');
 const before=c.start;
 [...document.querySelectorAll('#tabBody .chips button')].find(b=>b.textContent==='+0.1s').click();
 r.nudgeWorked=Math.abs(c.start-(before+0.1))<0.001;
 // split all at playhead
 const nClips=()=>S.tracks.reduce((a,t)=>a+t.clips.length,0);
 S.t=1.2;drawPreview();
 const n0=nClips();
 splitAllAtPlayhead();
 r.splitAllAdded=nClips()-n0;
 // fx reset
 c.fx.saturate=20;curTab='fx';buildTabs();
 const rb=[...document.querySelectorAll('#tabBody .chips button')].find(b=>b.textContent==='Reset FX');
 r.hasReset=!!rb;if(rb)rb.click();r.fxReset=c.fx.saturate===100;
 return r;
})()
