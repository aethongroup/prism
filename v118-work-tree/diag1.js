const out={};
out.typeofSample=typeof addSampleClip;
out.typeofS=typeof S;
try{
  const r=addSampleClip();
  out.isPromise=!!(r&&r.then);
  await r;
  out.sampleOk=true;
}catch(e){out.sampleErr=String(e&&e.stack||e);}
out.trackCount=S.tracks.length;
out.clipCounts=S.tracks.map(t=>t.clips.length);
out.mediaTypes=Object.values(S.media).map(m=>m.type);
return out;
