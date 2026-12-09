from pathlib import Path
root=Path('/mnt/data/prism_v73_work')
old='''async function waveFor(m){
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
'''
new='''/* v73: bounded, multi-channel waveform generation */
const waveJobs=new Map();
const waveQueue=[];
let waveActive=0;
const WAVE_CONCURRENCY=2;
function runWaveQueue(){
  while(waveActive<WAVE_CONCURRENCY&&waveQueue.length){
    const job=waveQueue.shift();waveActive++;
    Promise.resolve().then(job.run).catch(()=>{}).finally(()=>{
      waveActive=Math.max(0,waveActive-1);
      if(waveJobs.get(job.id)===job.promise)waveJobs.delete(job.id);
      runWaveQueue();
    });
  }
}
function waveFor(m){
  if(!m||(m.type!=="video"&&m.type!=="audio")||!fileBytes[m.id]||m.waveURL)return Promise.resolve(false);
  const existing=waveJobs.get(m.id);if(existing)return existing;
  let resolveJob;
  const promise=new Promise(resolve=>{resolveJob=resolve;});
  const job={id:m.id,promise,run:async()=>{
    let ac=null;
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return resolveJob(false);
      ac=new AC();
      const source=fileBytes[m.id];
      const bytes=source instanceof ArrayBuffer?source.slice(0):source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength);
      const buf=await ac.decodeAudioData(bytes);
      const N=240,H=46,channels=[];
      for(let c=0;c<buf.numberOfChannels;c++)channels.push(buf.getChannelData(c));
      if(!channels.length)return resolveJob(false);
      const length=Math.max(...channels.map(ch=>ch.length));
      const step=Math.max(1,Math.ceil(length/N));
      const cv=document.createElement("canvas");cv.width=N*2;cv.height=H*2;
      const x=cv.getContext("2d");if(!x)return resolveJob(false);
      x.scale(2,2);x.strokeStyle="rgba(255,255,255,.88)";x.lineWidth=1;
      for(let i=0;i<N;i++){
        let mn=1,mx=-1;const from=i*step,to=Math.min(length,from+step);
        const stride=Math.max(1,Math.floor((to-from)/80));
        for(const ch of channels){
          for(let j=from;j<to;j+=stride){const v=ch[j]||0;if(v<mn)mn=v;if(v>mx)mx=v;}
        }
        const y1=(1-(mx+1)/2)*H,y2=(1-(mn+1)/2)*H;
        x.beginPath();x.moveTo(i+.5,y1);x.lineTo(i+.5,Math.max(y2,y1+1));x.stroke();
      }
      if(S.media[m.id]===m){m.waveURL=cv.toDataURL("image/png");renderTimeline();resolveJob(true);}
      else resolveJob(false);
    }catch(e){resolveJob(false);}
    finally{if(ac&&typeof ac.close==="function"){try{await ac.close();}catch(e){}}}
  }};
  waveJobs.set(m.id,promise);waveQueue.push(job);runWaveQueue();return promise;
}
'''
if old not in (root/'index.html').read_text():
    raise SystemExit('Original waveform function not found')
for rel in ['index.html','public/index.html']:
    p=root/rel;s=p.read_text();
    if old not in s: raise SystemExit(f'Original function not found in {rel}')
    s=s.replace(old,new)
    p.write_text(s)
# bump service worker cache namespace
p=root/'public/sw.js';s=p.read_text();
s2=s.replace('prism-static-v84','prism-static-v85')
if s2==s: raise SystemExit('Expected v84 cache namespace not found')
p.write_text(s2)
(root/'CHANGELOG-V73.md').write_text('''# PRISM V73 — Waveform Performance & Audio Resource Management\n\n## Implemented\n- Added a bounded waveform job queue (maximum two simultaneous audio decodes) to avoid decoding many imported media files at once.\n- Deduplicated concurrent waveform requests per media item.\n- Built waveform peaks from every decoded audio channel, not only channel zero.\n- Increased the internal waveform canvas resolution for sharper display on high-density screens while keeping the timeline layout unchanged.\n- Closed each temporary AudioContext in a `finally` path, including decode and canvas failures.\n- Prevented stale waveform jobs from updating the timeline after their media item is no longer present.\n- Synchronized root and deployed HTML and bumped the service-worker cache namespace to `prism-static-v85`.\n\n## Validation\n- Root/deployed HTML parity.\n- Inline JavaScript syntax checks.\n- Service-worker syntax check.\n- Release asset validation and ZIP integrity.\n\n## Scope note\nThis release improves waveform generation and resource handling. It does not claim a new native audio engine, real-time device benchmark, or Android runtime validation.\n''')
