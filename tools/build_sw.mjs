// Écrit dans sw.js la liste des fichiers du jeu et leur empreinte : à lancer après tout changement, avant de mettre en ligne.
import {createHash} from 'node:crypto';import {readFileSync,readdirSync,writeFileSync,statSync} from 'node:fs';import {join} from 'node:path';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),walk=dir=>readdirSync(join(root,dir)).sort().flatMap(n=>{const p=`${dir}/${n}`;return statSync(join(root,p)).isDirectory()?walk(p):[p]});
const files=['index.html','app.css','charte.css','manifest.webmanifest',...['js','data','img','icons'].flatMap(walk)],hash=createHash('sha256');
for(const f of files)hash.update(f).update(readFileSync(join(root,f)));
const source=readFileSync(join(root,'sw.js'),'utf8'),next=source.replace(/const VERSION=.*;/,`const VERSION='${hash.digest('hex').slice(0,12)}';`).replace(/const FILES=\[[^\]]*\];/,`const FILES=${JSON.stringify(files)};`);
if(process.argv[2]==='--verifie'){if(next!==source){console.error('sw.js n’est pas à jour : node tools/build_sw.mjs');process.exit(1)}console.log('sw.js est à jour')}else{writeFileSync(join(root,'sw.js'),next);console.log(files.length,'fichiers,',Math.round(files.reduce((n,f)=>n+statSync(join(root,f)).size,0)/1e5)/10,'Mo')}
