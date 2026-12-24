// Montre chaque dilemme et chacune de ses issues au format du Pixel : rien ne déborde, rien ne défile, le visage n'est pas coupé, l'image garde sa place.
// node tests/dilemmes.cjs [hauteur] [dossier de captures] [dilemmes à capturer, séparés par des virgules] [largeur]
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path'),fs=require('fs');
const height=+process.argv[2]||800,shots=process.argv[3],wanted=(process.argv[4]||'').split(','),width=+process.argv[5]||448,port=8100+height%100+Math.floor(Math.random()*800);
(async()=>{const srv=spawn('python3',['-m','http.server',port,'--directory',path.join(__dirname,'..')],{stdio:'ignore'});await new Promise(r=>setTimeout(r,900));
 const E=await import('../js/engine.js'),{EVENTS}=await import('../js/events.js');E.load(JSON.parse(fs.readFileSync(path.join(__dirname,'../data/world.json'))));
 const b=await chromium.launch(),c=await b.newContext({viewport:{width,height},serviceWorkers:'block'}),p=await c.newPage(),bad=[];p.on('pageerror',e=>bad.push(e.message));
 const long=E.nations&&[...JSON.parse(fs.readFileSync(path.join(__dirname,'../data/world.json'))).clubs].sort((x,y)=>y.nom.length-x.nom.length)[0].id;
 await p.goto(`http://localhost:${port}/`);await p.waitForSelector('.swatches');let n=0,worst=0;
 for(const [id,e] of Object.entries(EVENTS)){for(let i=-1;i<e.choix.length;i++){
  const s=E.create({prenom:'Malo',nom:'Kerdoncuff',nation:'FR',pos:id.startsWith('gard')?'GB':'BU',seed:7});E.signAcademy(s,1);s.an=2036;s.phase=e.phase||0;s.pret=id==='observe'?{club:long,contrat:s.contrat}:null;s.saison.b=12;
  const x=E.context(s);x.finale={slot:'coupe',code:'C1',nom:'Ligue des champions',an:2037,pays:null,p:.5,rival:long};x.force=.5;s.saison.coupe=['C1','x','Finale'];s.pos=['finRouge'].includes(id)?'DC':['finGants','finGardien'].includes(id)?'GB':s.pos;E.open(s,id,{...x,gros:long,ancien:long,europeen:long,geant:long,sommet:long,adversaire:long,pretClub:long,poste:'AILG',pays:'CI',rang:17,nb:18,ami:'Christopher Vandenberghe',jeune:'Christopher Vandenberghe',double:'Christopher Vandenberghe',rival:'Christopher Vandenberghe'});
  if(i>=0)E.answer(s,i);await p.evaluate(x=>localStorage.setItem('carriere:partie',x),JSON.stringify(s));await p.reload();await p.waitForSelector('.speech');n++;
  const r=await p.evaluate(()=>{const v=document.querySelector('.view'),h=document.querySelector('.scene').getBoundingClientRect(),t=v.innerText,i=document.querySelector('.scene .bust img')?.getBoundingClientRect();return {cut:!!i&&i.top+i.width*.8>h.bottom,scroll:v.scrollHeight-v.clientHeight,hero:h.height,wide:[...document.querySelectorAll('.choice,.body,.speech')].some(e=>e.scrollWidth>e.clientWidth+1),text:/undefined|null|NaN|\[object/.test(t)}});
  worst=Math.max(worst,r.scroll);if(e.finale&&i>=0&&s.dilemme.issue.bien&&!s.trophees.length)bad.push(id+' sans trophée');if(r.scroll>0||r.wide||r.cut||r.text||r.hero<170)bad.push(`${id} ${i} ${JSON.stringify(r)}`);
  if(shots&&i<0&&wanted.includes(id)){await p.waitForTimeout(250);await p.screenshot({path:`${shots}/${id}.png`})}}}
 console.log(height,':',Object.keys(EVENTS).length,'dilemmes,',n,'écrans, défilement maximal',worst);console.log(bad.length?bad.slice(0,20).join('\n'):'  aucun défaut');await b.close();srv.kill();process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
