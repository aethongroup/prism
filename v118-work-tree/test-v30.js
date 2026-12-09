(async()=>{
 const r={};
 r.enStr=T("stickers")==="Stickers";
 r.listOk=Array.isArray(STICKERS)&&STICKERS.length===32;
 curTab="media";buildTabs();
 const btns=[...document.querySelectorAll("#tabBody .chips button")].filter(b=>STICKERS.includes(b.textContent));
 r.gridOk=btns.length===STICKERS.length;
 const before=Object.keys(S.media).length;
 const clipsBefore=S.tracks.reduce((n,t)=>n+t.clips.length,0);
 await addSticker("🔥");
 const mids=Object.keys(S.media);
 r.mediaAdded=mids.length===before+1;
 const mid=mids[mids.length-1];
 const m=S.media[mid];
 r.mediaOk=!!m&&m.type==="image"&&m.w===256&&m.h===256;
 const clipsAfter=S.tracks.reduce((n,t)=>n+t.clips.length,0);
 r.clipAdded=clipsAfter===clipsBefore+1;
 const cl=S.tracks.flatMap(t=>t.clips).find(c=>c.mediaId===mid);
 r.clipOk=!!cl&&cl.kind==="image"&&Math.abs(cl.start-S.t)<0.01&&cl.dur>0;
 drawPreview();r.noCrash=true;
 // cleanup test clip so saved state stays clean
 if(cl){const tr=S.tracks.find(t=>t.clips.includes(cl));tr.clips=tr.clips.filter(c=>c!==cl);}
 delete S.media[mid];saveProject(true);
 return r;
})()
