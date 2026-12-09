
"use strict";
/* ---------- Sample clip generator ---------- */
async function addSampleClip(){
  try{
    const cv=document.createElement("canvas");cv.width=960;cv.height=540;const x=cv.getContext("2d");
    const stream=cv.captureStream(30);
    const mime=webmMime();
    const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:6e6}:undefined);
    const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    const stopped=new Promise(r=>rec.onstop=r);
    rec.start();
    const t0=performance.now(),dur=4000;
    await new Promise(res=>{
      const draw=()=>{
        const el=(performance.now()-t0)/1000;
        const g=x.createLinearGradient(0,0,960,540);
        g.addColorStop(0,"#0a0618");g.addColorStop(.5,"#131038");g.addColorStop(1,"#001d1a");
        x.fillStyle=g;x.fillRect(0,0,960,540);
        for(let i=0;i<3;i++){
          const cx2=480+Math.sin(el*1.2+i*2.1)*320,cy2=270+Math.cos(el*0.9+i*1.7)*160;
          const rg=x.createRadialGradient(cx2,cy2,10,cx2,cy2,240);
          const col=i===0?"124,92,255":i===1?"0,224,198":"255,84,112";
          rg.addColorStop(0,"rgba("+col+",.5)");rg.addColorStop(1,"rgba("+col+",0)");
          x.fillStyle=rg;x.beginPath();x.arc(cx2,cy2,240,0,7);x.fill();
        }
        x.fillStyle="#fff";x.font="800 84px Inter, system-ui, sans-serif";x.textAlign="center";
        x.globalAlpha=clamp(el*2,0,1);
        x.fillText("PRISM",480,270+Math.sin(el*2)*14);
        x.font="400 26px Inter, system-ui, sans-serif";x.fillStyle="#9aa2c8";
        x.fillText("AETHON TECHNOLOGY GROUP",480,330);
        x.globalAlpha=1;
        if(performance.now()-t0<dur)requestAnimationFrame(draw);else res();
      };
      draw();
    });
    rec.stop();await stopped;
    const blob=new Blob(chunks,{type:"video/webm"});
    const f=new File([blob],"PRISM Sample.webm",{type:"video/webm"});
    await importFiles([f]);
  }catch(e){toast("Sample failed: "+e.message);}
}
function webmMime(){
  for(const m of["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"])
    if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return m;
  return"";
}

