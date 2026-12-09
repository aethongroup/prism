const strs=["Effects","Undo","Recording voiceover… tap 🎙 to stop","Move the playhead, change a value, tap ◆ to set a keyframe. Values animate between keyframes."];
const q=strs.map((s,i)=>(i?("\n@@"+i+"@@\n"):"")+s).join("");
const r=await fetch("/translate_a/single?client=gtx&sl=en&tl=ja&dt=t&q="+encodeURIComponent(q));
const j=await r.json();
return {status:r.status,out:j[0].map(x=>x[0]).join("")};
