</script>
<script>
"use strict";
/* ============ PRISM - AETHON Technology Group ============ */
const $=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,10);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const fmtT=t=>{t=Math.max(0,t);const m=Math.floor(t/60),s=t-m*60;return m+":"+s.toFixed(1).padStart(4,"0")};

/* ---------- i18n ---------- */
const I18N={
en:{presents:"AETHON PRESENTS",tagline:"Video & Design Studio",productOf:"A PRODUCT OF AETHON TECHNOLOGY GROUP",
new:"New",export:"Export",split:"Split",dup:"Copy",del:"Delete",addTrack:"+ Track",addText:"T Text",
dragHint:"Drag on preview to move the selected layer",preparing:"Preparing…",cancel:"Cancel",
media:"Media",edit:"Edit",fx:"Effects",anim:"Animate",xfm:"Transform",text:"Text",audio:"Audio",
importBtn:"Import videos / photos",sampleBtn:"Add sample clip",tapAdd:"Tap a file to add it at the playhead.",
noMedia:"No media yet. Import videos or photos from your phone, or add a sample clip.",
projectName:"Project name",resolution:"Canvas size",wide:"Wide 16:9",vert:"Vertical 9:16",square:"Square 1:1",
play:"Play",pause:"Pause",splitAt:"Split at playhead",duplicate:"Duplicate",deleteClip:"Delete",copyFX:"Copy FX",pasteFX:"Paste FX",t_fxCopied:"Effects copied",t_fxPasted:"Effects pasted onto clip",mood_lofi:"Lo-Fi",mood_epic:"Epic",mood_dreamy:"Dreamy",mood_jazz:"Jazz",mood_retro:"Retro",mood_ambient:"Ambient",loop:"Loop",marker:"Marker",rippleDel:"Ripple delete",sfx:"Sound effects",sfx_whoosh:"Whoosh",sfx_riser:"Riser",sfx_pop:"Pop",sfx_click:"Click",sfx_ding:"Ding",sfx_impact:"Impact",sfx_shutter:"Shutter",sfx_zap:"Zap",sfx_chime:"Chime",sfx_horn:"Horn",sfx_heartbeat:"Heartbeat",sfx_bubble:"Bubble",sfx_coin:"Coin",sfx_laser:"Laser",sfx_boing:"Boing",sfx_notify:"Notification",sfx_error:"Error",sfx_glitch:"Glitch",sfx_swipe:"Swipe",sfx_snare:"Snare",t_sfx:"Sound effect added",share:"Share",gradient:"Gradient",g_off:"Off",g_aurora:"Aurora",g_sunset:"Sunset",g_gold:"Gold",g_ice:"Ice",replace:"Replace",t_replaced:"Media replaced",
start:"Start",duration:"Duration",inPoint:"In-point",volume:"Volume",fadeIn:"Fade in",fadeOut:"Fade out",
blend:"Blend mode",blendModes:{normal:"Normal",screen:"Screen",overlay:"Overlay",multiply:"Multiply",lighten:"Lighten",darken:"Darken",difference:"Difference"},
crop:"Crop",cropL:"Left",cropR:"Right",cropT:"Top",cropB:"Bottom",flipH:"Flip horizontal",flipV:"Flip vertical",
brightness:"Brightness",contrast:"Contrast",saturate:"Saturation",grayscale:"B&W",sepia:"Sepia",hue:"Hue",blur:"Blur",invert:"Invert",temperature:"Temperature",tint:"Tint",
posX:"Position X",posY:"Position Y",scale:"Scale",rotation:"Rotation",opacity:"Opacity",
addKey:"◆ Keyframe at playhead",keys:"keys",animHint:"Move the playhead, change a value, tap ◆ to set a keyframe. Values animate between keyframes.",
textContent:"Text",fontSize:"Size",color:"Color",font:"Font",bg:"Background",noBg:"None",align:"Alignment",
alignL:"Left",alignC:"Center",alignR:"Right",
exportTitle:"Export",expRender:"Rendering frames",expAudio:"Mixing audio",expEncode:"Encoding",expDone:"Export ready",
download:"Download MP4",downloadWebm:"Download WebM",expCancel:"Cancelled",expErr:"Export failed",
t_imported:"Added to media",t_added:"Added to timeline",t_split:"Clip split",t_saved:"Project saved on this device",
t_needClip:"Select a clip first",t_noKey:"Select clip & move playhead",t_new:"New project created",
t_expSlow:"Long projects take a while: frames render one by one on your phone.",
t_restore:"Last project restored",t_noSupport:"MP4 encoder not supported here, using WebM fallback",
emptyTl:"Timeline is empty. Add media first.",
fit:"Fit",fill:"Fill",free:"Free",speed:"Speed",language:"العربية",
undo:"Undo",redo:"Redo",transIn:"Transition in",transOut:"Transition out",
tr_fade:"Fade",tr_slideL:"Slide from left",tr_slideR:"Slide from right",tr_slideU:"Slide from top",tr_slideD:"Slide from bottom",tr_zoom:"Zoom",tr_wipe:"Wipe",tr_spin:"Spin",tr_iris:"Iris",tr_blur:"Blur",tr_glitch:"Glitch",tr_flip:"Flip",
chroma:"Chroma key",tolerance:"Tolerance",smoothing:"Edge softness",
sticker:"✦ Sticker",captionTab:"Captions",capHint:"Paste SRT subtitles (timings kept) or one line per caption (lines start at the playhead).",capPer:"Seconds per line",capAdd:"Add captions",capAdded:"Captions added",capNone:"Nothing to add",pip:"Position presets",pipFull:"Full",
shapeTab:"Sticker",shType:"Shape",sh_rect:"Rectangle",sh_circle:"Circle",sh_star:"Star",sh_arrow:"Arrow",sh_heart:"Heart",shFilled:"Filled",shSize:"Size",
vo:"Voiceover",voOn:"Recording voiceover… tap 🎙 to stop",voNoMic:"Microphone unavailable",slideshow:"Slideshow from photos",
designBtn:"✏ Design",t_design:"Design layer added",paint:"Paint",moveTool:"Move",eraser:"Eraser",
bSize:"Brush size",bOpacity:"Brush opacity",bColor:"Brush color",undoStroke:"Undo stroke",clearPaint:"Clear paint",
paintHint:"Paint mode: drag on the preview to draw",mask:"Mask",mask_none:"None",mask_circle:"Circle",mask_round:"Rounded",
templates:"Templates",tpl_title:"Title intro",tpl_lower:"Lower third",tpl_story:"Vertical story",tpl_slides:"Photo slideshow",moreTheme:"◐  Light / dark",moreRec:"⏺  Record",moreAbout:"ⓘ  About & shortcuts",tplText:"Text templates",tplProjects:"Project templates",close:"Close",welH:"Welcome to PRISM",wel1:"<b>Add media</b>: open the Media tab and import videos, photos or audio.",wel2:"<b>Edit</b>: tap a clip, then split, add text, effects or keyframes.",wel3:"<b>Export</b>: save MP4, WebM or GIF. Everything stays on your device.",welStart:"Start",psTitle:"Photo studio",psMove:"Move",psAdjust:"Adjust",psText:"Text",psBrush:"Brush",psEraser:"Eraser",psOpacity:"Opacity",psBlend:"Blend",psFilter:"Filter",psBri:"Brightness",psCon:"Contrast",psSat:"Saturation",psBlur:"Blur",psGray:"Grayscale",psSep:"Sepia",psInv:"Invert",psHue:"Hue",psContent:"Text content",psSize:"Size",psColor:"Color",psBold:"Bold",psPaintHint:"Drag on the canvas to paint. The eraser removes parts of the selected layer.",psMoveHint:"Drag to move the selected layer. Tap a layer to select it.",psScale:"Scale",psRotate:"Rotate",psAddLayer:"Add layer",psDelLayer:"Delete layer",psVis:"Show / hide layer",psAddText:"Text",psAddImg:"Image",psAddDraw:"Draw layer",psDraw:"Drawing",psBase:"Background",psNewText:"New text",psTag:"Layers, masks, filters, text. Real photo editing on your device.",psPick:"Choose photo",psFromLib:"Or from your media",psExport:"Export",psSavePng:"Save PNG to media",psSaveJpg:"Save JPG to media",psSaveTl:"Save PNG and add to timeline",psDownload:"Download PNG",psBack:"Back",psDone:"Added to your media",rcTitle:"Record",rcCam:"Camera + mic",rcScr:"Screen",rcPip:"Screen + camera bubble",rcMic:"Microphone",rcCount:"3s countdown",rcPause:"Pause",rcResume:"Resume",rcStop:"Stop and add to media",rcAdded:"Added to media",rcFail:"Could not start: permission denied or not supported",rcRecording:"Recording…",rcPaused:"Paused",rcStopFirst:"Stop the recording first",csTitle:"Creator studio",csPublish:"Publish",csSchedule:"Schedule",csStats:"Stats",csPubNote:"Get the right canvas for each platform, export, then post it in the platform app. Mark what you did to keep track.",csPrepare:"Prepare export",csExported:"Exported",csPosted:"Posted",csAddReminder:"Add reminder",csTitlePh:"Reminder title",csNothing:"Nothing scheduled yet.",csDue:"Due",csDelete:"Delete",csLocal:"On-device stats: only what this app tracked on this device. No account, no upload.",csExports:"Video exports",csPhotos:"Photo exports",csRecs:"Recordings",csPosts:"Posts marked",csProjects:"Projects",csRecent:"Recent activity",bcTitle:"Broadcast",bcScene:"Scene",bcAddScene:"Add scene",bcAddSource:"Add source",bcCam:"Camera",bcScreen:"Screen",bcImage:"Image / logo",bcText:"Text",bcGoLive:"Start preview",bcStopPr:"Stop preview",bcRec:"Record mix",bcRecStop:"Stop recording",bcSaved:"Saved to media",bcSize:"Size",bcPosX:"Position X",bcPosY:"Position Y",bcReconnect:"Reconnect",bcHint:"Build scenes like OBS: add sources (camera, screen, image, text), drag to arrange, then record the mix. Live RTMP streaming to YouTube/Twitch/TikTok runs from the desktop app.",
expFormat:"Format",expQuality:"Quality",expScale:"Resolution",qLow:"Small file",qMed:"Balanced",qHigh:"Best quality",
snapshot:"Save PNG frame",expOpts:"Export options",tplNeedEmpty:"This template needs an empty timeline",
motion:"Motion preset",mo_none:"None",mo_shake:"Shake",mo_pulse:"Pulse",mo_float:"Float",mo_wobble:"Wobble",mo_bounceIn:"Bounce in",mo_spinIn:"Spin in",
pixelate:"Pixelate",vignette:"Vignette",presets:"Presets",pr_vivid:"Vivid",pr_cinema:"Cinema",pr_bw:"B&W",pr_warm:"Warm",pr_cold:"Cold",pr_faded:"Faded",
outline:"Outline",ow:"Outline width",spacing:"Letter spacing",lineH:"Line height",shadowBlurLbl:"Shadow blur",textAnim:"Intro animation",
tan_none:"None",tan_typewriter:"Typewriter",tan_fadeUp:"Fade up",tan_pop:"Pop",tan_slideL:"Slide in",
kfSet:"Keyframe set",kfDel:"Keyframe removed",noAudio:"No audio in clips",mixErr:"Audio skipped (unsupported)",
track:"Track",textTrack:"Text track",
bgColor:"Canvas background",easing:"Keyframe easing",ea_linear:"Linear",ea_easeIn:"Ease in",ea_easeOut:"Ease out",ea_easeInOut:"Ease in-out",freeze:"❄ Freeze frame",t_frozen:"Frame frozen",detach:"♪ Detach audio",t_detached:"Audio detached",
downloadGif:"Download GIF",gifNote:"GIF has no sound; first 10 seconds only",sh_line:"Line",sh_triangle:"Triangle",sh_bubble:"Speech bubble",
music:"Music",genMusic:"Generate music loop",mood_chill:"Chill",mood_upbeat:"Upbeat",mood_dark:"Dark",mood_bright:"Bright",t_music:"Music loop added",
kenBurns:"Ken Burns",kb_none:"None",kb_zoomIn:"Zoom in",kb_zoomOut:"Zoom out",kb_panL:"Pan left",kb_panR:"Pan right",kb_panU:"Pan up",kb_panD:"Pan down",
wavNote:"Audio only, no video (WAV)",
fpsLbl:"Frame rate",tan_zoomIn:"Zoom in",tan_spinIn:"Spin in",tan_blurUp:"Blur up",waveBoost:"Waveform zoom",
curve:"Curve",nudge:"Nudge",splitAll:"Split all",resetFx:"Reset FX",
mute:"Mute",hide:"Hide",lock:"Lock",fit:"Fit",t_locked:"Track is locked",
msel:"Multi-select",t_mselOn:"Multi-select on: tap clips to add or remove them",t_deletedN:"{n} clips deleted",t_dupN:"{n} clips duplicated",
reverse:"Reverse",t_revNote:"Reversed: video and export audio run backwards; live preview shows frames only, muted",
beatSync:"Beat markers",t_scanning:"Analyzing beats…",t_noBeats:"No clear beats found",t_beats:"{n} beat markers added",
ramp:"Speed ramp",ramp_off:"Off",ramp_in:"Slow to fast",ramp_out:"Fast to slow",ramp_mid:"Slow-mo middle",stickers:"Stickers",photoTools:"Photo tools",shadowOn:"Shadow",corners:"Corners",borderW:"Border",
voice:"Voice",search:"Search",v_chipmunk:"Chipmunk",v_deep:"Deep",v_robot:"Robot",v_echo:"Echo",
tp_neon:"Neon",tp_minimal:"Minimal",tp_shadow:"Shadow",tp_outline:"Outline",tp_box:"Boxed",
grid:"Grid",
projects:"Projects",projectsHint:"Saved on this device. Tap a project to open it.",newProject:"+ New project",openProject:"Open",duplicateP:"Duplicate",deleteP:"Delete",confirmDelP:"Delete this project? Its media files stay on this device.",t_pOpened:"Project opened",t_pDup:"Project duplicated",fitBlur:"Blur fill",duck:"Duck other audio",duckHint:"Lowers other audio while this clip plays",emojis:"Emoji",close2:"Close"},
ar:{presents:"AETHON تقدّم",tagline:"استوديو فيديو وتصميم",productOf:"منتج من مجموعة AETHON التقنية",
new:"جديد",export:"تصدير",split:"تقسيم",dup:"نسخ",del:"حذف",addTrack:"+ مسار",addText:"T نص",
dragHint:"اسحب على المعاينة لتحريك الطبقة المحددة",preparing:"جاري التجهيز…",cancel:"إلغاء",
media:"الوسائط",edit:"تعديل",fx:"التأثيرات",anim:"التحريك",xfm:"التحويل",text:"النص",audio:"الصوت",
importBtn:"استيراد فيديو / صور",sampleBtn:"إضافة مقطع تجريبي",tapAdd:"اضغط على أي ملف لإضافته عند المؤشر.",
noMedia:"لا توجد وسائط بعد. استورد فيديو أو صورًا من هاتفك، أو أضف مقطعًا تجريبيًا.",
projectName:"اسم المشروع",resolution:"أبعاد المشروع",wide:"عريض 16:9",vert:"رأسي 9:16",square:"مربع 1:1",
play:"تشغيل",pause:"إيقاف",splitAt:"تقسيم عند المؤشر",duplicate:"تكرار المقطع",deleteClip:"حذف",copyFX:"نسخ التأثيرات",pasteFX:"لصق التأثيرات",t_fxCopied:"تم نسخ التأثيرات",t_fxPasted:"تم لصق التأثيرات على المقطع",mood_lofi:"لوفاي",mood_epic:"ملحمي",mood_dreamy:"حالم",mood_jazz:"جاز",mood_retro:"ريترو",mood_ambient:"هادئ",loop:"تكرار العرض",marker:"علامة",rippleDel:"حذف وسدّ الفراغ",sfx:"مؤثرات صوتية",sfx_whoosh:"ووش",sfx_riser:"تصاعد",sfx_pop:"فرقعة",sfx_click:"نقرة",sfx_ding:"رنين",sfx_impact:"اصطدام",sfx_shutter:"كاميرا",sfx_zap:"شرارة",sfx_chime:"إجراس",sfx_horn:"بوق",sfx_heartbeat:"نبض قلب",sfx_bubble:"فقاعة",sfx_coin:"عملة",sfx_laser:"ليزر",sfx_boing:"ارتداد",sfx_notify:"إشعار",sfx_error:"خطأ",sfx_glitch:"خلل",sfx_swipe:"سحب",sfx_snare:"طبلة",t_sfx:"تمت إضافة المؤثر الصوتي",share:"مشاركة",gradient:"تدرج",g_off:"بدون",g_aurora:"أورورا",g_sunset:"غروب",g_gold:"ذهبي",g_ice:"جليدي",replace:"استبدال",t_replaced:"تم استبدال الوسائط",
start:"البداية",duration:"المدة",inPoint:"نقطة البدء",volume:"الصوت",fadeIn:"ظهور تدريجي",fadeOut:"اختفاء تدريجي",
blend:"نمط الدمج",blendModes:{normal:"عادي",screen:"شاشة",overlay:"تراكب",multiply:"ضرب",lighten:"تفتيح",darken:"تغميق",difference:"فرق"},
crop:"قص الصورة",cropL:"يسار",cropR:"يمين",cropT:"أعلى",cropB:"أسفل",flipH:"قلب أفقي",flipV:"قلب رأسي",
brightness:"السطوع",contrast:"التباين",saturate:"التشبع",grayscale:"أبيض وأسود",sepia:"سيبيا",hue:"تدرج اللون",blur:"ضبابية",invert:"عكس الألوان",temperature:"حرارة اللون",tint:"صبغة",
posX:"الموضع الأفقي",posY:"الموضع الرأسي",scale:"الحجم",rotation:"الدوران",opacity:"الشفافية",
addKey:"◆ إطار مفتاحي عند المؤشر",keys:"إطارات",animHint:"حرّك المؤشر، غيّر القيمة، واضغط ◆ لتثبيت إطار مفتاحي. القيم تتحرك بين الإطارات.",
textContent:"النص",fontSize:"الحجم",color:"اللون",font:"الخط",bg:"الخلفية",noBg:"بدون",align:"المحاذاة",
alignL:"يسار",alignC:"وسط",alignR:"يمين",
exportTitle:"التصدير",expRender:"تجهيز الإطارات",expAudio:"دمج الصوت",expEncode:"الترميز",expDone:"التصدير جاهز",
download:"تحميل MP4",downloadWebm:"تحميل WebM",expCancel:"أُلغي",expErr:"فشل التصدير",
t_imported:"أُضيف للوسائط",t_added:"أُضيف للمخطط الزمني",t_split:"تم القص",t_saved:"المشروع محفوظ على جهازك",
t_needClip:"حدد مقطعًا أولًا",t_noKey:"حدد مقطعًا وحرّك المؤشر",t_new:"مشروع جديد",
t_expSlow:"المشاريع الطويلة تأخذ وقتًا: الإطارات تُرسم واحدًا واحدًا على الموبايل.",
t_restore:"تم استعادة آخر مشروع",t_noSupport:"ترميز MP4 غير مدعوم هنا، سيتم استخدام WebM",
emptyTl:"المخطط الزمني فارغ. أضف وسائط أولًا.",
fit:"احتواء",fill:"ملء",free:"حر",speed:"السرعة",language:"English",
undo:"تراجع",redo:"إعادة",transIn:"انتقال الدخول",transOut:"انتقال الخروج",
tr_fade:"تلاشي",tr_slideL:"انزلاق من اليسار",tr_slideR:"انزلاق من اليمين",tr_slideU:"انزلاق من الأعلى",tr_slideD:"انزلاق من الأسفل",tr_zoom:"تكبير",tr_wipe:"مسح",tr_spin:"دوران",tr_iris:"دائري",tr_blur:"ضبابي",tr_glitch:"خلل رقمي",tr_flip:"قلب",
chroma:"كروما (إزالة خلفية)",tolerance:"الحساسية",smoothing:"نعومة الحواف",
sticker:"✦ ملصق",captionTab:"ترجمة",capHint:"الصق ترجمة SRT (تُحفظ توقيتاتها) أو سطرًا لكل جملة (تبدأ الأسطر من المؤشر).",capPer:"ثوانٍ لكل سطر",capAdd:"إضافة الترجمة",capAdded:"أُضيفت الترجمة",capNone:"لا شيء للإضافة",pip:"قوالب الموضع",pipFull:"كامل",
shapeTab:"ملصق",shType:"الشكل",sh_rect:"مستطيل",sh_circle:"دائرة",sh_star:"نجمة",sh_arrow:"سهم",sh_heart:"قلب",shFilled:"مصمت",shSize:"الحجم",
vo:"تعليق صوتي",voOn:"جاري تسجيل التعليق الصوتي… اضغط 🎙 للإيقاف",voNoMic:"الميكروفون غير متاح",slideshow:"سلايد شو من الصور",
designBtn:"✏ تصميم",t_design:"اتضافت طبقة تصميم",paint:"ارسم",moveTool:"تحريك",eraser:"مساحة",
bSize:"حجم الفرشاة",bOpacity:"شفافية الفرشاة",bColor:"لون الفرشاة",undoStroke:"تراجع عن خط",clearPaint:"مسح الرسم",
paintHint:"وضع الرسم: اسحب على المعاينة للرسم",mask:"قناع",mask_none:"بدون",mask_circle:"دائري",mask_round:"مستدير الحواف",
templates:"قوالب",tpl_title:"مقدمة عنوان",tpl_lower:"شريط سفلي",tpl_story:"ستوري رأسي",tpl_slides:"سلايد شو صور",moreTheme:"◐  فاتح / غامق",moreRec:"⏺  تسجيل",moreAbout:"ⓘ  عن التطبيق والاختصارات",tplText:"\u0642\u0648\u0627\u0644\u0628 \u0627\u0644\u0646\u0635",tplProjects:"\u0642\u0648\u0627\u0644\u0628 \u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639",close:"\u0625\u063a\u0644\u0627\u0642",welH:"\u0645\u0631\u062d\u0628\u0627\u064b \u0628\u0643 \u0641\u064a PRISM",wel1:"<b>\u0623\u0636\u0641 \u0627\u0644\u0648\u0633\u0627\u0626\u0637</b>: \u0627\u0641\u062a\u062d \u062a\u0628\u0648\u064a\u0628 \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0648\u0627\u0633\u062a\u0648\u0631\u062f \u0641\u064a\u062f\u064a\u0648 \u0623\u0648 \u0635\u0648\u0631 \u0623\u0648 \u0635\u0648\u062a.",wel2:"<b>\u0639\u062f\u0651\u0644</b>: \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0645\u0642\u0637\u0639 \u062b\u0645 \u0642\u0633\u0651\u0645\u0647 \u0648\u0623\u0636\u0641 \u0646\u0635 \u0648\u062a\u0623\u062b\u064a\u0631\u0627\u062a \u0648\u0643\u064a \u0641\u0631\u064a\u0645.",wel3:"<b>\u0635\u062f\u0651\u0631</b>: \u0627\u062d\u0641\u0638 MP4 \u0623\u0648 WebM \u0623\u0648 GIF. \u0643\u0644 \u0634\u063a\u0644\u0643 \u0628\u064a\u0641\u0636\u0644 \u0639\u0644\u0649 \u062c\u0647\u0627\u0632\u0643.",welStart:"\u0627\u0628\u062f\u0623",psTitle:"\u0627\u0633\u062a\u0648\u062f\u064a\u0648 \u0627\u0644\u0635\u0648\u0631",psMove:"\u062a\u062d\u0631\u064a\u0643",psAdjust:"\u062a\u0639\u062f\u064a\u0644",psText:"\u0646\u0635",psBrush:"\u0641\u0631\u0634\u0627\u0629",psEraser:"\u0645\u0645\u062d\u0627\u0629",psOpacity:"\u0627\u0644\u0634\u0641\u0627\u0641\u064a\u0629",psBlend:"\u0627\u0644\u062f\u0645\u062c",psFilter:"\u0627\u0644\u0641\u0644\u062a\u0631",psBri:"\u0627\u0644\u0633\u0637\u0648\u0639",psCon:"\u0627\u0644\u062a\u0628\u0627\u064a\u0646",psSat:"\u0627\u0644\u062a\u0634\u0628\u0639",psBlur:"\u0627\u0644\u062a\u0645\u0648\u064a\u0647",psGray:"\u0623\u0628\u064a\u0636 \u0648\u0623\u0633\u0648\u062f",psSep:"\u0633\u064a\u0628\u064a\u0627",psInv:"\u0639\u0643\u0633 \u0627\u0644\u0623\u0644\u0648\u0627\u0646",psHue:"\u062f\u0631\u062c\u0629 \u0627\u0644\u0644\u0648\u0646",psContent:"\u0645\u062d\u062a\u0648\u0649 \u0627\u0644\u0646\u0635",psSize:"\u0627\u0644\u062d\u062c\u0645",psColor:"\u0627\u0644\u0644\u0648\u0646",psBold:"\u0639\u0631\u064a\u0636",psPaintHint:"\u0627\u0633\u062d\u0628 \u0639\u0644\u0649 \u0627\u0644\u0644\u0648\u062d\u0629 \u0644\u0644\u0631\u0633\u0645. \u0627\u0644\u0645\u0645\u062d\u0627\u0629 \u0628\u062a\u0645\u0633\u062d \u0623\u062c\u0632\u0627\u0621 \u0645\u0646 \u0627\u0644\u0637\u0628\u0642\u0629 \u0627\u0644\u0645\u062d\u062f\u062f\u0629.",psMoveHint:"\u0627\u0633\u062d\u0628 \u0639\u0634\u0627\u0646 \u062a\u062d\u0631\u0643 \u0627\u0644\u0637\u0628\u0642\u0629 \u0627\u0644\u0645\u062d\u062f\u062f\u0629. \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0637\u0628\u0642\u0629 \u0639\u0634\u0627\u0646 \u062a\u062d\u062f\u062f\u0647\u0627.",psScale:"\u0627\u0644\u062a\u0643\u0628\u064a\u0631",psRotate:"\u0627\u0644\u062a\u062f\u0648\u064a\u0631",psAddLayer:"\u0625\u0636\u0627\u0641\u0629 \u0637\u0628\u0642\u0629",psDelLayer:"\u062d\u0630\u0641 \u0627\u0644\u0637\u0628\u0642\u0629",psVis:"\u0625\u0638\u0647\u0627\u0631 / \u0625\u062e\u0641\u0627\u0621 \u0627\u0644\u0637\u0628\u0642\u0629",psAddText:"\u0646\u0635",psAddImg:"\u0635\u0648\u0631\u0629",psAddDraw:"\u0637\u0628\u0642\u0629 \u0631\u0633\u0645",psDraw:"\u0631\u0633\u0645",psBase:"\u0627\u0644\u062e\u0644\u0641\u064a\u0629",psNewText:"\u0646\u0635 \u062c\u062f\u064a\u062f",psTag:"\u0637\u0628\u0642\u0627\u062a \u0648\u0645\u0627\u0633\u0643\u0627\u062a \u0648\u0641\u0644\u0627\u062a\u0631 \u0648\u0646\u0635\u0648\u0635. \u062a\u0639\u062f\u064a\u0644 \u0635\u0648\u0631 \u062d\u0642\u064a\u0642\u064a \u0639\u0644\u0649 \u062c\u0647\u0627\u0632\u0643.",psPick:"\u0627\u062e\u062a\u0627\u0631 \u0635\u0648\u0631\u0629",psFromLib:"\u0623\u0648 \u0645\u0646 \u0627\u0644\u0648\u0633\u0627\u0626\u0637 \u0628\u062a\u0627\u0639\u062a\u0643",psExport:"\u062a\u0635\u062f\u064a\u0631",psSavePng:"\u0627\u062d\u0641\u0638 PNG \u0641\u064a \u0627\u0644\u0648\u0633\u0627\u0626\u0637",psSaveJpg:"\u0627\u062d\u0641\u0638 JPG \u0641\u064a \u0627\u0644\u0648\u0633\u0627\u0626\u0637",psSaveTl:"\u0627\u062d\u0641\u0638 PNG \u0648\u0636\u064a\u0641\u0647\u0627 \u0644\u0644\u062a\u0627\u064a\u0645 \u0644\u0627\u064a\u0646",psDownload:"\u062d\u0645\u0651\u0644 PNG",psBack:"\u0631\u062c\u0648\u0639",psDone:"\u0627\u062a\u0636\u0627\u0641\u062a \u0644\u0644\u0648\u0633\u0627\u0626\u0637 \u0628\u062a\u0627\u0639\u062a\u0643",rcTitle:"\u062a\u0633\u062c\u064a\u0644",rcCam:"\u0643\u0627\u0645\u064a\u0631\u0627 + \u0645\u0627\u064a\u0643",rcScr:"\u0627\u0644\u0634\u0627\u0634\u0629",rcPip:"\u0627\u0644\u0634\u0627\u0634\u0629 + \u0641\u0642\u0627\u0639\u0629 \u0643\u0627\u0645\u064a\u0631\u0627",rcMic:"\u0627\u0644\u0645\u0627\u064a\u0643\u0631\u0648\u0641\u0648\u0646",rcCount:"\u0639\u062f 3 \u062b\u0648\u0627\u0646\u064a",rcPause:"\u0625\u064a\u0642\u0627\u0641 \u0645\u0624\u0642\u062a",rcResume:"\u0627\u0633\u062a\u0626\u0646\u0627\u0641",rcStop:"\u0642\u0641 \u0648\u0636\u064a\u0641\u0647 \u0644\u0644\u0648\u0633\u0627\u0626\u0637",rcAdded:"\u0627\u062a\u0636\u0627\u0641 \u0644\u0644\u0648\u0633\u0627\u0626\u0637",rcFail:"\u0645\u0642\u062f\u0631\u062a\u0634 \u0623\u0628\u062f\u0623: \u0627\u0644\u0625\u0630\u0646 \u0645\u062a\u0631\u0641\u0636 \u0623\u0648 \u063a\u064a\u0631 \u0645\u062f\u0639\u0648\u0645",rcRecording:"\u0628\u0633\u062c\u0644…",rcPaused:"\u0645\u0648\u0642\u0648\u0641 \u0645\u0624\u0642\u062a\u0627\u064b",rcStopFirst:"\u0642\u0641 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u0623\u0648\u0644",csTitle:"\u0627\u0633\u062a\u0648\u062f\u064a\u0648 \u0627\u0644\u0645\u0648\u0644\u062f",csPublish:"\u0627\u0644\u0646\u0634\u0631",csSchedule:"\u0627\u0644\u062c\u062f\u0648\u0644\u0629",csStats:"\u0627\u0644\u0625\u062d\u0635\u0627\u0626\u064a\u0627\u062a",csPubNote:"\u062c\u0647\u0632 \u0627\u0644\u0645\u0642\u0627\u0633 \u0627\u0644\u0635\u062d \u0644\u0643\u0644 \u0645\u0646\u0635\u0629\u060c \u0635\u062f\u0651\u0631\u060c \u0648\u0627\u0646\u0634\u0631 \u0645\u0646 \u062a\u0637\u0628\u064a\u0642 \u0627\u0644\u0645\u0646\u0635\u0629. \u0639\u0644\u0651\u0645 \u0639\u0644\u0649 \u0627\u0644\u0644\u064a \u0639\u0645\u0644\u062a\u0647 \u0639\u0634\u0627\u0646 \u062a\u0628\u0642\u0649 \u0645\u062a\u0627\u0628\u0639.",csPrepare:"\u062c\u0647\u0632 \u0627\u0644\u062a\u0635\u062f\u064a\u0631",csExported:"\u062a\u0635\u062f\u0631",csPosted:"\u0627\u062a\u0646\u0634\u0631",csAddReminder:"\u0623\u0636\u0641 \u062a\u0630\u0643\u064a\u0631",csTitlePh:"\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u062a\u0630\u0643\u064a\u0631",csNothing:"\u0645\u0627\u0641\u064a\u0634 \u0645\u0648\u0627\u0639\u064a\u062f \u0645\u062a\u062c\u062f\u0648\u0644\u0629.",csDue:"\u062d\u0627\u0646 \u0648\u0642\u062a\u0647",csDelete:"\u062d\u0630\u0641",csLocal:"\u0625\u062d\u0635\u0627\u0626\u064a\u0627\u062a \u0639\u0644\u0649 \u062c\u0647\u0627\u0632\u0643 \u0628\u0633: \u0627\u0644\u0644\u064a \u0627\u0644\u062a\u0637\u0628\u064a\u0642 \u0633\u062c\u0644\u0647 \u0647\u0646\u0627. \u0645\u0641\u064a\u0634 \u062d\u0633\u0627\u0628 \u0648\u0644\u0627 \u0631\u0641\u0639.",csExports:"\u0641\u064a\u062f\u064a\u0648\u0647\u0627\u062a \u0645\u0635\u062f\u0631\u0629",csPhotos:"\u0635\u0648\u0631 \u0645\u0635\u062f\u0631\u0629",csRecs:"\u062a\u0633\u062c\u064a\u0644\u0627\u062a",csPosts:"\u0645\u0646\u0634\u0648\u0631\u0627\u062a",csProjects:"\u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639",csRecent:"\u0623\u062d\u062f\u062b \u0646\u0634\u0627\u0637",bcTitle:"\u0627\u0644\u0628\u062b",bcScene:"\u0645\u0634\u0647\u062f",bcAddScene:"\u0623\u0636\u0641 \u0645\u0634\u0647\u062f",bcAddSource:"\u0623\u0636\u0641 \u0645\u0635\u062f\u0631",bcCam:"\u0643\u0627\u0645\u064a\u0631\u0627",bcScreen:"\u0634\u0627\u0634\u0629",bcImage:"\u0635\u0648\u0631\u0629 / \u0644\u0648\u062c\u0648",bcText:"\u0646\u0635",bcGoLive:"\u0627\u0628\u062f\u0623 \u0627\u0644\u0645\u0639\u0627\u064a\u0646\u0629",bcStopPr:"\u0642\u0641 \u0627\u0644\u0645\u0639\u0627\u064a\u0646\u0629",bcRec:"\u0633\u062c\u0644 \u0627\u0644\u0645\u0643\u0633",bcRecStop:"\u0642\u0641 \u0627\u0644\u062a\u0633\u062c\u064a\u0644",bcSaved:"\u0627\u062a\u062d\u0641\u0638 \u0641\u064a \u0627\u0644\u0648\u0633\u0627\u0626\u0637",bcSize:"\u0627\u0644\u062d\u062c\u0645",bcPosX:"\u0627\u0644\u0645\u0643\u0627\u0646 \u0623\u0641\u0642\u064a",bcPosY:"\u0627\u0644\u0645\u0643\u0627\u0646 \u0631\u0623\u0633\u064a",bcReconnect:"\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u062a\u0648\u0635\u064a\u0644",bcHint:"\u0627\u0628\u0646\u064a \u0645\u0634\u0627\u0647\u062f \u0632\u064a OBS: \u0636\u064a\u0641 \u0645\u0635\u0627\u062f\u0631 (\u0643\u0627\u0645\u064a\u0631\u0627\u060c \u0634\u0627\u0634\u0629\u060c \u0635\u0648\u0631\u0629\u060c \u0646\u0635)\u060c \u0631\u062a\u0628\u0647\u0627 \u0628\u0627\u0644\u0633\u062d\u0628\u060c \u0648\u0633\u062c\u0644 \u0627\u0644\u0645\u0643\u0633. \u0627\u0644\u0628\u062b \u0627\u0644\u0645\u0628\u0627\u0634\u0631 RTMP \u0644\u064a\u0648\u062a\u064a\u0648\u0628/\u062a\u0648\u064a\u062a\u0634/\u062a\u064a\u0643 \u062a\u0648\u0643 \u0628\u064a\u0634\u062a\u063a\u0644 \u0645\u0646 \u062a\u0637\u0628\u064a\u0642 \u0627\u0644\u0643\u0645\u0628\u064a\u0648\u062a\u0631.",
expFormat:"الصيغة",expQuality:"الجودة",expScale:"الدقة",qLow:"ملف صغير",qMed:"متوازن",qHigh:"أعلى جودة",
snapshot:"حفظ إطار PNG",expOpts:"خيارات التصدير",tplNeedEmpty:"القالب ده محتاج تايم لاين فاضي",
motion:"حركة جاهزة",mo_none:"بدون",mo_shake:"اهتزاز",mo_pulse:"نبض",mo_float:"طفو",mo_wobble:"تمايل",mo_bounceIn:"دخول قافز",mo_spinIn:"دخول دوّار",
pixelate:"بكسلة",vignette:"تظليل الحواف",presets:"قوالب جاهزة",pr_vivid:"حيوي",pr_cinema:"سينمائي",pr_bw:"أبيض وأسود",pr_warm:"دافئ",pr_cold:"بارد",pr_faded:"باهت",
outline:"حد خارجي",ow:"سماكة الحد",spacing:"تباعد الحروف",lineH:"ارتفاع السطر",shadowBlurLbl:"ظل",textAnim:"حركة الظهور",
tan_none:"بدون",tan_typewriter:"آلة كاتبة",tan_fadeUp:"صعود مع ظهور",tan_pop:"قفزة",tan_slideL:"انزلاق",
kfSet:"تم تثبيت إطار مفتاحي",kfDel:"تم حذف الإطار",noAudio:"لا صوت في المقاطع",mixErr:"تم تخطي الصوت (غير مدعوم)",
track:"مسار",textTrack:"مسار نصوص",
bgColor:"لون الخلفية",easing:"نعومة الحركة",ea_linear:"خطي",ea_easeIn:"بداية ناعمة",ea_easeOut:"نهاية ناعمة",ea_easeInOut:"ناعمة من الطرفين",freeze:"❄ تجميد إطار",t_frozen:"تم تجميد الإطار",detach:"♪ فصل الصوت",t_detached:"تم فصل الصوت",
downloadGif:"تحميل GIF",gifNote:"GIF من غير صوت؛ أول ١٠ ثواني بس",sh_line:"خط",sh_triangle:"مثلث",sh_bubble:"فقاعة كلام",
music:"موسيقى",genMusic:"توليد مقطع موسيقي",mood_chill:"هادي",mood_upbeat:"حماسي",mood_dark:"غامض",mood_bright:"مشرق",t_music:"اتضافت الموسيقى",
kenBurns:"كين بيرنز",kb_none:"بدون",kb_zoomIn:"تقريب",kb_zoomOut:"إبعاد",kb_panL:"تحريك لليسار",kb_panR:"تحريك لليمين",kb_panU:"تحريك لفوق",kb_panD:"تحريك لتحت",
wavNote:"صوت بس من غير فيديو (WAV)",
fpsLbl:"معدل الإطارات",tan_zoomIn:"تقريب",tan_spinIn:"دخول دوّار",tan_blurUp:"ضبابي لفوق",waveBoost:"تكبير الموجة",
curve:"انحناء",nudge:"إزاحة",splitAll:"تقسيم الكل",resetFx:"تصفير الفلاتر",
mute:"كتم",hide:"إخفاء",lock:"قفل",fit:"ملاءمة",t_locked:"المسار مقفل",
msel:"تحديد متعدد",t_mselOn:"التحديد المتعدد شغال: اضغط على المقاطع لإضافتها أو إزالتها",t_deletedN:"اتحذف {n} مقطع",t_dupN:"اتنسخ {n} مقطع",
reverse:"عكس",t_revNote:"عكس: الفيديو وصوت التصدير بيمشوا بالعكس؛ المعاينة الحية بتعرض الفريمات بس من غير صوت",
beatSync:"علامات الإيقاع",t_scanning:"بنحلل الإيقاع…",t_noBeats:"مفيش إيقاع واضح",t_beats:"اتضاف {n} علامة إيقاع",
ramp:"تدرج السرعة",ramp_off:"بدون",ramp_in:"من بطيء لسريع",ramp_out:"من سريع لبطيء",ramp_mid:"تبطئة في النص",stickers:"ملصقات",photoTools:"أدوات الصورة",shadowOn:"ظل",corners:"زوايا مدورة",borderW:"إطار",
voice:"تغيير الصوت",search:"بحث",v_chipmunk:"سنجاب",v_deep:"عميق",v_robot:"روبوت",v_echo:"صدى",
tp_neon:"نيون",tp_minimal:"بسيط",tp_shadow:"بظل",tp_outline:"محدد",tp_box:"في صندوق",
grid:"شبكة",
projects:"المشاريع",projectsHint:"محفوظة على جهازك. اضغط على مشروع لفتحه.",newProject:"+ مشروع جديد",openProject:"فتح",duplicateP:"تكرار",deleteP:"حذف",confirmDelP:"حذف هذا المشروع؟ ملفات الوسائط هتفضل على جهازك.",t_pOpened:"تم فتح المشروع",t_pDup:"تم تكرار المشروع",fitBlur:"ملء ضبابي",duck:"خفض باقي الصوت",duckHint:"بيخفض باقي الأصوات أثناء تشغيل المقطع ده",emojis:"إيموجي",close2:"إغلاق"}};
/* 98 languages: Arabic + English written by hand; the other 96 are machine-translated dictionaries
   in /i18n/<code>.json (English source text as key), loaded only when a language is chosen. */
