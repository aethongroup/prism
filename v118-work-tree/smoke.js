const qs=["Effects","Undo","Recording voiceover… tap 🎙 to stop"].map(s=>"q="+encodeURIComponent(s)).join("&");
const r=await fetch("/translate_a/single?client=gtx&sl=en&tl=ja&dt=t&"+qs);
const j=await r.json();
return {status:r.status,seg:j[0].map(x=>x[0])};