/* ---------- Export ---------- */
let xCancel=false;
const tick=()=>new Promise(r=>setTimeout(r,0));
function setStage(s){$("xstage").textContent=s;}
function setBar(f){$("xbarFill").style.width=Math.round(f*100)+"%";$("xpct").textContent=Math.round(f*100)+"%";}
$("btnXCancel").onclick=()=>{xCancel=true;};
$("btnExport").onclick=()=>{
  const end=projectEnd();
  if(end<=0.05){toast(T("emptyTl"));return;}
  pause();xCancel=false;
  $("xmodal").classList.add("open");
  $("xrun").style.display="none";
  buildXOpts(end);
};
function buildXOpts(end){
  const d=$("xdone");d.style.display="block";d.innerHTML="";
  setStage(T("expOpts"));setBar(0);
  const mkSel=(label,opts,def)=>{
    const row=document.createElement("div");row.className="row";
    const lb=document.createElement("label");lb.textContent=label;row.appendChild(lb);
    const sel=document.createElement("select");
    for(const [v,txt] of opts){const o=document.createElement("option");o.value=v;o.textContent=txt;sel.appendChild(o);}
    sel.value=def;row.appendChild(sel);d.appendChild(row);return sel;
  };
  const fmt=mkSel(T("expFormat"),[["mp4","MP4"],["webm","WebM"],["gif","GIF"],["wav","WAV"]],"mp4");
  const gnote=document.createElement("div");gnote.className="muted";gnote.textContent=T("gifNote");
  gnote.style.display="none";d.appendChild(gnote);
  const wnote=document.createElement("div");wnote.className="muted";wnote.textContent=T("wavNote");
  wnote.style.display="none";d.appendChild(wnote);
  fmt.onchange=()=>{gnote.style.display=fmt.value==="gif"?"block":"none";wnote.style.display=fmt.value==="wav"?"block":"none";syncGifRows();};
  const q=mkSel(T("expQuality"),[["low",T("qLow")],["med",T("qMed")],["high",T("qHigh")]],"med");
  const sc=mkSel(T("expScale"),[["1","100%"],["0.75","75%"],["0.5","50%"]],"1");
  const qRow=q.closest(".row"),sRow=sc.closest(".row");
  const syncGifRows=()=>{const g=fmt.value==="gif"||fmt.value==="wav";qRow.style.opacity=g?"0.35":"";sRow.style.opacity=g?"0.35":"";q.disabled=g;sc.disabled=g;};
  const br=document.createElement("div");br.className="chips";br.style.marginTop="10px";
  const go=document.createElement("button");go.textContent=T("export");go.className="on";
  go.onclick=()=>runExport(end,fmt.value,q.value,parseFloat(sc.value));
  const png=document.createElement("button");png.textContent=T("snapshot");
  png.onclick=exportPng;
  const cl=document.createElement("button");cl.textContent=T("cancel");
  cl.onclick=()=>$("xmodal").classList.remove("open");
  br.appendChild(go);br.appendChild(png);br.appendChild(cl);d.appendChild(br);
}
function exportPng(){
  const canvas=document.createElement("canvas");canvas.width=S.W;canvas.height=S.H;
  const ctx=canvas.getContext("2d");
  renderFrame(ctx,S.t,S.W,S.H);
  canvas.toBlob(b=>{
    if(!b)return;
    const a=document.createElement("a");a.href=URL.createObjectURL(b);
    a.download=(S.name||"frame")+".png";a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  },"image/png");
}
async function exportGif(end){
  end=Math.min(end,10);
  const scale=0.5;
  const W2=Math.max(2,Math.round(S.W*scale/2)*2),H2=Math.max(2,Math.round(S.H*scale/2)*2);
  const canvas=document.createElement("canvas");canvas.width=W2;canvas.height=H2;
  const ctx=canvas.getContext("2d");
  const fps=12;
  const frames=Math.max(1,Math.ceil(end*fps));
  const gif=gifenc.GIFEncoder();
  const delay=Math.round(1000/fps);
  setStage(T("expRender"));setBar(0.02);
  for(let f=0;f<frames;f++){
    if(xCancel)throw"cancel";
    const t=f/fps;
    await syncVideos(t,true);
    renderFrame(ctx,t,W2,H2);
    const data=ctx.getImageData(0,0,W2,H2).data;
    const palette=gifenc.quantize(data,256);
    const index=gifenc.applyPalette(data,palette);
    gif.writeFrame(index,W2,H2,{palette,delay});
    if(f%3===0){setBar(0.02+0.95*(f/frames));await tick();}
  }
  gif.finish();
  const blob=new Blob([gif.bytes()],{type:"image/gif"});
  finishExport(blob,"gif",true);
}
function wavBlob(buf){
  const sr=buf.sampleRate,nch=Math.min(2,buf.numberOfChannels),n=buf.length;
  const dv=new DataView(new ArrayBuffer(44+n*nch*2));
  const ws=(o,s2)=>{for(let i=0;i<s2.length;i++)dv.setUint8(o+i,s2.charCodeAt(i));};
  ws(0,"RIFF");dv.setUint32(4,36+n*nch*2,true);ws(8,"WAVE");ws(12,"fmt ");
  dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,nch,true);
  dv.setUint32(24,sr,true);dv.setUint32(28,sr*nch*2,true);dv.setUint16(32,nch*2,true);dv.setUint16(34,16,true);
  ws(36,"data");dv.setUint32(40,n*nch*2,true);
  let off=44;
  for(let i=0;i<n;i++)for(let chn=0;chn<nch;chn++){
    let v=buf.getChannelData(chn)[i];v=Math.max(-1,Math.min(1,v));
    dv.setInt16(off,v<0?v*0x8000:v*0x7FFF,true);off+=2;
  }
  return new Blob([dv.buffer],{type:"audio/wav"});
}
async function exportWav(end){
  setStage(T("preparing"));
  const buf=await mixAudio(end);
  if(!buf)throw new Error("no audio");
  setBar(0.9);await tick();
  finishExport(wavBlob(buf),"wav",true);
}
const MUSIC_MOODS={
  chill:{bpm:72,wave:"triangle",kick:false,hat:false,arp:false,chords:[[57,60,64,67],[53,57,60,65],[48,52,55,60],[55,59,62,66]]},
  upbeat:{bpm:112,wave:"square",kick:true,hat:true,arp:false,chords:[[60,64,67],[65,69,72],[67,71,74],[65,69,72]]},
  dark:{bpm:88,wave:"sawtooth",kick:true,hat:true,arp:false,chords:[[50,53,57],[46,50,53],[43,47,50],[45,49,52]]},
  bright:{bpm:96,wave:"sine",kick:false,hat:true,arp:true,chords:[[60,64,67],[62,66,69],[64,67,71],[67,71,74]]},
  lofi:{bpm:76,wave:"triangle",kick:true,hat:true,arp:false,chords:[[57,60,64,71],[53,57,60,67],[50,53,57,64],[55,59,62,69]]},
  epic:{bpm:140,wave:"sawtooth",kick:true,hat:true,arp:true,chords:[[48,55,60,64],[46,53,58,62],[43,50,55,59],[45,52,57,60]]},
  dreamy:{bpm:66,wave:"sine",kick:false,hat:true,arp:true,chords:[[60,64,67,74],[57,60,64,69],[53,57,60,65],[55,59,62,67]]}
};
async function genMusic(mood){
  try{
    toast(T("preparing"));
    const M=MUSIC_MOODS[mood];if(!M)return;
    const sr=44100,bars=4,spb=60/M.bpm,bar=4*spb,len=bars*bar;
    const oc=new OfflineAudioContext(2,Math.ceil(len*sr),sr);
    const master=oc.createGain();master.gain.value=0.5;
    const lp=oc.createBiquadFilter();lp.type="lowpass";lp.frequency.value=({dark:2400,lofi:1800,dreamy:4200}[mood])||6000;
    master.connect(lp);lp.connect(oc.destination);
    const mf=m=>440*Math.pow(2,(m-69)/12);
    const nb=oc.createBuffer(1,Math.ceil(sr*0.05),sr);const nd=nb.getChannelData(0);
    for(let i=0;i<nd.length;i++)nd[i]=(Math.random()*2-1)*Math.pow(1-i/nd.length,2);
    for(let b=0;b<bars;b++){
      const t0=b*bar,ch=M.chords[b%M.chords.length];
      if(M.arp){
        for(let s2=0;s2<8;s2++){
          const o=oc.createOscillator(),g=oc.createGain();
          o.type=M.wave;o.frequency.value=mf(ch[s2%ch.length]+12);
          const ts=t0+s2*spb/2;
          g.gain.setValueAtTime(0,ts);g.gain.linearRampToValueAtTime(0.16,ts+0.01);
          g.gain.exponentialRampToValueAtTime(0.001,ts+spb/2);
          o.connect(g);g.connect(master);o.start(ts);o.stop(ts+spb/2+0.02);
        }
      }else{
        for(const nt of ch){
          const o=oc.createOscillator(),g=oc.createGain();
          o.type=M.wave;o.frequency.value=mf(nt);
          g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(0.09,t0+bar*0.2);
          g.gain.setValueAtTime(0.09,t0+bar*0.8);g.gain.linearRampToValueAtTime(0.0001,t0+bar);
          o.connect(g);g.connect(master);o.start(t0);o.stop(t0+bar+0.02);
        }
      }
      const bo=oc.createOscillator(),bg=oc.createGain();
      bo.type="sine";bo.frequency.value=mf(ch[0]-12);
      bg.gain.setValueAtTime(0.0001,t0);bg.gain.linearRampToValueAtTime(0.22,t0+0.03);
      bg.gain.setValueAtTime(0.22,t0+bar*0.7);bg.gain.linearRampToValueAtTime(0.0001,t0+bar);
      bo.connect(bg);bg.connect(master);bo.start(t0);bo.stop(t0+bar+0.02);
      for(let beat=0;beat<4;beat++){
        const tb=t0+beat*spb;
        if(M.kick){
          const k=oc.createOscillator(),kg=oc.createGain();
          k.type="sine";k.frequency.setValueAtTime(120,tb);k.frequency.exponentialRampToValueAtTime(45,tb+0.12);
          kg.gain.setValueAtTime(0.5,tb);kg.gain.exponentialRampToValueAtTime(0.001,tb+0.16);
          k.connect(kg);kg.connect(master);k.start(tb);k.stop(tb+0.2);
        }
        if(M.hat){
          const hs=oc.createBufferSource(),hg=oc.createGain();hs.buffer=nb;
          hg.gain.setValueAtTime(0.12,tb+spb/2);hg.gain.exponentialRampToValueAtTime(0.001,tb+spb/2+0.05);
          hs.connect(hg);hg.connect(master);hs.start(tb+spb/2);
        }
      }
    }
    const buf=await oc.startRendering();
    const f=new File([wavBlob(buf)],"Music - "+mood+".wav",{type:"audio/wav"});
    await importFiles([f]);
    const ids=Object.keys(S.media);addClipToTimeline(ids[ids.length-1]);
    toast(T("t_music"));
  }catch(e){console.warn(e);toast(T("expErr"));}
}
async function genSfx(kind){
  try{
    toast(T("preparing"));
    const sr=44100;
    const DUR={whoosh:1.2,riser:1.5,pop:0.25,click:0.08,ding:1.2,impact:1.0}[kind]||1;
    const oc=new OfflineAudioContext(2,Math.ceil(DUR*sr),sr);
    const master=oc.createGain();master.gain.value=0.6;master.connect(oc.destination);
    const mkNoise=len=>{const b=oc.createBuffer(1,Math.ceil(sr*len),sr);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};
    if(kind==="whoosh"){
      const src=oc.createBufferSource();src.buffer=mkNoise(DUR);
      const bp=oc.createBiquadFilter();bp.type="bandpass";bp.Q.value=1.2;
      bp.frequency.setValueAtTime(280,0);bp.frequency.exponentialRampToValueAtTime(3400,DUR*0.5);bp.frequency.exponentialRampToValueAtTime(320,DUR);
      const g=oc.createGain();g.gain.setValueAtTime(0.0001,0);g.gain.exponentialRampToValueAtTime(0.9,DUR*0.45);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
      src.connect(bp);bp.connect(g);g.connect(master);src.start(0);
    }else if(kind==="riser"){
      const o=oc.createOscillator();o.type="sawtooth";
      o.frequency.setValueAtTime(180,0);o.frequency.exponentialRampToValueAtTime(1400,DUR);
      const lp=oc.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(900,0);lp.frequency.exponentialRampToValueAtTime(6500,DUR);
      const g=oc.createGain();g.gain.setValueAtTime(0.0001,0);g.gain.exponentialRampToValueAtTime(0.5,DUR*0.92);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
      o.connect(lp);lp.connect(g);g.connect(master);o.start(0);o.stop(DUR);
    }else if(kind==="pop"){
      const o=oc.createOscillator();o.type="sine";
      o.frequency.setValueAtTime(420,0);o.frequency.exponentialRampToValueAtTime(70,DUR);
      const g=oc.createGain();g.gain.setValueAtTime(0.9,0);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
      o.connect(g);g.connect(master);o.start(0);o.stop(DUR);
    }else if(kind==="click"){
      const src=oc.createBufferSource();src.buffer=mkNoise(DUR);
      const hp=oc.createBiquadFilter();hp.type="highpass";hp.frequency.value=2500;
      const g=oc.createGain();g.gain.setValueAtTime(0.8,0);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
      src.connect(hp);hp.connect(g);g.connect(master);src.start(0);
    }else if(kind==="ding"){
      for(const [f,a] of [[880,0.5],[1318.5,0.28],[1760,0.14]]){
        const o=oc.createOscillator();o.type="sine";o.frequency.value=f;
        const g=oc.createGain();g.gain.setValueAtTime(a,0);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
        o.connect(g);g.connect(master);o.start(0);o.stop(DUR);
      }
    }else if(kind==="impact"){
      const o=oc.createOscillator();o.type="sine";
      o.frequency.setValueAtTime(130,0);o.frequency.exponentialRampToValueAtTime(38,0.5);
      const g=oc.createGain();g.gain.setValueAtTime(1.0,0);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
      o.connect(g);g.connect(master);o.start(0);o.stop(DUR);
      const src=oc.createBufferSource();src.buffer=mkNoise(0.3);
      const lp=oc.createBiquadFilter();lp.type="lowpass";lp.frequency.value=900;
      const g2=oc.createGain();g2.gain.setValueAtTime(0.7,0);g2.gain.exponentialRampToValueAtTime(0.0001,0.3);
      src.connect(lp);lp.connect(g2);g2.connect(master);src.start(0);
    }
    const buf=await oc.startRendering();
    const f=new File([wavBlob(buf)],"SFX - "+kind+".wav",{type:"audio/wav"});
    await importFiles([f]);
    const ids=Object.keys(S.media);addClipToTimeline(ids[ids.length-1]);
    toast(T("t_sfx"));
  }catch(e){console.warn(e);toast(T("expErr"));}
}
async function runExport(end,fmt,q,scale){
  if(end>20)toast(T("t_expSlow"));
  xCancel=false;
  $("xrun").style.display="block";$("xdone").style.display="none";$("xdone").innerHTML="";
  setBar(0);setStage(T("preparing"));
  try{
    await ensureProjectFonts();
    let cfg=null;
    const W2=Math.max(2,Math.round(S.W*scale/2)*2),H2=Math.max(2,Math.round(S.H*scale/2)*2);
    if(fmt==="mp4"&&typeof VideoEncoder!=="undefined"&&typeof Mp4Muxer!=="undefined"){
      const base=Math.min(14e6,Math.round(W2*H2*S.fps*0.16));
      const bitrate=q==="low"?Math.round(base*0.4):q==="high"?base:Math.round(base*0.7);
      for(const codec of["avc1.640028","avc1.4d002a","avc1.42002a","avc1.42001f"]){
        try{const s=await VideoEncoder.isConfigSupported({codec,width:W2,height:H2,bitrate,framerate:S.fps});
          if(s.supported){cfg={codec,bitrate,scale};break;}}catch(e){}
      }
    }
    if(fmt==="gif")await exportGif(end);
    else if(fmt==="wav")await exportWav(end);
    else if(cfg)await exportMp4(end,cfg);
    else{if(fmt==="mp4")toast(T("t_noSupport"));await exportWebm(end);}
  }catch(e){
    if(e==="cancel")setStage(T("expCancel"));
    else{console.error(e);setStage(T("expErr")+": "+(e&&e.message?e.message:e));}
    $("xrun").style.display="none";
    const cl=document.createElement("button");cl.textContent="OK";cl.style.marginTop="10px";
    cl.onclick=()=>$("xmodal").classList.remove("open");
    $("xdone").innerHTML="";$("xdone").appendChild(cl);$("xdone").style.display="block";
  }
};
async function mixAudio(end){
  const sr=44100;
  const octx=new OfflineAudioContext(2,Math.ceil(end*sr),sr);
  const dec={};let any=false;
  for(const tr of S.tracks)for(const c of tr.clips){
    if((c.kind!=="video"&&c.kind!=="audio")||c.volume<=0||tr.muted)continue;
    const bytes=fileBytes[c.mediaId];if(!bytes)continue;
    if(!(c.mediaId in dec)){
      dec[c.mediaId]=await octx.decodeAudioData(bytes.slice(0)).catch(()=>null);
    }
    const buf=dec[c.mediaId];if(!buf)continue;
    any=true;
    const src=octx.createBufferSource();src.buffer=buf;src.playbackRate.value=c.speed||1;
    const g=octx.createGain();const vol=Math.min(c.volume,2);
    const ivs=[];
    if(!c.duck){
      for(const tr2 of S.tracks)for(const d of tr2.clips){
        if(d===c||!d.duck||(d.kind!=="video"&&d.kind!=="audio"))continue;
        ivs.push([d.start,d.start+d.dur]);
      }
      ivs.sort((a,b)=>a[0]-b[0]);
    }
    if(c.kf.volume&&c.kf.volume.length){
      const N=Math.max(2,Math.ceil(c.dur*10));const curve=new Float32Array(N);
      for(let i=0;i<N;i++){
        const lt=i/(N-1)*c.dur;let v=clamp(kfVal(c,"volume",lt),0,2);
        if(c.fadeIn>0)v*=clamp(lt/c.fadeIn,0,1);
        if(c.fadeOut>0)v*=clamp((c.dur-lt)/c.fadeOut,0,1);
        const at=c.start+lt;
        for(const iv of ivs){if(at>=iv[0]&&at<iv[1]){v*=0.25;break;}}
        curve[i]=v;
      }
      g.gain.setValueCurveAtTime(curve,c.start,c.dur);
    }else{
      g.gain.setValueAtTime(vol,c.start);
      if(c.fadeIn>0){g.gain.setValueAtTime(0,c.start);g.gain.linearRampToValueAtTime(vol,c.start+Math.min(c.fadeIn,c.dur));}
      if(c.fadeOut>0){g.gain.setValueAtTime(vol,Math.max(c.start,c.start+c.dur-c.fadeOut));g.gain.linearRampToValueAtTime(0,c.start+c.dur);}
      for(const iv of ivs){
        const lo=Math.max(iv[0],c.start),hi=Math.min(iv[1],c.start+c.dur);
        if(hi<=lo)continue;
        const pre=Math.max(lo-0.2,c.start),post=Math.min(hi+0.2,c.start+c.dur);
        g.gain.setValueAtTime(vol,pre);
        g.gain.linearRampToValueAtTime(vol*0.25,lo);
        g.gain.setValueAtTime(vol*0.25,hi);
        g.gain.linearRampToValueAtTime(vol,post);
      }
    }
    src.connect(g);g.connect(octx.destination);
    const off=clamp(c.in,0,Math.max(0,buf.duration-0.05));
    src.start(c.start,off,Math.max(0.05,Math.min(c.dur,buf.duration-off)));
  }
  if(!any)return null;
  return await octx.startRendering();
}
async function exportMp4(end,cfg){
  const scale=cfg.scale||1;
  const W2=Math.max(2,Math.round(S.W*scale/2)*2),H2=Math.max(2,Math.round(S.H*scale/2)*2);
  const canvas=document.createElement("canvas");canvas.width=W2;canvas.height=H2;
  const ctx=canvas.getContext("2d");
  setStage(T("expAudio"));setBar(0.02);
  let audioBuf=null;
  try{audioBuf=await mixAudio(end);}catch(e){console.warn("audio mix failed",e);}
  const muxOpts={target:new Mp4Muxer.ArrayBufferTarget(),
    video:{codec:"avc",width:W2,height:H2},fastStart:"in-memory",firstTimestampBehavior:"offset"};
  let aacOk=false;
  if(audioBuf&&typeof AudioEncoder!=="undefined"){
    try{const s=await AudioEncoder.isConfigSupported({codec:"mp4a.40.2",sampleRate:44100,numberOfChannels:2,bitrate:128000});
      aacOk=!!s.supported;}catch(e){}
  }
  if(aacOk)muxOpts.audio={codec:"aac",sampleRate:44100,numberOfChannels:2};
  const muxer=new Mp4Muxer.Muxer(muxOpts);
  let err=null;
  const ve=new VideoEncoder({output:(ch,md)=>muxer.addVideoChunk(ch,md),error:e=>{err=e;}});
  ve.configure({codec:cfg.codec,width:W2,height:H2,bitrate:cfg.bitrate,framerate:S.fps,latencyMode:"quality"});
  let ae=null;
  if(aacOk){ae=new AudioEncoder({output:(ch,md)=>muxer.addAudioChunk(ch,md),error:e=>{err=e;}});
    ae.configure({codec:"mp4a.40.2",sampleRate:44100,numberOfChannels:2,bitrate:128000});}
  const total=Math.max(1,Math.round(end*S.fps));
  for(let f=0;f<total;f++){
    if(xCancel)throw"cancel";
    if(err)throw err;
    const t=f/S.fps;
    if(f%6===0){setStage(T("expRender")+" "+f+"/"+total);setBar(0.05+0.75*(f/total));await tick();}
    await syncVideos(t,true);
    ctx.setTransform(W2/S.W,0,0,H2/S.H,0,0);
    renderFrame(ctx,t,S.W,S.H);
    ctx.setTransform(1,0,0,1,0,0);
    const frame=new VideoFrame(canvas,{timestamp:Math.round(t*1e6),duration:Math.round(1e6/S.fps)});
    ve.encode(frame,{keyFrame:f%(S.fps*5)===0});
    frame.close();
    while(ve.encodeQueueSize>8){await new Promise(r=>setTimeout(r,25));if(xCancel)throw"cancel";}
  }
  setStage(T("expEncode"));setBar(0.85);
  await ve.flush();
  if(ae&&audioBuf){
    const CH=44100;
    for(let off=0;off<audioBuf.length;off+=CH){
      if(xCancel)throw"cancel";
      const len=Math.min(CH,audioBuf.length-off);
      const data=new Float32Array(len*2);
      audioBuf.copyFromChannel(data.subarray(0,len),0,off);
      audioBuf.copyFromChannel(data.subarray(len),1,off);
      const ad=new AudioData({format:"f32-planar",sampleRate:44100,numberOfFrames:len,
        numberOfChannels:2,timestamp:Math.round(off/44100*1e6),data});
      ae.encode(ad);ad.close();
    }
    await ae.flush();
  }
  if(err)throw err;
  muxer.finalize();
  const blob=new Blob([muxer.target.buffer],{type:"video/mp4"});
  finishExport(blob,"mp4",!!(ae&&audioBuf));
}
function ensureAudioGraph(){
  if(!S._actx){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    S._actx=new AC();S._dest=S._actx.createMediaStreamDestination();S._srcs={};
  }
  S._actx.resume&&S._actx.resume();
  for(const id in S.media){const m=S.media[id];
    if((m.type==="video"||m.type==="audio")&&!S._srcs[id]){
      try{const s=S._actx.createMediaElementSource(m.el);
        s.connect(S._actx.destination);s.connect(S._dest);S._srcs[id]=s;}catch(e){}
    }}
  return true;
}
async function exportWebm(end){
  const canvas=$("preview");
  const vs=canvas.captureStream(S.fps);
  let stream=vs;
  let withAudio=false;
  if(ensureAudioGraph()&&S._dest.stream.getAudioTracks().length){
    stream=new MediaStream([...vs.getVideoTracks(),...S._dest.stream.getAudioTracks()]);
    withAudio=true;
  }
  const mime=webmMime();
  const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:8e6}:undefined);
  const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  const stopped=new Promise(r=>rec.onstop=r);
  S.t=0;drawPreview();
  rec.start(250);
  setStage(T("expRender"));setBar(0.05);
  play();
  await new Promise(res=>{const iv=setInterval(()=>{
    setBar(0.05+0.9*(S.t/Math.max(end,0.01)));
    if(!S.playing||xCancel){clearInterval(iv);res();}
  },200);});
  if(xCancel)throw"cancel";
  rec.stop();await stopped;
  const blob=new Blob(chunks,{type:"video/webm"});
  finishExport(blob,"webm",withAudio);
}
window.addEventListener("keydown",e=>{
  const tag=(e.target&&e.target.tagName||"").toLowerCase();
  if(tag==="input"||tag==="textarea"||tag==="select"||(e.target&&e.target.isContentEditable))return;
  if($("xmodal").classList.contains("open"))return;
  if(e.code==="Space"){e.preventDefault();if(S.playing)pause();else play();}
  else if((e.key==="Delete"||e.key==="Backspace")&&selClip()){e.preventDefault();delSelected();}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&!e.shiftKey){e.preventDefault();undo();}
  else if((e.ctrlKey||e.metaKey)&&(e.key.toLowerCase()==="y"||(e.key.toLowerCase()==="z"&&e.shiftKey))){e.preventDefault();redo();}
  else if(e.key==="ArrowLeft"){e.preventDefault();S.t=Math.max(0,S.t-(e.shiftKey?0.1:1));drawPreview();positionPlayhead();}
  else if(e.key==="ArrowRight"){e.preventDefault();S.t=Math.min(projectEnd(),S.t+(e.shiftKey?0.1:1));drawPreview();positionPlayhead();}
  else if(e.key.toLowerCase()==="s"&&!e.ctrlKey&&!e.metaKey){splitSelected();}
  else if(e.key.toLowerCase()==="m"&&!e.ctrlKey&&!e.metaKey){toggleMarker();}
  else if(e.key.toLowerCase()==="l"&&!e.ctrlKey&&!e.metaKey){$("btnLoop").click();}
});
function finishExport(blob,ext,withAudio){
  setBar(1);setStage(T("expDone"));
  $("xrun").style.display="none";
  const done=$("xdone");done.innerHTML="";done.style.display="block";
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download=(S.name||"PRISM")+"."+ext;
  const btn=document.createElement("button");btn.className="accent";btn.style.width="100%";
  btn.textContent=(ext==="gif"?T("downloadGif"):ext==="webm"?T("downloadWebm"):T("download"))+" ("+(blob.size/1048576).toFixed(1)+" MB)";
  a.appendChild(btn);done.appendChild(a);
  try{
    const shFile=new File([blob],(S.name||"PRISM")+"."+ext,{type:blob.type||"application/octet-stream"});
    if(navigator.canShare&&navigator.canShare({files:[shFile]})){
      const sh=document.createElement("button");sh.textContent=T("share");sh.style.cssText="width:100%;margin-top:6px";
      sh.onclick=async()=>{try{await navigator.share({files:[shFile],title:S.name||"PRISM"});}catch(e){}};
      done.appendChild(sh);
    }
  }catch(e){}
  if(!withAudio){const n=document.createElement("div");n.className="muted";n.textContent=T("noAudio");done.appendChild(n);}
  const cl=document.createElement("button");cl.textContent="✕";cl.style.marginTop="6px";
  cl.onclick=()=>$("xmodal").classList.remove("open");
  done.appendChild(cl);
}

