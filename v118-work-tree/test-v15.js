(async()=>{
 const r={};
 r.btnFit=!!document.getElementById('btnFit');
 // two tracks with visible content
 const mk=async(color,name)=>{
   const cv=document.createElement('canvas');cv.width=320;cv.height=240;
   cv.getContext('2d').fillStyle=color;cv.getContext('2d').fillRect(0,0,320,240);
   const blob=await new Promise(res=>cv.toBlob(res,'image/png'));
   await importFiles([new File([blob],name,{type:'image/png'})]);
   const id=Object.keys(S.media).pop();addClipToTimeline(id);
   const sc=selClip();sc.c.start=0;sc.c.dur=4;sortTrack(sc.tr);return sc;
 };
 const a=await mk('#ff2222','a.png');
 const b=await mk('#22ff22','b.png'); // newer track draws on top
 const pv=document.getElementById('preview');const ctx=pv.getContext('2d');
 const mid=()=>{S.t=2;drawPreview();const d=ctx.getImageData(640,360,1,1).data;return [d[0],d[1],d[2]];};
 r.beforeHide=mid(); // expect green (top track)
 b.tr.hidden=true;drawPreview();
 r.afterHide=mid(); // expect red
 b.tr.hidden=false;
 // track buttons exist
 renderTimeline();
 r.trackBtns=document.querySelectorAll('#tlTracks .tlabel button').length;
 // mute path: genMusic on a track, mute it, mixAudio should return null when all muted
 await genMusic('chill');
 const mtr=S.tracks.find(t=>t.clips.some(c=>S.media[c.mediaId]&&S.media[c.mediaId].type==='audio'));
 mtr.muted=true;
 const buf1=await mixAudio(2).catch(()=>null);
 r.mutedMixNull=(buf1===null);
 mtr.muted=false;
 const buf2=await mixAudio(2).catch(()=>null);
 r.unmutedMix=(buf2?buf2.length>0:false);
 // lock
 a.tr.locked=true;
 S.sel={clipId:a.c.id};S.t=1;drawPreview();
 const n0=S.tracks.reduce((x,t)=>x+t.clips.length,0);
 splitSelected();
 r.splitBlocked=S.tracks.reduce((x,t)=>x+t.clips.length,0)===n0;
 delSelected();
 r.deleteBlocked=!!S.tracks.flatMap(t=>t.clips).find(c=>c.id===a.c.id);
 a.tr.locked=false;
 // fit
 const p0=S.pps;document.getElementById('btnFit').click();
 r.fitChanged=S.pps!==p0;
 return r;
})()