const WL="en ar es fr de pt it nl sv da no fi pl cs sk hu ro bg el hr sr sl uk ru be lt lv et tr az ka hy he fa ur ps ku hi bn pa gu mr ta te kn ml si ne zh-CN zh-TW ja ko th vi id ms tl my km lo mn kk uz ky tg sw am ha yo ig zu xh af so sn mg ny rw ht ceb haw sm la eo is ga cy mt sq mk bs ca eu gl lb fy yi sd".split(" ");
const RTLS=["ar","he","fa","ur","ps","sd","yi"];
let LANG=localStorage.getItem("prism-lang")||"en";
let XT=null;
const T=k=>{
  const en=I18N.en[k];
  if(XT){
    if(typeof en==="string"){const v=XT[en];if(typeof v==="string"&&v)return v;}
    if(en&&typeof en==="object"){const o={};for(const kk in en)o[kk]=XT[en[kk]]||en[kk];return o;}
  }
  return (I18N[LANG]&&I18N[LANG][k])||en||k;
};
function lname(c){try{const n=new Intl.DisplayNames([c],{type:"language"}).of(c);return n.charAt(0).toUpperCase()+n.slice(1);}catch(e){return c;}}
function buildLsel(){
  const sel=$("lsel");if(!sel)return;
  if(!sel.options.length){
    const rest=WL.filter(c=>c!=="en"&&c!=="ar").map(c=>[c,lname(c)]).sort((a,b)=>a[1].localeCompare(b[1]));
    sel.innerHTML='<option value="en">English</option><option value="ar">العربية</option>'+rest.map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join("");
  }
  sel.value=WL.includes(LANG)?LANG:"en";
}
/* ---------- Permissions (camera, mic, screen) ---------- */
const PRM=(()=>{
  const ar=()=>LANG==="ar";
  const TXT={
    cam:["Camera","الكاميرا"],mic:["Microphone","الميكروفون"],scr:["Screen capture","تسجيل الشاشة"]
  };
  function kindOf(c){return c==="scr"?"scr":(c&&c.video)?"cam":"mic";}
  function explain(kind,err){
    const n=(TXT[kind]||TXT.mic)[ar()?1:0];const nm=err&&err.name||"";
    if(nm==="NotFoundError"||nm==="OverconstrainedError")return ar()?("مفيش "+n+" متاحة على الجهاز ده."):("No "+n.toLowerCase()+" was found on this device.");
    if(nm==="NotReadableError"||nm==="AbortError")return ar()?(n+" مشغولة في تطبيق تاني. اقفل التطبيق التاني وجرب تاني."):(n+" is being used by another app. Close it and try again.");
    if(nm==="SecurityError"||!window.isSecureContext)return ar()?"المتصفح بيمنع الوصول هنا. افتح البرنامج من الرابط الآمن (https) أو من التطبيق.":"This page cannot ask for access here. Open PRISM from its https link or the installed app.";
    return ar()?("تم رفض إذن "+n+". افتح إعدادات الجهاز أو المتصفح (أو التطبيق) واسمح بالإذن، وبعدين اضغط حاول تاني."):(n+" access was denied. Allow it in your device, browser or app settings, then tap Retry.");
  }
  function dialog(kind,err){
    return new Promise(res=>{
      let d=document.getElementById("permDlg");if(d)d.remove();
      d=document.createElement("div");d.id="permDlg";
      d.style.cssText="position:fixed;inset:0;z-index:140;display:flex;align-items:center;justify-content:center;background:rgba(2,1,4,.8);padding:16px";
      const b=document.createElement("div");
      b.style.cssText="background:var(--panel2);border:1px solid var(--line);border-radius:16px;max-width:380px;width:100%;padding:20px;text-align:center";
      const h=document.createElement("div");h.style.cssText="font-size:17px;font-weight:800;margin-bottom:8px";
      h.textContent=(TXT[kind]||TXT.mic)[ar()?1:0];
      const p=document.createElement("div");p.style.cssText="font-size:13.5px;color:var(--dim);margin-bottom:14px;line-height:1.5";p.textContent=explain(kind,err);
      const r=document.createElement("button");r.className="accent";r.style.cssText="width:100%;margin-bottom:6px";r.textContent=ar()?"حاول تاني":"Retry";
      const c=document.createElement("button");c.style.width="100%";c.textContent=ar()?"إلغاء":"Cancel";
      r.onclick=()=>{d.remove();res(true);};c.onclick=()=>{d.remove();res(false);};
      b.appendChild(h);b.appendChild(p);b.appendChild(r);b.appendChild(c);d.appendChild(b);document.body.appendChild(d);
    });
  }
  async function run(fn,kind,silent){
    for(;;){
      if(!navigator.mediaDevices){const e=new Error("unsupported");e.name="SecurityError";if(!silent&&!(await dialog(kind,e)))throw e;else if(silent)throw e;continue;}
      try{return await fn();}
      catch(e){
        if(silent)throw e;
        if(!(await dialog(kind,e)))throw e;
      }
    }
  }
  return{
    user:(c,silent)=>run(()=>navigator.mediaDevices.getUserMedia(c),kindOf(c),silent),
    display:(c,silent)=>run(()=>navigator.mediaDevices.getDisplayMedia(c),"scr",silent),
    persist:()=>{try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}}
  };
})();
try{PRM.persist();}catch(e){}
async function loadPack(c){
  try{
    const r=await fetch("i18n/"+c+".json",{cache:"force-cache"});
    if(!r.ok)throw new Error("http "+r.status);
    return await r.json();
  }catch(e){
    /* file:// contexts (desktop app, Android app) cannot fetch local files; a script tag can. */
    return await new Promise((res,rej)=>{
      try{
        window.__I18NPACK=null;
        const s=document.createElement("script");s.src="i18n/"+c+".js";s.charset="utf-8";
        s.onload=()=>{const pk=window.__I18NPACK;window.__I18NPACK=null;pk?res(pk):rej(new Error("empty pack"));};
        s.onerror=()=>rej(new Error("no pack"));
        document.head.appendChild(s);
      }catch(err){rej(err);}
    });
  }
}
async function setLang(c){
  LANG=WL.includes(c)?c:"en";
  localStorage.setItem("prism-lang",LANG);
  if(LANG!=="en"&&LANG!=="ar"){
    try{XT=await loadPack(LANG);}
    catch(e){XT=null;toast("Language pack unavailable, showing English");LANG="en";const sl=$("lsel");if(sl)sl.value="en";}
  }else XT=null;
  applyI18n();
}
function applyI18n(){
  document.documentElement.lang=LANG;
  document.documentElement.dir=RTLS.includes(LANG)?"rtl":"ltr";
  buildLsel();
  document.querySelectorAll("[data-i]").forEach(el=>{const v=T(el.dataset.i);if(typeof v==="string")el.textContent=v;});
  buildTabs();renderTimeline();drawPreview();
  trAttrs();
}
/* Translate tooltips, aria-labels and placeholders too (original English kept in data-o-*). */
let _arRev=null;
function trAttr(v){
  if(LANG==="en")return v;
  if(LANG==="ar"){if(!_arRev){_arRev={};for(const k in I18N.en){const e=I18N.en[k];if(typeof e==="string"&&I18N.ar&&typeof I18N.ar[k]==="string")_arRev[e]=I18N.ar[k];}}return _arRev[v]||(typeof AB_AR!=="undefined"&&AB_AR[v])||v;}
  if(XT){const t=XT[v];if(typeof t==="string"&&t)return t;}
  return v;
}
function trAttrs(root){
  const A=["title","aria-label","placeholder"];
  (root||document).querySelectorAll("[title],[aria-label],[placeholder]").forEach(el=>{
    A.forEach(a=>{
      const cur=el.getAttribute(a);if(cur==null||cur==="")return;
      const dk="data-o-"+a;let o=el.getAttribute(dk);
      if(o==null||(el.getAttribute("data-t-"+a)!==cur)){o=cur;el.setAttribute(dk,o);}
      const v=trAttr(o);
      if(v!==cur){el.setAttribute(a,v);}
      el.setAttribute("data-t-"+a,v);
    });
  });
}
(function(){let t=null;try{new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{try{trAttrs()}catch(e){}},400)}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}})();

