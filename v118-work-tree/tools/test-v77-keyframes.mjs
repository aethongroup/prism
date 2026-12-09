import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(new URL('..',import.meta.url).pathname);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const deployed=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'public/sw.js'),'utf8');
assert.equal(html,deployed,'root and deployed HTML must match');
assert.match(html,/renderKeyframeMarkers\(el,c\)/,'timeline must render real keyframe markers');
assert.match(html,/marker\.addEventListener\("pointermove"/,'keyframe markers must support pointer dragging');
assert.match(html,/marker\.addEventListener\("keydown"/,'keyframe markers must be keyboard accessible');
assert(Number(sw.match(/prism-static-v(\d+)/)?.[1]||0)>=95,'service worker cache namespace must be current');

const start=html.indexOf('/* v77: interactive keyframe markers in the timeline */');
const end=html.indexOf('function renderTimeline(){',start);
assert(start>=0&&end>start,'V77 timeline keyframe implementation must exist');
const block=html.slice(start,end);
class FakeEl {
  constructor(){this.style={};this.dataset={};this.attrs={};this.listeners={};this.children=[];}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,fn){this.listeners[k]=fn;}
  appendChild(el){this.children.push(el);}
  setPointerCapture(id){this.captured=id;}
  hasPointerCapture(id){return this.captured===id;}
}
const calls=[];
const ctx={
  S:{pps:100,t:0,sel:null,msel:[]},LANG:'en',
  KF_TIMELINE_PROPS:undefined,
  clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  fmtT:t=>String(t.toFixed(2)),
  document:{createElement:()=>new FakeEl()},
  renderTimeline:()=>calls.push('renderTimeline'),buildTabs:()=>calls.push('buildTabs'),
  drawPreview:()=>calls.push('drawPreview'),saveProject:(v)=>calls.push(['saveProject',v]),
  toast:m=>calls.push(['toast',m]),
  Math,Number,Array,String
};
vm.createContext(ctx);
vm.runInContext(block+';globalThis.__test={keyframeMarkerX,retimeKeyframe,renderKeyframeMarkers};',ctx);
const c={id:'clip-1',start:2,dur:5,kf:{x:[{t:1,v:.2},{t:3,v:.8}],y:[],scale:[],rot:[],opacity:[],volume:[]}};
assert.equal(ctx.__test.keyframeMarkerX(1,5,100),96,'keyframe X must map local seconds to timeline pixels');
assert.equal(ctx.__test.retimeKeyframe(c,'x',0,1),true,'keyframe can be retimed');
assert.equal(c.kf.x[0].t,2,'retimed keyframe time must update');
assert.equal(ctx.__test.retimeKeyframe(c,'x',0,1),false,'keyframe cannot collide with another keyframe');
assert.equal(ctx.__test.retimeKeyframe(c,'x',1,20),true,'retiming is clamped to clip duration');
assert.equal(c.kf.x[1].t,5,'retiming cannot exceed clip duration');

const clipEl=new FakeEl();
c.kf.x=[{t:1,v:.25}];
ctx.__test.renderKeyframeMarkers(clipEl,c);
assert.equal(clipEl.children.length,1,'each stored keyframe should get its own marker');
const marker=clipEl.children[0];
assert.equal(marker.dataset.prop,'x','marker records its animated property');
assert.equal(marker.attrs.role,'button','marker is exposed as an accessible control');
marker.listeners.pointerdown({preventDefault(){},stopPropagation(){},clientX:10,pointerId:1});
marker.listeners.pointermove({clientX:110,pointerId:1});
marker.listeners.pointerup({clientX:110,pointerId:1});
assert.equal(c.kf.x[0].t,2,'dragging marker changes keyframe time');
assert.equal(ctx.S.t,4,'playhead follows the moved keyframe');
assert.ok(calls.includes('renderTimeline'),'drag commits a timeline redraw');
assert.ok(calls.some(x=>Array.isArray(x)&&x[0]==='saveProject'&&x[1]===true),'drag is recorded in project history');
const collisionClip={id:'clip-2',start:0,dur:4,kf:{x:[{t:1,v:0.2},{t:2,v:0.8}]}};
const collisionEl=new FakeEl();ctx.__test.renderKeyframeMarkers(collisionEl,collisionClip);
const beforeCalls=calls.length;const collisionMarker=collisionEl.children[0];
collisionMarker.listeners.pointerdown({preventDefault(){},stopPropagation(){},clientX:0,pointerId:2});
collisionMarker.listeners.pointermove({clientX:100,pointerId:2});
collisionMarker.listeners.pointerup({clientX:100,pointerId:2});
assert.equal(collisionClip.kf.x[0].t,1,'colliding drag must leave original keyframe time unchanged');
assert.ok(calls.slice(beforeCalls).includes('renderTimeline'),'rejected drag must restore marker position');
console.log('PRISM V77 keyframe tests: 17 checks passed');
