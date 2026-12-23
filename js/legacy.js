// Ce qui rend chaque vie différente, et ce qui en reste : les dons du départ, l'entourage, les défis, les destins.

// Un don vient avec son défaut. `seuil` : le nombre de défis réussis, toutes vies confondues, qui le débloque.
// fx : now, pot (niveau et plafond de départ) ; jeune, mur (progrès avant et après 22 ans) ; travail, usure, frag, buts, salaire, gloire, reussite ; rel (humeur de fond).
export const DONS={
 precoce:{nom:'Précoce',plus:'Prêt avant les autres',moins:'Progresse peu après 22 ans',fx:{now:10,jeune:1.15,mur:.55}},
 tardif:{nom:'Fleur tardive',plus:'Progresse jusqu’à 30 ans',moins:'Des débuts très lents',fx:{now:-3,pot:9,jeune:.6,mur:1.75}},
 verre:{nom:'Pieds d’or',plus:'Un potentiel immense',moins:'Un corps de verre',fx:{pot:10,frag:.42}},
 roc:{nom:'Increvable',plus:'Rarement blessé, vieillit lentement',moins:'Un plafond un peu plus bas',fx:{pot:-2,frag:-.25,usure:-.45}},
 tete:{nom:'Tête brûlée',plus:'Adoré des supporters',moins:'Se fâche avec ses entraîneurs',fx:{gloire:1.35,rel:{fans:16,coach:-9}}},
 glace:{nom:'Sang-froid',plus:'Réussit ses coups dans les grands moments',moins:'Peu connu, peu réclamé',fx:{reussite:.12,gloire:.65,rel:{agent:-10}}},
 bosseur:{nom:'Bosseur',plus:'L’entraînement lui profite davantage',moins:'Part de plus loin',fx:{now:-5,travail:1.45}},
 frere:{nom:'Grand frère',plus:'Le vestiaire est avec lui',moins:'Négocie mal son salaire',fx:{rel:{vest:20},salaire:.75,elan:1.5}},
 renard:{nom:'Renard des surfaces',plus:'Marque plus que les autres',moins:'Le vestiaire le trouve égoïste',fx:{buts:1.3,rel:{vest:-14}},pour:s=>!['GB','DC'].includes(s.pos)},
 affaires:{nom:'Homme d’affaires',plus:'De bien meilleurs salaires',moins:'Les supporters s’en méfient',fx:{salaire:1.5,rel:{agent:16,fans:-12}}},
 filsde:{nom:'Fils de champion',plus:'Un nom qui ouvre les portes',moins:'On n’attend de lui que l’exploit',seuil:8,fx:{now:4,gloire:1.5,fame:22,rel:{agent:12,fans:-10}}},
 phenix:{nom:'Phénix',plus:'Revient plus fort de chaque longue blessure',moins:'Se blesse souvent',seuil:18,fx:{frag:.2,phenix:1}},
 prodige:{nom:'Prodige',plus:'Un talent comme on en voit un par siècle',moins:'Tout le monde l’attend au tournant',seuil:28,fx:{now:6,pot:17,rel:{fans:-16,coach:-6,vest:-8}}},
 immortel:{nom:'Sans âge',plus:'Le temps ne passe pas sur lui',moins:'Il lui faut longtemps pour éclore',seuil:36,fx:{pot:6,jeune:.75,mur:1.2,usure:-.9,frag:-.1}},
};
export const donFx=s=>DONS[s.don]?.fx||{};

// Les points de départ : le même talent, mais pas les mêmes yeux dessus.
export const DEPARTS={
 centre:{nom:'Un grand centre de formation',plus:'Les meilleurs éducateurs',moins:'Des années à attendre ton tour'},
 pays:{nom:'Un club de chez toi',plus:'Une place à prendre plus vite',moins:'À toi de te faire voir'},
 bas:{nom:'Tout en bas',plus:'Tu joues tout de suite, mental d’acier',moins:'Personne ne regarde'},
 exil:{nom:'Enfant de l’exil',plus:'Un championnat plus suivi',moins:'Loin du pays de tes parents'}};

