(async()=>{
 const r={};
 r.strs=T("voice")==="Voice"&&T("v_chipmunk")==="Chipmunk"&&T("v_deep")==="Deep"&&T("v_robot")==="Robot"&&T("v_echo")==="Echo";
 r.vf=voiceF("chipmunk")===1.5&&voiceF("deep")===0.7&&voiceF("none")===1&&voiceF("robot")===1&&voiceF("echo")===1;
 // splash now aperture: circle + 6 blade polygons
 r.splash=document.querySelectorAll(".smark polygon").length===6&&document.querySelectorAll(".smark circle").length===2;
 // audio clip: voice chips visible
 const tr=newTrack("audio");
 S.media.a34={id:"a34",name:"a.mp3",type:"audio",dur:6};
 const c=baseClip("audio");c.mediaId="a34";c.start=0;c.dur=6;tr.clips.push(c);sortTrack(tr);
 S.sel={clipId:c.id};curTab="edit";buildTabs();
 r.audioRow=[...document.querySelectorAll("#tabBody label")].some(l=>l.textContent==="Voice");
 const chip=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Chipmunk");
 r.chipFound=!!chip;chip.click();
 r.voiceSet=selClip().c.voice==="chipmunk";
 r.chipOn=[...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Chipmunk").classList.contains("on");
 // robot + echo set
 [...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Robot").click();
 r.robot=selClip().c.voice==="robot";
 [...document.querySelectorAll("#tabBody .chips button")].find(b=>b.textContent==="Echo").click();
 r.echo=selClip().c.voice==="echo";
 // video clip must NOT show voice row
 const tr2=newTrack("media");
 const fc=document.createElement("canvas");fc.width=64;fc.height=48;
 S.media.v34={id:"v34",name:"v.png",type:"video",dur:4,w:64,h:48,el:fc};
 const c2=baseClip("video");c2.mediaId="v34";c2.start=0;c2.dur=4;tr2.clips.push(c2);sortTrack(tr2);
 S.sel={clipId:c2.id};buildTabs();
 r.videoNoRow=![...document.querySelectorAll("#tabBody label")].some(l=>l.textContent==="Voice");
 drawPreview();r.noCrash=true;
 tr.clips=[];tr2.clips=[];delete S.media.a34;delete S.media.v34;saveProject(true);
 return r;
})()
