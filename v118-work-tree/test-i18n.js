const out={};
const sel=document.getElementById("lsel");
out.pickerOptions=sel?sel.options.length:0;
// switch to Japanese
await setLang("es");
out.esDir=document.documentElement.dir;
out.esSample=T("fx");
out.esExport=T("export");
// switch to Urdu (RTL machine language)
await setLang("ur");
out.urDir=document.documentElement.dir;
out.urSample=T("fx");
// missing pack fallback
await setLang("xx");
out.fallbackLang=LANG;
out.fallbackSample=T("fx");
// back to English
await setLang("en");
out.enDir=document.documentElement.dir;
out.enSample=T("fx");
return out;
