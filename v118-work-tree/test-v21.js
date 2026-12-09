(async()=>{
 const r={};
 r.gfonts=GFONTS.length===8;
 // text clip: switch to a Google font
 const tr=S.tracks.find(t=>t.kind==="text")||newTrack("text");
 const tc=baseClip("text");tc.text.str="Font test";tr.clips.push(tc);sortTrack(tr);
 S.sel={clipId:tc.id};curTab="text";buildTabs();
 const sel=[...document.querySelectorAll("#tabBody select")].find(s=>[...s.options].some(o=>o.value.includes("Poppins")));
 r.selFound=!!sel;
 r.optCount=sel?sel.options.length:0;
 sel.value="'Bebas Neue', system-ui, sans-serif";
 sel.dispatchEvent(new Event("change"));
 r.fontSet=tc.text.font.includes("Bebas Neue");
 r.linkInjected=!!document.querySelector('link[data-gf="Bebas Neue"]');
 // wait for font load and confirm canvas uses it
 await ensureFont(tc.text.font);
 r.fontLoaded=document.fonts.check('700 64px "Bebas Neue"');
 // system font path doesn't touch network registry
 const before=Object.keys(_gfontLoaded).length;
 await ensureFont("Inter, system-ui, sans-serif");
 r.systemOk=_gfontLoaded["Inter, system-ui, sans-serif"]===1&&!document.querySelector('link[data-gf="Inter"]');
 // Arabic Google font
 tc.text.font="'Cairo', system-ui, sans-serif";
 await ensureFont(tc.text.font);
 r.cairoLoaded=document.fonts.check('700 64px "Cairo"');
 r.cairoLink=!!document.querySelector('link[data-gf="Cairo"]');
 // ensureProjectFonts covers the project
 await ensureProjectFonts();
 r.projFonts=true;
 drawPreview();
 r.noCrash=true;
 return r;
})()
