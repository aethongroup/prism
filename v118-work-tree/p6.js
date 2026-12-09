<script>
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
          const col=i===0?"255,45,149":i===1?"255,138,61":"255,84,112";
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
    const sid=Object.keys(S.media).pop();if(sid)addClipToTimeline(sid);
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
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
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
  dreamy:{bpm:66,wave:"sine",kick:false,hat:true,arp:true,chords:[[60,64,67,74],[57,60,64,69],[53,57,60,65],[55,59,62,67]]},
  jazz:{bpm:100,wave:"triangle",kick:false,hat:true,arp:false,chords:[[60,64,67,71],[57,60,64,67],[62,65,69,72],[67,71,74,77]]},
  retro:{bpm:118,wave:"sawtooth",kick:true,hat:true,arp:true,chords:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]},
  ambient:{bpm:60,wave:"sine",kick:false,hat:false,arp:false,chords:[[60,67,71,76],[57,64,69,74],[53,60,65,72],[55,62,67,71]]}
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
    const DUR={whoosh:1.2,riser:1.5,pop:0.25,click:0.08,ding:1.2,impact:1.0,shutter:0.25,zap:0.4,chime:1.6,horn:0.8,heartbeat:0.9,bubble:0.35,coin:0.5,laser:0.4,boing:0.6,notify:0.6,error:0.6,glitch:0.4,swipe:0.35,snare:0.3}[kind]||1;
    const oc=new OfflineAudioContext(2,Math.ceil(DUR*sr),sr);
    const master=oc.createGain();master.gain.value=0.6;master.connect(oc.destination);
    const mkNoise=len=>{const b=oc.createBuffer(1,Math.ceil(sr*len),sr);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;};
    const tone=(type,f0,f1,d,v,t0=0)=>{const o=oc.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t0+d);const gg=oc.createGain();gg.gain.setValueAtTime(v,t0);gg.gain.exponentialRampToValueAtTime(0.0001,t0+d);o.connect(gg);gg.connect(master);o.start(t0);o.stop(t0+d);};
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
    }else if(kind==="shutter"){
      for(const t0 of[0,0.09]){
        const src=oc.createBufferSource();src.buffer=mkNoise(0.05);
        const bp=oc.createBiquadFilter();bp.type="bandpass";bp.frequency.value=3200;bp.Q.value=0.8;
        const g=oc.createGain();g.gain.setValueAtTime(0.9,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.05);
        src.connect(bp);bp.connect(g);g.connect(master);src.start(t0);
      }
    }else if(kind==="zap"){
      const o=oc.createOscillator();o.type="square";
      o.frequency.setValueAtTime(2400,0);o.frequency.exponentialRampToValueAtTime(55,DUR);
      const g=oc.createGain();g.gain.setValueAtTime(0.5,0);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
      o.connect(g);g.connect(master);o.start(0);o.stop(DUR);
      const src=oc.createBufferSource();src.buffer=mkNoise(0.12);
      const hp=oc.createBiquadFilter();hp.type="highpass";hp.frequency.value=3800;
      const g2=oc.createGain();g2.gain.setValueAtTime(0.5,0);g2.gain.exponentialRampToValueAtTime(0.0001,0.12);
      src.connect(hp);hp.connect(g2);g2.connect(master);src.start(0);
    }else if(kind==="chime"){
      for(const [f,a] of[[1568,0.4],[2093,0.3],[2637,0.2],[3136,0.12]]){
        const o=oc.createOscillator();o.type="sine";o.frequency.value=f;
        const g=oc.createGain();g.gain.setValueAtTime(a,0);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
        o.connect(g);g.connect(master);o.start(0);o.stop(DUR);
      }
    }else if(kind==="horn"){
      for(const f of[110,220,331]){
        const o=oc.createOscillator();o.type="sawtooth";o.frequency.value=f;
        const g=oc.createGain();g.gain.setValueAtTime(0.0001,0);g.gain.exponentialRampToValueAtTime(0.22,0.08);
        g.gain.setValueAtTime(0.22,DUR*0.6);g.gain.exponentialRampToValueAtTime(0.0001,DUR);
        const lp=oc.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1400;
        o.connect(lp);lp.connect(g);g.connect(master);o.start(0);o.stop(DUR);
      }
    }else if(kind==="heartbeat"){
      for(const [t0,a] of[[0,1],[0.3,0.7]]){
        const o=oc.createOscillator();o.type="sine";
        o.frequency.setValueAtTime(68,t0);o.frequency.exponentialRampToValueAtTime(40,t0+0.16);
        const g=oc.createGain();g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(a*0.9,t0+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.22);
        o.connect(g);g.connect(master);o.start(t0);o.stop(t0+0.25);
      }
    }else if(kind==="bubble"){
      for(const [t0,f0] of[[0,300],[0.16,420]]){
        const o=oc.createOscillator();o.type="sine";
        o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f0*3,t0+0.1);
        const g=oc.createGain();g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.6,t0+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.14);
        o.connect(g);g.connect(master);o.start(t0);o.stop(t0+0.16);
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
    }else if(kind==="coin"){tone("square",988,988,0.08,0.35);tone("square",1319,1319,0.4,0.35,0.08);
    }else if(kind==="laser"){tone("sawtooth",1800,200,0.35,0.5);
    }else if(kind==="boing"){tone("sine",200,600,0.3,0.7);tone("sine",600,300,0.3,0.6,0.3);
    }else if(kind==="notify"){tone("sine",880,880,0.15,0.5);tone("sine",1175,1175,0.4,0.5,0.15);
    }else if(kind==="error"){tone("square",220,220,0.18,0.4);tone("square",165,165,0.35,0.4,0.2);
    }else if(kind==="glitch"){for(let i=0;i<7;i++)tone("square",200+((i*937)%1800),150+((i*611)%1600),0.04,0.3,i*0.05);
    }else if(kind==="swipe"){const src=oc.createBufferSource();src.buffer=mkNoise(DUR);const bp=oc.createBiquadFilter();bp.type="bandpass";bp.Q.value=2;bp.frequency.setValueAtTime(800,0);bp.frequency.exponentialRampToValueAtTime(4200,DUR);const gg=oc.createGain();gg.gain.setValueAtTime(0.8,0);gg.gain.exponentialRampToValueAtTime(0.0001,DUR);src.connect(bp);bp.connect(gg);gg.connect(master);src.start(0);
    }else if(kind==="snare"){const src=oc.createBufferSource();src.buffer=mkNoise(0.14);const hp=oc.createBiquadFilter();hp.type="highpass";hp.frequency.value=400;const lp=oc.createBiquadFilter();lp.type="lowpass";lp.frequency.value=4500;const lp2=oc.createBiquadFilter();lp2.type="lowpass";lp2.frequency.value=4500;const gg=oc.createGain();gg.gain.setValueAtTime(0.0001,0);gg.gain.exponentialRampToValueAtTime(0.9,0.005);gg.gain.exponentialRampToValueAtTime(0.0001,0.14);src.connect(hp);hp.connect(lp);lp.connect(lp2);lp2.connect(gg);gg.connect(master);src.start(0);
      {const o=oc.createOscillator();o.type="triangle";o.frequency.setValueAtTime(220,0);o.frequency.exponentialRampToValueAtTime(110,0.12);const tg=oc.createGain();tg.gain.setValueAtTime(0,0);tg.gain.linearRampToValueAtTime(0.9,0.004);tg.gain.exponentialRampToValueAtTime(0.0001,0.12);o.connect(tg);tg.connect(master);o.start(0);o.stop(0.12);}
    }
    const buf=await oc.startRendering();
    if(["coin","laser","boing","notify","error","glitch","swipe","snare"].includes(kind)){let pk=0;for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));}
      if(pk>0){const g=0.5/pk;for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++)d[i]*=g;}}}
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
async function detectBeats(mediaId,inPt,dur,speed){
  const bytes=fileBytes[mediaId];if(!bytes)return null;
  const AC=window.AudioContext||window.webkitAudioContext;
  const ac=new AC();
  let buf;try{buf=await ac.decodeAudioData(bytes.slice(0));}catch(e){ac.close();return null;}
  try{ac.close();}catch(e){}
  const d=buf.getChannelData(0),sr=buf.sampleRate,hop=1024;
  const nh=Math.floor(d.length/hop);const en=new Float32Array(nh);
  for(let i=0;i<nh;i++){let s=0;for(let j=0;j<hop;j+=4){const v=d[i*hop+j];s+=v*v;}en[i]=s;}
  const beats=[];let last=-1;const win=43;
  for(let i=2;i<nh-1;i++){
    let avg=0;const st=Math.max(0,i-win);for(let j=st;j<i;j++)avg+=en[j];avg/=Math.max(1,i-st);
    const t=i*hop/sr;
    if(t<inPt||t>inPt+dur*(speed||1))continue;
    if(en[i]>avg*1.5&&en[i]>en[i-1]&&en[i]>=en[i+1]&&t-last>0.25){beats.push((t-inPt)/(speed||1));last=t;}
  }
  return beats;
}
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
    let buf=dec[c.mediaId];if(!buf)continue;
    if(c.reverse){
      const rk=c.mediaId+"_rev";
      if(!(rk in dec)){const rb=octx.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);
        for(let ch=0;ch<buf.numberOfChannels;ch++){const d=buf.getChannelData(ch).slice();d.reverse();rb.getChannelData(ch).set(d);}
        dec[rk]=rb;}
      buf=dec[rk];
    }
    any=true;
    const src=octx.createBufferSource();src.buffer=buf;
    const vf=c.kind==="audio"?voiceF(c.voice):1;
    if(c.ramp&&c.ramp.length){
      const N2=Math.max(2,Math.ceil(c.dur*10));const rc=new Float32Array(N2);
      for(let i=0;i<N2;i++)rc[i]=speedAt(c,i/(N2-1)*c.dur)*vf;
      src.playbackRate.setValueCurveAtTime(rc,c.start,c.dur);
    }else src.playbackRate.value=(c.speed||1)*vf;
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
    let node=src;
    if(c.voice==="robot"){
      const ring=octx.createGain();ring.gain.value=0;
      const osc=octx.createOscillator();osc.frequency.value=45;
      const depth=octx.createGain();depth.gain.value=1;
      osc.connect(depth);depth.connect(ring.gain);
      osc.start(c.start);osc.stop(c.start+c.dur);
      src.connect(ring);node=ring;
    }else if(c.voice==="echo"){
      const dl=octx.createDelay(1);dl.delayTime.value=0.28;
      const fb=octx.createGain();fb.gain.value=0.32;
      const wet=octx.createGain();wet.gain.value=0.45;
      src.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(g);
    }
    node.connect(g);g.connect(octx.destination);
    const take=Math.max(0.05,Math.min(c.dur,buf.duration-c.in));
    const off=c.reverse?Math.max(0,buf.duration-c.in-take):clamp(c.in,0,Math.max(0,buf.duration-0.05));
    src.start(c.start,off,take);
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
  let aacOk=false,acod="mp4a.40.2",mcod="aac";
  if(audioBuf&&typeof AudioEncoder!=="undefined"){
    for(const [ac,mc] of [["mp4a.40.2","aac"],["opus","opus"]]){
      try{const s=await AudioEncoder.isConfigSupported({codec:ac,sampleRate:44100,numberOfChannels:2,bitrate:128000});
        if(s.supported){aacOk=true;acod=ac;mcod=mc;break;}}catch(e){}
    }
  }
  if(aacOk)muxOpts.audio={codec:mcod,sampleRate:44100,numberOfChannels:2};
  const muxer=new Mp4Muxer.Muxer(muxOpts);
  let err=null;
  const ve=new VideoEncoder({output:(ch,md)=>muxer.addVideoChunk(ch,md),error:e=>{err=e;}});
  ve.configure({codec:cfg.codec,width:W2,height:H2,bitrate:cfg.bitrate,framerate:S.fps,latencyMode:"quality"});
  let ae=null;
  if(aacOk){ae=new AudioEncoder({output:(ch,md)=>muxer.addAudioChunk(ch,md),error:e=>{err=e;}});
    ae.configure({codec:acod,sampleRate:44100,numberOfChannels:2,bitrate:128000});}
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
  try{window.__csLog&&window.__csLog("video",(S.name||"PRISM")+"."+ext);}catch(e){}
  $("xrun").style.display="none";
  const done=$("xdone");done.innerHTML="";done.style.display="block";
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download=(S.name||"PRISM")+"."+ext;
  const btn=document.createElement("button");btn.className="accent";btn.style.width="100%";
  const sz=blob.size>=1048576?((blob.size/1048576).toFixed(1)+" MB"):(Math.max(1,Math.round(blob.size/1024))+" KB");
  btn.textContent=(ext==="gif"?T("downloadGif"):ext==="webm"?T("downloadWebm"):T("download"))+" ("+sz+")";
  a.appendChild(btn);done.appendChild(a);
  try{
    const shFile=new File([blob],(S.name||"PRISM")+"."+ext,{type:blob.type||"application/octet-stream"});
    if(window.__nativeSave||(navigator.canShare&&navigator.canShare({files:[shFile]}))){
      const sh=document.createElement("button");sh.textContent=T("share");sh.style.cssText="width:100%;margin-top:6px";
      sh.onclick=async()=>{try{if(window.__nativeSave){await window.__nativeSave(shFile,shFile.name);return;}await navigator.share({files:[shFile],title:S.name||"PRISM"});}catch(e){}};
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
async function openProject(pid,skipSave){
  if(pid===S.pid){$("pmod").classList.remove("open");return;}
  pause();if(!skipSave)saveProjectNow();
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
  if(pid===S.pid){
    if(ix.length)openProject(ix[0].pid,true);
    else{S.pid=null;newProject();}
  }
}
function pmRender(){
  pmTouch();
  const list=$("pmlist");list.innerHTML="";
  const si=$("pmSearch");if(si){si.placeholder=T("search");si.oninput=()=>pmRender();}
  const q=(si&&si.value||"").trim().toLowerCase();
  const ix=pmGetIndex().sort((a,b)=>(b.updated||0)-(a.updated||0)).filter(e=>!q||(e.name||"").toLowerCase().includes(q));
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
$("btnUndo").onclick=undo;
$("btnRedo").onclick=redo;
window.addEventListener("load",async()=>{
  await restore();
  await setLang(LANG);
  Hist.stack=[];Hist.i=-1;histPush(snapshot());
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  if("serviceWorker" in navigator){const hadSW=!!navigator.serviceWorker.controller;navigator.serviceWorker.register("sw.js").catch(()=>{});navigator.serviceWorker.addEventListener("controllerchange",()=>{if(hadSW){try{toast("PRISM was updated");}catch(e){}}});}
});

/* ---------- v23: splash 3s no-skip, theme, a11y ---------- */
(function(){
const root=document.documentElement,mq=matchMedia("(prefers-color-scheme: light)");
let th=null;try{th=localStorage.getItem("prism-theme");}catch(e){}
const apply=t=>{root.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==="light"?"#f3f4fa":"#07040a";};
apply(th||(mq.matches?"light":"dark"));
document.getElementById("btnTheme").onclick=()=>{const t=root.dataset.theme==="light"?"dark":"light";apply(t);try{localStorage.setItem("prism-theme",t);}catch(e){}};
const lab=el=>{if(el.getAttribute("aria-label")||el.getAttribute("aria-labelledby"))return;
  const t=(el.textContent||"").trim()||el.title||el.placeholder;
  if(t)el.setAttribute("aria-label",t);};
const fix=()=>{document.querySelectorAll("button,input,select,textarea").forEach(lab);
  const tabs=document.getElementById("tabs");if(tabs){tabs.setAttribute("role","tablist");tabs.querySelectorAll("button").forEach(b=>{b.setAttribute("role","tab");b.setAttribute("aria-selected",b.classList.contains("on"));});}
  const pv=document.getElementById("preview");if(pv&&!pv.getAttribute("role")){pv.setAttribute("role","img");pv.setAttribute("aria-label","Video preview");}
  const to=document.getElementById("toast");if(to&&!to.getAttribute("role")){to.setAttribute("role","status");to.setAttribute("aria-live","polite");}};
fix();let fxPend=false;new MutationObserver(()=>{if(fxPend)return;fxPend=true;requestAnimationFrame(()=>{fxPend=false;fix();});}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
})();

/* ---------- v24: about, shortcuts, error net, install, network ---------- */
(function(){
const $=i=>document.getElementById(i),ab=$("about");let ret=null;
const open=()=>{ret=document.activeElement;ab.classList.add("open");$("btnAbClose").focus();};
const close=()=>{ab.classList.remove("open");if(ret&&ret.focus)ret.focus();};
$("btnAbout").onclick=open;$("btnAbClose").onclick=close;ab.addEventListener("click",e=>{if(e.target===ab)close();});
const AB_AR={"Play / Pause":"تشغيل / إيقاف","Split":"تقسيم","Delete clip":"حذف المقطع","Undo / Redo":"تراجع / إعادة","Nudge clip (Shift 1 s, Ctrl shorten / lengthen)":"تحريك المقطع (Shift = ثانية، Ctrl للتقصير / التطويل)","Move clip to another track":"نقل المقطع إلى مسار آخر","Trim the start (Shift 1 s)":"قصّ البداية (Shift = ثانية)","Marker":"علامة","Loop":"تكرار","This panel":"هذه النافذة","Video & Design Studio":"استوديو فيديو وتصميم","A Product of AETHON Technology Group":"منتج من مجموعة AETHON للتقنية","Install app":"تثبيت التطبيق","Close":"إغلاق","Online":"متصل","Offline: your work stays saved on this device":"غير متصل: شغلك محفوظ على جهازك"};
const abT=s=>{if(LANG==="en")return s;if(LANG==="ar")return AB_AR[s]||s;if(XT){const v=XT[s];if(typeof v==="string"&&v)return v;}return s;};
const net=()=>{$("abNet").textContent=abT(navigator.onLine?"Online":"Offline: your work stays saved on this device");};net();
const abFill=()=>{document.querySelectorAll("#about .ab-t").forEach(el=>{if(!el.dataset.en)el.dataset.en=el.textContent;el.textContent=abT(el.dataset.en);});net();};abFill();
const _ai2=window.applyI18n;if(typeof _ai2==="function"){window.applyI18n=function(){const r=_ai2.apply(this,arguments);try{abFill();}catch(e){}return r;};}
const note=m=>{try{toast(m);}catch(e){}};
addEventListener("online",()=>{net();note("Back online");});addEventListener("offline",()=>{net();note("Offline mode: work is saved on this device");});
let dp=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();dp=e;$("btnInstall").style.display="";});
$("btnInstall").onclick=async()=>{if(!dp)return;dp.prompt();await dp.userChoice;dp=null;$("btnInstall").style.display="none";};
addEventListener("error",e=>{console.error(e.error||e.message);note("Something went wrong. Your project is safe.");});
addEventListener("unhandledrejection",e=>{console.error(e.reason);note("Something went wrong. Your project is safe.");});
document.addEventListener("keydown",e=>{const t=e.target,g=(t.tagName||"").toLowerCase();
  if(e.key==="Escape"&&ab.classList.contains("open"))close();
  else if(e.key==="?"&&g!=="input"&&g!=="textarea"&&g!=="select"&&!t.isContentEditable)open();
});
})();

/* ---------- v25: intro, templates, export/import, thumbnails, long-export guard ---------- */
(function(){
const $=i=>document.getElementById(i),tt=m=>{try{toast(m);}catch(e){}};
const ls={get:k=>{try{return localStorage.getItem(k);}catch(e){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}}};
/* modals */
const mk=(id,html)=>{const d=document.createElement("div");d.id=id;d.className="mx";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.innerHTML='<div class="box">'+html+'</div>';document.body.appendChild(d);return d;};
const op=(m,f)=>{m._r=document.activeElement;m.classList.add("open");const b=m.querySelector("[data-f]");if(b)b.focus();};
const cl=m=>{m.classList.remove("open");if(m._r&&m._r.focus)m._r.focus();};
addEventListener("keydown",e=>{if(document.querySelector(".mx.open,#about.open")&&!["Tab","Escape","Enter"].includes(e.key))e.stopImmediatePropagation();},true);
addEventListener("keydown",e=>{if(e.key==="Escape"){const o=document.querySelector(".mx.open");if(o)cl(o);}});
/* welcome */
const w=mk("welcome",'<h2>'+T("welH")+'</h2><ol style="text-align:start;font-size:14px;line-height:1.8"><li>'+T("wel1")+'</li><li>'+T("wel2")+'</li><li>'+T("wel3")+'</li></ol><button class="accent" data-f>'+T("welStart")+'</button>');
w.querySelector("button").onclick=()=>{ls.set("prism-welcomed","1");cl(w);};
const safeB=(el,s)=>{el.textContent="";String(s).split(/(<b>.*?<\/b>)/).forEach(p=>{if(!p)return;const m=p.match(/^<b>(.*)<\/b>$/);if(m){const b=document.createElement("b");b.textContent=m[1];el.appendChild(b);}else el.appendChild(document.createTextNode(p.replace(/<\/?b>/g,"")));});};
const welFill=()=>{const h=w.querySelector("h2"),li=w.querySelectorAll("li"),b=w.querySelector("button");h.textContent=T("welH");safeB(li[0],T("wel1"));safeB(li[1],T("wel2"));safeB(li[2],T("wel3"));b.textContent=T("welStart");};
const _ai=window.applyI18n;if(typeof _ai==="function"){window.applyI18n=function(){const r=_ai.apply(this,arguments);try{welFill();}catch(e){}return r;};}

if(!ls.get("prism-welcomed"))setTimeout(()=>op(w),3400);
/* templates */
const F=(n)=>n+", system-ui, sans-serif";
const TP=[
["Bold title",{size:96,color:"#ffffff",weight:800,font:F("Bebas Neue"),outline:"#000000",outlineW:4},.5],
["Lower third",{size:44,color:"#ffffff",weight:600,font:F("Poppins"),bg:"rgba(0,0,0,0.65)"},.85],
["Subtitle",{size:40,color:"#ffffff",weight:600,font:F("Poppins"),bg:"rgba(0,0,0,0.6)"},.9],
["Neon",{size:72,color:"#ff8a3d",weight:700,font:F("Montserrat"),shadowBlur:30,shadowColor:"#ff8a3d"},.5],
["Cinematic",{size:80,color:"#f3e9d2",weight:400,font:F("Playfair Display"),spacing:8},.5],
["Retro",{size:84,color:"#ffb454",weight:400,font:F("Lobster"),shadowBlur:10,shadowColor:"#ff5470"},.5],
["Comic",{size:90,color:"#ffe14d",weight:700,font:F("Oswald"),outline:"#000000",outlineW:6},.5],
["Minimal",{size:40,color:"#ffffff",weight:300,font:F("Montserrat"),spacing:12},.5],
["عنوان عربي",{size:88,color:"#ffffff",weight:800,font:F("Cairo"),outline:"#000000",outlineW:3,str:"عنوان جديد"},.5],
["خط ذهبي",{size:84,color:"#e8c36a",weight:700,font:F("Amiri"),shadowBlur:14,shadowColor:"#000000",str:"نص جديد"},.5]];
const tp=mk("tplm",'<h2 data-i="tplText">Text templates</h2><div id="tpl" style="display:grid;gap:8px;margin:10px 0"></div><button data-f data-i="close">Close</button>');
tp.querySelector("[data-f]").onclick=()=>cl(tp);
TP.forEach(([n,o,y])=>{const b=document.createElement("button");b.textContent=n;b.style.cssText="font-family:"+o.font+";font-weight:"+o.weight+";letter-spacing:"+(o.spacing||0)/6+"px";
 b.onclick=async()=>{const c=baseClip("text");c.name=n;c.start=S.t;c.dur=3;Object.assign(c.text,o);if(!o.str)c.text.str=n;c.props.y=y;
  let tr=S.tracks.find(t=>t.kind==="text"&&trackRoom(t,c.start,c.dur));if(!tr)tr=newTrack("text");tr.clips.push(c);sortTrack(tr);
  S.sel={clipId:c.id};try{await ensureFont(o.font.split(",")[0]);}catch(e){}
  renderTimeline();buildTabs();drawPreview();saveProject(true);cl(tp);tt(T("t_added"));};
 $("tpl").appendChild(b);});
const tb=document.createElement("button");tb.id="btnTpl";tb.textContent="Aa+";tb.title="Text templates";tb.setAttribute("aria-label","Text templates");tb.onclick=()=>op(tp);
const tr=$("transport"),tl=$("timeLabel");tr.insertBefore(tb,tl);
/* long export guard + keep screen awake */
const wrap=n=>{const o=window[n];if(typeof o!=="function")return;window[n]=async function(end){
  if(end>120&&!confirm("This export is "+Math.round(end/60*10)/10+" min long and may take several minutes. Keep PRISM open and the screen on. Continue?"))return;
  let wl=null;try{wl=await navigator.wakeLock.request("screen");}catch(e){}
  try{return await o.apply(this,arguments);}finally{try{wl&&wl.release();}catch(e){}}};};
wrap("runExport");
/* project export / import (.prism) */
async function pmExport(){
  try{saveProjectNow();const d=JSON.parse(ls.get("prism-project:"+S.pid));const bl=await loadMediaBlobs();const mm=[],parts=[];
    for(const id of Object.keys(d.mediaMeta||{})){const b=bl[id];if(b){mm.push({id,size:b.size,type:b.type});parts.push(b);}}
    const head=new TextEncoder().encode(JSON.stringify({app:"prism",v:1,project:d,media:mm}));const len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,head.length);
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([len,head,...parts]));a.download=(S.name||"PRISM")+".prism";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }catch(e){console.error(e);tt("Export failed");}}
async function pmImport(file){
  try{const dv=new DataView(await file.slice(0,4).arrayBuffer());const hl=dv.getUint32(0);if(hl<2||hl>5e7)throw 0;
    const h=JSON.parse(new TextDecoder().decode(await file.slice(4,4+hl).arrayBuffer()));if(h.app!=="prism"||!h.project)throw 0;
    let off=4+hl;const pid="p"+uid();
    await idbOpen();
    for(const m of h.media||[]){const b=file.slice(off,off+m.size,m.type);off+=m.size;
      await new Promise(r=>{try{const t=idb.transaction("media","readwrite");t.objectStore("media").put(b,m.id);t.oncomplete=t.onerror=t.onabort=()=>r();}catch(e){r();}});}
    ls.set("prism-project:"+pid,JSON.stringify(h.project));
    const ix=pmGetIndex();ix.push({pid,name:h.project.name||"Imported",updated:Date.now(),dur:0});pmSetIndex(ix);
    await openProject(pid);pmRender();tt("Project imported");
  }catch(e){console.error(e);tt("This file is not a valid PRISM project");}}
const fi=document.createElement("input");fi.type="file";fi.accept=".prism";fi.hidden=true;fi.onchange=()=>{if(fi.files[0])pmImport(fi.files[0]);fi.value="";};document.body.appendChild(fi);
const _pr=window.pmRender;
window.pmRender=function(){_pr.apply(this,arguments);
  let ch=document.querySelector("#pmbox .chips");if(!ch){ch=document.createElement("div");ch.className="chips";$("pmlist").parentNode.insertBefore(ch,$("pmlist"));}
  if(ch&&!$("btnPmExp")){const e=document.createElement("button");e.id="btnPmExp";e.textContent="⬇ Export project";e.onclick=pmExport;const i=document.createElement("button");i.id="btnPmImp";i.textContent="⬆ Import";i.onclick=()=>fi.click();ch.insertBefore(i,ch.firstChild);ch.insertBefore(e,ch.firstChild);}
  try{const ix=pmGetIndex().sort((a,b)=>(b.updated||0)-(a.updated||0)),rows=document.querySelectorAll("#pmlist .prow");
    rows.forEach((r,k)=>{const t=ix[k]&&ix[k].thumb;if(t&&!r.querySelector(".pth")){const im=document.createElement("img");im.className="pth";im.alt="";im.src=t;im.style.cssText="width:64px;height:40px;object-fit:cover;border-radius:6px;margin-inline-end:8px;flex:none";r.insertBefore(im,r.firstChild);}});}catch(e){}};
/* thumbnails saved with the project */
const _sp=window.saveProjectNow;
window.saveProjectNow=function(){_sp.apply(this,arguments);
  try{const cv=$("preview"),r=Math.min(96/cv.width,64/cv.height),c=document.createElement("canvas");c.width=Math.max(1,Math.round(cv.width*r));c.height=Math.max(1,Math.round(cv.height*r));
    c.getContext("2d").drawImage(cv,0,0,c.width,c.height);const ix=pmGetIndex(),e=ix.find(x=>x.pid===S.pid);if(e){e.thumb=c.toDataURL("image/jpeg",.6);pmSetIndex(ix);}}catch(e){}};
})();


