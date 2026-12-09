<script>
"use strict";
/* ---------- Timeline UI ---------- */
const tlInner=$("tlInner"),tlTracks=$("tlTracks"),ruler=$("ruler"),tlScroll=$("tlScroll");
const TLAB=54; /* v52: left gutter wide enough for the 3 track toggles */
tlInner.style.direction="ltr";
function tlWidth(){return Math.max(tlScroll.clientWidth,projectEnd()*S.pps+240+TLAB);}
function renderTimeline(){
  const W=tlWidth();tlInner.style.width=W+"px";
  // ruler
  ruler.innerHTML="";ruler.style.width=W+"px";
  const step=S.pps>=48?1:S.pps>=20?2:S.pps>=10?5:10;
  const end=Math.max(projectEnd()+10,30);
  for(let s=0;s<=end;s+=step){
    const d=document.createElement("div");d.className="tick";d.style.left=(TLAB+s*S.pps)+"px";
    d.textContent=fmtT(s);ruler.appendChild(d);
  }
  for(const mt of(S.markers||[])){
    const mk=document.createElement("div");mk.className="mark";mk.style.left=(TLAB+mt*S.pps)+"px";mk.textContent="◆";mk.title=T("marker");
    mk.addEventListener("pointerdown",e=>{e.stopPropagation();S.t=mt;drawPreview();positionPlayhead();});
    ruler.appendChild(mk);
  }
  $("btnLoop").classList.toggle("on",!!S.loop);
  // tracks
  tlTracks.innerHTML="";tlTracks.style.width=W+"px";
  if(!S.tracks.length){
    const d=document.createElement("div");d.className="muted";d.style.padding="12px";d.style.direction=document.documentElement.dir;
    d.textContent=T("emptyTl");tlTracks.appendChild(d);
  }
  for(const tr of S.tracks){
    const row=document.createElement("div");row.className="trow"+(tr.kind==="text"?" txt":"");
    const lab=document.createElement("div");lab.className="tlabel";lab.textContent=tr.label;
    [["👁","hidden","hide"],["🔇","muted","mute"],["🔒","locked","lock"]].forEach(ar=>{
      const b=document.createElement("button");b.textContent=ar[0];b.title=T(ar[2]);
      b.style.cssText="font-size:10px;min-height:20px;padding:0 2px;margin-left:2px;opacity:"+(tr[ar[1]]?"1":".45")+";color:"+(tr[ar[1]]?"var(--acc2)":"inherit");
      b.onclick=e=>{e.stopPropagation();tr[ar[1]]=!tr[ar[1]];renderTimeline();buildTabs();drawPreview();saveProject();};
      lab.appendChild(b);
    });
    row.appendChild(lab);
    for(const c of tr.clips){
      const el=document.createElement("div");
      el.className="clip "+(c.kind==="text"||c.kind==="shape"?"txt":c.kind==="image"?"img":c.kind==="audio"?"aud":c.kind==="design"?"dsn":"")+((S.sel&&S.sel.clipId===c.id)||(S.msel&&S.msel.includes(c.id))?" sel":"");
      el.style.left=(TLAB+c.start*S.pps)+"px";el.style.width=Math.max(18,c.dur*S.pps)+"px";
      el.dataset.cid=c.id;
      if(c.kind==="video"||c.kind==="audio"){const mm=S.media[c.mediaId];
        if(mm&&mm.waveURL){const wv=document.createElement("img");wv.src=mm.waveURL;
          wv.style.cssText="position:absolute;inset:0;width:100%;height:100%;opacity:.5;pointer-events:none"+(S.waveBoost?";transform:scaleY(2.2);transform-origin:center":"");
          el.insertBefore(wv,el.firstChild);}}
      const nm=document.createElement("div");nm.className="nm";
      nm.textContent=c.kind==="text"?c.text.str:c.name;
      el.appendChild(nm);
      const hl=document.createElement("div");hl.className="hdl hL";el.appendChild(hl);
      const hr=document.createElement("div");hr.className="hdl hR";el.appendChild(hr);
      // keyframe dots
      const anyK=["x","y","scale","rot","opacity","volume"].some(p=>(c.kf[p]||[]).length);
      if(anyK){const k=document.createElement("div");k.className="kf";k.style.left="50%";el.appendChild(k);}
      attachClipGestures(el,tr,c);
      row.appendChild(el);
    }
    tlTracks.appendChild(row);
  }
  positionPlayhead();
  $("tlInfo").textContent=fmtT(projectEnd());
}
function positionPlayhead(){$("playhead").style.left=(TLAB+S.t*S.pps)+"px";}
function attachClipGestures(el,tr,c){
  el.addEventListener("pointerdown",e=>{
    e.stopPropagation();
    if(S.mselMode||e.shiftKey){
      const i=(S.msel||[]).indexOf(c.id);
      if(i>=0){S.msel.splice(i,1);renderTimeline();buildTabs();drawPreview();return;}
      S.msel.push(c.id);
    }else S.msel=[c.id];
    S.sel={clipId:c.id};
    tlTracks.querySelectorAll(".clip").forEach(x=>{x.classList.toggle("sel",x.dataset.cid===c.id||(S.msel||[]).includes(x.dataset.cid));});
    buildTabs();drawPreview();
    const group=(S.msel&&S.msel.length>1&&S.msel.includes(c.id))?
      S.tracks.flatMap(t2=>t2.clips.filter(x=>S.msel.includes(x.id)&&!t2.locked).map(x=>({x,st:x.start}))):null;
    const mode=e.target.classList.contains("hL")?"L":e.target.classList.contains("hR")?"R":"M";
    const x0=e.clientX,o={start:c.start,dur:c.dur,in:c.in};
    const m=S.media[c.mediaId];
    try{el.setPointerCapture(e.pointerId);}catch(_){}
    const mv=ev=>{
      if(tr.locked)return;
      const dx=(ev.clientX-x0)/S.pps;
      if(mode==="M"){
        let ns=Math.max(0,o.start+dx);
        if(group){for(const g of group){g.x.start=Math.max(0,g.st+dx);
          const el2=tlInner.querySelector('[data-cid="'+g.x.id+'"]');if(el2)el2.style.left=(TLAB+g.x.start*S.pps)+"px";}
          drawPreview();return;}
        if(Math.abs(ns*S.pps-S.t*S.pps)<9)ns=S.t;
        for(const mt of(S.markers||[])){if(Math.abs((ns-mt)*S.pps)<9){ns=mt;break;}}
        for(const tr2 of S.tracks)for(const c2 of tr2.clips){
          if(c2===c)continue;
          for(const sp of[c2.start,c2.start+c2.dur]){
            if(Math.abs((ns-sp)*S.pps)<9){ns=sp;break;}
            if(Math.abs((ns+o.dur-sp)*S.pps)<9){ns=sp-o.dur;break;}
          }
        }
        c.start=Math.max(0,ns);
      }else if(mode==="R"){
        let nd=Math.max(0.3,o.dur+dx);
        if((c.kind==="video"||c.kind==="audio")&&m)nd=Math.min(nd,(m.dur-o.in)/(c.speed||1));
        c.dur=nd;
      }else{
        let d=dx;
        if((c.kind==="video"||c.kind==="audio")&&m)d=clamp(d,-o.in,o.dur-0.3);
        else d=clamp(d,-o.start,o.dur-0.3);
        c.start=o.start+d;c.dur=o.dur-d;
        if(c.kind==="video"||c.kind==="audio")c.in=o.in+d;
      }
      el.style.left=(TLAB+c.start*S.pps)+"px";el.style.width=Math.max(18,c.dur*S.pps)+"px";
      drawPreview();
    };
    const up=()=>{el.removeEventListener("pointermove",mv);el.removeEventListener("pointerup",up);
      for(const t2 of S.tracks)sortTrack(t2);renderTimeline();buildTabs();drawPreview();saveProject(true);};
    el.addEventListener("pointermove",mv);el.addEventListener("pointerup",up);
  });
}
ruler.addEventListener("pointerdown",e=>{
  const seek=ev=>{const r=tlInner.getBoundingClientRect();
    S.t=clamp((ev.clientX-r.left-TLAB)/S.pps,0,projectEnd()+5);
    if(!S.playing){syncVideos(S.t,false).then(drawPreview);}else drawPreview();
    positionPlayhead();};
  try{ruler.setPointerCapture(e.pointerId);}catch(_){}
  seek(e);
  const mv=ev=>seek(ev);
  const up=()=>{ruler.removeEventListener("pointermove",mv);ruler.removeEventListener("pointerup",up);};
  ruler.addEventListener("pointermove",mv);ruler.addEventListener("pointerup",up);
});
$("zoomIn").onclick=()=>{S.pps=clamp(S.pps*1.4,8,420);renderTimeline();};
$("btnWave").onclick=()=>{S.waveBoost=!S.waveBoost;$("btnWave").classList.toggle("on",!!S.waveBoost);renderTimeline();};
$("btnFit").onclick=()=>{const w=$("tlScroll").clientWidth-260;S.pps=clamp(w/Math.max(1,projectEnd()),8,420);renderTimeline();};
$("btnMSel").onclick=()=>{S.mselMode=!S.mselMode;$("btnMSel").classList.toggle("on",!!S.mselMode);
  S.msel=S.sel&&S.sel.clipId?[S.sel.clipId]:[];
  if(S.mselMode)toast(T("t_mselOn"));
  renderTimeline();};
