(async()=>{
 const r={};
 r.enStr=["Shutter","Zap","Chime","Horn","Heartbeat","Bubble"].every(k=>typeof T("sfx_"+k.toLowerCase())==="string"&&T("sfx_"+k.toLowerCase())===k);
 const before=Object.keys(S.media).length;
 for(const k of ["shutter","zap","chime","horn","heartbeat","bubble"])await genSfx(k);
 r.allGen=Object.keys(S.media).length===before+6;
 const durs={shutter:0.25,zap:0.4,chime:1.6,horn:0.8,heartbeat:0.9,bubble:0.35};
 let ok=0;
 for(const id of Object.keys(S.media).slice(-6)){
   const m=S.media[id];
   const want=durs[m.name.replace("SFX - ","").replace(".wav","")];
   if(want&&Math.abs(m.dur-want)<0.08)ok++;
 }
 r.dursOk=ok===6;
 drawPreview();r.noCrash=true;
 return r;
})()
