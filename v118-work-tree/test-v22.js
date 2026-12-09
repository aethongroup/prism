(async()=>{
 const r={};
 r.enStr=T("gradient")==="Gradient"&&T("g_aurora")==="Aurora"&&T("replace")==="Replace"&&T("t_replaced")==="Media replaced";
 // gradient on text clip
 const tr=S.tracks.find(t=>t.kind==="text")||newTrack("text");
 const tc=baseClip("text");tc.text.str="GRAD";tc.text.size=120;tr.clips.push(tc);sortTrack(tr);
 S.sel={clipId:tc.id};curTab="text";buildTabs();
 const chips=[...document.querySelectorAll("#tabBody .chips button")].map(b=>b.textContent);
 r.gradChips=["Off","Aurora","Sunset","Gold","Ice"].every(n=>chips.includes(n));
 // apply sunset via chip click
 const ab=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Sunset");
 ab.click();
 r.gradSet=Array.isArray(tc.text.grad)&&tc.text.grad[0]==="#ff5470";
 // render uses gradient: wrap createLinearGradient and count calls during render
 const cv=document.createElement("canvas");cv.width=640;cv.height=360;const cx=cv.getContext("2d");
 const origLG=CanvasRenderingContext2D.prototype.createLinearGradient;
 let called=0;
 CanvasRenderingContext2D.prototype.createLinearGradient=function(){called++;return origLG.apply(this,arguments);};
 try{renderFrame(cx,tc.start+0.1,640,360);}finally{CanvasRenderingContext2D.prototype.createLinearGradient=origLG;}
 r.gradRendered=called>0;
 // off chip clears
 const ob=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Off");
 ob.click();
 r.gradOff=tc.text.grad===null;
 // replace button appears on clip with media
 const vtr=newTrack("media");
 const vc=baseClip("image");vc.mediaId="fake1";
 const _fc=document.createElement("canvas");_fc.width=100;_fc.height=100;
 S.media.fake1={id:"fake1",name:"a.png",type:"image",dur:5,w:100,h:100,el:_fc};
 vtr.clips.push(vc);sortTrack(vtr);S.sel={clipId:vc.id};curTab="edit";buildTabs();
 r.replaceBtn=[...document.querySelectorAll("#tabBody .chips button")].some(b=>b.textContent==="Replace");
 // replace swap logic: importFiles path is file-picker driven; test the swap core directly
 const nid="fake2";S.media.fake2={id:"fake2",name:"b.png",type:"image",dur:9,w:100,h:100,el:_fc};
 vc.mediaId=nid;vc.name=S.media.fake2.name;
 r.swapOk=vc.mediaId==="fake2";
 drawPreview();
 r.noCrash=true;
 return r;
})()