/* ---------- v36: share, recorder, analytics ---------- */
(function(){
const $=i=>document.getElementById(i),tt=m=>{try{toast(m);}catch(e){}};
/* analytics: anonymous and off until an ID is set; respects Do Not Track */
const AN={cloudflare:"",plausible:"",umamiId:"",umamiSrc:"https://cloud.umami.is/script.js"};
if(navigator.doNotTrack!=="1"){const ld=(src,at)=>{const s=document.createElement("script");s.defer=true;s.src=src;for(const k in at)s.setAttribute(k,at[k]);document.head.appendChild(s);};
 if(AN.cloudflare)ld("https://static.cloudflareinsights.com/beacon.min.js",{"data-cf-beacon":JSON.stringify({token:AN.cloudflare})});
 if(AN.plausible)ld("https://plausible.io/js/script.js",{"data-domain":AN.plausible});
 if(AN.umamiId)ld(AN.umamiSrc,{"data-website-id":AN.umamiId});}
/* camera / screen recorder: camera, screen, screen+camera PiP, mic toggle, countdown, pause/resume */
const rm=document.createElement("div");rm.id="recm";rm.className="mx";rm.setAttribute("role","dialog");rm.setAttribute("aria-modal","true");
rm.innerHTML='<div class="box"><h2 data-i="rcTitle">Record</h2><div style="display:grid;gap:8px;margin:10px 0"><button id="rcCam" data-f data-i="rcCam">Camera + mic</button><button id="rcScr" data-i="rcScr">Screen</button><button id="rcPip" data-i="rcPip">Screen + camera bubble</button></div><div class="row" style="justify-content:center"><label style="flex:none"><input type="checkbox" id="rcMic" checked> <span data-i="rcMic">Microphone</span></label><label style="flex:none"><input type="checkbox" id="rcCount" checked> <span data-i="rcCount">3s countdown</span></label></div><div style="display:grid;gap:8px;margin:10px 0"><button id="rcPause" disabled data-i="rcPause">Pause</button><button id="rcStop" class="danger" disabled data-i="rcStop">Stop and add to media</button></div><div id="rcSt" role="status" style="font-size:13px;color:var(--dim);min-height:18px"></div><button id="rcClose" data-i="close">Close</button></div>';
document.body.appendChild(rm);
rm.querySelectorAll("[data-i]").forEach(el=>{el.textContent=T(el.dataset.i);});
let rec=null,st=null,chunks=[],tmr=null,t0=0,paused=false,accMs=0,rafStop=null;
const ext=m=>m.includes("mp4")?".mp4":".webm";
const mime=()=>["video/mp4","video/webm;codecs=vp9,opus","video/webm"].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||"";
const stopStreams=()=>{if(!st)return;(st._stop||[st]).forEach(s=>{try{s.getTracks().forEach(t=>t.stop());}catch(e){}});st=null;};
const done=()=>{clearInterval(tmr);if(rafStop)rafStop();stopStreams();$("rcStop").disabled=true;$("rcPause").disabled=true;};
async function buildStream(kind,micOn){
  if(kind==="cam")return await PRM.user({video:{facingMode:"user"},audio:micOn});
  const scr=await PRM.display({video:true,audio:true});
  if(kind==="scr"){
    if(!micOn)return scr;
    try{const mic=await PRM.user({audio:true},true);
      const ms=new MediaStream([...scr.getVideoTracks(),...scr.getAudioTracks(),...mic.getAudioTracks()]);ms._stop=[scr,mic];return ms;}
    catch(e){return scr;}
  }
  const cam=await PRM.user({video:{width:{ideal:480}},audio:micOn});
  const sv=document.createElement("video");sv.srcObject=scr;sv.muted=true;sv.playsInline=true;await sv.play();
  const cvid=document.createElement("video");cvid.srcObject=cam;cvid.muted=true;cvid.playsInline=true;await cvid.play();
  await new Promise(r=>{if(sv.videoWidth)return r();sv.onloadedmetadata=r;setTimeout(r,800);});
  const cw=sv.videoWidth||1280,ch=sv.videoHeight||720;
  const cv=document.createElement("canvas");cv.width=cw;cv.height=ch;const x=cv.getContext("2d");
  let live=true;rafStop=()=>{live=false;};
  const draw=()=>{if(!live)return;x.drawImage(sv,0,0,cw,ch);
    const pw=Math.round(cw*.22);const vw=cvid.videoWidth||4,vh=cvid.videoHeight||3;const ph=Math.round(pw*vh/vw);const px=cw-pw-24,py=ch-ph-24;
    x.save();if(x.roundRect){x.beginPath();x.roundRect(px,py,pw,ph,18);x.clip();}
    x.drawImage(cvid,px,py,pw,ph);x.restore();
    x.strokeStyle="#6c6cf9";x.lineWidth=4;if(x.roundRect){x.beginPath();x.roundRect(px,py,pw,ph,18);x.stroke();}else x.strokeRect(px,py,pw,ph);
    requestAnimationFrame(draw);};
  draw();
  const cs=cv.captureStream(30);
  const ms=new MediaStream([...cs.getVideoTracks(),...scr.getAudioTracks(),...cam.getAudioTracks()]);
  ms._stop=[scr,cam,cs];
  scr.getVideoTracks()[0].addEventListener("ended",()=>{if(rec&&rec.state!=="inactive")rec.stop();});
  return ms;
}
async function go(kind){
  if(rec)return;
  const micOn=$("rcMic").checked;
  try{st=await buildStream(kind,micOn);}
  catch(e){$("rcSt").textContent=T("rcFail");stopStreams();return;}
  if($("rcCount").checked){for(let n=3;n>0;n--){$("rcSt").textContent=n+"…";await new Promise(r=>setTimeout(r,1000));if(!st)return;}}
  const mt=mime();rec=new MediaRecorder(st,mt?{mimeType:mt}:undefined);chunks=[];paused=false;accMs=0;
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=()=>{const type=rec.mimeType||mt||"video/webm",f=new File(chunks,"recording-"+Date.now()+ext(type),{type});rec=null;done();$("rcCam").disabled=$("rcScr").disabled=$("rcPip").disabled=false;
    try{const dt=new DataTransfer();dt.items.add(f);$("fileIn").files=dt.files;$("fileIn").dispatchEvent(new Event("change",{bubbles:true}));$("rcSt").textContent=T("rcAdded");try{window.__csLog&&window.__csLog("rec",f.name);}catch(e2){}}catch(e){$("rcSt").textContent="Recording finished but could not be added";}};
  st.getVideoTracks()[0].addEventListener("ended",()=>{if(rec&&rec.state!=="inactive")rec.stop();});
  rec.start(1000);t0=Date.now();$("rcStop").disabled=false;$("rcPause").disabled=false;$("rcCam").disabled=$("rcScr").disabled=$("rcPip").disabled=true;
  $("rcPause").textContent=T("rcPause");
  tmr=setInterval(()=>{const t=Math.round((paused?accMs:accMs+Date.now()-t0)/1000);$("rcSt").textContent=(paused?T("rcPaused"):T("rcRecording"))+" "+t+" s";},500);
}
$("rcCam").onclick=()=>go("cam");$("rcScr").onclick=()=>go("scr");$("rcPip").onclick=()=>go("pip");
$("rcStop").onclick=()=>{if(rec&&rec.state!=="inactive")rec.stop();};
$("rcPause").onclick=()=>{if(!rec)return;
  if(!paused){accMs+=Date.now()-t0;rec.pause();paused=true;$("rcPause").textContent=T("rcResume");}
  else{t0=Date.now();rec.resume();paused=false;$("rcPause").textContent=T("rcPause");}};
if(!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia)){$("rcScr").style.display="none";$("rcPip").style.display="none";}
const rb=document.createElement("button");rb.id="btnRec";rb.textContent="⏺";rb.title="Record camera or screen";rb.setAttribute("aria-label","Record camera or screen");
rb.onclick=()=>{rm._r=document.activeElement;rm.classList.add("open");$("rcCam").focus();};$("btnAbout").parentNode.insertBefore(rb,$("btnAbout"));
$("rcClose").onclick=()=>{if(rec)return tt(T("rcStopFirst"));rm.classList.remove("open");if(rm._r&&rm._r.focus)rm._r.focus();};
if(!navigator.mediaDevices||!window.MediaRecorder)rb.style.display="none";
})();


