from pathlib import Path
p=Path('/mnt/data/prism_v77_work/public/index.html')
s=p.read_text()
old='''.clip .kf{position:absolute;bottom:2px;width:7px;height:7px;background:var(--acc2);transform:rotate(45deg);pointer-events:none;border-radius:1px}'''
new='''.clip .kf{position:absolute;width:8px;height:8px;z-index:3;border:1px solid rgba(255,255,255,.9);transform:rotate(45deg);border-radius:1px;cursor:ew-resize;touch-action:none;box-shadow:0 0 4px rgba(0,0,0,.65)}
.clip .kf[data-prop="x"]{background:#54d6ff}.clip .kf[data-prop="y"]{background:#7cff9b}
.clip .kf[data-prop="scale"]{background:#ffd166}.clip .kf[data-prop="rot"]{background:#c9a0ff}
.clip .kf[data-prop="opacity"]{background:#ff7eb6}.clip .kf[data-prop="volume"]{background:#ff9f43}
.clip .kf:focus-visible{outline:2px solid #fff;outline-offset:2px}'''
assert old in s
s=s.replace(old,new,1)
old='''      // keyframe dots
      const anyK=["x","y","scale","rot","opacity","volume"].some(p=>(c.kf[p]||[]).length);
      if(anyK){const k=document.createElement("div");k.className="kf";k.style.left="50%";el.appendChild(k);}
      attachClipGestures(el,tr,c);'''
new='''      // V77: time-accurate, draggable keyframe diamonds inside each clip.
      renderKeyframeMarkers(el,c);
      attachClipGestures(el,tr,c);'''
assert old in s
s=s.replace(old,new,1)
# Insert helper immediately before renderTimeline
needle='''function renderTimeline(){'''
helper='''/* v77: interactive keyframe markers in the timeline */
const KF_TIMELINE_PROPS=["x","y","scale","rot","opacity","volume"];
function keyframeMarkerX(time,duration,pps){
  const width=Math.max(18,(Number(duration)||0)*pps);
  return Math.max(1,Math.min(Math.max(1,width-9),(Number(time)||0)*pps-4));
}
function retimeKeyframe(c,prop,index,deltaSeconds){
  if(!c||!c.kf||!Array.isArray(c.kf[prop]))return false;
  const points=c.kf[prop],point=points[index];if(!point)return false;
  const next=Math.round(clamp(point.t+deltaSeconds,0,Math.max(0,c.dur))*100)/100;
  if(points.some((other,i)=>i!==index&&Math.abs(other.t-next)<0.02))return false;
  point.t=next;points.sort((a,b)=>a.t-b.t);return true;
}
function renderKeyframeMarkers(el,c){
  if(!c.kf||typeof c.kf!=="object")c.kf={};
  KF_TIMELINE_PROPS.forEach((prop,lane)=>{
    const points=Array.isArray(c.kf[prop])?c.kf[prop]:[];
    points.forEach((point,index)=>{
      const marker=document.createElement("div");marker.className="kf";marker.dataset.prop=prop;
      marker.style.left=keyframeMarkerX(point.t,c.dur,S.pps)+"px";
      marker.style.bottom=(2+lane*6)+"px";
      marker.title=prop+" · "+fmtT(c.start+point.t)+" · "+String(point.v);
      marker.setAttribute("role","button");marker.setAttribute("tabindex","0");
      marker.setAttribute("aria-label",prop+" keyframe at "+fmtT(c.start+point.t));
      let startX=0,startT=0,moved=false;
      marker.addEventListener("pointerdown",e=>{
        e.preventDefault();e.stopPropagation();startX=e.clientX;startT=point.t;moved=false;
        try{marker.setPointerCapture(e.pointerId);}catch(err){}
      });
      marker.addEventListener("pointermove",e=>{
        if(!marker.hasPointerCapture||!marker.hasPointerCapture(e.pointerId))return;
        const dx=e.clientX-startX;if(Math.abs(dx)>2)moved=true;
        if(moved){const candidate=Math.round(clamp(startT+dx/Math.max(1,S.pps),0,c.dur)*100)/100;
          marker.style.left=keyframeMarkerX(candidate,c.dur,S.pps)+"px";}
      });
      const finish=e=>{
        if(moved){const ok=retimeKeyframe(c,prop,index,(e.clientX-startX)/Math.max(1,S.pps));
          if(!ok)toast(LANG==="ar"?"يوجد إطار مفتاحي في هذا الموضع":"A keyframe already exists at that time");
          else{S.t=c.start+c.kf[prop].find(k=>Math.abs(k.t-Math.round(clamp(startT+(e.clientX-startX)/Math.max(1,S.pps),0,c.dur)*100)/100)<0.011).t;
            renderTimeline();drawPreview();saveProject(true);}
        }else{
          S.sel={clipId:c.id};S.msel=[];S.t=c.start+point.t;
          renderTimeline();buildTabs();drawPreview();
        }
      };
      marker.addEventListener("pointerup",finish);
      marker.addEventListener("pointercancel",()=>renderTimeline());
      marker.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();S.sel={clipId:c.id};S.msel=[];S.t=c.start+point.t;renderTimeline();buildTabs();drawPreview();}});
      el.appendChild(marker);
    });
  });
}

'''
assert needle in s
s=s.replace(needle,helper+needle,1)
p.write_text(s)
# synchronize root deployment copy
Path('/mnt/data/prism_v77_work/index.html').write_text(s)
# service worker cache bump
sw=Path('/mnt/data/prism_v77_work/public/sw.js')
t=sw.read_text()
assert 'prism-static-v88' in t
t=t.replace('prism-static-v88','prism-static-v89',1)
sw.write_text(t)