/* ---------- State ---------- */
const S={
  name:"Untitled Project", W:1280, H:720, fps:30,
  tracks:[], media:{}, sel:null, t:0, playing:false, pps:56, vo:false,
  counter:{media:0,text:0}, pid:null, markers:[], loop:false, msel:[], mselMode:false
};
function newTrack(kind){const n=kind==="text"?++S.counter.text:++S.counter.media;
  const tr={id:uid(),kind,label:(kind==="text"?"T":"V")+n,clips:[]};S.tracks.push(tr);return tr;}
function findClip(ref){if(!ref)return null;
  for(const tr of S.tracks)for(const c of tr.clips)if(c.id===ref.clipId)return{tr,c};return null;}
function selClip(){return findClip(S.sel);}
function projectEnd(){let e=0;for(const tr of S.tracks)for(const c of tr.clips)e=Math.max(e,c.start+c.dur);return e;}

function baseClip(kind){return{id:uid(),kind,start:0,dur:4,in:0,mediaId:null,name:"clip",
  props:{x:.5,y:.5,scale:1,rot:0,opacity:1},kf:{x:[],y:[],scale:[],rot:[],opacity:[],volume:[]},
  fx:{brightness:100,contrast:100,saturate:100,grayscale:0,sepia:0,hue:0,blur:0,invert:0,pixelate:0,vignette:0},
  fadeIn:0,fadeOut:0,volume:1,blend:"normal",fit:"fit",speed:1,transIn:"fade",transOut:"fade",
  chroma:{on:false,color:"#00ff00",tol:60,smooth:15},
  shape:{type:"star",color:"#ff2d95",size:220,filled:true},textAnim:"none",motion:"none",
  crop:{x:0,y:0,w:1,h:1},flipX:false,flipY:false,design:null,mask:"none",
  radius:12,shadowOn:false,shadowBlur:24,borderW:0,borderColor:"#ffffff",voice:"none",
  text:{str:"Text",size:64,color:"#ffffff",weight:700,font:"Inter, system-ui, sans-serif",bg:null,align:"center",outline:"#000000",outlineW:0,shadowBlur:null,shadowColor:null,spacing:0,lineH:1.25}};}

