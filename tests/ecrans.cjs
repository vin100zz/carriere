// Joue une carrière entière au doigt dans Chromium et vérifie chaque écran : rien ne déborde, rien d'illisible, tout se touche ;
// puis coupe le réseau et recommence. node tests/ecrans.cjs [largeur] [hauteur] [dossier de captures ou -] [poste]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),types={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webmanifest:'application/manifest+json',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2'};
const [width,height,shots]=[+process.argv[2]||448,+process.argv[3]||865,process.argv[4]==='-'?'':process.argv[4]],pos=process.argv[5]||'BU';
(async()=>{
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(f).slice(1)]||'text/plain'});r.end(d)})}).listen(0);
 const url=`http://localhost:${server.address().port}/`,browser=await chromium.launch(),ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:shots?2:1}),p=await ctx.newPage(),errors=[],seen={},scrolls={};
 await p.addInitScript(()=>{const now=performance.now.bind(performance);performance.now=()=>now()*12});p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));
 await p.goto(url);await p.waitForSelector('.swatches');
 const check=async label=>{const r=await p.evaluate(()=>{const out=[],v=document.querySelector('.view'),t=document.getElementById('app').innerText+(document.getElementById('sheet').open?document.getElementById('sheet').innerText:'');
   if(/undefined|NaN|null|\[object/.test(t))out.push('texte '+t.match(/.{0,20}(undefined|NaN|null|\[object).{0,20}/)[0]);
   if(document.documentElement.scrollWidth>innerWidth)out.push('page trop large');
   for(const e of document.querySelectorAll('.view,.body,.who,.offer .facts,.choice,.suitor,.swatches,.fate,.goal,.lines>.line,.total,.relations .line,.work .button,.pair,.life,.figures'))if(e.scrollWidth>e.clientWidth+1)out.push(`déborde ${e.className} +${e.scrollWidth-e.clientWidth} « ${e.innerText.slice(0,40).replace(/\n/g,' ')} »`);
   for(const b of document.querySelectorAll('button')){const q=b.getBoundingClientRect();if(q.height&&(q.height<40||q.width<40))out.push('petit bouton '+b.innerText)}
   return {out,scroll:v.scrollHeight-v.clientHeight}});
  for(const o of r.out)errors.push(`${label} : ${o}`);if(label.startsWith('collection')&&await p.evaluate(()=>{const r=document.querySelector('#sheet .row').getBoundingClientRect();return r.bottom>innerHeight+1}))errors.push(label+' : bouton hors écran');scrolls[label]=Math.max(scrolls[label]||0,r.scroll);seen[label]=(seen[label]||0)+1;
  if(shots&&seen[label]<=2)await p.waitForTimeout(260).then(()=>p.screenshot({path:`${shots}/${label}-${seen[label]}.png`}))};
 p.setDefaultTimeout(5000);const act=(sel)=>p.evaluate(s=>{const l=[...document.querySelectorAll(s)].filter(b=>!b.disabled);l[Math.floor(Math.random()*l.length)].click()},sel);
 const step=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('carriere:partie')||'null'));
 const life=async()=>{for(let guard=0;guard<500;guard++){const s=await step(),k=!s?'creation':s.step==='saison'?`saison${s.phase}`:s.step==='dilemme'&&s.dilemme.issue?'consequence':s.step;await check(k);
   if(k==='fin'){await p.tap('[data-do=collection]');for(const x of ['defis','destins','dons','vies']){await p.tap(`[data-v=${x}]`);await check('collection-'+x)}await p.tap('#sheet [data-do=close]');if(!s.destin)errors.push('sans destin');return s}if(guard%25===12){const text=()=>p.evaluate(()=>document.getElementById('app').innerText),before=await text();await p.reload();await p.waitForSelector('.view');if(k!=='mercato'&&await text()!==before)errors.push('reprise différente : '+k)}await p.waitForTimeout(35);
   if(k==='creation'){await act('[data-v^="peau:"]');await act('[data-v^="cheveux:"]');await p.waitForTimeout(shots?300:60);await p.tap('[data-do=step]');await check('poste');await p.tap(`[data-v=${pos}]`);await p.waitForTimeout(40);await p.tap('[data-do=step]');await check('don');await p.waitForTimeout(40);await act('[data-do=begin]')}else if(k==='club')await act('[data-do=choose]').then(()=>p.tap('[data-do=academy]'));
   else if(k.startsWith('saison')){if(s.phase&&s.prets.length&&Math.random()<.6){await p.tap('[data-do=loans]');await check('prets');await act('[data-do=lend]');await p.waitForTimeout(40);if(!(await step()).pret)errors.push('prêt non pris')}if(guard%9===0){await p.tap('[data-do=career]');await check('volet');await p.tap('#sheet [data-do=close]')}if(!s.phase&&await p.locator('.foot [data-do=staff]').count()&&guard%2){await p.tap('.foot [data-do=staff]');await check('entourage');await p.locator('[data-do=hire]:enabled').first().tap();await p.tap('#sheet [data-do=close]')}await p.tap('[data-do=play]')}
   else if(k==='dilemme')await act('[data-do=answer]');else if(k==='consequence')await p.tap('[data-do=resume]');else if(k==='bilan')await p.tap('[data-do=summer]');
   else if(k==='mercato'){const a=s.an-s.ne;if(a>=36){await p.tap('[data-do=askRetire]');await check('raccrocher');await p.tap('[data-do=retire]');continue}
    if(await p.locator('[data-do=talk]:enabled').count()&&guard%2){await p.tap('[data-do=talk]');await check('negociation');await act(await p.locator('[data-v=pret]').count()?'[data-v=pret]':'[data-do=negotiate]');await check('reponse');await p.tap('#sheet [data-do=close]')}
    await p.waitForTimeout(35);await p.tap('[data-do=sign]')}}throw Error('vie sans fin')};
 const one=await life();console.log(`${width}×${height} en ligne :`,one.saisons.length,'saisons,',one.score,'points');
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(async()=>{const k=(await caches.keys())[0];return k&&(await (await caches.open(k)).keys()).length>40},null,{timeout:20000});
 await ctx.setOffline(true);server.closeAllConnections();server.close();await p.reload();await p.waitForSelector('.shirts');
 const kept=await step();if(kept.score!==one.score)errors.push('sauvegarde perdue');
 if(!shots){await p.tap('[data-do=restart]');await p.waitForSelector('.swatches');const two=await life();console.log('  hors ligne :',two.saisons.length,'saisons,',two.score,'points');
  const pics=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,500));return [...document.querySelectorAll('.shirts img')].every(i=>i.naturalWidth===298)});if(!pics)errors.push('images absentes hors ligne')}
 console.log('  défilement par écran',JSON.stringify(scrolls));console.log(errors.length?[...new Set(errors)].slice(0,25).join('\n'):'  aucun défaut');await browser.close();process.exit(errors.length?1:0)})().catch(e=>{console.error(e.message.slice(0,300));process.exit(1)});
