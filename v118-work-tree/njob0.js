const STRS=["✏ Design", "Design layer added", "Paint", "Move", "Eraser", "Brush size", "Brush opacity", "Brush color", "Undo stroke", "Clear paint", "Paint mode: drag on the preview to draw", "Mask", "Rounded", "Templates", "Title intro", "Lower third", "Vertical story", "Photo slideshow", "Format", "Quality", "Resolution", "Small file", "Balanced", "Best quality", "Save PNG frame", "Export options", "This template needs an empty timeline", "Motion preset", "Shake", "Pulse", "Float", "Wobble", "Bounce in", "Spin in"];
const LANGS=["es", "fr", "de", "pt", "it", "nl", "sv", "da", "no", "fi", "pl", "cs", "sk", "hu", "ro", "bg", "el", "hr", "sr", "sl", "uk", "ru", "be", "lt", "lv", "et", "tr", "az", "ka", "hy", "he", "fa", "ur", "ps", "ku", "hi", "bn", "pa", "gu", "mr", "ta", "te", "kn", "ml", "si", "ne", "zh-CN", "zh-TW"];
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
  await sleep(100);
}
return out;