from pathlib import Path
p=Path('/mnt/data/prism_v77/index.html')
s=p.read_text()
old='''function kfVal(c,prop,lt){
  const k=c.kf[prop];
  if(!k||!k.length)return c.props[prop]!=null?c.props[prop]:c[prop];
  if(lt<=k[0].t)return k[0].v;
  if(lt>=k[k.length-1].t)return k[k.length-1].v;
  for(let i=0;i<k.length-1;i++){const a=k[i],b=k[i+1];
    if(lt>=a.t&&lt<=b.t){const f0=(lt-a.t)/Math.max(1e-6,b.t-a.t);const f=easeF(c.kfEase,f0);return a.v+(b.v-a.v)*f;}}
  return c.props[prop]!=null?c.props[prop]:c[prop];
}'''
new='''function kfVal(c,prop,lt){
  const k=c.kf[prop];
  if(!k||!k.length)return c.props[prop]!=null?c.props[prop]:c[prop];
  if(lt<=k[0].t)return k[0].v;
  if(lt>=k[k.length-1].t)return k[k.length-1].v;
  for(let i=0;i<k.length-1;i++){const a=k[i],b=k[i+1];
    if(lt>=a.t&&lt<=b.t){const f0=(lt-a.t)/Math.max(1e-6,b.t-a.t);const f=easeF(a.ease||c.kfEase,f0);return a.v+(b.v-a.v)*f;}}
  return c.props[prop]!=null?c.props[prop]:c[prop];
}
/* V78: easing belongs to the outgoing segment of each keyframe. */
function kfSegmentIndex(points,lt){
  if(!Array.isArray(points)||points.length<2)return -1;
  for(let i=0;i<points.length-1;i++)if(lt>=points[i].t&&lt<points[i+1].t)return i;
  return lt<points[0].t?0:points.length-2;
}
function kfCurvePath(mode){
  const pts=[];for(let i=0;i<=24;i++){const x=i/24,y=easeF(mode,x);pts.push((x*100).toFixed(2)+","+(100-y*100).toFixed(2));}
  return "M "+pts.join(" L ");
}
let kfClipboard=null;
function copyClipKeyframes(c){
  if(!c||!c.kf)return false;const anchor=clamp(S.t-c.start,0,c.dur),data={anchor,props:{}};
  for(const p of KF_TIMELINE_PROPS){const a=Array.isArray(c.kf[p])?c.kf[p]:[];if(a.length)data.props[p]=a.map(k=>({dt:k.t-anchor,v:k.v,ease:k.ease||null}));}
  if(!Object.keys(data.props).length)return false;kfClipboard=data;return true;
}
function pasteClipKeyframes(c){
  if(!c||!kfClipboard)return false;const anchor=clamp(S.t-c.start,0,c.dur);let count=0;
  for(const [p,items] of Object.entries(kfClipboard.props)){if(!KF_TIMELINE_PROPS.includes(p))continue;c.kf[p]=Array.isArray(c.kf[p])?c.kf[p]:[];
    for(const item of items){const t=Math.round(clamp(anchor+item.dt,0,c.dur)*100)/100;const old=c.kf[p].find(k=>Math.abs(k.t-t)<0.02);if(old){old.v=item.v;old.ease=item.ease;}else c.kf[p].push({t,v:item.v,ease:item.ease});count++;}
    c.kf[p].sort((a,b)=>a.t-b.t);
  }
  return count;
}'''
assert old in s
s=s.replace(old,new)
# Insert clipboard controls after holder setup in tabAnim
old='''  const holder=document.createElement("div");holder.id="animRows";body.appendChild(holder);
  buildAnimRows(holder,c);'''
new='''  const tools=document.createElement("div");tools.className="row";tools.style.gap="6px";
  const copy=document.createElement("button");copy.textContent=LANG==="ar"?"نسخ Keyframes":"Copy keyframes";
  copy.onclick=()=>{if(copyClipKeyframes(c))toast(LANG==="ar"?"تم نسخ الإطارات المفتاحية":"Keyframes copied");else toast(LANG==="ar"?"لا توجد إطارات لنسخها":"No keyframes to copy");};
  const paste=document.createElement("button");paste.textContent=LANG==="ar"?"لصق Keyframes":"Paste keyframes";paste.disabled=!kfClipboard;
  paste.onclick=()=>{const n=pasteClipKeyframes(c);if(!n){toast(LANG==="ar"?"تعذر لصق الإطارات":"Nothing to paste");return;}renderTimeline();drawPreview();buildTabs();saveProject(true);toast((LANG==="ar"?"تم لصق ":"Pasted ")+n+(LANG==="ar"?" إطار":" keyframes"));};
  tools.append(copy,paste);body.appendChild(tools);
  const holder=document.createElement("div");holder.id="animRows";body.appendChild(holder);
  buildAnimRows(holder,c);'''
assert old in s
s=s.replace(old,new)
# add per-property segment easing UI after count display
old='''      cnt.textContent=c.kf[p].length+" "+T("keys");
      holder.appendChild(cnt);
    }'''
new='''      cnt.textContent=c.kf[p].length+" "+T("keys");
      holder.appendChild(cnt);
      const seg=kfSegmentIndex(c.kf[p],lt);
      if(seg>=0){
        const er=document.createElement("div");er.className="row";er.style.margin="0 0 6px 54px";
        const el=document.createElement("label");el.style.flex="0 0 74px";el.textContent=LANG==="ar"?"منحنى":"Curve";er.appendChild(el);
        const es=document.createElement("select");es.style.minWidth="110px";
        for(const mode of ["linear","easeIn","easeOut","easeInOut"]){const op=document.createElement("option");op.value=mode;op.textContent=T("ea_"+mode);es.appendChild(op);}
        es.value=c.kf[p][seg].ease||c.kfEase||"linear";
        es.onchange=()=>{c.kf[p][seg].ease=es.value==="linear"?null:es.value;renderTimeline();drawPreview();saveProject(true);};er.appendChild(es);
        const preview=document.createElement("svg");preview.setAttribute("viewBox","0 0 100 100");preview.setAttribute("width","52");preview.setAttribute("height","34");preview.setAttribute("aria-label","Easing curve preview");
        preview.innerHTML='<path d="M 2,2 L 2,98 L 98,98" fill="none" stroke="currentColor" opacity=".25" stroke-width="2"/><path d="'+kfCurvePath(es.value)+'" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>';
        es.onchange=()=>{c.kf[p][seg].ease=es.value==="linear"?null:es.value;preview.querySelectorAll("path")[1].setAttribute("d",kfCurvePath(es.value));renderTimeline();drawPreview();saveProject(true);};er.appendChild(preview);holder.appendChild(er);
      }
    }'''
assert old in s
s=s.replace(old,new)
p.write_text(s)
# synchronize deployed copy
Path('/mnt/data/prism_v77/public/index.html').write_text(s)
# bump cache
sw=Path('/mnt/data/prism_v77/public/sw.js'); t=sw.read_text(); assert 'prism-static-v89' in t; sw.write_text(t.replace('prism-static-v89','prism-static-v90'))
