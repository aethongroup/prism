const out={};
await addSampleClip();
const ids=Object.keys(S.media);addClipToTimeline(ids[ids.length-1]);
const c=S.tracks.flatMap(t=>t.clips).find(x=>x.kind==="video");
S.sel={clipId:c.id};
// motion presets render for each type
let ok=true,err=null;
for(const m of["shake","pulse","float","wobble","bounceIn","spinIn"]){
  c.motion=m;S.t=c.start+0.3;
  try{drawPreview();}catch(e){ok=false;err=m+":"+e;break;}
}
out.motionRender=ok;if(err)out.err=String(err);
c.motion="none";
// motion select present in Anim tab
curTab="anim";buildTabs();
out.motionCtl=(document.getElementById("panel").innerText||"").includes("Motion preset");
// bounceIn actually scales: compare pixel at center at t=0.05 vs full
c.motion="bounceIn";
S.t=c.start+0.05;drawPreview();
const ctx=document.getElementById("preview").getContext("2d");
const early=ctx.getImageData(200,100,8,8).data.reduce((a,v)=>a+v,0);
S.t=c.start+1.5;drawPreview();
const late=ctx.getImageData(200,100,8,8).data.reduce((a,v)=>a+v,0);
out.bounceChangesPixels=early!==late;
// es dictionary now covers motion strings
await setLang("es");
out.esMotion=T("motion");
out.esShake=T("mo_shake");
await setLang("en");
return out;
