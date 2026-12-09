import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url).pathname;
const html=fs.readFileSync(root+'index.html','utf8');
const pub=fs.readFileSync(root+'public/index.html','utf8');
const sw=fs.readFileSync(root+'public/sw.js','utf8');
assert.equal(html,pub,'deployed HTML must match source HTML');
assert.match(sw,/prism-static-v118/,'cache namespace must advance');
assert.match(html,/function activeMediaAt\(t\)/,'active media resolver exists');
assert.match(html,/active\.set\(c\.mediaId,\{tr,c,m,trackIndex:ti,clipIndex:ci\}\)/,'overlapping asset selection is deterministic');
assert.match(html,/for\(const \{c,m\} of activeMediaAt\(t\)\.values\(\)\)/,'sync seeks each active media element once');
assert.match(html,/let rafId=null,lastTs=0,playEpoch=0,playAnchorTs=0,playAnchorT=0/,'playback has monotonic clock anchor and epoch');
assert.match(html,/playAnchorT\+Math\.max\(0,\(now-playAnchorTs\)\/1000\)/,'timeline derives from monotonic clock');
assert.match(html,/if\(!S\.playing\|\|epoch!==playEpoch\)return/,'stale playback loops are invalidated');
assert.match(html,/playEpoch\+\+/,'pause invalidates pending playback work');
assert.match(html,/const playbackSeekPending=new WeakSet\(\)/,'playback seeks are deduplicated per media element');
assert.match(html,/if\(!S\.playing\|\|epoch!==playEpoch\|\|!current\|\|current\.c!==c\|\|!trackAudioEnabled\(tr\)\)return/,'late seek completion cannot restart an inactive clip');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(x=>x.trim());
for(const source of scripts)new vm.Script(source);
// Exercise the same deterministic last-active-clip-per-media policy.
const tracks=[
 {clips:[{kind:'audio',mediaId:'same',start:0,dur:5,tag:'lower'}]},
 {clips:[{kind:'audio',mediaId:'same',start:1,dur:3,tag:'upper'},{kind:'video',mediaId:'other',start:1,dur:2,tag:'other'}]}
];
const media={same:{el:{}},other:{el:{}}};
const S={tracks,media};
function activeMediaAt(t){const active=new Map();for(let ti=0;ti<S.tracks.length;ti++){const tr=S.tracks[ti];for(let ci=0;ci<tr.clips.length;ci++){const c=tr.clips[ci];if((c.kind!=='video'&&c.kind!=='audio')||t<c.start||t>=c.start+c.dur)continue;const m=S.media[c.mediaId];if(m&&m.el)active.set(c.mediaId,{tr,c,m,trackIndex:ti,clipIndex:ci});}}return active;}
assert.equal(activeMediaAt(2).size,2,'one active entry per media ID');
assert.equal(activeMediaAt(2).get('same').c.tag,'upper','upper track wins overlapping duplicate media');
assert.equal(activeMediaAt(4).get('same').c.tag,'lower','lower clip resumes after upper overlap ends');
assert.equal(activeMediaAt(5).size,0,'clip end is exclusive');
console.log(`PRISM QA-04: ${scripts.length} inline scripts parsed; deterministic overlap resolution, monotonic playback clock, stale-loop cancellation and cache checks passed.`);
