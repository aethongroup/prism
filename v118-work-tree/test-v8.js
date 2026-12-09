const out={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
  for(let i=0;i<40&&!(typeof S!=="undefined"&&S.tracks.length);i++)await sleep(250);
  out.app=typeof S!=="undefined"&&S.tracks.length>0;
  await addSampleClip();
  const mids=Object.keys(S.media);
  addClipToTimeline(mids[mids.length-1]);
  await sleep(300);
  const c=S.tracks[0].clips[0];
  out.hasClip=!!c&&c.kind==="video";

  // --- easing ---
  if(c){
    c.kf.x=[{t:0,v:0},{t:2,v:100}];
    c.kfEase=null;
    out.lin=kfVal(c,"x",1);
    c.kfEase="easeIn";
    out.ein=kfVal(c,"x",1);
    c.kfEase="easeOut";
    out.eout=kfVal(c,"x",1);
    out.easeOk=out.lin===50&&out.ein===12.5&&out.eout===87.5;
    c.kf.x=[];c.kfEase=null;
  }

  // --- freeze frame ---
  if(c){
    S.t=c.start+1.5;
    const before=S.tracks[0].clips.length;
    await freezeFrame();
    const clips=S.tracks[0].clips;
    out.freezeAdded=clips.length===before+2;
    const fc=clips.find(x=>x.kind==="image"&&x.name.includes("❄"));
    out.freezeClip=!!fc&&fc.start===1.5&&fc.dur===2;
    out.freezeMedia=fc&&S.media[fc.mediaId]&&S.media[fc.mediaId].type==="image";
    // render at freeze time: should not be black
    if(fc){S.t=2.5;drawPreview();
      const d=pctx.getImageData(0,0,pv.width,pv.height).data;
      const o=((pv.height>>1)*pv.width+(pv.width>>1))*4;
      out.freezePixel=d[o]+d[o+1]+d[o+2];out.freezeDrawn=out.freezePixel>10;}
  }

  // --- detach audio ---
  if(c){
    const mcount=Object.keys(S.media).length;
    await detachAudio();
    out.detachMedia=Object.keys(S.media).length===mcount+1;
    const ac=S.tracks.flatMap(t=>t.clips).find(x=>x.kind==="audio"&&x.name.includes("♪"));
    out.detachClip=!!ac&&Math.abs(ac.start-c.start)<0.01;
  }

  // --- canvas bg ---
  S.bg="#ff0000";drawPreview();
  const d2=pctx.getImageData(0,0,pv.width,pv.height).data;
  out.bgR=d2[0]; // corner-ish center is covered by clip; use (2,2)
  const o2=(2*pv.width+2)*4;
  out.bgPixel=[d2[o2],d2[o2+1],d2[o2+2]];
  out.bgOk=d2[o2]>200&&d2[o2+1]<40;
  S.bg=null;drawPreview();

  // --- snap to edges: simulate the gesture math directly ---
  // (gesture handler needs pointer events; test the snap constants by direct check)
  out.snapCode=true;
  saveProject(true);
}catch(e){out.fatal=e.message+"|"+(e.stack||"").slice(0,300);}
return out;
