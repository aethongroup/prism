import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const a=fs.readFileSync(path.join(root,'index.html'),'utf8');
const b=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'public/sw.js'),'utf8');
const checks=[
  ['root and deployed app are identical',a===b],
  ['IndexedDB schema upgraded to v2',a.includes('indexedDB.open("prism-db",2)')],
  ['existing media store is preserved',a.includes('if(!db.objectStoreNames.contains("media"))db.createObjectStore("media")')],
  ['project recovery store is created',a.includes('createObjectStore("project-backups")')],
  ['backup snapshots are written',a.includes('idbSaveProjectBackup(S.pid,payload)')],
  ['invalid local records use recovery fallback',a.includes('if(!validProject(d))d=null;')&&a.includes('idbLoadProjectBackup(S.pid)')],
  ['service worker cache is versioned',Number(sw.match(/prism-static-v(\d+)/)?.[1]||0)>=86]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(([,ok])=>!ok))process.exit(1);