$("zoomOut").onclick=()=>{S.pps=clamp(S.pps/1.4,8,420);renderTimeline();};
$("addTrack").onclick=()=>{newTrack("media");renderTimeline();saveProject(true);};
$("addText").onclick=addTextClip;
$("addShape").onclick=addShapeClip;
$("addDesign").onclick=addDesignClip;
function tplTitle(){
  const t0=S.t;
  const t=baseClip("text");t.name="Title";t.start=t0;t.dur=3;
  t.text.str=LANG==="ar"?"عنوانك هنا":"YOUR TITLE";t.text.size=Math.round(S.H*0.14);t.textAnim="fadeUp";
  t.fadeIn=0.4;t.fadeOut=0.4;t.props.y=0.44;
  const t2=baseClip("text");t2.name="Subtitle";t2.start=t0;t2.dur=3;
  t2.text.str=LANG==="ar"?"العنوان الفرعي":"Add a subtitle";t2.text.size=Math.round(S.H*0.05);
  t2.text.color="#9aa2c8";t2.textAnim="fadeUp";t2.fadeIn=0.5;t2.fadeOut=0.4;t2.props.y=0.58;
  const sh=baseClip("shape");sh.name="Accent";sh.start=t0;sh.dur=3;
  sh.shape={type:"rect",color:"#ff2d95",size:Math.round(S.H*0.02),filled:true};
  sh.props.y=0.52;sh.props.scale=1;sh.transIn="zoom";
  let tr=S.tracks.find(t2r=>t2r.kind==="text"&&trackRoom(t2r,t0,3))||newTrack("text");
  tr.clips.push(t);tr.clips.push(t2);tr.clips.push(sh);sortTrack(tr);
  S.sel={clipId:t.id};toast(T("t_added"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function tplLower(){
  const t0=S.t;
  const t=baseClip("text");t.name="Lower third";t.start=t0;t.dur=4;
  t.text.str=LANG==="ar"?"الاسم هنا":"Name here";t.text.size=Math.round(S.H*0.06);
  t.text.align="left";t.text.bg="#ff2d95";t.textAnim="slideL";t.props.x=0.5;t.props.y=0.82;
  const t2=baseClip("text");t2.name="Lower sub";t2.start=t0;t2.dur=4;
  t2.text.str=LANG==="ar"?"الوصف أو الدور":"Role or description";t2.text.size=Math.round(S.H*0.035);
  t2.text.align="left";t2.text.color="#c9cdf0";t2.textAnim="slideL";t2.props.x=0.5;t2.props.y=0.9;
  let tr=S.tracks.find(t2r=>t2r.kind==="text"&&trackRoom(t2r,t0,4))||newTrack("text");
  tr.clips.push(t);tr.clips.push(t2);sortTrack(tr);
  S.sel={clipId:t.id};toast(T("t_added"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function tplStory(){
  if(!S.tracks.every(tr=>!tr.clips.length)){toast(T("tplNeedEmpty"));return;}
  S.W=1080;S.H=1920;S.name="Story";
  tplTitle();
}
function showTemplates(){
  const body=$("tabBody");body.innerHTML="";
  const h=document.createElement("div");h.className="muted";h.textContent=T("templates");body.appendChild(h);
  const wrap=document.createElement("div");wrap.className="chips";
  [["tpl_title",tplTitle],["tpl_lower",tplLower],["tpl_story",tplStory],["tpl_slides",addSlideshow]].forEach(([k,fn])=>{
    const b=document.createElement("button");b.textContent=T(k);b.style.minHeight="40px";
    b.onclick=()=>{fn();};wrap.appendChild(b);
  });
  body.appendChild(wrap);
  tpl12(body);
}
$("addCaptions").onclick=()=>{S.sel=null;curTab="captions";buildTabs();renderTimeline();drawPreview();};
$("btnVO").onclick=toggleVO;
function openMusic(){
  let ov=$("musicOv");
  if(!ov){
    ov=document.createElement("div");ov.id="musicOv";
    const box=document.createElement("div");box.id="musicBox";
    const h=document.createElement("h3");h.textContent=T("genMusic");box.appendChild(h);
    const ch=document.createElement("div");ch.className="chips";
    for(const k of["chill","upbeat","dark","bright","lofi","epic","dreamy","jazz","retro","ambient"]){
      const b=document.createElement("button");b.textContent=T("mood_"+k);b.style.minHeight="38px";
      b.onclick=()=>{closeMusic();genMusic(k);};
      ch.appendChild(b);
    }
    const mi=document.createElement("input");mi.type="text";mi.placeholder=T("search");mi.setAttribute("dir","auto");mi.style.margin="4px 0 8px";
    mi.oninput=()=>{const q=mi.value.trim().toLowerCase();[...ch.children].forEach(b=>{b.style.display=!q||b.textContent.toLowerCase().includes(q)?"":"none";});};
    box.appendChild(mi);
    box.appendChild(ch);
    const cl=document.createElement("button");cl.textContent=T("cancel");cl.style.marginTop="12px";cl.onclick=closeMusic;
    box.appendChild(cl);ov.appendChild(box);document.body.appendChild(ov);
    ov.onclick=e=>{if(e.target===ov)closeMusic();};
  }
  ov.classList.add("open");
}
function closeMusic(){const ov=$("musicOv");if(ov)ov.classList.remove("open");}
function openSfx(){
  let ov=$("sfxOv");
  if(!ov){
    ov=document.createElement("div");ov.id="sfxOv";
    const box=document.createElement("div");box.id="sfxBox";
    const h=document.createElement("h3");h.textContent=T("sfx");box.appendChild(h);
    const ch=document.createElement("div");ch.className="chips";
    for(const k of["whoosh","riser","pop","click","ding","impact","shutter","zap","chime","horn","heartbeat","bubble","coin","laser","boing","notify","error","glitch","swipe","snare"]){
      const b=document.createElement("button");b.textContent=T("sfx_"+k);b.style.minHeight="38px";
      b.onclick=()=>{closeSfx();genSfx(k);};
      ch.appendChild(b);
    }
    const si2=document.createElement("input");si2.type="text";si2.placeholder=T("search");si2.setAttribute("dir","auto");si2.style.margin="4px 0 8px";
    si2.oninput=()=>{const q=si2.value.trim().toLowerCase();[...ch.children].forEach(b=>{b.style.display=!q||b.textContent.toLowerCase().includes(q)?"":"none";});};
    box.appendChild(si2);
    box.appendChild(ch);
    const cl=document.createElement("button");cl.textContent=T("cancel");cl.style.marginTop="12px";cl.onclick=closeSfx;
    box.appendChild(cl);ov.appendChild(box);document.body.appendChild(ov);
    ov.onclick=e=>{if(e.target===ov)closeSfx();};
  }
  ov.classList.add("open");
}
function closeSfx(){const ov=$("sfxOv");if(ov)ov.classList.remove("open");}
$("btnMusic").onclick=openMusic;
$("btnSfx").onclick=openSfx;
const Paint={armed:false,color:"#ff2d95",size:26,opacity:1,eraser:false};
function addDesignClip(){
  const c=baseClip("design");c.name="Design";c.start=S.t;c.dur=4;
  c.design={strokes:[]};ensureDesign(c);
  let tr=S.tracks.find(t=>t.kind==="text"&&trackRoom(t,c.start,c.dur));
  if(!tr)tr=newTrack("text");
  tr.clips.push(c);sortTrack(tr);
  S.sel={clipId:c.id};Paint.armed=true;
  toast(T("t_design"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function buildPaintPanel(body,c){
  const hint=document.createElement("div");hint.className="muted";
  hint.textContent=T("paintHint");hint.style.margin="2px 0 6px";
  body.appendChild(hint);
  const tools=document.createElement("div");tools.className="chips";
  const bP=document.createElement("button");bP.textContent=T("paint");
  const bM=document.createElement("button");bM.textContent=T("moveTool");
  const bE=document.createElement("button");bE.textContent=T("eraser");
  const sync=()=>{bP.classList.toggle("on",Paint.armed&&!Paint.eraser);bM.classList.toggle("on",!Paint.armed);bE.classList.toggle("on",Paint.armed&&Paint.eraser);};
  bP.onclick=()=>{Paint.armed=true;Paint.eraser=false;sync();};
  bM.onclick=()=>{Paint.armed=false;sync();};
  bE.onclick=()=>{Paint.armed=true;Paint.eraser=true;sync();};
  tools.appendChild(bP);tools.appendChild(bM);tools.appendChild(bE);
  const bU=document.createElement("button");bU.textContent=T("undoStroke");
  bU.onclick=()=>{ensureDesign(c);c.design.strokes.pop();redrawDesign(c);drawPreview();saveProject(true);};
  const bC=document.createElement("button");bC.textContent=T("clearPaint");bC.classList.add("danger");
  bC.onclick=()=>{ensureDesign(c);c.design.strokes=[];redrawDesign(c);drawPreview();saveProject(true);};
  tools.appendChild(bU);tools.appendChild(bC);
  body.appendChild(tools);sync();
  const crow=document.createElement("div");crow.className="row";
  crow.innerHTML="<label></label>";crow.querySelector("label").textContent=T("bColor");
  const ci=document.createElement("input");ci.type="color";ci.value=Paint.color;
  ci.oninput=()=>{Paint.color=ci.value;};
  crow.appendChild(ci);body.appendChild(crow);
  sliderRow(body,T("bSize"),1,120,1,()=>Paint.size,v=>Paint.size=v);
  sliderRow(body,T("bOpacity"),5,100,1,()=>Math.round(Paint.opacity*100),v=>Paint.opacity=v/100);
}
function addSlideshow(){
  const imgs=Object.values(S.media).filter(m=>m.type==="image");
  if(!imgs.length){toast(T("noMedia"));return;}
  const span=imgs.length*1.2+0.3;
  let tr=S.tracks.find(t=>t.kind==="media"&&trackRoom(t,S.t,span))||newTrack("media");
  let t0=S.t;
  for(const m of imgs){
    const c=baseClip("image");c.mediaId=m.id;c.name=m.name;c.start=t0;c.dur=1.5;
    c.fadeIn=0.3;c.fadeOut=0.3;
    tr.clips.push(c);t0+=1.2;
  }
  sortTrack(tr);S.sel={clipId:tr.clips[tr.clips.length-1].id};
  toast(T("t_added"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
let voRec=null,voChunks=[],voStart=0;
async function toggleVO(){
  if(voRec){try{voRec.stop();}catch(e){}return;}
  try{
    const st=await PRM.user({audio:true});
    voChunks=[];voRec=new MediaRecorder(st);
    voRec.ondataavailable=e=>{if(e.data.size)voChunks.push(e.data);};
    voRec.onstop=async()=>{
      st.getTracks().forEach(tr2=>tr2.stop());
      const rec=voRec;voRec=null;S.vo=false;
      $("btnVO").classList.remove("on");pause();
      const blob=new Blob(voChunks,{type:rec.mimeType||"audio/webm"});
      const f=new File([blob],"Voiceover",{type:blob.type});
      await importFiles([f]);
      const ids=Object.keys(S.media);const nid=ids[ids.length-1];
      addClipToTimeline(nid);
      const sc=selClip();if(sc){sc.c.start=voStart;sc.c.duck=true;sortTrack(sc.tr);renderTimeline();drawPreview();saveProject(true);}
    };
    voRec.start();voStart=S.t;S.vo=true;
    $("btnVO").classList.add("on");
    toast(T("voOn"));
    if(!S.playing)play();
  }catch(e){toast(T("voNoMic"));voRec=null;S.vo=false;}
}
$("btnSplit").onclick=splitSelected;
$("btnDup").onclick=dupSelected;
$("btnDel").onclick=delSelected;
$("btnMark").onclick=toggleMarker;
$("btnLoop").onclick=()=>{S.loop=!S.loop;$("btnLoop").classList.toggle("on",S.loop);saveProject();};

/* ---------- Preview drag ---------- */
pv.addEventListener("pointerdown",e=>{
  const r=pv.getBoundingClientRect();
  const cx=(e.clientX-r.left)*(S.W/r.width),cy=(e.clientY-r.top)*(S.H/r.height);
  if(Paint.armed){
    const sc0=selClip();
    if(sc0&&sc0.c.kind==="design"){
      const c=sc0.c;ensureDesign(c);
      const stroke={t:Paint.eraser?"eraser":"brush",color:Paint.color,size:Paint.size,opacity:Paint.opacity,pts:[[Math.round(cx),Math.round(cy)]]};
      c.design.strokes.push(stroke);
      const dctx=c.design.cv.getContext("2d");
      drawStroke(dctx,stroke,true);drawPreview();
      try{pv.setPointerCapture(e.pointerId);}catch(_){}
      const mv=ev=>{
        const px2=(ev.clientX-r.left)*(S.W/r.width),py2=(ev.clientY-r.top)*(S.H/r.height);
        stroke.pts.push([Math.round(px2),Math.round(py2)]);
        drawStroke(dctx,stroke,true);drawPreview();
      };
      const up=()=>{pv.removeEventListener("pointermove",mv);pv.removeEventListener("pointerup",up);
        redrawDesign(c);drawPreview();saveProject(true);};
      pv.addEventListener("pointermove",mv);pv.addEventListener("pointerup",up);
      return;
    }
  }
  // hit test topmost first
  let hit=null;
  for(let ti=S.tracks.length-1;ti>=0;ti--){
    const tr=S.tracks[ti];
    for(const c of tr.clips){
      if(S.t<c.start||S.t>c.start+c.dur)continue;
      const lt=S.t-c.start;
      const x=kfVal(c,"x",lt)*S.W,y=kfVal(c,"y",lt)*S.H,s=kfVal(c,"scale",lt);
      let w,h;
      if(c.kind==="text"){pctx.save();pctx.font=c.text.weight+" "+c.text.size+"px "+c.text.font;
        w=Math.max(60,...String(c.text.str).split("\n").map(l=>pctx.measureText(l).width))*s+40;
        h=c.text.size*(c.text.lineH||1.25)*String(c.text.str).split("\n").length*s+30;pctx.restore();
      }else if(c.kind==="shape"){const ss=((c.shape&&c.shape.size)||220)*s;w=ss;h=ss;
      }else if(c.kind==="design"){w=S.W*s;h=S.H*s;
      }else{const m=S.media[c.mediaId];if(!m)continue;
        const cw2=m.w*cropOf(c).w,ch2=m.h*cropOf(c).h;
        const base=c.fit==="fill"?Math.max(S.W/cw2,S.H/ch2):Math.min(S.W/cw2,S.H/ch2);
        w=cw2*base*s;h=ch2*base*s;}
      if(Math.abs(cx-x)<=w/2&&Math.abs(cy-y)<=h/2){hit=c;break;}
    }
    if(hit)break;
  }
  if(hit){S.sel={clipId:hit.id};renderTimeline();buildTabs();}
  const sc=selClip();if(!sc)return;
  const c=sc.c;
  try{pv.setPointerCapture(e.pointerId);}catch(_){}
  const mv=ev=>{
    const nx=clamp((ev.clientX-r.left)*(S.W/r.width)/S.W,0,1);
    const ny=clamp((ev.clientY-r.top)*(S.H/r.height)/S.H,0,1);
    const lt=clamp(S.t-c.start,0,c.dur);
    if(c.kf.x.length)kfSet(c,"x",lt,nx);else c.props.x=nx;
    if(c.kf.y.length)kfSet(c,"y",lt,ny);else c.props.y=ny;
    drawPreview();
  };
  const up=()=>{pv.removeEventListener("pointermove",mv);pv.removeEventListener("pointerup",up);
    refreshAnimRows();saveProject();};
  pv.addEventListener("pointermove",mv);pv.addEventListener("pointerup",up);
  drawPreview();
});

/* ---------- Panels ---------- */
let curTab="media";
function buildTabs(){
  const sc=selClip();
  let tabs=["media","captions"];
  if(sc){tabs=sc.c.kind==="text"?tabs.concat(["text","fx","anim"]):sc.c.kind==="shape"?tabs.concat(["shape","fx","anim"]):tabs.concat(["edit","fx","anim"]);}
  if(!tabs.includes(curTab))curTab=tabs[1]||"media";
  const tc=$("tabs");tc.innerHTML="";
  for(const tb of tabs){
    const b=document.createElement("button");b.textContent=T(tb==="captions"?"captionTab":tb==="shape"?"shapeTab":tb);
    if(tb===curTab)b.classList.add("on");
    b.onclick=()=>{curTab=tb;buildTabs();};
    tc.appendChild(b);
  }
  const body=$("tabBody");body.innerHTML="";
  if(curTab==="media")tabMedia(body);
  else if(curTab==="edit")tabEdit(body,sc);
  else if(curTab==="fx")tabFx(body,sc);
  else if(curTab==="anim")tabAnim(body,sc);
  else if(curTab==="text")tabText(body,sc);
  else if(curTab==="shape")tabShape(body,sc);
  else if(curTab==="captions")tabCaptions(body);
}
function sliderRow(parent,label,min,max,step,get,set){
  const row=document.createElement("div");row.className="row";
  const lb=document.createElement("label");lb.textContent=label;row.appendChild(lb);
  const inp=document.createElement("input");inp.type="range";inp.min=min;inp.max=max;inp.step=step;inp.value=get();
  const val=document.createElement("div");val.className="val";val.textContent=Math.round(get()*100)/100;
  inp.oninput=()=>{const v=parseFloat(inp.value);val.textContent=Math.round(v*100)/100;set(v);drawPreview();};
  inp.onchange=()=>{renderTimeline();saveProject();};
  row.appendChild(inp);row.appendChild(val);parent.appendChild(row);
  return inp;
}
function tabMedia(body){
  const nameRow=document.createElement("div");nameRow.className="row";
  nameRow.innerHTML="<label></label>";
  nameRow.querySelector("label").textContent=T("projectName");
  const ni=document.createElement("input");ni.type="text";ni.value=S.name;
  ni.onchange=()=>{S.name=ni.value;saveProject();};
  nameRow.appendChild(ni);body.appendChild(nameRow);
  const resRow=document.createElement("div");resRow.className="row";
  const rl=document.createElement("label");rl.textContent=T("resolution");resRow.appendChild(rl);
  const chips=document.createElement("div");chips.className="chips";
  [["wide",1280,720],["vert",720,1280],["square",960,960]].forEach(([k,w,h])=>{
    const b=document.createElement("button");b.textContent=T(k);
    if(S.W===w&&S.H===h)b.classList.add("on");
    b.onclick=()=>{S.W=w;S.H=h;buildTabs();drawPreview();saveProject();};
    chips.appendChild(b);
  });
  resRow.appendChild(chips);body.appendChild(resRow);
  const fpsRow=document.createElement("div");fpsRow.className="row";
  const fl2=document.createElement("label");fl2.textContent=T("fpsLbl");fpsRow.appendChild(fl2);
  const fc=document.createElement("div");fc.className="chips";
  [24,30,60].forEach(f=>{const b=document.createElement("button");b.textContent=f;if(S.fps===f)b.classList.add("on");
    b.onclick=()=>{S.fps=f;buildTabs();saveProject();};fc.appendChild(b);});
  fpsRow.appendChild(fc);body.appendChild(fpsRow);
  const bgRow=document.createElement("div");bgRow.className="row";
  bgRow.innerHTML="<label></label>";bgRow.querySelector("label").textContent=T("bgColor");
  const bgc=document.createElement("input");bgc.type="color";bgc.value=S.bg||"#000000";
  bgc.oninput=()=>{S.bg=bgc.value;drawPreview();};bgc.onchange=()=>saveProject();
  bgRow.appendChild(bgc);
  const bgr=document.createElement("button");bgr.textContent="↺";bgr.title="Black";
  bgr.onclick=()=>{S.bg=null;buildTabs();drawPreview();saveProject();};
  bgRow.appendChild(bgr);body.appendChild(bgRow);
  const gr=document.createElement("div");gr.className="chips";
  const grb=document.createElement("button");grb.textContent=T("grid");if(S.grid)grb.classList.add("on");
  grb.onclick=()=>{S.grid=!S.grid;buildTabs();drawPreview();};
  gr.appendChild(grb);body.appendChild(gr);
  const br=document.createElement("div");br.className="row";
  const imp=document.createElement("button");imp.className="accent";imp.textContent=T("importBtn");
  imp.onclick=()=>$("fileIn").click();
  const smp=document.createElement("button");smp.textContent=T("sampleBtn");
  smp.onclick=addSampleClip;
  const sld=document.createElement("button");sld.textContent=T("slideshow");
  sld.onclick=addSlideshow;
  const tp=document.createElement("button");tp.textContent=T("templates");
  tp.onclick=showTemplates;
  br.appendChild(imp);br.appendChild(smp);br.appendChild(sld);br.appendChild(tp);body.appendChild(br);
  const stRow=document.createElement("div");stRow.className="row";
  stRow.innerHTML="<label></label>";stRow.querySelector("label").textContent=T("stickers");
  const stg=document.createElement("div");stg.className="chips";stg.style.maxHeight="132px";stg.style.overflowY="auto";
  const stbs=[];
  STICKERS.forEach(ch=>{
    const b=document.createElement("button");b.textContent=ch;b.style.fontSize="20px";
    b.onclick=()=>addSticker(ch);stg.appendChild(b);stbs.push(b);
  });
  const ssi=document.createElement("input");ssi.type="text";ssi.placeholder=T("search");ssi.setAttribute("dir","auto");ssi.style.margin="4px 0";
  ssi.oninput=()=>{const q=ssi.value.trim().toLowerCase();stbs.forEach((b,i)=>{b.style.display=!q||(STICKER_NAMES[i]||"").includes(q)?"":"none";});};
  stRow.appendChild(ssi);
  stRow.appendChild(stg);body.appendChild(stRow);
  const hint=document.createElement("div");hint.className="muted";hint.textContent=T("tapAdd");
  body.appendChild(hint);
  const msi=document.createElement("input");msi.type="text";msi.placeholder=T("search");msi.setAttribute("dir","auto");
  msi.value=S._mq||"";msi.oninput=()=>{S._mq=msi.value;renderMediaGrid();};
  body.appendChild(msi);
  const g=document.createElement("div");g.id="mediaGrid";body.appendChild(g);
  renderMediaGrid();
}
function tabEdit(body,sc){
  if(!sc)return;const c=sc.c,m=S.media[c.mediaId];
  if(c.kind==="design")buildPaintPanel(body,c);
  if(c.sticker){
    sliderRow(body,LANG==="ar"?"الحجم":"Size",0.1,4,0.05,()=>kfVal(c,"scale",0),v=>{c.props.scale=v;if(c.kf&&c.kf.scale)c.kf.scale.length=0;});
    const cr=document.createElement("div");cr.className="row";
    cr.innerHTML="<label></label>";cr.querySelector("label").textContent=LANG==="ar"?"اللون":"Color";
    const ci=document.createElement("input");ci.type="color";ci.value=c.sticker.color||"#ff2d95";
    ci.onchange=()=>recolorSticker(c,ci.value);
    cr.appendChild(ci);
    const orig=document.createElement("button");orig.textContent=LANG==="ar"?"الأصلي":"Original";
    orig.onclick=()=>recolorSticker(c,null).then(()=>buildTabs());
    cr.appendChild(orig);body.appendChild(cr);
  }
  const br=document.createElement("div");br.className="chips";
  [["splitAt",splitSelected],["duplicate",dupSelected],["copyFX",copyFXSel],["pasteFX",pasteFXSel],["rippleDel",rippleDelete],["deleteClip",delSelected]].forEach(([k,fn])=>{
    const b=document.createElement("button");b.textContent=T(k);
    if(k==="deleteClip")b.classList.add("danger");
    b.onclick=fn;br.appendChild(b);
  });
  if(c.mediaId){
    const rp=document.createElement("button");rp.textContent=T("replace");
    rp.onclick=replaceMedia;br.appendChild(rp);
  }
  if(c.kind==="video"||c.kind==="audio"){
    const rv=document.createElement("button");rv.textContent=T("reverse");
    if(c.reverse)rv.classList.add("on");
    rv.onclick=()=>{c.reverse=!c.reverse;buildTabs();drawPreview();saveProject(true);if(c.reverse)toast(T("t_revNote"));};
    br.appendChild(rv);
    const bs=document.createElement("button");bs.textContent=T("beatSync");
    bs.onclick=async()=>{toast(T("t_scanning"));
      const b=await detectBeats(c.mediaId,c.in||0,c.dur,c.speed||1);
      if(!b||!b.length){toast(T("t_noBeats"));return;}
      let n=0;for(const bt of b){const at=c.start+bt;
        if(!(S.markers||[]).some(mk=>Math.abs(mk-at)<0.12)){S.markers.push(at);n++;}}
      S.markers.sort((x,y)=>x-y);
      toast(T("t_beats").replace("{n}",n));renderTimeline();saveProject(true);};
    br.appendChild(bs);
  }
  if(c.kind==="video"){
    const rrow=document.createElement("div");rrow.className="chips";
    const rl=document.createElement("span");rl.className="muted";rl.textContent=T("ramp");rrow.appendChild(rl);
    const RPRE={ramp_off:null,ramp_in:[[0,0.25],[1,1.8]],ramp_out:[[0,1.8],[1,0.25]],ramp_mid:[[0,1],[0.5,0.25],[1,1]]};
    for(const k in RPRE){const b=document.createElement("button");b.textContent=T(k);b.style.minHeight="34px";
      const on=RPRE[k]===null?!c.ramp:(c.ramp&&c.ramp.length===RPRE[k].length&&c.ramp.every((p,i)=>Math.abs(p[0]-RPRE[k][i][0]*c.dur)<0.01&&Math.abs(p[1]-RPRE[k][i][1])<0.01));
      if(on)b.classList.add("on");
      b.onclick=()=>{c.ramp=RPRE[k]?RPRE[k].map(p=>[p[0]*c.dur,p[1]]):null;buildTabs();drawPreview();saveProject(true);};
      rrow.appendChild(b);}
    body.appendChild(rrow);
  }
  body.appendChild(br);
  if(c.kind==="video"){
    const vr=document.createElement("div");vr.className="chips";
    const fr=document.createElement("button");fr.textContent=T("freeze");fr.onclick=freezeFrame;
    const dt=document.createElement("button");dt.textContent=T("detach");dt.onclick=detachAudio;
    vr.appendChild(fr);vr.appendChild(dt);body.appendChild(vr);
  }
  const pip=document.createElement("div");pip.className="chips";
  const plb=document.createElement("span");plb.className="muted";plb.textContent=T("pip");pip.appendChild(plb);
  [[T("pipFull"),.5,.5,1],["↖",.2,.2,.33],["↗",.8,.2,.33],["↙",.2,.8,.33],["↘",.8,.8,.33]].forEach(ar=>{
    const b=document.createElement("button");b.textContent=ar[0];b.style.minHeight="34px";
    b.onclick=()=>{const lt=clamp(S.t-c.start,0,c.dur);
      const setP=(p,v)=>{if(c.kf[p].length)kfSet(c,p,lt,v);else c.props[p]=v;};
      setP("x",ar[1]);setP("y",ar[2]);setP("scale",ar[3]);
      buildTabs();drawPreview();saveProject(true);};
    pip.appendChild(b);
  });
  body.appendChild(pip);
  sliderRow(body,T("start"),0,Math.max(30,projectEnd()+5),0.1,()=>c.start,v=>{c.start=v;});
  sliderRow(body,T("duration"),0.3,Math.max(10,c.dur*2,projectEnd()),0.1,()=>c.dur,v=>{c.dur=v;});
  const ng=document.createElement("div");ng.className="chips";
  const nlb=document.createElement("span");nlb.className="muted";nlb.textContent=T("nudge");ng.appendChild(nlb);
  [[-0.1,"−0.1s"],[0.1,"+0.1s"]].forEach(ar=>{const b=document.createElement("button");b.textContent=ar[1];b.style.minHeight="34px";
    b.onclick=()=>{c.start=Math.max(0,Math.round((c.start+ar[0])*100)/100);sortTrack(sc.tr);buildTabs();renderTimeline();drawPreview();saveProject();};ng.appendChild(b);});
  const sa=document.createElement("button");sa.textContent=T("splitAll");sa.style.minHeight="34px";
  sa.onclick=splitAllAtPlayhead;ng.appendChild(sa);
  body.appendChild(ng);
  if((c.kind==="video"||c.kind==="audio")&&m){
    sliderRow(body,T("inPoint"),0,Math.max(0.1,m.dur-0.3),0.1,()=>c.in,v=>{c.in=clamp(v,0,m.dur-0.3);c.dur=Math.min(c.dur,m.dur-c.in);});
    sliderRow(body,T("volume"),0,2,0.05,()=>c.volume,v=>{c.volume=v;c.props.volume=v;});
    const dkr=document.createElement("div");dkr.className="chips";
    const dkb=document.createElement("button");dkb.textContent=T("duck");if(c.duck)dkb.classList.add("on");
    dkb.title=T("duckHint");
    dkb.onclick=()=>{c.duck=!c.duck;buildTabs();saveProject(true);};
    dkr.appendChild(dkb);
    const dkh=document.createElement("span");dkh.className="muted";dkh.textContent=T("duckHint");
    dkr.appendChild(dkh);body.appendChild(dkr);
    if(c.kind==="audio"){
    const vRow=document.createElement("div");vRow.className="row";
    vRow.innerHTML="<label></label>";vRow.querySelector("label").textContent=T("voice");
    const vch=document.createElement("div");vch.className="chips";
    [["none","off"],["chipmunk","v_chipmunk"],["deep","v_deep"],["robot","v_robot"],["echo","v_echo"]].forEach(([k,tk])=>{
      const b=document.createElement("button");b.textContent=T(tk);
      if((c.voice||"none")===k)b.classList.add("on");
      b.onclick=()=>{c.voice=k;buildTabs();drawPreview();saveProject(true);};
      vch.appendChild(b);
    });
    vRow.appendChild(vch);body.appendChild(vRow);
    }
  }
  sliderRow(body,T("fadeIn"),0,5,0.1,()=>c.fadeIn,v=>{c.fadeIn=v;});
  sliderRow(body,T("fadeOut"),0,5,0.1,()=>c.fadeOut,v=>{c.fadeOut=v;});
  const mkTrans=(lk,prop)=>{
    const row=document.createElement("div");row.className="row";
    const lb=document.createElement("label");lb.textContent=T(lk);row.appendChild(lb);
    const sel=document.createElement("select");
    for(const k of["fade","slideL","slideR","slideU","slideD","zoom","wipe","spin","iris","blur","glitch","flip"]){
      const o=document.createElement("option");o.value=k;o.textContent=T("tr_"+k);sel.appendChild(o);}
    sel.value=c[prop]||"fade";
    sel.onchange=()=>{c[prop]=sel.value;drawPreview();saveProject();};
    row.appendChild(sel);body.appendChild(row);
  };
  mkTrans("transIn","transIn");mkTrans("transOut","transOut");
  if((c.kind==="video"||c.kind==="audio")&&m){
    sliderRow(body,T("speed"),0.25,3,0.05,()=>c.speed||1,v=>{c.speed=v;c.dur=Math.min(c.dur,Math.max(0.3,(m.dur-c.in)/v));});
    const spc=document.createElement("div");spc.className="chips";
    [0.5,1,1.5,2,3].forEach(v2=>{
      const b=document.createElement("button");b.textContent=v2+"×";b.style.minHeight="34px";
      if((c.speed||1)===v2)b.classList.add("on");
      b.onclick=()=>{c.speed=v2;c.dur=Math.min(c.dur,Math.max(0.3,(m.dur-c.in)/v2));buildTabs();renderTimeline();drawPreview();saveProject();};
      spc.appendChild(b);
    });
    body.appendChild(spc);
  }
  // blend + fit
  const blRow=document.createElement("div");blRow.className="row";
  blRow.innerHTML="<label></label>";
  blRow.querySelector("label").textContent=T("blend");
  const sel=document.createElement("select");
  for(const k of["normal","screen","overlay","multiply","lighten","darken","difference","color-dodge","color-burn","hard-light","soft-light","hue","saturation","color","luminosity"]){
    const o=document.createElement("option");o.value=k;o.textContent=T("blendModes")[k]||k;sel.appendChild(o);
  }
  sel.value=c.blend;sel.onchange=()=>{c.blend=sel.value;drawPreview();saveProject();};
  blRow.appendChild(sel);body.appendChild(blRow);
  if(c.kind==="video"||c.kind==="image"||c.kind==="design"){
    const mRow=document.createElement("div");mRow.className="row";
    mRow.innerHTML="<label></label>";mRow.querySelector("label").textContent=T("mask");
    const msel=document.createElement("select");
    for(const k of["none","circle","round"]){const o=document.createElement("option");o.value=k;o.textContent=T("mask_"+k);msel.appendChild(o);}
    msel.value=c.mask||"none";msel.onchange=()=>{c.mask=msel.value;drawPreview();saveProject();};
    mRow.appendChild(msel);body.appendChild(mRow);
  }
  if(c.kind==="image"){
    const kRow=document.createElement("div");kRow.className="row";
    kRow.innerHTML="<label></label>";kRow.querySelector("label").textContent=T("kenBurns");
    const ksel=document.createElement("select");
    for(const k of["none","zoomIn","zoomOut","panL","panR","panU","panD"]){const o=document.createElement("option");o.value=k;o.textContent=T("kb_"+k);ksel.appendChild(o);}
    ksel.value=c.kb||"none";ksel.onchange=()=>{c.kb=ksel.value;drawPreview();saveProject();};
    kRow.appendChild(ksel);body.appendChild(kRow);
  }
  if(c.kind!=="text"&&c.kind!=="audio"&&c.kind!=="shape"&&c.kind!=="design"){
    const fitRow=document.createElement("div");fitRow.className="row";
    fitRow.innerHTML="<label></label>";
    fitRow.querySelector("label").textContent=T("fit");
    const fs=document.createElement("select");
    [["fit",T("fit")],["fill",T("fill")],["blur",T("fitBlur")]].forEach(([k,n])=>{const o=document.createElement("option");o.value=k;o.textContent=n;fs.appendChild(o);});
    fs.value=c.fit;fs.onchange=()=>{c.fit=fs.value;drawPreview();saveProject();};
    fitRow.appendChild(fs);body.appendChild(fitRow);
    // photo polish: shadow, corners, border
    const phT=document.createElement("div");phT.className="muted";phT.textContent=T("photoTools");phT.style.marginTop="8px";body.appendChild(phT);
    const shRow=document.createElement("div");shRow.className="chips";
    const shB=document.createElement("button");shB.textContent=T("shadowOn");if(c.shadowOn)shB.classList.add("on");
    shB.onclick=()=>{c.shadowOn=!c.shadowOn;buildTabs();drawPreview();saveProject();};
    shRow.appendChild(shB);body.appendChild(shRow);
    if(c.shadowOn)sliderRow(body,T("shadowBlurLbl"),0,80,1,()=>c.shadowBlur==null?24:c.shadowBlur,v=>{c.shadowBlur=v;});
    sliderRow(body,T("corners"),0,40,1,()=>c.mask==="round"?(c.radius==null?12:c.radius):0,v=>{if(v>0){c.mask="round";c.radius=v;}else if(c.mask==="round")c.mask="none";});
    sliderRow(body,T("borderW"),0,24,1,()=>c.borderW||0,v=>{c.borderW=v;});
    if((c.borderW||0)>0){
      const bcRow=document.createElement("div");bcRow.className="row";
      const bc=document.createElement("input");bc.type="color";bc.value=c.borderColor||"#ffffff";
      bc.oninput=()=>{c.borderColor=bc.value;drawPreview();};bc.onchange=()=>saveProject();
      bcRow.appendChild(bc);body.appendChild(bcRow);
    }
    // crop
    const cr=document.createElement("div");cr.className="muted";cr.textContent=T("crop");cr.style.marginTop="8px";body.appendChild(cr);
    sliderRow(body,T("cropL"),0,45,1,()=>cropOf(c).x*100,v=>{const cr2=cropOf(c);cr2.x=v/100;cr2.w=Math.min(cr2.w,1-cr2.x);});
    sliderRow(body,T("cropR"),0,45,1,()=>(1-cropOf(c).x-cropOf(c).w)*100,v=>{const cr2=cropOf(c);cr2.w=1-cr2.x-v/100;});
    sliderRow(body,T("cropT"),0,45,1,()=>cropOf(c).y*100,v=>{const cr2=cropOf(c);cr2.y=v/100;cr2.h=Math.min(cr2.h,1-cr2.y);});
    sliderRow(body,T("cropB"),0,45,1,()=>(1-cropOf(c).y-cropOf(c).h)*100,v=>{const cr2=cropOf(c);cr2.h=1-cr2.y-v/100;});
    const fl=document.createElement("div");fl.className="chips";
    const fh=document.createElement("button");fh.textContent=T("flipH");if(c.flipX)fh.classList.add("on");
    fh.onclick=()=>{c.flipX=!c.flipX;buildTabs();drawPreview();saveProject();};
    const fv=document.createElement("button");fv.textContent=T("flipV");if(c.flipY)fv.classList.add("on");
    fv.onclick=()=>{c.flipY=!c.flipY;buildTabs();drawPreview();saveProject();};
    fl.appendChild(fh);fl.appendChild(fv);body.appendChild(fl);
    const ch2=c.chroma=c.chroma||{on:false,color:"#00ff00",tol:60,smooth:15};
    const crow=document.createElement("div");crow.className="chips";
    const tg=document.createElement("button");tg.textContent=T("chroma");if(ch2.on)tg.classList.add("on");
    tg.onclick=()=>{ch2.on=!ch2.on;buildTabs();drawPreview();saveProject();};
    const cpk=document.createElement("input");cpk.type="color";cpk.value=ch2.color;
    cpk.oninput=()=>{ch2.color=cpk.value;drawPreview();};cpk.onchange=()=>saveProject();
    crow.appendChild(tg);crow.appendChild(cpk);body.appendChild(crow);
    sliderRow(body,T("tolerance"),0,200,1,()=>ch2.tol,v=>ch2.tol=v);
    sliderRow(body,T("smoothing"),0,80,1,()=>ch2.smooth,v=>ch2.smooth=v);
  }
}
async function freezeFrame(){
  const sc=selClip();if(!sc){toast(T("t_needClip"));return;}
  const{tr,c}=sc;const m=S.media[c.mediaId];
  if(!m||c.kind!=="video")return;
  const lt=S.t-c.start;
  if(lt<=0.05||lt>=c.dur-0.05){toast(T("t_noKey"));return;}
  const mt=c.in+lt*(c.speed||1);
  await seekV(m.el,mt);
  const cv=document.createElement("canvas");cv.width=m.w;cv.height=m.h;
  cv.getContext("2d").drawImage(m.el,0,0,m.w,m.h);
  const blob=await new Promise(r=>cv.toBlob(r,"image/jpeg",0.92));
  if(!blob)return;
  const id="m"+uid();
  saveMediaBlob(id,blob);
  try{fileBytes[id]=await blob.arrayBuffer();}catch(e){}
  const url=URL.createObjectURL(blob);
  const img=new Image();img.src=url;
  await new Promise(r=>{img.onload=r;img.onerror=r;});
  S.media[id]={id,name:m.name+" ❄",type:"image",el:img,dur:3,w:m.w,h:m.h,thumb:null};
  makeThumb(S.media[id]);
  const right=JSON.parse(JSON.stringify(c));right.id=uid();
  right.in=c.in+lt*(c.speed||1);
  for(const p of["x","y","scale","rot","opacity","volume"]){
    const lk=(c.kf[p]||[]).filter(k=>k.t<lt);
    const rk=c.kf[p].filter(k=>k.t>=lt).map(k=>({t:k.t-lt,v:k.v}));
    c.kf[p]=lk;right.kf[p]=rk;
  }
  const od=c.dur;c.dur=lt;
  const fc=baseClip("image");fc.mediaId=id;fc.name=S.media[id].name;
  fc.start=S.t;fc.dur=2;
  right.start=S.t+2;right.dur=od-lt;
  fc.fit=c.fit;fc.crop=JSON.parse(JSON.stringify(cropOf(c)));
  fc.fx=JSON.parse(JSON.stringify(c.fx));
  tr.clips.push(right);tr.clips.push(fc);sortTrack(tr);
  S.sel={clipId:fc.id};
  toast(T("t_frozen"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
async function detachAudio(){
  const sc=selClip();if(!sc){toast(T("t_needClip"));return;}
  const{tr,c}=sc;const m=S.media[c.mediaId];
  if(!m||c.kind!=="video")return;
  const bytes=fileBytes[c.mediaId];if(!bytes){toast(T("noAudio"));return;}
  const id="m"+uid();
  const blob=new Blob([bytes]);
  saveMediaBlob(id,blob);
  fileBytes[id]=bytes;
  const url=URL.createObjectURL(blob);
  const au=new Audio();au.src=url;au.preload="auto";
  try{await new Promise((res,rej)=>{au.onloadedmetadata=res;au.onerror=rej;});}catch(e){toast(T("noAudio"));return;}
  let ad=au.duration;
  if(!isFinite(ad)||ad<=0){
    await new Promise(res=>{const h=()=>{au.removeEventListener("durationchange",h);res();};
      au.addEventListener("durationchange",h);au.currentTime=1e7;setTimeout(res,1500);});
    ad=au.duration;au.currentTime=0;
  }
  S.media[id]={id,name:m.name+" ♪",type:"audio",el:au,dur:isFinite(ad)&&ad>0?ad:m.dur,w:0,h:0,thumb:null};
  waveFor(S.media[id]);
  const ac=baseClip("audio");ac.mediaId=id;ac.name=S.media[id].name;
  ac.start=c.start;ac.dur=c.dur;ac.in=c.in;ac.speed=c.speed||1;
  let atr=S.tracks.find(t2=>t2!==tr&&t2.kind==="media"&&trackRoom(t2,ac.start,ac.dur));
  if(!atr)atr=newTrack("media");
  atr.clips.push(ac);sortTrack(atr);
  S.sel={clipId:ac.id};
  toast(T("t_detached"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function tabFx(body,sc){
  if(!sc)return;const c=sc.c;
  const pr=document.createElement("div");pr.className="chips";
  const plb2=document.createElement("span");plb2.className="muted";plb2.textContent=T("presets");pr.appendChild(plb2);
  const PRESETS={pr_vivid:{saturate:140,contrast:115},pr_cinema:{contrast:112,saturate:85,sepia:15,brightness:96},pr_bw:{grayscale:100},pr_warm:{sepia:35,saturate:120,brightness:106},pr_cold:{saturate:92,contrast:112,brightness:104},pr_faded:{contrast:78,brightness:110,saturate:70}};
  for(const k in PRESETS){
    const b=document.createElement("button");b.textContent=T(k);b.style.minHeight="34px";
    b.onclick=()=>{c.fx=Object.assign({brightness:100,contrast:100,saturate:100,grayscale:0,sepia:0,hue:0,blur:0,invert:0,pixelate:0,vignette:0},PRESETS[k]);buildTabs();drawPreview();saveProject(true);};
    pr.appendChild(b);
  }
  const rst=document.createElement("button");rst.textContent=T("resetFx");rst.style.minHeight="34px";
  rst.onclick=()=>{c.fx={brightness:100,contrast:100,saturate:100,grayscale:0,sepia:0,hue:0,blur:0,invert:0,pixelate:0,vignette:0};buildTabs();drawPreview();saveProject(true);};
  pr.appendChild(rst);
  body.appendChild(pr);
  sliderRow(body,T("brightness"),0,200,1,()=>c.fx.brightness,v=>c.fx.brightness=v);
  sliderRow(body,T("contrast"),0,200,1,()=>c.fx.contrast,v=>c.fx.contrast=v);
  sliderRow(body,T("saturate"),0,200,1,()=>c.fx.saturate,v=>c.fx.saturate=v);
  sliderRow(body,T("grayscale"),0,100,1,()=>c.fx.grayscale,v=>c.fx.grayscale=v);
  sliderRow(body,T("sepia"),0,100,1,()=>c.fx.sepia,v=>c.fx.sepia=v);
  sliderRow(body,T("hue"),0,360,1,()=>c.fx.hue,v=>c.fx.hue=v);
  sliderRow(body,T("blur"),0,20,0.5,()=>c.fx.blur,v=>c.fx.blur=v);
  sliderRow(body,T("invert"),0,100,1,()=>c.fx.invert,v=>c.fx.invert=v);
  sliderRow(body,T("pixelate"),0,30,1,()=>c.fx.pixelate||0,v=>c.fx.pixelate=v);
  sliderRow(body,T("vignette"),0,100,1,()=>c.fx.vignette||0,v=>c.fx.vignette=v);
  sliderRow(body,T("temperature"),-100,100,1,()=>c.fx.temp||0,v=>c.fx.temp=v);
  sliderRow(body,T("tint"),-100,100,1,()=>c.fx.tint||0,v=>c.fx.tint=v);
}
const ANIM_PROPS=[["x",0,100,.5,v=>v*100,v=>v/100],["y",0,100,.5,v=>v*100,v=>v/100],
  ["scale",5,400,1,v=>v*100,v=>v/100],["rot",-180,180,1,v=>v,v=>v],["opacity",0,100,1,v=>v*100,v=>v/100],
  ["volume",0,200,1,v=>v*100,v=>v/100]];
const PROP_LABEL={x:"posX",y:"posY",scale:"scale",rot:"rotation",opacity:"opacity",volume:"volume"};
function tabAnim(body,sc){
  if(!sc)return;const c=sc.c;
  const mrow=document.createElement("div");mrow.className="row";
  mrow.innerHTML="<label></label>";mrow.querySelector("label").textContent=T("motion");
  const msel=document.createElement("select");
  for(const k of["none","shake","pulse","float","wobble","bounceIn","spinIn"]){
    const o=document.createElement("option");o.value=k;o.textContent=T("mo_"+k);msel.appendChild(o);}
  msel.value=c.motion||"none";msel.onchange=()=>{c.motion=msel.value;drawPreview();saveProject();};
  mrow.appendChild(msel);body.appendChild(mrow);
  const erow=document.createElement("div");erow.className="row";
  erow.innerHTML="<label></label>";erow.querySelector("label").textContent=T("easing");
  const esel=document.createElement("select");
  for(const k of["linear","easeIn","easeOut","easeInOut"]){
    const o=document.createElement("option");o.value=k;o.textContent=T("ea_"+k);esel.appendChild(o);}
  esel.value=c.kfEase||"linear";esel.onchange=()=>{c.kfEase=esel.value==="linear"?null:esel.value;drawPreview();saveProject();};
  erow.appendChild(esel);body.appendChild(erow);
  const hint=document.createElement("div");hint.className="muted";hint.textContent=T("animHint");
  body.appendChild(hint);
  const holder=document.createElement("div");holder.id="animRows";body.appendChild(holder);
  buildAnimRows(holder,c);
}
function buildAnimRows(holder,c){
  holder.innerHTML="";
  const lt=clamp(S.t-c.start,0,c.dur);
  for(const [p,min,max,step,toUI,fromUI] of ANIM_PROPS){
    if(p==="volume"&&c.kind!=="video"&&c.kind!=="audio")continue;
    const row=document.createElement("div");row.className="row";
    const kb=document.createElement("button");kb.style.flex="0 0 44px";kb.style.minHeight="36px";
    const hasKey=(c.kf[p]=c.kf[p]||[]).some(k=>Math.abs(k.t-lt)<0.02);
    kb.textContent="◆";kb.title=T("addKey");
    if(hasKey)kb.classList.add("on");
    kb.onclick=()=>{
      if(kfDelAt(c,p,lt))toast(T("kfDel"));
      else{kfSet(c,p,lt,kfVal(c,p,lt));toast(T("kfSet"));}
      buildAnimRows(holder,c);renderTimeline();saveProject();
    };
    row.appendChild(kb);
    const lb=document.createElement("label");lb.style.flex="0 0 74px";lb.textContent=T(PROP_LABEL[p]);row.appendChild(lb);
    const cur=kfVal(c,p,lt);
    const inp=document.createElement("input");inp.type="range";inp.min=min;inp.max=max;inp.step=step;inp.value=toUI(cur);
    const val=document.createElement("div");val.className="val";val.textContent=Math.round(toUI(cur));
    inp.oninput=()=>{const v=fromUI(parseFloat(inp.value));val.textContent=inp.value;
      if(c.kf[p].length)kfSet(c,p,lt,v);else{c.props[p]=v;if(p==="volume")c.volume=v;}drawPreview();};
    inp.onchange=()=>{renderTimeline();saveProject();};
    row.appendChild(inp);row.appendChild(val);
    holder.appendChild(row);
    if(c.kf[p].length){
      const cnt=document.createElement("div");cnt.className="muted";
      cnt.style.margin="-4px 0 6px 54px";cnt.style.fontSize="10px";
      cnt.textContent=c.kf[p].length+" "+T("keys");
      holder.appendChild(cnt);
    }
  }
}
function refreshAnimRows(){const h=$("animRows");const sc=selClip();if(h&&sc)buildAnimRows(h,sc.c);}
function tabText(body,sc){
  if(!sc)return;const c=sc.c,tx=c.text;
  const ta=document.createElement("textarea");ta.rows=2;ta.value=tx.str;
  ta.oninput=()=>{tx.str=ta.value;c.name=tx.str.slice(0,18);drawPreview();};
  ta.onchange=()=>{renderTimeline();saveProject();};
  body.appendChild(ta);
  const emr=document.createElement("div");emr.className="chips";
  const eml=document.createElement("span");eml.className="muted";eml.textContent=T("emojis");emr.appendChild(eml);
  "😀 😂 😍 🔥 ❤️ 👍 🎉 ⭐ 💯 ✨ 🎵 🎬 📸 💪 🌙 ⚡".split(" ").forEach(e2=>{
    const b=document.createElement("button");b.textContent=e2;b.style.minHeight="34px";
    b.onclick=()=>{ta.value+=e2;tx.str=ta.value;c.name=tx.str.slice(0,18);drawPreview();saveProject();};
    emr.appendChild(b);
  });
  body.appendChild(emr);
  const tpre=document.createElement("div");tpre.className="chips";
  const TPRE={
    tp_neon:{color:"#8ff7ff",bg:null,shadowColor:"#ff2d95",shadowBlur:28,outline:null,outlineW:0,weight:"800"},
    tp_minimal:{color:"#ffffff",bg:null,shadowColor:"rgba(0,0,0,0)",shadowBlur:0,outline:null,outlineW:0,weight:"400"},
    tp_shadow:{color:"#ffffff",bg:null,shadowColor:"rgba(0,0,0,.9)",shadowBlur:18,outline:null,outlineW:0,weight:"800"},
    tp_outline:{color:"#ffffff",bg:null,shadowColor:"rgba(0,0,0,0)",shadowBlur:0,outline:"#ff2d95",outlineW:3,weight:"800"},
    tp_box:{color:"#ffffff",bg:"#ff2d95",shadowColor:"rgba(0,0,0,.55)",shadowBlur:12,outline:null,outlineW:0,weight:"700"}
  };
  for(const k in TPRE){const b=document.createElement("button");b.textContent=T(k);b.style.minHeight="34px";
    b.onclick=()=>{Object.assign(tx,TPRE[k]);buildTabs();drawPreview();saveProject();};tpre.appendChild(b);}
  body.appendChild(tpre);
  sliderRow(body,T("fontSize"),12,240,1,()=>tx.size,v=>tx.size=v);
  const gr=document.createElement("div");gr.className="chips";
  const glab=document.createElement("span");glab.className="muted";glab.textContent=T("gradient");gr.appendChild(glab);
  const GPRE={g_off:null,g_aurora:["#ff2d95","#ff8a3d"],g_sunset:["#ff5470","#ffb454"],g_gold:["#f6d365","#b8860b"],g_ice:["#4facfe","#00f2fe"]};
  for(const k in GPRE){const b=document.createElement("button");b.textContent=T(k);b.style.minHeight="34px";
    if((tx.grad||null)===GPRE[k]||(GPRE[k]&&tx.grad&&tx.grad[0]===GPRE[k][0]))b.classList.add("on");
    b.onclick=()=>{tx.grad=GPRE[k]?[...GPRE[k]]:null;buildTabs();drawPreview();saveProject();};gr.appendChild(b);}
  body.appendChild(gr);
  const cr=document.createElement("div");cr.className="row";
  cr.innerHTML="<label></label>";cr.querySelector("label").textContent=T("color");
  const ci=document.createElement("input");ci.type="color";ci.value=tx.color;
  ci.oninput=()=>{tx.color=ci.value;drawPreview();};ci.onchange=saveProject;
  cr.appendChild(ci);
  const bl2=document.createElement("label");bl2.textContent=T("bg");bl2.style.flex="0 0 60px";cr.appendChild(bl2);
  const bi=document.createElement("input");bi.type="color";bi.value=tx.bg||"#000000";
  bi.oninput=()=>{tx.bg=bi.value;drawPreview();};bi.onchange=saveProject;
  cr.appendChild(bi);
  const nb=document.createElement("button");nb.textContent=T("noBg");nb.style.minHeight="36px";
  nb.onclick=()=>{tx.bg=null;drawPreview();saveProject();};
  cr.appendChild(nb);body.appendChild(cr);
  const fr=document.createElement("div");fr.className="row";
  fr.innerHTML="<label></label>";fr.querySelector("label").textContent=T("font");
  const fs=document.createElement("select");
  [["Inter, system-ui, sans-serif","Sans"],["Georgia, 'Times New Roman', serif","Serif"],
   ["'Courier New', monospace","Mono"],["'Noto Kufi Arabic', system-ui, sans-serif","Arabic"],
   ["Impact, system-ui, sans-serif","Impact"]]
   .concat(GFONTS.map(f=>["'"+f+"', system-ui, sans-serif","✦ "+f])).forEach(([v,n])=>{
    const o=document.createElement("option");o.value=v;o.textContent=n;fs.appendChild(o);});
  fs.value=tx.font;fs.onchange=()=>{tx.font=fs.value;drawPreview();saveProject();ensureFont(fs.value).then(()=>drawPreview());};
  fr.appendChild(fs);body.appendChild(fr);
  const ar2=document.createElement("div");ar2.className="chips";
  [["alignL","left"],["alignC","center"],["alignR","right"]].forEach(([k,v])=>{
    const b=document.createElement("button");b.textContent=T(k);
    if(tx.align===v)b.classList.add("on");
    b.onclick=()=>{tx.align=v;buildTabs();drawPreview();saveProject();};
    ar2.appendChild(b);
  });
  body.appendChild(ar2);
  const taRow=document.createElement("div");taRow.className="row";
  taRow.innerHTML="<label></label>";taRow.querySelector("label").textContent=T("textAnim");
  const tas=document.createElement("select");
  for(const k of["none","typewriter","fadeUp","pop","slideL","zoomIn","spinIn","blurUp"]){const o=document.createElement("option");o.value=k;o.textContent=T("tan_"+k);tas.appendChild(o);}
  tas.value=c.textAnim||"none";tas.onchange=()=>{c.textAnim=tas.value;drawPreview();saveProject();};
  taRow.appendChild(tas);body.appendChild(taRow);
  sliderRow(body,T("spacing"),0,20,0.5,()=>tx.spacing||0,v=>tx.spacing=v);
  sliderRow(body,T("curve"),0,100,1,()=>tx.curve||0,v=>tx.curve=v);
  sliderRow(body,T("lineH"),0.8,2.2,0.05,()=>tx.lineH||1.25,v=>tx.lineH=v);
  sliderRow(body,T("shadowBlurLbl"),0,40,1,()=>tx.shadowBlur==null?12:tx.shadowBlur,v=>tx.shadowBlur=v);
  const orow=document.createElement("div");orow.className="row";
  orow.innerHTML="<label></label>";orow.querySelector("label").textContent=T("outline");
  const oi=document.createElement("input");oi.type="color";oi.value=tx.outline||"#000000";
  oi.oninput=()=>{tx.outline=oi.value;drawPreview();};oi.onchange=()=>saveProject();
  orow.appendChild(oi);body.appendChild(orow);
  sliderRow(body,T("ow"),0,20,0.5,()=>tx.outlineW||0,v=>tx.outlineW=v);
}
function tabShape(body,sc){
  if(!sc)return;const c=sc.c;const sh=c.shape=c.shape||{type:"star",color:"#ff2d95",size:220,filled:true};
  const tr2=document.createElement("div");tr2.className="chips";
  for(const k of["rect","circle","star","arrow","heart","triangle","line","bubble"]){
    const b=document.createElement("button");b.textContent=T("sh_"+k);
    if(sh.type===k)b.classList.add("on");
    b.onclick=()=>{sh.type=k;buildTabs();drawPreview();saveProject();};
    tr2.appendChild(b);
  }
  body.appendChild(tr2);
  const crow=document.createElement("div");crow.className="row";
  const cl=document.createElement("label");cl.textContent=T("color");crow.appendChild(cl);
  const ci=document.createElement("input");ci.type="color";ci.value=sh.color;
  ci.oninput=()=>{sh.color=ci.value;drawPreview();};ci.onchange=()=>saveProject();
  crow.appendChild(ci);
  const fb=document.createElement("button");fb.textContent=T("shFilled");if(sh.filled)fb.classList.add("on");
  fb.onclick=()=>{sh.filled=!sh.filled;buildTabs();drawPreview();saveProject();};
  crow.appendChild(fb);body.appendChild(crow);
  const sgr=document.createElement("div");sgr.className="chips";
  const slab=document.createElement("span");slab.className="muted";slab.textContent=T("gradient");sgr.appendChild(slab);
  const SGPRE={g_off:null,g_aurora:["#ff2d95","#ff8a3d"],g_sunset:["#ff5470","#ffb454"],g_gold:["#f6d365","#b8860b"],g_ice:["#4facfe","#00f2fe"]};
  for(const k in SGPRE){const b=document.createElement("button");b.textContent=T(k);b.style.minHeight="34px";
    if((sh.grad||null)===SGPRE[k]||(SGPRE[k]&&sh.grad&&sh.grad[0]===SGPRE[k][0]))b.classList.add("on");
    b.onclick=()=>{sh.grad=SGPRE[k]?[...SGPRE[k]]:null;buildTabs();drawPreview();saveProject();};sgr.appendChild(b);}
  body.appendChild(sgr);
  sliderRow(body,T("shSize"),40,600,5,()=>sh.size,v=>sh.size=v);
}
function tabCaptions(body){
  const hint=document.createElement("div");hint.className="muted";hint.textContent=T("capHint");body.appendChild(hint);
  const ta=document.createElement("textarea");ta.rows=5;ta.id="capIn";body.appendChild(ta);
  const row=document.createElement("div");row.className="row";
  const lb=document.createElement("label");lb.textContent=T("capPer");row.appendChild(lb);
  const inp=document.createElement("input");inp.type="range";inp.min=0.5;inp.max=6;inp.step=0.5;inp.value=2;
  const val=document.createElement("div");val.className="val";val.textContent="2";
  inp.oninput=()=>{val.textContent=inp.value;};
  row.appendChild(inp);row.appendChild(val);body.appendChild(row);
  const b=document.createElement("button");b.className="accent";b.textContent=T("capAdd");
  b.onclick=()=>{
    const cues=parseCaptions(ta.value,parseFloat(inp.value)||2);
    if(!cues.length){toast(T("capNone"));return;}
    const tr=newTrack("text");tr.label="CC";
    for(const q of cues){
      const c=baseClip("text");c.name=q.str.slice(0,18);c.start=q.start;c.dur=q.dur;
      c.props.y=0.86;
      c.text.str=q.str;c.text.size=46;c.text.bg="rgba(0,0,0,0.55)";c.text.align="center";
      tr.clips.push(c);
    }
    sortTrack(tr);S.sel={clipId:tr.clips[0].id};
    toast(T("capAdded"));renderTimeline();buildTabs();drawPreview();saveProject(true);
  };
  body.appendChild(b);
}
$("fileIn").addEventListener("change",e=>{importFiles([...e.target.files]);e.target.value="";});
</script>