/* ---------- v37: 12 project templates ---------- */
const TP12=[
{k:"Reels intro",W:1080,H:1920,bg:"#0b0d1a",it:[[["Your title","عنوانك"],0,3,.45,.07,"#ffffff","pop",{w:800}],[["Subtitle here","العنوان الفرعي"],.4,2.6,.55,.035,"#c9cdf0","fadeUp"]]},
{k:"TikTok hook",W:1080,H:1920,bg:"#07040a",it:[[["Wait for it…","استنى للآخر…"],0,2,.4,.08,"#ffe14d","pop",{w:800,o:"#000000"}],[["Follow for more","تابعني للمزيد"],3,2.5,.85,.04,"#ffffff","slideL",{bg:"#ff5470"}]]},
{k:"YouTube Short",W:1080,H:1920,bg:"#0b0d1a",it:[[["Quick tip","نصيحة سريعة"],0,2.5,.2,.06,"#ff8a3d","typewriter"],[["Main point goes here","الفكرة الأساسية هنا"],.5,4,.5,.05,"#ffffff","fadeUp",{w:700}]]},
{k:"Story announcement",W:1080,H:1920,bg:"#ff2d95",it:[[["NEW","جديد"],0,3,.4,.14,"#ffffff","zoomIn",{w:900}],[["Swipe up","اسحب لأعلى"],.6,2.4,.8,.035,"#ffffff","blurUp"]]},
{k:"Product promo",W:1920,H:1080,bg:"#07040a",it:[[["Product name","اسم المنتج"],0,3,.4,.1,"#ffffff","fadeUp",{w:800}],[["Only $99","فقط 99$"],.8,2.5,.6,.06,"#ffb454","pop"],[["Shop now","تسوّق الآن"],2,2,.85,.04,"#ffffff","slideL",{bg:"#ff2d95"}]]},
{k:"Welcome",W:1920,H:1080,bg:"#0b0d1a",it:[[["Welcome","أهلًا بك"],0,3,.45,.12,"#ffffff","typewriter"],[["Glad you are here","سعداء بوجودك"],1,2,.6,.045,"#c9cdf0","fadeUp"]]},
{k:"Event invitation",W:1080,H:1350,bg:"#1a0b2a",it:[[["You are invited","أنت مدعو"],0,3,.3,.07,"#ffb454","fadeUp"],[["Event name","اسم المناسبة"],.5,3.5,.5,.09,"#ffffff","pop",{w:800}],[["Date · Place","التاريخ · المكان"],1,3,.7,.04,"#c9cdf0","blurUp"]]},
{k:"Quote card",W:1080,H:1080,bg:"#10131f",it:[[["“A great quote goes here.”","«اكتب اقتباسك هنا»"],0,5,.45,.06,"#ffffff","fadeUp"],[["— Author","— المؤلف"],1,4,.7,.035,"#8b93b8","fadeUp"]]},
{k:"Sale offer",W:1080,H:1080,bg:"#ff5470",it:[[["SALE","تخفيضات"],0,3,.4,.18,"#ffffff","zoomIn",{w:900}],[["Up to 50% off","خصم حتى 50%"],.5,2.5,.62,.06,"#ffffff","pop"]]},
{k:"Countdown 3-2-1",W:1080,H:1920,bg:"#07040a",it:[["3",0,1,.5,.25,"#ffffff","pop"],["2",1,1,.5,.25,"#ffffff","pop"],["1",2,1,.5,.25,"#ffffff","pop"],[["Go!","يلا!"],3,1.5,.5,.2,"#ff8a3d","zoomIn"]]},
{k:"Tutorial steps",W:1920,H:1080,bg:"#0b0d1a",it:[[["Step 1","الخطوة 1"],0,3,.4,.08,"#ff8a3d","slideL"],[["Step 2","الخطوة 2"],3,3,.4,.08,"#ff8a3d","slideL"],[["Step 3","الخطوة 3"],6,3,.4,.08,"#ff8a3d","slideL"]]},
{k:"Outro",W:1920,H:1080,bg:"#07040a",it:[[["Thanks for watching","شكرًا للمشاهدة"],0,4,.45,.08,"#ffffff","fadeUp"],[["Subscribe","اشترك"],1,3,.65,.045,"#ffffff","pop",{bg:"#ff5470"}]]}];
function applyTpl(t){
  if(!S.tracks.every(tr=>!tr.clips.length)){toast(T("tplNeedEmpty"));return;}
  S.W=t.W;S.H=t.H;S.bg=t.bg;S.name=t.k;
  for(const [tx,st,du,y,sz,col,an,o] of t.it){const o2=o||{},c=baseClip("text");c.name=t.k;c.start=st;c.dur=du;
    c.text.str=Array.isArray(tx)?(LANG==="ar"?tx[1]:tx[0]):tx;c.text.size=Math.round(S.H*sz);c.text.color=col;c.text.weight=o2.w||700;
    if(o2.bg)c.text.bg=o2.bg;if(o2.o){c.text.outline=o2.o;c.text.outlineW=4;}
    c.textAnim=an;c.props.x=.5;c.props.y=y;
    const tr=S.tracks.find(x=>x.kind==="text"&&trackRoom(x,st,du))||newTrack("text");tr.clips.push(c);sortTrack(tr);}
  S.t=0;S.sel=null;toast(T("t_added"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function tpl12(body){
  const h=document.createElement("div");h.className="muted";h.dataset.i="tplProjects";h.textContent=T("tplProjects");h.style.marginTop="12px";body.appendChild(h);
  const w=document.createElement("div");w.className="chips";
  TP12.forEach(t=>{const b=document.createElement("button");b.textContent=t.k;b.style.minHeight="40px";b.onclick=()=>applyTpl(t);w.appendChild(b);});
  body.appendChild(w);
}



/* ---------- v38: compact top bar menu ---------- */
(function(){const $=i=>document.getElementById(i);if(!$("btnTheme"))return;
const pop=document.createElement("div");pop.id="morePop";
const mb=document.createElement("button");mb.id="btnMore";mb.textContent="⋯";mb.title="More";mb.setAttribute("aria-label","More");mb.setAttribute("aria-haspopup","true");mb.setAttribute("aria-expanded","false");
$("btnTheme").parentNode.insertBefore(mb,$("btnTheme"));
const lab={btnTheme:"moreTheme",btnRec:"moreRec",btnAbout:"moreAbout"};
for(const id in lab){const b=$(id);if(!b)continue;b.dataset.i=lab[id];b.textContent=T(lab[id]);pop.appendChild(b);}
pop.appendChild($("lsel"));document.body.appendChild(pop);
const set=o=>{pop.classList.toggle("open",o);mb.setAttribute("aria-expanded",String(o));};
mb.onclick=e=>{e.stopPropagation();set(!pop.classList.contains("open"));};
document.addEventListener("click",e=>{if(!pop.contains(e.target)&&e.target!==mb)set(false);});
pop.addEventListener("click",e=>{if(e.target.tagName==="BUTTON")set(false);});
addEventListener("keydown",e=>{if(e.key==="Escape")set(false);});
})();

/* ---------- v44: Photo Studio (Photoshop-class photo editor) ---------- */
(function(){
const $=i=>document.getElementById(i);
if(!$("morePop")||typeof importFiles!=="function")return;
let PS=null,ov=null;
const BLENDS=[["source-over","Normal"],["multiply","Multiply"],["screen","Screen"],["overlay","Overlay"],["darken","Darken"],["lighten","Lighten"],["difference","Difference"],["soft-light","Soft light"]];
const FILTERS=[["bri","psBri",0,200,100,"%"],["con","psCon",0,200,100,"%"],["sat","psSat",0,200,100,"%"],["blur","psBlur",0,20,0,"px"],["gray","psGray",0,100,0,"%"],["sep","psSep",0,100,0,"%"],["inv","psInv",0,100,0,"%"],["hue","psHue",0,360,0,"deg"]];
const newFx=()=>({bri:100,con:100,sat:100,blur:0,gray:0,sep:0,inv:0,hue:0});
const fxStr=f=>"brightness("+f.bri+"%) contrast("+f.con+"%) saturate("+f.sat+"%)"+(f.blur?" blur("+f.blur+"px)":"")+(f.gray?" grayscale("+f.gray+"%)":"")+(f.sep?" sepia("+f.sep+"%)":"")+(f.inv?" invert("+f.inv+"%)":"")+(f.hue?" hue-rotate("+f.hue+"deg)":"");
function mkLayer(kind,name,w,h){return{kind,name,cv:null,cx:0,cy:0,w,h,scale:1,rot:0,op:1,blend:"source-over",fx:newFx(),vis:true,text:"",size:64,color:"#ffffff",bold:true};}
function layerCanvas(l){if(l.cv)return l.cv;const c=document.createElement("canvas");c.width=Math.max(2,l.w);c.height=Math.max(2,l.h);l.cv=c;return c;}
function renderText(l){const c=document.createElement("canvas"),x=c.getContext("2d");const f=(l.bold?"700 ":"400 ")+l.size+"px system-ui,sans-serif";x.font=f;const tw=Math.max(10,x.measureText(l.text||" ").width);c.width=Math.ceil(tw+24);c.height=Math.ceil(l.size*1.5);const y=c.getContext("2d");y.font=f;y.textBaseline="middle";y.textAlign="center";y.fillStyle=l.color;y.fillText(l.text||" ",c.width/2,c.height/2);l.cv=c;l.w=c.width;l.h=c.height;}
function checker(x,W,H){x.fillStyle="#2a2d3f";x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.06)";const s=16;for(let j=0;j<H/s;j++)for(let i=0;i<W/s;i++)if((i+j)%2===0)x.fillRect(i*s,j*s,s,s);}
function render(){if(!PS)return;const x=PS.ctx;checker(x,PS.W,PS.H);
  for(const l of PS.layers){if(!l.vis)continue;const c=layerCanvas(l);x.save();x.globalAlpha=l.op;x.globalCompositeOperation=l.blend;try{x.filter=fxStr(l.fx);}catch(e){}
    x.translate(l.cx,l.cy);x.rotate(l.rot*Math.PI/180);x.scale(l.scale,l.scale);x.drawImage(c,-l.w/2,-l.h/2);x.restore();}
  const sl=PS.layers[PS.sel];if(sl){x.save();x.translate(sl.cx,sl.cy);x.rotate(sl.rot*Math.PI/180);x.scale(sl.scale,sl.scale);x.strokeStyle="#6c6cf9";x.lineWidth=2;x.setLineDash([6,4]);x.strokeRect(-sl.w/2,-sl.h/2,sl.w,sl.h);x.restore();}}
function pushHist(l){if(!PS)return;const c=document.createElement("canvas");const lc=layerCanvas(l);c.width=lc.width;c.height=lc.height;c.getContext("2d").drawImage(lc,0,0);PS.hist.push({l,c});if(PS.hist.length>10)PS.hist.shift();}
function undo(){if(!PS||!PS.hist.length)return;const h=PS.hist.pop();const lc=layerCanvas(h.l);const x=lc.getContext("2d");x.clearRect(0,0,lc.width,lc.height);x.drawImage(h.c,0,0);render();}
function hit(px,py){if(!PS)return-1;for(let i=PS.layers.length-1;i>=0;i--){const l=PS.layers[i];if(!l.vis)continue;
  const dx=px-l.cx,dy=py-l.cy;const a=-l.rot*Math.PI/180;const rx=(dx*Math.cos(a)-dy*Math.sin(a))/l.scale,ry=(dx*Math.sin(a)+dy*Math.cos(a))/l.scale;
  if(Math.abs(rx)<=l.w/2&&Math.abs(ry)<=l.h/2)return i;}return-1;}
function toLayerPt(l,px,py){const dx=px-l.cx,dy=py-l.cy;const a=-l.rot*Math.PI/180;return{x:(dx*Math.cos(a)-dy*Math.sin(a))/l.scale+l.w/2,y:(dx*Math.sin(a)+dy*Math.cos(a))/l.scale+l.h/2};}
function ctrl(html){const c=$("psCtrl");c.innerHTML="";if(typeof html==="string")c.innerHTML=html;return c;}
function sliderRow(lkey,min,max,val,unit,cb){const r=document.createElement("div");r.className="row";r.innerHTML="<label></label><input type=range style='flex:1'><span class=val></span>";
  const lb=r.querySelector("label");lb.dataset.i=lkey;lb.textContent=T(lkey);const inp=r.querySelector("input");inp.min=min;inp.max=max;inp.value=val;const v=r.querySelector(".val");v.textContent=val+unit;
  inp.oninput=()=>{v.textContent=inp.value+unit;cb(+inp.value);};return r;}
function modeChips(){const c=ctrl("");const ch=document.createElement("div");ch.className="chips";ch.id="psModes";[["move","psMove"],["adjust","psAdjust"],["text","psText"],["brush","psBrush"],["eraser","psEraser"]].forEach(m=>{
  const b=document.createElement("button");b.textContent=T(m[1]);if(PS.mode===m[0])b.classList.add("on");b.dataset.i=m[1];
  b.onclick=()=>{PS.mode=m[0];buildCtrl();};ch.appendChild(b);});c.appendChild(ch);return c;}
function buildCtrl(){if(!PS)return;const l=PS.layers[PS.sel];const c=modeChips();
  if(PS.mode==="adjust"&&l){
    c.appendChild(sliderRow(T("psOpacity"),0,100,Math.round(l.op*100),"",v=>{l.op=v/100;render();}));
    const br=document.createElement("div");br.className="row";br.innerHTML="<label></label><select style='flex:1'></select>";
    const bl=br.querySelector("label");bl.dataset.i="psBlend";bl.textContent=T("psBlend");const sel=br.querySelector("select");
    BLENDS.forEach(b=>{const o=document.createElement("option");o.value=b[0];o.textContent=b[1];sel.appendChild(o);});sel.value=l.blend;sel.onchange=()=>{l.blend=sel.value;render();};c.appendChild(br);
    const fr=document.createElement("div");fr.className="row";fr.innerHTML="<label></label><select style='flex:1'></select>";
    const fl=fr.querySelector("label");fl.dataset.i="psFilter";fl.textContent=T("psFilter");const fs=fr.querySelector("select");
    FILTERS.forEach(f=>{const o=document.createElement("option");o.value=f[0];o.dataset.i=f[1];o.textContent=T(f[1]);fs.appendChild(o);});
    fs.value=PS.curFilter||"bri";fs.onchange=()=>{PS.curFilter=fs.value;buildCtrl();};c.appendChild(fr);
    const fd=FILTERS.find(f=>f[0]===(PS.curFilter||"bri"));
    c.appendChild(sliderRow(T(fd[1]),fd[2],fd[3],l.fx[fd[0]],fd[5]==="deg"?"°":(fd[5]==="px"?"px":""),v=>{l.fx[fd[0]]=v;render();}));
  }else if(PS.mode==="text"&&l){
    if(l.kind!=="text"){const n=addTextLayer();}
    else{
      const tr=document.createElement("div");tr.className="row";tr.innerHTML="<label></label><input type=text style='flex:1'>";
      const tl=tr.querySelector("label");tl.dataset.i="psContent";tl.textContent=T("psContent");const ti=tr.querySelector("input");ti.value=l.text;
      ti.oninput=()=>{l.text=ti.value;renderText(l);render();};c.appendChild(tr);
      c.appendChild(sliderRow(T("psSize"),10,240,l.size,"",v=>{l.size=v;renderText(l);render();}));
      const cr=document.createElement("div");cr.className="row";cr.innerHTML="<label></label><input type=color style='width:60px;height:36px'><button style='flex:1'></button>";
      const cl2=cr.querySelector("label");cl2.dataset.i="psColor";cl2.textContent=T("psColor");const ci=cr.querySelector("input[type=color]");ci.value=l.color;
      ci.oninput=()=>{l.color=ci.value;renderText(l);render();};
      const bb=cr.querySelector("button");bb.dataset.i="psBold";bb.textContent=T("psBold");if(l.bold)bb.classList.add("on");
      bb.onclick=()=>{l.bold=!l.bold;bb.classList.toggle("on",l.bold);renderText(l);render();};c.appendChild(cr);
    }
  }else if((PS.mode==="brush"||PS.mode==="eraser")&&l){
    c.appendChild(sliderRow(T("psSize"),2,120,PS.brushSize,"",v=>{PS.brushSize=v;}));
    if(PS.mode==="brush"){const cr=document.createElement("div");cr.className="row";cr.innerHTML="<label></label><input type=color style='width:60px;height:36px'>";
      const cl3=cr.querySelector("label");cl3.dataset.i="psColor";cl3.textContent=T("psColor");const ci=cr.querySelector("input");ci.value=PS.brushColor;
      ci.oninput=()=>{PS.brushColor=ci.value;};c.appendChild(cr);}
    const hint=document.createElement("div");hint.className="muted";hint.style.fontSize="12px";hint.dataset.i="psPaintHint";hint.textContent=T("psPaintHint");c.appendChild(hint);
  }else{
    const hint=document.createElement("div");hint.className="muted";hint.style.fontSize="12px";hint.dataset.i="psMoveHint";hint.textContent=T("psMoveHint");c.appendChild(hint);
    if(l){c.appendChild(sliderRow(T("psScale"),10,400,Math.round(l.scale*100),"%",v=>{l.scale=v/100;render();}));
      c.appendChild(sliderRow(T("psRotate"),-180,180,l.rot,"°",v=>{l.rot=v;render();}));}
  }
}
function layersBar(){const bar=$("psLayers");bar.innerHTML="";
  PS.layers.forEach((l,i)=>{const b=document.createElement("button");b.style.minWidth="64px";
    b.textContent=l.name;if(i===PS.sel)b.classList.add("on");if(!l.vis)b.style.opacity=".45";
    b.onclick=()=>{PS.sel=i;buildCtrl();layersBar();};
    bar.appendChild(b);});
  const eye=document.createElement("button");eye.textContent="👁";eye.title=T("psVis");eye.setAttribute("aria-label",T("psVis"));
  eye.onclick=()=>{const l=PS.layers[PS.sel];if(l){l.vis=!l.vis;render();layersBar();}};bar.appendChild(eye);
  const add=document.createElement("button");add.textContent="＋";add.title=T("psAddLayer");add.setAttribute("aria-label",T("psAddLayer"));
  add.onclick=()=>{const c=PS.addMenu;c.style.display=c.style.display==="block"?"none":"block";};bar.appendChild(add);
  const del=document.createElement("button");del.textContent="🗑";del.title=T("psDelLayer");del.setAttribute("aria-label",T("psDelLayer"));
  del.onclick=()=>{if(PS.layers.length>1){PS.layers.splice(PS.sel,1);PS.sel=0;render();layersBar();buildCtrl();}};bar.appendChild(del);}
function addTextLayer(){const l=mkLayer("text",T("psText"),10,10);l.text=T("psNewText");l.cx=PS.W/2;l.cy=PS.H/2;renderText(l);PS.layers.push(l);PS.sel=PS.layers.length-1;render();layersBar();buildCtrl();return l;}
function addImgLayer(img,name){const r=Math.min(PS.W/img.naturalWidth,PS.H/img.naturalHeight,1);const w=Math.round(img.naturalWidth*r),h=Math.round(img.naturalHeight*r);
  const l=mkLayer("img",name,w,h);l.cx=PS.W/2;l.cy=PS.H/2;const c=layerCanvas(l);c.getContext("2d").drawImage(img,0,0,w,h);PS.layers.push(l);PS.sel=PS.layers.length-1;render();layersBar();buildCtrl();}
function addDrawLayer(){const l=mkLayer("draw",T("psDraw"),PS.W,PS.H);l.cx=PS.W/2;l.cy=PS.H/2;layerCanvas(l);PS.layers.push(l);PS.sel=PS.layers.length-1;render();layersBar();buildCtrl();}
function pickFile(cb){const inp=document.createElement("input");inp.type="file";inp.accept="image/*";inp.onchange=()=>{const f=inp.files[0];if(!f)return;const img=new Image();img.onload=()=>cb(img,f.name);img.src=URL.createObjectURL(f);};inp.click();}
function openWith(img,name){const W=Math.min(img.naturalWidth,2048),H=Math.round(W*img.naturalHeight/img.naturalWidth);
  PS={W,H,layers:[],sel:0,hist:[],mode:"move",brushSize:24,brushColor:"#6c6cf9",curFilter:"bri"};
  PS.cv=$("psCv");PS.cv.width=W;PS.cv.height=H;PS.ctx=PS.cv.getContext("2d");PS.addMenu=ov._addMenu;
  const base=mkLayer("img",name||T("psBase"),W,H);base.cx=W/2;base.cy=H/2;const c=layerCanvas(base);c.getContext("2d").drawImage(img,0,0,W,H);
  PS.layers.push(base);$("psStart").style.display="none";$("psEditor").style.display="flex";
  render();layersBar();buildCtrl();}
function flatten(){const c=document.createElement("canvas");c.width=PS.W;c.height=PS.H;const x=c.getContext("2d");
  for(const l of PS.layers){if(!l.vis)continue;const lc=layerCanvas(l);x.save();x.globalAlpha=l.op;x.globalCompositeOperation=l.blend;try{x.filter=fxStr(l.fx);}catch(e){}
    x.translate(l.cx,l.cy);x.rotate(l.rot*Math.PI/180);x.scale(l.scale,l.scale);x.drawImage(lc,-l.w/2,-l.h/2);x.restore();}return c;}
async function exportImg(kind,toTl){const c=flatten();const mime=kind==="jpg"?"image/jpeg":"image/png";
  if(kind==="jpg"){const c2=document.createElement("canvas");c2.width=c.width;c2.height=c.height;const x=c2.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(c,0,0);c.width=c2.width;const b=await new Promise(r=>c2.toBlob(r,mime,.92));return finish(b,mime,toTl);}
  const b=await new Promise(r=>c.toBlob(r,mime));return finish(b,mime,toTl);}
async function finish(b,mime,toTl){if(!b){toast("Export failed");return;}
  const f=new File([b],"PRISM photo "+new Date().toISOString().slice(0,19).replace(/[:T]/g,"-")+(mime==="image/png"?".png":".jpg"),{type:mime});
  if(!toTl){await importFiles([f]);try{window.__csLog&&window.__csLog("photo",f.name);}catch(e){}toast(T("psDone"));return;}
  const url=URL.createObjectURL(f);const id=uid();const img=new Image();
  const loaded=new Promise((res,rej)=>{img.onload=res;img.onerror=rej;});img.src=url;await loaded;
  S.media[id]={id,name:f.name.replace(/\.[^.]+$/,""),type:"image",el:img,dur:4,w:img.naturalWidth,h:img.naturalHeight,thumb:null};
  makeThumb(S.media[id]);saveMediaBlob(id,f);
  const fc=baseClip("image");fc.mediaId=id;fc.name=S.media[id].name;fc.start=S.t;fc.dur=4;
  const tr=S.tracks.find(x=>x.kind!=="audio"&&trackRoom(x,fc.start,4))||newTrack("media");tr.clips.push(fc);sortTrack(tr);
  S.sel=null;renderMediaGrid();renderTimeline();drawPreview();saveProject(true);try{window.__csLog&&window.__csLog("photo",f.name);}catch(e){}toast(T("psDone"));}
function build(){ov=document.createElement("div");ov.id="photom";
  ov.innerHTML='<div id="psHead"><button id="psClose" class="danger">✕</button><div id="psBrand"><div class="psName">PRISM</div><div class="psAe">AETHON TECHNOLOGY GROUP</div><div class="psSub" data-i="psTitle">Photo studio</div></div><button id="psUndo">↶</button><button id="psMenu" class="accent" data-i="psExport">Export</button></div>'
  +'<div id="psStart"><div class="psName" style="font-size:34px">PRISM</div><div class="psAe">AETHON TECHNOLOGY GROUP</div><h2 data-i="psTitle">Photo studio</h2><p class="muted" data-i="psTag">Layers, masks, filters, text. Real photo editing on your device.</p><button id="psPick" class="accent" data-i="psPick">Choose photo</button><div class="muted" style="margin:12px 0 4px" data-i="psFromLib">Or from your media</div><div id="psLib" class="chips" style="justify-content:center"></div></div>'
  +'<div id="psEditor" style="display:none"><div id="psStage"><canvas id="psCv"></canvas></div><div id="psLayers"></div><div id="psCtrl"></div><div id="psAddM"></div></div>';
  document.body.appendChild(ov);
  ov.querySelectorAll("[data-i]").forEach(el=>{el.textContent=T(el.dataset.i);});  const am=document.createElement("div");am.className="chips";am.style.cssText="justify-content:center;margin-top:4px";
  [["psAddText",addTextLayer],["psAddImg",()=>pickFile(addImgLayer)],["psAddDraw",addDrawLayer]].forEach(a=>{const b=document.createElement("button");b.textContent=T(a[0]);b.dataset.i=a[0];b.onclick=()=>{am.style.display="none";a[1]();};am.appendChild(b);});
  am.style.display="none";ov.querySelector("#psEditor").appendChild(am);ov._addMenu=am;
  $("psClose").onclick=()=>{ov.classList.remove("open");};
  $("psUndo").onclick=undo;
  $("psPick").onclick=()=>pickFile(openWith);
  $("psMenu").onclick=()=>{if(!PS)return;const c=ctrl("");
    [["psSavePng",()=>exportImg("png",false)],["psSaveJpg",()=>exportImg("jpg",false)],["psSaveTl",()=>exportImg("png",true)],["psDownload",dl]].forEach(a=>{
    const b=document.createElement("button");b.style.cssText="display:block;width:100%;margin:6px 0;min-height:42px";b.textContent=T(a[0]);b.dataset.i=a[0];b.onclick=a[1];c.appendChild(b);});
    const back=document.createElement("button");back.className="muted";back.style.cssText="display:block;width:100%;min-height:36px";back.textContent="‹ "+T("psBack");back.onclick=buildCtrl;c.appendChild(back);};
  function dl(){const c=flatten();c.toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="prism-photo.png";a.click();},"image/png");}
  const cvEl=ov.querySelector("#psCv");let drag=null;
  const ptOf=e=>{const r=cvEl.getBoundingClientRect();return{x:(e.clientX-r.left)*(PS.W/r.width),y:(e.clientY-r.top)*(PS.H/r.height)};};
  cvEl.addEventListener("pointerdown",e=>{if(!PS)return;cvEl.setPointerCapture(e.pointerId);const p=ptOf(e);
    if(PS.mode==="move"){const i=hit(p.x,p.y);if(i>=0){PS.sel=i;buildCtrl();layersBar();const l=PS.layers[i];drag={l,dx:p.x-l.cx,dy:p.y-l.cy};}}
    else if((PS.mode==="brush"||PS.mode==="eraser")){const l=PS.layers[PS.sel];if(!l)return;pushHist(l);const lp=toLayerPt(l,p.x,p.y);drag={l,last:lp};
      paint(l,lp,lp);render();}});
  cvEl.addEventListener("pointermove",e=>{if(!PS||!drag)return;const p=ptOf(e);
    if(PS.mode==="move"){drag.l.cx=p.x-drag.dx;drag.l.cy=p.y-drag.dy;render();}
    else{const lp=toLayerPt(drag.l,p.x,p.y);paint(drag.l,drag.last,lp);drag.last=lp;render();}});
  cvEl.addEventListener("pointerup",()=>{drag=null;});
  cvEl.addEventListener("pointercancel",()=>{drag=null;});
  function paint(l,a,b){const c=layerCanvas(l),x=c.getContext("2d");x.save();x.lineCap="round";x.lineJoin="round";x.lineWidth=PS.brushSize/l.scale;
    x.strokeStyle=PS.brushColor;x.globalCompositeOperation=PS.mode==="eraser"?"destination-out":"source-over";
    x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke();x.restore();}
}
function openStudio(){if(!ov)build();
  const lib=$("psLib");lib.innerHTML="";let n=0;
  for(const id in S.media){const m=S.media[id];if(m.type!=="image")continue;if(n++>=12)break;
    const b=document.createElement("button");b.textContent=m.name.slice(0,14);b.onclick=()=>openWith(m.el,m.name);lib.appendChild(b);}
  if(!n)lib.innerHTML='<span class="muted" style="font-size:12px"></span>';
  ov.classList.add("open");}
const pop=$("morePop");const pb=document.createElement("button");pb.id="btnPhoto";pb.dataset.i="psTitle";pb.textContent=T("psTitle");pop.insertBefore(pb,pop.firstChild);pb.onclick=()=>{pop.classList.remove("open");openStudio();};
const _bt=buildTabs;buildTabs=function(){_bt.apply(this,arguments);
  try{const btns=[...document.querySelectorAll("#tabBody button")].filter(b=>b.textContent===T("templates"));
    btns.forEach(tb=>{if(tb.parentNode.querySelector(".psTab"))return;const b=document.createElement("button");b.className="psTab";b.textContent=T("psTitle");b.onclick=openStudio;tb.parentNode.insertBefore(b,tb.nextSibling);});}catch(e){}};
window.openPhotoStudio=openStudio;
})();

/* ---------- v45: Creator Studio (publish presets, schedule, on-device stats) ---------- */
(function(){
const $=i=>document.getElementById(i);
if(!$("morePop"))return;
const KEY="prism-studio-v1";
const PLAT=[["youtube","YouTube","1920x1080 (16:9)",1920,1080],["tiktok","TikTok","1080x1920 (9:16)",1080,1920],["reels","Reels","1080x1920 (9:16)",1080,1920],["facebook","Facebook","1920x1080 (16:9)",1920,1080],["x","X","1920x1080 (16:9)",1920,1080]];
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const save=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}};
const log=(type,label)=>{const d=load();d.log=d.log||[];d.log.unshift({t:Date.now(),type,label:String(label||"").slice(0,80)});if(d.log.length>200)d.log.length=200;save(d);};
window.__csLog=log;
let ov=null,tab="publish";
function fmtT(ts){try{return new Date(ts).toLocaleString(LANG==="ar"?"ar-EG":"en-GB",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});}catch(e){return new Date(ts).toLocaleString();}}
function card(title,sub){const d=document.createElement("div");d.style.cssText="border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0;text-align:start";
  const h=document.createElement("div");h.style.cssText="font-weight:700;margin-bottom:2px";h.textContent=title;d.appendChild(h);
  if(sub){const s=document.createElement("div");s.className="muted";s.style.fontSize="12px";s.textContent=sub;d.appendChild(s);}return d;}
