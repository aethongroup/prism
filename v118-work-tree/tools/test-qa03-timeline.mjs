import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url).pathname;
const html=fs.readFileSync(root+'index.html','utf8');
const pub=fs.readFileSync(root+'public/index.html','utf8');
const sw=fs.readFileSync(root+'public/sw.js','utf8');
assert.equal(html,pub,'source and deployed HTML must match');
assert.match(sw,/prism-static-v118/,'QA-03 cache namespace must be fresh');
const names=['ensureClipKeyframes','splitSelected','splitAllAtPlayhead'];
const blocks=names.map(name=>{
 const re=new RegExp(`function ${name}\\([\\s\\S]*?\\n\\}`);
 const m=html.match(re);assert.ok(m,`${name} exists`);return m[0];
});
let next=0;const calls=[];
const clip={id:'a',kind:'video',start:0,dur:10,in:2,speed:2,kf:{x:[{t:1,v:10},{t:7,v:70}],volume:[{t:2,v:.5}],opacity:'broken'}};
const track={id:'t',kind:'video',locked:false,clips:[clip]};
const S={t:4,tracks:[track],sel:{clipId:'a'},msel:[],pps:50};
const ctx={S,uid:()=>`id${++next}`,selClip:()=>({tr:track,c:clip}),sortTrack:tr=>tr.clips.sort((a,b)=>a.start-b.start),
 T:x=>x,toast:x=>calls.push(x),renderTimeline:()=>{},buildTabs:()=>{},drawPreview:()=>{},saveProject:()=>{},
 JSON,Array,Number,Math,console};
vm.createContext(ctx);vm.runInContext(blocks.join('\n')+';globalThis.ensureClipKeyframes=ensureClipKeyframes;globalThis.splitSelected=splitSelected;globalThis.splitAllAtPlayhead=splitAllAtPlayhead;',ctx);
// Legacy/malformed keyframe lanes normalize without throwing.
ctx.ensureClipKeyframes(clip);
assert.deepEqual(JSON.parse(JSON.stringify(clip.kf.opacity)),[],'malformed lane becomes empty');
assert.deepEqual(JSON.parse(JSON.stringify(clip.kf.x)),[{t:1,v:10},{t:7,v:70}],'valid keyframes remain sorted');
// Split at t=4: left/right durations and source in-point remain continuous.
ctx.S.t=4;ctx.splitSelected();
assert.equal(track.clips.length,2,'split creates right-hand clip');
const left=track.clips.find(c=>c.start===0),right=track.clips.find(c=>c.start===4);
assert.equal(left.dur,4,'left duration ends at playhead');
assert.equal(right.dur,6,'right duration is remaining duration');
assert.equal(right.in,10,'video source in-point advances by split offset times speed');
assert.deepEqual(JSON.parse(JSON.stringify(left.kf.x)),[{t:1,v:10}],'left retains earlier keyframes');
assert.deepEqual(JSON.parse(JSON.stringify(right.kf.x)),[{t:3,v:70}],'right keyframes shift to local clip time');
// Split-all skips locked tracks and clips outside the playhead.
const locked={id:'locked',locked:true,clips:[{id:'l',start:0,dur:8,kf:{}}]};
const untouched={id:'u',locked:false,clips:[{id:'u1',start:8,dur:2,kf:{}}]};
ctx.S.tracks=[locked,untouched];ctx.S.t=4;ctx.splitAllAtPlayhead();
assert.equal(locked.clips.length,1,'locked track remains unchanged');
assert.equal(untouched.clips.length,1,'clip outside playhead remains unchanged');
// A split-all operation normalizes malformed keyframe containers before evaluating lanes.
const legacy={id:'legacy',kind:'image',start:0,dur:8,kf:null};
const tr={id:'open',locked:false,clips:[legacy]};ctx.S.tracks=[tr];ctx.S.t=3;ctx.splitAllAtPlayhead();
assert.equal(tr.clips.length,2,'split-all splits eligible clip');
assert.ok(tr.clips.every(c=>c.kf&&Array.isArray(c.kf.x)),'both split halves have normalized keyframe lanes');
console.log('PRISM QA-03 timeline tests passed: 10 assertions');
