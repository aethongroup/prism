<script>
"use strict";
/* ---------- Render engine (preview + export share this) ---------- */
const pv=$("preview"),pctx=pv.getContext("2d");
function duckFactor(c,t){
  if(t==null)return 1;
  for(const tr of S.tracks)for(const d of tr.clips){
    if(d===c||!d.duck)continue;
    if((d.kind==="video"||d.kind==="audio")&&t>=d.start&&t<d.start+d.dur)return 0.25;
  }
  return 1;
}
const clipVol=(c,t)=>S.vo?0:clamp(kfVal(c,"volume",Math.max(0,t-c.start)),0,1)*duckFactor(c,t);
function filterStr(fx){
  const p=[];
  if(fx.brightness!==100)p.push("brightness("+(fx.brightness/100)+")");
  if(fx.contrast!==100)p.push("contrast("+(fx.contrast/100)+")");
  if(fx.saturate!==100)p.push("saturate("+(fx.saturate/100)+")");
  if(fx.grayscale)p.push("grayscale("+(fx.grayscale/100)+")");
  if(fx.sepia)p.push("sepia("+(fx.sepia/100)+")");
  if(fx.hue)p.push("hue-rotate("+fx.hue+"deg)");
  if(fx.blur)p.push("blur("+fx.blur+"px)");
  if(fx.invert)p.push("invert("+(fx.invert/100)+")");
  return p.length?p.join(" "):"none";
}
function clipAlpha(c,lt){
  let a=kfVal(c,"opacity",lt);
  if(c.fadeIn>0&&lt<c.fadeIn)a*=lt/c.fadeIn;
  if(c.fadeOut>0&&c.dur-lt<c.fadeOut)a*=(c.dur-lt)/c.fadeOut;
  return clamp(a,0,1);
}
function drawClip(ctx,c,t,W,H,xa){
  const lt=t-c.start;
  const alpha=clipAlpha(c,lt)*(xa==null?1:xa);
  if(alpha<=0.001)return;
  const x=kfVal(c,"x",lt)*W,y=kfVal(c,"y",lt)*H;
  let sc=kfVal(c,"scale",lt),rot=kfVal(c,"rot",lt)*Math.PI/180;
  // transitions (in/out motion), fade handled by clipAlpha
  const pin=c.fadeIn>0?clamp(lt/c.fadeIn,0,1):1;
  const pout=c.fadeOut>0?clamp((c.dur-lt)/c.fadeOut,0,1):1;
  let ox=0,oy=0,wipe=-1,iris=-1,flipS=1,blurT=0;
  const appT=(type,p)=>{
    if(p>=1||!type||type==="fade")return;
    const q=1-p;
    if(type==="slideL")ox=-q*0.4*W;else if(type==="slideR")ox=q*0.4*W;
    else if(type==="slideU")oy=-q*0.4*H;else if(type==="slideD")oy=q*0.4*H;
    else if(type==="zoom")sc*=Math.max(0.05,1-q*0.6);
    else if(type==="spin")rot-=q*Math.PI/2;
    else if(type==="wipe")wipe=Math.max(wipe,p);
    else if(type==="iris")iris=Math.max(iris,p);
    else if(type==="flip")flipS=Math.min(flipS,Math.max(0.02,Math.sin(p*Math.PI/2)));
    else if(type==="blur")blurT=Math.max(blurT,q*14);
    else if(type==="glitch"){ox+=Math.sin(lt*91.7)*20*q;oy+=Math.cos(lt*77.3)*9*q;}
  };
  appT(c.transIn||"fade",pin);appT(c.transOut||"fade",pout);
  const mo=c.motion||"none";
  if(mo==="shake"){const d=Math.min(1,lt*3);ox+=Math.sin(lt*40)*7*d;oy+=Math.cos(lt*33)*5*d;}
  else if(mo==="pulse"){sc*=1+0.05*Math.sin(lt*6);}
  else if(mo==="float"){oy+=Math.sin(lt*2)*H*0.015;}
  else if(mo==="wobble"){rot+=Math.sin(lt*5)*0.06;}
  else if(mo==="bounceIn"){const p=clamp(lt/0.6,0,1);const s2=1+2.70158*Math.pow(p-1,3)+1.70158*Math.pow(p-1,2);sc*=Math.max(0.01,s2);}
  else if(mo==="spinIn"){const p=clamp(lt/0.7,0,1);rot-=(1-p)*Math.PI;sc*=Math.max(0.05,p);}
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.globalCompositeOperation=c.blend==="normal"?"source-over":c.blend;
  ctx.translate(x+ox,y+oy);ctx.rotate(rot);
  if(wipe>=0){ctx.beginPath();ctx.rect(-2*W,-2*H,4*W*wipe,4*H);ctx.clip();}
  if(iris>=0){ctx.beginPath();ctx.arc(0,0,Math.hypot(W,H)*0.7*Math.max(0.001,iris),0,7);ctx.clip();}
  ctx.scale(sc*flipS*(c.flipX?-1:1),sc*(c.flipY?-1:1));
  if(c.kind==="text"){
    let tx=c.text;
    const ta=c.textAnim||"none";
    if(ta!=="none"){
      const p=clamp(lt/Math.min(c.dur*0.6,1.2),0,1);
      if(ta==="typewriter"){
        const full=String(tx.str);const n=Math.max(0,Math.ceil(full.length*clamp(lt/(c.dur*0.7),0,1)));
        tx=Object.assign({},tx,{str:full.slice(0,n)});
      }else if(ta==="fadeUp"){ctx.globalAlpha*=p;ctx.translate(0,(1-p)*40);
      }else if(ta==="pop"){const s2=1+2.70158*Math.pow(p-1,3)+1.70158*Math.pow(p-1,2);ctx.scale(Math.max(0.01,s2),Math.max(0.01,s2));
      }else if(ta==="slideL"){ctx.globalAlpha*=p;ctx.translate(-(1-p)*W*0.3,0);
      }else if(ta==="zoomIn"){ctx.globalAlpha*=p;const s2=Math.max(0.05,p);ctx.scale(s2,s2);
      }else if(ta==="spinIn"){ctx.globalAlpha*=p;ctx.rotate((1-p)*Math.PI/2);
      }else if(ta==="blurUp"){ctx.globalAlpha*=p;try{ctx.filter="blur("+((1-p)*8)+"px)";}catch(e){}ctx.translate(0,(1-p)*20);}
    }
    ctx.font=tx.weight+" "+tx.size+"px "+tx.font;
    try{ctx.letterSpacing=(tx.spacing||0)+"px";}catch(e){}
    ctx.textAlign=tx.align;ctx.textBaseline="middle";
    const lines=String(tx.str).split("\n");
    const lh=tx.size*(tx.lineH||1.25),total=lh*lines.length;
    if(tx.bg){
      let mw=0;for(const ln of lines)mw=Math.max(mw,ctx.measureText(ln).width);
      ctx.fillStyle=tx.bg;
      const bx=tx.align==="center"?-mw/2-18:tx.align==="left"?-18:-mw-18;
      roundRect(ctx,bx,-total/2-12,mw+36,total+24,14);ctx.fill();
    }
    if(tx.grad&&tx.grad.length===2){
      let gw=0;for(const ln of lines)gw=Math.max(gw,ctx.measureText(ln).width);
      const lg=ctx.createLinearGradient(-gw/2,0,gw/2,0);
      lg.addColorStop(0,tx.grad[0]);lg.addColorStop(1,tx.grad[1]);
      ctx.fillStyle=lg;
    }else ctx.fillStyle=tx.color;
    ctx.shadowColor=tx.shadowColor||"rgba(0,0,0,.55)";
    ctx.shadowBlur=tx.shadowBlur==null?tx.size*0.12:tx.shadowBlur;
    ctx.shadowOffsetY=2;
    if((tx.curve||0)>0&&lines.length===1){
      const str=lines[0];
      ctx.textAlign="left";
      const ws=[];let tw=0;
      for(const ch of str){const w=ctx.measureText(ch).width+(tx.spacing||0);ws.push(w);tw+=w;}
      const R=Math.max(80,tw*2.5/(tx.curve/100*2+0.05));
      let x=-tw/2;
      for(let i=0;i<str.length;i++){
        const w=ws[i];const ang=(x+w/2)/R;
        ctx.save();ctx.rotate(ang);
        if((tx.outlineW||0)>0){ctx.lineWidth=tx.outlineW;ctx.strokeStyle=tx.outline||"#000";ctx.lineJoin="round";ctx.strokeText(str[i],-w/2,-R);}
        ctx.fillText(str[i],-w/2,-R);
        ctx.restore();x+=w;
      }
    }else lines.forEach((ln,i)=>{
      const yy=-total/2+lh*i+lh/2;
      if((tx.outlineW||0)>0){ctx.lineWidth=tx.outlineW;ctx.strokeStyle=tx.outline||"#000";ctx.lineJoin="round";ctx.strokeText(ln,0,yy);}
      ctx.fillText(ln,0,yy);
    });
    try{ctx.letterSpacing="0px";}catch(e){}
  }else if(c.kind==="shape"){
    drawShape(ctx,c);
  }else if(c.kind==="design"){
    ensureDesign(c);
    if(!c.design.cv){ctx.restore();return;}
    ctx.filter=blurT>0?((filterStr(c.fx)==="none"?"":filterStr(c.fx)+" ")+"blur("+blurT.toFixed(1)+"px)"):filterStr(c.fx);
    maskPath(ctx,c,W,H);
    ctx.drawImage(c.design.cv,-W/2,-H/2,W,H);
    ctx.filter="none";
  }else{
    const m=S.media[c.mediaId];if(!m||!m.w){ctx.restore();return;}
    const cw=Math.max(2,m.w*cropOf(c).w),ch=Math.max(2,m.h*cropOf(c).h);
    const cr=cropOf(c);
    let src=m.el,sx=m.w*cr.x,sy=m.h*cr.y,sw=m.w*cr.w,sh=m.h*cr.h;
    if(c.chroma&&c.chroma.on){
      const keyed=chromaFrame(m,sx,sy,sw,sh,c.chroma);
      if(keyed){src=keyed;sx=0;sy=0;sw=keyed.width;sh=keyed.height;}
    }
    const pxl=c.fx.pixelate||0;
    if(pxl>0){
      const tiny=pixelateFrame(src,sx,sy,sw,sh,pxl);
      if(tiny){src=tiny;sx=0;sy=0;sw=tiny.width;sh=tiny.height;}
    }
    if(c.fit==="blur"){
      ctx.save();
      const bf=Math.max(W/cw,H/ch);
      ctx.filter="blur(24px) brightness(.55) saturate(1.35)";
      ctx.scale(bf,bf);
      ctx.drawImage(src,sx,sy,sw,sh,-cw/2,-ch/2,cw,ch);
      ctx.restore();
      if(pxl>0)ctx.imageSmoothingEnabled=false;
    }
    const base=c.fit==="fill"?Math.max(W/cw,H/ch):Math.min(W/cw,H/ch);
    ctx.scale(base,base);
    if(c.kb&&c.kb!=="none"){
      const p=c.dur>0?clamp(lt/c.dur,0,1):0;
      let ks=1,kox=0,koy=0;
      if(c.kb==="zoomIn")ks=1+0.15*p;
      else if(c.kb==="zoomOut")ks=1.15-0.15*p;
      else if(c.kb==="panL"){ks=1.12;kox=(0.5-p)*0.08*cw;}
      else if(c.kb==="panR"){ks=1.12;kox=(p-0.5)*0.08*cw;}
      else if(c.kb==="panU"){ks=1.12;koy=(0.5-p)*0.08*ch;}
      else if(c.kb==="panD"){ks=1.12;koy=(p-0.5)*0.08*ch;}
      ctx.translate(kox,koy);ctx.scale(ks,ks);
    }
    ctx.filter=blurT>0?((filterStr(c.fx)==="none"?"":filterStr(c.fx)+" ")+"blur("+blurT.toFixed(1)+"px)"):filterStr(c.fx);
    maskPath(ctx,c,cw,ch);
    if(c.shadowOn){ctx.shadowColor="rgba(0,0,0,.6)";ctx.shadowBlur=c.shadowBlur==null?24:c.shadowBlur;ctx.shadowOffsetY=6;}
    ctx.drawImage(src,sx,sy,sw,sh,-cw/2,-ch/2,cw,ch);
    ctx.shadowColor="rgba(0,0,0,0)";ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    if((c.borderW||0)>0){
      ctx.lineWidth=c.borderW;ctx.strokeStyle=c.borderColor||"#fff";ctx.lineJoin="round";
      if(c.mask==="circle"){ctx.beginPath();ctx.arc(0,0,Math.min(cw,ch)/2-c.borderW/2,0,7);ctx.stroke();}
      else if(c.mask==="round"){ctx.beginPath();roundRect(ctx,-cw/2+c.borderW/2,-ch/2+c.borderW/2,cw-c.borderW,ch-c.borderW,Math.max(0,Math.min(cw,ch)*(c.radius==null?12:c.radius)/100-c.borderW/2));ctx.stroke();}
      else ctx.strokeRect(-cw/2+c.borderW/2,-ch/2+c.borderW/2,cw-c.borderW,ch-c.borderW);
    }
    ctx.imageSmoothingEnabled=true;
    if((c.fx.vignette||0)>0){
      const vg=ctx.createRadialGradient(0,0,Math.min(cw,ch)*0.35,0,0,Math.max(cw,ch)*0.72);
      vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,"+(c.fx.vignette/100*0.85)+")");
      ctx.fillStyle=vg;ctx.fillRect(-cw/2,-ch/2,cw,ch);
    }
    const tmp=c.fx.temp||0,tnt=c.fx.tint||0;
    if(tmp||tnt){
      ctx.globalCompositeOperation="overlay";
      if(tmp>0){ctx.fillStyle="rgba(255,132,0,"+(tmp/100*0.4)+")";ctx.fillRect(-cw/2,-ch/2,cw,ch);}
      else if(tmp<0){ctx.fillStyle="rgba(70,130,255,"+(-tmp/100*0.4)+")";ctx.fillRect(-cw/2,-ch/2,cw,ch);}
      if(tnt>0){ctx.fillStyle="rgba(255,0,220,"+(tnt/100*0.3)+")";ctx.fillRect(-cw/2,-ch/2,cw,ch);}
      else if(tnt<0){ctx.fillStyle="rgba(0,230,140,"+(-tnt/100*0.3)+")";ctx.fillRect(-cw/2,-ch/2,cw,ch);}
      ctx.globalCompositeOperation="source-over";
    }
    ctx.filter="none";
  }
  ctx.restore();
}
function drawShape(ctx,c){
  const sh=c.shape||{type:"star",color:"#ff2d95",size:220,filled:true};
  const s=sh.size||220;
  let scol=sh.color;
  if(sh.grad&&sh.grad.length===2){const lg=ctx.createLinearGradient(-s/2,0,s/2,0);lg.addColorStop(0,sh.grad[0]);lg.addColorStop(1,sh.grad[1]);scol=lg;}
  ctx.fillStyle=scol;ctx.strokeStyle=scol;ctx.lineWidth=Math.max(4,s*0.07);
  ctx.shadowColor="rgba(0,0,0,.5)";ctx.shadowBlur=s*0.08;
  ctx.beginPath();
  if(sh.type==="rect")roundRect(ctx,-s/2,-s/2,s,s,s*0.16);
  else if(sh.type==="circle")ctx.arc(0,0,s/2,0,7);
  else if(sh.type==="arrow"){ctx.moveTo(-s/2,-s*0.15);ctx.lineTo(s*0.1,-s*0.15);ctx.lineTo(s*0.1,-s*0.35);ctx.lineTo(s/2,0);ctx.lineTo(s*0.1,s*0.35);ctx.lineTo(s*0.1,s*0.15);ctx.lineTo(-s/2,s*0.15);ctx.closePath();}
  else if(sh.type==="heart"){const u=s/2;ctx.moveTo(0,u*0.9);ctx.bezierCurveTo(-u*1.3,0,-u*0.7,-u,0,-u*0.35);ctx.bezierCurveTo(u*0.7,-u,u*1.3,0,0,u*0.9);ctx.closePath();}
  else if(sh.type==="triangle"){ctx.moveTo(0,-s/2);ctx.lineTo(s/2,s/2);ctx.lineTo(-s/2,s/2);ctx.closePath();}
  else if(sh.type==="line"){roundRect(ctx,-s/2,-s*0.055,s,s*0.11,s*0.05);}
  else if(sh.type==="bubble"){roundRect(ctx,-s/2,-s*0.32,s,s*0.6,s*0.16);
    ctx.moveTo(-s*0.08,s*0.28);ctx.lineTo(-s*0.24,s*0.52);ctx.lineTo(s*0.04,s*0.28);ctx.closePath();}
  else{for(let k=0;k<10;k++){const r=k%2?s*0.2:s*0.5;const a=-Math.PI/2+k*Math.PI/5;
    const px=Math.cos(a)*r,py=Math.sin(a)*r;if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.closePath();}
  if(sh.filled)ctx.fill();else ctx.stroke();
}
function maskPath(ctx,c,w,h){
  if(!c.mask||c.mask==="none")return;
  ctx.beginPath();
  if(c.mask==="circle")ctx.arc(0,0,Math.min(w,h)/2,0,7);
  else if(c.mask==="round")roundRect(ctx,-w/2,-h/2,w,h,Math.min(w,h)*(c.radius==null?12:c.radius)/100);
  ctx.clip();
}
function ensureDesign(c){
  if(!c.design)c.design={strokes:[]};
  if(!c.design.cv||typeof c.design.cv.getContext!=="function"){
    const cv=document.createElement("canvas");cv.width=S.W;cv.height=S.H;
    c.design.cv=cv;redrawDesign(c);
  }
}
function drawStroke(dctx,st,lastOnly){
  const pts=st.pts;if(!pts||!pts.length)return;
  dctx.save();
  dctx.globalCompositeOperation=st.t==="eraser"?"destination-out":"source-over";
  dctx.strokeStyle=st.color;dctx.fillStyle=st.color;
  dctx.globalAlpha=st.opacity==null?1:st.opacity;
  dctx.lineWidth=st.size;dctx.lineCap="round";dctx.lineJoin="round";
  const from=lastOnly?Math.max(0,pts.length-2):0;
  if(pts.length===1){dctx.beginPath();dctx.arc(pts[0][0],pts[0][1],st.size/2,0,7);dctx.fill();}
  else{dctx.beginPath();dctx.moveTo(pts[from][0],pts[from][1]);
    for(let i=from+1;i<pts.length;i++)dctx.lineTo(pts[i][0],pts[i][1]);dctx.stroke();}
  dctx.restore();
}
function redrawDesign(c){
  const cv=c.design&&c.design.cv;if(!cv)return;
  const dctx=cv.getContext("2d");
  dctx.clearRect(0,0,cv.width,cv.height);
  for(const st of(c.design.strokes||[]))drawStroke(dctx,st,false);
}
let _scr=null,_sctx=null;
function hexRgb(hx){const n=parseInt(hx.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function chromaFrame(m,sx,sy,sw,sh,ch){
  const r=Math.min(1,960/sw);
  const pw=Math.max(2,Math.round(sw*r)),ph=Math.max(2,Math.round(sh*r));
  if(!_scr){_scr=document.createElement("canvas");_sctx=_scr.getContext("2d",{willReadFrequently:true});}
  if(_scr.width!==pw||_scr.height!==ph){_scr.width=pw;_scr.height=ph;}
  try{_sctx.drawImage(m.el,sx,sy,sw,sh,0,0,pw,ph);}catch(e){return null;}
  const id=_sctx.getImageData(0,0,pw,ph);const d=id.data;
  const[kr,kg,kb]=hexRgb(ch.color);const tol=ch.tol,sm=Math.max(1,ch.smooth);
  for(let i=0;i<d.length;i+=4){
    const dr=d[i]-kr,dg=d[i+1]-kg,db=d[i+2]-kb;
    const dist=Math.sqrt(dr*dr+dg*dg+db*db);
    if(dist<tol)d[i+3]=0;
    else if(dist<tol+sm)d[i+3]=Math.round(d[i+3]*(dist-tol)/sm);
  }
  _sctx.putImageData(id,0,0);
  return _scr;
}
let _px=null,_pxx=null;
function pixelateFrame(src,sx,sy,sw,sh,px){
  const w=Math.max(2,Math.round(sw/px)),h=Math.max(2,Math.round(sh/px));
  if(!_px){_px=document.createElement("canvas");_pxx=_px.getContext("2d");}
  if(_px.width!==w||_px.height!==h){_px.width=w;_px.height=h;}
  try{_pxx.drawImage(src,sx,sy,sw,sh,0,0,w,h);}catch(e){return null;}
  return _px;
}
function cropOf(c){return c.crop||{x:0,y:0,w:1,h:1};}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function renderFrame(ctx,t,W,H){
  ctx.fillStyle=S.bg||"#000";ctx.fillRect(0,0,W,H);
  for(let i=0;i<S.tracks.length;i++){
    if(S.tracks[i].hidden)continue;
    const clips=S.tracks[i].clips;
    for(let ci=0;ci<clips.length;ci++){
      const c=clips[ci];
      if(!(t>=c.start&&t<c.start+c.dur+0.0001))continue;
      if(c.kind==="audio")continue;
      let xa=1;
      const prev=clips[ci-1];
      if(prev&&prev.start+prev.dur>c.start+0.001){
        const ov=prev.start+prev.dur-c.start;
        xa*=clamp((t-c.start)/ov,0,1);
      }
      const next=clips[ci+1];
      if(next&&c.start+c.dur>next.start+0.001){
        const ov=c.start+c.dur-next.start;
        xa*=clamp((c.start+c.dur-t)/ov,0,1);
      }
      if(xa>0.001)drawClip(ctx,c,Math.min(t,c.start+c.dur-0.0001),W,H,xa);
    }
  }
}
function drawPreview(){
  if(pv.width!==S.W||pv.height!==S.H){pv.width=S.W;pv.height=S.H;}
  renderFrame(pctx,S.t,S.W,S.H);
  if(S.grid){
    pctx.save();pctx.strokeStyle="rgba(255,255,255,.22)";pctx.lineWidth=1;
    for(let i=1;i<3;i++){
      pctx.beginPath();pctx.moveTo(S.W*i/3,0);pctx.lineTo(S.W*i/3,S.H);pctx.stroke();
      pctx.beginPath();pctx.moveTo(0,S.H*i/3);pctx.lineTo(S.W,S.H*i/3);pctx.stroke();
    }
    pctx.strokeStyle="rgba(255,255,255,.4)";
    pctx.beginPath();pctx.moveTo(S.W/2-12,S.H/2);pctx.lineTo(S.W/2+12,S.H/2);pctx.stroke();
    pctx.beginPath();pctx.moveTo(S.W/2,S.H/2-12);pctx.lineTo(S.W/2,S.H/2+12);pctx.stroke();
    pctx.restore();
  }
  drawSelectionBox();
  $("timeLabel").textContent=fmtT(S.t)+" / "+fmtT(projectEnd());
  positionPlayhead();
}
function drawSelectionBox(){
  const sc=selClip();if(!sc)return;const{tr,c}=sc;
  if(S.t<c.start||S.t>c.start+c.dur)return;
  const lt=S.t-c.start;
  const x=kfVal(c,"x",lt)*S.W,y=kfVal(c,"y",lt)*S.H,sc2=kfVal(c,"scale",lt);
  let w,h;
  if(c.kind==="text"){pctx.save();
    pctx.font=c.text.weight+" "+c.text.size+"px "+c.text.font;
    w=Math.max(60,...String(c.text.str).split("\n").map(l=>pctx.measureText(l).width))*sc2+30;
    h=c.text.size*(c.text.lineH||1.25)*String(c.text.str).split("\n").length*sc2+20;pctx.restore();
  }else if(c.kind==="shape"){const ss=((c.shape&&c.shape.size)||220)*sc2;w=ss;h=ss;
  }else{const m=S.media[c.mediaId];if(!m||!m.w)return;
    const cw=m.w*cropOf(c).w,ch=m.h*cropOf(c).h;
    const base=c.fit==="fill"?Math.max(S.W/cw,S.H/ch):Math.min(S.W/cw,S.H/ch);
    w=cw*base*sc2;h=ch*base*sc2;}
  pctx.save();pctx.strokeStyle="rgba(255,255,255,.85)";pctx.lineWidth=2;pctx.setLineDash([8,6]);
  pctx.translate(x,y);pctx.rotate(kfVal(c,"rot",lt)*Math.PI/180);
  pctx.strokeRect(-w/2,-h/2,w,h);pctx.restore();
}

/* ---------- Video/audio sync helpers ---------- */
function speedAt(c,lt){
  const r=c.ramp;
  if(!r||!r.length)return c.speed||1;
  if(lt<=r[0][0])return r[0][1];
  for(let i=1;i<r.length;i++){if(lt<=r[i][0]){const t0=r[i-1][0],v0=r[i-1][1],t1=r[i][0],v1=r[i][1];return v0+(v1-v0)*(lt-t0)/Math.max(1e-6,t1-t0);}}
  return r[r.length-1][1];
}
function srcOf(c,lt){
  const r=c.ramp;
  if(!r||!r.length)return c.in+lt*(c.speed||1);
  let acc=0,prevT=0,prevV=speedAt(c,0);
  for(const p of r){if(p[0]<=0||p[0]>=lt)continue;
    const v=speedAt(c,p[0]);acc+=(prevV+v)/2*(p[0]-prevT);prevT=p[0];prevV=v;}
  acc+=(prevV+speedAt(c,lt))/2*(lt-prevT);
  return c.in+acc;
}
function seekV(v,t){return new Promise(res=>{
  const tgt=clamp(t,0,Math.max(0,(v.duration||t)-0.04));
  if(Math.abs(v.currentTime-tgt)<0.02)return res();
  let done=false;const fin=()=>{if(!done){done=true;v.removeEventListener("seeked",fin);res();}};
  v.addEventListener("seeked",fin);
  try{v.currentTime=tgt;}catch(e){fin();}
  setTimeout(fin,700);
});}
async function syncVideos(t,forExport){
  const jobs=[];
  for(const tr of S.tracks)for(const c of tr.clips){
    if(c.kind!=="video"&&c.kind!=="audio")continue;
    if(t>=c.start&&t<c.start+c.dur){
      const m=S.media[c.mediaId];if(m)jobs.push(seekV(m.el,c.reverse?c.in+(srcOf(c,c.dur)-srcOf(c,t-c.start)):srcOf(c,t-c.start)));
    }
  }
  await Promise.all(jobs);
}

/* ---------- Playback ---------- */
let rafId=null,lastTs=0;
async function play(){
  if(S.playing)return;
  if(S.t>=projectEnd()-0.01)S.t=0;
  S.playing=true;$("btnPlay").textContent="⏸";
  await syncVideos(S.t,false);
  for(const tr of S.tracks)for(const c of tr.clips){
    if((c.kind==="video"||c.kind==="audio")&&S.t>=c.start&&S.t<c.start+c.dur){
      if(tr.muted)continue;
      const m=S.media[c.mediaId];if(!m)continue;
      if(c.reverse){m.el.muted=true;continue;}
      m.el.muted=false;m.el.volume=clipVol(c,S.t);m.el.playbackRate=speedAt(c,S.t-c.start)*(c.kind==="audio"?voiceF(c.voice):1);
      m.el.play().catch(()=>{});
    }
  }
  lastTs=performance.now();
  const loop=async now=>{
    if(!S.playing)return;
    const dt=(now-lastTs)/1000;lastTs=now;S.t+=dt;
    const end=projectEnd();
    if(S.t>=end){
      if(S.loop){S.t=0;for(const id in S.media){const m=S.media[id];if(m.el&&!m.el.paused)m.el.pause();}drawPreview();}
      else{S.t=end;pause();drawPreview();return;}
    }
    // drift correction
    for(const tr of S.tracks)for(const c of tr.clips){
      if(c.kind!=="video"&&c.kind!=="audio")continue;const m=S.media[c.mediaId];if(!m)continue;
      if(tr.muted){if(!m.el.paused)m.el.pause();continue;}
      const active=S.t>=c.start&&S.t<c.start+c.dur;
      if(active){
        const want=c.reverse?c.in+(srcOf(c,c.dur)-srcOf(c,S.t-c.start)):srcOf(c,S.t-c.start);
        if(c.reverse){m.el.muted=true;if(!m.el.paused)m.el.pause();await seekV(m.el,want);}
        else if(m.el.paused){await seekV(m.el,want);m.el.muted=false;m.el.volume=clipVol(c,S.t);m.el.playbackRate=speedAt(c,S.t-c.start)*(c.kind==="audio"?voiceF(c.voice):1);m.el.play().catch(()=>{});}
        else if(Math.abs(m.el.currentTime-want)>0.35)await seekV(m.el,want);
        else m.el.playbackRate=speedAt(c,S.t-c.start)*(c.kind==="audio"?voiceF(c.voice):1);
        m.el.volume=clipVol(c,S.t);
      }else if(!m.el.paused)m.el.pause();
    }
    drawPreview();
    rafId=requestAnimationFrame(loop);
  };
  rafId=requestAnimationFrame(loop);
}
function pause(){
  S.playing=false;$("btnPlay").textContent="▶";
  if(typeof voRec!=="undefined"&&voRec){try{voRec.stop();}catch(e){}}
  if(rafId)cancelAnimationFrame(rafId);rafId=null;
  for(const id in S.media){const m=S.media[id];if((m.type==="video"||m.type==="audio")&&m.el&&m.el.pause&&!m.el.paused)m.el.pause();}
}
$("btnPlay").onclick=()=>S.playing?pause():play();
</script>