function build(){ov=document.createElement("div");ov.id="csm";
  ov.innerHTML='<div id="psHead"><button id="csClose" class="danger">✕</button><div id="psBrand"><div class="psName">PRISM</div><div class="psAe">AETHON TECHNOLOGY GROUP</div><div class="psSub" data-i="csTitle">Creator studio</div></div><span style="width:36px"></span></div><div id="csTabs" class="chips" style="justify-content:center;padding:8px 8px 0"></div><div id="csBody" style="flex:1;overflow-y:auto;padding:8px 14px 20px"></div>';
  document.body.appendChild(ov);
  ov.querySelectorAll("[data-i]").forEach(el=>{el.textContent=T(el.dataset.i);});
  $("csClose").onclick=()=>ov.classList.remove("open");}
function tabs(){const t=$("csTabs");t.innerHTML="";[["publish","csPublish"],["schedule","csSchedule"],["stats","csStats"]].forEach(x=>{
  const b=document.createElement("button");b.dataset.i=x[1];b.textContent=T(x[1]);if(tab===x[0])b.classList.add("on");
  b.onclick=()=>{tab=x[0];tabs();body();};t.appendChild(b);});}
function body(){const b=$("csBody");b.innerHTML="";const d=load();
  if(tab==="publish"){
    const note=document.createElement("p");note.className="muted";note.style.fontSize="12px";note.dataset.i="csPubNote";
    note.textContent=T("csPubNote");b.appendChild(note);
    for(const p of PLAT){const c=card(p[1],p[2]);
      const posts=(d.posts||{})[p[0]]||{};
      const row=document.createElement("div");row.className="chips";
      const prep=document.createElement("button");prep.className="accent";prep.dataset.i="csPrepare";prep.textContent=T("csPrepare");
      prep.onclick=()=>{S.W=p[3];S.H=p[4];buildTabs();drawPreview();saveProject();ov.classList.remove("open");$("btnExport").click();log("prepare",p[1]);};
      const exB=document.createElement("button");exB.dataset.i="csExported";exB.textContent=T("csExported");if(posts.exported)exB.classList.add("on");
      exB.onclick=()=>{posts.exported=!posts.exported;exB.classList.toggle("on",posts.exported);d.posts=d.posts||{};d.posts[p[0]]=posts;save(d);if(posts.exported)log("exported",p[1]);};
      const poB=document.createElement("button");poB.dataset.i="csPosted";poB.textContent=T("csPosted");if(posts.posted)poB.classList.add("on");
      poB.onclick=()=>{posts.posted=!posts.posted;poB.classList.toggle("on",posts.posted);d.posts=d.posts||{};d.posts[p[0]]=posts;save(d);if(posts.posted)log("posted",p[1]);};
      row.appendChild(prep);row.appendChild(exB);row.appendChild(poB);c.appendChild(row);b.appendChild(c);}
  }else if(tab==="schedule"){
    const c=card(T("csAddReminder"),"");
    const ti=document.createElement("input");ti.type="text";ti.placeholder=T("csTitlePh");ti.style.cssText="width:100%;margin:4px 0;min-height:38px";
    const pf=document.createElement("select");pf.style.cssText="width:100%;margin:4px 0;min-height:38px";
    PLAT.forEach(p=>{const o=document.createElement("option");o.value=p[0];o.textContent=p[1];pf.appendChild(o);});
    const dt=document.createElement("input");dt.type="datetime-local";dt.style.cssText="width:100%;margin:4px 0;min-height:38px";
    const add=document.createElement("button");add.className="accent";add.style.cssText="width:100%;min-height:42px";add.dataset.i="csAddReminder";add.textContent=T("csAddReminder");
    add.onclick=()=>{if(!dt.value)return;const dd=load();dd.sched=dd.sched||[];
      dd.sched.push({id:Date.now(),title:ti.value||T("csTitlePh"),platform:pf.value,at:new Date(dt.value).getTime(),done:false});save(dd);ti.value="";dt.value="";body();arm();};
    c.appendChild(ti);c.appendChild(pf);c.appendChild(dt);c.appendChild(add);b.appendChild(c);
    const list=(d.sched||[]).slice().sort((a2,b2)=>a2.at-b2.at);
    if(!list.length){const n=document.createElement("p");n.className="muted";n.dataset.i="csNothing";n.textContent=T("csNothing");b.appendChild(n);}
    for(const s of list){const cc=card(s.title,(PLAT.find(p=>p[0]===s.platform)||[0,s.platform])[1]+" · "+fmtT(s.at)+(Date.now()>s.at&&!s.done?" · "+T("csDue"):""));
      if(s.done)cc.style.opacity=".5";
      const row=document.createElement("div");row.className="chips";
      const db=document.createElement("button");db.dataset.i="csPosted";db.textContent=T("csPosted");if(s.done)db.classList.add("on");
      db.onclick=()=>{s.done=!s.done;save(d);body();};
      const del=document.createElement("button");del.className="danger";del.dataset.i="csDelete";del.textContent=T("csDelete");
      del.onclick=()=>{d.sched=d.sched.filter(x=>x.id!==s.id);save(d);body();};
      row.appendChild(db);row.appendChild(del);cc.appendChild(row);b.appendChild(cc);}
  }else{
    const note=document.createElement("p");note.className="muted";note.style.fontSize="12px";note.dataset.i="csLocal";note.textContent=T("csLocal");b.appendChild(note);
    const lg=d.log||[];
    const cnt=t=>lg.filter(x=>x.type===t).length;
    const vids=cnt("video"),ph=cnt("photo"),rc=cnt("rec"),prep=cnt("prepare"),posts=Object.values(d.posts||{}).filter(p=>p.posted).length;
    const grid=document.createElement("div");grid.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0";
    [[vids,T("csExports")],[ph,T("csPhotos")],[rc,T("csRecs")],[posts,T("csPosts")]].forEach(x=>{
      const s=document.createElement("div");s.style.cssText="border:1px solid var(--line);border-radius:12px;padding:14px;text-align:center";
      s.innerHTML='<div style="font-size:26px;font-weight:800">'+x[0]+'</div><div class="muted" style="font-size:12px"></div>';
      s.lastChild.textContent=x[1];grid.appendChild(s);});
    b.appendChild(grid);
    const pc=card(T("csProjects"),String((d.projCount!=null)?d.projCount:Object.keys(S.media).length?1:0));b.appendChild(pc);
    if(lg.length){const h=document.createElement("div");h.className="muted";h.style.cssText="margin:10px 0 4px;font-size:12px";h.dataset.i="csRecent";h.textContent=T("csRecent");b.appendChild(h);
      lg.slice(0,12).forEach(x=>{const r=document.createElement("div");r.style.cssText="display:flex;justify-content:space-between;font-size:13px;padding:5px 2px;border-bottom:1px solid var(--line)";
        const a2=document.createElement("span");a2.textContent=x.label||x.type;const b2=document.createElement("span");b2.className="muted";b2.textContent=fmtT(x.t);
        r.appendChild(a2);r.appendChild(b2);b.appendChild(r);});}
  }
}
let armT=null;
function arm(){clearTimeout(armT);const d=load();const next=(d.sched||[]).filter(s=>!s.done&&s.at>Date.now()).sort((a,b)=>a.at-b.at)[0];
  if(!next)return;armT=setTimeout(()=>{toast("⏰ "+next.title);arm();},Math.min(next.at-Date.now(),2147000000));}
