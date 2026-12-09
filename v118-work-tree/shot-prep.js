const v=S.tracks.flatMap(t=>t.clips).find(c=>c.kind==="video");
S.sel={clipId:v.id};curTab="fx";buildTabs();
S.t=1.2;drawPreview();renderTimeline();
return "ok";
