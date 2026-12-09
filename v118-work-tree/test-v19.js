(async()=>{
 const r={};
 r.enStr=T("sfx")==="Sound effects"&&T("sfx_whoosh")==="Whoosh"&&T("sfx_impact")==="Impact"&&T("t_sfx")==="Sound effect added";
 r.btn=!!$("btnSfx");
 // sheet opens with 6 chips
 openSfx();
 r.sheetOpen=$("sfxOv").classList.contains("open");
 r.chips=[...document.querySelectorAll("#sfxBox .chips button")].map(b=>b.textContent);
 r.chipCount=r.chips.length===6;
 // generate all six, verify each lands as audio clip with expected duration
 const expect={whoosh:1.2,riser:1.5,pop:0.25,click:0.08,ding:1.2,impact:1.0};
 r.durs={};r.allOk=true;
 for(const k of Object.keys(expect)){
   const n0=S.tracks.reduce((a,t)=>a+t.clips.length,0);
   await genSfx(k);
   const n1=S.tracks.reduce((a,t)=>a+t.clips.length,0);
   const added=n1===n0+1;
   const clip=S.tracks.flatMap(t=>t.clips).slice(-1)[0];
   const m=clip&&S.media[clip.mediaId];
   const durOk=m&&Math.abs(m.dur-expect[k])<0.05;
   const nameOk=m&&m.name.toLowerCase().includes(k);
   r.durs[k]=m?+m.dur.toFixed(2):null;
   if(!(added&&durOk&&nameOk))r.allOk=false;
 }
 r.allSix=r.allOk;
 // overlay closed after pick
 r.sheetClosed=!$("sfxOv").classList.contains("open");
 // audio actually has signal (decode ding via mix of first sfx media)
 const mSfx=S.media[Object.keys(S.media).find(id=>(S.media[id].name||"").includes("ding"))];
 r.dingFound=!!mSfx;
 if(mSfx&&mSfx.el){r.dingDur=+mSfx.el.duration.toFixed(2);}
 drawPreview();
 r.noCrash=true;
 return r;
})()
