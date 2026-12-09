(async()=>{
 const r={};
 r.enStr=T("temperature")==="Temperature"&&T("tint")==="Tint";
 // media clip with real drawable
 const tr=newTrack("media");
 const _fc=document.createElement("canvas");_fc.width=64;_fc.height=64;
 const fx2=_fc.getContext("2d");fx2.fillStyle="#808080";fx2.fillRect(0,0,64,64);
 S.media.v23={id:"v23",name:"g.png",type:"image",dur:5,w:64,h:64,el:_fc};
 const c=baseClip("image");c.mediaId="v23";c.start=0;c.dur=5;tr.clips.push(c);sortTrack(tr);
 S.sel={clipId:c.id};curTab="fx";buildTabs();
 const body=document.getElementById("tabBody");
 const labels=[...body.querySelectorAll("label,span,div")].map(e=>e.textContent);
 r.fxSliders=labels.some(t=>t==="Temperature")&&labels.some(t=>t==="Tint");
 // pixel shift with temperature
 const cv=document.createElement("canvas");cv.width=320;cv.height=180;const cx=cv.getContext("2d");
 const snap=()=>{renderFrame(cx,0.5,320,180);const d=cx.getImageData(160,90,1,1).data;return d[0]+","+d[1]+","+d[2];};
 c.fx.temp=0;c.fx.tint=0;const base=snap();
 c.fx.temp=90;const warm=snap();
 r.tempChanges=base!==warm;
 c.fx.temp=0;c.fx.tint=-90;const green=snap();
 r.tintChanges=warm!==green&&base!==green;
 c.fx.temp=0;c.fx.tint=0;
 // shape gradient chips
 const str=newTrack("shape");
 const sc=baseClip("shape");sc.shape={type:"rect",color:"#7c5cff",size:120,filled:true};sc.start=0;sc.dur=3;
 str.clips.push(sc);sortTrack(str);S.sel={clipId:sc.id};curTab="shape";buildTabs();
 const chips=[...document.querySelectorAll("#tabBody .chips button")].map(b=>b.textContent);
 r.shapeChips=["Off","Aurora","Sunset","Gold","Ice"].every(n=>chips.includes(n));
 const ib=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Ice");
 ib.click();
 r.shapeGradSet=Array.isArray(sc.shape.grad)&&sc.shape.grad[0]==="#4facfe";
 const origLG=CanvasRenderingContext2D.prototype.createLinearGradient;
 let called=0;
 CanvasRenderingContext2D.prototype.createLinearGradient=function(){called++;return origLG.apply(this,arguments);};
 try{renderFrame(cx,0.5,320,180);}finally{CanvasRenderingContext2D.prototype.createLinearGradient=origLG;}
 r.shapeGradRendered=called>0;
 const ob=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Off");
 ob.click();
 r.shapeGradOff=sc.shape.grad===null;
 drawPreview();
 r.noCrash=true;
 return r;
})()
