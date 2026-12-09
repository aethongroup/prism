const dc=S.tracks.flatMap(t=>t.clips).find(c=>c.kind==="design");
S.sel={clipId:dc.id};curTab="edit";buildTabs();
S.t=dc.start+1;drawPreview();renderTimeline();
return "ok";
