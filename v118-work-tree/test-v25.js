(async()=>{
 const r={};
 r.enStr=T("msel")==="Multi-select"&&T("t_deletedN").includes("{n}");
 r.btnExists=!!document.getElementById("btnMSel");
 // three clips on one track
 const tr=newTrack("media");
 const fc=document.createElement("canvas");fc.width=32;fc.height=32;
 S.media.v25={id:"v25",name:"g.png",type:"image",dur:9,w:32,h:32,el:fc};
 const ids=[];
 for(let i=0;i<3;i++){const c=baseClip("image");c.mediaId="v25";c.start=i*3;c.dur=2;tr.clips.push(c);sortTrack(tr);ids.push(c.id);}
 renderTimeline();
 // enable multi-select mode and select 2 clips via real pointer events
 document.getElementById("btnMSel").click();
 r.modeOn=S.mselMode===true;
 const pe=el=>{el.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,target:el}));el.dispatchEvent(new PointerEvent("pointerup",{bubbles:true}));};
 const el1=tlInner.querySelector('[data-cid="'+ids[0]+'"]');
 pe(el1);
 const el2=tlInner.querySelector('[data-cid="'+ids[1]+'"]');
 pe(el2);
 r.twoSelected=S.msel.length===2&&S.msel.includes(ids[0])&&S.msel.includes(ids[1]);
 r.selClass=tlInner.querySelectorAll(".clip.sel").length>=2;
 // group duplicate
 dupSelected();
 r.dupDoubled=tr.clips.length===5;
 r.dupToast=S.msel.length===2;
 // group delete
 S.sel={clipId:S.msel[0]};
 delSelected();
 r.delGroup=tr.clips.length===3;
 // toggle off removes mode
 document.getElementById("btnMSel").click();
 r.modeOff=S.mselMode===false;
 // plain click resets to single selection
 const elA=tlInner.querySelector('[data-cid]');
 pe(elA);
 r.singleAgain=S.msel.length===1;
 drawPreview();
 r.noCrash=true;
 return r;
})()
