import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html=fs.readFileSync(new URL('../index.html', import.meta.url),'utf8');
const start=html.indexOf('/* v73: bounded, multi-channel waveform generation */');
const end=html.indexOf('async function loadState()',start);
assert(start>=0&&end>start,'V73 waveform implementation must exist');
const source=html.slice(start,end);
let active=0,maxActive=0,closed=0,renders=0,strokes=0;
class FakeAudioContext {
  async decodeAudioData(){
    active++;maxActive=Math.max(maxActive,active);
    await new Promise(r=>setTimeout(r,8));
    active--;
    return {numberOfChannels:2,getChannelData(c){return new Float32Array(4800).fill(c===0?.25:-.4);}};
  }
  async close(){closed++;}
}
const context={
  window:{AudioContext:FakeAudioContext},
  S:{media:{}},
  fileBytes:{},
  renderTimeline(){renders++;},
  document:{createElement(){return {width:0,height:0,toDataURL(){return 'data:image/png;base64,test';},getContext(){return {scale(){},beginPath(){},moveTo(){},lineTo(){},stroke(){strokes++;}};}};}},
  Promise,Map,Math,Array,Float32Array,ArrayBuffer
};
vm.createContext(context);
vm.runInContext(source,context);
const media=[1,2,3].map(id=>({id,type:'audio'}));
for(const m of media){context.S.media[m.id]=m;context.fileBytes[m.id]=new ArrayBuffer(32);}
const first=context.waveFor(media[0]);
assert.equal(context.waveFor(media[0]),first,'same media request should be deduplicated');
await Promise.all(media.map(m=>context.waveFor(m)));
assert.equal(maxActive,2,'no more than two decodes should run concurrently');
assert.equal(closed,3,'every temporary AudioContext should close');
assert.equal(renders,3,'each current media waveform should refresh the timeline');
assert.equal(media.every(m=>m.waveURL==='data:image/png;base64,test'),true,'all waveforms should be stored');
assert(strokes>=720,'both channels should contribute to waveform drawing');
console.log('PRISM V73 waveform tests passed: bounded concurrency, deduplication, stereo sampling, context cleanup, and timeline refresh.');
