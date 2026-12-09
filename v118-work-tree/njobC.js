const STRS=["Projects", "Saved on this device. Tap a project to open it.", "+ New project", "Open", "Duplicate", "Delete", "Delete this project? Its media files stay on this device.", "Project opened", "Project duplicated", "Blur fill", "Duck other audio", "Lowers other audio while this clip plays", "Emoji", "Close"];
const LANGS=["af", "am", "az", "be", "bg", "bn", "bs", "ca", "ceb", "cs", "cy", "da", "de", "el", "eo", "es", "et", "eu", "fa", "fi", "fr", "fy", "ga", "gl", "gu", "ha", "haw", "he", "hi", "hr", "ht", "hu", "hy", "id", "ig", "is", "it", "ja", "ka", "kk", "km", "kn", "ko", "ku", "ky", "la", "lb", "lo", "lt", "lv", "mg", "mk", "ml", "mn", "mr", "ms", "mt", "my", "ne", "nl", "no", "ny", "pa", "pl", "ps", "pt", "ro", "ru", "rw", "sd", "si", "sk", "sl", "sm", "sn", "so", "sq", "sr", "sv", "sw", "ta", "te", "tg", "th", "tl", "tr", "uk", "ur", "uz", "vi", "xh", "yi", "yo", "zh-CN", "zh-TW", "zu"];
const out={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function xlate(tl,chunk){
  const q=chunk.map((s,i)=>(i?("\n@@"+i+"@@\n"):"")+s).join("");
  const r=await fetch("/translate_a/single?client=gtx&sl=en&tl="+tl+"&dt=t&q="+encodeURIComponent(q));
  if(!r.ok)throw new Error("http "+r.status);
  const j=await r.json();
  const txt=j[0].map(x=>x[0]).join("");
  const parts=txt.split(/@@(\d+)@@/);
  const res=[parts[0].trim()];
  for(let i=1;i<parts.length;i+=2)res[+parts[i]]=parts[i+1].trim();
  for(let i=0;i<chunk.length;i++)if(typeof res[i]!=="string"||!res[i])throw new Error("seg "+i);
  return res;
}
for(const tl of LANGS){
  const dict={};
  try{
    let res=null;
    for(let att=0;att<3;att++){try{res=await xlate(tl,STRS);break;}catch(e){await sleep(700*(att+1));}}
    if(res){for(let i=0;i<STRS.length;i++)dict[STRS[i]]=res[i];}
    else for(const s of STRS){let one=null;
      for(let att=0;att<3;att++){try{one=(await xlate(tl,[s]))[0];break;}catch(e){await sleep(700);}}
      dict[s]=one||s;await sleep(60);}
  }catch(e){}
  out[tl]=dict;
  await sleep(250);
}
return out;
