const out={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
  // wait for app
  for(let i=0;i<40&&!(window.S&&S.tracks&&S.tracks.length);i++)await sleep(250);
  out.booted=!!(window.S&&S.tracks.length);
  out.pid=S.pid;
  // sample clip
  await addSampleClip();
  out.clips=S.tracks.map(t=>t.clips.length).join(",");
  const clip=S.tracks[0].clips[0];
  out.hasClip=!!clip;

  // --- ducking ---
  if(clip){
    clip.duck=true;
    // duplicate clip on another track overlapping
    const tr2=newTrack("media");
    const c2=JSON.parse(JSON.stringify(clip));c2.id=uid();c2.duck=false;
    tr2.clips.push(c2);
    const tIn=clip.start+0.5;
    out.duckVol=clipVol(c2,tIn);
    out.duckVolBase=clipVol(c2,null);
    out.duckOk=Math.abs(out.duckVol-c2.volume*0.25)<1e-6&&out.duckVolBase===c2.volume;
    // mixAudio smoke (short project): verify it renders
    try{const buf=await mixAudio(Math.min(projectEnd(),3));out.mixOk=!!buf&&buf.duration>0;}catch(e){out.mixOk="ERR "+e.message;}
    c2.duck=false;
  }

  // --- blur fill pixel test ---
  if(clip){
    const cr=cropOf(clip);cr.x=0.3;cr.w=0.4; // narrow vertical slice
    S.t=clip.start+1;
    clip.fit="fit";drawPreview();
    const px=pctx.getImageData(0,0,pv.width,pv.height).data;
    const sideFit=px[((pv.height>>1)*pv.width+20)*4];
    clip.fit="blur";drawPreview();
    const px2=pctx.getImageData(0,0,pv.width,pv.height).data;
    const sideBlur=px2[((pv.height>>1)*pv.width+20)*4];
    out.sideFit=sideFit;out.sideBlur=sideBlur;
    out.blurOk=sideBlur>sideFit+5;
    cr.x=0;cr.w=1;clip.fit="fit";drawPreview();
  }

  // --- emoji row ---
  const tclip=addTextClip?null:null;
  // add a text clip via the UI button
  document.getElementById("addText").click();
  await sleep(300);
  const sc=selClip();
  out.textClip=sc&&sc.c.kind==="text";
  if(out.textClip){
    // find emoji button: chips row with first button 😀
    const btns=[...document.querySelectorAll("#tabBody .chips button")];
    const em=btns.find(b=>b.textContent==="😀");
    out.emojiFound=!!em;
    if(em){em.click();out.emojiInserted=sc.c.text.str.includes("😀");}
  }

  // --- projects manager ---
  saveProjectNow();
  const pid1=S.pid, name1=S.name, clipCount=S.tracks.reduce((a,t)=>a+t.clips.length,0);
  document.getElementById("btnProjects").click();
  await sleep(200);
  out.modalOpen=document.getElementById("pmod").classList.contains("open");
  out.rowsBefore=document.querySelectorAll("#pmlist .prow").length;
  document.getElementById("btnPmNew").onclick(); // newProject (sync)
  await sleep(300);
  out.newPid=S.pid;out.newIsDiff=S.pid!==pid1;
  out.clipsAfterNew=S.tracks.reduce((a,t)=>a+t.clips.length,0);
  out.indexCount=JSON.parse(localStorage.getItem("prism-projects")).length;
  // switch back
  await openProject(pid1);
  await sleep(400);
  out.backPid=S.pid===pid1;
  out.clipsRestored=S.tracks.reduce((a,t)=>a+t.clips.length,0);
  out.restoreOk=out.clipsRestored===clipCount;
  out.nameRestored=S.name===name1;
  // duplicate current
  dupProject(S.pid);
  out.indexAfterDup=JSON.parse(localStorage.getItem("prism-projects")).length;
}catch(e){out.fatal=e.message+"|"+(e.stack||"").slice(0,300);}
return out;
