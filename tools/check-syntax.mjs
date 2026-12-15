// Проверка синтаксиса ВСЕХ модулей (в том числе интерфейса, который не запускается в Node-тестах): node tools/check-syntax.mjs
import {readdirSync,statSync,readFileSync} from 'node:fs';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
const root=new URL('..',import.meta.url).pathname,skip=new Set(['node_modules','docs','.git','tools','tests']);let bad=0,n=0;
const walk=d=>{for(const f of readdirSync(d)){if(skip.has(f))continue;const p=join(d,f),s=statSync(p);if(s.isDirectory())walk(p);else if(f.endsWith('.js')){n++;const r=spawnSync(process.execPath,['--input-type=module','--check'],{input:readFileSync(p)});if(r.status){bad++;console.log('СИНТАКСИС:',p.slice(root.length),'\n'+String(r.stderr).split('\n').slice(0,4).join('\n'))}}}};
walk(root);console.log(n+' файлов проверено, ошибок: '+bad);process.exit(bad?1:0);
