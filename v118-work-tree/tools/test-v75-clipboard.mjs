import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const deployed=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
assert.equal(html,deployed,'root and deployed HTML must match');
const start=html.indexOf('let timelineClipboard=null;');
const end=html.indexOf('function delSelected(){',start);
assert(start>=0&&end>start,'clipboard implementation must exist');
const block=html.slice(start,end);
const S={pid:'p1',t:10,media:{m1:{id:'m1'}},tracks:[
  {id:'t1',kind:'media',locked:false,clips:[
    {id:'a',kind:'video',mediaId:'m1',start:2,dur:3,name:'A',props:{x:1}},
    {id:'b',kind:'audio',mediaId:'m1',start:6,dur:2,name:'B',props:{x:2}}
  ]},
  {id:'t2',kind:'text',locked:false,clips:[{id:'c',kind:'text',mediaId:null,start:4,dur:1,name:'C'}]}
],sel:{clipId:'a'},msel:['a','c']};
let next=0;const calls=[];
const uid=()=>`new${++next}`;
const toast=x=>calls.push(['toast',x]);
const findClip=ref=>{for(const tr of S.tracks)for(const c of tr.clips)if(c.id===ref.clipId)return{tr,c};return null;};
const newTrack=kind=>{const tr={id:'track'+(S.tracks.length+1),kind,label:kind,locked:false,clips:[]};S.tracks.push(tr);return tr;};
const sortTrack=tr=>tr.clips.sort((a,b)=>a.start-b.start);
const noop=()=>{};const T=k=>k;
const api=new Function('S','uid','toast','findClip','newTrack','sortTrack','renderTimeline','buildTabs','drawPreview','saveProject','T',`${block}; return {copySelectedClips,pasteTimelineClips,duplicateSelectedClips,selectedTimelineIds};`)(S,uid,toast,findClip,newTrack,sortTrack,noop,noop,noop,noop,T);
assert.deepEqual(api.selectedTimelineIds(),['a','c']);
assert.equal(api.copySelectedClips(false),true);
assert.equal(api.pasteTimelineClips(10),true);
const pasted=S.tracks.flatMap(t=>t.clips).filter(c=>c.id.startsWith('new'));
assert.equal(pasted.length,2,'two selected clips should paste');
assert.equal(pasted[0].start,10,'earliest copied clip aligns to paste point');
assert.equal(pasted[1].start,12,'relative timing is preserved across tracks');
assert.notEqual(pasted[0].id,'a','pasted clips receive new IDs');
assert.notEqual(pasted[1].id,'c','pasted clips receive new IDs');
assert.equal(pasted[0].mediaId,'m1','media reference is preserved');
// Missing-media entries are skipped without breaking valid text clips.
S.msel=['a'];S.sel={clipId:'a'};assert.equal(api.copySelectedClips(false),true);
S.media.m1=null;
assert.equal(api.pasteTimelineClips(20),false,'missing media should not create a broken clip');
// Locked track fallback creates a valid unlocked matching track.
S.media.m1={id:'m1'};S.tracks[0].locked=true;
assert.equal(api.pasteTimelineClips(30),true);
assert(S.tracks.some(t=>!t.locked&&t.kind==='media'&&t.clips.some(c=>c.start===30)),'paste should fall back to a new unlocked matching track');
assert(html.includes('e.key.toLowerCase()==="c"'),'copy shortcut is wired');
assert(html.includes('e.key.toLowerCase()==="x"'),'cut shortcut is wired');
assert(html.includes('e.key.toLowerCase()==="v"'),'paste shortcut is wired');
assert(html.includes('e.key.toLowerCase()==="d"'),'duplicate shortcut is wired');
const sw=fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
assert(Number(sw.match(/prism-static-v(\d+)/)?.[1])>=89,'service worker cache namespace must be current for V77');
console.log('PRISM V75 clipboard tests passed: multi-copy, relative timing, fresh IDs, media validation, track fallback and shortcuts.');