// L'entourage : payé une fois, avec l'argent gagné, il sert jusqu'à la fin.
export const STAFF={
 technique:{nom:'Entraîneur personnel',effet:'Progrès plus rapides',prix:400e3},
 physio:{nom:'Préparateur physique',effet:'Moins de blessures',prix:800e3},
 mental:{nom:'Préparateur mental',effet:'Plus de réussite dans tes choix',prix:2e6},
 image:{nom:'Conseiller en image',effet:'Supporters et notoriété',prix:4e6},
 avocat:{nom:'Avocat',effet:'Négociations plus faciles',prix:7e6},
 kine:{nom:'Kiné à domicile',effet:'Tu vieillis moins vite',prix:12e6}};
export const has=(s,who)=>!!s.equipe?.includes(who);
export const purse=s=>Math.max(0,s.gains-(s.depense||0));

// Les faits d'une vie, où puisent défis et destins.
export function facts(s,divs){const all=s.saisons,sum=k=>all.reduce((n,q)=>n+(q[k]||0),0),of=(...codes)=>s.trophees.filter(t=>codes.includes(t.code)),league=s.trophees.filter(t=>/^[LD]1$/.test(t.code)),lower=s.trophees.filter(t=>/^[LD][23]$/.test(t.code)),cups=s.trophees.filter(t=>/^C[A-Z]$/.test(t.code)&&t.code!=='CM'),own=all.filter(q=>!q.pret),clubs=[...new Set(own.map(q=>q.club))];
 let run=0,best=0,prev=null;for(const q of own){run=q.club===prev?run+1:1;prev=q.club;best=Math.max(best,run)}
 const late=(an,list=s.trophees.filter(t=>t.code!=='★'))=>an!==undefined&&an!==null&&list.some(t=>t.an>an+1),hurt=all.find(q=>q.blesse>=24);
 return {all,m:sum('m'),b:sum('b'),cs:sum('cs'),blesse:sum('blesse'),of,league,lower,cups,clubs,run:best,pays:new Set(all.filter(q=>q.m>=5).map(q=>divs(q.div).pays)),conts:new Set(all.filter(q=>q.m>=5).map(q=>divs(q.div).continent)),rangs:new Set(all.filter(q=>q.m>=10).map(q=>divs(q.div).rang)),humble:all[0]&&!['FR','EN','ES','IT','DE'].includes(divs(all[0].div).pays)&&divs(all[0].div).rang>=3,titresOu:new Set(all.filter(q=>q.gagnes.some(t=>/^([LD]1|C[134]|L[INAF]|SU)$/.test(t.code))).map(q=>divs(q.div).continent)),grand:all.find(q=>q.m>=10&&divs(q.div).rang===1),venu:all[0]&&divs(all[0].div).continent!=='EU',prets:all.filter(q=>q.pret).length,titres:s.trophees.filter(t=>t.code!=='★'),
  same:(...tests)=>all.some(q=>tests.every(t=>q.gagnes.some(t))),first:all[0]?.club,last:all.at(-1)?.club,phenix:hurt&&late(hurt.an),ecarte:late(s.ecarte),montees:all.filter(q=>q.monte).length,basse:all.filter(q=>divs(q.div).etage>1).length}}
