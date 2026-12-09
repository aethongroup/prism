(async()=>{
 const r={};
 r.enStr=T("beatSync")==="Beat markers"&&T("t_beats").includes("{n}");
 const sr=44100,n=sr*1;
 const buf=new ArrayBuffer(44+n*2);const dv=new DataView(buf);
 const wstr=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
 wstr(0,"RIFF");dv.setUint32(4,36+n*2,true);wstr(8,"WAVEfmt ");dv.setUint32(16,16,true);
 dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*2,true);
 dv.setUint16(32,2,true);dv.setUint16(34,16,true);wstr(36,"data");dv.setUint32(40,n*2,true);
 const beatsAt=[0.10,0.35,0.60,0.85];
 for(let i=0;i<n;i++){
   let v=0;
   for(const b of beatsAt){const dt=i/sr-b;if(dt>0&&dt<0.03)v+=Math.sin(dt*2*Math.PI*880)*Math.exp(-dt*90)*0.9;}
   dv.setInt16(44+i*2,Math.round(v*32000),true);
 }
 S.media.v27={id:"v27",name:"b.wav",type:"audio",dur:1,w:0,h:0,el:document.createElement("audio")};
 fileBytes.v27=buf;
 const beats=await detectBeats("v27",0,1,1);
 r.detected=Array.isArray(beats)&&beats.length>=3&&beats.length<=6;
 r.positions=beatsAt.every(b=>beats.some(x=>Math.abs(x-b)<0.06));
 const tr=newTrack("media");
 const c=baseClip("audio");c.mediaId="v27";c.start=2;c.dur=1;tr.clips.push(c);sortTrack(tr);
 S.sel={clipId:c.id};curTab="edit";buildTabs();
 const chip=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Beat markers");
 r.chip=!!chip;
 const m0=(S.markers||[]).length;
 chip.dispatchEvent(new Event("click"));
 await new Promise(res=>setTimeout(res,1500));
 r.markersAdded=(S.markers||[]).length>=m0+3;
 r.offsetOk=(S.markers||[]).some(m=>Math.abs(m-(2+0.35))<0.06);
 drawPreview();r.noCrash=true;
 return r;
})()
