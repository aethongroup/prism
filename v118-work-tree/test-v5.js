const out={};
out.hasDesignBtn=!!document.getElementById("addDesign");
// design clip + painting
addDesignClip();
let sc=selClip();
out.designSel=sc&&sc.c.kind==="design";
out.paintArmed=Paint.armed;
// paint two strokes programmatically (same path as pointer handler)
const c=sc.c;
const st1={t:"brush",color:"#ff5500",size:40,opacity:1,pts:[[100,100],[300,200],[500,300]]};
c.design.strokes.push(st1);
const st2={t:"eraser",color:"#000",size:60,opacity:1,pts:[[300,200],[320,220]]};
c.design.strokes.push(st2);
redrawDesign(c);drawPreview();
const dctx=c.design.cv.getContext("2d");
const px=dctx.getImageData(0,0,60,60).data;
out.paintPixels=px.some((v,i)=>i%4===3&&v>0);
// undo stroke + clear
c.design.strokes.pop();redrawDesign(c);
out.afterUndoStrokes=c.design.strokes.length;
// design renders into main preview
S.t=c.start+1;drawPreview();
const main=document.getElementById("preview").getContext("2d");
const mp=main.getImageData(Math.floor(1280*0.23),Math.floor(720*0.28),4,4).data;
out.designOnPreview=mp.some(v=>v>0);
// edit tab shows paint panel
curTab="edit";buildTabs();
const et=document.getElementById("panel").innerText||"";
out.paintPanel=et.includes("Brush size")&&et.includes("Eraser")&&et.includes("Undo stroke");
out.maskRow=et.includes("Mask");
// mask render on design + video
c.mask="circle";let ok=true;try{drawPreview();}catch(e){ok=false;out.maskErr=String(e);}
out.maskDesign=ok;c.mask="none";
// sample video + mask
await addSampleClip();
let ids=Object.keys(S.media);addClipToTimeline(ids[ids.length-1]);
const vc=S.tracks.flatMap(t=>t.clips).find(x=>x.kind==="video");
S.sel={clipId:vc.id};vc.mask="round";S.t=vc.start+0.5;
try{drawPreview();out.maskVideo=true;}catch(e){out.maskVideo=String(e);}
vc.mask="none";
// templates
tplTitle();
tplLower();
out.afterTpls=S.tracks.reduce((n,t)=>n+t.clips.length,0);
// GIF import via CORS-friendly wikimedia
try{
  const r=await fetch("https://upload.wikimedia.org/wikipedia/commons/2/2c/Rotating_earth_%28large%29.gif");
  const b=await r.blob();
  await importFiles([new File([b],"earth.gif",{type:"image/gif"})]);
  ids=Object.keys(S.media);const gm=S.media[ids[ids.length-1]];
  out.gifType=gm&&gm.type;out.gifDur=gm&&gm.dur;
  addClipToTimeline(ids[ids.length-1]);
  const gc=S.tracks.flatMap(t=>t.clips).find(x=>x.mediaId===ids[ids.length-1]);
  S.t=gc.start+0.3;drawPreview();out.gifRender=true;
}catch(e){out.gifErr=String(e).slice(0,120);}
// export options UI
document.getElementById("btnExport").click();
const xt=document.getElementById("xdone").innerText||"";
out.xOpts=xt.includes("Format")&&xt.includes("Quality")&&xt.includes("Resolution")&&xt.includes("PNG");
document.getElementById("xmodal").classList.remove("open");
return out;
