import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url).pathname;
const html=fs.readFileSync(root+'index.html','utf8');
const pub=fs.readFileSync(root+'public/index.html','utf8');
const sw=fs.readFileSync(root+'public/sw.js','utf8');
assert.equal(html,pub,'source and deployed HTML must match');
assert.match(sw,/prism-static-v118/,'media-import hardening uses a fresh cache namespace');
const match=html.match(/async function importFiles\(list\)\{[\s\S]*?\n\}(?=\s*function makeThumb)/);
assert.ok(match,'media import function exists');
const source=match[0];
let nextId=0,created=0;const revoked=[];const saved=[];const warnings=[];
class FakeImage{set src(v){this._src=v;queueMicrotask(()=>this.onload?.());}}
const context={
  S:{media:{}},fileBytes:{},Image:FakeImage,
  URL:{createObjectURL(){created++;return `blob:test-${created}`;},revokeObjectURL(u){revoked.push(u);}},
  document:{createElement(kind){const el={duration:12,videoWidth:640,videoHeight:360,addEventListener(){},removeEventListener(){}};
    Object.defineProperty(el,'src',{set(v){this._src=v;if(kind==='video')queueMicrotask(()=>this.onerror?.(new Error('decode fail')));else if(kind==='audio')queueMicrotask(()=>this.onloadedmetadata?.());}});return el;}},
  uid:()=>`m${++nextId}`,makeThumb(){},waveFor(){},saveMediaBlob(id,f){saved.push(id);},
  toast(){},T:()=> 'imported',renderMediaGrid(){},saveProject(){},console:{warn(...a){warnings.push(a);}},
  isFinite, setTimeout, clearTimeout
};
vm.createContext(context);
vm.runInContext(source+';this.runImport=importFiles;',context);
const file=(name,type)=>({name,type,arrayBuffer:async()=>new ArrayBuffer(4)});
await context.runImport([
  file('notes.txt','text/plain'),
  file('broken.mp4','video/mp4'),
  file('photo.png','image/png'),
  file('voice.wav','audio/wav')
]);
assert.equal(created,3,'unsupported files must not allocate blob URLs');
assert.deepEqual(revoked,['blob:test-1'],'failed media URL must be revoked');
assert.deepEqual(Object.values(context.S.media).map(x=>x.type).sort(),['audio','image']);
assert.equal(saved.length,2,'only successfully decoded media is persisted');
assert.equal(Object.keys(context.fileBytes).length,1,'audio bytes are retained for audio processing');
assert.equal(warnings.length,2,'failed import is reported without aborting the remaining batch');
for(const script of [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).filter(x=>x.trim()))new vm.Script(script);
console.log('QA-02 media import checks passed: unsupported-file skip, failed-video cleanup, successful image/audio import, batch continuation, media persistence, and inline JS syntax.');
