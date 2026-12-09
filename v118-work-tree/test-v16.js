(async()=>{
 const r={};
 await genMusic('upbeat');
 const mtr=S.tracks.find(t=>t.clips.some(c=>S.media[c.mediaId]&&S.media[c.mediaId].type==='audio'));
 const ac=mtr.clips.find(c=>S.media[c.mediaId]&&S.media[c.mediaId].type==='audio');
 // volume row in anim tab for audio clip
 S.sel={clipId:ac.id};curTab='anim';buildTabs();
 r.volRowAudio=!![...document.querySelectorAll('#tabBody label')].find(l=>l.textContent==='Volume'||l.textContent==='volume');
 // keys: 0 -> 0.1, 2 -> 1.5
 ac.kf.volume=[];kfSet(ac,'volume',0,0.1);kfSet(ac,'volume',2,1.5);
 r.kfMid=+kfVal(ac,'volume',1).toFixed(2); // expect 0.8 linear
 r.clipVolMid=+clipVol(ac,ac.start+1).toFixed(2); // 0.8 clamped fine
 // export mix RMS with low volume keys vs full
 ac.kf.volume=[];kfSet(ac,'volume',0,0.15);kfSet(ac,'volume',ac.dur,0.15);
 const b1=await mixAudio(Math.min(3,ac.start+2));const d1=b1.getChannelData(0);
 let s1=0;for(let i=0;i<d1.length;i+=7)s1+=d1[i]*d1[i];
 ac.kf.volume=[];ac.volume=1;ac.props.volume=1;
 const b2=await mixAudio(Math.min(3,ac.start+2));const d2=b2.getChannelData(0);
 let s2=0;for(let i=0;i<d2.length;i+=7)s2+=d2[i]*d2[i];
 r.rmsLow=+Math.sqrt(s1).toFixed(2);r.rmsFull=+Math.sqrt(s2).toFixed(2);
 r.quieter=r.rmsLow<r.rmsFull*0.5;
 // text clip has no volume row
 const tr=S.tracks.find(t=>t.kind==='text')||newTrack('text');
 const tc=baseClip('text');tr.clips.push(tc);sortTrack(tr);S.sel={clipId:tc.id};buildTabs();
 r.volRowText=!![...document.querySelectorAll('#tabBody label')].find(l=>l.textContent==='Volume');
 // old-project compat: clip without kf.volume
 delete ac.kf.volume;
 r.fallback=+kfVal(ac,'volume',1);ac.volume=0.7;r.fallback2=+kfVal(ac,'volume',1);
 r.clipVolOk=+clipVol(ac,ac.start+1).toFixed(2);
 kfSet(ac,'volume',1,0.5); // should init array on old clip
 r.oldClipKeyAdded=ac.kf.volume.length===1;
 drawPreview();
 r.noCrash=true;
 return r;
})()