function openStudio(){if(!ov)build();tab="publish";tabs();body();arm();ov.classList.add("open");}
const pop=$("morePop");const cb=document.createElement("button");cb.id="btnCreator";cb.dataset.i="csTitle";cb.textContent=T("csTitle");
pop.insertBefore(cb,$("btnPhoto")?$("btnPhoto").nextSibling:pop.firstChild);
cb.onclick=()=>{pop.classList.remove("open");openStudio();};
arm();
})();

/* ---------- v46: Broadcast (OBS-style scenes, sources, live mix, record-the-mix) ---------- */
(function(){
const $=i=>document.getElementById(i);
if(!$("morePop"))return;
let BC=null,ov=null;
const uid2=()=>Math.random().toString(36).slice(2,9);
const newScene=n=>({id:uid2(),name:n,sources:[]});
function mkSrc(kind,label){return{id:uid2(),kind,label,visible:true,x:.5,y:.5,w:kind==="screen"?.9:kind==="cam"?.28:.5,stream:null,video:null,img:null,text:kind==="text"?"Your text":"",color:"#ffffff",size:64,err:false};}
function curScene(){return BC.scenes[BC.cur];}
function stopSrc(s){if(s.stream){try{s.stream.getTracks().forEach(t=>t.stop());}catch(e){}s.stream=null;s.video=null;}}
async function acquire(s){
  stopSrc(s);s.err=false;
  try{
    if(s.kind==="cam"){s.stream=await PRM.user({video:true});}
    else if(s.kind==="screen"){s.stream=await PRM.display({video:true});s.stream.getVideoTracks()[0].addEventListener("ended",()=>{s.err=true;s.video=null;});}
    if(s.stream){const v=document.createElement("video");v.srcObject=s.stream;v.muted=true;v.playsInline=true;await v.play();s.video=v;}
  }catch(e){s.err=true;}
  return !s.err;
}
function draw(){if(!BC||!BC.live)return;const x=BC.ctx,W=BC.W,H=BC.H;
  x.fillStyle="#000";x.fillRect(0,0,W,H);
  const sc=curScene();
  for(const s of sc.sources){if(!s.visible)continue;
    const w=s.w*W;const cx=s.x*W,cy=s.y*H;
    if(s.kind==="text"){x.save();x.font="700 "+Math.round(s.size*H/720)+"px system-ui,sans-serif";x.textAlign="center";x.textBaseline="middle";
      x.lineWidth=6;x.strokeStyle="rgba(0,0,0,.6)";x.strokeText(s.text,cx,cy);x.fillStyle=s.color;x.fillText(s.text,cx,cy);x.restore();continue;}
    const el=s.kind==="image"?s.img:s.video;
    if(!el)continue;
    const iw=el.videoWidth||el.naturalWidth||16,ih=el.videoHeight||el.naturalHeight||9;
    const h=w*ih/iw;
    x.drawImage(el,cx-w/2,cy-h/2,w,h);
    if(s.err){x.fillStyle="rgba(200,0,0,.5)";x.fillRect(cx-w/2,cy-h/2,w,h);}}
  const sel=sc.sources.find(s2=>s2.id===BC.sel);
  if(sel){const w=sel.w*W;const iw=(sel.kind==="image"?sel.img&&sel.img.naturalWidth:sel.video&&sel.videoWidth)||16,ih=(sel.kind==="image"?sel.img&&sel.img.naturalHeight:sel.video&&sel.videoHeight)||9;
    const h=sel.kind==="text"?sel.size*H/720:w*ih/iw;
    x.save();x.strokeStyle="#6c6cf9";x.lineWidth=2;x.setLineDash([6,4]);x.strokeRect(sel.x*W-w/2,sel.y*H-h/2,w,h);x.restore();}
  requestAnimationFrame(draw);}
function start(){if(BC.live)return;BC.live=true;draw();}
function srcBar(){const bar=$("bcSrcs");bar.innerHTML="";const sc=curScene();
  sc.sources.forEach(s=>{const b=document.createElement("button");b.style.minWidth="56px";
    b.textContent=(s.err?"⚠ ":"")+s.label;if(s.id===BC.sel)b.classList.add("on");if(!s.visible)b.style.opacity=".45";
    b.onclick=()=>{BC.sel=s.id;srcBar();srcCtrl();};bar.appendChild(b);});
  const add=document.createElement("button");add.textContent="＋";add.title=T("bcAddSource");add.setAttribute("aria-label",T("bcAddSource"));
  add.onclick=()=>{BC.addMenu.style.display=BC.addMenu.style.display==="block"?"none":"block";};bar.appendChild(add);}
function sceneBar(){const bar=$("bcScenes");bar.innerHTML="";
  BC.scenes.forEach((s,i)=>{const b=document.createElement("button");b.textContent=s.name;if(i===BC.cur)b.classList.add("on");
    b.onclick=()=>{BC.cur=i;BC.sel=null;sceneBar();srcBar();srcCtrl();};bar.appendChild(b);});
  const add=document.createElement("button");add.textContent="＋";add.title=T("bcAddScene");add.setAttribute("aria-label",T("bcAddScene"));
  add.onclick=()=>{BC.scenes.push(newScene(T("bcScene")+" "+(BC.scenes.length+1)));BC.cur=BC.scenes.length-1;BC.sel=null;sceneBar();srcBar();srcCtrl();};bar.appendChild(add);
  const del=document.createElement("button");del.textContent="🗑";del.title=T("csDelete");del.setAttribute("aria-label",T("csDelete"));
  del.onclick=()=>{if(BC.scenes.length>1){curScene().sources.forEach(stopSrc);BC.scenes.splice(BC.cur,1);BC.cur=0;BC.sel=null;sceneBar();srcBar();srcCtrl();}};bar.appendChild(del);}
function srow(lkey,min,max,val,cb){const r=document.createElement("div");r.className="row";r.innerHTML="<label></label><input type=range style='flex:1'><span class=val></span>";
  const lb=r.querySelector("label");lb.dataset.i=lkey;lb.textContent=T(lkey);const inp=r.querySelector("input");inp.min=min;inp.max=max;inp.value=val;const v=r.querySelector(".val");v.textContent=val;
  inp.oninput=()=>{v.textContent=inp.value;cb(+inp.value);};return r;}
function srcCtrl(){const c=$("bcCtrl");c.innerHTML="";const s=curScene()&&curScene().sources.find(x=>x.id===BC.sel);
  if(!s){const h=document.createElement("div");h.className="muted";h.style.fontSize="12px";h.dataset.i="bcHint";h.textContent=T("bcHint");c.appendChild(h);return;}
  c.appendChild(srow("bcSize",10,100,Math.round(s.w*100),v=>{s.w=v/100;}));
  c.appendChild(srow("bcPosX",0,100,Math.round(s.x*100),v=>{s.x=v/100;}));
  c.appendChild(srow("bcPosY",0,100,Math.round(s.y*100),v=>{s.y=v/100;}));
  if(s.kind==="text"){const tr=document.createElement("div");tr.className="row";tr.innerHTML="<label></label><input type=text style='flex:1'>";
    const lb=tr.querySelector("label");lb.dataset.i="psContent";lb.textContent=T("psContent");const ti=tr.querySelector("input");ti.value=s.text;
    ti.oninput=()=>{s.text=ti.value;};c.appendChild(tr);
    c.appendChild(srow("psSize",16,200,s.size,v=>{s.size=v;}));
    const cr=document.createElement("div");cr.className="row";cr.innerHTML="<label></label><input type=color style='width:60px;height:36px'>";
    const cl=cr.querySelector("label");cl.dataset.i="psColor";cl.textContent=T("psColor");const ci=cr.querySelector("input");ci.value=s.color;
    ci.oninput=()=>{s.color=ci.value;};c.appendChild(cr);}
  const row=document.createElement("div");row.className="chips";
  const vis=document.createElement("button");vis.textContent="👁";vis.title=T("psVis");vis.setAttribute("aria-label",T("psVis"));
  vis.onclick=()=>{s.visible=!s.visible;srcBar();};row.appendChild(vis);
  if(s.kind==="cam"||s.kind==="screen"){const re=document.createElement("button");re.dataset.i="bcReconnect";re.textContent=T("bcReconnect");
    re.onclick=async()=>{await acquire(s);srcBar();};row.appendChild(re);}
  const del=document.createElement("button");del.className="danger";del.dataset.i="csDelete";del.textContent=T("csDelete");
  del.onclick=()=>{stopSrc(s);const sc=curScene();sc.sources=sc.sources.filter(x=>x.id!==s.id);BC.sel=null;srcBar();srcCtrl();};row.appendChild(del);
  c.appendChild(row);}
async function addSource(kind){BC.addMenu.style.display="none";const sc=curScene();
  const labels={cam:T("bcCam"),screen:T("bcScreen"),image:T("bcImage"),text:T("bcText")};
  const s=mkSrc(kind,labels[kind]);sc.sources.push(s);BC.sel=s.id;
  if(kind==="image"){const inp=document.createElement("input");inp.type="file";inp.accept="image/*";
    inp.onchange=()=>{const f=inp.files[0];if(!f){sc.sources=sc.sources.filter(x=>x.id!==s.id);srcBar();srcCtrl();return;}
      const img=new Image();img.onload=()=>{s.img=img;s.label=f.name.slice(0,14);srcBar();srcCtrl();};img.src=URL.createObjectURL(f);};inp.click();srcBar();srcCtrl();return;}
  if(kind==="cam"||kind==="screen"){await acquire(s);}
  srcBar();srcCtrl();}
async function recordMix(){if(BC.rec)return;
  const cs=BC.cv.captureStream(30);let mic=null;
  try{mic=await PRM.user({audio:true},true);}catch(e){}
  const tracks=[...cs.getVideoTracks(),...(mic?mic.getAudioTracks():[])];
  const ms=new MediaStream(tracks);ms._stop=[cs,mic].filter(Boolean);
  const mt=["video/mp4","video/webm;codecs=vp9,opus","video/webm"].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||"";
  const chunks=[];const rec=new MediaRecorder(ms,mt?{mimeType:mt}:undefined);BC.rec=rec;BC.recStream=ms;
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=()=>{const type=rec.mimeType||mt||"video/webm";const f=new File(chunks,"broadcast-"+Date.now()+(type.includes("mp4")?".mp4":".webm"),{type});
    BC.rec=null;(ms._stop||[ms]).forEach(s2=>{try{s2.getTracks().forEach(t=>t.stop());}catch(e){}});BC.recStream=null;
    $("bcRec").textContent=T("bcRec");$("bcRec").classList.remove("danger");
    try{const dt=new DataTransfer();dt.items.add(f);$("fileIn").files=dt.files;$("fileIn").dispatchEvent(new Event("change",{bubbles:true}));
      $("bcSt").textContent=T("bcSaved");try{window.__csLog&&window.__csLog("rec",f.name);}catch(e){}}catch(e2){$("bcSt").textContent="Could not add";}};
  rec.start(1000);$("bcRec").textContent="■ "+T("bcRecStop");$("bcRec").classList.add("danger");$("bcSt").textContent=T("rcRecording");}
function build(){ov=document.createElement("div");ov.id="bcm";
  ov.innerHTML='<div id="psHead"><button id="bcClose" class="danger">✕</button><div id="psBrand"><div class="psName">PRISM</div><div class="psAe">AETHON TECHNOLOGY GROUP</div><div class="psSub" data-i="bcTitle">Broadcast</div></div><button id="bcLive" class="accent" data-i="bcGoLive">Start preview</button><button id="bcRec" data-i="bcRec">Record mix</button></div>'
  +'<div id="psEditor" style="display:flex"><div id="psStage"><canvas id="bcCv"></canvas></div><div id="bcScenes" style="display:flex;gap:6px;overflow-x:auto;padding:6px 8px;border-top:1px solid var(--line)"></div><div id="bcSrcs" style="display:flex;gap:6px;overflow-x:auto;padding:6px 8px;border-top:1px solid var(--line)"></div><div id="bcCtrl"></div><div id="bcSt" role="status" style="font-size:12px;color:var(--dim);padding:0 12px 10px;min-height:16px"></div></div>';
  document.body.appendChild(ov);
  ov.querySelectorAll("[data-i]").forEach(el=>{el.textContent=T(el.dataset.i);});
  const am=document.createElement("div");am.className="chips";am.style.cssText="justify-content:center;margin-top:4px;display:none";
  [["bcCam","cam"],["bcScreen","screen"],["bcImage","image"],["bcText","text"]].forEach(a=>{const b=document.createElement("button");b.dataset.i=a[0];b.textContent=T(a[0]);b.onclick=()=>addSource(a[1]);am.appendChild(b);});
  ov.querySelector("#psEditor").appendChild(am);
  BC={scenes:[newScene(T("bcScene")+" 1")],cur:0,sel:null,live:false,W:1280,H:720,cv:null,ctx:null,rec:null,addMenu:am};
  BC.cv=ov.querySelector("#bcCv");BC.cv.width=1280;BC.cv.height=720;BC.ctx=BC.cv.getContext("2d");
  $("bcClose").onclick=()=>{if(BC.rec)return toast(T("rcStopFirst"));ov.classList.remove("open");};
  $("bcLive").onclick=()=>{if(!BC.live){start();$("bcLive").textContent=T("bcStopPr");}else{BC.live=false;$("bcLive").textContent=T("bcGoLive");}};
  $("bcRec").onclick=()=>{if(BC.rec){if(BC.rec.state!=="inactive")BC.rec.stop();}else{if(!BC.live)start();recordMix();}};
  const cvEl=BC.cv;let drag=null;
  const ptOf=e=>{const r=cvEl.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};};
  cvEl.addEventListener("pointerdown",e=>{if(!BC||!BC.live)return;cvEl.setPointerCapture(e.pointerId);const p=ptOf(e);const sc=curScene();
    for(let i=sc.sources.length-1;i>=0;i--){const s=sc.sources[i];if(!s.visible)continue;
      if(Math.abs(p.x-s.x)*1280<s.w*1280/2+20&&Math.abs(p.y-s.y)<0.15){BC.sel=s.id;drag={s,dx:p.x-s.x,dy:p.y-s.y};srcBar();srcCtrl();return;}}});
  cvEl.addEventListener("pointermove",e=>{if(!drag)return;const p=ptOf(e);drag.s.x=Math.min(1,Math.max(0,p.x-drag.dx));drag.s.y=Math.min(1,Math.max(0,p.y-drag.dy));});
  cvEl.addEventListener("pointerup",()=>{drag=null;if(BC)srcCtrl();});
  cvEl.addEventListener("pointercancel",()=>{drag=null;});
}
function openBC(){if(!ov)build();sceneBar();srcBar();srcCtrl();ov.classList.add("open");
  if(!BC.live){start();}}
const pop=$("morePop");const bb=document.createElement("button");bb.id="btnBc";bb.dataset.i="bcTitle";bb.textContent=T("bcTitle");
pop.insertBefore(bb,$("btnCreator")?$("btnCreator").nextSibling:pop.firstChild);
bb.onclick=()=>{pop.classList.remove("open");openBC();};
window.openBroadcast=openBC;
})();

