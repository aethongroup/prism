const STRS=["Loop","Marker","Ripple delete"];
const LANGS=["bs","mg","sn","tl"];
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
