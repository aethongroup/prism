const out={};
try{
  const end=projectEnd();out.end=end;
  const bitrate=Math.min(14e6,Math.round(S.W*S.H*S.fps*0.16));
  let cfg=null;
  for(const codec of["avc1.640028","avc1.4d002a","avc1.42002a","avc1.42001f"]){
    try{const s=await VideoEncoder.isConfigSupported({codec,width:S.W,height:S.H,bitrate,framerate:S.fps});
      if(s.supported){cfg={codec,bitrate};break;}}catch(e){}
  }
  out.cfg=cfg;
  if(!cfg)return out;
  await exportMp4(end,cfg);
  out.exportOk=true;
}catch(e){out.err=String(e&&e.stack||e).slice(0,300);}
const a=document.querySelector("#xdone a[download]");
out.dl=a?a.getAttribute("download"):null;
out.blobSize=a&&a.href.startsWith("blob:")?"blob-present":null;
return out;
