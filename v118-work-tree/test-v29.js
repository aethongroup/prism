(async()=>{
 const r={};
 r.enStr=T("ramp")==="Speed ramp"&&T("ramp_mid")==="Slow-mo middle";
 const tr=newTrack("media");
 const fc=document.createElement("canvas");fc.width=32;fc.height=32;
 S.media.v29={id:"v29",name:"v.mp4",type:"video",dur:10,w:32,h:32,el:fc};
 const c=baseClip("video");c.mediaId="v29";c.start=0;c.dur=4;c.in=0;tr.clips.push(c);sortTrack(tr);
 S.sel={clipId:c.id};curTab="edit";buildTabs();
 const chips=[...document.querySelectorAll("#tabBody .chips button")].map(b=>b.textContent);
 r.chips=["Off","Slow to fast","Fast to slow","Slow-mo middle"].every(n=>chips.includes(n));
 // apply slow-to-fast
 const bi=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Slow to fast");
 bi.click();
 r.rampSet=Array.isArray(c.ramp)&&c.ramp.length===2&&Math.abs(c.ramp[0][1]-0.25)<1e-6;
 // srcOf integral: with ramp 0.25->1.8 over 4s, midpoint source ~ (0.25+~1.02)/2*2 ≈ 1.27
 const mid=srcOf(c,2);
 r.integralOk=mid>1.0&&mid<1.6;
 r.endOk=Math.abs(srcOf(c,4)-4*(0.25+1.8)/2)<0.01;
 // off clears
 const ob=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Off");
 ob.click();
 r.cleared=!c.ramp;
 r.srcFallback=srcOf(c,2)===c.in+2*(c.speed||1);
 drawPreview();r.noCrash=true;
 return r;
})()
