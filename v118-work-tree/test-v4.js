const out={};
out.hasVO=!!document.getElementById("btnVO");
out.hasToggleVO=typeof toggleVO==="function";
out.hasSlideshow=typeof addSlideshow==="function";
// sample clip -> timeline
await addSampleClip();
let ids=Object.keys(S.media);
addClipToTimeline(ids[ids.length-1]);
await new Promise(r=>setTimeout(r,200));
out.sampleClips=S.tracks.reduce((n,t)=>n+t.clips.length,0);
// transitions render path (v2 regression check)
const c0=S.tracks.find(t=>t.clips.length).clips[0];
c0.transIn="slideL";c0.fadeIn=0;c0.dur=Math.max(c0.dur,2);
S.sel={clipId:c0.id};S.t=c0.start+0.15;
let ok=true;try{drawPreview();}catch(e){ok=false;out.transErr=String(e);}
out.transRender=ok;
// chroma + pixelate render paths
c0.chroma={on:true,color:"#00ff00",tol:40};c0.fx.pixelate=6;c0.fx.vignette=50;
try{drawPreview();out.chromaPix=true;}catch(e){out.chromaPix=String(e);}
c0.chroma.on=false;c0.fx.pixelate=0;c0.fx.vignette=0;
// undo/redo with fresh reads
const before=S.tracks.reduce((n,t)=>n+t.clips.length,0);
addTextClip();
const afterAdd=S.tracks.reduce((n,t)=>n+t.clips.length,0);
undo();
const afterUndo=S.tracks.reduce((n,t)=>n+t.clips.length,0);
redo();
const afterRedo=S.tracks.reduce((n,t)=>n+t.clips.length,0);
out.undoRedo=[before,afterAdd,afterUndo,afterRedo];
// audio import via generated WAV
const sr=8000,dur=1,n=sr*dur,buf=new ArrayBuffer(44+n*2),dv=new DataView(buf);
const ws=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i));};
ws(0,"RIFF");dv.setUint32(4,36+n*2,true);ws(8,"WAVEfmt ");dv.setUint32(16,16,true);
dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);
dv.setUint32(28,sr*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);
ws(36,"data");dv.setUint32(40,n*2,true);
for(let i=0;i<n;i++)dv.setInt16(44+i*2,Math.sin(i*0.3)*12000,true);
await importFiles([new File([buf],"tone.wav",{type:"audio/wav"})]);
ids=Object.keys(S.media);const am=S.media[ids[ids.length-1]];
out.audioType=am&&am.type;out.audioDur=am&&am.dur;
addClipToTimeline(ids[ids.length-1]);
await new Promise(r=>setTimeout(r,600));
out.audioClipDom=!!document.querySelector(".clip.aud");
out.waveDone=!!(am&&am.waveURL);
// audio Edit tab shows volume/in-point/speed
S.sel={clipId:S.tracks.flatMap(t=>t.clips).find(c=>c.kind==="audio").id};
curTab="edit";buildTabs();
const etxt=document.getElementById("panel").innerText||"";
out.audioEditVol=etxt.includes("Volume");out.audioEditSpeed=etxt.includes("Speed");
out.audioEditNoCrop=!etxt.includes("Crop");
// FX tab pixelate/vignette/presets on video clip
S.sel={clipId:c0.id};curTab="fx";buildTabs();
const ftxt=document.getElementById("panel").innerText||"";
out.fxPixelate=ftxt.includes("Pixelate");out.fxVignette=ftxt.includes("Vignette");out.fxPresets=ftxt.includes("Presets");
// Text tab new controls
const tc=S.tracks.flatMap(t=>t.clips).find(c=>c.kind==="text");
S.sel={clipId:tc.id};curTab="text";buildTabs();
const ttxt=document.getElementById("panel").innerText||"";
out.textAnimCtl=ttxt.includes("Animation");out.spacingCtl=/spacing/i.test(ttxt);out.outlineCtl=ttxt.includes("Outline");
// Media tab slideshow button
S.sel=null;curTab="media";buildTabs();
out.slideshowBtn=(document.getElementById("panel").innerText||"").includes("Slideshow");
drawPreview();
return out;
