var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var MODEL = "@cf/meta/m2m100-1.2b";
var MAX_TARGETS = 25;
var MAX_STRINGS = 200;
var MAX_CHARS = 2e3;
var CONCURRENCY = 4;
var CACHE_TTL = 60 * 60 * 24 * 30;
var IP_WINDOW_MS = 60 * 60 * 1e3;
var IP_MAX_REQUESTS = 400;
var IP_MAX_NEURONS = 2e3;
var DAY_MS = 24 * 60 * 60 * 1e3;
var DAY_MAX_NEURONS = 4e3;
var CELL_NEURONS = { translate: 0.5, instruct: 20 };
var IP_USAGE = /* @__PURE__ */ new Map();
var DAY = { dayStart: 0, neurons: 0 };
function callerOf(request) {
  const cf = request && request.cf || {};
  return String(request.headers.get("cf-connecting-ip") || cf.clientIp || "unknown");
}
__name(callerOf, "callerOf");
function quotaMessage() {
  return "the account's daily Workers AI allocation is spent, so nothing can be translated until it resets; this is the account's quota, not a problem with the strings";
}
__name(quotaMessage, "quotaMessage");
function chargeOrRefuse(request, route, cells) {
  const neurons = Math.max(0, cells) * (CELL_NEURONS[route] || 1);
  const now = Date.now();
  if (!DAY.dayStart || now - DAY.dayStart >= DAY_MS)
    DAY = { dayStart: now, neurons: 0 };
  if (DAY.neurons + neurons > DAY_MAX_NEURONS) {
    return json({
      error: "daily_cap_reached",
      message: "this route's daily ceiling on the account's shared Workers AI allocation is spent; it is a cap on this endpoint, not a problem with the strings, and it resets on the next UTC day",
      cap_neurons: DAY_MAX_NEURONS,
      spent_neurons: Number(DAY.neurons.toFixed(1))
    }, 429);
  }
  const ip = callerOf(request);
  let u = IP_USAGE.get(ip);
  if (!u || now - u.windowStart >= IP_WINDOW_MS)
    u = { windowStart: now, requests: 0, neurons: 0 };
  if (u.requests + 1 > IP_MAX_REQUESTS) {
    IP_USAGE.set(ip, u);
    return json({
      error: "rate_limited",
      message: "too many requests from this address in an hour",
      window: "1h",
      limit_requests: IP_MAX_REQUESTS
    }, 429);
  }
  if (u.neurons + neurons > IP_MAX_NEURONS) {
    IP_USAGE.set(ip, u);
    return json({
      error: "rate_limited",
      message: "this address has spent its hourly share of the account's Workers AI allocation",
      window: "1h",
      limit_neurons: IP_MAX_NEURONS,
      spent_neurons: Number(u.neurons.toFixed(1))
    }, 429);
  }
  u.requests += 1;
  u.neurons += neurons;
  IP_USAGE.set(ip, u);
  if (IP_USAGE.size > 5e3) {
    for (const [k, v] of IP_USAGE)
      if (now - v.windowStart >= IP_WINDOW_MS)
        IP_USAGE.delete(k);
  }
  DAY.neurons += neurons;
  return null;
}
__name(chargeOrRefuse, "chargeOrRefuse");
function __test_reset() {
  IP_USAGE.clear();
  DAY = { dayStart: 0, neurons: 0 };
}
__name(__test_reset, "__test_reset");
var CYR = /[\u0400-\u04FF]/;
var ARABIC = /[\u0600-\u06FF]/;
var SCRIPTS = {
  ar: ARABIC,
  fa: ARABIC,
  ur: ARABIC,
  ps: ARABIC,
  sd: ARABIC,
  ug: ARABIC,
  // ku is Kurmanji, Latin script, settled 2026-12-10: it needs no entry here, and an Arabic-script
  // answer for it is caught by the foreign-script check instead of being expected.
  he: /[\u0590-\u05FF]/,
  yi: /[\u0590-\u05FF]/,
  ru: CYR,
  uk: CYR,
  bg: CYR,
  sr: CYR,
  mk: CYR,
  be: CYR,
  ky: CYR,
  tg: CYR,
  mn: CYR,
  kk: CYR,
  ba: CYR,
  ce: CYR,
  el: /[\u0370-\u03FF]/,
  hi: /[\u0900-\u097F]/,
  mr: /[\u0900-\u097F]/,
  ne: /[\u0900-\u097F]/,
  bn: /[\u0980-\u09FF]/,
  as: /[\u0980-\u09FF]/,
  pa: /[\u0A00-\u0A7F]/,
  gu: /[\u0A80-\u0AFF]/,
  or: /[\u0B00-\u0B7F]/,
  ta: /[\u0B80-\u0BFF]/,
  te: /[\u0C00-\u0C7F]/,
  kn: /[\u0C80-\u0CFF]/,
  ml: /[\u0D00-\u0D7F]/,
  th: /[\u0E00-\u0E7F]/,
  my: /[\u1000-\u109F\uAA60-\uAA7F]/,
  km: /[\u1780-\u17FF]/,
  lo: /[\u0E80-\u0EFF]/,
  si: /[\u0D80-\u0DFF]/,
  ka: /[\u10A0-\u10FF]/,
  hy: /[\u0530-\u058F]/,
  am: /[\u1200-\u137F]/,
  ti: /[\u1200-\u137F]/,
  dv: /[\u0780-\u07BF]/,
  ja: /[\u3040-\u30FF\u4E00-\u9FFF]/,
  zh: /[\u4E00-\u9FFF]/,
  ko: /[\uAC00-\uD7AF\u1100-\u11FF]/
};
var BRANDS = /* @__PURE__ */ new Set([
  // product and company names
  "datum",
  "aethon",
  "prism",
  "forge",
  "cortex",
  "lucid",
  "eon",
  "sentrix",
  "omniverse",
  "redline",
  "orion",
  // platforms, protocols and formats: a translation keeps these in Latin script on purpose, so a value
  // that carries one is translated, not half-translated. Without them "No iOS build yet" read as English.
  "ios",
  "iphone",
  "ipad",
  "ipados",
  "macos",
  "osx",
  "android",
  "windows",
  "linux",
  "ubuntu",
  "chrome",
  "safari",
  "firefox",
  "edge",
  "web",
  "www",
  "http",
  "https",
  "url",
  "uri",
  "api",
  "apis",
  "apk",
  "ipa",
  "sdk",
  "sso",
  "json",
  "xml",
  "html",
  "css",
  "js",
  "pdf",
  "csv",
  "png",
  "jpg",
  "jpeg",
  "svg",
  "gif",
  "webp",
  "mp3",
  "mp4",
  "wav",
  "webm",
  "zip",
  "gpu",
  "cpu",
  "ram",
  "ssd",
  "usb",
  "wifi",
  "bluetooth",
  "nfc",
  "sms",
  "mms",
  "otp",
  "pin",
  "id",
  "uuid",
  "rtmp",
  "obs",
  "ai",
  "llm",
  "ocr",
  "tts",
  "stt",
  "2fa",
  "qr",
  "vpn",
  "dns",
  "ssl",
  "tls"
]);
var IPA = /[\u0250-\u02AF\u1D00-\u1D7F]/;
var ORTHOGRAPHY_SCHWA = /* @__PURE__ */ new Set(["az"]);
var BRACKETED_PHONETIC = /[[/][^\]/]{1,80}[\u02C8\u02CC\u0259\u0283\u0292\u03B8\u00F0\u014B\u00E6\u0251\u0254\u025B\u026A\u028A\u028C\u025C\u02D0][^\]/]{0,80}[\]/]/;
var OTHER_SCRIPTS = [/\p{Script=Arabic}/u, /\p{Script=Hebrew}/u, /\p{Script=Cyrillic}/u, /\p{Script=Greek}/u, /\p{Script=Armenian}/u, /\p{Script=Georgian}/u, /\p{Script=Ethiopic}/u, /\p{Script=Devanagari}/u, /\p{Script=Bengali}/u, /\p{Script=Gurmukhi}/u, /\p{Script=Gujarati}/u, /\p{Script=Tamil}/u, /\p{Script=Telugu}/u, /\p{Script=Kannada}/u, /\p{Script=Malayalam}/u, /\p{Script=Sinhala}/u, /\p{Script=Thai}/u, /\p{Script=Lao}/u, /\p{Script=Khmer}/u, /\p{Script=Myanmar}/u, /\p{Script=Hangul}/u, /\p{Script=Hiragana}/u, /\p{Script=Katakana}/u, /\p{Script=Han}/u];
function foreignScript(allowedPattern, out, source) {
  for (const rx of OTHER_SCRIPTS) {
    if (!rx.test(out) || rx.test(source || ""))
      continue;
    const probe = out.match(new RegExp(rx.source, "gu")) || [];
    if (allowedPattern && probe.every((ch) => allowedPattern.test(ch)))
      continue;
    return true;
  }
  return false;
}
__name(foreignScript, "foreignScript");
function guard(input, source, target, out) {
  const t = (out == null ? "" : String(out)).trim();
  if (!t)
    return "empty";
  if (target !== source && t.toLowerCase() === input.trim().toLowerCase())
    return "identical";
  const ipaEvidence = IPA.test(t.replace(/ə/g, (m) => ORTHOGRAPHY_SCHWA.has(String(target).split("-")[0]) ? "" : m));
  if (ipaEvidence)
    return "ipa";
  if (BRACKETED_PHONETIC.test(t))
    return "phonetic";
  const visible = t.replace(/\s/g, "");
  const letters = (t.match(/[\p{L}\p{N}]/gu) || []).length;
  if (!letters)
    return "no_letters";
  if (!SCRIPTS[target] && visible && letters / visible.length < 0.4)
    return "mostly_punctuation";
  if (t.split("\n").filter((l) => l.trim()).length > 3)
    return "multiline";
  if ((t.match(/[;,]/g) || []).length >= 4)
    return "synonym_list";
  const script = SCRIPTS[target] || SCRIPTS[String(target).split("-")[0]];
  if (script && !script.test(t))
    return "wrong_script";
  if (foreignScript(script, t, input))
    return "mixed_script";
  {
    const src = new Set((input.match(/[A-Za-z]{2,}/g) || []).map((w) => w.toLowerCase()));
    const words = (t.match(/[A-Za-z]{2,}/g) || []).map((w) => w.toLowerCase()).filter((w) => !BRANDS.has(w));
    let run = 0, worst = 0;
    for (const w of words) {
      if (src.has(w)) {
        run++;
        worst = Math.max(worst, run);
      } else
        run = 0;
    }
    if (script ? worst >= 1 : worst >= 2)
      return "untranslated_fragment";
  }
  if (t.length > Math.max(60, input.trim().length * 5))
    return "too_long";
  return null;
}
__name(guard, "guard");
var GUARD_VERSION = "v9-orthography-schwa";
function shortHash(str) {
  let h1 = 2166136261, h2 = 16777619;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 + c, 2246822507) >>> 0;
  }
  return h1.toString(36) + h2.toString(36);
}
__name(shortHash, "shortHash");
function cacheKey(source, target, text) {
  return "https://datum-tr.edge-cache/" + GUARD_VERSION + "/" + source + "/" + target + "/" + encodeURIComponent(text);
}
__name(cacheKey, "cacheKey");
async function translateOne(env, input, source, target, product) {
  const key = cacheKey(source, target, input);
  let hit = null;
  try {
    hit = await caches.default.match(key);
  } catch (e) {
    hit = null;
  }
  if (hit) {
    try {
      const body2 = await hit.json();
      return { in: input, out: body2.out, cached: true, rejected: body2.rejected || void 0 };
    } catch (e) {
    }
  }
  let out = null;
  let why = null;
  try {
    const r = await env.AI.run(MODEL, { text: input, source_lang: source, target_lang: target });
    spendPoint(env, product, MODEL, "translate", r && r.usage && r.usage.neurons);
    out = r && (r.translated_text != null ? r.translated_text : r.response);
  } catch (e) {
    const msg = String(e && e.message ? e.message : e);
    if (/4006/.test(msg))
      return { in: input, out: null, rejected: "account_quota", message: quotaMessage() };
    return { in: input, out: null, rejected: "model_error", message: msg };
  }
  why = guard(input, source, target, out);
  if (why)
    out = null;
  const body = JSON.stringify({ out, rejected: why });
  try {
    await caches.default.put(key, new Response(body, {
      headers: { "content-type": "application/json", "cache-control": "public, max-age=" + CACHE_TTL }
    }));
  } catch (e) {
  }
  return why ? { in: input, out: null, rejected: why } : { in: input, out };
}
__name(translateOne, "translateOne");
var INSTRUCT = {
  llama: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  qwen: "@cf/qwen/qwen2.5-coder-32b-instruct",
  scout: "@cf/meta/llama-4-scout-17b-16e-instruct"
};
var DEFAULT_INSTRUCT = "llama";
var LANG_NAMES = {
  en: "English",
  ar: "Arabic",
  bg: "Bulgarian",
  bn: "Bengali",
  cs: "Czech",
  da: "Danish",
  de: "German",
  el: "Greek",
  es: "Spanish",
  fa: "Persian",
  fi: "Finnish",
  fr: "French",
  he: "Hebrew",
  hi: "Hindi",
  hu: "Hungarian",
  id: "Indonesian",
  it: "Italian",
  ja: "Japanese",
  km: "Khmer",
  ko: "Korean",
  lo: "Lao",
  ms: "Malay",
  my: "Burmese",
  nl: "Dutch",
  no: "Norwegian",
  pl: "Polish",
  pt: "Portuguese",
  ro: "Romanian",
  ru: "Russian",
  sk: "Slovak",
  sr: "Serbian",
  sv: "Swedish",
  ta: "Tamil",
  te: "Telugu",
  th: "Thai",
  tr: "Turkish",
  uk: "Ukrainian",
  ur: "Urdu",
  vi: "Vietnamese",
  zh: "Chinese",
  zu: "Zulu",
  // The rest of ORION's locales: named so the worker builds a real prompt for them.
  af: "Afrikaans",
  am: "Amharic",
  az: "Azerbaijani",
  be: "Belarusian",
  bs: "Bosnian",
  ca: "Catalan",
  ceb: "Cebuano",
  cy: "Welsh",
  eo: "Esperanto",
  et: "Estonian",
  eu: "Basque",
  fy: "Frisian",
  ga: "Irish",
  gl: "Galician",
  gu: "Gujarati",
  ha: "Hausa",
  haw: "Hawaiian",
  hr: "Croatian",
  ht: "Haitian Creole",
  hy: "Armenian",
  ig: "Igbo",
  is: "Icelandic",
  ka: "Georgian",
  kk: "Kazakh",
  kn: "Kannada",
  ku: "Kurmanji Kurdish (Latin script)",
  ky: "Kyrgyz",
  la: "Latin",
  lb: "Luxembourgish",
  lt: "Lithuanian",
  lv: "Latvian",
  mg: "Malagasy",
  mk: "Macedonian",
  ml: "Malayalam",
  mn: "Mongolian",
  mr: "Marathi",
  mt: "Maltese",
  ne: "Nepali",
  ny: "Chichewa",
  pa: "Punjabi",
  ps: "Pashto",
  rw: "Kinyarwanda",
  sd: "Sindhi",
  si: "Sinhala",
  sl: "Slovenian",
  sm: "Samoan",
  sn: "Shona",
  so: "Somali",
  sq: "Albanian",
  sw: "Swahili",
  tg: "Tajik",
  tl: "Tagalog",
  uz: "Uzbek",
  xh: "Xhosa",
  yi: "Yiddish",
  yo: "Yoruba",
  // Picker locales the instruct route was asked for without a name, so the prompt said "to as".
  as: "Assamese",
  co: "Corsican",
  dv: "Dhivehi",
  mi: "M\u0101ori",
  tk: "Turkmen",
  ug: "Uyghur"
};
function langName(code) {
  return LANG_NAMES[code] || code;
}
__name(langName, "langName");
function instruction(source, target) {
  return "You are a software localizer. Translate the user's string from " + langName(source) + " to " + langName(target) + ". Reply with the translation only: no quotes, no notes, no alternatives, no romanization, no explanation. Use the wording a native product interface would use for that exact control or sentence, in " + langName(target) + " script. Keep product and brand names (DATUM, AETHON, PRISM, FORGE, CORTEX, LUCID, EON, SENTRIX, OMNIVERSE, REDLINE, ORION, Android, Windows, Visual Studio, Developer Studio, cortex://) exactly as written.";
}
__name(instruction, "instruction");
function contentCount(input) {
  return senseWords(input).length;
}
__name(contentCount, "contentCount");
function instructionFor(source, target, input) {
  if (contentCount(input) > 3)
    return instruction(source, target);
  return "You are localizing one short software interface label from " + langName(source) + " to " + langName(target) + ". The string is a toggle state, a button label, a menu item or a field name. Reply with exactly the text a native " + langName(target) + " product interface shows for that control: one word or a short phrase, in " + langName(target) + " script, no explanation, no alternatives, no romanization, no quotes. Keep product and brand names exactly as written.";
}
__name(instructionFor, "instructionFor");
async function instructRaw(env, modelId, sys, text, maxTokens, product) {
  const r = await env.AI.run(modelId, {
    messages: [{ role: "system", content: sys }, { role: "user", content: text }],
    max_tokens: maxTokens || 512,
    // Determinism is a feature here: two builds of the same string must not differ, so the
    // instruct route runs greedy. The cache then keeps that one answer for the life of the key.
    temperature: 0
  });
  spendPoint(env, product, modelId, "instruct", r && r.usage && r.usage.neurons);
  const out = r && (r.response != null ? r.response : r.translated_text);
  return out == null ? null : String(out);
}
__name(instructRaw, "instructRaw");
function cleanInstruct(s) {
  let t = String(s).trim();
  t = t.replace(/<think[\s\S]*?<\/think>/gi, "").trim();
  t = t.replace(/^<\/?think>/i, "").trim();
  t = t.replace(/^```[a-z]*\n?/i, "").replace(/```$/, "").trim();
  t = t.replace(/^(translation|output|answer)\s*:\s*/i, "").trim();
  if (t.length > 1 && /^["'\u201c\u201d\u2018\u2019\u00ab\u00bb]/.test(t) && /["'\u201c\u201d\u2018\u2019\u00ab\u00bb]$/.test(t)) {
    t = t.slice(1, -1).trim();
  }
  return t;
}
__name(cleanInstruct, "cleanInstruct");
var STOP = /* @__PURE__ */ new Set([
  "the",
  "a",
  "an",
  "to",
  "of",
  "in",
  "on",
  "and",
  "or",
  "is",
  "are",
  "your",
  "you",
  "it",
  "this",
  "that",
  "for",
  "with",
  "as",
  "at",
  "by",
  "be",
  "from",
  "not",
  "has",
  "have"
]);
function senseWords(s) {
  return (String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((w) => !STOP.has(w));
}
__name(senseWords, "senseWords");
function near(a, b) {
  if (a === b)
    return true;
  const n = Math.min(a.length, b.length);
  if (n < 3)
    return false;
  const k = Math.min(4, n);
  return a.slice(0, k) === b.slice(0, k) || a.startsWith(b) || b.startsWith(a);
}
__name(near, "near");
function senseKept(src, back) {
  const S = senseWords(src);
  const B = senseWords(back);
  if (!S.length)
    return true;
  const hit = S.filter((w) => B.some((b) => near(w, b))).length;
  if (S.length <= 3)
    return hit === S.length;
  return hit / S.length >= 0.5;
}
__name(senseKept, "senseKept");
function shortLabel(input, out) {
  const src = senseWords(input).length;
  const ans = senseWords(out == null ? "" : out).length;
  return src > 0 && src <= 2 && ans > 0 && ans <= 3;
}
__name(shortLabel, "shortLabel");
function needsBackcheck(input) {
  const t = String(input).trim();
  if (t.length > 48)
    return false;
  const ws = senseWords(t);
  if (!ws.length)
    return false;
  if (ws.length === 1 && ws[0].length < 5)
    return false;
  return true;
}
__name(needsBackcheck, "needsBackcheck");
async function instructOne(env, modelId, source, target, input, maxTokens, opts, product) {
  const useLabel = !opts || opts.label !== false;
  const useRepair = !opts || opts.repair !== false;
  const sys = useLabel ? instructionFor(source, target, input) : instruction(source, target);
  const key = cacheKey(source, target, "i9/" + GUARD_VERSION + "/" + modelId + "/" + (maxTokens || 512) + "/" + (useRepair ? "r" : "-") + (useLabel ? "l" : "-") + "/" + shortHash(sys) + "/" + input);
  let hit = null;
  try {
    hit = await caches.default.match(key);
  } catch (e) {
    hit = null;
  }
  if (hit) {
    try {
      const b = await hit.json();
      return { in: input, out: b.out, raw: b.raw, back: b.back, repaired: b.repaired, short_label: b.short_label || void 0, cached: true, rejected: b.rejected || void 0 };
    } catch (e) {
    }
  }
  let raw = null;
  let out = null;
  let back = null;
  let why = null;
  let shortLabelBack = null;
  try {
    raw = await instructRaw(env, modelId, sys, input, maxTokens, product);
    out = raw == null ? null : cleanInstruct(raw);
  } catch (e) {
    const msg = String(e && e.message ? e.message : e);
    if (/4006/.test(msg))
      return { in: input, out: null, rejected: "account_quota", message: quotaMessage() };
    return { in: input, out: null, rejected: "model_error", message: msg };
  }
  why = guard(input, source, target, out);
  if (!why && needsBackcheck(input)) {
    try {
      const b = await instructRaw(env, modelId, instruction(target, source), String(out), maxTokens);
      back = b == null ? null : cleanInstruct(b);
    } catch (e) {
      back = null;
    }
    if (back == null)
      why = "back_translation_failed";
    else if (!senseKept(input, back)) {
      if (shortLabel(input, out))
        shortLabelBack = back;
      else
        why = "back_translation_drift";
    }
  }
  let repaired = false;
  if (why === "untranslated_fragment" && useRepair && out) {
    try {
      const fixed = await instructRaw(
        env,
        modelId,
        instruction(source, target) + " Your previous answer left English words inside it. Translate every word; keep only product and brand names exactly as written.",
        "Source: " + input + "\nPrevious answer: " + String(out) + "\nCorrected translation:",
        maxTokens
      );
      const cand = fixed == null ? null : cleanInstruct(fixed);
      if (cand) {
        const w2 = guard(input, source, target, cand);
        if (!w2) {
          let ok = true;
          let back2 = null;
          if (needsBackcheck(input)) {
            try {
              const b2 = await instructRaw(env, modelId, instruction(target, source), cand, maxTokens);
              back2 = b2 == null ? null : cleanInstruct(b2);
            } catch (e) {
              back2 = null;
            }
            ok = back2 != null && (senseKept(input, back2) || shortLabel(input, cand));
            if (ok && back2 != null && !senseKept(input, back2))
              shortLabelBack = back2;
          }
          if (ok) {
            out = cand;
            raw = cand;
            why = null;
            repaired = true;
            if (back2)
              back = back2;
          }
        }
      }
    } catch (e) {
    }
  }
  if (why)
    out = null;
  try {
    await caches.default.put(key, new Response(JSON.stringify({ out, raw, back, repaired, short_label: shortLabelBack, rejected: why }), {
      headers: { "content-type": "application/json", "cache-control": "public, max-age=" + CACHE_TTL }
    }));
  } catch (e) {
  }
  return { in: input, out, raw: raw == null ? void 0 : raw, back: back == null ? void 0 : back, repaired: repaired || void 0, short_label: shortLabelBack || void 0, rejected: why || void 0 };
}
__name(instructOne, "instructOne");
async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  const workers = new Array(Math.min(limit, items.length)).fill(0).map(async () => {
    while (i < items.length) {
      const at = i++;
      out[at] = await fn(items[at], at);
    }
  });
  await Promise.all(workers);
  return out;
}
__name(pool, "pool");
function json(obj, status) {
  return new Response(JSON.stringify(obj, null, 1), {
    status: status || 200,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type",
      "cache-control": "no-store"
    }
  });
}
__name(json, "json");
var MAX_CONCURRENCY = 8;
function wantConcurrency(body, fallback) {
  const n = Number(body && body.concurrency);
  if (!Number.isFinite(n) || n <= 0)
    return fallback;
  return Math.min(MAX_CONCURRENCY, Math.max(1, Math.round(n)));
}
__name(wantConcurrency, "wantConcurrency");
function spendPoint(env, product, model, route, neurons) {
  const a = env && env.SPEND_ANALYTICS;
  if (!a || typeof a.writeDataPoint !== "function")
    return;
  const p = String(product || "unknown").slice(0, 40);
  const n = Number(neurons);
  a.writeDataPoint({
    indexes: [p],
    blobs: [p, String(model || "").slice(0, 80), String(route || "").slice(0, 24)],
    doubles: [Number.isFinite(n) && n > 0 ? n : 0]
  });
}
__name(spendPoint, "spendPoint");
var TR_SAMPLE = 5;
function record(env, request, res, started) {
  const a = env && env.TR_ANALYTICS;
  if (!a || typeof a.writeDataPoint !== "function")
    return;
  let u;
  try {
    u = new URL(request.url);
  } catch (e) {
    return;
  }
  const route = u.pathname === "/health" ? "/health" : u.pathname === "/translate" ? "/translate" : u.pathname === "/translate-instruct" ? "/translate-instruct" : "/other";
  if (route !== "/other" && Math.random() * TR_SAMPLE >= 1)
    return;
  const cf = request.cf || {};
  a.writeDataPoint({
    indexes: [route],
    blobs: [
      route,
      String(request.method || ""),
      String(res && res.status || 0),
      String(request.headers.get("user-agent") || "").slice(0, 120),
      String(cf.country || request.headers.get("cf-ipcountry") || "").slice(0, 4),
      String(cf.asn || "").slice(0, 12),
      String(cf.colo || "").slice(0, 8),
      String(request.headers.get("cf-connecting-ip") || "").slice(0, 45)
    ],
    doubles: [route === "/other" ? 1 : TR_SAMPLE, Date.now() - started]
  });
}
__name(record, "record");
var worker_default = {
  async fetch(request, env) {
    const started = Date.now();
    let res;
    try {
      res = await handle(request, env);
    } catch (e) {
      res = json({ error: "worker_exception", message: String(e && e.stack ? e.stack.split("\n")[0] : e) }, 500);
    }
    try {
      record(env, request, res, started);
    } catch (e) {
    }
    return res;
  }
};
async function handle(request, env) {
  {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "content-type",
          "access-control-allow-methods": "POST, GET, OPTIONS"
        }
      });
    }
    if (url.pathname === "/spend") {
      if (request.method !== "POST")
        return json({ error: "method_not_allowed", use: "POST /spend" }, 405);
      let b;
      try {
        b = await request.json();
      } catch (e) {
        return json({ error: "bad_json" }, 400);
      }
      spendPoint(env, b.product, b.model, b.route, b.neurons);
      return json({ ok: true });
    }
    if (url.pathname === "/health") {
      return json({ ok: true });
    }
    if (url.pathname === "/translate-instruct")
      return await handleInstruct(request, env);
    if (url.pathname !== "/translate") {
      return json({ error: "not_found", paths: ["POST /translate", "POST /translate-instruct", "GET /health"] }, 404);
    }
    if (request.method !== "POST") {
      return json({ error: "method_not_allowed", use: "POST /translate" }, 405);
    }
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json({ error: "bad_json" }, 400);
    }
    const product = String(body.product || "unknown").toLowerCase().slice(0, 40);
    const source = String(body.source || "").toLowerCase();
    const target = String(body.target || "").toLowerCase();
    const strings = Array.isArray(body.strings) ? body.strings : null;
    const targets = Array.isArray(body.targets) ? [...new Set(body.targets.map((t) => String(t || "").toLowerCase()).filter(Boolean))] : null;
    if (!source)
      return json({ error: "missing_language", need: targets ? ["source", "targets"] : ["source", "target"] }, 400);
    if (!targets && !target)
      return json({ error: "missing_language", need: ["source", "target"] }, 400);
    if (targets && targets.length > MAX_TARGETS)
      return json({ error: "too_many_targets", max: MAX_TARGETS }, 400);
    if (!strings)
      return json({ error: "missing_strings", need: "strings: []" }, 400);
    if (strings.length > MAX_STRINGS)
      return json({ error: "too_many_strings", max: MAX_STRINGS }, 400);
    const clean = strings.map((s) => String(s == null ? "" : s));
    if (clean.some((s) => s.length > MAX_CHARS))
      return json({ error: "string_too_long", max_chars: MAX_CHARS }, 400);
    const cells = clean.filter((s) => s.trim()).length * (targets ? targets.length : 1);
    const refused = chargeOrRefuse(request, "translate", cells);
    if (refused)
      return refused;
    const conc = wantConcurrency(body, CONCURRENCY);
    if (targets) {
      const byTarget = {};
      for (const t of targets) {
        const r = await pool(clean, conc, (s) => s.trim() ? translateOne(env, s, source, t, product) : Promise.resolve({ in: s, out: s }));
        byTarget[t] = { target: t, requested: clean.length, translated: r.filter((x) => x.out != null).length, results: r };
      }
      return json({ source, targets, model: MODEL, requested: clean.length, concurrency: conc, byTarget });
    }
    const results = await pool(clean, conc, (s) => s.trim() ? translateOne(env, s, source, target, product) : Promise.resolve({ in: s, out: s }));
    const translated = results.filter((r) => r.out != null).length;
    return json({ source, target, model: MODEL, requested: clean.length, translated, concurrency: conc, results });
  }
}
__name(handle, "handle");
async function handleInstruct(request, env) {
  if (request.method !== "POST") {
    return json({ error: "method_not_allowed", use: "POST /translate-instruct" }, 405);
  }
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: "bad_json" }, 400);
  }
  const product = String(body.product || "unknown").toLowerCase().slice(0, 40);
  const source = String(body.source || "").toLowerCase();
  const target = String(body.target || "").toLowerCase();
  const strings = Array.isArray(body.strings) ? body.strings : null;
  const want = String(body.model || DEFAULT_INSTRUCT).toLowerCase();
  const modelId = INSTRUCT[want] || (want.startsWith("@cf/") ? want : null);
  if (!source || !target)
    return json({ error: "missing_language", need: ["source", "target"] }, 400);
  if (!strings)
    return json({ error: "missing_strings", need: "strings: []" }, 400);
  if (!modelId)
    return json({ error: "unknown_model", models: Object.keys(INSTRUCT) }, 400);
  if (strings.length > MAX_STRINGS)
    return json({ error: "too_many_strings", max: MAX_STRINGS }, 400);
  const clean = strings.map((s) => String(s == null ? "" : s));
  if (clean.some((s) => s.length > MAX_CHARS))
    return json({ error: "string_too_long", max_chars: MAX_CHARS }, 400);
  const refused = chargeOrRefuse(request, "instruct", clean.filter((s) => s.trim()).length);
  if (refused)
    return refused;
  const maxTokens = Math.min(2048, Math.max(64, Number(body.max_tokens) || 512));
  const opts = { repair: body.repair !== false, label: body.label_prompt !== false };
  const conc = wantConcurrency(body, 2);
  const results = await pool(clean, conc, (s) => s.trim() ? instructOne(env, modelId, source, target, s, maxTokens, opts, product) : Promise.resolve({ in: s, out: s }));
  const translated = results.filter((r) => r.out != null).length;
  return json({
    source,
    target,
    model: modelId,
    model_alias: want,
    requested: clean.length,
    translated,
    concurrency: conc,
    gate: "script+identical+back_translation(short labels)+repair(untranslated_fragment)",
    // Every string that was accepted despite a drifted back-translation, with what came back, so a
    // caller can record it per language and a bad one can be caught by reading the list.
    short_label_path: results.filter((r) => r.short_label).map((r) => ({ in: r.in, out: r.out, back: r.short_label })),
    options: opts,
    results
  });
}
__name(handleInstruct, "handleInstruct");
export {
  BRANDS,
  __test_reset,
  worker_default as default,
  guard,
  shortLabel
};
//# sourceMappingURL=worker.js.map
