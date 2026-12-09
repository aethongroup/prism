const a=document.querySelector("#xdone a");
const buf=await (await fetch(a.href)).arrayBuffer();
return buf.byteLength;
