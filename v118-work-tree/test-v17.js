(async()=>{
 const r={};
 r.enStr=T("copyFX")==="Copy FX"&&T("pasteFX")==="Paste FX"&&T("mood_lofi")==="Lo-Fi"&&T("mood_epic")==="Epic"&&T("mood_dreamy")==="Dreamy";
 // mood defs
 r.moods=["chill","upbeat","dark","bright","lofi","epic","dreamy"].every(k=>!!MUSIC_MOODS[k]);
 // copy/paste FX between two shape clips
 const tr=S.tracks.find(t=>t.kind==="shape")||newTrack("shape");
 const c1=baseClip("shape");c1.name="A";tr.clips.push(c1);sortTrack(tr);
 const c2=baseClip("shape");c2.name="B";c2.start=c1.start+c1.dur+1;tr.clips.push(c2);sortTrack(tr);
 c1.fx.sepia=80;c1.fx.pixelate=12;c1.blend="screen";c1.volume=0.5;c1.speed=1.5;c1.fadeIn=0.7;
 c1.chroma={on:true,color:"#00ff00",tol:42,smooth:9};c1.flipX=true;c1.motion="zoomIn";c1.kf.scale=[{t:0.5,v:1.8,ease:"easeOut"}];c1.props.rot=15;
 S.sel={clipId:c1.id};copyFXSel();
 S.sel={clipId:c2.id};pasteFXSel();
 r.pasteSepia=c2.fx.sepia===80&&c2.fx.pixelate===12;
 r.pasteBlend=c2.blend==="screen";r.pasteVol=c2.volume===0.5;r.pasteSpeed=c2.speed===1.5;
 r.pasteFade=c2.fadeIn===0.7;r.pasteChroma=c2.chroma.on===true&&c2.chroma.tol===42;
 r.pasteFlip=c2.flipX===true;r.pasteMotion=c2.motion==="zoomIn";
 r.pasteKf=c2.kf.scale.length===1&&c2.kf.scale[0].v===1.8;r.pasteRot=c2.props.rot===15;
 // deep copy: mutating c1 must not affect c2
 c1.fx.sepia=10;c1.kf.scale[0].v=9;c1.chroma.tol=99;
 r.deepCopy=c2.fx.sepia===80&&c2.kf.scale[0].v===1.8&&c2.chroma.tol===42;
 // buttons present in edit tab (needs non-text/shape clip: use design clip? use image-less video clip kind)
 const vtr=S.tracks.find(t=>t.kind==="video")||newTrack("video");
 const vc=baseClip("video");vtr.clips.push(vc);sortTrack(vtr);S.sel={clipId:vc.id};curTab="edit";buildTabs();
 const btns=[...document.querySelectorAll("#tabBody button")].map(b=>b.textContent);
 r.copyBtn=btns.includes("Copy FX");r.pasteBtn=btns.includes("Paste FX");
 // new music mood generates a clip with expected duration
 const n0=S.tracks.reduce((a,t)=>a+t.clips.length,0);
 await genMusic("lofi");
 const n1=S.tracks.reduce((a,t)=>a+t.clips.length,0);
 r.lofiAdded=n1===n0+1;
 const mc=S.tracks.flatMap(t=>t.clips).find(c=>c.name&&c.name.toLowerCase().includes("lofi"))||S.tracks.flatMap(t=>t.clips)[n1-1];
 const expect=4*4*60/76;
 r.lofiDur=mc?+mc.dur.toFixed(2):null;r.lofiDurOk=mc?Math.abs(mc.dur-expect)<0.2:false;
 await genMusic("epic");await genMusic("dreamy");
 r.allMoodsGen=S.tracks.reduce((a,t)=>a+t.clips.length,0)===n0+3;
 drawPreview();
 r.noCrash=true;
 return r;
})()
