(async()=>{
 const r={};
 r.enStr=T("reverse")==="Reverse"&&T("t_revNote").length>10;
 const tr=newTrack("media");
 const sr=44100,n=Math.floor(sr/2);
 const buf=new ArrayBuffer(44+n*2);const dv=new DataView(buf);
 const wstr=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
 wstr(0,"RIFF");dv.setUint32(4,36+n*2,true);wstr(8,"WAVEfmt ");dv.setUint32(16,16,true);
 dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*2,true);
 dv.setUint16(32,2,true);dv.setUint16(34,16,true);wstr(36,"data");dv.setUint32(40,n*2,true);
 for(let i=0;i<n;i++)dv.setInt16(44+i*2,Math.round((i/n)*32000),true);
 S.media.v26={id:"v26",name:"r.wav",type:"audio",dur:0.5,w:0,h:0,el:document.createElement("audio")};
 fileBytes.v26=buf;
 const c=baseClip("audio");c.mediaId="v26";c.start=0;c.dur=0.5;c.volume=1;c.fadeIn=0;c.fadeOut=0;c.reverse=true;
 tr.clips.push(c);sortTrack(tr);
 S.sel={clipId:c.id};curTab="edit";buildTabs();
 const chip=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Reverse");
 r.chipOn=!!chip&&chip.classList.contains("on");
 const out=await mixAudio(0.6);
 const d=out.getChannelData(0);
 r.revAudio=d[10]>d[Math.floor(sr*0.25)]*1.5&&d[Math.floor(sr*0.25)]>d[Math.floor(sr*0.45)]*2;
 chip.click();r.toggles=c.reverse===false;
 chip.click();r.backOn=c.reverse===true;
 drawPreview();r.noCrash=true;
 return r;
})()
