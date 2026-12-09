(async()=>{
 const r={};
 r.enStr=T("tr_iris")==="Iris"&&T("tr_blur")==="Blur"&&T("tr_glitch")==="Glitch"&&T("tr_flip")==="Flip";
 const tr=newTrack("media");
 const _fc=document.createElement("canvas");_fc.width=64;_fc.height=64;
 const f2=_fc.getContext("2d");f2.fillStyle="#40c080";f2.fillRect(0,0,64,64);
 S.media.v24={id:"v24",name:"g.png",type:"image",dur:6,w:64,h:64,el:_fc};
 const c=baseClip("image");c.mediaId="v24";c.start=0;c.dur=6;tr.clips.push(c);sortTrack(tr);
 S.sel={clipId:c.id};curTab="edit";buildTabs();
 const opts=[...document.querySelectorAll("#tabBody select option")].map(o=>o.textContent);
 r.transChips=["Iris","Blur","Glitch","Flip"].every(n=>opts.includes(n));
 // fade cap raised
 const sliders=[...document.querySelectorAll("#tabBody input[type=range]")];
 r.fadeCap5=sliders.some(s=>s.max==="5");
 const cv=document.createElement("canvas");cv.width=320;cv.height=180;const cx=cv.getContext("2d");
 // iris: at mid-transition the center renders but corners clipped
 c.transIn="iris";c.fadeIn=2;c.fadeOut=0;
 renderFrame(cx,0.6,320,180);
 const center=cx.getImageData(160,90,1,1).data, corner=cx.getImageData(4,4,1,1).data;
 r.irisClips=center[1]>corner[1]+20&&(corner[0]<40&&corner[1]<60&&corner[2]<60);
 // flip: at early transition width shrinks (sample horizontal extent of colored pixels)
 c.transIn="flip";c.fadeIn=2;
 renderFrame(cx,0.2,320,180);
 const row=cx.getImageData(0,90,320,1).data;
 let lo=320,hi=0;for(let x=0;x<320;x++){if(row[x*4+1]>100){lo=Math.min(lo,x);hi=Math.max(x,hi);}}
 r.flipNarrows=(hi-lo)<160;
 // glitch: deterministic offsets shift pixels vs no transition
 c.transIn="glitch";c.fadeIn=2;
 renderFrame(cx,0.4,320,180);
 const g1=cx.getImageData(0,0,320,180).data.join();
 c.transIn="fade";
 renderFrame(cx,0.4,320,180);
 const g0=cx.getImageData(0,0,320,180).data.join();
 r.glitchShifts=g1!==g0;
 // blur: filter string picks up blur during transition
 c.transIn="blur";c.fadeIn=2;
 let seen="";
 const desc=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"filter");
 // do not override accessor; instead check pixel difference vs sharp render
 c.fx.blur=0;
 renderFrame(cx,0.3,320,180);
 const b1=cx.getImageData(0,0,320,180).data.join();
 c.transIn="fade";
 renderFrame(cx,0.3,320,180);
 const b0=cx.getImageData(0,0,320,180).data.join();
 r.blurChanges=b1!==b0;
 c.transIn="fade";c.fadeIn=0;
 drawPreview();
 r.noCrash=true;
 return r;
})()