/* ---------- v47: unified app navigation (one mode bar) ---------- */
(function(){
const $=i=>document.getElementById(i);
if(!$("morePop")||!$("app"))return;
try{I18N.en.navEdit="Edit";I18N.en.navPhoto="Photo";I18N.en.navRec="Record";I18N.en.navBc="Broadcast";I18N.en.navStudio="Studio";
I18N.ar.navEdit="تعديل";I18N.ar.navPhoto="الصور";I18N.ar.navRec="تسجيل";I18N.ar.navBc="البث";I18N.ar.navStudio="الاستوديو";}catch(e){}
const MODES=[["edit","▦\uFE0E","navEdit",null],["photo","◐\uFE0E","navPhoto","btnPhoto"],["record","●\uFE0E","navRec","btnRec"],["broadcast","◉\uFE0E","navBc","btnBc"],["studio","▥\uFE0E","navStudio","btnCreator"]];
const OV={photo:["photom","psClose"],record:["recm","rcClose"],broadcast:["bcm","bcClose"],studio:["csm","csClose"]};
const bar=document.createElement("nav");bar.id="modeBar";bar.setAttribute("aria-label","PRISM modes");
MODES.forEach(m=>{
  const b=document.createElement("button");b.id="mb_"+m[0];b.dataset.mode=m[0];b.type="button";
  b.innerHTML='<span class="mi" aria-hidden="true">'+m[1]+'</span><span class="ml" data-i="'+m[2]+'"></span>';
  b.querySelector(".ml").textContent=T(m[2]);
  b.setAttribute("aria-label",T(m[2]));
  b.onclick=()=>setMode(m[0]);
  bar.appendChild(b);
});
document.body.appendChild(bar);
function closeAll(except){
  for(const k in OV){if(k===except)continue;const el=$(OV[k][0]);
    if(el&&el.classList.contains("open")){
      const c=$(OV[k][1]);if(c)c.click();else el.classList.remove("open");
      if(el.classList.contains("open"))return false;
    }}
  return true;
}
function setMode(m){
  const pop=$("morePop");if(pop)pop.classList.remove("open");
  if(m==="edit"){closeAll(null);sync();return;}
  const cur=$(OV[m][0]);
  if(cur&&cur.classList.contains("open")){sync();return;}
  if(!closeAll(m))return;
  const btn=$(MODES.find(x=>x[0]===m)[3]);
  if(btn)btn.click();
  sync();
}
function sync(){
  let active="edit";
  for(const k in OV){const el=$(OV[k][0]);if(el&&el.classList.contains("open")){active=k;break;}}
  bar.querySelectorAll("button").forEach(b=>{const on=b.dataset.mode===active;b.classList.toggle("on",on);b.setAttribute("aria-current",on?"page":"false");});
}
window.setMode=setMode;
const ids={photom:1,recm:1,bcm:1,csm:1};
new MutationObserver(ms=>{for(const mu of ms){if(mu.target&&ids[mu.target.id]){sync();return;}}})
  .observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"]});
sync();
})();