/* ---------- Persistence ---------- */
let idb=null;
function idbOpen(){return new Promise(res=>{
  try{const r=indexedDB.open("prism-db",1);
    r.onupgradeneeded=()=>r.result.createObjectStore("media");
    r.onsuccess=()=>{idb=r.result;res();};r.onerror=()=>res();
  }catch(e){res();}
});}
function saveMediaBlob(id,blob){if(!idb)return;
  try{idb.transaction("media","readwrite").objectStore("media").put(blob,id);}catch(e){}}
function loadMediaBlobs(){return new Promise(res=>{
  if(!idb)return res({});
  try{const st=idb.transaction("media","readonly").objectStore("media");
    const out={};const rq=st.openCursor();
    rq.onsuccess=()=>{if(rq.result){out[rq.result.key]=rq.result.value;rq.result.continue();}else res(out);};
    rq.onerror=()=>res(out);
  }catch(e){res({});}
});}
let saveT=null;
const Hist={stack:[],i:-1,suppress:false};
let lastPush=0;
function snapshot(){return JSON.stringify({name:S.name,W:S.W,H:S.H,fps:S.fps,bg:S.bg,counter:S.counter,tracks:S.tracks});}
function histPush(s){
  Hist.stack=Hist.stack.slice(0,Hist.i+1);Hist.stack.push(s);
  if(Hist.stack.length>60)Hist.stack.shift();
  Hist.i=Hist.stack.length-1;
}
function histRestore(s){
  Hist.suppress=true;
  try{const d=JSON.parse(s);
    S.name=d.name;S.W=d.W;S.H=d.H;S.fps=d.fps;S.bg=d.bg;S.counter=d.counter;S.tracks=d.tracks;
  }catch(e){}
  S.sel=null;renderTimeline();buildTabs();drawPreview();saveProject();
  Hist.suppress=false;
}
function undo(){if(Hist.i<=0)return;Hist.i--;histRestore(Hist.stack[Hist.i]);}
function redo(){if(Hist.i>=Hist.stack.length-1)return;Hist.i++;histRestore(Hist.stack[Hist.i]);}
function pmGetIndex(){try{return JSON.parse(localStorage.getItem("prism-projects")||"[]");}catch(e){return[];}}
function pmSetIndex(ix){try{localStorage.setItem("prism-projects",JSON.stringify(ix));}catch(e){}}
function pmTouch(){
  if(!S.pid)return;
  const ix=pmGetIndex();let e=ix.find(x=>x.pid===S.pid);
  if(!e){e={pid:S.pid};ix.push(e);}
  e.name=S.name;e.updated=Date.now();e.dur=projectEnd();
  pmSetIndex(ix);
}
function saveProjectNow(){
  if(!S.pid)return;
  try{
    const meta={};for(const id in S.media){const m=S.media[id];
      meta[id]={id,name:m.name,type:m.type,dur:m.dur,w:m.w,h:m.h};}
    localStorage.setItem("prism-project:"+S.pid,JSON.stringify({
      name:S.name,W:S.W,H:S.H,fps:S.fps,bg:S.bg,counter:S.counter,tracks:S.tracks,mediaMeta:meta,markers:S.markers,loop:S.loop}));
    pmTouch();
  }catch(e){}
}
function saveProject(forceHist){
  clearTimeout(saveT);
  saveT=setTimeout(saveProjectNow,400);
  if(!Hist.suppress){
    const now=Date.now();
    if(forceHist||now-lastPush>600){histPush(snapshot());lastPush=now;}
  }
}
async function waveFor(m){
  try{
    if(!m||(m.type!=="video"&&m.type!=="audio")||!fileBytes[m.id])return;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    const ac=new AC();
    const buf=await ac.decodeAudioData(fileBytes[m.id].slice(0));
    const ch=buf.getChannelData(0);const N=240;const step=Math.max(1,Math.floor(ch.length/N));
    const cv=document.createElement("canvas");cv.width=240;cv.height=46;const x=cv.getContext("2d");
    x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=1;
    for(let i=0;i<N;i++){
      let mn=1,mx=-1;const off=i*step;
      const sj=Math.max(1,Math.floor(step/60));
      for(let j=0;j<step;j+=sj){const v=ch[off+j];if(v<mn)mn=v;if(v>mx)mx=v;}
      const y1=(1-(mx+1)/2)*46,y2=(1-(mn+1)/2)*46;
      x.beginPath();x.moveTo(i+0.5,y1);x.lineTo(i+0.5,Math.max(y2,y1+1));x.stroke();
    }
    m.waveURL=cv.toDataURL();
    if(ac.close)ac.close();
    renderTimeline();
  }catch(e){}
}
async function loadState(){
  let d=null;
  try{d=JSON.parse(localStorage.getItem("prism-project:"+S.pid)||"null");}catch(e){}
  if(!d){initDefault();saveProjectNow();return false;}
  S.name=d.name||"Untitled Project";S.W=d.W||1280;S.H=d.H||720;S.fps=d.fps||30;S.bg=d.bg||null;
  S.counter=d.counter||{media:0,text:0};
  S.markers=d.markers||[];S.loop=!!d.loop;
  for(const id in S.media){try{const el=S.media[id].el;if(el&&el.pause)el.pause();}catch(e){}}
  S.media={};
  const blobs=await loadMediaBlobs();
  const keep={};
  for(const id in(d.mediaMeta||{})){
    const b=blobs[id];if(!b)continue;
    const meta=d.mediaMeta[id];const url=URL.createObjectURL(b);
    try{
      if(meta.type==="video"){
        const v=document.createElement("video");v.src=url;v.preload="auto";v.muted=true;v.playsInline=true;
        await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=rej;});
        S.media[id]={id,name:meta.name,type:"video",el:v,dur:v.duration||meta.dur||5,
          w:v.videoWidth||meta.w||1280,h:v.videoHeight||meta.h||720,thumb:null};
        try{fileBytes[id]=await b.arrayBuffer();}catch(e){}
      }else if(meta.type==="audio"){
        const au=new Audio();au.src=url;au.preload="auto";
        await new Promise((res,rej)=>{au.onloadedmetadata=res;au.onerror=rej;});
        let ad=au.duration;
        if(!isFinite(ad)||ad<=0){await new Promise(res=>{const h=()=>{au.removeEventListener("durationchange",h);res();};au.addEventListener("durationchange",h);au.currentTime=1e7;setTimeout(res,1500);});ad=au.duration;au.currentTime=0;}
        S.media[id]={id,name:meta.name,type:"audio",el:au,dur:isFinite(ad)&&ad>0?ad:(meta.dur||3),w:0,h:0,thumb:null};
        try{fileBytes[id]=await b.arrayBuffer();}catch(e){}
      }else{
        const img=new Image();img.src=url;
        await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;});
        S.media[id]={id,name:meta.name,type:"image",el:img,dur:meta.dur||4,
          w:img.naturalWidth||meta.w,h:img.naturalHeight||meta.h,thumb:null};
      }
      keep[id]=true;makeThumb(S.media[id]);const mt=S.media[id].type;if(mt==="video"||mt==="audio")waveFor(S.media[id]);
    }catch(e){}
  }
  S.tracks=(d.tracks||[]).map(tr=>({id:tr.id,kind:tr.kind,label:tr.label,
    clips:(tr.clips||[]).filter(c=>c.kind==="text"||keep[c.mediaId])})).filter(tr=>tr.clips.length||true);
  if(!S.tracks.length)initDefault();
  pmTouch();
  return true;
}
async function restore(){
  await idbOpen();
  S.pid=localStorage.getItem("prism-cur")||("p"+uid());
  try{localStorage.setItem("prism-cur",S.pid);}catch(e){}
  try{
    const leg=localStorage.getItem("prism-project");
    if(leg&&!localStorage.getItem("prism-project:"+S.pid)){
      localStorage.setItem("prism-project:"+S.pid,leg);
      localStorage.removeItem("prism-project");
    }
  }catch(e){}
  const ok=await loadState();
  if(ok)toast(T("t_restore"));
  ensureProjectFonts().then(()=>drawPreview());
}
function initDefault(){
  S.tracks=[];S.counter={media:0,text:0};S.markers=[];S.loop=false;
  newTrack("media");newTrack("text");
}

