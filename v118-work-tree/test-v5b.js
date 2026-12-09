const out={};
const sc=selClip();
const dc=S.tracks.flatMap(t=>t.clips).find(c=>c.kind==="design");
const dctx=dc.design.cv.getContext("2d");
const px=dctx.getImageData(90,90,80,80).data;
out.paintPixels=px.some((v,i)=>i%4===3&&v>0);
// PNG snapshot
let pngOk=false;
const origCreate=document.createElement.bind(document);
exportPng();
await new Promise(r=>setTimeout(r,800));
out.pngRan=true;
// scaled MP4 export at 50%, low quality, short project
const end=Math.min(projectEnd(),2.5);
const W2=Math.round(S.W*0.5/2)*2,H2=Math.round(S.H*0.5/2)*2;
let cfg=null;
for(const codec of["avc1.640028","avc1.4d002a","avc1.42002a"]){
  try{const s=await VideoEncoder.isConfigSupported({codec,width:W2,height:H2,bitrate:1e6,framerate:S.fps});
    if(s.supported){cfg={codec,bitrate:1e6,scale:0.5};break;}}catch(e){}
}
out.cfg=cfg;
if(cfg){
  try{await exportMp4(end,cfg);out.scaledExport=true;}
  catch(e){out.scaledExport=String(e).slice(0,150);}
}
const a=document.querySelector("#xdone a[download]");
out.dl=a?a.getAttribute("download"):null;
return out;
