const out={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
  for(let i=0;i<40&&!(typeof S!=="undefined"&&S.tracks.length);i++)await sleep(250);
  out.app=typeof S!=="undefined"&&S.tracks.length>0;
  out.gifenc=typeof gifenc!=="undefined"&&typeof gifenc.GIFEncoder==="function";
  // shapes: draw each on empty canvas, count non-bg pixels
  const cv=document.createElement("canvas");cv.width=400;cv.height=400;
  const x=cv.getContext("2d");
  out.shapes={};
  for(const tp of["triangle","line","bubble"]){
    x.fillStyle="#000";x.fillRect(0,0,400,400);
    const c={shape:{type:tp,color:"#ffffff",size:300,filled:true}};
    x.save();x.translate(200,200);drawShape(x,c);x.restore();
    const d=x.getImageData(0,0,400,400).data;
    let lit=0;for(let i=0;i<d.length;i+=4)if(d[i]>100)lit++;
    out.shapes[tp]=lit;
  }
  out.shapesOk=out.shapes.triangle>5000&&out.shapes.line>1000&&out.shapes.bubble>5000;
  // GIF export on a short sample
  await addSampleClip();
  const mids=Object.keys(S.media);
  addClipToTimeline(mids[mids.length-1]);
  await sleep(300);
  S.t=0;
  const t0=performance.now();
  await exportGif(1.2); // ~14 frames
  out.gifSecs=((performance.now()-t0)/1000).toFixed(1);
  const link=document.querySelector("#xdone a");
  out.gifLink=!!link&&link.download.endsWith(".gif");
  if(link){
    // fetch the blob URL to check size + magic
    const b=await (await fetch(link.href)).blob();
    out.gifSize=b.size;
    const head=new Uint8Array(await b.slice(0,6).arrayBuffer());
    out.gifMagic=String.fromCharCode(...head);
  }
  document.getElementById("xmodal").classList.remove("open");
}catch(e){out.fatal=e.message+"|"+(e.stack||"").slice(0,300);}
return out;
