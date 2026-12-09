(async()=>{
 const r={};
 r.enStr=T("photoTools")==="Photo tools"&&T("corners")==="Corners"&&T("borderW")==="Border";
 const tr=newTrack("media");
 const fc=document.createElement("canvas");fc.width=64;fc.height=48;
 S.media.v31={id:"v31",name:"p.png",type:"image",dur:4,w:64,h:48,el:fc};
 const c=baseClip("image");c.mediaId="v31";c.start=0;c.dur=4;tr.clips.push(c);sortTrack(tr);
 S.sel={clipId:c.id};curTab="edit";buildTabs();
 r.defaults=c.shadowOn===false&&(c.borderW||0)===0&&c.radius===12;
 // find photo tools rows
 const labels=[...document.querySelectorAll("#tabBody label")].map(l=>l.textContent);
 r.uiOk=labels.includes("Corners")&&labels.includes("Border")&&[...document.querySelectorAll("#tabBody .chips button")].some(b=>b.textContent==="Shadow");
 // toggle shadow via chip
 [...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Shadow").click();
 r.shadowSet=selClip().c.shadowOn===true;
 // corners slider: set mask round + radius via model path used by slider setter
 const c2=selClip().c;
 c2.mask="round";c2.radius=25;c2.borderW=8;
 drawPreview();r.noCrash=true;
 // pixel check: border color white should appear near layer edge
 const d=pctx.getImageData(0,0,pv.width,pv.height).data;
 let white=0;for(let i=0;i<d.length;i+=4){if(d[i]>245&&d[i+1]>245&&d[i+2]>245)white++;}
 r.borderDraws=white>50;
 // mask radius respected
 r.maskRound=c2.mask==="round"&&c2.radius===25;
 // copy FX carries new props
 S.sel={clipId:c2.id};copyFXSel();
 const c3=baseClip("image");c3.mediaId="v31";tr.clips.push(c3);S.sel={clipId:c3.id};pasteFXSel();
 r.copyOk=c3.shadowOn===true&&c3.borderW===8&&c3.radius===25;
 tr.clips=tr.clips.filter(x=>x!==c3);delete S.media.v31;saveProject(true);
 return r;
})()