/* ---------- Projects manager ---------- */
async function openProject(pid){
  if(pid===S.pid){$("pmod").classList.remove("open");return;}
  pause();saveProjectNow();
  S.pid=pid;try{localStorage.setItem("prism-cur",pid);}catch(e){}
  S.sel=null;S.t=0;
  await loadState();
  Hist.stack=[];Hist.i=-1;histPush(snapshot());
  renderTimeline();buildTabs();drawPreview();
  ensureProjectFonts().then(()=>drawPreview());
  $("pmod").classList.remove("open");
  toast(T("t_pOpened"));
}
function newProject(){
  pause();saveProjectNow();
  S.pid="p"+uid();try{localStorage.setItem("prism-cur",S.pid);}catch(e){}
  S.sel=null;S.t=0;S.name="Untitled Project";S.W=1280;S.H=720;S.fps=30;
  initDefault();saveProjectNow();
  Hist.stack=[];Hist.i=-1;histPush(snapshot());
  renderTimeline();buildTabs();drawPreview();
  $("pmod").classList.remove("open");
  toast(T("t_new"));
}
function dupProject(pid){
  try{
    if(pid===S.pid)saveProjectNow();
    const data=localStorage.getItem("prism-project:"+pid);
    if(!data)return;
    const np="p"+uid();
    const d=JSON.parse(data);d.name=(d.name||"Untitled Project")+" copy";
    localStorage.setItem("prism-project:"+np,JSON.stringify(d));
    const ix=pmGetIndex();ix.push({pid:np,name:d.name,updated:Date.now(),dur:0});
    pmSetIndex(ix);toast(T("t_pDup"));
  }catch(e){}
}
function delProject(pid){
  localStorage.removeItem("prism-project:"+pid);
  const ix=pmGetIndex().filter(e=>e.pid!==pid);
  pmSetIndex(ix);
  if(pid===S.pid&&ix.length)openProject(ix[0].pid);
}
function pmRender(){
  pmTouch();
  const list=$("pmlist");list.innerHTML="";
  const ix=pmGetIndex().sort((a,b)=>(b.updated||0)-(a.updated||0));
  for(const e of ix){
    const row=document.createElement("div");row.className="prow"+(e.pid===S.pid?" cur":"");
    const info=document.createElement("div");info.className="pinfo";
    const nm=document.createElement("div");nm.className="pname";nm.textContent=e.name||"Untitled Project";
    nm.style.cursor="text";nm.title=T("projectName");
    nm.onclick=()=>{
      const nn=prompt(T("projectName"),e.name||"");
      if(nn==null||!nn.trim())return;
      e.name=nn.trim();
      try{
        if(e.pid===S.pid){S.name=e.name;saveProjectNow();buildTabs();}
        else{
          const dd=JSON.parse(localStorage.getItem("prism-project:"+e.pid)||"null");
          if(dd){dd.name=e.name;localStorage.setItem("prism-project:"+e.pid,JSON.stringify(dd));}
          pmSetIndex(ix);
        }
      }catch(e2){}
      pmRender();
    };
    const mt=document.createElement("div");mt.className="pmeta";
    try{mt.textContent=new Date(e.updated||0).toLocaleString()+" · "+fmtT(e.dur||0);}catch(e2){}
    info.appendChild(nm);info.appendChild(mt);row.appendChild(info);
    if(e.pid!==S.pid){
      const bo=document.createElement("button");bo.textContent=T("openProject");
      bo.onclick=()=>openProject(e.pid);row.appendChild(bo);
    }
    const bd=document.createElement("button");bd.textContent=T("duplicateP");
    bd.onclick=()=>{dupProject(e.pid);pmRender();};
    row.appendChild(bd);
    if(ix.length>1){
      const bx=document.createElement("button");bx.textContent=T("deleteP");bx.className="danger";
      bx.onclick=()=>{if(confirm(T("confirmDelP"))){delProject(e.pid);pmRender();}};
      row.appendChild(bx);
    }
    list.appendChild(row);
  }
}
$("btnProjects").onclick=()=>{pause();saveProjectNow();pmRender();$("pmod").classList.add("open");};
$("btnPmNew").onclick=newProject;
$("btnPmClose").onclick=()=>$("pmod").classList.remove("open");

/* ---------- Init ---------- */
$("lsel").onchange=e=>setLang(e.target.value);
const splash=$("splash");
const hideSplash=()=>splash.classList.add("gone");
splash.addEventListener("click",hideSplash);
setTimeout(hideSplash,2400);
$("btnUndo").onclick=undo;
$("btnRedo").onclick=redo;
window.addEventListener("load",async()=>{
  await restore();
  await setLang(LANG);
  Hist.stack=[];Hist.i=-1;histPush(snapshot());
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
});
