const out={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
  // add sample and put on timeline
  await addSampleClip();
  const mids=Object.keys(S.media);
  out.mediaCount=mids.length;
  if(mids.length){
    addClipToTimeline(mids[mids.length-1]);
    await sleep(200);
  }
  const clip=S.tracks[0].clips[0];
  out.hasClip=!!clip;
  if(clip){
    out.clipKind=clip.kind;
    // ducking
    clip.duck=true;
    const tr2=newTrack("media");
    const c2=JSON.parse(JSON.stringify(clip));c2.id=uid();c2.duck=false;
    tr2.clips.push(c2);
    const tIn=clip.start+0.5;
    out.duckVol=clipVol(c2,tIn);
    out.duckOk=Math.abs(out.duckVol-c2.volume*0.25)<1e-6;
    try{const buf=await mixAudio(Math.min(projectEnd(),2.5));out.mixOk=!!buf&&buf.duration>0;}catch(e){out.mixOk="ERR "+e.message;}
    S.tracks.pop(); // remove tr2
    // blur fill
    const cr=cropOf(clip);cr.x=0.3;cr.w=0.4;
    S.t=clip.start+1;
    clip.fit="fit";drawPreview();
    const row=(pv.height>>1)*pv.width;
    let sideFit=pctx.getImageData(0,0,pv.width,pv.height).data[(row+20)*4];
    clip.fit="blur";drawPreview();
    let sideBlur=pctx.getImageData(0,0,pv.width,pv.height).data[(row+20)*4];
    out.sideFit=sideFit;out.sideBlur=sideBlur;
    out.blurOk=sideBlur>sideFit+5;
    cr.x=0;cr.w=1;clip.fit="fit";clip.duck=false;drawPreview();
  }
  // emoji row: select text clip + text tab
  document.getElementById("addText").click();
  await sleep(250);
  const sc=selClip();
  out.textClip=sc&&sc.c.kind==="text";
  curTab="text";buildTabs();
  await sleep(150);
  const btns=[...document.querySelectorAll("#tabBody .chips button")];
  const em=btns.find(b=>b.textContent==="😀");
  out.emojiFound=!!em;
  if(em){em.click();out.emojiInserted=sc.c.text.str.includes("😀");}
  saveProject(true);
}catch(e){out.fatal=e.message+"|"+(e.stack||"").slice(0,300);}
return out;
