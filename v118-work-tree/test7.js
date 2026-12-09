document.getElementById("splash").classList.add("gone");
document.getElementById("btnNew").click();
await addSampleClip();
const mid=Object.keys(S.media)[0];
addClipToTimeline(mid);
const tr=S.tracks[0],c1=tr.clips[0];
const c2=JSON.parse(JSON.stringify(c1));c2.id=uid();c2.start=c1.start+c1.dur-1;
tr.clips.push(c2);sortTrack(tr);
addShapeClip();
const cues=parseCaptions("Caption one\nCaption two",2);
const cc=newTrack("text");cc.label="CC";
for(const q of cues){const c=baseClip("text");c.start=q.start;c.dur=q.dur;c.props.y=0.86;c.text.str=q.str;c.text.bg="rgba(0,0,0,0.55)";cc.clips.push(c);}
sortTrack(cc);
saveProject(true);
document.getElementById("btnExport").click();
return "started";