/* ---------- Google fonts ---------- */
const GFONTS=["Poppins","Montserrat","Bebas Neue","Oswald","Playfair Display","Lobster","Cairo","Amiri"];
const _gfontLoaded={};
async function ensureFont(fam){
  if(!fam||_gfontLoaded[fam])return;
  const base=fam.split(",")[0].replace(/['"]/g,"").trim();
  _gfontLoaded[fam]=1;
  if(!GFONTS.includes(base))return;
  try{
    if(!document.querySelector('link[data-gf="'+base+'"]')){
      const l=document.createElement("link");l.rel="stylesheet";l.dataset.gf=base;
      l.href="https://fonts.googleapis.com/css2?family="+encodeURIComponent(base).replace(/%20/g,"+")+":wght@400;700;900&display=swap";
      document.head.appendChild(l);
    }
    await document.fonts.load('700 64px "'+base+'"');
    await document.fonts.load('400 64px "'+base+'"');
  }catch(e){}
}
async function ensureProjectFonts(){
  const fams=new Set();
  for(const tr of S.tracks)for(const c of tr.clips){if(c.text&&c.text.font)fams.add(c.text.font);}
  for(const f of fams)await ensureFont(f);
}

/* ---------- Keyframes ---------- */
function easeF(mode,f){
  if(mode==="easeIn")return f*f*f;
  if(mode==="easeOut")return 1-Math.pow(1-f,3);
  if(mode==="easeInOut")return f<0.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2;
  return f;
}
function kfVal(c,prop,lt){
  const k=c.kf[prop];
  if(!k||!k.length)return c.props[prop]!=null?c.props[prop]:c[prop];
  if(lt<=k[0].t)return k[0].v;
  if(lt>=k[k.length-1].t)return k[k.length-1].v;
  for(let i=0;i<k.length-1;i++){const a=k[i],b=k[i+1];
    if(lt>=a.t&&lt<=b.t){const f0=(lt-a.t)/Math.max(1e-6,b.t-a.t);const f=easeF(c.kfEase,f0);return a.v+(b.v-a.v)*f;}}
  return c.props[prop]!=null?c.props[prop]:c[prop];
}
function kfSet(c,prop,lt,v){
  const k=c.kf[prop]=c.kf[prop]||[],e=0.02;
  for(const pt of k)if(Math.abs(pt.t-lt)<e){pt.v=v;return"upd";}
  k.push({t:lt,v});k.sort((a,b)=>a.t-b.t);return"add";
}
function kfDelAt(c,prop,lt){const k=c.kf[prop]=c.kf[prop]||[];const i=k.findIndex(p=>Math.abs(p.t-lt)<0.02);
  if(i>=0){k.splice(i,1);return true;}return false;}

/* ---------- Toast ---------- */
let toastT=null;
function toast(m){const el=$("toast");el.textContent=m;el.classList.add("show");
  clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("show"),2200);}

/* ---------- Media import ---------- */
const fileBytes={}; // mediaId -> ArrayBuffer (for audio mix)
async function importFiles(list){
  for(const f of list){
    const url=URL.createObjectURL(f);const id=uid();
    if(f.type.startsWith("video")){
      const v=document.createElement("video");
      v.src=url;v.preload="auto";v.muted=true;v.playsInline=true;v.loop=false;v.crossOrigin="anonymous";
      await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=rej;});
      S.media[id]={id,name:f.name.replace(/\.[^.]+$/,""),type:"video",el:v,dur:v.duration||5,
        w:v.videoWidth||1280,h:v.videoHeight||720,thumb:null};
      try{fileBytes[id]=await f.arrayBuffer();}catch(e){}
      makeThumb(S.media[id]);waveFor(S.media[id]);
    }else if(f.type.startsWith("image")){
      const img=new Image();img.src=url;
      await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;});
      S.media[id]={id,name:f.name.replace(/\.[^.]+$/,""),type:"image",el:img,dur:4,
        w:img.naturalWidth,h:img.naturalHeight,thumb:null};
      makeThumb(S.media[id]);
    }else if(f.type.startsWith("audio")){
      const a=document.createElement("audio");a.src=url;a.preload="auto";
      await new Promise(res=>{a.onloadedmetadata=res;a.onerror=res;});
      if(!isFinite(a.duration)||!a.duration){
        await new Promise(res=>{const h=()=>{if(isFinite(a.duration)&&a.duration){a.removeEventListener("durationchange",h);res();}};
          a.addEventListener("durationchange",h);try{a.currentTime=1e7;}catch(e){}setTimeout(res,1500);});
        try{a.currentTime=0;}catch(e){}
      }
      S.media[id]={id,name:f.name.replace(/\.[^.]+$/,""),type:"audio",el:a,dur:isFinite(a.duration)&&a.duration?a.duration:5,w:0,h:0,thumb:null};
      try{fileBytes[id]=await f.arrayBuffer();}catch(e){}
      waveFor(S.media[id]);
    }else{continue;}
    saveMediaBlob(id,f);
  }
  toast(T("t_imported"));renderMediaGrid();saveProject(true);
}
function makeThumb(m){
  if(m.type==="audio"){m.thumb=null;return;}
  const cv=document.createElement("canvas");cv.width=160;cv.height=100;const x=cv.getContext("2d");
  x.fillStyle="#000";x.fillRect(0,0,160,100);
  const draw=()=>{const r=Math.min(160/m.w,100/m.h);const w=m.w*r,h=m.h*r;
    try{x.drawImage(m.el,(160-w)/2,(100-h)/2,w,h);}catch(e){} m.thumb=cv;renderMediaGrid();};
  if(m.type==="video"){const v=m.el;const once=()=>{v.removeEventListener("seeked",once);draw();};
    v.addEventListener("seeked",once);try{v.currentTime=Math.min(0.1,(m.dur||1)/2);}catch(e){draw();}
    setTimeout(draw,900);
  }else draw();
}
function renderMediaGrid(){
  const g=$("mediaGrid");if(!g)return;g.innerHTML="";
  const q=(S._mq||"").trim().toLowerCase();
  const items=Object.values(S.media).filter(m=>!q||(m.name||"").toLowerCase().includes(q));
  if(!items.length){g.innerHTML='<div class="muted" style="grid-column:1/-1">'+T("noMedia")+"</div>";return;}
  for(const m of items){
    const d=document.createElement("div");d.className="mitem";
    if(m.thumb)d.appendChild((()=>{const c=document.createElement("canvas");c.width=160;c.height=100;c.getContext("2d").drawImage(m.thumb,0,0);return c;})());
    else if(m.type==="audio"){const ic=document.createElement("div");ic.style.cssText="height:64px;display:flex;align-items:center;justify-content:center;font-size:30px";ic.textContent="🎙";d.appendChild(ic);}
    const mi=document.createElement("div");mi.className="mi";
    mi.innerHTML="<b></b><span>"+(m.type==="image"?"IMG":fmtT(m.dur))+"</span>";
    mi.querySelector("b").textContent=m.name;
    d.appendChild(mi);
    d.onclick=()=>{addClipToTimeline(m.id);};
    g.appendChild(d);
  }
}

