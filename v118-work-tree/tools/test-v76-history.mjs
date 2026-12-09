import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root=path.resolve(new URL('..',import.meta.url).pathname);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const publicHtml=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'public/sw.js'),'utf8');
assert.equal(html,publicHtml,'root and deployed HTML must match');
const start=html.indexOf('/* v76: bounded, deduplicated project history');
const end=html.indexOf('function pmGetIndex()',start);
assert(start>=0&&end>start,'V76 history implementation must exist');
const block=html.slice(start,end);
const buttons={btnUndo:{setAttribute(k,v){this[k]=v;}},btnRedo:{setAttribute(k,v){this[k]=v;}}};
const state={name:'A',W:1280,H:720,fps:30,bg:'#000',counter:{media:0},tracks:[{clips:[]}],markers:[{t:1}],loop:true,sel:null,msel:[]};
const calls=[];
const ctx={S:state,Hist:undefined,toast:m=>calls.push(['toast',m]),$:id=>buttons[id]||null,
  renderTimeline:()=>calls.push('renderTimeline'),buildTabs:()=>calls.push('buildTabs'),drawPreview:()=>calls.push('drawPreview'),saveProject:()=>calls.push('saveProject'),
  JSON,Array,Math,Date,Error,String,Boolean,clamp:(v,a,b)=>Math.min(b,Math.max(a,v))};
vm.createContext(ctx);vm.runInContext(block+"\nglobalThis.testHist=Hist;",ctx);

let a=ctx.snapshot();
assert.match(a,/"markers":\[\{"t":1\}\]/,'snapshot must include markers');
assert.match(a,/"loop":true/,'snapshot must include loop state');
assert.equal(ctx.histPush(a),true,'first history entry should be stored');
assert.equal(ctx.histPush(a),false,'duplicate snapshots should be ignored');
state.name='B';state.markers=[{t:2}];state.loop=false;
let b=ctx.snapshot();ctx.histPush(b);
assert.equal(ctx.testHist.stack.length,2,'second distinct state should be stored');
assert.equal(ctx.undo(),true,'undo should succeed');
assert.equal(state.name,'A','undo restores project name');
assert.equal(state.markers[0].t,1,'undo restores markers');
assert.equal(state.loop,true,'undo restores loop state');
assert.equal(ctx.redo(),true,'redo should succeed');
assert.equal(state.name,'B','redo restores latest state');
assert.equal(ctx.undo(),true,'second undo should return to earlier state');
state.name='C';ctx.histPush(ctx.snapshot());
assert.equal(ctx.testHist.i,1,'new edit after undo must branch from current history');
assert.equal(ctx.testHist.stack.length,2,'redo branch must be discarded before new state');
ctx.testHist.maxEntries=3;
for(let i=0;i<10;i++){state.name='N'+i;ctx.histPush(ctx.snapshot());}
assert.ok(ctx.testHist.stack.length<=3,'history entry count must stay bounded');
assert.ok(ctx.testHist.bytes<=ctx.testHist.maxBytes,'history byte budget must be respected');
assert.equal(buttons.btnUndo.disabled,false,'undo button state should be refreshed');
assert.equal(buttons.btnRedo.disabled,true,'redo button should disable at history end');
assert(Number(sw.match(/prism-static-v(\d+)/)?.[1])>=89,'service worker cache must be current for V77');
console.log('PRISM V76 history tests: 10 checks passed');