/* a11y: label sliders/fields from their row label; tap-size floor for small timeline buttons */
(function(){
  function lab(root){
    (root||document).querySelectorAll(".row").forEach(r=>{
      const l=r.querySelector("label");if(!l||!l.textContent.trim())return;
      r.querySelectorAll("input:not([aria-label]),select:not([aria-label]),textarea:not([aria-label])").forEach(i=>i.setAttribute("aria-label",l.textContent.trim()));
    });
    document.querySelectorAll("button:not([aria-label])").forEach(b=>{const t=(b.textContent||"").trim();if(t==="Aa+")b.setAttribute("aria-label","Aa+ text templates");else if(!t&&b.title)b.setAttribute("aria-label",b.title);});
  }
  const tb=document.getElementById("tabBody");
  if(tb)new MutationObserver(()=>lab(tb)).observe(tb,{childList:true,subtree:true});
  lab();
  const st=document.createElement("style");
  st.textContent=".trow button,#tlTracks button,.thead button{min-width:28px;min-height:28px}@media (pointer:coarse){.trow button,#tlTracks button{min-width:32px;min-height:32px}}";
  document.head.appendChild(st);
})();

/* ============ v52: device permissions centre + layout self-check ============ */
(function(){
const $=i=>document.getElementById(i);
const ar=()=>{try{return LANG==="ar";}catch(e){return false;}};
const L=(en,arn)=>ar()?arn:en;
const N=(typeof window.AndroidPerm!=="undefined"&&window.AndroidPerm)?window.AndroidPerm:null;
const isApp=!!N;
const NAMES={cam:["Camera","الكاميرا"],mic:["Microphone","الميكروفون"],scr:["Screen capture","تسجيل الشاشة"],loc:["Location","الموقع"],contacts:["Contacts","جهات الاتصال"],allfiles:["All files access","الوصول لكل الملفات"],overlay:["Display over other apps","العرض فوق التطبيقات"],battery:["Battery (run in background)","البطارية (التشغيل في الخلفية)"],usage:["Usage access","الوصول لبيانات الاستخدام"],notifa:["Notification access","الوصول للإشعارات"],store:["Storage & files","التخزين والملفات"],notif:["Notifications","الإشعارات"]};
const BADGE={granted:["ALLOWED","مسموح","ok"],denied:["BLOCKED","مرفوض","no"],prompt:["ASK","يسأل","ask"],unknown:["CHECK","تحقق",""],unsupported:["N/A","غير متاح",""]};
const nm=k=>(NAMES[k]||NAMES.cam)[ar()?1:0];
const bd=s=>BADGE[s]||BADGE.unknown;
async function getState(k){
  if(N&&N.get){try{const v=String(N.get(k)||"unknown");return BADGE[v]?v:"unknown";}catch(e){}}
  try{
    if(k==="cam"||k==="mic"){
      if(!navigator.permissions||!navigator.permissions.query)return "unknown";
      const p=await navigator.permissions.query({name:k==="cam"?"camera":"microphone"});
      return p.state||"unknown";
    }
    if(k==="notif"){
      if(!("Notification" in window))return "unsupported";
      return Notification.permission==="default"?"prompt":Notification.permission;
    }
    if(k==="store"){
      if(!navigator.storage||!navigator.storage.persisted)return "unsupported";
      return (await navigator.storage.persisted())?"granted":"prompt";
    }
    if(k==="scr")return "prompt";
    if(k==="loc"){if(!navigator.geolocation)return "unsupported";if(navigator.permissions&&navigator.permissions.query){const p=await navigator.permissions.query({name:"geolocation"});return p.state;}return "prompt";}
  }catch(e){}
  return "unknown";
}
async function ask(k){
  if(N&&N.request){try{N.request(k);return "prompt";}catch(e){}}
  try{
    if(k==="cam"){const s=await PRM.user({video:{width:{ideal:1280},height:{ideal:720}}},false);s.getTracks().forEach(t=>t.stop());return "granted";}
    if(k==="mic"){const s=await PRM.user({audio:true},false);s.getTracks().forEach(t=>t.stop());return "granted";}
    if(k==="scr"){const s=await PRM.display({video:true},false);s.getTracks().forEach(t=>t.stop());return "granted";}
    if(k==="store"){const ok=(navigator.storage&&navigator.storage.persist)?await navigator.storage.persist():false;return ok?"granted":"denied";}
    if(k==="loc"){return await new Promise(r=>navigator.geolocation.getCurrentPosition(()=>r("granted"),e=>r(e&&e.code===1?"denied":"prompt"),{timeout:8000}));}
    if(k==="notif"){const p=await Notification.requestPermission();return p==="default"?"prompt":p;}
  }catch(e){return "denied";}
  return "unknown";
}
function openSettings(k){
  if(N&&N.settings){try{N.settings(k);return;}catch(e){}}
  toast(L("Open your browser or device settings, allow it for PRISM, then come back here.","افتح إعدادات المتصفح أو الجهاز، اسمح بالإذن لـ PRISM، وبعدين ارجع هنا."));
}
let ov=null,body=null;
function row(k){
  const r=document.createElement("div");r.className="prow2";r.dataset.k=k;
  const n=document.createElement("div");n.className="pn";n.textContent=nm(k);
  const pv=document.createElement("div");pv.className="pv";
  const b1=document.createElement("button");b1.className="accent";b1.textContent=L("Allow","اسمح");
  const b2=document.createElement("button");b2.textContent=L("Settings","الإعدادات");
  b1.onclick=async()=>{b1.disabled=true;const s=await ask(k);b1.disabled=false;await refresh();toast(nm(k)+": "+bd(s)[ar()?1:0]);};
  b2.onclick=()=>openSettings(k);
  r.appendChild(n);r.appendChild(pv);r.appendChild(b1);r.appendChild(b2);
  return r;
}
function build(){
  ov=document.createElement("div");ov.id="permOv";
  body=document.createElement("div");body.className="pbox";
  const h=document.createElement("h3");h.textContent=L("Permissions","الأذونات");
  const s=document.createElement("div");s.className="psub";
  s.textContent=isApp
    ?L("PRISM asks the system when a feature needs access. Status below is what the device reports right now.","PRISM بيطلبها من النظام لما تحتاجها ميزة. الحالة تحت هي اللي الجهاز بيقولها دلوقتي.")
    :L("PRISM asks when a feature needs access, and your browser remembers your answer.","PRISM بيطلب الإذن وقت الحاجة، والمتصفح بيفتكر إجابتك.");
  const list=document.createElement("div");list.id="permList";
  (isApp?["cam","mic","scr","store","allfiles","notif","notifa","loc","contacts","overlay","battery","usage"]:["cam","mic","scr","store","notif","loc"]).forEach(k=>list.appendChild(row(k)));
  const foot=document.createElement("div");foot.className="pfoot";
  const rf=document.createElement("button");rf.textContent=L("Refresh","تحديث");rf.onclick=()=>refresh();
  const cl=document.createElement("button");cl.className="accent";cl.textContent=L("Done","تم");cl.onclick=()=>ov.classList.remove("open");
  foot.appendChild(rf);foot.appendChild(cl);
  body.appendChild(h);body.appendChild(s);body.appendChild(list);body.appendChild(foot);
  ov.appendChild(body);document.body.appendChild(ov);
  ov.addEventListener("click",e=>{if(e.target===ov)ov.classList.remove("open");});
}
async function refresh(){
  if(!body)return;
  for(const r of body.querySelectorAll(".prow2")){
    const k=r.dataset.k,s=await getState(k),b=bd(s);
    const pv=r.querySelector(".pv");pv.textContent=b[ar()?1:0];pv.className="pv "+b[2];
    const b1=r.querySelector("button.accent");
    b1.textContent=(s==="granted")?L("Test","اختبار"):L("Allow","اسمح");
    r.querySelectorAll("button")[1].textContent=L("Settings","الإعدادات");
  }
}
function open(){if(!ov)build();ov.classList.add("open");refresh();}
window.openPermissions=open;
(function(){
  const pop=$("morePop");if(!pop||$("btnPerms"))return;
  const b=document.createElement("button");b.id="btnPerms";b.textContent=L("Permissions","الأذونات");
  b.onclick=()=>{pop.classList.remove("open");open();};
  pop.insertBefore(b,pop.firstChild);
  if(!$("btnAcct")){const a=document.createElement("button");a.id="btnAcct";a.textContent=L("Account / Sign in","الحساب / تسجيل الدخول");
    a.onclick=()=>{pop.classList.remove("open");try{window.AethonAuth&&window.AethonAuth.open&&window.AethonAuth.open();}catch(e){}};
    pop.insertBefore(a,b.nextSibling);
    try{new MutationObserver(()=>{a.textContent=L("Account / Sign in","الحساب / تسجيل الدخول");}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}catch(e){}}
  try{new MutationObserver(()=>{b.textContent=L("Permissions","الأذونات");}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}catch(e){}
})();
try{if(/Electron/i.test(navigator.userAgent))document.body.classList.add("is-desktop");}catch(e){}
window.prismAudit=function(){
  const vw=innerWidth,vh=innerHeight,iss=[];
  const vis=el=>{const r=el.getBoundingClientRect();if(r.width<3||r.height<3)return false;const cs=getComputedStyle(el);return cs.display!=="none"&&cs.visibility!=="hidden"&&+cs.opacity>0.06;};
  const p=el=>el.tagName.toLowerCase()+(el.id?"#"+el.id:(el.className?"."+String(el.className).split(/\s+/)[0]:""));
  const scY=el=>{const cs=getComputedStyle(el);return (cs.overflowY==="auto"||cs.overflowY==="scroll")&&el.scrollHeight>el.clientHeight+3;};
  const inSc=el=>{let a=el.parentElement;while(a&&a!==document.body){if(scY(a))return a;a=a.parentElement;}return null;};
  const all=document.querySelectorAll("*");
  for(const el of all){
    if(!vis(el))continue;
    if(el.closest(".clip"))continue;
    if(["CANVAS","VIDEO","IMG","SVG"].indexOf(el.tagName)>=0)continue;
    const cs=getComputedStyle(el);
    if((cs.overflowY==="hidden"||cs.overflowY==="clip")&&cs.overflowX!=="auto"&&cs.overflowX!=="scroll"
       &&el.clientHeight>10&&el.scrollHeight>el.clientHeight+3
       &&!(cs.webkitLineClamp&&cs.webkitLineClamp!=="none"))
      iss.push({k:"clip",el:p(el),need:el.scrollHeight,have:el.clientHeight});
  }
  for(const el of all){
    if(!vis(el)||!scY(el))continue;
    const b=el.scrollTop;el.scrollTop=el.scrollHeight;const max=el.scrollHeight-el.clientHeight,got=el.scrollTop;el.scrollTop=b;
    if(got<max-2)iss.push({k:"scroll-stuck",el:p(el),max:max,got:got});
  }
  for(const el of document.querySelectorAll("button,input,select,textarea,[role=button]")){
    if(!vis(el)||el.disabled)continue;
    const r=el.getBoundingClientRect();
    if(r.top<-1||r.bottom>vh+1||r.left<-1||r.right>vw+1){
      let hs=false,a=el.parentElement;
      while(a&&a!==document.body){const c2=getComputedStyle(a);if((c2.overflowX==="auto"||c2.overflowX==="scroll")&&a.scrollWidth>a.clientWidth+3){hs=true;break;}a=a.parentElement;}
      if(!inSc(el)&&!hs)iss.push({k:"offscreen",el:p(el),r:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]});
    }
  }
  const app=$("app"),st=$("stage"),pn=$("panel");
  if(app&&app.scrollWidth>app.clientWidth+2)iss.push({k:"h-overflow",el:"#app",sw:app.scrollWidth,cw:app.clientWidth});
  if(st&&pn&&vis(st)&&vis(pn)&&pn.getBoundingClientRect().height>=st.getBoundingClientRect().height)
    iss.push({k:"panel>=preview",panel:Math.round(pn.getBoundingClientRect().height),stage:Math.round(st.getBoundingClientRect().height)});
  const res={vw:vw,vh:vh,issues:iss,ok:iss.length===0};
  window.__AUDIT=res;
  try{console.log("PRISM audit",res.ok?"PASS":("FAIL "+iss.length),iss);}catch(e){}
  if(/[?&]audit=1/.test(location.search)){
    let b=$("auditBadge");
    if(!b){b=document.createElement("div");b.id="auditBadge";b.style.cssText="position:fixed;z-index:200;inset-inline-end:6px;bottom:6px;font:700 10px/1 monospace;padding:5px 7px;background:#000;border:1px solid #444;pointer-events:none";document.body.appendChild(b);}
    b.textContent="AUDIT "+(res.ok?"PASS":iss.length+" ISSUES");
    b.style.color=res.ok?"#2ee6a8":"#ff5c78";
  }
  return res;
};
if(/[?&]audit=1/.test(location.search))addEventListener("load",function(){setTimeout(function(){window.prismAudit();},1500);});
})();

/* ---------- v54: a11y ported from user v47: field labels + keyboard access to clips ---------- */

(function(){let q=false;const lab=()=>{q=false;document.querySelectorAll("input,select,textarea").forEach(el=>{
 if(el.getAttribute("aria-label")||el.getAttribute("aria-labelledby")||(el.labels&&el.labels.length))return;
 const row=el.closest(".row");let t="";
 if(row){const c=[...row.children].find(x=>x!==el&&!/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(x.tagName)&&!x.classList.contains("val")&&x.textContent.trim());
  t=c?c.textContent.replace(/[◆◇]/g,"").trim():"";const sib=[...row.querySelectorAll("input,select,textarea")];if(sib.length>1)t+=" "+(el.type||"")+" "+(sib.indexOf(el)+1);}
 if(!t)t=el.placeholder||el.title||el.name||el.type||"Field";el.setAttribute("aria-label",t.trim());});};
 const sch=()=>{if(!q){q=true;requestAnimationFrame(lab);}};lab();new MutationObserver(sch).observe(document.body,{childList:true,subtree:true});})();


/* ---------- v47: keyboard access to timeline clips ---------- */
(function(){
const live=document.createElement("div");live.id="srLive";live.setAttribute("aria-live","polite");live.setAttribute("role","status");live.style.cssText="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";document.body.appendChild(live);
const say=t=>{live.textContent="";setTimeout(()=>{live.textContent=t;},30);};
const find=id=>{for(const tr of S.tracks)for(const c of tr.clips)if(c.id===id)return[c,tr];return[null,null];};
const nm=c=>(c.name||(c.text&&c.text.str)||c.kind||"clip").toString().slice(0,40);
const f1=n=>(Math.round(n*10)/10);
const desc=(c,tr,el)=>{const v=el?(el.textContent||"").replace(/\s+/g," ").trim().slice(0,60):"";return (v||nm(c))+", "+c.kind+", "+f1(c.start)+" to "+f1(c.start+c.dur)+" seconds"+(tr&&tr.locked?", locked":"");};
const decorate=()=>{document.querySelectorAll(".clip[data-cid]").forEach(el=>{const[c,tr]=find(el.dataset.cid);if(!c)return;
  el.tabIndex=0;el.setAttribute("role","button");el.setAttribute("aria-pressed",el.classList.contains("sel")?"true":"false");el.setAttribute("aria-label",desc(c,tr,el));});};
const _rt=window.renderTimeline;window.renderTimeline=function(){const r=_rt.apply(this,arguments);try{decorate();}catch(e){}return r;};
decorate();
const refocus=id=>{const el=document.querySelector('.clip[data-cid="'+id+'"]');if(el)el.focus();};
const commit=()=>{try{histPush(snapshot());}catch(e){}try{saveProject(true);}catch(e){}};
document.addEventListener("keydown",e=>{const el=e.target;if(!el||!el.matches||!el.matches(".clip[data-cid]"))return;
  const id=el.dataset.cid,[c,tr]=find(id);if(!c)return;
  if(e.key==="Enter"||e.code==="Space"){e.preventDefault();e.stopPropagation();S.msel=[id];S.sel={clipId:id};renderTimeline();buildTabs();drawPreview();refocus(id);say("Selected "+desc(c,tr,el));return;}
  if(!e.altKey)return;
  const isH=e.key==="ArrowLeft"||e.key==="ArrowRight",isV=e.key==="ArrowUp"||e.key==="ArrowDown",br=e.code==="BracketLeft"||e.code==="BracketRight";
  if(!(isH||isV||br))return;
  e.preventDefault();e.stopPropagation();
  if(tr&&tr.locked){say("Track is locked");return;}
  const lab=t=>desc(c,t,document.querySelector('.clip[data-cid="'+id+'"]')),r3=n=>Math.round(n*1000)/1000;
  const step=e.shiftKey?1:0.1,m=S.media[c.mediaId],isM=(c.kind==="video"||c.kind==="audio")&&m;
  if(isV){const same=S.tracks.filter(t=>t.kind===tr.kind),to=same[same.indexOf(tr)+(e.key==="ArrowDown"?1:-1)];
    if(!to){say("No other "+tr.kind+" track in that direction");return;}
    if(to.locked){say("Target track is locked");return;}
    if(!trackRoom(to,c.start,c.dur)){say("No room on track "+to.label);return;}
    tr.clips.splice(tr.clips.indexOf(c),1);to.clips.push(c);sortTrack(to);
    S.sel={clipId:id};renderTimeline();drawPreview();refocus(id);commit();say("Moved to track "+to.label+". "+lab(to));return;}
  if(br){let d=(e.code==="BracketLeft"?-1:1)*step;d=isM?Math.max(-c.in,Math.min(d,c.dur-0.3)):Math.max(-c.start,Math.min(d,c.dur-0.3));
    c.start=r3(c.start+d);c.dur=r3(c.dur-d);if(isM)c.in=r3(c.in+d);}
  else{const d=step*(e.key==="ArrowLeft"?-1:1);
    if(e.ctrlKey||e.metaKey){let nd=Math.max(0.3,c.dur+d);if(isM)nd=Math.min(nd,(m.dur-c.in)/(c.speed||1));c.dur=r3(nd);}else{c.start=r3(Math.max(0,c.start+d));}}
  S.sel={clipId:id};renderTimeline();drawPreview();refocus(id);commit();say(lab(tr));
},true);
})();

/* v55: tap targets + toast never blocks taps */
(function(){const s=document.createElement("style");s.textContent="#toast{pointer-events:none}input[type=checkbox],input[type=radio]{min-width:24px;min-height:24px;width:24px;height:24px}@media (pointer:coarse){input[type=checkbox],input[type=radio]{min-width:28px;min-height:28px;width:28px;height:28px}}";document.head.appendChild(s);})();


/* ---------- v51: save and share files inside the store apps (Capacitor); does nothing in a normal browser ---------- */
(function(){
const C=window.Capacitor;if(!C||!(C.isNativePlatform&&C.isNativePlatform()))return;
const P=C.Plugins||{},FS=P.Filesystem,SH=P.Share;if(!FS||!SH)return;
window.__nativeSave=async(blob,name)=>{
  try{
    const b64=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result).split(",")[1]);fr.onerror=rej;fr.readAsDataURL(blob);});
    const safe=(name||"prism").replace(/[^\w.\- ]+/g,"_");
    const w=await FS.writeFile({path:safe,data:b64,directory:"CACHE"});
    await SH.share({title:"PRISM",url:w.uri,dialogTitle:"Save or share"});
  }catch(err){if(!(err&&/cancel/i.test(String(err.message||err))))try{toast("Could not save the file");}catch(_){}}
};
document.addEventListener("click",async e=>{
  const a=e.target.closest&&e.target.closest("a[download]");if(!a||!a.href||a.href.indexOf("blob:")!==0)return;
  e.preventDefault();e.stopPropagation();
  window.__nativeSave(await (await fetch(a.href)).blob(),a.download);
},true);
})();
</script>
</body>
</html>
