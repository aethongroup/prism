(async()=>{
 const r={};
 r.btnWave=!!document.getElementById('btnWave');
 // fps chips
 curTab='media';S.sel=null;buildTabs();
 r.fpsChips=[...document.querySelectorAll('#tabBody .chips button')].map(b=>b.textContent).filter(t=>['24','30','60'].includes(t));
 const b60=[...document.querySelectorAll('#tabBody .chips button')].find(b=>b.textContent==='60');
 if(b60)b60.click();r.fpsSet=S.fps;
 // text anims
 addText?null:null;
 const tr=S.tracks.find(t=>t.kind==='text')||newTrack('text');
 const c=baseClip('text');c.text={str:'HELLO',size:120,weight:'800',font:'Inter, system-ui, sans-serif',color:'#ff3366',align:'center',spacing:0,lineH:1.25};c.start=0;c.dur=3;
 tr.clips.push(c);sortTrack(tr);S.sel={clipId:c.id};
 const pv=document.getElementById('preview');const ctx=pv.getContext('2d');
 const alphaSum=(t)=>{S.t=t;drawPreview();const d=ctx.getImageData(0,0,pv.width,pv.height).data;let s=0;for(let i=0;i<d.length;i+=4000)s+=d[i]+d[i+1]+d[i+2];return s;};
 r.anims={};
 for(const ta of['zoomIn','spinIn','blurUp']){
   c.textAnim=ta;
   const early=alphaSum(0.05),late=alphaSum(2.5);
   r.anims[ta]={early,late,grows:late>early};
 }
 // wave boost
 S.waveBoost=false;renderTimeline();
 document.getElementById('btnWave').click();
 r.waveBoostOn=S.waveBoost;
 const wvImg=document.querySelector('#tlTracks img');
 r.waveScaled=wvImg?/scaleY/.test(wvImg.style.cssText||wvImg.style.transform):'no-wave-img';
 // keyboard: space toggles play, arrows seek
 S.t=1;drawPreview();
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
 r.seekRight=+S.t.toFixed(1);
 window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',shiftKey:true,bubbles:true}));
 r.seekShiftLeft=+S.t.toFixed(1);
 const wasPlaying=S.playing;
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true}));
 r.spaceToggled=S.playing!==wasPlaying;
 if(S.playing)pause();
 return r;
})()