const isLeague=t=>/^[LD]1$/.test(t.code),isCup=t=>/^C[A-Z]$/.test(t.code)&&t.code!=='CM';
const DEF=['DC','DD','DG'];
// Un défi : son nom, où l'on en est (f : les faits, s : la vie), le but à atteindre. `fin` : ne se juge qu'à la retraite.
export const DEFIS={
 m300:['Trois cents matches',f=>f.m,300],m600:['Six cents matches',f=>f.m,600],m800:['Huit cents matches',f=>f.m,800],
 jeune:['Vingt titularisations à 17 ans',f=>Math.max(0,...f.all.filter(q=>q.age<=17).map(q=>q.t)),20],
 b100:['Cent buts',f=>f.b,100],b200:['Deux cents buts',f=>f.b,200],b400:['Quatre cents buts',f=>f.b,400],b40:['Quarante buts en une saison',f=>Math.max(0,...f.all.map(q=>q.b)),40],
 cage:['Gardien : cent matches sans encaisser',(f,s)=>s.pos==='GB'?f.cs:0,100],rempart:['Défenseur : trente buts',(f,s)=>DEF.includes(s.pos)?f.b:0,30],
 dixans:['Dix ans dans le même club',f=>f.run,10],unique:['Un seul club, toute la vie',f=>f.clubs.length===1&&f.all.length>=14,1,'fin'],retour:['Finir là où tout a commencé',f=>f.clubs.length>=3&&f.last===f.first,1,'fin'],
 pays4:['Jouer dans quatre pays',f=>f.pays.size,4],pays6:['Jouer dans six pays',f=>f.pays.size,6],clubs12:['Douze clubs',f=>f.clubs.length,12],prets4:['Quatre prêts',f=>f.prets,4],
 petit:['Champion d’une division inférieure',f=>f.lower.length,1],monte:['Trois montées',f=>f.montees,3],
 champion:['Champion national',f=>f.league.length,1],titres5:['Cinq titres de champion',f=>f.league.length,5],titrePays:['Champion dans trois pays',f=>new Set(f.league.map(t=>t.pays)).size,3],
 coupe:['Une coupe nationale',f=>f.cups.length,1],double:['Championnat et coupe la même année',f=>f.same(isLeague,isCup),1],triple:['Le triplé',f=>f.same(isLeague,isCup,t=>t.code==='C1'),1],
 europe:['Une coupe d’Europe',f=>f.of('C1','C3','C4').length,1],c1:['La Ligue des champions',f=>f.of('C1').length,1],c13:['Trois Ligues des champions',f=>f.of('C1').length,3],c1form:['La Ligue des champions avec ton premier club',f=>f.of('C1').some(t=>t.club===f.first),1],
 libertadores:['La Copa Libertadores',f=>f.of('LI').length,1],continents2:['Un titre sur deux continents',f=>f.titresOu.size,2],conts3:['Jouer sur trois continents',f=>f.conts.size,3],
 echelle:['Gravir les quatre étages du monde',f=>f.rangs.size,4],rien:['D’un petit championnat lointain à un grand d’Europe',f=>f.venu&&f.humble&&!!f.grand,1],rienC1:['La Ligue des champions, parti d’un petit championnat',f=>f.humble&&f.of('C1').length,1],gamin:['Dans un grand championnat avant 19 ans, venu d’un autre continent',f=>f.venu&&f.grand?.age<=18,1],
 sel50:['Cinquante sélections',(f,s)=>s.sel.m,50],sel150:['Cent cinquante sélections',(f,s)=>s.sel.m,150],continent:['Champion de ton continent',f=>f.of('EU','AM','AF','AS','GO','OC').length,1],cm:['La Coupe du monde',f=>f.of('CM').length,1],
 soulier:['Meilleur buteur d’un championnat',f=>f.of('★').filter(t=>t.nom.startsWith('Meilleur')).length,1],bo:['Le Ballon d’or',f=>f.of('BO').length,1],bo3:['Trois Ballons d’or',f=>f.of('BO').length,3],
 heros:['Décider deux finales',(f,s)=>s.heros||0,2],heros5:['Décider cinq finales',(f,s)=>s.heros||0,5],maudit:['Perdre quatre finales',(f,s)=>s.perdues||0,4],
 brassard:['Porter le brassard',(f,s)=>s.choix?.brassard===0||!!s.drapeaux.capitaine,1],vieux:['Jouer à 38 ans',f=>f.all.some(q=>q.age>=38&&q.m>=5),1],
 phenix:['Un trophée après six mois de blessure',f=>!!f.phenix,1],ecarte:['Un trophée après avoir été écarté',f=>!!f.ecarte,1],
 famille:['Fonder une famille',(f,s)=>s.vus.enfant!==undefined,1],rival:['Au bout de la rivalité',(f,s)=>s.vus.double4!==undefined,1],equipe:['Un entourage complet',(f,s)=>s.equipe?.length||0,6],
 riche:['Cent millions gagnés',(f,s)=>s.gains/1e6,100],tresriche:['Deux cents millions gagnés',(f,s)=>s.gains/1e6,200],
 p1500:['Mille cinq cents points',(f,s)=>s.score,1500,'fin'],p3000:['Trois mille points',(f,s)=>s.score,3000,'fin'],p5000:['Cinq mille points',(f,s)=>s.score,5000,'fin']};
