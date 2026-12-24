// La carrière : tout ce qui se calcule, sans rien de l'écran. L'état est un objet JSON : on le garde tel quel sur le téléphone.
import {EVENTS} from './events.js';
import {donFx,has,purse,STAFF,DONS,DEPARTS,reached,near,destiny} from './legacy.js';

export const POSITIONS=['GB','DD','DC','DG','MDC','MC','MOC','AILD','AILG','BU'];
export const LINE={GB:'gk',DD:'def',DC:'def',DG:'def',MDC:'mid',MC:'mid',MOC:'mid',AILD:'att',AILG:'att',BU:'att'};
export const POSITION_NAMES={GB:'Gardien',DD:'Latéral droit',DC:'Défenseur central',DG:'Latéral gauche',MDC:'Milieu défensif',MC:'Milieu central',MOC:'Meneur de jeu',AILD:'Ailier droit',AILG:'Ailier gauche',BU:'Buteur'};
export const FIRST_YEAR=2026;
const FIELD=['Finition','Passe','Vitesse','Physique','Défense','Mental'],KEEPER=['Arrêts','Relance','Sorties','Physique','Placement','Mental'];
export const axesOf=pos=>pos==='GB'?KEEPER:FIELD;
const SIDE=[.05,.2,.25,.15,.25,.1],WING=[.22,.22,.3,.08,.05,.13];
const WEIGHTS={GB:[.4,.1,.18,.08,.14,.1],DD:SIDE,DG:SIDE,DC:[.02,.1,.12,.26,.36,.14],MDC:[.03,.24,.08,.2,.3,.15],MC:[.1,.35,.1,.15,.15,.15],MOC:[.2,.38,.12,.07,.05,.18],AILD:WING,AILG:WING,BU:[.4,.1,.2,.15,.02,.13]};
const SLOTS={DC:2,MC:2};
// Ce que l'âge reprend à chaque aptitude, par demi-saison et par an après 30 ans.
const FADE=[.12,.05,.34,.24,.14,0],KEEPER_FADE=[.1,.03,.12,.16,.05,0];
const GOALS={GB:0,DD:.03,DG:.03,DC:.05,MDC:.04,MC:.1,MOC:.22,AILD:.22,AILG:.22,BU:.38};
const ASSISTS={GB:.005,DD:.11,DG:.11,DC:.02,MDC:.06,MC:.14,MOC:.27,AILD:.24,AILG:.24,BU:.13};
const STARS=[90,100,110,118,126,134,142,152,165];
export const EURO_NAMES={C1:'Ligue des champions',C3:'Ligue Europa',C4:'Ligue Conférence',LI:'Copa Libertadores',SU:'Copa Sudamericana',LN:'Coupe des champions de la CONCACAF',LA:'Ligue des champions d’Asie',LF:'Ligue des champions d’Afrique'};
const BASE_LEVEL={C1:149,C3:134,C4:125,LI:132,SU:122,LN:126,LA:123,LF:112};
const DOWN=3; // montées et descentes entre deux étages d'un même pays
export const RELATIONS=['coach','vest','fans','agent'];
export const RELATION_NAMES={coach:'Entraîneur',vest:'Vestiaire',fans:'Supporters',agent:'Agent'};

let W,byId,divs,poids,memo=new Map();
export function load(world){W=world;byId=new Map(world.clubs.map(c=>[c.id,c]));divs=new Map(world.divisions.map(d=>[d.id,{...d,continent:world.pays[d.pays].continent}]));memo=new Map();
 // Ce que vaut un titre selon le pays : tout, dès un championnat moyen ; moins dans les petits.
 poids=new Map(world.divisions.filter(d=>d.etage===1).map(d=>{const f=world.clubs.filter(c=>c.div===d.id).map(c=>c.force).sort((a,b)=>a-b);return [d.pays,clamp((f[f.length>>1]-72)/42,.3,1)]}))}
export const pays=code=>W.pays[code];
const below=id=>{const d=divs.get(id);return W.divisions.find(x=>x.pays===d.pays&&x.etage===d.etage+1)?.id};
export const club=id=>byId.get(id);
export {purse};
export const divInfo=id=>divs.get(id);
export const nation=code=>W.nations[code];
export const nations=()=>W.nations;
export const divOf=(s,id)=>divs.get(s.moves[id]||club(id).div);

