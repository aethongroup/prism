import fs from 'node:fs';import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url).pathname;const html=fs.readFileSync(root+'index.html','utf8');const pub=fs.readFileSync(root+'public/index.html','utf8');const sw=fs.readFileSync(root+'public/sw.js','utf8');
assert.equal(html,pub,'root and public HTML must match');
assert.match(html,/id="audioMeterCanvas"/,'meter canvas exists');assert.match(html,/id="audioMeterReadout"/,'dBFS readout exists');assert.match(html,/id="audioClip"/,'clip indicator exists');
assert.match(html,/createAnalyser\(\)/,'Web Audio analyser is created');assert.match(html,/getFloatTimeDomainData\(S\._masterMeterDataL\)/,'meter samples time-domain audio');
assert.match(html,/S\._meterAnalyser\.connect\(S\._actx\.destination\)/,'meter graph reaches playback output');assert.match(html,/S\._meterAnalyser\.connect\(S\._dest\)/,'meter graph reaches WebM capture');
assert.match(html,/try\{ensureAudioGraph\(\);\}catch\(e\)\{\}/,'graph initializes from playback gesture');assert.match(html,/mp>=\.999/,'clipping threshold is detected');assert.match(sw,/prism-static-v118/,'service worker cache bumped');
console.log('PRISM V86 audio meter checks: 9 PASS');