export function reached(s,divs){const f=facts(s,divs);return Object.entries(DEFIS).filter(([,[,n,goal,end]])=>(!end||s.step==='fin')&&Number(n(f,s))>=goal).map(([id])=>id)}
// Les défis à portée de cette vie, le plus avancé d'abord.
export function near(s,divs,done){const f=facts(s,divs);return Object.entries(DEFIS).filter(([id,d])=>!done[id]&&!d[3]&&d[2]>1).map(([id,[nom,n,but]])=>({id,nom,n:Math.floor(Number(n(f,s))),but})).filter(d=>d.n>0&&d.n<d.but).sort((a,b)=>b.n/b.but-a.n/a.but).slice(0,3)}

// Les destins : ce qu'on dira de cette vie. Le jeu choisit parmi ceux qu'elle mérite, de préférence un jamais vu.
export const DESTINS={
 monde:['Champion du monde',f=>f.of('CM').length,(s,h)=>`On te demandera toute ta vie de raconter ${h.nation} championne du monde.`],
 roi:['Le roi',f=>f.of('BO').length>=2,()=>'Il y a eu un avant et un après toi.'],
 or:['L’enfant en or',f=>f.of('BO').length===1,()=>'Un soir, le monde entier a prononcé ton nom.'],
 europe:['Le seigneur d’Europe',f=>f.of('C1').length>=2,()=>'La chanson de la Ligue des champions, tu la connais par cœur.'],
 unClub:['L’homme d’un seul club',f=>f.clubs.length===1&&f.all.length>=12,(s,h)=>`Une rue de ${h.club} portera ton nom.`],
 idole:['L’idole',(f,s)=>f.run>=8&&s.rel.fans>=55,(s,h)=>`À ${h.club}, des enfants portent encore ton maillot.`],
 rien:['Parti de rien',f=>f.humble&&f.venu&&!!f.grand,(s,h)=>`Personne ne regardait. À ${h.debut}, ils jurent tous qu’ils le savaient.`],
 gamin:['L’enfant de l’autre bout du monde',f=>f.venu&&f.grand?.age<=19,()=>'Tu es parti avec une valise et un dictionnaire. Tu avais encore ton appareil dentaire.'],
 echelle:['L’escalier',f=>f.humble&&f.pays.size>=3&&!!f.grand,()=>'Un petit club, un moins petit, puis un grand. Tu n’as sauté aucune marche.'],
 prophete:['Prophète en son pays',f=>f.humble&&f.pays.size===1&&f.titres.length>=3,()=>'On t’a proposé la mer, la neige et l’argent. Tu es resté.'],
 trotteur:['Le globe-trotter',f=>f.pays.size>=6,()=>'Six pays, six langues, et toujours la même valise.'],
 mercenaire:['Le mercenaire',f=>f.clubs.length>=11,()=>'Tu as embrassé tellement d’écussons que plus personne ne compte.'],
 buteur:['La machine à buts',f=>f.b>=300,s=>'Les gardiens de ta génération dorment mieux depuis ce soir.'],
 mur:['Le mur',(f,s)=>s.pos==='GB'&&f.cs>=100,()=>'Ils ont tout essayé. Tu étais là.'],
 capitaine:['Le capitaine',(f,s)=>s.choix?.brassard===0&&f.m>=250,()=>'Quand tu parlais, le vestiaire se taisait.'],
 phenix:['Le miraculé',f=>!!f.phenix,()=>'Les médecins montrent encore tes radios à leurs élèves.'],
 verre:['Le corps de verre',f=>f.blesse>=75,()=>'On ne saura jamais jusqu’où tu serais allé sur deux bonnes jambes.'],
 maudit:['Le maudit',(f,s)=>(s.perdues||0)>=3&&(s.heros||0)<2,()=>'Tant de finales, et tant de larmes sur la même photo.'],
 heros:['L’homme des finales',(f,s)=>(s.heros||0)>=3,()=>'Quand tout se jouait sur un geste, c’était le tien.'],
 revanche:['La revanche',f=>!!f.ecarte,()=>'On t’avait mis de côté. Tu as soulevé la coupe.'],
 batisseur:['Le bâtisseur',f=>f.montees>=2,(s,h)=>'Partout où tu es passé, le club a fini un étage plus haut.'],
 bas:['Le roi des petits stades',f=>f.basse>=10,()=>'Pas de caméras, mais des dimanches que personne n’oublie.'],
 riche:['L’homme le mieux payé',(f,s)=>s.gains>=80e6&&f.titres.length<=2,()=>'Une vitrine presque vide, dans une très grande maison.'],
 pret:['L’éternel prêté',f=>f.prets>=5,()=>'Tu n’as jamais vraiment défait tes cartons.'],
 retour:['Le retour au pays',f=>f.clubs.length>=3&&f.last===f.first,(s,h)=>`Tu as fini à ${h.club}, là où tout avait commencé.`],
 vieux:['L’éternel',f=>f.all.some(q=>q.age>=38),()=>'Tes derniers adversaires avaient ton poster dans leur chambre.'],
 promesse:['La promesse',f=>f.m<200,()=>'On disait de toi : « celui-là, il ira loin. » Tu es allé où tu as pu.'],
 couronne:['Le collectionneur',f=>f.titres.length>=12,()=>'Il a fallu une deuxième vitrine. Puis une troisième.'],
 selection:['Le drapeau',(f,s)=>s.sel.m>=100,(s,h)=>`Cent fois l’hymne, la main sur le cœur. ${h.nation} te doit beaucoup.`],
 artisan:['L’artisan',()=>true,()=>'Jamais en une, toujours sur la feuille de match. Ceux qui savent, savent.']};