// Hasard : une suite portée par l'état, pour que recharger la page ne rejoue pas un tirage ; et un hasard figé par clé pour le monde.
const mix=a=>{a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return((a^a>>>14)>>>0)/4294967296};
export function rnd(s){s.rng=(s.rng+0x6D2B79F5)|0;return mix(s.rng)}
const hash=(...key)=>{let h=2166136261;for(const c of key.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return mix(h^h>>>13)};
const bell=(a,b)=>Math.sqrt(-2*Math.log(Math.max(a,1e-9)))*Math.cos(2*Math.PI*b);
const gauss=s=>bell(rnd(s),rnd(s));
const fixed=(...k)=>bell(hash(...k,'a'),hash(...k,'b'));
const poisson=(s,mean)=>{let n=0,p=Math.exp(-mean),x=rnd(s),sum=p;while(x>sum&&n<80){n++;p*=mean/n;sum+=p}return n};
export const pick=(s,list)=>list[Math.floor(rnd(s)*list.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const logistic=x=>1/(1+Math.exp(-x));
const remember=(key,make)=>{if(!memo.has(key)){if(memo.size>150000)memo.clear();memo.set(key,make())}return memo.get(key)};
const curve=(table,x)=>{let i=0;while(i<table.length-2&&x>table[i+1][0])i++;const [a,b]=[table[i],table[i+1]];return Math.exp(Math.log(a[1])+(Math.log(b[1])-Math.log(a[1]))*clamp((x-a[0])/(b[0]-a[0]),-1,3))};
const twoDigits=x=>{const u=10**Math.max(0,Math.floor(Math.log10(Math.max(x,1)))-1);return Math.round(x/u)*u};

// Le joueur.
export const age=s=>s.an-s.ne;
export const levelFor=(axes,pos)=>WEIGHTS[pos].reduce((sum,w,i)=>sum+w*axes[i],0);
export const level=s=>levelFor(s.axes,s.pos);
export const potential=s=>Math.max(level(s),levelFor(s.plafonds,s.pos));
export const stars=value=>{let n=.5;for(const step of STARS)if(value>=step)n+=.5;return n};
// Ce que l'on croit de son potentiel : une fourchette qui se resserre avec l'âge.
export function potentialRange(s){const doubt=clamp(26-age(s),0,10)*1.7,middle=potential(s)+fixed(s.graine,'flair')*doubt*.45;return [stars(Math.max(level(s),middle-doubt)),stars(Math.max(level(s),middle+doubt))]}
export function value(s){const a=age(s),k=a<=21?1.5:a<=24?1.25:a<=28?1:a<=30?.7:a<=32?.4:.15;return twoDigits(curve(W.valeurs,level(s)+(a<=22?(potential(s)-level(s))*.12:0))*k)}

// Le monde : il vit d'année en année, tiré une fois pour toutes de la graine de la carrière.
const drift=(s,id,an)=>remember(`d${s.graine}|${id}|${an}`,()=>an<=FIRST_YEAR?0:drift(s,id,an-1)*.86+fixed(s.graine,id,an)*3);
export const strength=(s,id,an=s.an)=>club(id).force+drift(s,id,an);
// Un inconnu porte le plus souvent un nom du pays où il joue.
const regenName=(s,id,...key)=>{const home=divs.get(club(id).div),codes=Object.keys(W.nations),local=W.nations[home.pays]&&hash(s.graine,id,...key,'l')<(home.rang===1?.45:home.rang===2?.6:.85),n=W.nations[local?home.pays:codes[Math.floor(hash(s.graine,id,...key,'n')*codes.length)]];return `${n.prenoms[Math.floor(hash(s.graine,id,...key,'p')*n.prenoms.length)]} ${n.noms[Math.floor(hash(s.graine,id,...key,'f')*n.noms.length)]}`};
export const teammate=s=>regenName(s,s.club,'ami',s.an,Math.floor(rnd(s)*1e6));
export function rivals(s,id,pos=s.pos,an=s.an){return remember(`r${s.graine}|${id}|${pos}|${an}`,()=>{
 const regen=(slot,year)=>({nom:regenName(s,id,pos,slot,year),niv:strength(s,id,year)+[2,-5,-13][slot]+fixed(s.graine,id,pos,slot,year)*6,ne:year-19-Math.floor(hash(s.graine,id,pos,slot,year,'age')*11)});
 if(an<=FIRST_YEAR){const list=(club(id).postes[pos]||[]).map(([nom,niv,ne])=>({nom,niv,ne}));while(list.length<3)list.push(regen(list.length,FIRST_YEAR));return list.sort((a,b)=>b.niv-a.niv)}
 return rivals(s,id,pos,an-1).map((r,slot)=>{const old=an-r.ne;
  if(old>35||hash(s.graine,id,pos,slot,an,'part')<(old>31?.4:.2))return regen(slot,an);
  return {...r,niv:r.niv+(old<22?4:old<25?2:old<30?.3:old<32?-2:-5)+fixed(s.graine,id,pos,slot,an,'forme')*1.5}}).sort((a,b)=>b.niv-a.niv)})}
export const divClubs=(s,div)=>W.clubs.filter(c=>(s.moves[c.id]||c.div)===div);
const median=(s,div)=>remember(`m${s.graine}|${div}|${s.an}`,()=>{const f=divClubs(s,div).map(c=>strength(s,c.id)).sort((a,b)=>a-b);return f[f.length>>1]});

// Le temps de jeu : son niveau, et ce que l'entraîneur pense de lui, contre le concurrent à dépasser.
export function share(s,id=s.club,{coach=id===s.club?s.rel.coach:55,promise=id===s.club?s.promesse:0,an=s.an}={}){
 const target=rivals(s,id,s.pos,an)[(SLOTS[s.pos]||1)-1].niv;
 return .04+.92*logistic((level(s)+(coach-50)*.16+promise-(s.placard?.club===id?13:0)-target)/6.5)}
export const role=part=>part>=.66?'Titulaire':part>=.42?'En balance':part>=.2?'Remplaçant':'Réserve';
export function wage(s,id,part=share(s,id)){const l=level(s),base=curve(W.salaires,l+(part>.66?3:0))*clamp(Math.exp((strength(s,id)-l)/55),.6,1.9)*W.pays[divOf(s,id).pays].paie,poor=Math.min(1,W.pays[divOf(s,id).pays].paie);return twoDigits((age(s)<=17?1400*poor*Math.exp((strength(s,id)-105)/38):Math.max(1200*poor,base))*(donFx(s).salaire||1))}

// Une vie qui commence.
// `deja` : pour chaque dilemme, le nombre de vies écoulées depuis qu'on l'a vu.
export function create({prenom,nom,nation:code,pos,depart='pays',deja={},don=null,look={peau:1,cheveux:1},seed=Math.floor(Math.random()*2**31)}){
 const s={v:1,don,look,choix:{},equipe:[],depense:0,heros:0,perdues:0,finales:[],graine:seed,rng:seed,prenom,nom,nation:code,depart,pos,an:FIRST_YEAR,ne:FIRST_YEAR-16,phase:0,step:'club',club:null,axes:[],plafonds:[],rel:{coach:55,vest:50,fans:50,agent:60},fame:3,frag:0,usure:0,
  contrat:null,pret:null,promesse:0,travail:[0,3],moves:{},europe:{},saison:null,saisons:[],trophees:[],sel:{m:0,b:0,an:null},gains:0,vus:{},fois:{},deja,suites:[],drapeaux:{},dilemme:null,offres:[],pic:0};
 const d=donFx(s),now=84+(d.now||0)+gauss(s)*4,pot=clamp(150+(d.pot||0)+gauss(s)*13,124,192),w=WEIGHTS[pos];
 const shape=(target,spread)=>{const raw=w.map(x=>target+(x-.16)*35+gauss(s)*spread),gap=target-levelFor(raw,pos);return raw.map(x=>x+gap)};
 s.axes=shape(now,6);s.plafonds=shape(pot,11).map((x,i)=>Math.max(x,s.axes[i]+8));s.frag=clamp(.25+(d.frag||0)+gauss(s)*.12,.03,.9);s.usure=d.usure||0;s.fame+=d.fame||0;
 s.rel={coach:55,vest:50,fans:50,agent:60};for(const k of RELATIONS)s.rel[k]+=d.rel?.[k]||0;
 if(depart==='bas'){s.axes[5]+=4;s.plafonds[5]=Math.max(s.plafonds[5]+6,s.axes[5]+8)}
 s.offres=academies(s);return s}
// Où l'on peut débuter : un grand centre, un club de chez soi, l'étage du bas, ou le pays où la famille est partie.
const centres=code=>W.clubs.filter(c=>nation(code).centres.includes(divs.get(c.div).pays)&&c.formation>=14).sort((a,b)=>b.formation+b.rep/900-a.formation-a.rep/900).slice(0,18);
export const departs=code=>{const n=nation(code);return Object.keys(DEPARTS).filter(k=>k==='centre'?centres(code).length>=6:k==='exil'?n.exil:true).map(id=>({id,pays:id==='centre'?[...new Set(centres(code).slice(0,12).map(c=>divs.get(c.div).pays))]:[id==='exil'?n.exil:n.debut]}))};
function academies(s){
 const n=nation(s.nation),country=s.depart==='exil'&&n.exil||n.debut,tiers=W.divisions.filter(d=>d.pays===country).map(d=>divClubs(s,d.id).sort((a,b)=>b.rep-a.rep)),taken=[];
 const slice=(list,a,b)=>{const part=list.slice(Math.floor(list.length*a),Math.ceil(list.length*b)).filter(c=>!taken.includes(c)),c=pick(s,part.length?part:list.filter(c=>!taken.includes(c)));taken.push(c);return c};
 const best=s.depart==='centre'?centres(s.nation):[],low=tiers.at(-1);
 const three=best.length>=6?[slice(best,.6,1),slice(best,.25,.6),slice(best,0,.25)]:s.depart==='bas'?[slice(low,.4,1),slice(low,.4,1),slice(low,.4,1)].sort((a,b)=>a.rep-b.rep)
  :tiers.length>1?[slice(low,0,.6),tiers.length>2?slice(tiers[1],0,.6):slice(tiers[0],.6,1),slice(tiers[0],0,.35)]:[slice(tiers[0],.66,1),slice(tiers[0],.3,.6),slice(tiers[0],0,.25)];
 return three.map(c=>{const target=rivals(s,c.id)[(SLOTS[s.pos]||1)-1].niv-6;return {id:c.id,formation:Math.max(1,Math.round(c.formation/2))/2,age:clamp(Math.round(16+(target-level(s))/(7.5+c.formation*.12)),17,23),salaire:wage(s,c.id,0)}})}
export function signAcademy(s,i){const o=s.offres[i];s.club=o.id;s.debut=divOf(s,o.id).pays;s.contrat={salaire:o.salaire,fin:s.an+3};s.europe=qualify(s,'debut');openSeason(s)}

function openSeason(s){s.phase=0;s.step='saison';s.offres=[];s.dilemme=null;s.saison={an:s.an,club:s.club,div:divOf(s,s.club).id,pret:!!s.pret,m:0,t:0,b:0,p:0,cs:0,notes:0,arret:0,coupe:null,europe:null,rang:null,sel:0,selb:0,gagnes:[],niv0:level(s),val0:value(s)}}
export function toggleWork(s,i){s.travail=s.travail.includes(i)?s.travail.filter(x=>x!==i):[...s.travail,i].slice(-2)}

// Le classement : la force de chacun, un hasard d'automne, un autre de printemps, et ce que le joueur apporte.
function table(s,div,part){const own=divOf(s,s.club).id===div?s.club:null;
 return divClubs(s,div).map(c=>{const a=fixed(s.graine,c.id,s.an,'aut')*7,b=fixed(s.graine,c.id,s.an,'pri')*7;return [c.id,strength(s,c.id)+(part==='mi'?a:(a+b)/1.5)+(c.id===own?bonus(s):0)]}).sort((x,y)=>y[1]-x[1]).map(x=>x[0])}
const mood=(s,k)=>50+(donFx(s).rel?.[k]||0)+(k==='fans'&&has(s,'image')?8:0);
const welcome=(s,coach)=>{for(const k of ['coach','vest','fans'])s.rel[k]=clamp(mood(s,k)+(k==='coach'?coach-50:0),5,95)};
const bonus=s=>{const target=rivals(s,s.club)[(SLOTS[s.pos]||1)-1].niv,q=s.saison;return clamp((level(s)-target)*.16,-3,7)*(q&&q.m?clamp(q.m/(q.dispo||40),0,1):0)+(q?.elan||0)+(donFx(s).elan||0)};
export const rankNow=(s,part='mi')=>table(s,divOf(s,s.club).id,part).indexOf(s.club)+1;
function qualify(s,part){const out={};for(const d of W.divisions)if(d.etage===1){const places=W.pays[d.pays].places;(part==='debut'?divClubs(s,d.id).sort((x,y)=>y.rep-x.rep).map(x=>x.id):table(s,d.id,'fin')).slice(0,places.at(-1)[1]).forEach((id,i)=>out[id]=places.find(([,n])=>i<n)[0])}return out}

// Jouer une demi-saison, puis ce qui arrive.
function playHalf(s){const q=s.saison,n=divClubs(s,q.div).length,rounds=n>25?17:Math.max(15,n-1),extra=s.phase?2:1+(s.europe[s.club]?6:0),games=rounds+extra,part=share(s),a=age(s);
 let off=q.arret/7+(s.arret||0);q.arret=0;
 if(rnd(s)<.1+s.frag*.35-(has(s,'physio')?.06:0)-clamp((s.axes[3]-110)/800,-.05,.08)+(a>31?.08:0)){const weeks=1+Math.floor(rnd(s)*rnd(s)*18);off+=weeks;q.blesse=(q.blesse||0)+weeks}
 const out=Math.min(games,Math.round(off*games/20));s.arret=Math.max(0,Math.round(off-22));
 const free=games-out;q.dispo=(q.dispo||0)+games;
 const m=clamp(Math.round(free*clamp(part*1.12+gauss(s)*.04,.0,1)),0,free),t=Math.round(m*clamp(part*1.08,.1,1));
 q.m+=m;q.t+=t;const minutes=(t*84+(m-t)*22)/90;scoreFor(s,q,minutes,m);
 grow(s,part*(free/games));s.gains+=s.contrat.salaire*6;
 for(const k of RELATIONS)s.rel[k]+=(mood(s,k)-s.rel[k])*.06;if(m>2){const n=q.notes/q.m;move(s,'coach',(n-6.75)*7);move(s,'fans',(n-6.8)*9*part)}
 callUp(s)}
function scoreFor(s,q,minutes,m){const med=median(s,q.div),fin=s.axes[0],pas=s.axes[1],team=clamp((strength(s,s.club)-med)/70,-.3,.45);
 if(s.pos==='GB')q.cs+=poisson(s,minutes*.27*Math.exp((level(s)-med)/90+team));
 const g=poisson(s,minutes*GOALS[s.pos]*(donFx(s).buts||1)*clamp(Math.exp((fin-med-4)/42+team),.25,2.3)),p=poisson(s,minutes*ASSISTS[s.pos]*clamp(Math.exp((pas-med-2)/45+team),.3,2.1));
 q.b+=g;q.p+=p;const per=m?(g*1.0/(GOALS[s.pos]*m+3)+p/(ASSISTS[s.pos]*m+3)):0;
 q.notes+=m*clamp(6.7+(level(s)-med)/70+per*.16+gauss(s)*.13,5.6,8.4)}
// De combien on dépasse son championnat : passé un certain écart, on n'y apprend plus grand-chose.
export const outgrown=s=>Math.max(0,level(s)-Math.max(median(s,divOf(s,s.club).id),strength(s,s.club))-7);
function grow(s,part){const a=age(s),rate=a<=18?5.2:a<=21?4.7:a<=24?3.8:a<=27?2.2:a<=30?.9:0,school=(a<=21?.8+club(s.club).formation/60:1)*clamp(1-outgrown(s)/30,.4,1);
 const d=donFx(s),pace=rate*(a<22?d.jeune||1:d.mur||1)*(has(s,'technique')?1.14:1),slow=clamp(1+s.usure-(has(s,'kine')?.25:0),.15,2);
 const fade=s.pos==='GB'?KEEPER_FADE:FADE,past=Math.max(0,a-(s.pos==='GB'?33:30));
 s.axes=s.axes.map((x,i)=>{const room=clamp((s.plafonds[i]-x)/38,0,1.35),focus=(s.travail.includes(i)?1.75:.72)*(d.travail||1);
  return Math.max(30,x+pace*room*focus*(.42+part*.78)*school-past*fade[i]*(s.travail.includes(i)?2.6:4.6)*slow+(past&&s.travail.includes(i)?.4:0))});
 s.pic=Math.max(s.pic,level(s))}
export function move(s,key,by){s.rel[key]=clamp(s.rel[key]+by,0,100)}

// La sélection : il faut valoir le troisième de son poste dans son pays.
export const nationalBar=s=>nation(s.nation).niveaux[s.pos][(SLOTS[s.pos]||1)+1]-3+fixed(s.graine,s.nation,s.pos,s.an)*3;
function callUp(s){if(age(s)<18)return;const edge=level(s)-nationalBar(s);if(edge<0&&!(s.drapeaux.selection>0&&edge>-6))return;
 if(s.sel.an===null){s.sel.an=s.an;s.saison.premiere=true}const m=clamp(Math.round(2.5+edge/6+rnd(s)),1,5);caps(s,m)}
function caps(s,m){const g=poisson(s,m*GOALS[s.pos]*.75*clamp(Math.exp((s.axes[0]-135)/50),.4,1.9));s.sel.m+=m;s.sel.b+=g;s.saison.sel+=m;s.saison.selb+=g}
// Le tournoi de chaque continent : pastille, nom, force des adversaires, seuil de qualification.
const CONTINENTS={EU:['EU','Euro',1790,1430],AM:['AM','Copa América',1790,1250],AF:['AF','Coupe d’Afrique',1560,1400],AS:['AS','Coupe d’Asie',1580,1270],NO:['GO','Gold Cup',1600,1270],OC:['OC','Coupe d’Océanie',1230,1000]};
const KNOCKOUT=['Huitième de finale','Quart de finale','Demi-finale','Finale','Vainqueur'];
function tournament(s){ // l'été des années paires, une fois la saison finie
 const an=s.an+1;if(an%2)return;const world=an%4===2,n=nation(s.nation);if(age(s)<17||!s.saison.sel)return;
 const name=world?['CM','Coupe du monde']:CONTINENTS[n.continent],own=n.points+(level(s)-nationalBar(s))*4;
 const field=world?1790:name[2];if(rnd(s)>logistic((own-(world?1480:name[3]))/70)){s.saison.tournoi=[name[0],name[1],'Non qualifié'];return}
 let round=-1,games=3,p=0;if(rnd(s)<logistic((own-field+230)/90)){round=0;while(round<3&&rnd(s)<logistic((own-field-round*22)/110+.12)){round++;games++}games++;p=logistic((own-field-66)/110+.12)}
 caps(s,Math.min(7,games));s.saison.tournoi=[name[0],name[1],round<0?'Premier tour':KNOCKOUT[round]];if(round===3)s.finales.push({slot:'tournoi',code:name[0],nom:name[1],an,p})}
const win=(s,code,nom,an=s.an+1,pays=null,where=pays)=>{const t={code,nom,an,pays,club:s.club},k=poids.get(where);if(k<1)t.poids=+k.toFixed(2);s.trophees.push(t);s.saison.gagnes.push(t)};

function cup(s,force,levels,spread=9){let round=0;while(round<levels.length-1&&rnd(s)<logistic((force-levels[round])/spread+.25))round++;return round}
function endSeason(s){s.finales=[];const q=s.saison,d=divOf(s,s.club),order=table(s,d.id,'fin'),force=strength(s,s.club)+bonus(s),top=order.length?Math.max(...divClubs(s,d.id).map(c=>strength(s,c.id))):force;
 q.rang=order.indexOf(s.club)+1;if(q.rang===1&&q.m>=8)win(s,d.code,d.nom,s.an+1,d.pays);
 const first=W.divisions.find(x=>x.pays===d.pays&&x.etage===1),mid=median(s,first.id),names=['32e de finale','16e de finale',...KNOCKOUT],[code,nom]=W.pays[d.pays].coupe;
 const best=Math.max(...divClubs(s,first.id).map(c=>strength(s,c.id))),r=cup(s,force,[mid-32,mid-20,mid-9,mid-1,(mid+best)/2-3,best-9]);q.coupe=[code,nom,names[r]];if(r===5)s.finales.push({slot:'coupe',code,nom,an:s.an+1,pays:d.pays,p:logistic((force-best+9)/9+.25)});
 const e=s.europe[s.club];if(e){const b=BASE_LEVEL[e],k=cup(s,force,[b-9,b-1,b+4,b+9,b+12]);q.europe=[e,EURO_NAMES[e],k===0?'Phase de ligue':KNOCKOUT[k-1]];if(k===4)s.finales.push({slot:'europe',code:e,nom:EURO_NAMES[e],an:s.an+1,pays:null,p:logistic((force-b-12)/9+.25)})}
 tournament(s);s.finales.sort((x,y)=>(TROPHY[y.code]||30)-(TROPHY[x.code]||30));finals(s)}
// Une finale par saison se vit : la plus grande, si elle est neuve ou vaut le détour. Les autres se lisent au bilan.
function finals(s){const q=s.saison;while(s.finales.length){const f=s.finales.shift(),there=q.m>=8||f.slot==='tournoi',seen=s.trophees.some(t=>t.code===f.code);
  if(there&&!q.vecue&&(!seen||TROPHY[f.code]>=60&&rnd(s)<.7||rnd(s)<.3)){const c=context(s);c.finale={...f,rival:f.slot==='tournoi'?null:f.slot==='europe'?c.europeen:finalist(s)};c.force=f.p;
   const pool=Object.entries(EVENTS).filter(([id,e])=>e.finale&&(!e.si||e.si(s,c))),fresh=pool.filter(([id])=>s.vus[id]===undefined),[id]=pick(s,fresh.length?fresh:pool);q.vecue=true;open(s,id,c);return}
  if(rnd(s)<f.p){if(there)win(s,f.code,f.nom,f.an,f.pays);q[f.slot][2]='Vainqueur'}else if(there)s.perdues=(s.perdues||0)+1}
 closeSeason(s)}
const finalist=s=>{const d=divOf(s,s.club),top=W.divisions.find(x=>x.pays===d.pays&&x.etage===1);return pick(s,divClubs(s,top.id).filter(c=>c.id!==s.club).sort((a,b)=>strength(s,b.id)-strength(s,a.id)).slice(0,6)).id};
function closeSeason(s){const q=s.saison,d=divOf(s,s.club);
 const n=q.m?q.notes/q.m:0;if(d.etage===1&&s.pos!=='GB'&&q.b>=(d.pays==='FR'||d.pays==='IT'?23:26)&&d.pays!=='SA')win(s,'★',`Meilleur buteur, ${d.nom}`,s.an+1,null,d.pays);
 if(d.etage===1&&q.t>=24&&n>=7.45&&median(s,d.id)>124)win(s,'★',`Joueur de l’année, ${d.nom}`,s.an+1);
 if(level(s)>=166&&n>=7.4&&q.gagnes.some(t=>['C1','CM','EU','AM','D1','L1'].includes(t.code)&&!t.poids))win(s,'BO','Ballon d’or',s.an+1);
 s.fame=clamp(s.fame*.86+Math.max(0,level(s)-88)*.13*(.35+.65*poids.get(d.pays))*(donFx(s).gloire||1)*(has(s,'image')?1.2:1)*(q.m>8?1:.4)+q.gagnes.length*3+(q.sel?2:0),0,100);
 s.europe=qualify(s,'fin');const all=W.divisions.filter(x=>below(x.id)).map(x=>[x.id,below(x.id),table(s,x.id,'fin').slice(-DOWN),table(s,below(x.id),'fin').slice(0,DOWN)]);
 q.monte=all.some(x=>x[3].includes(s.club));q.descend=all.some(x=>x[2].includes(s.club));
 for(const [up,down,losers,winners] of all){for(const id of losers)s.moves[id]=down;for(const id of winners)s.moves[id]=up}
 q.niv=level(s);q.val=value(s);q.note=n;q.salaire=s.contrat.salaire;q.age=age(s);s.saisons.push(q);s.step='bilan'}

// Les dilemmes.
export const context=s=>{const here=divClubs(s,divOf(s,s.club).id).filter(c=>c.id!==s.club),r=rivals(s,s.club),past=[...new Set(s.saisons.map(q=>q.club))].filter(id=>id!==s.club),big=W.clubs.filter(c=>c.id!==s.club&&strength(s,c.id)>Math.max(strength(s,s.club)+6,level(s)-8)&&strength(s,c.id)<level(s)+22&&divOf(s,c.id).pays!=='SA'&&strength(s,c.id)<sight(s)+10&&(divOf(s,c.id).rang===1||tie(s,c.id)>=.3));
 const d=divOf(s,s.club),order=table(s,d.id,'mi'),e=s.europe[s.club],foes=e?W.clubs.filter(c=>s.europe[c.id]===e&&divOf(s,c.id).pays!==d.pays):[],top=W.divisions.find(x=>x.pays===d.pays&&x.etage===1),giants=d.etage>1?divClubs(s,top.id).sort((a,b)=>strength(s,b.id)-strength(s,a.id)).slice(0,8):[];
 return {rang:order.indexOf(s.club)+1,nb:order.length,sommet:order.find(id=>id!==s.club),europeen:foes.length?pick(s,foes).id:null,geant:giants.length?pick(s,giants).id:null,double:teammate(s),amour:pick(s,['Alix','Camille','Sacha','Charlie','Noa','Andréa']),lien:!!s.drapeaux.double,club:club(s.club).nom,rival:r[0].nom,second:r[1].nom,adversaire:pick(s,here).id,ami:teammate(s),jeune:teammate(s),gros:big.length?pick(s,big).id:null,ancien:past.find(id=>here.some(c=>c.id===id))||null,part:share(s)}};
function draw(s){const due=s.suites.find(x=>x.an<=s.an);
 if(due){s.suites.splice(s.suites.indexOf(due),1);return open(s,due.id,due.c)}
 s.suites=s.suites.filter(x=>x.an>=s.an-1);
 const c=context(s),pool=Object.entries(EVENTS).filter(([id,e])=>!e.suite&&!e.finale&&(e.phase===undefined||e.phase===s.phase)&&(s.vus[id]===undefined||(e.delai&&s.an-s.vus[id]>=e.delai))&&(!e.si||e.si(s,c)));
 // Une demi-saison sur six passe sans histoire. Ce qu'on a lu dans ses dernières vies attend son tour.
 if(!pool.length||(age(s)>17&&rnd(s)<.16))return false;const weight=([id,e])=>(e.poids||1)*([1,.1,.3,.6][s.deja?.[id]||0]??1);
 let x=rnd(s)*pool.reduce((n,p)=>n+weight(p),0);const [id]=pool.find(p=>(x-=weight(p))<0)||pool[0];return open(s,id,c)}
export function open(s,id,c){const fois=s.fois?.[id]||0;s.vus[id]=s.an;s.fois={...s.fois,[id]:fois+1};s.dilemme={id,c:{...context(s),...c,fois},issue:null};s.step='dilemme';return true}
export const event=s=>EVENTS[s.dilemme.id];

// Un autre pays qui l'appellerait demain, quand le sien ne l'attend pas.
const otherNation=s=>{const list=Object.keys(W.nations).filter(k=>k!==s.nation&&W.nations[k].niveaux[s.pos][(SLOTS[s.pos]||1)+1]<=level(s)+2&&W.nations[k].niveaux[s.pos][(SLOTS[s.pos]||1)+1]>=level(s)-24);return list.length?pick(s,list):null};
export const helpers={nation,otherNation,gap:s=>level(s)-nationalBar(s),floor:s=>below(divOf(s,s.club).id)?2:0,rang:s=>divOf(s,s.club).rang,continent:s=>divOf(s,s.club).continent,home:s=>nation(s.nation).continent,modeste:s=>nation(s.nation).continent!=='EU'&&!['US','CA','JP','KR','AU','NZ','SA'].includes(s.nation),parti:s=>s.saisons.length?divs.get(s.saisons[0].div).rang:1,outgrown,level,age,share,club,strength,value,axis:(s,i)=>s.axes[i],country:s=>divOf(s,s.club).pays,start:s=>s.debut||nation(s.nation).debut,
 loan:s=>{const list=W.clubs.filter(c=>c.id!==s.club&&divOf(s,c.id).pays===divOf(s,s.club).pays&&share(s,c.id)>.5).sort((a,b)=>strength(s,b.id)-strength(s,a.id)).slice(0,4);return list.length?pick(s,list).id:null}};
export const chance=(s,choice)=>choice.p?clamp(choice.p(s,s.dilemme.c)-(event(s).finale?.09:0)+(donFx(s).reussite||0)+(has(s,'mental')?.05:0),.05,.95):1;
export const odds=p=>{let best=[1,2];for(const d of [2,3,4,5,10,20])for(const n of d<=5?Array.from({length:d-1},(_,i)=>i+1):[1,d-1])if(Math.abs(n/d-p)<Math.abs(best[0]/best[1]-p)-1e-6)best=[n,d];return `${best[0]} chance${best[0]>1?'s':''} sur ${best[1]}`};
export function answer(s,i){s.choix={...s.choix,[s.dilemme.id]:i};const choice=event(s).choix[i],good=rnd(s)<chance(s,choice),[text,fx={}]=good||!choice.ko?choice.ok:choice.ko;
 s.dilemme.issue={choix:choice.t,texte:typeof text==='function'?text(s,s.dilemme.c):text,effets:apply(s,fx),bien:good};
 if(event(s).finale&&!good){s.perdues=(s.perdues||0)+1;s.dilemme.issue.effets.unshift([-1,'Finale perdue'])}const next=event(s).apres;if(next)follow(s,next)}
const follow=(s,[id,years])=>{const {ami,jeune,double,amour}=s.dilemme?.c||{};s.suites.push({id,an:s.an+years,c:{ami,jeune,double,amour}})}
export function apply(s,fx){const seen=[],c=s.dilemme?.c||{};
 for(const k of RELATIONS)if(fx[k]){move(s,k,fx[k]);seen.push([fx[k]>0?1:-1,RELATION_NAMES[k]])}
 if(fx.fame){s.fame=clamp(s.fame+fx.fame,0,100);seen.push([fx.fame>0?1:-1,'Notoriété'])}
 if(fx.mois){const sum=twoDigits(Math.abs(fx.mois)*s.contrat.salaire)*Math.sign(fx.mois);s.gains=Math.max(0,s.gains+sum);seen.push([Math.sign(sum),`${sum>0?'+':'−'}${money(Math.abs(sum))}`])}
 if(fx.paie){s.contrat.salaire=twoDigits(s.contrat.salaire*fx.paie);seen.push([fx.paie>1?1:-1,`Salaire : ${money(s.contrat.salaire)}`])}
 if(fx.arret){s.saison.arret+=fx.arret*7;s.saison.blesse=(s.saison.blesse||0)+fx.arret;seen.push([-1,`${fx.arret} semaine${fx.arret>1?'s':''} d’arrêt`])}
 if(fx.frag){s.frag=clamp(s.frag+fx.frag,.03,.9);seen.push([fx.frag<0?1:-1,fx.frag<0?'Corps plus solide':'Corps plus fragile'])}
 if(fx.usure)s.usure=clamp(s.usure+fx.usure,-.4,.6);
 if(fx.axe)for(const [i,by] of Object.entries(fx.axe)){s.axes[i]=clamp(s.axes[i]+by,30,199);s.plafonds[i]=Math.max(s.plafonds[i],s.axes[i]);seen.push([by>0?1:-1,axesOf(s.pos)[i]])}
 if(fx.promesse){s.promesse=clamp(s.promesse+fx.promesse,-12,14);seen.push([fx.promesse>0?1:-1,'Temps de jeu'])}
 if(fx.poste){s.pos=c.poste;seen.push([1,POSITION_NAMES[c.poste]])}
 if(fx.but){s.saison.b+=fx.but;seen.push([1,'+1 but'])}
 if(fx.vitrine){s.vitrine=(s.vitrine||0)+fx.vitrine;seen.push([fx.vitrine>0?1:-1,'Recruteurs'])}
 if(fx.drapeau)s.drapeaux[fx.drapeau]=s.an;
 if(fx.selection)s.drapeaux.selection=fx.selection;
 if(fx.coachNeuf){s.rel.coach=mood(s,'coach');s.promesse=0;s.placard=null}
 if(fx.placard){s.placard={club:s.club,an:s.an};s.ecarte??=s.an;s.rel.coach=Math.min(s.rel.coach,24);seen.push([-1,'Écarté de l’équipe'])}
 if(fx.libre){s.contrat.fin=s.an+1;seen.push([-1,'Libre en juin'])}
 if(fx.suite)follow(s,fx.suite);
 if(fx.trophee){const f=c.finale;win(s,f.code,f.nom,f.an,f.pays);s.saison[f.slot][2]='Vainqueur';s.heros=(s.heros||0)+1;seen.unshift([1,f.nom])}
 if(fx.arret>=16&&donFx(s).phenix){s.axes=s.axes.map(x=>x+4);s.plafonds=s.plafonds.map((x,i)=>Math.max(x+5,s.axes[i]));seen.push([1,'Tu reviendras plus fort'])}
 if(fx.elan){s.saison.elan=(s.saison.elan||0)+fx.elan;seen.push([fx.elan>0?1:-1,'Équipe'])}
 if(fx.butsPlus){const n=2+Math.floor(rnd(s)*fx.butsPlus);s.saison.b+=n;seen.push([1,`+${n} buts`])}
 if(fx.nation){s.nation=c.pays;seen.push([1,nation(c.pays).nom])}
 if(fx.pret&&c.pretClub){lend(s,c.pretClub);seen.push([1,`Prêté à ${club(s.club).nom}`])}
 return seen}

// Un prêt : on garde son contrat, on change de maillot jusqu'en juin. En janvier, on le demande soi-même quand on est barré.
export function lend(s,id){s.pret={club:s.club,contrat:{...s.contrat}};s.club=id;s.prets=[];Object.assign(s.saison,{club:id,div:divOf(s,id).id,pret:true});welcome(s,60);s.promesse=0}
const borrowers=(s,from,least=.5)=>{const pays=divOf(s,from).pays;return W.clubs.filter(c=>c.id!==s.club&&c.id!==from&&divOf(s,c.id).pays===pays&&strength(s,c.id)<strength(s,from)-2).map(c=>({id:c.id,part:share(s,c.id),rep:strength(s,c.id)})).filter(o=>o.part>=least).sort((a,b)=>b.rep-a.rep)};
function winterLoans(s){if(s.pret||age(s)>30||share(s)>=.42||s.contrat.fin<=s.an+1||s.arret>8)return [];const list=borrowers(s,s.club).slice(0,9),out=[];while(list.length&&out.length<3)out.push(list.splice(Math.floor(rnd(s)*list.length),1)[0]);return out.sort((a,b)=>b.rep-a.rep).map(({id,part})=>({id,part}))}
export function play(s){playHalfOrDraw(s)}
function playHalfOrDraw(s){if(s.phase===0){s.saison.role=role(share(s));playHalf(s);if(!draw(s))second(s)}else if(!draw(s)){playHalf(s);endSeason(s)}}
// L'hiver n'arrête le jeu que s'il a du neuf : un rang qui a changé, une blessure, une porte de sortie, la première saison.
const second=s=>{const q=s.saison;s.phase=1;s.step='saison';s.prets=winterLoans(s);if(s.saisons.length&&!s.prets.length&&!(q.blesse>=6)&&role(share(s))===q.role)playHalfOrDraw(s)};
export function resume(s){const last=event(s);s.dilemme=null;if(last.finale)return finals(s);if(s.phase===0)second(s);else{playHalf(s);endSeason(s)}}

// L'été : les offres. Trois appétits, le plus grand club, le plus de jeu, le plus d'argent, tirés de clubs que son niveau intéresse.
export function toSummer(s){s.an++;s.phase=0;s.promesse*=.4;s.prets=[];s.arret=Math.max(0,(s.arret||0)-8);if(s.placard&&s.an-s.placard.an>=2)s.placard=null;const lent=s.pret&&s.saisons.at(-1);if(s.drapeaux.selection)s.drapeaux.selection--;
 if(s.pret){s.club=s.pret.club;s.contrat=s.pret.contrat;s.pret=null;s.rel.coach=54;
  // Un prêt réussi se voit : le club nous attend, et celui qui nous a fait jouer voudrait nous garder.
  if(lent.m>=18&&lent.note>=6.7){s.rel.coach=66;s.promesse=5}}
 s.offres=offers(s,lent&&lent.m>=18&&rnd(s)<.6?lent.club:null);s.vitrine=0;s.reste=stay(s);if(!s.offres.length&&!s.reste){if(age(s)>=32)return retire(s);s.offres=[fallback(s)]}s.step='mercato'}
// Jusqu'où l'on nous voit : un club ne recrute pas quatre étages plus bas. Le regard porte plus loin avec les belles saisons,
// les soirs de coupe, la sélection, le nom qu'on s'est fait. Depuis un grand championnat, tout le monde regarde.
export const sight=s=>{const d=divOf(s,s.club),q=s.saisons.at(-1);return Math.max(strength(s,s.club),median(s,d.id)+8)+[12,9,7,3][d.rang-1]+s.fame*.2+(q?.m>=12?clamp((q.note-6.8)*14,-6,10):-4)+(q?.europe?5:0)+(q?.sel?5:0)+(d.rang===1?9:0)+(s.vitrine||0)};
// À quel point un club d'un autre pays songe à nous : le pays où l'on joue, le sien, les filières, puis la renommée.
const EURO=x=>divs.get(`${x}1`)?.continent==='EU';
export function tie(s,id){const to=divOf(s,id),here=divOf(s,s.club),a=age(s),route=W.pays[here.pays].filieres.indexOf(to.pays),known=clamp(.06+s.fame/130,.06,.6);
 if(to.pays===here.pays)return .55;if(a<18&&!(EURO(to.pays)&&EURO(here.pays)&&nation(s.nation).continent==='EU'))return 0; // un mineur ne quitte pas son continent
 if(to.pays===s.nation||to.pays===(s.debut||nation(s.nation).debut))return .55;
 const leap=here.rang>2&&to.rang===1?.35:1;if(route>=0)return Math.max(known,route<3?.42:.28)*leap;
 return known*leap*(here.rang>2?.5:1)*(to.pays==='SA'||to.continent===here.continent&&to.rang<=2?1:a>=31&&to.rang===2?.6:to.continent==='EU'&&to.rang<=2?.8:.15)}
// Le gamin que l'Europe vient chercher chez lui : rare, et seulement si le talent est immense.
const spotted=s=>age(s)<=20&&divOf(s,s.club).rang>1&&s.saisons.at(-1).m>=4&&rnd(s)<clamp((potential(s)-147)/65,0,.4)*(['BR','AR'].includes(divOf(s,s.club).pays)?1.8:[1,1,.7,.2][divOf(s,s.club).rang-1]);
// Le coup de foudre : un géant qui vient chercher un inconnu dans un petit championnat, à l'âge où plus personne n'y croit.
// Il faut une grande saison et beaucoup de chance ; l'entraîneur, lui, a promis de le faire jouer.
const struck=s=>{const q=s.saisons.at(-1);return age(s)>=21&&age(s)<=29&&divOf(s,s.club).rang>=3&&q.m>=20&&q.note>=6.9&&rnd(s)<.05+clamp((q.note-6.9)*.12,0,.05)};
const FAITH=15; // il s'efface dès l'été suivant : une saison pour saisir sa chance
function offers(s,keeper){const l=level(s),a=age(s),last=s.saisons.at(-1),shown=a<=22?Math.min(potential(s),l+30):l,gem=spotted(s),far=sight(s)+gauss(s)*5+(gem?8:0);
 const pool=W.clubs.filter(c=>{if(c.id===s.club)return false;const f=strength(s,c.id),d=divOf(s,c.id);if(f<l-26||(d.pays==='SA'&&(a<27||l<122)))return false;
   if(f>shown+16||(d.pays===divOf(s,s.club).pays?f-6:(f+median(s,d.id))/2)>far)return false;return rnd(s)<tie(s,c.id)}).map(c=>{const part=share(s,c.id);return {id:c.id,part,rep:strength(s,c.id),salaire:wage(s,c.id,part)}}).filter(o=>o.part>=(a<=20?.07:.16));
 const demand=clamp((last.note-6.3)*1.1+(last.m/30)*.5+(s.contrat.fin<=s.an?.8:0)+(s.rel.agent-50)/150+(a<=20?.4:0),.25,2.2),out=[];
 const take=(list,by,kind)=>{const best=list.filter(o=>!out.some(x=>x.id===o.id)).sort((x,y)=>by(y)-by(x)).slice(0,3);if(best.length)out.push({...pick(s,best),type:kind})};
 const wanted=Math.min(3,Math.floor(demand+rnd(s)));
 if(wanted>0)take(pool.filter(o=>o.part>=.16&&o.rep>=strength(s,s.club)-4),o=>o.rep,'ambition');
 if(struck(s))take(W.clubs.filter(c=>divOf(s,c.id).rang<=2&&strength(s,c.id)>=146&&strength(s,c.id)<l+34).map(c=>({id:c.id,part:share(s,c.id,{promise:FAITH}),rep:strength(s,c.id),salaire:wage(s,c.id)})),o=>o.part*70+rnd(s)*45,'foudre');
 if(gem&&a>=18)take(W.clubs.filter(c=>divOf(s,c.id).rang===1&&strength(s,c.id)>134&&strength(s,c.id)<potential(s)+10&&rnd(s)<.35).map(c=>({id:c.id,part:share(s,c.id),rep:strength(s,c.id),salaire:wage(s,c.id)})),o=>o.rep+rnd(s)*12,'pepite');
 if(a<=29&&share(s)<.42&&s.contrat.fin>s.an&&(a<=23||rnd(s)<.7))take(borrowers(s,s.club).map(o=>({...o,salaire:s.contrat.salaire})),o=>o.rep+rnd(s)*14,'pret');
 if(keeper&&!out.some(o=>o.id===keeper)){const part=share(s,keeper);out.push({id:keeper,part,salaire:wage(s,keeper,part),type:'jeu'})}
 if(wanted>1)take(pool.filter(o=>o.part>=.66),o=>o.rep,'jeu');
 if(wanted>2||(a>=30&&wanted>1))take(pool,o=>o.salaire,'argent');
 return out.slice(0,3).map(o=>({id:o.id,preteur:a<=24&&!['pret','foudre'].includes(o.type)&&o.part<.42?borrowers(s,o.id,.55)[Math.floor(rnd(s)*5)]?.id??null:null,type:o.type,part:o.part,salaire:o.salaire,fin:o.type==='pret'?s.an+1:s.an+(a>=33?1:a>=30?2:o.type==='jeu'?3:a>=27?3:4),nego:null}))}
function fallback(s){const l=level(s),list=W.clubs.filter(c=>c.id!==s.club).map(c=>({id:c.id,part:share(s,c.id),gap:Math.abs(strength(s,c.id)-l+4)-(divOf(s,c.id).pays===s.nation?14:0)-tie(s,c.id)*16})).sort((a,b)=>a.gap-b.gap),o=list[Math.floor(rnd(s)*4)];return {id:o.id,type:'jeu',part:o.part,salaire:wage(s,o.id,o.part),fin:s.an+1,nego:null}}
function stay(s){const part=share(s),left=s.contrat.fin-s.an,market=wage(s,s.club,part);
 if(left<=0&&(part<.17||(age(s)>=34&&part<.42)))return null;
 const renew=left<=1||(market>s.contrat.salaire*1.45&&part>.42);
 return {id:s.club,part,salaire:renew?Math.max(market,left>0?s.contrat.salaire:0):s.contrat.salaire,fin:renew?s.an+(age(s)>=33?1:age(s)>=30?2:3):s.contrat.fin,prolonge:renew,nego:null}}
export const NEGOTIATION=[['salaire','Un meilleur salaire','+20 %'],['jeu','Du temps de jeu garanti','L’entraîneur s’engage'],['prime','Une prime à la signature','6 mois de salaire'],['pret','Être prêté pour commencer','']];
export const negotiationOdds=(s,o,kind)=>clamp(.42+(s.rel.agent-50)/140+s.fame/320+(has(s,'avocat')?.15:0)+(kind==='jeu'?(o.part-.5)*.3:kind==='pret'?.33:0)-(o.type==='pret'?.1:0),.1,.85);
export function negotiate(s,o,kind){const ok=rnd(s)<negotiationOdds(s,o,kind);o.nego={kind,ok};if(ok){if(kind==='salaire')o.salaire=twoDigits(o.salaire*1.2);if(kind==='pret'){o.pretA=o.preteur;o.part=share(s,o.pretA)}}else o.froid=true;return ok}
export function sign(s,o){const moved=o.id!==s.club;
 if(o.type==='pret'){s.pret={club:s.club,contrat:{...s.contrat}};s.club=o.id}
 else{s.club=o.id;s.contrat={salaire:o.salaire,fin:o.fin};if(o.pretA){s.pret={club:o.id,contrat:{...s.contrat}};s.club=o.pretA}}
 if(moved){welcome(s,55);s.promesse=0;s.drapeaux.capitaine=0;if(!s.pret)s.placard=null}
 if(o.type==='foudre')s.promesse=FAITH;
 if(o.froid)move(s,'coach',-9);if(o.nego?.ok&&o.nego.kind==='jeu')s.promesse+=7;if(o.nego?.ok&&o.nego.kind==='prime')s.gains+=o.salaire*6;
 openSeason(s)}
export const canRetire=s=>age(s)>=32;
// L'entourage, et ce que cette vie laisse.
export const staff=s=>Object.entries(STAFF).map(([id,x])=>({id,...x,pris:has(s,id),libre:!has(s,id)&&purse(s)>=x.prix}));
export function hire(s,id){const x=STAFF[id];if(has(s,id)||purse(s)<x.prix)return false;s.equipe=[...(s.equipe||[]),id];s.depense=(s.depense||0)+x.prix;return true}
export const defis=s=>reached(s,divInfo);
export const proches=(s,done)=>near(s,divInfo,done);
export const destin=(s,seen={})=>destiny(s,divInfo,seen,{club:id=>club(id)?.nom||'',nation:nation(s.nation).nom,home:f=>{const n={};for(const q of f.all)n[q.club]=(n[q.club]||0)+q.m;return +Object.entries(n).sort((a,b)=>b[1]-a[1])[0][0]}});
// Trois dons au hasard parmi ceux que les défis ont ouverts, dont un neuf si possible.
export function gifts(pos,count,rand=Math.random){const open=Object.keys(DONS).filter(k=>(DONS[k].seuil||0)<=count&&(!DONS[k].pour||DONS[k].pour({pos}))),out=[];while(out.length<3)out.push(open.splice(Math.floor(rand()*open.length),1)[0]);return out}
export function retire(s){s.step='fin';s.offres=[];s.score=score(s);s.finie=true}

// Le bilan d'une vie.
export function spells(s){const out=[];for(const q of s.saisons){const last=out.at(-1);if(last&&last.club===q.club&&!last.pret===!q.pret){last.fin=q.an+1;last.m+=q.m;last.b+=q.b;last.p+=q.p;last.cs+=q.cs}else out.push({club:q.club,debut:q.an,fin:q.an+1,m:q.m,b:q.b,p:q.p,cs:q.cs,pret:q.pret})}return out}
const TROPHY={CM:160,BO:150,C1:130,EU:120,AM:110,AF:80,AS:80,LI:80,GO:60,C3:60,LN:45,LA:45,C4:40,SU:40,LF:35,'★':35,OC:20};
export function score(s){const seasons=s.saisons.reduce((n,q)=>{const d=divs.get(q.div),w=clamp((median({...s,an:q.an},q.div)-80)/50,.3,1.35);return n+(q.m*.7+q.b*(s.pos==='BU'?1.2:2)+q.p*1.2+q.cs*1.6)*w*(d.etage===1?1:.75)},0);
 const cups=s.trophees.reduce((n,t)=>n+(TROPHY[t.code]||(/^[LD]1$/.test(t.code)?70:/^[LD]\d$/.test(t.code)?20:30))*(t.poids||1),0);
 return Math.round(seasons+cups+s.sel.m*2.5+s.sel.b*3+Math.max(0,s.pic-100)*3+Math.sqrt(s.gains/1e6)*6)}
export function money(x){if(x<1000)return `${Math.round(x)} €`;const [n,u]=x<999500?[x/1000,'k€']:[x/1e6,'M€'];return `${n<10?+n.toFixed(1):Math.round(n)} ${u}`}
export const seasonName=an=>`${an}-${String((an+1)%100).padStart(2,'0')}`;
