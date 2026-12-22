// Des centaines de vies jouées au hasard : aucune ne doit se bloquer, et leurs ordres de grandeur doivent rester crédibles.
import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';import * as E from '../js/engine.js';import {EVENTS} from '../js/events.js';
E.load(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
const N=+process.argv[2]||150,WISE=process.argv[3]==='sense',FROM=+process.argv[4]||0,lives=[],seen={};let taps=0;const nations=Object.keys(E.nations());
const note=(s,o)=>Math.min(o.part,.72)*70+E.strength(s,o.id)*.45-(o.id===s.club?0:3);const checkText=t=>assert.ok(typeof t==='string'&&t&&!/undefined|null|NaN|\[object/.test(t),t);
const est=[];for(let i=FROM;i<FROM+N;i++){const pos=E.POSITIONS[i%10];let s=E.create({prenom:'Malo',nom:'Kerdoncuff',nation:nations[i%nations.length],pos,seed:1000+i*7919}),guard=0,coin=(()=>{let x=i+1;return n=>{x=(x*48271)%2147483647;return x%n}})();
 const choix=WISE?0:i%3,prevu=s.offres[choix].age;E.signAcademy(s,choix);
 while(s.step!=='fin'){assert.ok(++guard<400,'vie sans fin');taps++;
  if(i-FROM<20)s=JSON.parse(JSON.stringify(s));assert.ok(!/null,null|NaN/.test(JSON.stringify(s.axes)));
  if(s.step==='saison'){s.travail=WISE?[0,1,2,3,4,5].sort((a,b)=>(s.plafonds[b]-s.axes[b])-(s.plafonds[a]-s.axes[a])).slice(0,2):[coin(6),0].filter((x,k,a)=>a.indexOf(x)===k);E.play(s)}
  else if(s.step==='dilemme'){const e=E.event(s),c=s.dilemme.c;seen[s.dilemme.id]=(seen[s.dilemme.id]||0)+1;checkText(e.texte(c));if(e.match)assert.ok(E.club(e.match(c)));E.answer(s,coin(e.choix.length));checkText(s.dilemme.issue.texte);s.dilemme.issue.effets.forEach(x=>checkText(x[1]));E.resume(s)}
  else if(s.step==='bilan')E.toSummer(s);
  else if(s.step==='mercato'){if(E.canRetire(s)&&(E.level(s)<92||coin(6)===0||E.age(s)>=39)){E.retire(s);continue}const all=[...s.offres,...(s.reste?[s.reste]:[])];assert.ok(all.length);const o=WISE?all.slice().sort((a,b)=>note(s,b)-note(s,a))[0]:all[coin(all.length)];if(coin(3)===0)E.negotiate(s,o,E.NEGOTIATION[coin(3)][0]);assert.ok(o.salaire>0);E.sign(s,o)}}
 const first=s.saisons.find(x=>x.t>=12);if(first)est.push(first.age-prevu);lives.push(s)}
const q=(list,p)=>{const x=[...list].sort((a,b)=>a-b);return x[Math.floor((x.length-1)*p)]},line=(n,f)=>console.log(n.padEnd(22),[.05,.25,.5,.75,.95,1].map(p=>String(Math.round(q(lives.map(f),p)*10)/10).padStart(9)).join(''));
console.log(' '.repeat(22),['5%','25%','50%','75%','95%','max'].map(x=>x.padStart(9)).join(''));
const sum=(s,k)=>s.saisons.reduce((n,x)=>n+x[k],0);
line('Âge de fin',s=>E.age(s));line('Matches',s=>sum(s,'m'));line('Meilleur niveau',s=>s.pic);line('Potentiel atteint %',s=>100*s.pic/E.levelFor(s.plafonds,s.pos));line('Clubs',s=>new Set(s.saisons.map(x=>x.club)).size);line('Trophées',s=>s.trophees.length);line('Sélections',s=>s.sel.m);line('Gains (M€)',s=>s.gains/1e6);line('Score',s=>s.score);line('Notoriété',s=>s.fame);
const bu=lives.filter(s=>s.saisons[0]&&s.pos==='BU');console.log('Buteurs : buts par match',(bu.reduce((n,s)=>n+sum(s,'b'),0)/bu.reduce((n,s)=>n+sum(s,'m'),0)).toFixed(2),'record de saison',Math.max(...bu.flatMap(s=>s.saisons.map(x=>x.b))));
for(const a of [17,18,19,20,22,25,28,31,34]){const xs=lives.flatMap(s=>s.saisons.filter(x=>x.age===a));if(xs.length)console.log(a,'ans niveau',Math.round(q(xs.map(x=>x.niv),.5)),'matches',q(xs.map(x=>x.m),.5),'note',q(xs.filter(x=>x.m>5).map(x=>x.note),.5)?.toFixed(2),'titulaires %',Math.round(100*xs.filter(x=>x.t>=20).length/xs.length))}
console.log('Écart à l’âge annoncé en équipe première',q(est,.1),q(est,.5),q(est,.9));console.log('Touches par vie',Math.round(taps/N),'· dilemmes par vie',Math.round(Object.values(seen).reduce((a,b)=>a+b,0)/N));
const never=Object.keys(EVENTS).filter(k=>!seen[k]);console.log(Object.entries(seen).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${k} ${(n/N).toFixed(1)}`).join(' · '));
if(N>=150&&!WISE)assert.deepEqual(never,[],'dilemmes jamais vus');
const top=lives.sort((a,b)=>b.score-a.score)[0];console.log('Meilleure vie',top.pos,top.score,E.spells(top).map(x=>`${E.club(x.club).nom} ${x.debut}-${x.fin} ${x.m}/${x.b}`).join(', '),'|',top.trophees.map(t=>t.code+t.an).join(' '));
const cnt={};lives.forEach(s=>s.trophees.forEach(t=>cnt[t.code]=(cnt[t.code]||0)+1));console.log(cnt);
