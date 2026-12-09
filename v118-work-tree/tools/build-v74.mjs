import fs from 'node:fs';
const file='index.html';
let html=fs.readFileSync(file,'utf8');
const styleNeedle='#playhead::before{content:"";position:absolute;top:0;left:-5px;border:6px solid transparent;border-top:8px solid #ff5470}\n';
if(!html.includes(styleNeedle)) throw new Error('timeline playhead CSS anchor not found');
html=html.replace(styleNeedle, styleNeedle+'.tl-snap-guide{position:absolute;top:20px;bottom:0;width:1px;border-left:1px dashed var(--acc2);z-index:3;pointer-events:none;display:none;filter:drop-shadow(0 0 3px var(--acc2))}\n');
const anchor='const TLAB=54; /* v52: left gutter wide enough for the 3 track toggles */\n';
if(!html.includes(anchor)) throw new Error('timeline constants anchor not found');
html=html.replace(anchor, anchor+`const snapGuide=document.createElement("div");snapGuide.className="tl-snap-guide";snapGuide.setAttribute("aria-hidden","true");tlInner.appendChild(snapGuide);
function showSnapGuide(time){snapGuide.style.left=(TLAB+time*S.pps)+"px";snapGuide.style.display="block";}
function hideSnapGuide(){snapGuide.style.display="none";}
function computeTimelineSnap(items,rawDelta,targets,pps,thresholdPx=9){
  let best=null;
  for(const item of items){
    for(const edge of [item.start,item.start+item.dur]){
      const proposed=edge+rawDelta;
      for(const target of targets){
        const distance=Math.abs((target-proposed)*pps);
        if(distance<=thresholdPx&&(!best||distance<best.distance))best={delta:rawDelta+(target-proposed),time:target,distance};
      }
    }
  }
  return best;
}
`);
const start=html.indexOf('function attachClipGestures(el,tr,c){');
const end=html.indexOf('\nruler.addEventListener("pointerdown"',start);
if(start<0||end<0) throw new Error('attachClipGestures bounds not found');
const replacement=`function attachClipGestures(el,tr,c){
  el.addEventListener("pointerdown",e=>{
    e.stopPropagation();
    if(e.button!==undefined&&e.button!==0)return;
    const additive=S.mselMode||e.shiftKey||e.ctrlKey||e.metaKey;
    if(additive){
      const i=(S.msel||[]).indexOf(c.id);
      if(i>=0){S.msel.splice(i,1);S.sel=S.msel.length?{clipId:S.msel[S.msel.length-1]}:null;renderTimeline();buildTabs();drawPreview();return;}
      S.msel.push(c.id);
    }else S.msel=[c.id];
    S.sel={clipId:c.id};
    tlTracks.querySelectorAll(".clip").forEach(x=>{x.classList.toggle("sel",x.dataset.cid===c.id||(S.msel||[]).includes(x.dataset.cid));});
    buildTabs();drawPreview();
    const mode=e.target.classList.contains("hL")?"L":e.target.classList.contains("hR")?"R":"M";
    if(tr.locked){toast("Track is locked");return;}
    const selectedIds=new Set((S.msel||[c.id]).map(String));
    const group=mode==="M"&&selectedIds.size>1?
      S.tracks.flatMap(t2=>t2.locked?[]:t2.clips.filter(x=>selectedIds.has(String(x.id))).map(x=>({x,tr:t2,start:x.start,dur:x.dur}))):[{x:c,tr,start:c.start,dur:c.dur}];
    const moving=group.length?group:[{x:c,tr,start:c.start,dur:c.dur}];
    const x0=e.clientX,o={start:c.start,dur:c.dur,in:c.in};
    const m=S.media[c.mediaId];
    try{el.setPointerCapture(e.pointerId);}catch(_){}
    e.preventDefault();
    let changed=false;
    const mv=ev=>{
      if(tr.locked)return;
      const dx=(ev.clientX-x0)/S.pps;
      if(mode==="M"){
        const minStart=Math.min(...moving.map(g=>g.start));
        let delta=Math.max(-minStart,dx);
        const movingIds=new Set(moving.map(g=>String(g.x.id)));
        const targets=[S.t,...(S.markers||[])];
        for(const t2 of S.tracks)for(const other of t2.clips){
          if(movingIds.has(String(other.id)))continue;
          targets.push(other.start,other.start+other.dur);
        }
        const snap=computeTimelineSnap(moving,delta,targets,S.pps,9);
        if(snap){delta=Math.max(-minStart,snap.delta);showSnapGuide(snap.time);}else hideSnapGuide();
        for(const g of moving){
          g.x.start=Math.max(0,g.start+delta);
          const el2=tlInner.querySelector('.clip[data-cid="'+CSS.escape(String(g.x.id))+'"]');
          if(el2)el2.style.left=(TLAB+g.x.start*S.pps)+"px";
        }
        changed=Math.abs(delta)>0.0001;
      }else if(mode==="R"){
        hideSnapGuide();let nd=Math.max(0.3,o.dur+dx);
        if((c.kind==="video"||c.kind==="audio")&&m)nd=Math.min(nd,(m.dur-o.in)/(c.speed||1));
        c.dur=nd;changed=Math.abs(c.dur-o.dur)>0.0001;
      }else{
        hideSnapGuide();let d=dx;
        if((c.kind==="video"||c.kind==="audio")&&m)d=clamp(d,-o.in,o.dur-0.3);
        else d=clamp(d,-o.start,o.dur-0.3);
        c.start=o.start+d;c.dur=o.dur-d;
        if(c.kind==="video"||c.kind==="audio")c.in=o.in+d;
        changed=Math.abs(d)>0.0001;
      }
      if(mode!=="M"){
        el.style.left=(TLAB+c.start*S.pps)+"px";el.style.width=Math.max(18,c.dur*S.pps)+"px";
      }
      drawPreview();
    };
    const up=()=>{
      el.removeEventListener("pointermove",mv);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);
      hideSnapGuide();
      if(!changed)return;
      for(const t2 of S.tracks)sortTrack(t2);
      renderTimeline();buildTabs();drawPreview();saveProject(true);
    };
    el.addEventListener("pointermove",mv);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
  });
}
`;
html=html.slice(0,start)+replacement+html.slice(end);
// Keep the snap guide as the final child so timeline redraws do not remove it.
const renderEnd='  positionPlayhead();\n  $("tlInfo").textContent=fmtT(projectEnd());\n}\n';
if(!html.includes(renderEnd)) throw new Error('renderTimeline end anchor not found');
html=html.replace(renderEnd,renderEnd+'  if(snapGuide.parentNode!==tlInner)tlInner.appendChild(snapGuide);\n');
fs.writeFileSync(file,html);
fs.copyFileSync(file,'public/index.html');
