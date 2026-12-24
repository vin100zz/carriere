// Les écrans. Chacun est une fonction de l'état ; chaque geste change l'état, le garde, puis redessine.
import * as E from './engine.js';
import * as F from './face.js';
import {DONS,DEPARTS,DEFIS,DESTINS} from './legacy.js';
const app=document.getElementById('app'),sheet=document.getElementById('sheet');
const GAME='carriere:partie',LIVES='carriere:vies',SEEN='carriere:vus',LEGEND='carriere:legende';
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const read=(key,none)=>{try{return JSON.parse(localStorage.getItem(key))??none}catch{return none}};
const write=(key,x)=>{try{x===null?localStorage.removeItem(key):localStorage.setItem(key,JSON.stringify(x))}catch{}};
let s=read(GAME,null),chosen=0,draft=null,installer=null;

// Les images d'une division tiennent dans un paquet, ouvert quand un de ses clubs paraît.
const packs=new Map(),pictures=new Map();
const pack=div=>{if(!packs.has(div))packs.set(div,fetch(`data/packs/${div}.json`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{packs.delete(div);throw e}));return packs.get(div)};
const blob=code=>URL.createObjectURL(new Blob([Uint8Array.from(atob(code),c=>c.charCodeAt(0))],{type:'image/webp'}));
async function picture(id){if(!pictures.has(id)){const all=await pack(E.club(id).div);if(!pictures.has(id))pictures.set(id,[blob(all[id][0]),all[id][1]?blob(all[id][1]):shield(id)])}return pictures.get(id)}
// Tant qu'il n'a pas de club, le joueur porte la tenue de sa sélection : `id` est un club, ou le code d'une nation.
const outfit=async id=>E.nation(id)?`data/selections/${id}.webp`:(await picture(id))[0];
// Une tenue, un visage, un âge : l'image se peint une fois, et les plus anciennes laissent leur place.
const dressed=new Map(),LOOK={peau:1,cheveux:1};
function portrait(id,look,age){const key=[id,look.peau,look.cheveux,age].join();if(!dressed.has(key)){dressed.set(key,outfit(id).then(url=>F.dress(url,look,age)));if(dressed.size>40){const [old,url]=dressed.entries().next().value;dressed.delete(old);url.then(URL.revokeObjectURL,()=>{})}}return dressed.get(key)}
function hydrate(root){for(const img of root.querySelectorAll('img[data-look]')){const [id,peau,cheveux,age]=img.dataset.look.split(',').map(x=>E.nation(x)?x:+x);img.style.visibility='hidden';portrait(id,{peau,cheveux},age).then(url=>{img.src=url;img.style.visibility=''},()=>{})}
 for(const img of root.querySelectorAll('img[data-club]')){const id=+img.dataset.club,k=+img.dataset.k,known=pictures.get(id);if(known)img.src=known[k];else{img.style.visibility='hidden';picture(id).then(p=>{img.src=p[k];img.style.visibility=''},()=>{})}}}
