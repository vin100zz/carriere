// Une partie commencée avec une version passée doit se finir avec celle-ci. node tests/reprise.mjs [référence git, main par défaut]
import {execFileSync} from 'node:child_process';import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
import * as New from '../js/engine.js';
const root=fileURLToPath(new URL('..',import.meta.url)),ref=process.argv[2]||'main',dir=mkdtempSync(join(tmpdir(),'reprise-'));mkdirSync(join(dir,'js'));writeFileSync(join(dir,'package.json'),'{"type":"module"}');
for(const f of ['engine','events','legacy'])try{writeFileSync(join(dir,`js/${f}.js`),execFileSync('git',['show',`${ref}:js/${f}.js`],{cwd:root,stdio:['ignore','pipe','ignore']}))}catch{}
const Old=await import(pathToFileURL(join(dir,'js/engine.js'))),world=readFileSync(join(root,'data/world.json')),before=execFileSync('git',['show',`${ref}:data/world.json`],{cwd:root,maxBuffer:2**28});Old.load(JSON.parse(before));New.load(JSON.parse(world));
const step=(E,s)=>{if(s.step==='club')E.signAcademy(s,1);else if(s.step==='saison')E.play(s);else if(s.step==='dilemme')s.dilemme.issue?E.resume(s):E.answer(s,0);else if(s.step==='bilan')E.toSummer(s);else if(s.step==='mercato'){if(E.age(s)>=36)E.retire(s);else E.sign(s,s.offres[0]||s.reste)}};
for(let i=0;i<40;i++){let s=Old.create({prenom:'Malo',nom:'Kerdoncuff',nation:['FR','BR','MA','TR'][i%4],pos:Old.POSITIONS[i%10],seed:i*77+5});for(let k=0;k<i*3+1&&s.step!=='fin';k++)step(Old,s);s=JSON.parse(JSON.stringify(s));if(s.dilemme)New.event(s).texte(s.dilemme.c,s);
 for(let k=0;k<500&&s.step!=='fin';k++){New.defis(s);New.staff(s);step(New,s)}New.destin(s);if(s.step!=='fin'||!(s.score>0))throw Error(`partie ${i} bloquée`)}
rmSync(dir,{recursive:true});console.log(`40 parties de ${ref} finies avec cette version`);
