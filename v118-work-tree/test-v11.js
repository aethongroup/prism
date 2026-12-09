(async()=>{
 const r={};
 r.btnMusic=!!document.getElementById('btnMusic');
 openMusic();
 r.ovOpen=document.getElementById('musicOv').classList.contains('open');
 r.moods=[...document.querySelectorAll('#musicBox .chips button')].map(b=>b.textContent);
 closeMusic();
 await genMusic('chill');
 const mid=Object.keys(S.media).pop();const m=S.media[mid];
 r.music={name:m.name,type:m.type,dur:+m.dur.toFixed(2)};
 r.musicClip=S.tracks.some(t=>t.clips.some(c=>c.mediaId===mid));
 // Ken Burns
 const cv=document.createElement('canvas');cv.width=320;cv.height=240;
 const g2=cv.getContext('2d');g2.fillStyle='#e33455';g2.fillRect(0,0,320,240);
 const blob=await new Promise(res=>cv.toBlob(res,'image/png'));
 await importFiles([new File([blob],'kb.png',{type:'image/png'})]);
 const iid=Object.keys(S.media).pop();addClipToTimeline(iid);
 const sc=selClip();sc.c.start=0;sc.c.dur=4;sc.c.kb='zoomIn';sortTrack(sc.tr);
 const pc=document.getElementById('pv'); // preview canvas id guess
 S.t=0;drawPreview();
 const pv=document.querySelector('canvas');
 const px=(t)=>{S.t=t;drawPreview();const x=pv.getContext('2d').getImageData(Math.floor(pv.width*0.03),Math.floor(pv.height/2),1,1).data;return [x[0],x[1],x[2]];};
 r.p0=px(0);r.pEnd=px(3.9);
 r.kbChanged=(r.p0[0]<100&&r.pEnd[0]>150);
 // export sheet has WAV
 document.getElementById('btnExport').click();
 await new Promise(r2=>setTimeout(r2,300));
 const sels=[...document.querySelectorAll('#xdone select')];
 r.fmtOpts=sels.length?[...sels[0].querySelectorAll('option')].map(o=>o.value):[];
 // WAV export end-to-end
 await exportWav(Math.min(projectEnd(),3));
 const a=document.querySelector('#xdone a');
 r.wav=a?{download:a.download,size:(a.href.length>100)}:null;
 return r;
})()