/* ---------- Timeline model ops ---------- */
function trackRoom(tr,start,dur){
  return !tr.clips.some(c=>start<c.start+c.dur-0.001&&start+dur>c.start+0.001);
}
function addClipToTimeline(mediaId){
  const m=S.media[mediaId];if(!m)return;
  const c=baseClip(m.type);c.mediaId=mediaId;c.name=m.name;
  c.dur=m.type==="image"?4:m.dur;
  c.start=S.t;
  let tr=S.tracks.find(t=>t.kind==="media"&&trackRoom(t,c.start,c.dur));
  if(!tr)tr=newTrack("media");
  tr.clips.push(c);sortTrack(tr);
  S.sel={clipId:c.id};toast(T("t_added"));
  renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function addTextClip(){
  const c=baseClip("text");c.name="Text";c.start=S.t;c.dur=3;
  c.text.str=LANG==="ar"?"نص جديد":"New text";
  let tr=S.tracks.find(t=>t.kind==="text"&&trackRoom(t,c.start,c.dur));
  if(!tr)tr=newTrack("text");
  tr.clips.push(c);sortTrack(tr);
  S.sel={clipId:c.id};toast(T("t_added"));
  renderTimeline();buildTabs();drawPreview();saveProject(true);
}
const voiceF=v=>v==="chipmunk"?1.5:v==="deep"?0.7:1;
const STICKER_NAMES="grinning laugh love cool mind-blown party cry angry thinking sleep thumbs-up thumbs-down clap pray muscle heart broken-heart fire sparkles star hundred confetti cake bolt rainbow sun moon music check cross arrow bulb".split(" ");
const STICKERS="😀 😂 😍 😎 🤯 🥳 😭 😡 🤔 😴 👍 👎 👏 🙌 💪 ❤️ 💔 🔥 ✨ ⭐ 💯 🎉 🎂 ⚡ 🌈 ☀️ 🌙 🎵 ✅ ❌ ➡️ 💡".split(" ");
async function makeStickerMedia(ch,color){
  const cv=document.createElement("canvas");cv.width=cv.height=256;
  const x=cv.getContext("2d");
  x.font="200px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";
  x.textAlign="center";x.textBaseline="middle";
  x.fillText(ch,128,138);
  if(color){x.globalCompositeOperation="source-in";x.fillStyle=color;x.fillRect(0,0,256,256);x.globalCompositeOperation="source-over";}
  const blob=await new Promise(r=>cv.toBlob(r,"image/png"));
  if(!blob)return null;
  const id="m"+uid();
  saveMediaBlob(id,blob);
  try{fileBytes[id]=await blob.arrayBuffer();}catch(e){}
  const img=new Image();img.src=URL.createObjectURL(blob);
  await new Promise(r=>{img.onload=r;img.onerror=r;});
  S.media[id]={id,name:ch,type:"image",el:img,dur:3,w:256,h:256,thumb:null};
  makeThumb(S.media[id]);
  return id;
}
async function addSticker(ch){
  const id=await makeStickerMedia(ch,null);if(!id)return;
  addClipToTimeline(id);
  const sc=selClip();if(sc){sc.c.sticker={ch,color:null};sc.c.props.scale=0.5;buildTabs();drawPreview();saveProject(true);}
}
async function recolorSticker(c,color){
  if(!c.sticker)return;
  const id=await makeStickerMedia(c.sticker.ch,color);if(!id)return;
  c.mediaId=id;c.sticker.color=color;
  renderTimeline();drawPreview();saveProject(true);
}
function addShapeClip(){
  const c=baseClip("shape");c.name="Sticker";c.start=S.t;c.dur=3;
  let tr=S.tracks.find(t=>t.kind==="text"&&trackRoom(t,c.start,c.dur));
  if(!tr)tr=newTrack("text");
  tr.clips.push(c);sortTrack(tr);
  S.sel={clipId:c.id};toast(T("t_added"));
  renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function parseCaptions(str,perLine){
  str=(str||"").trim();if(!str)return[];
  const cues=[];
  if(/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(str)){
    const re=/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*\r?\n([\s\S]*?)(?=\r?\n\s*\r?\n|$)/g;
    let m;while((m=re.exec(str))){
      const st=+m[1]*3600+(+m[2])*60+(+m[3])+(+m[4])/1000;
      const en=+m[5]*3600+(+m[6])*60+(+m[7])+(+m[8])/1000;
      const txt=m[9].trim().replace(/<[^>]+>/g,"");
      if(txt)cues.push({start:st,dur:Math.max(0.3,en-st),str:txt});
    }
  }else{
    let t=S.t;
    for(const ln of str.split(/\r?\n/).map(l=>l.trim()).filter(Boolean)){
      cues.push({start:t,dur:perLine,str:ln});t+=perLine;
    }
  }
  return cues;
}
function sortTrack(tr){tr.clips.sort((a,b)=>a.start-b.start);}
function splitSelected(){
  const sc=selClip();if(!sc){toast(T("t_needClip"));return;}
  const{tr,c}=sc;
  if(tr.locked){toast(T("t_locked"));return;}
  const lt=S.t-c.start;
  if(lt<=0.05||lt>=c.dur-0.05)return;
  const right=JSON.parse(JSON.stringify(c));right.id=uid();
  right.start=S.t;right.dur=c.dur-lt;
  if(c.kind==="video"||c.kind==="audio")right.in=c.in+lt*(c.speed||1);
  // split keyframes: left keeps t<lt; right shifts
  for(const p of["x","y","scale","rot","opacity","volume"]){
    const lk=(c.kf[p]||[]).filter(k=>k.t<lt);
    const rk=c.kf[p].filter(k=>k.t>=lt).map(k=>({t:k.t-lt,v:k.v}));
    c.kf[p]=lk;right.kf[p]=rk;
  }
  c.dur=lt;
  tr.clips.push(right);sortTrack(tr);
  S.sel={clipId:right.id};
  toast(T("t_split"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function splitAllAtPlayhead(){
  let n=0;
  for(const tr of S.tracks){
    if(tr.locked)continue;
    for(const c of[...tr.clips]){
      const lt=S.t-c.start;
      if(lt<=0.05||lt>=c.dur-0.05)continue;
      const right=JSON.parse(JSON.stringify(c));right.id=uid();
      right.start=S.t;right.dur=c.dur-lt;
      if(c.kind==="video"||c.kind==="audio")right.in=c.in+lt*(c.speed||1);
      for(const p of["x","y","scale","rot","opacity","volume"]){
        const lk=(c.kf[p]||[]).filter(k=>k.t<lt);
        const rk=(c.kf[p]||[]).filter(k=>k.t>=lt).map(k=>({t:k.t-lt,v:k.v}));
        c.kf[p]=lk;right.kf[p]=rk;
      }
      c.dur=lt;tr.clips.push(right);n++;
    }
    sortTrack(tr);
  }
  if(!n){toast(T("t_needClip"));return;}
  toast(T("t_split"));renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function dupSelected(){
  const sc=selClip();if(!sc){toast(T("t_needClip"));return;}
  const group=(S.msel&&S.msel.length>1&&S.msel.includes(sc.c.id))?S.msel.slice():null;
  if(group){
    let n=0;const newSel=[];
    for(const id of group){const f=findClip({clipId:id});if(!f||f.tr.locked)continue;
      const cp=JSON.parse(JSON.stringify(f.c));cp.id=uid();cp.start=f.c.start+f.c.dur+0.05;
      if(!trackRoom(f.tr,cp.start,cp.dur))cp.start=projectEnd()+0.05;
      f.tr.clips.push(cp);sortTrack(f.tr);newSel.push(cp.id);n++;}
    S.msel=newSel;S.sel=newSel.length?{clipId:newSel[0]}:null;
    toast(T("t_dupN").replace("{n}",n));
    renderTimeline();buildTabs();drawPreview();saveProject(true);return;
  }
  const{tr,c}=sc;const n=JSON.parse(JSON.stringify(c));n.id=uid();
  n.start=c.start+c.dur+0.05;
  if(!trackRoom(tr,n.start,n.dur))n.start=projectEnd()+0.05;
  tr.clips.push(n);sortTrack(tr);S.sel={clipId:n.id};
  renderTimeline();buildTabs();drawPreview();saveProject(true);
}
let fxClip=null;
function copyFXSel(){
  const sc=selClip();if(!sc){toast(T("t_needClip"));return;}
  const c=sc.c;
  fxClip=JSON.parse(JSON.stringify({fx:c.fx,chroma:c.chroma,blend:c.blend,speed:c.speed,fadeIn:c.fadeIn,fadeOut:c.fadeOut,volume:c.volume,flipX:c.flipX,flipY:c.flipY,crop:c.crop,motion:c.motion,textAnim:c.textAnim,props:c.props,kf:c.kf,radius:c.radius,shadowOn:c.shadowOn,shadowBlur:c.shadowBlur,borderW:c.borderW,borderColor:c.borderColor}));
  toast(T("t_fxCopied"));
}
function pasteFXSel(){
  const sc=selClip();if(!sc){toast(T("t_needClip"));return;}
  if(!fxClip){toast(T("t_fxCopied"));return;}
  const c=sc.c;
  for(const k of["fx","chroma","blend","speed","fadeIn","fadeOut","volume","flipX","flipY","crop","motion","textAnim","props","kf","radius","shadowOn","shadowBlur","borderW","borderColor"])c[k]=JSON.parse(JSON.stringify(fxClip[k]));
  buildTabs();renderTimeline();drawPreview();saveProject(true);toast(T("t_fxPasted"));
}
function delSelected(){
  const sc=selClip();if(!sc)return;
  const group=(S.msel&&S.msel.length>1&&S.msel.includes(sc.c.id))?S.msel.slice():null;
  if(group){
    let n=0;
    for(const id of group){const f=findClip({clipId:id});if(!f||f.tr.locked)continue;
      f.tr.clips=f.tr.clips.filter(x=>x.id!==id);n++;}
    S.tracks=S.tracks.filter(x=>x.clips.length);
    S.sel=null;S.msel=[];
    toast(T("t_deletedN").replace("{n}",n));
    renderTimeline();buildTabs();drawPreview();saveProject(true);return;
  }
  const{tr,c}=sc;
  if(tr.locked){toast(T("t_locked"));return;}
  tr.clips=tr.clips.filter(x=>x.id!==c.id);
  if(!tr.clips.length)S.tracks=S.tracks.filter(x=>x.id!==tr.id);
  S.sel=null;renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function rippleDelete(){
  const sc=selClip();if(!sc)return;
  const{tr,c}=sc;
  if(tr.locked){toast(T("t_locked"));return;}
  const cut=c.dur,at=c.start;
  tr.clips=tr.clips.filter(x=>x.id!==c.id);
  for(const x of tr.clips)if(x.start>at+0.001)x.start=Math.max(0,x.start-cut);
  if(!tr.clips.length)S.tracks=S.tracks.filter(x=>x.id!==tr.id);
  S.sel=null;renderTimeline();buildTabs();drawPreview();saveProject(true);
}
function replaceMedia(){
  const sc=selClip();if(!sc||!sc.c.mediaId)return;
  const inp=document.createElement("input");inp.type="file";inp.accept="video/*,image/*,audio/*";
  inp.onchange=async()=>{
    if(!inp.files.length)return;
    const before=new Set(Object.keys(S.media));
    await importFiles([...inp.files]);
    const nid=Object.keys(S.media).find(id=>!before.has(id));
    if(!nid)return;
    const c=sc.c,m=S.media[nid];
    c.mediaId=nid;c.name=m.name;c.in=0;
    if(m.type==="video"||m.type==="audio")c.dur=Math.min(c.dur,m.dur||c.dur);
    renderTimeline();buildTabs();drawPreview();saveProject(true);toast(T("t_replaced"));
  };
  inp.click();
}
function toggleMarker(){
  const t=S.t,i=S.markers.findIndex(m=>Math.abs(m-t)<0.12);
  if(i>=0)S.markers.splice(i,1);else{S.markers.push(t);S.markers.sort((a,b)=>a-b);}
  renderTimeline();saveProject();
}
</script>