// Un club sans écusson en reçoit un : un écu à ses couleurs, et ses initiales.
function shield(id){const c=E.club(id),[field,ink,sash]=c.couleurs,words=c.nom.replace(/[^\p{L}\d ]/gu,' ').split(' ').filter(w=>w.length>2||/^[A-Z]{2}$/.test(w)),letters=(words.length>1?words.map(w=>w[0]).join(''):(words[0]||c.nom)).slice(0,words.length>1?3:2).toUpperCase();
 return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><clipPath id="e"><path d="M12 8h72v42c0 20-16 32-36 40C28 82 12 70 12 50Z"/></clipPath><g clip-path="url(#e)"><path fill="${field}" d="M0 0h96v96H0Z"/><path fill="${sash}" d="M12 64 84 30v14L12 78Z" opacity=".55"/></g><path d="M12 8h72v42c0 20-16 32-36 40C28 82 12 70 12 50Z" fill="none" stroke="${sash}" stroke-width="5"/><path d="M9.5 5.5h77v44.5c0 21.5-17 34.5-38.5 42.7C26.500 84.5 9.5 71.5 9.5 50Z" fill="none" stroke="#0a141e" stroke-opacity=".35" stroke-width="1.500"/><text x="48" y="54" text-anchor="middle" font-family="Barlow,Arial Narrow,sans-serif" font-weight="700" font-size="${letters.length>2?31:37}" fill="${ink}" stroke="${field}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${letters}</text></svg>`)}`}
const EMPTY='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const crest=id=>`<img class="crest-logo" data-club="${id}" data-k="1" src="${EMPTY}" alt="">`;
const body=(id,cls='',age=s?E.age(s):16,look=(s||draft).look||LOOK)=>`<img class="body-pic ${cls}" data-look="${[id,look.peau,look.cheveux,age]}" src="${EMPTY}" alt="">`;

const name=id=>esc(E.club(id).nom);
const flag=(code,label='')=>`<img class="flag" src="img/${code}.svg" alt="${esc(label)}">`;
const starBar=(f,u=f)=>`<span class="stars" role="img" aria-label="${f===u?f:`${f} à ${u}`} étoiles">${[0,1,2,3,4].map(i=>`<i style="--f:${Math.max(0,Math.min(1,f-i))};--u:${Math.max(0,Math.min(1,u-i))}"></i>`).join('')}</span>`;
const starsOf=v=>starBar(E.stars(v));
const comp=(code,cls='')=>`<span class="comp ${cls}">${esc(code)}</span>`;
const isEurope=code=>/^(C[134]|CM|EU|AM|AF|BO)$/.test(code);
const league=(d)=>`<span class="comps">${d.pays==='FR'?'':flag(E.pays(d.pays).drapeau,E.pays(d.pays).nom)}${comp(d.code)}</span>`;
const compsOf=id=>`<span class="comps">${league(E.divOf(s,id))}${s.europe[id]?comp(s.europe[id],'europe'):''}</span>`;
const trophyChip=t=>`<span class="comps">${t.pays&&t.pays!=='FR'?flag(E.pays(t.pays).drapeau,E.pays(t.pays).nom):''}${comp(t.code,'won')}</span>`;
const position=pos=>`<span class="position ${E.LINE[pos]}">${pos}</span>`;
const ordinal=n=>n===1?'1er':`${n}e`;
const figure=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u202f');
const paths={
 check:'M5 12l4 4L19 6', next:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7',
 moon:'M20.9 14A9 9 0 0 1 10 3.1 9.1 9.1 0 1 0 20.9 14Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 shirt:'M8 3Q12 10 16 3L22 7 19 12 17 11V21H7V11L5 12 2 7Z',
 career:'M3 20h18M6 16v-4m6 4V8m6 8V4',
 cup:'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5M12 14v6m-5 1h10',
 dilemma:'M12 21V15L5 8V3M2 6L5 3 8 6M12 15L19 8V3M16 6L19 3 22 6',
 market:'M3 7H21L17 3M21 17H3L7 21'
};
const icon=k=>`<svg class="glyph ${k}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const THEME='carriere:theme';
function applyTheme(light){
 document.documentElement.classList.toggle('light',light);
 document.querySelector('meta[name="theme-color"]').content=light?'#f4f6fa':'#0e151f';
}
applyTheme(read(THEME,'dark')==='light');
const themeButton=()=>document.documentElement.classList.contains('light')
 ?`<button data-do="theme" aria-label="Mode sombre">${icon('moon')}</button>`
 :`<button data-do="theme" aria-label="Mode clair">${icon('sun')}</button>`;
const stages={club:['Premier club','shirt'],saison:['Saison','shirt'],dilemme:['Dilemme','dilemma'],mercato:['Mercato','market'],bilan:['Bilan','shirt'],fin:['Retraite','shirt']};
function tabs(){
 const [title,key]=stages[s.step];
 return `<nav class="tabs" aria-label="Ma carrière"><button data-do="current" aria-current="page">${icon(key)}${title}</button><button data-do="career">${icon('career')}Carrière</button><button data-do="collection">${icon('cup')}Collection</button></nav>`;
}
const awardChip=()=>`<span class="comp won" role="img" aria-label="Défi réussi">${icon('cup')}</span>`;
const hero=(id,cls,html)=>{const [field,ink,sash,hi,lo,shade,trim,opacity]=(E.nation(id)||E.club(id)).couleurs;return `<div class="hero ${cls}" style="--hero-field:${field};--hero-field-hi:${hi};--hero-field-lo:${lo};--hero-shade:${shade};--hero-trim:${trim};color:${ink}"><i class="hero-sash" style="background:${sash};opacity:${opacity}"></i><i class="hero-sash thin" style="background:${sash};opacity:${opacity}"></i>${html}</div>`};
const bust=id=>`<div class="bust">${body(id)}</div>`;
const bar=(date,menu=true)=>`<header class="topbar"><strong>${menu?stages[s.step][0]:'Carrière'}</strong><span>${date}${menu?` · ${E.age(s)} ans`:''}</span>${themeButton()}</header>`;
const cta=(text,act,off)=>`<button class="cta" data-do="${act}"${off?' disabled':''}><span>${text}</span>${icon('next')}</button>`;
const hints=(list,big)=>`<span class="hints${big?' big':''}">${list.map(([way,t])=>`<i class="${way>0?'up':'down'}">${esc(t)}</i>`).join('')}</span>`;
const page=(top,view,foot)=>`${top}<div class="view">${view}</div>${foot?`<footer class="foot">${foot}</footer>`:''}${s?tabs():''}`;

// Naissance.
const SPOTS={BU:[50,13],AILG:[17,24],MOC:[50,32],AILD:[83,24],MC:[50,50],MDC:[50,67],DG:[14,74],DC:[36,82],DD:[86,74],GB:[64,91]};
const random=list=>list[Math.floor(Math.random()*list.length)];
const legend=()=>({defis:{},destins:{},...read(LEGEND,{})});
const openGifts=()=>Object.keys(legend().defis).length;
function newDraft(nation='FR',pos='BU',look){const n=E.nation(nation);return {etape:0,nation,pos,depart:'pays',prenom:random(n.prenoms),nom:random(n.noms),look:look||{peau:Math.floor(Math.random()*5),cheveux:Math.floor(Math.random()*3)}}}
const swatches=(kind,list)=>`<div class="swatches" role="group" aria-label="${kind==='peau'?'Peau':'Cheveux'}">${list.map((c,i)=>`<button data-do="look" data-v="${kind}:${i}" aria-pressed="${draft.look[kind]===i}" aria-label="${kind==='peau'?'Peau':'Cheveux'} ${i+1}" style="--swatch:rgb(${c})"></button>`).join('')}</div>`;
const BIRTH=[()=>{const past=read(LIVES,[]).length||openGifts();return page(bar(`${E.FIRST_YEAR}`,false),`${hero(draft.nation,'scene birth',bust(draft.nation))}<div class="body"><div class="heading"><h1 class="page-title">Tu as 16 ans</h1>${installer?'<button class="button" data-do="install">Installer</button>':past?'<button class="button" data-do="collection">Collection</button>':''}</div>
 <div class="looks">${swatches('peau',F.SKINS)}${swatches('cheveux',F.HAIRS)}</div>
 <div class="names"><label>Prénom<input class="field" id="prenom" maxlength="14" autocomplete="off" value="${esc(draft.prenom)}"></label><label>Nom<input class="field" id="nom" maxlength="14" autocomplete="off" value="${esc(draft.nom)}"></label></div>
 <button class="button country" data-do="nations" aria-label="Changer de nationalité">${flag(E.nation(draft.nation).drapeau)}<span class="cut">${esc(E.nation(draft.nation).nom)}</span><span class="muted">Changer</span></button></div>`,cta('Choisir mon départ','step'))},
 ()=>{const open=E.departs(draft.nation);return page(bar(`${E.FIRST_YEAR}`,false),`${hero(draft.nation,'scene wide',bust(draft.nation))}<div class="body"><h1 class="page-title">Ton point de départ</h1>
 <div class="choices">${open.map(d=>`<button class="choice" data-do="depart" data-v="${d.id}"><span class="line"><b class="cut">${DEPARTS[d.id].nom}</b><span class="comps">${d.pays.slice(0,3).map(k=>flag(E.pays(k).drapeau,E.pays(k).nom)).join('')}</span></span>${hints([[1,DEPARTS[d.id].plus],[-1,DEPARTS[d.id].moins]])}</button>`).join('')}</div></div>`,`<button class="button back" data-do="back">${icon('back')}Retour</button>`)},
 ()=>page(bar(`${E.FIRST_YEAR}`,false),`<div class="body"><h1 class="page-title">Ton poste</h1><div class="pitch" role="radiogroup" aria-label="Poste"><i class="edge"></i><i class="half"></i><i class="circle"></i>${E.POSITIONS.map(p=>`<button class="spot ${E.LINE[p]}" role="radio" data-do="position" data-v="${p}" aria-checked="${p===draft.pos}" aria-label="${E.POSITION_NAMES[p]}" style="left:${SPOTS[p][0]}%;top:${SPOTS[p][1]}%">${p}</button>`).join('')}</div></div>`,
  `<button class="button" data-do="back">${icon('back')}Retour</button>${cta(`Devenir ${E.POSITION_NAMES[draft.pos].toLowerCase()}`,'step')}`),
 ()=>{const next=Object.values(DONS).filter(d=>d.seuil>openGifts()).sort((a,b)=>a.seuil-b.seuil)[0],left=next&&next.seuil-openGifts();return page(bar(`${E.FIRST_YEAR}`,false),`${hero(draft.nation,'scene close',bust(draft.nation))}<div class="body"><div class="heading"><h1 class="page-title">Ton don</h1>${next?`<span class="muted">Un nouveau dans ${left} défi${left>1?'s':''}</span>`:''}</div>
 <div class="choices">${draft.dons.map(k=>`<button class="choice" data-do="begin" data-v="${k}"><b>${DONS[k].nom}</b>${hints([[1,DONS[k].plus],[-1,DONS[k].moins]])}</button>`).join('')}</div></div>`,`<button class="button back" data-do="back">${icon('back')}Retour</button>`)}];
function creation(){draft??=newDraft();return BIRTH[draft.etape]()}

function firstClub(){return page(bar(`Juin ${s.an}`),`<div class="body"><h1 class="page-title">Choisis ton premier club</h1><div class="suitors">${s.offres.map((o,i)=>`<button class="suitor" data-do="choose" data-v="${i}" aria-pressed="${i===chosen}">${body(o.id)}<b class="cut" data-fit="14">${name(o.id)}</b>${league(E.divOf(s,o.id))}<span class="r0">${starsOf(E.strength(s,o.id))}</span><span class="r1">${starBar(o.formation)}</span><span class="r2">vers ${o.age} ans</span><span class="r3">${E.money(o.salaire)}</span></button>`).join('')}${[['Niveau du club',4],['Formation',6],['Équipe première',8],['Salaire par mois',10]].map(([t,r])=>`<span class="criterion" style="grid-row:${r}">${t}</span>`).join('')}</div></div>`,
 cta(`Signer à ${name(s.offres[chosen].id)}`,'academy'))}

const goalsWord=()=>s.pos==='GB'?'Sans but':'Buts',goalsOf=q=>s.pos==='GB'?q.cs:q.b;
function season(){const q=s.saison,part=E.share(s),mine={nom:`${s.prenom} ${s.nom}`,niv:E.level(s),ne:s.ne,own:true,force:E.level(s)+(s.rel.coach-50)*.16+s.promesse};
 const list=[...E.rivals(s,s.club).map(r=>({...r,force:r.niv})),mine].sort((a,b)=>b.force-a.force),[low,high]=E.potentialRange(s),axes=E.axesOf(s.pos);
 const box=s.phase?`<div class="pair four"><b>${q.m}</b><b>${goalsOf(q)}</b><b>${q.m?(q.notes/q.m).toFixed(2):'—'}</b><b>${ordinal(E.rankNow(s))}</b><span>M.</span><span>${goalsWord()}</span><span>Note</span><span>${esc(E.divOf(s,s.club).code)}</span></div>`
  :`<div class="pair"><span>Niveau</span>${starsOf(E.level(s))}<span>Potentiel</span>${starBar(low,high)}</div>`;
 return page(bar(s.phase?`Janvier ${s.an+1}`:`Août ${s.an}`),`${hero(s.club,'profile',`${bust(s.club)}<div class="who"><h1 data-fit="20">${esc(s.prenom)} ${esc(s.nom)}</h1><div class="line">${position(s.pos)}${crest(s.club)}<span class="cut">${name(s.club)}</span></div>${box}</div>`)}
 <div class="body"><h2 class="section-title"><span>Concurrence</span><span>${s.arret?`Blessé, ${s.arret} semaine${s.arret>1?'s':''}`:s.placard?.club===s.club?'Écarté':E.role(part)}</span></h2><div class="lines">${list.map((r,i)=>`<div class="line${r.own?' own strong':''}"><b>${i+1}</b><span class="cut">${esc(r.nom)}</span><span class="small${r.own?'':' muted'}">${s.an-r.ne} ans</span>${starsOf(r.niv)}</div>`).join('')}</div>
 <h2 class="section-title"><span>Relations</span></h2><div class="relations">${E.RELATIONS.map(k=>`<div class="line">${E.RELATION_NAMES[k]}<meter min="0" max="100" value="${s.rel[k]}" aria-label="${E.RELATION_NAMES[k]}"></meter></div>`).join('')}</div>
 <h2 class="section-title"><span>Travail</span><span>${s.travail.length} / 2</span></h2><div class="work">${axes.map((t,i)=>`<button class="button" data-do="work" data-v="${i}" aria-pressed="${s.travail.includes(i)}"><span>${icon('check')}${t}</span>${starBar(E.stars(s.axes[i]),E.stars(Math.max(s.axes[i],s.plafonds[i])))}</button>`).join('')}</div></div>`,
 `${s.phase&&s.prets?.length?'<button class="button" data-do="loans">Partir en prêt</button>':!s.phase&&E.staff(s).some(x=>x.libre)?'<button class="button" data-do="staff">Entourage</button>':''}${cta(!s.phase?'Jouer la saison':s.prets?.length?'Rester':'Jouer jusqu’en juin','play',s.travail.length<2)}`)}
const staffSheet=()=>`<div class="life"><h2 class="page-title">Entourage</h2><div class="num"><b class="figure">${E.money(E.purse(s))}</b></div></div><div class="choices" style="padding:0">${E.staff(s).map(x=>`<button class="choice hire" data-do="hire" data-v="${x.id}"${x.libre?'':' disabled'}><span class="line"><b class="cut">${x.nom}</b><span class="${x.pris?'up':'strong'}">${x.pris?'Avec toi':E.money(x.prix)}</span></span><span class="small muted">${x.effet}</span></button>`).join('')}</div><div class="row"><button class="button" data-do="close">Fermer</button></div>`;
const loansSheet=()=>`<h2 class="page-title">Partir en prêt</h2><div class="choices" style="padding:0">${s.prets.map(o=>`<button class="choice loan" data-do="lend" data-v="${o.id}"><span class="line">${crest(o.id)}<b class="cut">${name(o.id)}</b>${league(E.divOf(s,o.id))}</span><span class="hints"><i class="up">${E.role(o.part)}</i></span></button>`).join('')}</div><div class="row"><button class="button" data-do="close">Fermer</button></div>`;

// Ce que l'on sait d'un choix : ce qu'il donne s'il tourne bien, et la chance qu'il tourne mal.
const LABELS={0:'',coach:'Entraîneur',vest:'Vestiaire',fans:'Supporters',agent:'Agent',fame:'Notoriété'};
function previews(choice){const fx=choice.ok[1]||{},out=[];for(const k of ['coach','vest','fans','agent','fame'])if(fx[k])out.push([fx[k],LABELS[k]]);
 if(fx.axe)for(const [i,by] of Object.entries(fx.axe))out.push([by,E.axesOf(s.pos)[i]]);if(fx.mois)out.push([fx.mois,'Argent']);if(fx.paie)out.push([fx.paie-1,'Salaire']);if(fx.promesse||fx.pret)out.push([fx.promesse||1,'Temps de jeu']);if(fx.placard)out.push([-1,'Temps de jeu']);if(fx.libre)out.push([-1,'Libre en juin']);if(fx.arret)out.push([-1,`${fx.arret} semaines d’arrêt`]);if(fx.frag)out.push([-fx.frag,'Santé']);if(fx.but||fx.butsPlus)out.push([1,fx.but?'But':'Buts']);if(fx.elan)out.push([fx.elan,'Équipe']);if(fx.vitrine)out.push([fx.vitrine,'Recruteurs']);if(fx.trophee)out.push([1,s.dilemme.c.finale.nom]);if(fx.nation)out.push([1,E.nation(s.dilemme.c.pays).nom]);if(fx.selection&&!fx.nation)out.push([1,'Sélection']);
 const rank=x=>x[1]===s.dilemme.c.finale?.nom?0:1,good=out.filter(x=>x[0]>0).sort((a,b)=>rank(a)-rank(b)),bad=out.filter(x=>x[0]<=0);if(choice.ko)bad.push([-1,`${choice.risque} : ${E.odds(1-E.chance(s,choice))}`]);
 // Les mauvaises nouvelles ne se coupent jamais.
 return [...good.slice(0,Math.max(1,4-bad.length)),...bad]}
// Le cadrage suit l'intimité de la scène : de près pour les proches, de loin dans un bureau.
const FRAMES={Famille:'close','Médecin':'close','Président':'wide','Directeur sportif':'wide',Agent:'wide',Journaliste:'left',Supporters:'left'};
const confetti=()=>`<div class="confetti" aria-hidden="true">${Array.from({length:36},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${(i*53%90)/50}s;--h:${i%3}"></i>`).join('')}</div>`;
function dilemma(){const e=E.event(s),c=s.dilemme.c,done=s.dilemme.issue,rival=e.match?.(c);
 const side=(id,k)=>`<div class="versus ${k}">${crest(id)}<span>${name(id)}</span></div>`;
 const final=c.finale,penalty=s.dilemme.id==='penalty';
 const stage=penalty
  ?`<div class="scene match"><div class="minute">90ᵉ minute</div>${side(s.club,'l')}<strong>${done?.bien?2:1} – 1</strong>${side(rival,'r')}</div>`
  :hero(s.club,`scene ${rival?'':FRAMES[e.qui]||''}`,`${rival?side(s.club,'l'):''}${bust(s.club)}${rival?side(rival,'r'):''}${final&&done?.bien?confetti():''}`);
 return page(bar(final?`${final.slot==='tournoi'?'Juillet':'Mai'} ${final.an}`:s.phase?`Mars ${s.an+1}`:`Novembre ${s.an}`),`${stage}
 <div class="body"><div class="bubble his speech"><small>${e.qui}</small><h1>${esc(e.titre)}</h1>${esc(e.texte(c,s))}</div>
 ${done?`<div class="bubble yours">${esc(done.choix)}</div><p class="figure">${esc(done.texte)}</p>${done.effets.length?hints(done.effets,true):''}`:`<div class="choices">${e.choix.map((x,i)=>`<button class="choice" data-do="answer" data-v="${i}"><b>${esc(x.t)}${icon('next')}</b>${hints(previews(x))}</button>`).join('')}</div>`}</div>`,done?cta('Continuer','resume'):'')}

function curve(){const all=s.saisons,w=416,h=132,X=i=>42+i*(w-66)/Math.max(1,all.length-1),grade=v=>{const steps=[70,90,100,110,118,126,134,142,152,165,185];let i=0;while(i<9&&v>steps[i+1])i++;return Math.max(.3,Math.min(5,.5+i*.5+(v-steps[i])/(steps[i+1]-steps[i])*.5))},Y=v=>h-6-grade(v)*(h-18)/5,step=Math.ceil(all.length/7);
 return `<div class="curve-box"><svg viewBox="0 0 ${w} ${h+20}" role="img" aria-label="Niveau par saison">${[1,2,3,4,5].map(v=>{const y=h-6-v*(h-18)/5;return `<line x1="28" x2="${w}" y1="${y}" y2="${y}" stroke="var(--row-line)"/><text x="0" y="${y+4}">${v}</text><path fill="var(--star)" transform="translate(11 ${y-6}) scale(.5)" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>`}).join('')}
 <polyline points="${all.map((q,i)=>`${X(i)},${Y(q.niv)}`).join(' ')}" fill="none" stroke="var(--muted)" stroke-width="2"/>${all.map((q,i)=>{const [field,,sash]=E.club(q.club).couleurs;return `<circle cx="${X(i)}" cy="${Y(q.niv)}" r="6" fill="${field}" stroke="${sash}" stroke-width="2.5"/>${(all.length-1-i)%step===0?`<text x="${X(i)}" y="${h+16}" text-anchor="middle">${q.age}</text>`:''}`}).join('')}</svg></div>`}
function recap(){const q=s.saisons.at(-1),d=E.divOf(s,q.club),div=q.div,rows=[],pays=world.divisions.find(x=>x.id===div);
 rows.push(['Valeur',`<span class="muted">${E.money(q.val0)}</span> <b class="${q.val>=q.val0?'up':'down'}">${E.money(q.val)}</b>`]);
 rows.push([q.monte?'Championnat · montée':q.descend?'Championnat · descente':'Championnat',`<span class="line strong">${ordinal(q.rang)}${league(pays)}</span>`]);
 rows.push(['Coupe',`<span class="line strong">${esc(q.coupe[2])}<span class="comps">${comp(q.coupe[0],q.coupe[2]==='Vainqueur'?'won':'cup')}</span></span>`]);
 if(q.europe)rows.push([q.europe[0][0]==='C'?'Europe':q.europe[1],`<span class="line strong">${esc(q.europe[2])}<span class="comps">${comp(q.europe[0],q.europe[2]==='Vainqueur'?'won':'europe')}</span></span>`]);
 if(q.blesse>=8)rows.push(['Blessure',`<b class="down">${q.blesse} semaines</b>`]);
 if(q.sel)rows.push([q.premiere?'Première sélection':'Sélection',`<span class="line strong">${flag(E.nation(s.nation).drapeau)}${q.sel} M.${s.pos==='GB'?'':` · ${q.selb} but${q.selb>1?'s':''}`}</span>`]);
 if(q.tournoi)rows.push([q.tournoi[1],`<span class="line strong">${esc(q.tournoi[2])}<span class="comps">${comp(q.tournoi[0],q.tournoi[2]==='Vainqueur'?'won':'europe')}</span></span>`]);
 for(const id of (s.neufs||[]).slice(0,3))rows.push([`<span class="strong">${DEFIS[id][0]}</span>`,awardChip()]);
 const shown=q.gagnes.slice(0,2);
 return page(bar(`Juin ${q.an+1}`),`${hero(q.club,'recap',`<div class="who"><h1>${E.seasonName(q.an)}</h1><div class="line">${crest(q.club)}<span class="cut">${name(q.club)}</span></div>${shown.map(t=>`<div class="line">${trophyChip(t)}<span class="cut">${esc(t.nom)}</span></div>`).join('')}</div>${bust(q.club)}`)}
 <div class="body"><div class="figures"><div><b>${q.m}${q.m?`<sup class="starts">${q.t}</sup>`:''}</b><small>Matches</small></div><div><b>${goalsOf(q)}</b><small>${goalsWord()}</small></div><div><b>${s.pos==='GB'?q.blesse||0:q.p}</b><small>${s.pos==='GB'?'Sem. blessé':'Passes D.'}</small></div><div><b>${q.m?q.note.toFixed(2):'—'}</b><small>Note</small></div></div>
 <div class="lines">${rows.map(([a,b])=>`<div class="line"><span class="cut">${a}</span><span>${b}</span></div>`).join('')}</div>
 ${s.saisons.length>1?`<h2 class="section-title"><span>Niveau</span></h2>${curve()}`:''}</div>`,cta('Passer à l’été','summer'))}

const allOffers=()=>[...s.offres,...(s.reste?[s.reste]:[])];
function agentSays(){const o=s.offres,left=s.contrat.fin-s.an,low=t=>E.role(t.part).toLowerCase();
 if(!o.length)return 'Personne n’a appelé cet été. On se remet au travail.';
 const mad=o.find(x=>x.type==='foudre');if(mad)return `Assieds-toi. ${E.club(mad.id).nom}. Oui, ce ${E.club(mad.id).nom}-là. Leur entraîneur a vu un match, un seul, et il ne veut que toi.`;
 const early=o.find(x=>x.type==='pepite');if(early)return `${E.club(early.id).nom} vient chercher un gamin de ${E.age(s)} ans à l’autre bout de la carte. Grande maison, longue attente. À toi de voir.`;
 const big=o.find(x=>x.preteur&&!x.nego);if(big)return `${E.club(big.id).nom} te veut, mais tu y serais barré. Demande à être prêté d’abord.`;
 const loan=o.find(x=>x.type==='pret');if(loan)return `Va jouer un an à ${E.club(loan.id).nom}. Ici, tu regarderais les autres.`;
 if(!s.reste)return 'Ton club ne prolonge pas. Il faut partir.';
 if(s.placard?.club===s.club)return 'Cet entraîneur ne changera pas d’avis. Pars, tant qu’on te veut ailleurs.';
 if(E.outgrown(s)>6&&s.reste)return `Tu es trop fort pour ${E.pays(E.divOf(s,s.club).pays).nom==='France'?'cette division':'ce championnat'}. Ici, tu n’apprends plus rien.`;
 const rich=[...allOffers()].sort((a,b)=>b.salaire-a.salaire)[0],plays=[...allOffers()].sort((a,b)=>b.part-a.part)[0];
 if(rich.id!==plays.id&&E.role(rich.part)!==E.role(plays.part))return `${E.club(rich.id).nom} paie le mieux, mais tu y serais ${low(rich)==='en balance'?'en balance':low(rich)==='réserve'?'en réserve':low(rich)}.`;
 if(left<=0)return 'Ton contrat est fini. Tu es libre de choisir.';
 if(rich.id===plays.id&&rich.id!==s.club)return `${E.club(rich.id).nom} t’offre le salaire et la place. Reste à dire au revoir.`;
 return `${E.club(o[0].id).nom} appelle tous les jours. Rien ne presse : ${left>1?`il te reste ${left} ans de contrat`:'mais ton contrat finit bientôt'}.`}
function market(){const all=allOffers(),o=all[chosen]||all[0],n=s.offres.length,stay=o.id===s.club;
 return page(bar(`Juillet ${s.an}`),`<div class="body"><div class="heading"><h1 class="page-title">${['Aucune offre','Une offre','Deux offres','Trois offres'][n]}</h1>${E.canRetire(s)?'<button class="button" data-do="askRetire">Raccrocher</button>':''}</div>
 <div class="bubble his"><small>Agent</small>${esc(agentSays())}</div>
 <div class="offers" role="group" aria-label="Offres">${all.map(x=>`<button class="offer" data-do="choose" data-v="${all.indexOf(x)}" aria-pressed="${x===o}">${crest(x.id)}<span class="club-info"><b class="cut">${name(x.id)}</b><span class="line">${compsOf(x.id)}${starsOf(E.strength(s,x.id))}</span></span>
 <span class="pay"><b>${E.money(x.salaire)}</b>par mois</span>
 <span class="facts"><b>${E.role(x.part)}</b><span>${x.type==='pret'?'Prêt d’un an':x.pretA?`Prêté à ${name(x.pretA)}`:x.id===s.club?(x.prolonge?`Prolongé – ${x.fin}`:`Jusqu’en ${x.fin}`):`${s.an} – ${x.fin}`}</span>${icon('check')}</span></button>`).join('')}</div></div>`,
 `<button class="button" data-do="talk"${o.nego||(stay&&!o.prolonge)?' disabled':''}>Négocier</button>${cta(`${stay?(o.prolonge?'Prolonger à':'Rester à'):o.type==='pret'?'Rejoindre':'Signer à'} ${name(o.id)}`,'sign')}`)}
function talks(o){const kinds=E.NEGOTIATION.filter(([k])=>k!=='pret'||o.preteur);return `<div class="line">${crest(o.id)}<h2 class="page-title cut">${name(o.id)}</h2></div><div class="choices" style="padding:0">${kinds.map(([k,t,d])=>`<button class="choice" data-do="negotiate" data-v="${k}"><b>${t}</b>${hints([[1,k==='salaire'?E.money(o.salaire*1.2):k==='prime'?E.money(o.salaire*6):k==='pret'?`${E.club(o.preteur).nom}, un an`:d],[-1,`Refus : ${E.odds(1-E.negotiationOdds(s,o,k))}`]])}</button>`).join('')}</div>`}

const spellRows=()=>`<div><div class="total head"><span></span><span>M.</span><span>${s.pos==='GB'?'0 but':'Buts'}</span></div>${E.spells(s).map(x=>`<div class="total"><span>${crest(x.club)}<b class="strong cut">${name(x.club)}</b><small>${x.debut} – ${x.fin}${x.pret?' · prêt':''}</small></span><span>${x.m}</span><span>${goalsOf(x)}</span></div>`).join('')}
 <div class="total sum"><span>Clubs</span><span>${s.saisons.reduce((n,q)=>n+q.m,0)}</span><span>${s.saisons.reduce((n,q)=>n+goalsOf(q),0)}</span></div>${s.sel.m?`<div class="total"><span>${flag(E.nation(s.nation).drapeau)}<b class="strong">${esc(E.nation(s.nation).nom)}</b></span><span>${s.sel.m}</span><span>${s.pos==='GB'?'':s.sel.b}</span></div>`:''}</div>`;
function trophyRows(){const groups=new Map();for(const t of s.trophees){const k=t.nom;groups.has(k)?groups.get(k).ans.push(t.an):groups.set(k,{...t,ans:[t.an]})}
 return groups.size?`<div class="trophies">${[...groups.values()].map(t=>`<div>${trophyChip(t)}<span class="cut">${esc(t.nom)}</span><span>${t.ans.length>3?`${t.ans.length} fois`:t.ans.join(', ')}</span></div>`).join('')}</div>`:''}
function ending(){const lives=read(LIVES,[]),place=lives.filter(x=>x.score>s.score).length+1,main=[...E.spells(s)].sort((a,b)=>b.m-a.m).filter((x,i,l)=>l.findIndex(y=>y.club===x.club)===i).slice(0,5).sort((a,b)=>a.debut-b.debut),mid=(main.length-1)/2,won=s.defisVie||[],count=openGifts(),gift=Object.values(DONS).find(d=>d.seuil&&d.seuil<=count&&d.seuil>count-(s.defisFin||0));
 return page(bar(`Juin ${s.an}`,true),`<div class="shirts">${main.map((x,i)=>body(x.club,Math.abs(i-mid)<1?'mid':Math.abs(i-mid)<2?'near':'far',x.fin-s.ne)).join('')}</div>
 <div class="body"><div class="life"><div><h1 class="page-title cut">${esc(s.prenom)} ${esc(s.prenom)} ${esc(s.nom)}</h1><span class="muted">${lives.length>1?`${place===1?'La meilleure':`${place}e`} de tes ${lives.length} carrières`:'Ta première carrière'}</span></div><div class="num"><b class="big">${figure(s.score)}</b><br><span class="muted">points</span></div></div>
 ${s.destin?`<div class="fate"><div class="line"><b>${s.destin.nom}</b>${s.destin.neuf?comp('Nouveau','won'):''}</div><p>${esc(s.destin.texte)} ${esc(s.destin.apres)}</p></div>`:''}
 ${gift?`<div class="fate gift"><div class="line"><b>${gift.nom}</b>${comp('Don débloqué','won')}</div><p>${gift.plus}. ${gift.moins}.</p></div>`:''}
 ${won.length?`<h2 class="section-title"><span>Défis réussis</span><span>${count} / ${Object.keys(DEFIS).length}</span></h2><div class="lines">${won.map(id=>`<div class="line"><span class="cut strong">${DEFIS[id][0]}</span>${awardChip()}</div>`).join('')}</div>`:''}
 <h2 class="section-title"><span>Carrière</span></h2>${spellRows()}${trophyRows()}</div>`,
 `<button class="button" data-do="collection">Collection</button>${cta('Nouvelle carrière','restart')}`)}

// Les volets.
function show(html){sheet.innerHTML=html;hydrate(sheet);if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const careerSheet=()=>`<div class="life"><div><h2 class="page-title cut">${esc(s.prenom)} ${esc(s.nom)}</h2><span class="line">${position(s.pos)}<span class="muted">${s.contrat?`${E.money(s.contrat.salaire)} par mois, jusqu’en ${s.contrat.fin}`:''}</span></span></div>${s.club?`<div class="num"><b class="figure">${E.money(s.gains)}</b><br><span class="muted">gagnés</span></div>`:''}</div>${s.don?`<div class="fate"><div class="line"><b>${DONS[s.don].nom}</b></div>${hints([[1,DONS[s.don].plus],[-1,DONS[s.don].moins]])}</div>`:''}${goals()}${s.saisons.length?spellRows()+trophyRows():''}<div class="row">${s.finie?'':`<button class="button danger" data-do="askQuit">Abandonner</button>${s.contrat?'<button class="button" data-do="staff">Entourage</button>':''}`}<button class="button" data-do="close">Fermer</button></div>`;
const goals=()=>{const list=s.finie||!s.saisons.length?[]:E.proches(s,legend().defis);return list.length?`<div><h2 class="section-title"><span>À portée</span></h2>${list.map(d=>`<div class="goal"><span class="line"><span class="cut strong">${d.nom}</span><span class="muted">${d.n} / ${d.but}</span></span><i style="--done:${100*d.n/d.but}%"></i></div>`).join('')}</div>`:''};
// Les nationalités, par continent.
const LANDS=[['EU','Europe'],['AM','Amérique du Sud'],['NO','Amérique du Nord et Caraïbes'],['AF','Afrique'],['AS','Asie et Océanie']];
const nationsSheet=()=>`<div class="life"><h2 class="page-title">Nationalité</h2><button class="button" data-do="anywhere">Au hasard</button></div>${LANDS.map(([c,t])=>`<div><h3 class="section-title"><span>${t}</span></h3><div class="flags">${Object.entries(E.nations()).filter(([,n])=>n.continent===c||c==='AS'&&n.continent==='OC').map(([k,n])=>[k,n,SHORT[k]||n.nom]).sort((a,b)=>a[2].localeCompare(b[2],'fr')).map(([k,n,label])=>`<button data-do="nation" data-v="${k}" aria-pressed="${k===draft.nation}">${flag(n.drapeau)}<span>${esc(label)}</span></button>`).join('')}</div></div>`).join('')}<div class="row"><button class="button" data-do="close">Fermer</button></div>`;
const SHORT={BA:'Bosnie',CD:'RD Congo',CZ:'Tchéquie',ZA:'Afr. du Sud',SA:'Arabie saou.',NZ:'Nlle-Zélande',WL:'Galles'};
// La collection : ce que toutes les vies ont laissé.
let shelf='defis';
function collectionSheet(){const l=legend(),lives=read(LIVES,[]).sort((a,b)=>b.score-a.score),tabs=[['defis','Défis',`${Object.keys(l.defis).length} / ${Object.keys(DEFIS).length}`],['destins','Destins',`${Object.keys(l.destins).length} / ${Object.keys(DESTINS).length}`],['dons','Dons',`${Object.values(DONS).filter(d=>(d.seuil||0)<=openGifts()).length} / ${Object.keys(DONS).length}`],['vies','Vies',lives.length]];
 const rows={defis:()=>Object.entries(DEFIS).sort((a,b)=>!!l.defis[a[0]]-!!l.defis[b[0]]).map(([id,[nom]])=>`<div class="line"><span class="cut ${l.defis[id]?'muted':'strong'}">${nom}</span>${l.defis[id]?awardChip():'<span></span>'}</div>`),
  destins:()=>{const known=Object.entries(DESTINS).filter(([id])=>l.destins[id]),left=Object.keys(DESTINS).length-known.length;return [...known.map(([id,[nom]])=>`<div class="line"><span class="cut strong">${nom}</span><span class="muted">${l.destins[id]>1?`${l.destins[id]} fois`:''}</span></div>`),left?`<div class="line"><span class="muted">${left} à découvrir</span></div>`:'']},
  dons:()=>Object.values(DONS).map(d=>{const open=(d.seuil||0)<=openGifts();return `<div class="line tall"><span><span class="${open?'strong':'muted'}">${d.nom}</span><br><span class="small muted">${d.plus}</span></span><span class="muted">${open?'':`${d.seuil} défis`}</span></div>`}),
  vies:()=>lives.slice(0,30).map((x,i)=>`<div class="line"><b>${i+1}</b>${position(x.pos)}<span class="cut strong">${esc(x.nom)}</span><span class="small muted cut">${x.destin||`${x.m} M.`}</span><b class="strong">${figure(x.score)}</b></div>`)}[shelf]();
 return `<div class="life"><h2 class="page-title">${tabs.find(x=>x[0]===shelf)[1]}</h2><b class="figure">${tabs.find(x=>x[0]===shelf)[2]}</b></div><div class="segmented fill">${tabs.map(([k,n])=>`<button class="${k===shelf?'active':''}" aria-pressed="${k===shelf}" data-do="shelf" data-v="${k}">${n}</button>`).join('')}</div><div class="lines shelf">${rows.join('')}</div><div class="row"><button class="button" data-do="close">Fermer</button></div>`}
const confirmSheet=(title,yes,act)=>`<h2 class="page-title">${title}</h2><div class="row"><button class="button" data-do="close">Non</button>${cta(yes,act)}</div>`;

const SCREENS={club:firstClub,saison:season,dilemme:dilemma,bilan:recap,mercato:market,fin:ending};
function fit(root){for(const el of root.querySelectorAll('[data-fit]')){const least=+el.dataset.fit;let size=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>el.clientWidth&&size>least)el.style.fontSize=`${--size}px`}}
let last='';
function draw(){const key=s?`${s.step}${s.an}${s.phase}${s.dilemme?.id||''}`:`creation${draft?.etape||0}`,old=app.querySelector('.view'),top=old?.scrollTop||0;
 app.dataset.step=s?.step||'creation';app.innerHTML=s?SCREENS[s.step]():creation();hydrate(app);fit(app);const view=app.querySelector('.view');
 if(key===last){view.style.animation='none';view.scrollTop=top}last=key;
 if(s&&s.step==='dilemme'&&s.dilemme.issue)view.scrollTop=view.scrollHeight}
// Les défis se gagnent au bilan de chaque saison, et les derniers à la retraite.
function award(){const key=`${s.step}${s.an}`;if(!['bilan','fin'].includes(s.step)||s.juge===key)return;s.juge=key;const l=legend(),fresh=E.defis(s).filter(id=>!l.defis[id]);for(const id of fresh)l.defis[id]=1;s.neufs=fresh;s.defisVie=[...(s.defisVie||[]),...fresh];s.defisFin=s.defisVie.length;
 if(s.step==='fin'){s.destin=E.destin(s,l.destins);s.destin.neuf=!l.destins[s.destin.id];l.destins[s.destin.id]=(l.destins[s.destin.id]||0)+1}write(LEGEND,l)}
const commit=()=>{award();if(s.step==='fin')finish();write(GAME,s);draw()};
function finish(){if(s.step!=='fin'||s.rangee)return;s.rangee=true;remember();const lives=read(LIVES,[]);lives.push({nom:`${s.prenom} ${s.nom}`,pos:s.pos,score:s.score,m:s.saisons.reduce((n,q)=>n+q.m,0),fin:s.an,trophees:s.trophees.length,destin:s.destin?.nom});write(LIVES,lives.sort((a,b)=>b.score-a.score).slice(0,100))}
// Les dilemmes des trois dernières vies, pour que la suivante en raconte d'autres.
const remember=()=>write(SEEN,[Object.keys(s.vus),...read(SEEN,[])].slice(0,3));
const seenBefore=()=>{const out={};read(SEEN,[]).forEach((ids,i)=>ids.forEach(id=>out[id]??=i+1));return out};
const best=()=>{const all=allOffers();chosen=s.step==='mercato'?all.reduce((b,o,i)=>Math.min(o.part,.7)*70+E.strength(s,o.id)*.4>Math.min(all[b].part,.7)*70+E.strength(s,all[b].id)*.4?i:b,0):0};

const keepNames=()=>{for(const k of ['prenom','nom']){const v=document.getElementById(k)?.value.trim();if(v&&v!==draft[k]){draft[k]=v;draft.sien=true}}};
const ACTIONS={
 current(){app.querySelector('.view').scrollTop=0},
 theme(){
  const light=!document.documentElement.classList.contains('light');
  applyTheme(light);write(THEME,light?'light':'dark');
  const button=app.querySelector('[data-do="theme"]');
  button.outerHTML=themeButton();
  app.querySelector('[data-do="theme"]').focus({preventScroll:true});
 },
 nation:v=>{keepNames();const fresh=newDraft(v,draft.pos,draft.look);draft=draft.sien?{...draft,nation:v}:fresh;sheet.close();draw()},
 nations(){keepNames();show(nationsSheet());sheet.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'})},
 anywhere(){ACTIONS.nation(random(Object.keys(E.nations()).filter(k=>k!==draft.nation)))},
 depart(v){draft.depart=v;draft.etape++;draw()},
 position:v=>{keepNames();draft.pos=v;draw()},
 step(){keepNames();draft.etape++;if(draft.etape===3)draft.dons=E.gifts(draft.pos,openGifts());draw()},
 back(){draft.etape--;draw()},
 look(v){keepNames();const [k,i]=v.split(':');draft.look={...draft.look,[k]:+i};for(const b of app.querySelectorAll(`[data-v^="${k}:"]`))b.setAttribute('aria-pressed',b.dataset.v===v);const img=app.querySelector('.birth img[data-look]'),look=draft.look;portrait(draft.nation,look,16).then(url=>{if(draft?.look===look)img.src=url})},
 begin(don){s=E.create({...draft,don,deja:seenBefore()});draft=null;chosen=0;navigator.storage?.persist?.();commit()},
 choose:v=>{chosen=+v;draw()},
 academy(){E.signAcademy(s,chosen);commit()},
 work:v=>{E.toggleWork(s,+v);commit()},
 play(){E.play(s);commit()},
 answer:v=>{E.answer(s,+v);commit()},
 resume(){E.resume(s);commit()},
 summer(){E.toSummer(s);best();commit()},
 loans(){show(loansSheet())},
 lend(v){sheet.close();E.lend(s,+v);commit()},
 sign(){E.sign(s,allOffers()[chosen]);commit()},
 talk(){show(talks(allOffers()[chosen]))},
 negotiate(v){const o=allOffers()[chosen],ok=E.negotiate(s,o,v);write(GAME,s);draw();const good={salaire:`Accordé : ${E.money(o.salaire)} par mois.`,jeu:'L’entraîneur te donne sa parole : tu joueras.',prime:`${E.money(o.salaire*6)} le jour de la signature.`,pret:o.pretA?`Tu signes, et tu pars jouer un an à ${name(o.pretA)}.`:''};
  show(`<div class="line">${crest(o.id)}<h2 class="page-title cut">${name(o.id)}</h2></div><p class="figure">${ok?good[v]:'Non. L’offre tient toujours, mais tu as agacé l’entraîneur.'}</p><div class="row">${cta('Continuer','close')}</div>`)},
 career(){show(careerSheet())},collection(){show(collectionSheet())},shelf(v){shelf=v;show(collectionSheet())},staff(){show(staffSheet())},hire(v){E.hire(s,v);write(GAME,s);show(staffSheet());draw()},close(){sheet.close()},
 askRetire(){show(confirmSheet('Mettre fin à ta carrière ?','Raccrocher','retire'))},
 retire(){sheet.close();E.retire(s);commit()},
 askQuit(){show(confirmSheet('Abandonner cette carrière ? Elle sera perdue.','Abandonner','restart'))},
 restart(){if(sheet.open)sheet.close();if(s&&!s.finie)remember();s=null;draft=null;write(GAME,null);draw()},
 async install(){const p=installer;installer=null;await p.prompt();draw()},
};
let busy=-1e3;
document.addEventListener('click',e=>{if(e.target===sheet)return sheet.close();const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 // Deux appuis trop proches ne valent qu'un : l'écran a changé sous le doigt.
 const quick=/^(theme|current|work|choose|nation|nations|anywhere|position|look|shelf|close|career|collection|staff|talk|loans|askRetire|askQuit)$/.test(b.dataset.do);if(!quick&&performance.now()-busy<350)return;if(!quick)busy=performance.now();ACTIONS[b.dataset.do](b.dataset.v)});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;if(!s){keepNames();draw()}});

let world;
try{world=await fetch('data/world.json').then(r=>r.json());E.load(world);if(s&&s.v!==1)s=null;await F.loadMask();if(s)best();draw()}
catch(e){console.error(e);app.innerHTML='<div class="loading">Le jeu n’a pas pu se charger. Vérifie la connexion, puis rouvre-le.</div>'}
// Dans une page encadrée, le navigateur refuse jusqu'à la lecture de serviceWorker : le jeu s'en passe.
try{navigator.serviceWorker?.register('sw.js').catch(()=>{})}catch{}
