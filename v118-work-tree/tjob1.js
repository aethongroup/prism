const STRS=["AETHON PRESENTS", "Video & Design Studio", "A PRODUCT OF AETHON TECHNOLOGY GROUP", "New", "Export", "Split", "Copy", "Delete", "+ Track", "T Text", "Drag on preview to move the selected layer", "Preparing…", "Cancel", "Media", "Edit", "Effects", "Animate", "Transform", "Text", "Audio", "Import videos / photos", "Add sample clip", "Tap a file to add it at the playhead.", "No media yet. Import videos or photos from your phone, or add a sample clip.", "Project name", "Canvas size", "Wide 16:9", "Vertical 9:16", "Square 1:1", "Play", "Pause", "Split at playhead", "Duplicate", "Start", "Duration", "In-point", "Volume", "Fade in", "Fade out", "Blend mode", "Normal", "Screen", "Overlay", "Multiply", "Lighten", "Darken", "Difference", "Crop", "Left", "Right", "Top", "Bottom", "Flip horizontal", "Flip vertical", "Brightness", "Contrast", "Saturation", "B&W", "Sepia", "Hue", "Blur", "Invert", "Position X", "Position Y", "Scale", "Rotation", "Opacity", "◆ Keyframe at playhead", "keys", "Move the playhead, change a value, tap ◆ to set a keyframe. Values animate between keyframes.", "Size", "Color", "Font", "Background", "None", "Alignment", "Center", "Rendering frames", "Mixing audio", "Encoding", "Export ready", "Download MP4", "Download WebM", "Cancelled", "Export failed", "Added to media", "Added to timeline", "Clip split", "Project saved on this device", "Select a clip first", "Select clip & move playhead", "New project created", "Long projects take a while: frames render one by one on your phone.", "Last project restored", "MP4 encoder not supported here, using WebM fallback", "Timeline is empty. Add media first.", "Fit", "Fill", "Free", "Speed", "العربية", "Undo", "Redo", "Transition in", "Transition out", "Fade", "Slide from left", "Slide from right", "Slide from top", "Slide from bottom", "Zoom", "Wipe", "Spin", "Chroma key", "Tolerance", "Edge softness", "✦ Sticker", "Captions", "Paste SRT subtitles (timings kept) or one line per caption (lines start at the playhead).", "Seconds per line", "Add captions", "Captions added", "Nothing to add", "Position presets", "Full", "Sticker", "Shape", "Rectangle", "Circle", "Star", "Arrow", "Heart", "Filled", "Voiceover", "Recording voiceover… tap 🎙 to stop", "Microphone unavailable", "Slideshow from photos", "Pixelate", "Vignette", "Presets", "Vivid", "Cinema", "Warm", "Cold", "Faded", "Outline", "Outline width", "Letter spacing", "Line height", "Shadow blur", "Intro animation", "Typewriter", "Fade up", "Pop", "Slide in", "Keyframe set", "Keyframe removed", "No audio in clips", "Audio skipped (unsupported)", "Track", "Text track"];
const LANGS=["lv", "et", "tr", "az", "ka", "hy", "he", "fa", "ur", "ps", "ku", "hi", "bn", "pa", "gu", "mr", "ta", "te", "kn", "ml", "si", "ne", "zh-CN", "zh-TW"];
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
  for(let i=0;i<chunk.length;i++)if(typeof res[i]!=="string"||!res[i])throw new Error("seg "+i+" missing");
  return res;
}
async function xlang(tl){
  const dict={};
  const CH=25;
  for(let off=0;off<STRS.length;off+=CH){
    const chunk=STRS.slice(off,off+CH);
    let res=null,err=null;
    for(let att=0;att<3;att++){
      try{res=await xlate(tl,chunk);err=null;break;}
      catch(e){err=e;await sleep(800*(att+1));}
    }
    if(!res){
      for(let i=0;i<chunk.length;i++){
        let one=null;
        for(let att=0;att<3;att++){try{one=(await xlate(tl,[chunk[i]]))[0];break;}catch(e){await sleep(800);}}
        dict[chunk[i]]=one||chunk[i];
        await sleep(60);
      }
    }else{
      for(let i=0;i<chunk.length;i++)dict[chunk[i]]=res[i];
    }
    await sleep(120);
  }
  return dict;
}
for(const tl of LANGS){
  try{out[tl]=await xlang(tl);}catch(e){out[tl]={__error:String(e)};}
}
return out;