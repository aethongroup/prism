document.getElementById("splash").classList.add("gone");
document.getElementById("btnNew").click();
await addSampleClip();
const mid=Object.keys(S.media)[0];
addClipToTimeline(mid);
const tr=S.tracks[0];
const c1=tr.clips[0];
const r={};
// crossfade: duplicate clip overlapping by 1s
const c2=JSON.parse(JSON.stringify(c1)); c2.id="testxf"; c2.start=c1.start+c1.dur-1;
tr.clips.push(c2); sortTrack(tr);
// probe alpha at mid-overlap via render (drawPreview at t = c2.start+0.5)
S.t=c2.start+0.5; await syncVideos(S.t,false); drawPreview();
// read alpha by re-computing: clipAlpha for c1 at that t with xa
const ov=c1.start+c1.dur-c2.start;
r.xfMidOut=Math.round(clamp((c1.start+c1.dur-S.t)/ov,0,1)*100)/100;
r.xfMidIn=Math.round(clamp((S.t-c2.start)/ov,0,1)*100)/100;
// sticker
addShapeClip();
const sh=S.tracks.map(x=>x.clips).flat().find(x=>x.kind==="shape");
r.shape=sh?sh.shape.type:null;
sh.shape.type="heart"; sh.shape.color="#ff5470";
// captions: plain lines + SRT
const cues1=parseCaptions("Hello world\nSecond caption\nثالث سطر",2);
const cues2=parseCaptions("1\n00:00:01,000 --> 00:00:03,500\nSRT caption one\n\n2\n00:00:04,000 --> 00:00:06,000\nSRT caption two",2);
r.plainCues=cues1.length; r.plainStart=cues1[0].start; r.srtCues=cues2.length; r.srtDur=cues2[0].dur;
// PiP preset on video clip
S.sel={clipId:c1.id};
c1.props.x=0.8;c1.props.y=0.8;c1.props.scale=0.33;
S.t=1.0; drawPreview();
r.ok=true;
return JSON.stringify(r);