export function destiny(s,divs,seen,names){const f=facts(s,divs),fit=Object.entries(DESTINS).filter(([id,d])=>id!=='artisan'&&d[1](f,s)).map(([id])=>id).sort((a,b)=>(seen[a]||0)-(seen[b]||0));
 const id=fit[0]||'artisan',main=[...f.all].sort((a,b)=>b.m-a.m)[0],where=id==='retour'?f.last:id==='idole'||id==='unClub'?names.home(f):main?.club;
 return {id,nom:DESTINS[id][0],texte:DESTINS[id][2](s,{club:names.club(where),debut:names.club(f.first),nation:names.nation}),apres:after(s,names.club(f.last))}}
// Et après le terrain : selon ce qu'on a semé.
function after(s,club){const c=s.choix||{},r=s.rel;
 if(c.adieu===0)return `Tu entraînes les jeunes de ${club}.`;
 if(c.quartier!==undefined&&s.vus.pepite!==undefined)return 'Tu t’occupes du terrain de ton quartier, tous les mercredis.';
 if(c.livre===0)return 'Ton deuxième livre sort à l’automne.';
 if(c.exJoueur===0)return 'Tu passes ton diplôme d’entraîneur, au premier rang.';
 if(s.fame>=65)return 'Tu commentes les matches à la télévision, sans cravate.';
 if(r.agent>=70)return 'Tu deviens agent. Ton premier client a quinze ans.';
 if(c.restaurant===0&&c.addition!==undefined)return 'Tu tiens un restaurant, avec un seul maillot au mur.';
 if(s.vus.enfant!==undefined)return 'Tu emmènes ton enfant à l’entraînement. Tu restes derrière la barrière.';
 if(s.gains>30e6)return 'Tu achètes une maison face à la mer. Tu t’y ennuies au bout d’un mois.';
 return 'Tu joues le dimanche, avec des copains, au bout du village.'}
