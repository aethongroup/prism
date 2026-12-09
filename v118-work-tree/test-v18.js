(async()=>{
 const r={};
 r.enStr=T("loop")==="Loop"&&T("marker")==="Marker"&&T("rippleDel")==="Ripple delete";
 // markers: add two, dedupe/toggle, render
 S.t=3.2;toggleMarker();S.t=7.6;toggleMarker();
 r.markersAdded=S.markers.length===2&&Math.abs(S.markers[0]-3.2)<0.001;
 renderTimeline();
 r.markersDom=document.querySelectorAll("#ruler .mark").length===2;
 // marker click seeks (simulate handler by clicking the DOM node)
 const mk=document.querySelector("#ruler .mark");
 mk.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));
 r.markerSeek=Math.abs(S.t-3.2)<0.001;
 // toggle removes when playhead on marker
 S.t=3.25;toggleMarker();
 r.markerToggleOff=S.markers.length===1&&Math.abs(S.markers[0]-7.6)<0.001;
 // keyboard M adds marker
 S.t=1.1;window.dispatchEvent(new KeyboardEvent("keydown",{key:"m"}));
 r.keyM=S.markers.length===2;
 // ripple delete: track with three clips
 const tr=newTrack("media");
 const a=baseClip("image");a.start=0;a.dur=2;tr.clips.push(a);
 const b=baseClip("image");b.start=2;b.dur=3;tr.clips.push(b);
 const c=baseClip("image");c.start=5.5;c.dur=2;tr.clips.push(c);
 S.sel={clipId:b.id};rippleDelete();
 r.rippleGone=!tr.clips.some(x=>x.id===b.id);
 r.rippleShift=Math.abs(tr.clips.find(x=>x.id===c.id).start-2.5)<0.001;
 r.rippleUntouched=tr.clips.find(x=>x.id===a.id).start===0;
 // ripple button present in edit tab
 const vc=baseClip("image");const tr2=S.tracks.find(t=>t.kind!=="text")||newTrack("media");tr2.clips.push(vc);sortTrack(tr2);
 S.sel={clipId:vc.id};curTab="edit";buildTabs();
 const btns=[...document.querySelectorAll("#tabBody button")].map(b=>b.textContent);
 r.rippleBtn=btns.includes("Ripple delete");
 // loop: enable, play past end -> wraps instead of pause
 S.loop=true;$("btnLoop").classList.toggle("on",S.loop);
 r.loopBtnOn=$("btnLoop").classList.contains("on");
 S.t=projectEnd()-0.05;
 await play();
 await new Promise(res=>setTimeout(res,900));
 r.loopWrapped=S.playing===true&&S.t<projectEnd()-0.05;
 r.loopStillPlaying=S.playing===true;
 pause();
 // keyboard L toggles loop off
 window.dispatchEvent(new KeyboardEvent("keydown",{key:"l"}));
 r.keyL=S.loop===false;
 // persistence round-trip
 S.loop=true;S.markers=[1.1,7.6];saveProjectNow();
 const d=JSON.parse(localStorage.getItem("prism-project:"+S.pid));
 r.persistMarkers=Array.isArray(d.markers)&&d.markers.length===2;
 r.persistLoop=d.loop===true;
 r.noCrash=true;
 return r;
})()
