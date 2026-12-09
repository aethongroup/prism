import fs from 'node:fs';
const root=new URL('../',import.meta.url).pathname;
const p=root+'index.html'; let s=fs.readFileSync(p,'utf8');
if(!s.includes('id="audioMeter"')){
 s=s.replace('<button id="btnScopes" title="Color scopes" aria-expanded="false">Scopes</button>', '<button id="btnScopes" title="Color scopes" aria-expanded="false">Scopes</button><div id="audioMeter" class="audioMeter" title="Master output level"><span class="meterName">AUDIO</span><canvas id="audioMeterCanvas" width="160" height="18"></canvas><span id="audioMeterReadout">-∞ dB</span><span id="audioClip" class="clipLamp">CLIP</span></div>');
}
if(!s.includes('.audioMeter{')){
 s=s.replace('#scopeDock{', '.audioMeter{display:inline-flex;align-items:center;gap:5px;padding:3px 6px;border:1px solid var(--line);border-radius:6px;background:#090d14;color:#b9c6d8;font:10px ui-monospace,monospace}.audioMeter canvas{width:110px;height:14px;background:#05070b;border-radius:2px}.meterName{font-weight:800;letter-spacing:.08em}.clipLamp{padding:2px 4px;border-radius:3px;color:#667080;background:#202633;font-weight:800}.clipLamp.hot{background:#d7193f;color:white}@media(max-width:650px){.audioMeter canvas{width:68px}.meterName{display:none}}\n#scopeDock{');
}
// Replace audio graph with analyser tap feeding playback and capture destinations.
const old=`function ensureAudioGraph(){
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
}`;
const neu=`function ensureAudioGraph(){
  if(!S._actx){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    S._actx=new AC();S._dest=S._actx.createMediaStreamDestination();S._srcs={};
    S._meterAnalyser=S._actx.createAnalyser();S._meterAnalyser.fftSize=2048;S._meterAnalyser.smoothingTimeConstant=0.72;
    S._meterData=new Float32Array(S._meterAnalyser.fftSize);
    S._meterAnalyser.connect(S._actx.destination);S._meterAnalyser.connect(S._dest);
  }
  S._actx.resume&&S._actx.resume();
  for(const id in S.media){const m=S.media[id];
    if((m.type==="video"||m.type==="audio")&&!S._srcs[id]){
      try{const src=S._actx.createMediaElementSource(m.el);src.connect(S._meterAnalyser);S._srcs[id]=src;}catch(e){}
    }}
  return true;
}
function updateAudioMeter(){
  const cv=$("audioMeterCanvas"),read=$("audioMeterReadout"),lamp=$("audioClip");if(!cv||!read||!lamp)return;
  const ctx=cv.getContext("2d"),w=cv.width,h=cv.height;ctx.clearRect(0,0,w,h);ctx.fillStyle="#080c12";ctx.fillRect(0,0,w,h);
  let peak=0,sum=0,n=0;
  if(S._meterAnalyser&&S._meterData){S._meterAnalyser.getFloatTimeDomainData(S._meterData);for(let i=0;i<S._meterData.length;i++){const v=Math.abs(S._meterData[i]);if(v>peak)peak=v;sum+=S._meterData[i]*S._meterData[i];n++;}}
  const rms=n?Math.sqrt(sum/n):0,db=peak>0?20*Math.log10(peak):-Infinity;
  const level=Math.min(1,peak);ctx.fillStyle="#25c58a";ctx.fillRect(0,0,w* Math.min(level,0.72),h);if(level>0.72){ctx.fillStyle="#e8b544";ctx.fillRect(w*.72,0,w*Math.min(level-.72,.2),h);}if(level>.92){ctx.fillStyle="#ed465d";ctx.fillRect(w*.92,0,w*Math.min(level-.92,.08),h);}
  ctx.fillStyle="rgba(255,255,255,.16)";for(let x= w*.25;x<w;x+=w*.25)ctx.fillRect(x,0,1,h);
  read.textContent=Number.isFinite(db)?db.toFixed(1)+" dBFS":"−∞ dBFS";lamp.classList.toggle("hot",peak>=.999);
}`;
if(!s.includes('function updateAudioMeter()')) s=s.replace(old,neu);
// Meter refresh in playback loop and initialize graph only from user gesture.
s=s.replace('async function play(){\n  if(S.playing)return;', 'async function play(){\n  if(S.playing)return;\n  try{ensureAudioGraph();}catch(e){}');
s=s.replace('    drawPreview();\n    rafId=requestAnimationFrame(loop);', '    drawPreview();\n    updateAudioMeter();\n    rafId=requestAnimationFrame(loop);');
s=s.replace('function pause(){\n  S.playing=false;', 'function pause(){\n  updateAudioMeter();\n  S.playing=false;');
// Cache bump.
fs.writeFileSync(p,s);
const pub=root+'public/index.html';fs.writeFileSync(pub,s);
const sw=root+'public/sw.js';let sws=fs.readFileSync(sw,'utf8').replace('prism-static-v97','prism-static-v98');fs.writeFileSync(sw,sws);
fs.writeFileSync(root+'CHANGELOG-V86.md',`# PRISM V86 — Audio Metering & Monitoring\n\n- Added a live master-output peak meter with dBFS readout and clipping indicator.\n- Routed live media-element audio through a shared AnalyserNode before playback and WebM capture outputs.\n- Meter samples the master signal during playback and refreshes with the playback animation frame.\n- Audio graph remains lazily initialized from the user's Play gesture; browsers without Web Audio retain native playback fallback.\n- Bumped service-worker cache namespace to prism-static-v98.\n\n## Scope note\n- The meter is a master-bus peak/RMS measurement, not separate per-track metering.\n- Runtime audio routing and capture still require browser/device testing.\n`);
