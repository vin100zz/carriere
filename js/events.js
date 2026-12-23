// Les dilemmes. Chacun : qui parle, quand il se présente (`si`), son texte, ses choix.
// Un choix : `p` la chance qu'il tourne bien (sûr sans elle), `ok` et `ko` ce qui s'ensuit : [texte, effets], `risque` le nom de l'échec.
// L'écran tire ses indices des effets de `ok` : ils disent donc toujours vrai. Un effet `suite` revient des saisons plus tard ; `apres` aussi, quel que soit le choix.
// Un dilemme ne se présente qu'une fois dans une vie, sauf `delai` : le nombre d'années avant qu'il revienne, avec un autre texte (`c.fois`).
import {helpers as h} from './engine.js';
const nom=id=>h.club(id).nom;
const NEAR={DD:'AILD',DG:'AILG',DC:'MDC',MDC:'DC',MC:'MDC',MOC:'MC',AILD:'BU',AILG:'MOC',BU:'AILD'};
const field=s=>s.pos!=='GB';

export const EVENTS={
 mollet:{qui:'Entraîneur',titre:'Mollet douloureux',match:c=>c.adversaire,delai:7,poids:1.4,si:(s,c)=>c.part>.25,
  texte:c=>[`Ton mollet tire encore, je sais. Mais c’est ${nom(c.adversaire)}, et j’ai besoin de toi. Tu joues ?`,`Le mollet, encore. Tu connais la musique mieux que moi. ${nom(c.adversaire)} arrive samedi. Alors ?`,`À ton âge, un mollet, ça se respecte. Mais sans toi contre ${nom(c.adversaire)}, je suis mal.`][Math.min(c.fois,2)],choix:[
  {t:'Jouer le match',p:s=>.72-s.frag*.5,risque:'Rechute',ok:['Tu tiens quatre-vingt-dix minutes, et tu es décisif. On ne l’oubliera pas.',{coach:10,fans:8}],ko:['Tu joues bien une heure. Puis le mollet lâche.',{coach:5,arret:7,frag:.05}]},
  {t:'Entrer en fin de match',p:()=>.9,risque:'Rechute',ok:['Vingt minutes propres. Le mollet a tenu.',{coach:4}],ko:['Un sprint de trop, à la 85e.',{arret:4}]},
  {t:'Me soigner d’abord',ok:[(s,c)=>`${c.rival===s.nom?c.second:c.rival} prend ta place et la garde quelques semaines. Ton mollet, lui, est guéri.`,{coach:-7,frag:-.04}]}]},
 penalty:{qui:'Coéquipier',titre:'Penalty à la 90e',match:c=>c.adversaire,si:(s,c)=>field(s)&&c.part>.4,
  texte:c=>`Un partout, dernière minute. ${c.ami} devrait le tirer, mais il te tend le ballon.`,choix:[
  {t:'Le tirer',p:s=>.45+(h.axis(s,0)+h.axis(s,5)-160)/300,risque:'Manqué',ok:['À ras du poteau. Le stade chante ton nom.',{fans:12,coach:4,but:1}],ko:['Le gardien part du bon côté. Silence.',{fans:-12,axe:{5:1.5}}]},
  {t:'Le lui laisser',ok:[(s,c)=>`${c.ami} marque et vient te serrer dans ses bras.`,{vest:8}]}]},
 sortie:{qui:'Coéquipier',titre:'Une nuit dehors',si:s=>h.age(s)>=18&&h.age(s)<=29,
  texte:c=>`On sort tous ce soir, c’est l’anniversaire de ${c.ami}. Match dans deux jours. Tu viens ?`,choix:[
  {t:'Y aller',p:()=>.6,risque:'Photos dans la presse',ok:['Belle soirée. Le groupe t’a adopté.',{vest:12}],ko:['Une photo à 4 h du matin fait le tour des réseaux.',{vest:7,coach:-12,fans:-8}]},
  {t:'Passer une heure',ok:['Tu rentres à 23 h. Personne ne t’en veut.',{vest:4}]},
  {t:'Rester chez moi',ok:['Tu dors bien. On te trouve un peu distant.',{vest:-7,coach:4}]}]},
 poste:{qui:'Entraîneur',titre:'Changer de poste',phase:0,poids:1.3,si:(s,c)=>field(s)&&h.age(s)>=18&&h.age(s)<=27&&c.part<.75&&(c.poste=NEAR[s.pos]),
  texte:c=>`Je te vois ${({AILD:'ailier droit',AILG:'ailier gauche',MDC:'milieu défensif',DC:'défenseur central',MC:'milieu central',MOC:'meneur de jeu',BU:'buteur'})[c.poste]}. Tu as le profil, et la place est à prendre. Qu’en dis-tu ?`,choix:[
  {t:'Accepter le poste',ok:['Tout est à réapprendre, mais il croit en toi.',{coach:14,poste:1,promesse:4}]},
  {t:'Refuser',ok:['Il hausse les épaules. À toi de prouver que tu as raison.',{coach:-9,axe:{5:2}}]}]},
 bac:{qui:'Famille',titre:'Le lycée ou le terrain',poids:4,si:s=>h.age(s)<=17,
  texte:()=>'Le club propose de te retirer du lycée pour t’entraîner deux fois par jour. Ta mère voudrait que tu ailles au bout.',choix:[
  {t:'Finir le lycée',ok:['Des journées longues, mais la tête bien faite.',{axe:{5:7},coach:-3}]},
  {t:'Tout miser sur le foot',ok:['Tu progresses à vue d’œil. Ta mère se tait.',{axe:{0:2.5,2:2.5,3:2.5},suite:['regret',5]}]}]},
 regret:{suite:true,qui:'Famille',titre:'Et après ?',
  texte:()=>'Ton frère monte une société et te demande de l’aider à lire les contrats. Tu n’y comprends rien.',choix:[
  {t:'Reprendre des cours du soir',ok:['Tu rames, puis tu y prends goût.',{axe:{5:6},mois:-1}]},
  {t:'Laisser mon agent gérer',ok:['Il s’en charge. Et se sert au passage.',{agent:8,mois:-4}]}]},
 agent:{qui:'Agent',titre:'Un agent plus puissant',poids:1.2,si:s=>s.fame>14&&h.age(s)>=19,
  texte:()=>'Le plus gros cabinet d’Europe veut te représenter. Ton agent actuel te suit depuis tes 14 ans.',choix:[
  {t:'Signer avec le cabinet',ok:['Les téléphones sonnent déjà.',{agent:22,fame:6,suite:['commission',3]}]},
  {t:'Rester fidèle',ok:['Il en a les larmes aux yeux.',{agent:10,vest:5,suite:['fidele',4]}]}]},
 commission:{suite:true,qui:'Agent',titre:'Une commission cachée',
  texte:()=>'Un journaliste a trouvé une commission occulte sur ton dernier contrat. Ton cabinet te conseille de nier.',choix:[
  {t:'Tout révéler',ok:['Tu perds ton agent et de l’argent, pas ton nom.',{agent:-30,mois:-5,fans:12}]},
  {t:'Nier en bloc',p:()=>.5,risque:'Scandale',ok:['L’affaire retombe.',{agent:5}],ko:['Les preuves sortent. Amende et une du journal.',{mois:-12,fans:-18,fame:-6}]}]},
 fidele:{suite:true,qui:'Agent',titre:'Un retour d’ascenseur',
  texte:()=>'Tu n’es pas parti quand tu pouvais. J’ai renoncé à ma part sur ton contrat, et un sponsor local te veut.',choix:[
  {t:'Accepter le sponsor',ok:['Une belle somme, et ton visage sur les bus.',{mois:6,agent:8}]},
  {t:'Reverser à mon premier club',ok:['Le club rénove son terrain. Ton nom est sur la tribune.',{fans:14,fame:4}]}]},
 pret:{qui:'Directeur sportif',titre:'Un prêt en janvier',phase:0,poids:2,si:(s,c)=>{if(s.pret||h.age(s)>21||h.age(s)<17||c.part>.33||s.contrat.fin<=s.an+1)return false;return c.pretClub=loanClub(s)},
  texte:c=>`Tu ne joues pas assez. ${nom(c.pretClub)} te prend jusqu’en juin et t’y promet du temps de jeu.`,choix:[
  {t:'Partir en prêt',ok:[(s,c)=>`Valise faite. ${nom(c.pretClub)} t’attend dimanche.`,{pret:1}]},
  {t:'Rester me battre',ok:['L’entraîneur apprécie le caractère. La place reste à gagner.',{coach:9,axe:{5:2}}]}]},
 banc:{qui:'Journaliste',titre:'Encore remplaçant',delai:6,si:(s,c)=>c.part<.45&&h.age(s)>=18,
  texte:c=>c.fois?`Vous avez déjà connu ça. Cette fois, c’est ${c.rival} devant vous. Vous vous voyez encore ici l’an prochain ?`:`Trois matches sans entrer. ${c.rival} joue tout. Vous comprenez les choix de votre entraîneur ?`,choix:[
  {t:'« Je mérite de jouer »',p:s=>.35+s.rel.fans/250,risque:'Mis à l’écart',ok:['Les supporters scandent ton nom. Il te relance.',{fans:10,promesse:4}],ko:['Il n’a pas aimé. Du tout.',{coach:-16,fans:5}]},
  {t:'« Je travaille »',ok:['Une réponse sage. L’entraîneur l’a lue.',{coach:8}]},
  {t:'Aller lui parler en privé',p:s=>.4+h.axis(s,5)/400,risque:'Il se braque',ok:['Il t’explique ce qui manque, et te donne ta chance.',{coach:7,promesse:3}],ko:['« Quand tu seras prêt. » Fin de la discussion.',{coach:-6}]}]},
 rumeur:{qui:'Journaliste',titre:'Un grand club te suit',delai:7,si:(s,c)=>c.gros&&s.fame>10&&!s.pret,
  texte:c=>c.fois?`Un recruteur de ${nom(c.gros)} était à votre hôtel hier soir. On a la photo. Un mot ?`:`On vous annonce à ${nom(c.gros)}. Vous confirmez ?`,choix:[
  {t:'Laisser planer le doute',ok:['Ton agent se frotte les mains. Les tribunes, moins.',{agent:10,fame:4,fans:-10}]},
  {t:'Jurer fidélité',ok:['On te chante. On s’en souviendra si tu pars.',{fans:14,agent:-6}]},
  {t:'Ne rien dire',ok:['La rumeur s’éteint.',{coach:4}]}]},
 brassard:{qui:'Entraîneur',titre:'Le brassard',poids:2,si:(s,c)=>c.part>.7&&h.age(s)>=22&&s.rel.vest>=48,
  texte:()=>'Le capitaine s’en va. Le groupe t’écoute. Je te donne le brassard ?',choix:[
  {t:'Le porter',ok:['Premier discours, voix qui tremble. Puis on gagne.',{vest:10,coach:8,axe:{5:4},drapeau:'capitaine'}]},
  {t:'Proposer un ancien',ok:[(s,c)=>`${c.ami} le prend, touché. Toi, tu joues libéré.`,{vest:7,axe:{0:2}}]}]},
 genou:{qui:'Médecin',titre:'Le genou',poids:1.6,si:(s,c)=>h.age(s)>=20&&h.age(s)<=31,
  texte:()=>'Le ménisque est touché. Opérer, c’est trois mois. On peut aussi infiltrer et finir la saison.',choix:[
  {t:'Me faire opérer',ok:['Trois mois à regarder les autres. Le genou est neuf.',{arret:12,frag:-.12}]},
  {t:'Infiltrer et jouer',ok:['Tu serres les dents jusqu’en juin.',{coach:12,fans:6,frag:.1,suite:['cartilage',5]}]}]},
 cartilage:{suite:true,qui:'Médecin',titre:'Le prix du genou',
  texte:()=>'Tu te souviens des infiltrations ? Le cartilage est usé. Il va falloir choisir.',choix:[
  {t:'Jouer moins, durer plus',ok:['Moins de matches, mais encore des années devant toi.',{promesse:-4,usure:-.1,frag:-.08}]},
  {t:'Continuer à fond',ok:['Tu sais ce que ça coûtera.',{coach:6,usure:.3,frag:.12}]}]},
 selection:{qui:'Sélectionneur',titre:'Appel du pays',si:s=>s.sel.m>0&&s.sel.m<60,
  texte:c=>`Je te veux pour les deux matches. Ton club dit que tu es fatigué, et ${nom(c.adversaire)} arrive juste après.`,choix:[
  {t:'Rejoindre la sélection',p:()=>.75,risque:'Blessure',ok:['Deux matches pleins sous le maillot du pays.',{fame:5,coach:-6,selection:2}],ko:['Tu reviens avec la cuisse bandée.',{coach:-12,arret:5}]},
  {t:'Me reposer',ok:['Ton club te remercie. Le sélectionneur note.',{coach:10,fame:-3}]}]},
 conseil:{qui:'Coéquipier',titre:'Un gamin te regarde',poids:1.3,si:s=>h.age(s)>=22&&h.age(s)<=30,
  texte:c=>`${c.jeune}, 17 ans, joue à ton poste. Il te demande de rester après l’entraînement pour lui apprendre.`,choix:[
  {t:'Lui apprendre le métier',ok:['Il apprend vite. Très vite.',{vest:10,axe:{5:2},suite:['eleve',4]}]},
  {t:'Garder mes secrets',ok:['Il apprendra seul. Toi, tu restes devant.',{vest:-6,promesse:2,suite:['rancune',4]}]}]},
 eleve:{suite:true,qui:'Coéquipier',titre:'L’élève a grandi',
  texte:c=>`${c.jeune} est devenu une star. À la télé, il raconte que tout vient de toi, et glisse ton nom à son président.`,choix:[
  {t:'Le remercier en privé',ok:['Une amitié pour la vie.',{vest:8,fame:8,agent:6}]},
  {t:'En parler à mon agent',ok:['Il en fait une histoire qui se vend bien.',{agent:14,mois:4}]}]},
 rancune:{suite:true,qui:'Journaliste',titre:'Il n’a pas oublié',
  texte:c=>`${c.jeune}, qui a percé, raconte qu’un cadre a refusé de l’aider à 17 ans. Tout le monde a compris.`,choix:[
  {t:'M’excuser publiquement',ok:['Ça ne coûte rien, et ça compte.',{fans:5,axe:{5:3}}]},
  {t:'Ne pas répondre',ok:['Le silence passe pour un aveu.',{fans:-8,fame:-3}]}]},
 marque:{qui:'Agent',titre:'Les crampons',si:s=>s.fame>12&&h.age(s)<=26,
  texte:()=>'Une marque t’offre un gros chèque pour dix ans. Une autre, presque rien, mais une prime si tu exploses.',choix:[
  {t:'Prendre le chèque',ok:['L’argent tombe tout de suite.',{mois:14}]},
  {t:'Parier sur moi',ok:['Tu signes pour une promesse.',{suite:['pari',5]}]}]},
 pari:{suite:true,qui:'Agent',titre:'Le pari des crampons',
  texte:()=>'Cinq ans déjà. La marque refait les comptes de ta prime.',choix:[
  {t:'Ouvrir l’enveloppe',p:s=>(h.level(s)-105)/45,risque:'Presque rien',ok:['Le gros lot. Ton propre modèle, à ton nom.',{mois:26,fame:8}],ko:['Une paire gratuite et une poignée de main.',{mois:1}]}]},
 crise:{qui:'Président',titre:'Les caisses sont vides',poids:.8,si:s=>h.strength(s,s.club)<130&&!s.pret&&h.age(s)>=20,
  texte:c=>`${c.club} risque la relégation administrative. Je demande aux cadres de baisser leur salaire de 30 %.`,choix:[
  {t:'Accepter la baisse',ok:['Le club est sauvé. La ville sait à qui elle le doit.',{paie:.7,fans:20,vest:8}]},
  {t:'Refuser',ok:['C’est ton droit. On te le fait sentir.',{fans:-14,vest:-6}]}]},
 kine:{qui:'Coéquipier',titre:'Investir dans son corps',poids:1.5,si:s=>h.age(s)>=24&&h.age(s)<=31,
  texte:c=>`${c.ami}, 36 ans, joue encore. Son secret : un kiné et un cuisinier à plein temps, hors de prix.`,choix:[
  {t:'Payer le même suivi',ok:['Réveil à 6 h, légumes vapeur. Ton corps dira merci.',{mois:-8,frag:-.1,usure:-.28}]},
  {t:'Garder mon argent',ok:['Tu te sens très bien comme ça. Pour l’instant.',{vest:2,usure:.08}]}]},
 ancien:{qui:'Coéquipier',titre:'But contre ton ancien club',match:c=>c.ancien,poids:6,si:(s,c)=>field(s)&&c.ancien&&c.part>.35,
  texte:c=>`Tu marques à ${nom(c.ancien)}, chez toi, là où tu as grandi. Tout le stade te fixe.`,choix:[
  {t:'Célébrer',ok:['Glissade au poteau de corner. Tes supporters sont fous.',{fans:12,fame:3,but:1,vest:3}]},
  {t:'Lever les mains',ok:['Les deux tribunes applaudissent.',{fame:5,fans:-3,but:1}]}]},
 nouveau:{qui:'Président',titre:'Un nouvel entraîneur',delai:7,phase:0,poids:1.2,si:s=>h.age(s)>=18,
  texte:c=>['L’entraîneur est limogé ce matin. Le nouveau veut un pressing très haut. Il te demande ce que tu en penses.','Encore un nouveau. Celui-ci veut dix joueurs derrière et des contres. Il te convoque le premier.','Le nouvel entraîneur a trois ans de plus que toi. Il ne sait pas s’il doit te vouvoyer.'][Math.min(c.fois,2)],choix:[
  {t:'Me fondre dans son projet',ok:['Tu cours plus que jamais. Tout repart de zéro.',{coachNeuf:1,coach:10,axe:{3:2.5}}]},
  {t:'Dire ce que je pense',p:s=>.35+h.axis(s,5)/350,risque:'Mauvais départ',ok:['Il aime les joueurs francs. Il change même un détail.',{coachNeuf:1,coach:17,vest:5}],ko:['« Merci pour ton avis. » Tu commences sur le banc.',{coachNeuf:1,coach:-13}]}]},
 fronde:{qui:'Vestiaire',titre:'La fronde',si:(s,c)=>c.part>.45&&h.age(s)>=21,
  texte:c=>`${c.ami} et les cadres veulent la tête de l’entraîneur. Il leur faut ta voix.`,choix:[
  {t:'Les suivre',p:()=>.55,risque:'Il reste',ok:['Il fait ses cartons lundi. Un autre arrive.',{vest:14,coachNeuf:1}],ko:['Le président le garde. Il a la liste des noms.',{vest:10,coach:-22}]},
  {t:'Défendre l’entraîneur',ok:['Il le saura. Le vestiaire aussi.',{coach:16,vest:-14}]},
  {t:'Rester en dehors',ok:['Personne n’est content, personne ne t’en veut.',{vest:-3,coach:-2}]}]},
 restaurant:{qui:'Coéquipier',titre:'Une affaire en or',si:s=>h.age(s)>=23&&s.contrat.salaire>8000,
  texte:c=>`${c.ami} ouvre un restaurant et cherche un associé. Il jure que tu doubles ta mise en trois ans.`,choix:[
  {t:'Investir gros',ok:['Tu signes sur un coin de table.',{mois:-10,vest:6,suite:['addition',3]}]},
  {t:'Décliner gentiment',ok:['Il comprend. Il te gardera une table.',{}]}]},
 addition:{suite:true,qui:'Coéquipier',titre:'L’addition',
  texte:c=>`${c.ami} t’appelle à propos du restaurant.`,choix:[
  {t:'L’écouter',p:()=>.45,risque:'Faillite',ok:['Complet tous les soirs. Il te rachète ta part au triple.',{mois:28}],ko:['Il a tout perdu. Il s’excuse longtemps.',{vest:-4}]}]},
 loin:{qui:'Famille',titre:'Loin de la maison',poids:3,si:s=>h.country(s)!==h.start(s)&&s.saisons.at(-1)?.club!==s.club,
  texte:()=>'Nouveau pays, appartement vide. Au vestiaire, tu ne comprends pas les blagues.',choix:[
  {t:'Apprendre la langue',ok:['Trois soirs par semaine. En mars, tu fais la première blague.',{vest:12,axe:{5:3},mois:-1}]},
  {t:'Faire venir mes amis',ok:['La maison est pleine. Le vestiaire, lui, reste loin.',{vest:-8,axe:{0:2}}]}]},
 main:{qui:'Arbitre',titre:'« Il t’a touché ? »',match:c=>c.adversaire,si:(s,c)=>field(s)&&c.part>.35,
  texte:()=>'Tu es tombé dans la surface. L’arbitre hésite et te pose la question, les yeux dans les yeux.',choix:[
  {t:'« Non, je suis tombé seul »',ok:['Pas de penalty, match nul. L’image fait le tour du monde.',{fame:9,fans:-4,coach:-6}]},
  {t:'« Oui, il y a faute »',p:()=>.6,risque:'La vidéo te trahit',ok:['Penalty, victoire. Personne n’en reparle.',{coach:6,fans:6}],ko:['Le ralenti est cruel. Deux matches de suspension.',{fame:-6,fans:-6,arret:2}]}]},
 cadre:{qui:'Entraîneur',titre:'Moins de matches',poids:3,si:(s,c)=>h.age(s)>=32&&c.part>.4,
  texte:()=>'Tu as encore les jambes, mais pas tous les trois jours. Je te propose un match sur deux.',choix:[
  {t:'Accepter de souffler',ok:['Tu choisis tes combats. Le corps suit.',{promesse:-4,usure:-.12,frag:-.06,coach:7}]},
  {t:'Vouloir tout jouer',p:s=>.75-s.frag*.5,risque:'Claquage',ok:['À ton âge, chaque match est une victoire.',{fans:9,coach:-3,usure:.08}],ko:['La cuisse, à la 20e minute.',{arret:8,usure:.1}]}]},
 adieu:{qui:'Président',titre:'Et après le terrain ?',poids:4,si:s=>h.age(s)>=33&&s.rel.fans>=45,
  texte:c=>`Le jour où tu raccroches, je te veux dans la maison. Commence à passer tes diplômes avec les jeunes de ${c.club}.`,choix:[
  {t:'Passer mes diplômes',ok:['Le mercredi, vingt gamins t’appellent « coach ».',{axe:{5:6},fans:8,fame:4}]},
  {t:'Rester joueur jusqu’au bout',ok:['On verra plus tard. Dimanche, il y a match.',{coach:5,axe:{3:2}}]}]},

 // Les moments de la saison : ils naissent du classement, du contrat, des chiffres du joueur.
 titre:{qui:'Entraîneur',titre:'La course au titre',match:c=>c.sommet,delai:7,phase:1,poids:9,si:(s,c)=>c.rang<=2&&c.part>.4,
  texte:c=>`${c.rang===1?'On est devant':'On est deuxièmes'}, et ${nom(c.sommet)} ne lâche rien. Il reste huit matches. Comment tu veux les jouer ?`,choix:[
  {t:'Porter l’équipe',p:s=>.35+h.axis(s,5)/320,risque:'La pression t’écrase',ok:['Tu réclames chaque ballon. Les autres te suivent.',{elan:5,fans:8,vest:4}],ko:['Tu veux trop en faire. L’équipe se crispe.',{elan:-3,fans:-6,axe:{5:2}}]},
  {t:'Jouer simple',ok:['Une passe, puis une autre. Le groupe reste calme.',{elan:2,coach:4}]}]},
 maintien:{qui:'Président',titre:'Sauver le club',delai:6,phase:1,poids:9,si:(s,c)=>c.rang>c.nb-4&&c.part>.35&&h.floor(s)>1&&!s.pret,
  texte:c=>`${c.rang}e. Si on descend, des gens d’ici perdent leur travail. J’ai besoin que tu parles au groupe.`,choix:[
  {t:'Réunir les joueurs, sans staff',p:s=>.3+s.rel.vest/160,risque:'Ça tourne au règlement de comptes',ok:['Deux heures, porte fermée. On en ressort ensemble.',{elan:6,vest:10}],ko:['Les reproches volent. Deux clans se forment.',{elan:-3,vest:-12}]},
  {t:'Donner l’exemple au travail',ok:['Premier arrivé, dernier parti. Certains t’imitent.',{elan:2,coach:8}]},
  {t:'Penser à la suite de ma carrière',ok:['Ton agent passe des appels. Ça finit par se savoir.',{agent:12,fans:-14}]}]},
 disette:{qui:'Supporters',titre:'Plus un but',delai:6,poids:7,si:(s,c)=>['BU','AILG','AILD'].includes(s.pos)&&s.saison.m>=11&&s.saison.b<=1,
  texte:()=>'Une banderole au premier rang : « Le but est derrière toi. » On ne t’a pas vu marquer depuis des semaines.',choix:[
  {t:'Rester tirer après chaque séance',ok:['Deux cents frappes par jour. Le pied revient.',{axe:{0:4},coach:5}]},
  {t:'Couper trois jours, loin du foot',p:()=>.65,risque:'On te croit parti',ok:['Tu reviens léger, et tu marques d’entrée.',{but:1,axe:{5:3}}],ko:['Une photo de plage, le jour d’une défaite.',{fans:-10,coach:-6}]},
  {t:'Leur répondre sur le terrain',p:s=>.4+(h.axis(s,5)-100)/200,risque:'Sifflets',ok:['Un but, un doigt sur la bouche. Puis un sourire.',{but:1,fans:7}],ko:['Tu frappes de partout. Rien ne rentre.',{fans:-10}]}]},
 soulier:{qui:'Coéquipier',titre:'La course aux buts',phase:1,poids:8,si:(s,c)=>field(s)&&s.saison.b>=10,
  texte:(c,s)=>`${s.saison.b} buts, et on n’est qu’en mars ! ${c.ami} propose que tout le monde joue pour toi jusqu’en juin.`,choix:[
  {t:'Accepter : tous les ballons pour moi',ok:['Les buts tombent. Le jeu devient un peu prévisible.',{butsPlus:4,elan:-2,fame:6}]},
  {t:'L’équipe d’abord',ok:['Tu donnes autant que tu marques. On t’aime pour ça.',{elan:3,vest:10}]}]},
 nuit:{qui:'Entraîneur',titre:'Nuit d’Europe',match:c=>c.europeen,delai:6,phase:0,poids:6,si:(s,c)=>c.europeen&&c.part>.3&&/^C/.test(s.europe[s.club]),
  texte:c=>`${nom(c.europeen)}, ce soir, sous les projecteurs. Ils ne te connaissent pas. Tu veux quel rôle ?`,choix:[
  {t:'Libre, comme je le sens',p:s=>.4+(h.level(s)-115)/130,risque:'Tu passes à côté',ok:['Une soirée dont on parlera longtemps.',{fame:9,fans:9}],ko:['Le niveau au-dessus. Tu n’as pas vu le jour.',{coach:-7,axe:{5:3}}]},
  {t:'Discipliné, pour le résultat',ok:['On prend un point là-bas. L’entraîneur te cite en exemple.',{coach:9,elan:1}]}]},
 finContrat:{qui:'Directeur sportif',titre:'Dernière année',delai:8,poids:7,si:(s,c)=>s.contrat.fin===s.an+1&&!s.pret&&h.age(s)>=20&&c.part>.35,
  texte:()=>'Ton contrat finit en juin. Je veux une réponse avant Noël, sinon je cherche quelqu’un d’autre.',choix:[
  {t:'Donner ma parole au club',ok:['Une poignée de main. Le stade l’apprend le soir même.',{fans:12,coach:6,agent:-8}]},
  {t:'Faire monter les enchères',p:s=>.35+s.rel.agent/220,risque:'Le club se vexe',ok:['Trois clubs appellent. Ton prix grimpe.',{agent:14,fame:4}],ko:['« Alors, bon vent. » Tu t’assieds plus souvent.',{coach:-12,promesse:-3}]},
  {t:'Attendre juin',ok:['Personne ne sait, toi non plus.',{fans:-6,agent:4}]}]},
 tribune:{qui:'Entraîneur',titre:'Un homme en tribune',poids:7,si:(s,c)=>s.sel.m===0&&h.age(s)>=18&&c.part>.4&&h.gap(s)<0&&h.gap(s)>-14,
  texte:()=>'Le sélectionneur est là ce soir, rang 4. Il est venu pour toi. Fais ton match, rien de plus.',choix:[
  {t:'Tout tenter pour lui',p:s=>.35+(h.axis(s,5)-90)/160,risque:'Match raté',ok:['Il a pris des notes toute la soirée. Il t’appellera.',{selection:2,fame:6}],ko:['Il part à l’heure de jeu.',{axe:{5:3},coach:-5}]},
  {t:'Jouer mon match habituel',ok:['Propre. Il dit que tu es « à suivre ».',{coach:8,fame:2}]}]},
 ete:{qui:'Sélectionneur',titre:'L’été qui arrive',delai:4,phase:1,poids:6,si:s=>s.sel.m>3&&(s.an+1)%2===0&&h.age(s)>=20,
  texte:()=>'La liste sort en mai. Je veux des jambes fraîches. À toi de voir comment tu finis la saison.',choix:[
  {t:'Me réserver pour le tournoi',ok:['Tu lèves le pied. Ton club grince des dents.',{selection:2,frag:-.06,coach:-10,promesse:-3}]},
  {t:'Tout donner au club',ok:['Tu arriveras fatigué, mais personne ici ne l’oubliera.',{coach:9,fans:8,frag:.04}]}]},
 deuxPays:{qui:'Sélectionneur',titre:'Un autre maillot',poids:9,si:(s,c)=>s.sel.m===0&&h.age(s)>=19&&h.age(s)<=27&&h.gap(s)<-8&&(c.pays=h.otherNation(s)),
  texte:c=>`Ta grand-mère est née chez nous. ${h.nation(c.pays).nom} te veut, dès le mois prochain. C’est un choix pour la vie.`,choix:[
  {t:'Dire oui',ok:[(s,c)=>`Ta grand-mère pleure au téléphone. ${h.nation(c.pays).nom}, donc.`,{nation:1,selection:3,fame:5}]},
  {t:'Attendre mon pays',ok:['Peut-être qu’il n’appellera jamais. Tu y crois.',{axe:{5:5}}]}]},
 observe:{qui:'Directeur sportif',titre:'Ton club te regarde',delai:3,poids:8,si:(s,c)=>s.pret,
  texte:(c,s)=>`Ici ${nom(s.pret.club)}. On suit tes matches. On voudrait que tu travailles ce qui te manque, même si ça te coûte des ballons.`,choix:[
  {t:'Suivre leur programme',ok:['Séances vidéo à distance, deux fois par semaine.',{axe:{1:3,4:3,5:2}}]},
  {t:'Penser d’abord à mon club du moment',ok:['Ici, tu es un joueur comme les autres. Tu aimes ça.',{coach:10,vest:8,elan:1}]}]},
 retour:{qui:'Supporters',titre:'Le retour',phase:0,poids:12,si:s=>!s.pret&&s.saisons.length>1&&s.saisons.at(-1).club!==s.club&&!s.saisons.at(-1).pret&&s.saisons.some(q=>q.club===s.club),
  texte:c=>`« Bienvenue à la maison. » ${c.club} t’a gardé une chanson. Certains, eux, n’ont pas digéré ton départ.`,choix:[
  {t:'Aller saluer tout le monde',p:()=>.75,risque:'On te siffle',ok:['Tu fais le tour du stade, à pied, lentement.',{fans:18}],ko:['Un virage te tourne le dos. Il faudra du temps.',{fans:-5,axe:{5:3}}]},
  {t:'Laisser parler le jeu',ok:['Pas de discours. Au travail.',{coach:8,fans:4}]}]},
 montee:{qui:'Président',titre:'Un étage plus haut',phase:0,poids:10,si:s=>s.saisons.at(-1)?.monte&&s.saisons.at(-1).club===s.club,
  texte:()=>'On est montés ! J’ai de quoi acheter trois joueurs, ou garder le groupe et vous augmenter tous. Ton avis ?',choix:[
  {t:'Garder le groupe',ok:['Les mêmes, un étage plus haut. Champagne tiède.',{vest:14,paie:1.15}]},
  {t:'Recruter',ok:['Trois inconnus arrivent. Ils sont bons.',{elan:4,vest:-8}]}]},
 descente:{qui:'Supporters',titre:'Après la chute',phase:0,poids:10,si:s=>s.saisons.at(-1)?.descend&&s.saisons.at(-1).club===s.club,
  texte:c=>`${c.club} est descendu, et tu es resté. Devant le vestiaire, un vieux monsieur te demande pourquoi.`,choix:[
  {t:'« Parce que je vous dois ça »',ok:['Il te serre la main sans rien dire. La phrase finit sur une écharpe.',{fans:20,fame:3}]},
  {t:'« Pour jouer »',ok:['Au moins, c’est honnête.',{coach:6,promesse:3}]}]},
 lendemain:{qui:'Entraîneur',titre:'Après la fête',delai:7,phase:0,poids:7,si:(s,c)=>s.saisons.at(-1)?.club===s.club&&s.saisons.at(-1).gagnes.some(t=>t.code!=='★')&&c.part>.35,
  texte:()=>'Le trophée est dans la vitrine et tout le monde a pris deux kilos. Je durcis tout. Tu es avec moi ?',choix:[
  {t:'Mener la charge',ok:['Footing à 7 h. Le groupe râle, puis suit.',{coach:12,vest:-6,axe:{3:3},elan:2}]},
  {t:'Demander un peu d’air',ok:['Une semaine de plus. Le vestiaire t’embrasse.',{vest:12,coach:-6}]}]},
 poucet:{qui:'Entraîneur',titre:'Le Petit Poucet',match:c=>c.geant,delai:6,phase:1,poids:6,si:(s,c)=>c.geant&&c.part>.35,
  texte:c=>`${nom(c.geant)}, chez nous, en Coupe. Dix mille places, quarante mille demandes. On fait quoi, on défend ?`,choix:[
  {t:'Attaquer dès le coup d’envoi',p:s=>.3+(h.level(s)-90)/160,risque:'La leçon',ok:['Deux à zéro au bout de vingt minutes. La ville ne dort pas.',{elan:4,fans:14,fame:9}],ko:['Cinq buts encaissés. On t’applaudit quand même.',{elan:-1,fans:3}]},
  {t:'Bétonner et espérer',ok:['Une heure de siège, tête haute.',{coach:7,axe:{4:2}}]}]},

 // Les débuts.
 bizutage:{qui:'Vestiaire',titre:'Debout sur la chaise',poids:4,si:s=>h.age(s)<=19,
  texte:()=>'Le nouveau monte sur la chaise et chante. Toute l’équipe tape déjà sur les tables.',choix:[
  {t:'Chanter à pleins poumons',ok:['Faux du début à la fin. Un triomphe.',{vest:13}]},
  {t:'Raconter une blague',p:()=>.5,risque:'Un bide',ok:['Le capitaine en pleure de rire.',{vest:16,coach:3}],ko:['Silence. Elle te suivra des mois.',{vest:-5,axe:{5:2}}]},
  {t:'Refuser',ok:['Tu te rassieds. L’ambiance aussi.',{vest:-12,coach:2}]}]},
 internat:{qui:'Famille',titre:'La chambre 12',poids:4,si:s=>h.age(s)<=18,
  texte:()=>'Au centre, ton voisin de chambre pleure la nuit. Il veut rentrer chez lui. Il te demande de ne rien dire.',choix:[
  {t:'En parler au club',ok:['On l’aide. Il t’en veut une semaine, puis te remercie.',{coach:8,axe:{5:3}}]},
  {t:'Garder le secret et l’écouter',ok:['Vous parlez jusqu’à 2 h. Il reste.',{vest:12,suite:['voisin',9]}]}]},
 voisin:{suite:true,qui:'Famille',titre:'Le voisin de chambre',
  texte:()=>'Celui de la chambre 12 est devenu kiné. Il a lu que tu avais mal au dos. Il propose de s’occuper de toi, comme avant.',choix:[
  {t:'Lui confier mon dos',ok:['Il connaît ton corps mieux que toi.',{frag:-.12,usure:-.1}]},
  {t:'L’inviter au stade, simplement',ok:['Il chante plus fort que tout le monde.',{fans:4,axe:{5:4}}]}]},
 paie:{qui:'Famille',titre:'La première paie',poids:4,si:s=>h.age(s)<=19,
  texte:()=>'Ton premier vrai virement vient de tomber. Ton oncle connaît quelqu’un qui vend une belle voiture.',choix:[
  {t:'Acheter la voiture',ok:['Tu te gares au milieu du parking. Le capitaine lève un sourcil.',{mois:-3,coach:-7,fame:3,vest:4}]},
  {t:'Emmener ma mère au restaurant',ok:['Elle garde l’addition en souvenir.',{mois:-.3,axe:{5:4}}]}]},
 idole:{qui:'Coéquipier',titre:'Ton idole, casier d’à côté',poids:3,si:s=>h.age(s)<=21,
  texte:c=>`${c.ami} était en poster dans ta chambre. Aujourd’hui, il te propose de t’entraîner avec lui, mais à sa façon.`,choix:[
  {t:'Copier son geste',ok:['Mille répétitions. Le geste devient le tien.',{axe:{0:4}}]},
  {t:'Copier son hygiène de vie',ok:['Moins drôle. Tu lui diras merci à 33 ans.',{axe:{3:3},frag:-.06,usure:-.1}]},
  {t:'Lui prendre le ballon',p:()=>.5,risque:'Il n’apprécie pas',ok:['Il éclate de rire. « Toi, tu iras loin. »',{vest:8,coach:8,axe:{5:2}}],ko:['Il te fait la leçon devant tout le monde.',{vest:-8}]}]},
 numero:{qui:'Intendant',titre:'Quel numéro ?',phase:0,poids:3,si:s=>h.age(s)>=18&&h.age(s)<=25,
  texte:c=>`Il me reste le 38, et le 10. Le 10, c’était la légende de ${c.club}. On ne l’a donné à personne depuis.`,choix:[
  {t:'Prendre le 10',p:s=>.3+h.axis(s,5)/330,risque:'Trop lourd à porter',ok:['Il te va bien. Même les anciens le disent.',{fans:13,fame:6}],ko:['À chaque ballon perdu, on te parle de lui.',{fans:-10,axe:{5:3}}]},
  {t:'Prendre le 38',ok:['Un numéro à toi. À toi d’en faire quelque chose.',{vest:6,coach:4}]}]},
 croissance:{qui:'Médecin',titre:'Sept centimètres',poids:4,si:s=>h.age(s)<=18,
  texte:()=>'Tu as pris sept centimètres en un an. Ton corps ne suit plus. Je te conseille de ralentir.',choix:[
  {t:'Ralentir quelques semaines',ok:['Tu réapprends à courir. Les genoux te remercient.',{arret:4,frag:-.12,axe:{3:3}}]},
  {t:'Ne rien changer',p:()=>.5,risque:'Le dos lâche',ok:['Tu serres les dents, et ça passe.',{axe:{3:5}}],ko:['Six semaines couché, à regarder le plafond.',{arret:6,frag:.05}]}]},
 reseaux:{qui:'Agent',titre:'Cent mille abonnés',poids:2.5,si:s=>h.age(s)>=17&&h.age(s)<=24,
  texte:()=>'Ta vidéo d’entraînement a explosé. On peut en faire une tous les jours, ou s’arrêter là.',choix:[
  {t:'Une vidéo par jour',ok:['Les chiffres montent. L’entraîneur, lui, soupire.',{fame:10,mois:2,coach:-7}]},
  {t:'Éteindre le téléphone',ok:['Tu dors mieux. Tu joues mieux.',{axe:{5:4},fame:-2}]}]},

 // Le double : un rival du même âge et du même poste, recroisé toute la vie.
 double:{qui:'Journaliste',titre:'L’autre gamin',poids:3,si:s=>h.age(s)<=18,apres:['double2',4],
  texte:c=>`${c.double} a ton âge, ton poste, et déjà deux pages dans le journal. On dit qu’il ira plus loin que toi.`,choix:[
  {t:'« On verra dans dix ans »',ok:['La phrase fait un titre. Lui aussi l’a lue.',{fame:5,axe:{5:3}}]},
  {t:'Lui écrire un message',ok:['Il répond dans la minute. Vous parlez jusqu’à tard.',{axe:{5:2,1:2},drapeau:'double'}]},
  {t:'Découper l’article',ok:['Au-dessus du lit. Tu le regardes chaque matin.',{axe:{0:2,3:2}}]}]},
 double2:{suite:true,apres:['double3',5],qui:'Journaliste',titre:'Face à lui',match:c=>c.adversaire,
  texte:c=>`${c.double} joue maintenant à ${nom(c.adversaire)}. Vous vous retrouvez dimanche. Tout le monde n’attend que ça.`,choix:[
  {t:'En faire une affaire personnelle',p:s=>.35+(h.level(s)-95)/110,risque:'Il te mange',ok:['Tu gagnes tous tes duels. On ne parle que de toi.',{fame:9,fans:9}],ko:['Il marque, et te relève en souriant.',{fans:-7,axe:{5:4}}]},
  {t:'Jouer pour l’équipe',ok:['Match nul. Vous échangez vos maillots.',{coach:8,vest:4}]}]},
 double3:{suite:true,apres:['double4',5],qui:'Agent',titre:'Son genou',
  texte:c=>`${c.double} s’est rompu le genou. Un an d’arrêt. Sa marque cherche un visage pour le remplacer, et pense au tien.`,choix:[
  {t:'Prendre sa place sur l’affiche',ok:['Belle somme. Il a vu la photo depuis son lit.',{mois:8,fame:5}]},
  {t:'Aller le voir à l’hôpital',ok:['Deux heures à parler de tout sauf de foot.',{axe:{5:5},drapeau:'double'}]}]},
 double4:{suite:true,qui:'Famille',titre:'Le même chemin',
  texte:c=>`${c.double} t’appelle. Vingt ans que l’on vous compare. ${c.lien?'« Avec toi, au moins, je n’étais pas seul. »':'« J’ai passé ma vie à te courir après. »'}`,choix:[
  {t:'Organiser un match entre nos amis',ok:['Un stade plein, pour la bonne cause.',{fans:10,fame:8}]},
  {t:'« Moi aussi »',ok:['Un long silence, puis vous riez.',{axe:{5:5},vest:4}]}]},

 // La vie autour.
 rencontre:{qui:'Famille',titre:'Quelqu’un',poids:3,si:s=>h.age(s)>=20&&h.age(s)<=28,
  texte:c=>`${c.amour} ne regarde jamais le foot et t’a demandé ton métier. Vous dînez samedi. Dimanche, tu joues.`,choix:[
  {t:'Y aller',ok:[(s,c)=>`Vous fermez le restaurant. Tu joues le lendemain sur un nuage.`,{axe:{5:4},suite:['enfant',4]}]},
  {t:'Remettre à plus tard',ok:['Il n’y aura pas de plus tard. L’entraîneur, lui, est content.',{coach:7,axe:{3:2}}]}]},
 enfant:{suite:true,qui:'Famille',titre:'Ce soir ou jamais',match:c=>c.adversaire,
  texte:c=>`${c.amour} est à la maternité. C’est pour cette nuit. Et ce soir, tu joues ${nom(c.adversaire)}.`,choix:[
  {t:'Filer à la maternité',ok:['3.4 kg. Le match ? Quel match ?',{axe:{5:7},coach:-5,suite:['valises',4]}]},
  {t:'Jouer, puis foncer',p:()=>.55,risque:'Arrivé trop tard',ok:['Coup de sifflet, voiture, ascenseur. Juste à temps.',{coach:9,fans:9,suite:['valises',4]}],ko:['Quand tu pousses la porte, on dort déjà.',{coach:6,axe:{5:-5},suite:['valises',4]}]}]},
 valises:{suite:true,qui:'Famille',titre:'Les valises',
  texte:c=>`${c.amour} en a assez des cartons. « Le prochain club, on le choisit à trois. »`,choix:[
  {t:'Promettre de rester ici',ok:['Une maison, un jardin, un chien.',{axe:{5:5},fans:8,agent:-10}]},
  {t:'Demander encore quelques années',ok:['Un soupir, puis un oui. Le dernier.',{agent:10,axe:{5:-2}}]}]},
 maison:{qui:'Famille',titre:'La maison des parents',poids:2,si:s=>h.age(s)>=20&&s.contrat.salaire>12000,
  texte:()=>'Tes parents vivent toujours au quatrième sans ascenseur. Ils ne demanderont rien.',choix:[
  {t:'Leur acheter une maison',ok:['Ton père plante des tomates dès le premier jour.',{mois:-9,axe:{5:5}}]},
  {t:'Les faire venir près de moi',ok:['Ta mère est au stade tous les samedis.',{mois:-3,fans:4,axe:{5:2}}]},
  {t:'Attendre un peu',ok:['Ils disent qu’ils sont très bien là.',{}]}]},
 cousin:{qui:'Famille',titre:'Le cousin',poids:2,si:s=>h.age(s)>=20&&s.contrat.salaire>9000,
  texte:()=>'Ton cousin a encore des dettes. C’est la troisième fois. Il jure que c’est la dernière.',choix:[
  {t:'Payer',ok:['Il t’embrasse. Tu n’y crois qu’à moitié.',{mois:-5,suite:['cousin2',4]}]},
  {t:'Lui trouver un travail au club',p:()=>.6,risque:'Il disparaît avec la caisse',ok:['Il range les ballons. Puis il gère le matériel.',{vest:6,fans:3}],ko:['Le club porte plainte. Tu rembourses.',{mois:-7,coach:-6}]},
  {t:'Dire non',ok:['Le repas de Noël sera long.',{axe:{5:-2}}]}]},
 cousin2:{suite:true,qui:'Famille',titre:'Une enveloppe',
  texte:()=>'Ton cousin est à la porte, une enveloppe à la main. Tout y est, avec les intérêts.',choix:[
  {t:'Prendre l’enveloppe',ok:['Il voulait que tu la prennes.',{mois:6,axe:{5:3}}]},
  {t:'« Garde-la pour ton garage »',ok:['Il l’ouvre en mai. Le garage porte ton prénom.',{axe:{5:5},fans:4}]}]},
 quartier:{qui:'Famille',titre:'Le terrain du quartier',poids:2.5,si:s=>h.age(s)>=22&&s.fame>15,
  texte:()=>'Le terrain où tu as appris à jouer va devenir un parking. La mairie attend une offre.',choix:[
  {t:'Racheter le terrain',ok:['Les buts sont repeints. Il y a la queue le mercredi.',{mois:-8,fame:6,fans:6,suite:['pepite',8]}]},
  {t:'Alerter la presse',p:s=>.3+s.fame/140,risque:'Personne n’écoute',ok:['Trois jours de bruit. La mairie recule.',{fame:8,suite:['pepite',8]}],ko:['Un entrefilet, page 14. Puis le bitume.',{axe:{5:-2}}]}]},
 pepite:{suite:true,qui:'Agent',titre:'Le gamin du quartier',
  texte:c=>`${c.jeune} a tout appris sur le terrain que tu as sauvé. Il a 16 ans, et trois clubs le veulent. Il veut ton avis.`,choix:[
  {t:'L’emmener dans mon club',ok:['Il a pris le casier à côté du tien.',{vest:8,fans:10}]},
  {t:'« Va où tu joueras »',ok:['Le meilleur conseil que tu aies jamais donné.',{axe:{5:4},fame:4}]}]},
 mental:{qui:'Médecin',titre:'Les nuits blanches',poids:2.5,si:s=>h.age(s)>=21&&h.age(s)<=32,
  texte:()=>'Tu dors trois heures avant chaque match. Ce n’est ni le cœur, ni les jambes. Je connais quelqu’un à qui parler.',choix:[
  {t:'Prendre rendez-vous',ok:['Au troisième, tu parles enfin. Tu dors.',{axe:{5:8},mois:-.5}]},
  {t:'Le garder pour moi',p:()=>.4,risque:'Le trou noir',ok:['Ça finit par passer. Cette fois.',{axe:{3:2}}],ko:['Un matin, tu n’arrives pas à lacer tes chaussures.',{arret:8,axe:{5:-4}}]},
  {t:'En parler publiquement',ok:['Des centaines de lettres. Tu n’étais pas le seul.',{fans:12,fame:7,coach:-4}]}]},

 // Le vestiaire et le club.
 clans:{qui:'Vestiaire',titre:'Deux tables',poids:2,si:s=>h.age(s)>=20,
  texte:()=>'À la cantine, il y a la table des anciens et celle des étrangers. Personne ne se parle. Toutes deux t’ont gardé une chaise.',choix:[
  {t:'Rapprocher les tables',p:s=>.3+s.rel.vest/130,risque:'Tu manges seul',ok:['Un raclement de chaises, puis des rires.',{vest:14,elan:3}],ko:['Personne ne bouge. Bon appétit.',{vest:-8}]},
  {t:'M’asseoir avec les anciens',ok:['Ils t’adoptent. Et ils décident de beaucoup.',{vest:5,coach:5}]}]},
 capitaine:{qui:'Vestiaire',titre:'La prime du groupe',poids:9,si:s=>s.drapeaux.capitaine>0,
  texte:c=>`Le président veut réduire la prime. C’est toi qui portes le brassard : les autres attendent que tu montes le voir.`,choix:[
  {t:'Négocier ferme',p:s=>.35+h.axis(s,5)/330,risque:'Il claque la porte',ok:['Une heure dans son bureau. Prime maintenue.',{vest:16,mois:1}],ko:['Prime supprimée, et il t’en veut.',{vest:4,coach:-10}]},
  {t:'Faire accepter l’effort',ok:['Le club respire. Le vestiaire boude.',{coach:12,vest:-10}]}]},
 coupFranc:{qui:'Coéquipier',titre:'Qui le tire ?',poids:2.2,si:(s,c)=>field(s)&&s.pos!=='DC'&&c.part>.4&&h.age(s)>=19,
  texte:c=>`Vingt mètres, plein axe. ${c.ami} tient le ballon. C’est lui, d’habitude. Tu t’approches.`,choix:[
  {t:'Le lui prendre des mains',p:s=>.25+(h.axis(s,1)+h.axis(s,0)-170)/260,risque:'Dans le mur',ok:['Lucarne. Désormais, c’est toi.',{but:1,fans:9,vest:-3}],ko:['Dans le mur. Il ne te parle plus.',{vest:-12}]},
  {t:'Lui proposer une combinaison',ok:['Il feinte, tu glisses. Poteau, mais quel geste.',{vest:7,axe:{1:3}}]}]},
 rouge:{qui:'Vestiaire',titre:'Il a insulté ta mère',match:c=>c.adversaire,poids:2.5,si:(s,c)=>c.part>.35&&h.age(s)>=18,
  texte:()=>'Il te cherche depuis une heure. Cette fois, il est allé trop loin. L’arbitre regarde ailleurs.',choix:[
  {t:'Lui répondre avec les mains',ok:['Rouge direct. Le virage scande ton nom, le coach non.',{fans:8,vest:6,arret:3,coach:-14}]},
  {t:'Lui répondre avec le ballon',p:s=>.35+(h.axis(s,5)-90)/170,risque:'Tu sors de ton match',ok:['Petit pont, sourire. Il a pris un jaune.',{fans:11,axe:{5:3}}],ko:['Tu ne vois plus que lui. Remplacé à l’heure de jeu.',{coach:-7}]}]},
 tacle:{qui:'Médecin',titre:'Le tacle',match:c=>c.adversaire,poids:2,si:(s,c)=>field(s)&&c.part>.35&&h.age(s)>=19&&h.age(s)<=29,
  texte:c=>`Tu arrives en retard. ${c.jeune}, 19 ans, reste au sol : fracture. Tu n’as pas fait exprès, mais c’est ton pied.`,choix:[
  {t:'Aller le voir à l’hôpital',ok:['Il ne dit rien. Sa mère te remercie d’être venu.',{axe:{5:4},suite:['pardon',5]}]},
  {t:'Envoyer un message',ok:['Lu. Pas de réponse.',{axe:{5:-2},suite:['pardon',5]}]}]},
 pardon:{suite:true,qui:'Coéquipier',titre:'La même jambe',
  texte:c=>`${c.jeune} a rejoué, et bien. Il vient de signer dans ton club. Il pose son sac face au tien.`,choix:[
  {t:'Lui tendre la main',ok:['Il la prend. « On a un match à gagner. »',{vest:12,elan:2}]},
  {t:'Lui laisser le premier pas',ok:['Il le fait, trois semaines plus tard.',{vest:3}]}]},
 cris:{qui:'Vestiaire',titre:'Les cris du virage',match:c=>c.adversaire,poids:2,si:(s,c)=>c.part>.3&&h.age(s)>=20,
  texte:c=>`Des cris racistes visent ${c.ami}. L’arbitre fait signe de jouer. ${c.ami} te regarde.`,choix:[
  {t:'Quitter le terrain ensemble',ok:['Tout le monde suit, l’adversaire aussi. Le match s’arrête là.',{vest:18,fame:8,coach:-3}]},
  {t:'Arrêter le jeu et exiger une annonce',ok:['Le stade se tait, puis siffle le virage.',{vest:10,fans:7}]}]},
 docu:{qui:'Agent',titre:'Une caméra partout',poids:2,si:s=>s.fame>25&&h.age(s)>=21,
  texte:()=>'Une plateforme veut te suivre toute la saison. Vestiaire, maison, voiture. Le chèque est sérieux.',choix:[
  {t:'Ouvrir ma porte',ok:['Six épisodes. Tout le monde a un avis sur ta cuisine.',{mois:9,fame:12,vest:-9}]},
  {t:'Seulement le terrain',p:s=>.3+s.fame/160,risque:'Ils partent chez un autre',ok:['Moins d’argent, mais un beau film.',{mois:4,fame:6}],ko:['Ils ont choisi quelqu’un de plus bavard.',{agent:-6}]},
  {t:'Refuser',ok:['Le vestiaire respire.',{vest:7}]}]},
 pub:{qui:'Agent',titre:'La boisson énergisante',poids:2,si:s=>s.fame>18&&h.age(s)<=31,
  texte:()=>'Une marque de boisson te veut sur ses canettes. Le médecin du club, lui, l’interdit aux jeunes.',choix:[
  {t:'Signer',ok:['Ta tête dans tous les rayons.',{mois:10,fame:4,coach:-6}]},
  {t:'Refuser, et dire pourquoi',ok:['Des parents t’écrivent. Ton agent boude.',{fans:11,agent:-9}]}]},
 impots:{qui:'Agent',titre:'Un montage ingénieux',poids:2,si:s=>s.contrat.salaire>60000&&h.age(s)>=22,
  texte:()=>'Mon avocat a une société dans une île. Tu gardes deux fois plus. Tout le monde le fait.',choix:[
  {t:'Signer les papiers',ok:['Tu signes sans tout lire.',{mois:12,suite:['fisc',4]}]},
  {t:'Payer comme tout le monde',ok:['Ton banquier te trouve reposant.',{axe:{5:3},agent:-5}]}]},
 fisc:{suite:true,qui:'Agent',titre:'Une lettre du fisc',
  texte:()=>'Ils ont trouvé la société dans l’île. Ils proposent un accord, ou un procès.',choix:[
  {t:'Payer et tourner la page',ok:['Cher, mais fini.',{mois:-22,axe:{5:2}}]},
  {t:'Aller au procès',p:()=>.35,risque:'Condamné',ok:['Vice de forme. Tu sors par la porte de derrière.',{fame:-3,agent:5}],ko:['Double amende, et les caméras à la sortie.',{mois:-38,fame:-8,fans:-14}]}]},
 analyste:{qui:'Entraîneur',titre:'L’homme aux données',poids:2.2,si:s=>h.age(s)>=21&&h.age(s)<=30,
  texte:()=>'Notre analyste dit que tu cours trop, et mal. Il a un plan : moins de sprints, mieux placés.',choix:[
  {t:'Suivre les chiffres',ok:['Tu arrives avant le ballon. C’est presque magique.',{axe:{4:4,1:3,2:-2}}]},
  {t:'Jouer à l’instinct',ok:['Les chiffres ne savent pas tout.',{axe:{2:3,0:2},coach:-5}]}]},
 systeme:{qui:'Entraîneur',titre:'Un rôle ingrat',poids:2.5,si:(s,c)=>field(s)&&c.part>.35&&h.age(s)>=20,
  texte:c=>`Contre les gros, je veux que tu colles leur meilleur joueur. Partout. Tu ne toucheras pas dix ballons.`,choix:[
  {t:'Le suivre jusqu’aux toilettes',ok:['Il demande à être remplacé. L’équipe gagne.',{coach:14,elan:2,axe:{4:4},fame:-2}]},
  {t:'Demander un autre rôle',p:s=>.25+s.rel.coach/170,risque:'Le banc',ok:['Il réfléchit, et change son plan pour toi.',{promesse:4,fans:3}],ko:['« J’ai demandé, pas proposé. »',{coach:-11}]}]},

 // Un gardien a ses propres nuits blanches.
 gardPenalty:{qui:'Coéquipier',titre:'Penalty contre nous',match:c=>c.adversaire,delai:5,poids:8,si:(s,c)=>s.pos==='GB'&&c.part>.35,
  texte:c=>c.fois?'Encore un penalty, encore la dernière minute. Le tireur te connaît, maintenant.':`Dernière minute, un but d’avance. ${c.ami} te souffle : « Il tire toujours à droite. »`,choix:[
  {t:'Plonger à droite',p:s=>.35+(h.axis(s,0)-100)/220,risque:'Il a changé',ok:['La main ferme. Le stade explose.',{fans:14,fame:6,elan:2}],ko:['À gauche, cette fois.',{fans:-4}]},
  {t:'Rester debout le plus tard possible',p:s=>.25+h.axis(s,5)/420,risque:'But',ok:['Il hésite, tu ne bouges pas. Il tire sur toi.',{fans:12,axe:{5:3}}],ko:['Au ras du poteau. Rien à dire.',{axe:{5:1}}]}]},
 gardBoulette:{qui:'Journaliste',titre:'La boulette',poids:8,si:(s,c)=>s.pos==='GB'&&c.part>.35&&h.age(s)>=18,
  texte:()=>'Le ballon vous a glissé entre les jambes. Cinq millions de vues en une nuit. Vous voulez réagir ?',choix:[
  {t:'En rire le premier',ok:['Tu postes la vidéo toi-même, avec une musique de cirque.',{fans:10,fame:6,axe:{5:3}}]},
  {t:'M’enfermer au travail',ok:['Trois cents ballons bas par jour.',{axe:{0:4,4:3},vest:-3}]}]},
 gardRelance:{qui:'Entraîneur',titre:'Onzième joueur de champ',poids:7,si:s=>s.pos==='GB'&&h.age(s)>=19&&h.age(s)<=31,
  texte:()=>'Je veux que tu joues à trente mètres de ton but, ballon au pied. Tu prendras des buts ridicules. On en marquera plus.',choix:[
  {t:'Sortir de ma surface',p:()=>.65,risque:'Lobé du rond central',ok:['Tu lances les attaques. On copie ton style.',{axe:{1:6,2:3},coach:10,fame:4}],ko:['Lobé de quarante mètres. Deux fois.',{axe:{1:4},fans:-8,coach:4}]},
  {t:'Rester sur ma ligne',ok:['Un gardien, ça garde.',{axe:{0:4},coach:-8}]}]},
 gardDoublure:{qui:'Coéquipier',titre:'Un seul but pour deux',poids:7,si:(s,c)=>s.pos==='GB'&&h.age(s)>=20,
  texte:(c,s)=>`${c.rival===s.nom?c.second:c.rival} s’échauffe avec toi depuis des mois. Un seul de vous deux joue le dimanche. Il te propose un pacte.`,choix:[
  {t:'S’entraider, quoi qu’il arrive',ok:['Chacun corrige l’autre. Vous montez tous les deux.',{vest:9,axe:{0:3,4:2}}]},
  {t:'Refuser : c’est lui ou moi',ok:['L’air devient lourd à l’échauffement.',{vest:-9,promesse:4}]}]},

 // Les dernières années.
 matin:{qui:'Famille',titre:'Les escaliers',poids:4,si:s=>h.age(s)>=31,
  texte:()=>'Le lendemain des matches, tu descends les escaliers de côté, comme ton grand-père. Tout le monde l’a remarqué.',choix:[
  {t:'Changer de préparation',ok:['Vélo, piscine, sieste. Tu gagnes deux ans.',{usure:-.18,axe:{2:-1}}]},
  {t:'En rire',ok:['Vous riez tous. Les genoux un peu moins.',{axe:{5:3},usure:.04}]}]},
 releve:{qui:'Entraîneur',titre:'Il a dix-huit ans',poids:5,si:(s,c)=>h.age(s)>=31&&c.part>.35,
  texte:c=>`${c.jeune} joue à ton poste. Il est meilleur que toi à son âge. Je dois le lancer un jour. Tu m’aides ?`,choix:[
  {t:'Le lancer avec moi',ok:['Tu lui donnes ta place à la 70e, et ton brassard un soir.',{coach:14,vest:10,promesse:-3}]},
  {t:'« Qu’il me la prenne »',p:s=>.6-(h.age(s)-31)*.06,risque:'Il te la prend',ok:['Tu joues ton meilleur mois depuis trois ans.',{promesse:5,axe:{5:3}}],ko:['Il marque dès son premier match.',{promesse:-5,coach:-4}]}]},
 livre:{qui:'Agent',titre:'Tes mémoires',poids:4,si:s=>h.age(s)>=32&&s.fame>20,
  texte:()=>'Un éditeur te veut. Il paie bien si tu racontes tout : les vestiaires, les entraîneurs, les nuits.',choix:[
  {t:'Tout raconter',ok:['Numéro un des ventes. Ton téléphone sonne moins.',{mois:10,fame:8,vest:-16}]},
  {t:'Raconter le terrain, pas les gens',ok:['Un beau livre. Ta mère en a acheté douze.',{mois:3,fans:9}]}]},
 jubile:{qui:'Supporters',titre:'Un tifo à ton nom',poids:6,si:s=>h.age(s)>=32&&s.rel.fans>=55&&s.saisons.filter(q=>q.club===s.club).length>=3,
  texte:c=>`Le virage de ${c.club} prépare quelque chose. Ils veulent savoir si c’est ta dernière saison.`,choix:[
  {t:'Laisser planer le mystère',ok:['Le tifo dit seulement : « Encore. »',{fans:12,axe:{5:3}}]},
  {t:'Leur jurer de finir ici',ok:['Quarante mille personnes, ton prénom, pendant dix minutes.',{fans:22,agent:-8,fame:5}]}]},
 exJoueur:{qui:'Coéquipier',titre:'Celui qui a arrêté',poids:4,si:s=>h.age(s)>=30,
  texte:c=>`${c.ami} a raccroché l’an dernier. Il s’ennuie, il a grossi, il t’appelle tous les jours. « Ne fais pas comme moi. »`,choix:[
  {t:'Préparer l’après, dès maintenant',ok:['Un cours le lundi, un stage en juin. Tu respires mieux.',{axe:{5:6},mois:-1}]},
  {t:'L’embarquer comme préparateur',ok:['Il perd dix kilos. Toi, deux.',{vest:7,axe:{3:3},mois:-2}]}]},

 // Les coups durs. Certains durent : une longue blessure passe d'une saison à l'autre, un entraîneur qui ne veut pas de nous reste.
 croises:{qui:'Médecin',titre:'Les croisés',poids:4,si:(s,c)=>h.age(s)>=18&&h.age(s)<=33&&c.part>.3,
  texte:()=>'Le bruit, tu l’as entendu toi aussi. Ligament croisé, rupture complète. Ta saison est finie. Il faut décider du retour.',choix:[
  {t:'Prendre tout le temps qu’il faut',ok:['Neuf mois. La salle, seul, chaque matin. Le genou tiendra.',{arret:36,axe:{2:-4,5:5},suite:['reprise',1]}]},
  {t:'Revenir en six mois',p:s=>.6-s.frag*.4,risque:'Nouvelle rupture',ok:['Personne n’y croyait. Tu y es.',{arret:24,axe:{2:-5},fans:8,suite:['reprise',1]}],ko:['Troisième entraînement. Le même bruit.',{arret:52,frag:.15,axe:{2:-9,3:-4},suite:['reprise',2]}]}]},
 reprise:{suite:true,qui:'Médecin',titre:'La peur du contact',
  texte:()=>'Le genou est guéri, les images sont bonnes. Mais tu retires le pied à chaque duel. C’est dans la tête.',choix:[
  {t:'Aller au duel, encore et encore',p:s=>.35+(h.axis(s,5)-80)/180,risque:'La peur reste',ok:['Un tacle, un vrai. Tu te relèves. C’est fini.',{axe:{3:4,5:5},coach:5}],ko:['Tu y penses avant chaque ballon.',{axe:{4:-2,5:-3}}]},
  {t:'Changer ma façon de jouer',ok:['Moins de courses, plus de têtes levées.',{axe:{1:5,2:-2}}]}]},
 indesirable:{qui:'Entraîneur',titre:'Pas dans ses plans',poids:4.5,si:(s,c)=>h.age(s)>=19&&!s.pret&&!s.placard&&s.rel.coach<72&&(c.pretClub=s.contrat.fin>s.an+1&&loanClub(s),true),
  texte:()=>'Je préfère être franc : je ne compte pas sur toi. Tu t’entraîneras avec la réserve. Rien de personnel.',choix:[
  {t:'Gagner ma place quand même',p:s=>.2+(h.axis(s,5)-80)/220,risque:'Il ne change pas d’avis',ok:['Six semaines avec les jeunes, sans un mot. Il te rappelle.',{coachNeuf:1,coach:12,axe:{5:5}}],ko:['Tu travailles comme jamais. Il ne regarde pas.',{placard:1,axe:{5:4,3:2}}]},
  {t:'Le dire à la presse',ok:['Le stade prend ton parti. Lui, il ferme la porte.',{fans:14,fame:4,placard:1}]},
  {t:'Attendre qu’il s’en aille',ok:['Les entraîneurs passent. Tu courbes le dos.',{placard:1,vest:6}]}]},
 recrue:{qui:'Directeur sportif',titre:'Il joue à ton poste',poids:3,si:(s,c)=>h.age(s)>=20&&c.part>.5&&!s.pret,
  texte:c=>`On vient de signer ${c.ami}. Quinze millions. Oui, à ton poste. La concurrence, ça fait grandir, non ?`,choix:[
  {t:'Relever le défi',p:s=>.35+(h.axis(s,5)-90)/200,risque:'Il prend ta place',ok:['Il s’assied à côté de toi. Sur le banc.',{promesse:4,fans:8,axe:{5:3}}],ko:['Il marque pour ses débuts. Tu applaudis, debout, en survêtement.',{promesse:-10}]},
  {t:'Exiger des garanties',ok:['On te promet du temps de jeu. Un peu.',{promesse:-3,coach:-6,agent:6}]}]},
 libere:{qui:'Directeur sportif',titre:'On ne te garde pas',phase:0,poids:4,si:(s,c)=>h.age(s)>=17&&h.age(s)<=20&&c.part<.3&&!s.pret,
  texte:c=>`On a beaucoup réfléchi. Tu quitteras ${c.club} en juin. Tu n’es pas le premier, et certains ont fait carrière.`,choix:[
  {t:'Le faire changer d’avis',p:s=>.2+(h.axis(s,5)-70)/200,risque:'Sa décision est prise',ok:['En mars, il déchire la lettre.',{coach:16,axe:{5:5}}],ko:['Tu vides ton casier dans un sac de sport.',{libre:1,axe:{5:6}}]},
  {t:'Chercher ailleurs tout de suite',ok:['Trente appels. Deux réponses. Il en suffit d’une.',{libre:1,agent:12,axe:{5:3}}]}]},
 deuil:{qui:'Famille',titre:'Un appel, la nuit',poids:2.5,si:s=>h.age(s)>=22,match:c=>c.adversaire,
  texte:c=>`Ton père est à l’hôpital. Ta mère dit de ne pas t’inquiéter, d’une voix qui dit le contraire. Demain, il y a ${nom(c.adversaire)}.`,choix:[
  {t:'Prendre la route',ok:['Tu restes trois semaines. Il voit tous tes matches à la télé, depuis.',{arret:3,axe:{5:6}}]},
  {t:'Jouer pour lui',p:()=>.6,risque:'La tête ailleurs',ok:['Tu lèves les yeux au ciel après le but. Il a tout vu.',{coach:7,fans:9,axe:{5:2}}],ko:['Tu ne te souviens de rien. Remplacé à la pause.',{axe:{5:-5},coach:-3}]}]},
 capote:{qui:'Agent',titre:'23 h 58',phase:0,match:c=>c.gros,poids:3,si:(s,c)=>c.gros&&s.fame>15&&!s.pret&&h.age(s)>=20,
  texte:c=>`${nom(c.gros)}, c’est mort. Le fax est parti deux minutes trop tard. Tout ${c.club} sait que tu voulais partir.`,choix:[
  {t:'M’excuser devant le groupe',ok:['Quelques sourires en coin. Puis on passe à autre chose.',{vest:5,fans:-9,coach:-5}]},
  {t:'M’entraîner à part jusqu’en janvier',ok:['Un bras de fer. Personne ne le gagne.',{coach:-20,fans:-16,agent:12,arret:6}]}]},
 siffle:{qui:'Supporters',titre:'Sifflé chez toi',delai:8,poids:7,si:(s,c)=>s.rel.fans<40&&c.part>.35,
  texte:()=>'À chaque ballon, les sifflets. Même ta mère a arrêté de venir. Ce soir, on annonce la composition : tu joues.',choix:[
  {t:'Demander à ne pas jouer',ok:['On te protège. On te juge aussi.',{promesse:-3,fans:4,coach:-6}]},
  {t:'Jouer, tête haute',p:s=>.35+(h.axis(s,5)-90)/170,risque:'Le calvaire',ok:['À la fin, une tribune se lève. Puis une autre.',{fans:22,axe:{5:4}}],ko:['Quatre-vingt-dix minutes très longues.',{fans:-8,axe:{5:-3}}]},
  {t:'Rencontrer les ultras',p:()=>.6,risque:'La réunion dégénère',ok:['Deux heures, un café tiède, une poignée de main.',{fans:16}],ko:['Il a fallu te faire sortir par derrière.',{fans:-10,fame:2}]}]},
 impayes:{qui:'Président',titre:'Trois mois sans salaire',poids:2.5,si:s=>h.strength(s,s.club)<120&&h.age(s)>=20&&!s.pret,
  texte:()=>'La banque a tout bloqué. Je ne peux payer personne avant l’été. Je comprendrais que tu partes.',choix:[
  {t:'Rester, et avancer la paie des employés',ok:['L’intendant pleure. Ton nom restera sur un mur.',{mois:-6,fans:20,vest:12}]},
  {t:'Casser mon contrat',ok:['Libre en juin, sans regret, ou presque.',{libre:1,mois:-3,fans:-10}]}]},
 paris:{qui:'Coéquipier',titre:'Un pari',poids:2,si:s=>h.age(s)>=19&&h.age(s)<=29,
  texte:c=>`${c.ami} a parié sur un de vos matches. Une petite somme, « pour rire ». Il te demande de n’en parler à personne.`,choix:[
  {t:'Le signaler au club',ok:['Six mois de suspension pour lui. Des regards pour toi.',{vest:-13,coach:9,axe:{5:3}}]},
  {t:'Me taire',p:()=>.55,risque:'Suspendu avec lui',ok:['Personne n’a rien su. Il t’évite un peu.',{vest:7}],ko:['Complice, dit la commission. Trois mois.',{arret:13,fame:-7,fans:-8}]}]},
 commotion:{qui:'Médecin',titre:'Combien de doigts ?',match:c=>c.adversaire,poids:2.2,si:(s,c)=>c.part>.35&&h.age(s)>=18,
  texte:()=>'Choc à la tête. Tu réponds bien, mais une seconde trop tard. Tu veux rester sur le terrain.',choix:[
  {t:'Sortir',ok:['Dix jours dans le noir, puis plus rien.',{arret:2,axe:{5:2}}]},
  {t:'Insister pour jouer',p:()=>.5,risque:'Second choc',ok:['Tu finis le match. Tu ne t’en souviens pas.',{fans:8,coach:3}],ko:['Des mois de maux de tête, volets fermés.',{arret:16,frag:.08,axe:{5:-4}}]}]},
 liste:{qui:'Sélectionneur',titre:'Pas dans la liste',phase:1,poids:8,si:s=>s.sel.m>5&&(s.an+1)%2===0&&h.gap(s)<5,
  texte:()=>'Je voulais te le dire avant l’annonce. Vingt-six noms, et pas le tien. C’est la décision la plus dure de ma liste.',choix:[
  {t:'Le remercier de l’appel',ok:['Un blessé en juin, et il pense à toi.',{selection:2,axe:{5:3}}]},
  {t:'Raccrocher',ok:['Tu ne regarderas aucun match cet été.',{axe:{0:3,3:3},fame:-3}]}]},
 rupture:{qui:'Famille',titre:'L’appartement vide',poids:2,si:s=>s.vus.rencontre!==undefined&&h.age(s)>=25&&s.vus.enfant===undefined,
  texte:()=>'Une lettre sur la table, la moitié des livres partis. Tu étais à l’hôtel, en déplacement, comme d’habitude.',choix:[
  {t:'Me jeter dans le travail',ok:['Tu ne quittes plus le centre d’entraînement.',{axe:{3:4,0:2,5:-3}}]},
  {t:'Prendre le temps',ok:['Ça ira mieux. Pas tout de suite.',{coach:-6,axe:{5:5}}]}]},
 essai:{qui:'Agent',titre:'Trois jours d’essai',poids:4,si:(s,c)=>h.age(s)<=18&&c.gros,match:c=>c.gros,
  texte:c=>`${nom(c.gros)} t’invite trois jours. Ton club n’est pas au courant, et il ne le prendrait pas bien.`,choix:[
  {t:'Y aller en cachette',p:()=>.55,risque:'Ton club l’apprend',ok:['Tu as tenu ton rang. Ils ont gardé ton numéro.',{fame:7,agent:10,axe:{1:2}}],ko:['Une photo, un hashtag. Convocation lundi matin.',{coach:-13,fame:2}]},
  {t:'Demander la permission',ok:['Ils refusent, mais ils ont compris que tu vaux cher.',{coach:7,agent:4}]}]},
 surclasse:{qui:'Entraîneur',titre:'Avec les grands',poids:4,si:s=>h.age(s)<=18,
  texte:c=>`${c.ami} est forfait. Demain, tu t’entraînes avec l’équipe première. Tu vas prendre des coups.`,choix:[
  {t:'Montrer ce que je sais faire',p:()=>.55,risque:'Trop de dribbles',ok:['Un petit pont sur le capitaine. Il sourit, puis te retrouve.',{coach:12,vest:3}],ko:['On te fait comprendre qu’ici, on se passe le ballon.',{vest:-7,axe:{1:3}}]},
  {t:'Jouer juste, en une touche',ok:['On ne t’a pas vu. L’entraîneur, si.',{coach:7,axe:{1:3}}]}]},
 faute:{qui:'Vestiaire',titre:'Ta faute',match:c=>c.adversaire,poids:3,si:(s,c)=>c.part>.25&&h.age(s)<=21,
  texte:c=>`Ta perte de balle, leur but, la défaite. Dans le bus du retour, personne ne parle. Tu as l’âge de leurs enfants.`,choix:[
  {t:'Me lever et m’excuser',ok:['« Assieds-toi, petit. On en a tous fait. »',{vest:12,axe:{5:3}}]},
  {t:'Revoir l’action toute la nuit',ok:['Cent fois. Tu ne la referas plus.',{axe:{1:3,4:3},vest:-2}]}]},

 // Les chemins de traverse : ceux qui partent de loin.
 carnet:{qui:'Recruteur',titre:'Un carnet dans la tribune',match:c=>c.adversaire,delai:4,poids:3,si:(s,c)=>h.rang(s)>=3&&h.age(s)>=17&&h.age(s)<=26&&c.part>.3,
  texte:c=>c.fois?`Je suis revenu. J’ai encore de la place dans mon carnet, et un avion ce soir. Montre-moi, contre ${nom(c.adversaire)}.`:`J’ai fait deux avions et un car pour te voir contre ${nom(c.adversaire)}. Personne d’autre ne viendra cette année.`,choix:[
  {t:'Jouer pour lui',p:s=>.42+(h.axis(s,5)-80)/220,risque:'Tu en fais trop',ok:['Il a rempli deux pages. Il t’a serré la main sans rien promettre.',{vitrine:10,fame:3}],ko:['Tu as tout tenté, tout raté. Il est parti à l’heure de jeu.',{vitrine:-4,coach:-6}]},
  {t:'Jouer comme d’habitude',ok:['Une note, soulignée deux fois : « sérieux ».',{vitrine:4,coach:3}]}]},
 billet:{qui:'Inconnu',titre:'Un essai en Europe',poids:4,si:s=>h.continent(s)!=='EU'&&h.rang(s)>=2&&h.age(s)<=21,
  texte:()=>'Costume clair, carte de visite. J’ai un essai pour toi, là-bas, dans un vrai club. Il me faut juste l’argent du billet.',choix:[
  {t:'Payer le billet',p:()=>.4,risque:'Un escroc',ok:['Le club existait. Trois jours sous la pluie, et ton nom dans leurs fichiers.',{vitrine:14,mois:-3}],ko:['À l’aéroport, personne. Le numéro ne répond plus.',{mois:-4,axe:{5:4}}]},
  {t:'Garder mon argent',ok:['Il hausse les épaules et aborde le suivant.',{axe:{5:1},vest:3}]}]},
 montage:{qui:'Coéquipier',titre:'Quatre minutes de toi',poids:3,si:s=>h.rang(s)>=3&&h.age(s)<=24,
  texte:c=>`${c.ami} a filmé toute ta saison au téléphone. Il a fait un montage : quatre minutes, que tes beaux gestes. On l’envoie ?`,choix:[
  {t:'Partout, avec de la musique',p:()=>.55,risque:'On se moque de toi',ok:['Trois cent mille vues, et un message en anglais.',{vitrine:9,fame:6}],ko:['On a surtout retenu la musique.',{vest:-8,fame:3}]},
  {t:'Envoyer plutôt un match entier',ok:['Deux clubs l’ont regardé jusqu’au bout. C’est déjà beaucoup.',{vitrine:5}]}]},
 car:{qui:'Entraîneur',titre:'Neuf heures de route',match:c=>c.adversaire,poids:3,si:s=>h.rang(s)===4,
  texte:c=>`Le car vient de rendre l’âme, à cent kilomètres de ${nom(c.adversaire)}. Coup d’envoi à seize heures. Des idées ?`,choix:[
  {t:'Pousser, tous ensemble',ok:['Il repart à la troisième côte. Vous chantez jusqu’au stade.',{vest:14,axe:{3:2}}]},
  {t:'Arrêter un camion',p:()=>.6,risque:'Arrivés en retard',ok:['Onze joueurs entre des caisses d’oranges. Vous gagnez.',{elan:2,fans:9,fame:3}],ko:['Match perdu sur tapis vert.',{elan:-2,axe:{5:2}}]}]},
 garder:{qui:'Président',titre:'Trop fort pour nous',poids:4,si:s=>h.rang(s)>=3&&h.outgrown(s)>4&&h.age(s)>=18&&h.age(s)<=28&&s.contrat.fin>s.an+1&&!s.pret,
  texte:()=>'Tu es trop fort pour ce championnat, tout le monde le voit. C’est bien pour ça que je ne te vendrai pas.',choix:[
  {t:'Exiger mon départ',p:s=>.4+s.rel.agent/300,risque:'Le bras de fer',ok:['Il cède en claquant la porte. Ton nom circule déjà.',{vitrine:11,fans:-10}],ko:['Un mois à courir seul autour du terrain.',{coach:-13,fans:-6,axe:{5:3}}]},
  {t:'Finir la saison ici',ok:['Le stade l’apprend. Une banderole, avec ton nom mal écrit.',{fans:14,vitrine:3}]}]},
 tampon:{qui:'Directeur sportif',titre:'Le tampon manquant',poids:5,phase:0,si:s=>h.home(s)!=='EU'&&h.continent(s)==='EU'&&h.country(s)!==h.start(s)&&s.saisons.at(-1)?.club!==s.club,
  texte:()=>'Ton permis de travail est bloqué. Il manque un tampon, et personne ne sait lequel. En attendant, tu t’entraînes.',choix:[
  {t:'M’entraîner deux fois plus',ok:['Le jour où il arrive, tu es le plus affûté du groupe.',{axe:{3:4},coach:5,promesse:-2}]},
  {t:'Faire le siège du consulat',p:()=>.5,risque:'On te raccompagne',ok:['Au quatrième matin, on te tamponne pour ne plus te voir.',{promesse:4,axe:{5:3}}],ko:['Le dossier repart en bas de la pile.',{promesse:-4}]}]},
 froid:{qui:'Vestiaire',titre:'Moins douze',poids:4,phase:1,si:s=>h.modeste(s)&&h.continent(s)==='EU'&&s.saisons.at(-1)&&s.saisons.filter(q=>q.club===s.club).length<=1,
  texte:()=>'Le ballon est dur comme une pierre et tu ne sens plus tes pieds. Les autres jouent en manches courtes, et te regardent.',choix:[
  {t:'Jouer en manches courtes aussi',p:()=>.6,risque:'Malade dix jours',ok:['Tes lèvres sont bleues. Ils t’ont adopté.',{vest:15,axe:{3:3}}],ko:['Quarante de fièvre. Le docteur lève les yeux au ciel.',{arret:2,vest:7}]},
  {t:'Avouer que je gèle',ok:['On te prête trois sous-pulls et un bonnet ridicule.',{vest:9}]}]},
 mandat:{qui:'Famille',titre:'Le mandat du mois',poids:3,si:s=>h.modeste(s)&&h.country(s)!==h.start(s)&&h.age(s)>=19,
  texte:()=>'Ton salaire fait vivre quatorze personnes. Ta tante demande si tu pourrais aussi refaire le toit de l’école.',choix:[
  {t:'Refaire le toit',ok:['Deux cents enfants chantent sous des tôles neuves. Tu as la vidéo.',{mois:-3,fame:4,axe:{5:4}}]},
  {t:'M’en tenir à la famille',ok:['Elle comprend. Elle le dit deux fois.',{mois:-1,axe:{5:-1}}]}]},
 drap:{qui:'Famille',titre:'Le drap entre deux arbres',poids:5,si:s=>h.modeste(s)&&h.parti(s)>=3&&h.rang(s)===1,
  texte:()=>'Au pays, on a tendu un drap entre deux arbres pour projeter ton match. Ils sont huit cents, et ils ont prêté des chaises.',choix:[
  {t:'Leur offrir un vrai écran',ok:['Il fait six mètres. Les mariages s’y projettent aussi.',{mois:-1,fame:4,axe:{5:4}}]},
  {t:'Jouer pour eux ce soir',p:()=>.55,risque:'Trop crispé',ok:['Tu montres la caméra du doigt. Là-bas, le drap s’envole.',{fans:7,fame:6,axe:{5:2}}],ko:['Tu y as trop pensé. Ils ont applaudi quand même.',{coach:-4,axe:{5:2}}]}]},
 douze:{qui:'Entraîneur',titre:'Un sur deux',poids:6,si:s=>s.depart==='centre'&&h.age(s)<=18&&s.saisons.every(q=>q.club===s.club),
  texte:()=>'Vous étiez vingt-quatre en juin. En janvier, vous serez douze. Je ne te dirai pas où tu en es : montre-le-moi.',choix:[
  {t:'Écraser la concurrence',p:()=>.55,risque:'Seul contre tous',ok:['Tu gagnes tous les duels. On t’évite à la cantine.',{coach:12,vest:-6,axe:{3:3}}],ko:['Tu y laisses des amis, et un peu de jus.',{vest:-12,axe:{5:2}}]},
  {t:'Aider mon voisin de chambre',ok:['Vous révisez les mêmes gestes, le soir, dans le couloir.',{vest:12,axe:{1:3}}]}]},
 copa:{qui:'Capitaine',titre:'La Copa, là-bas',match:c=>c.europeen,delai:5,phase:0,poids:9,si:(s,c)=>c.europeen&&c.part>.25&&/^(LI|SU)$/.test(s.europe[s.club]),
  texte:c=>`${nom(c.europeen)}, chez eux. Le car a pris deux pierres, et l’échauffement se fera dans la fumée. Tu entres comment ?`,choix:[
  {t:'En regardant la tribune',p:s=>.45+(h.axis(s,5)-90)/200,risque:'Tu perds tes nerfs',ok:['Quarante mille sifflets. Puis, à la 80e, plus un seul.',{fans:14,fame:8,vitrine:6}],ko:['Rouge avant la pause. Ils te remercient en chantant.',{coach:-10,axe:{5:3}}]},
  {t:'Tête basse, au travail',ok:['Un point arraché, et tes chevilles en souvenir.',{coach:9,vest:6}]}]},
};
const loanClub=s=>h.loan(s);

// Les finales : une seule scène, un seul choix, et le trophée au bout. `c.force` : la chance que l'équipe aurait sans toi.
const F=up=>({risque:'Finale perdue',...up});
Object.assign(EVENTS,Object.fromEntries(Object.entries({
 finTir:{qui:'Entraîneur',titre:'Le cinquième tireur',si:s=>field(s),texte:c=>`${c.finale.nom}. Tirs au but. Il en reste un à tirer, et personne ne lève la main.`,choix:[
  {t:'Lever la main',p:(s,c)=>.32+c.force*.3+(h.axis(s,0)+h.axis(s,5)-200)/420,ok:['Trois pas d’élan. Le filet tremble, puis tout le stade.',{trophee:1,fans:14,fame:10,vest:8}],ko:['Le poteau. Tu entends encore le bruit.',{fans:-12,axe:{5:3}}]},
  {t:'Laisser le tir à un cadre',p:(s,c)=>.22+c.force*.6,ok:[(s,c)=>`${c.ami} marque. Tu es le premier à lui sauter dessus.`,{trophee:1,vest:5}],ko:[(s,c)=>`${c.ami} tire au-dessus. Il ne lèvera pas les yeux.`,{vest:-5}]}]},
 finPause:{qui:'Vestiaire',titre:'Menés à la pause',texte:c=>`${c.finale.nom}. Zéro à un. L’entraîneur s’est tu. Le vestiaire regarde ses chaussures.`,choix:[
  {t:'Prendre la parole',p:(s,c)=>.12+c.force*.6+s.rel.vest/420,ok:['Tu dis trois phrases. Deux buts en dix minutes.',{trophee:1,vest:16,fame:6}],ko:['Les mots étaient bons. Le ballon, non.',{vest:4}]},
  {t:'Demander tous les ballons',p:(s,c)=>.08+c.force*.6+(h.level(s)-100)/260,ok:['Tu renverses le match à toi seul.',{trophee:1,fans:14,fame:12}],ko:['Tu as tout tenté. Trop, peut-être.',{fans:3,vest:-6}]}]},
 finBlesse:{qui:'Médecin',titre:'La veille de la finale',texte:c=>`${c.finale.nom}, demain. Ta cheville a doublé de volume. Avec une piqûre, tu peux jouer. Après, on ne sait pas.`,choix:[
  {t:'Jouer, piqûre ou pas',p:(s,c)=>.1+c.force*.85,ok:['Tu soulèves le trophée sur une jambe.',{trophee:1,fans:14,coach:8,arret:7,frag:.05}],ko:['Sorti à l’heure de jeu, en larmes.',{fans:6,arret:14,frag:.08}]},
  {t:'Laisser ma place',p:(s,c)=>c.force*.85,ok:['Gagnée sans toi. Tu souris sur la photo, au bout du rang.',{trophee:1,vest:6}],ko:['Perdue. Tu ne sauras jamais si tu aurais changé quelque chose.',{axe:{5:-2}}]}]},
 finMinute:{qui:'Coéquipier',titre:'Quatre-vingt-douzième',si:s=>field(s),texte:c=>`${c.finale.nom}, un partout. Le ballon te revient à vingt mètres. ${c.ami} est seul à droite.`,choix:[
  {t:'Frapper',p:(s,c)=>.12+c.force*.45+(h.axis(s,0)-70)/330,ok:['Pleine lucarne. On te retrouve sous dix joueurs.',{trophee:1,but:1,fans:16,fame:13}],ko:['Au-dessus. Ils marquent en prolongation.',{fans:-8,vest:-8}]},
  {t:'Servir le coéquipier',p:(s,c)=>.14+c.force*.5+(h.axis(s,1)-75)/360,ok:[(s,c)=>`${c.ami} n’a plus qu’à pousser. Il te désigne du doigt.`,{trophee:1,vest:15,fame:5}],ko:['La passe est un peu longue. Tout le monde a vu que tu étais en position.',{fans:-6}]}]},
 finCrampes:{qui:'Entraîneur',titre:'La prolongation',texte:c=>`${c.finale.nom}, 105e minute. Tu as des crampes aux deux mollets. Il me reste un changement.`,choix:[
  {t:'Rester sur le terrain',p:(s,c)=>.1+c.force*.65+(h.axis(s,3)-80)/360,ok:['Tu finis en marchant, mais tu finis champion.',{trophee:1,fans:12,coach:8,arret:3}],ko:['Le ballon passe devant toi. Tes jambes ne répondent plus.',{coach:-6,arret:5}]},
  {t:'Demander à sortir',p:(s,c)=>.06+c.force*.85,ok:['Ton remplaçant marque. Tu cours vers lui, crampes comprises.',{trophee:1,coach:10,vest:8}],ko:['Du banc, on ne peut que regarder.',{coach:4}]}]},
 finPlan:{qui:'Entraîneur',titre:'Le plan de match',texte:c=>`${c.finale.nom}. J’ai deux plans, et le groupe est partagé. Toi, tu les attaquerais, ou tu les attendrais ?`,choix:[
  {t:'Les attaquer d’entrée',p:(s,c)=>.16+c.force*.72,ok:['Deux buts avant la demi-heure. Ils ne s’en remettent pas.',{trophee:1,fans:10,coach:6}],ko:['Contre, contre, contre. Trois fois.',{coach:-8}]},
  {t:'Les attendre',p:(s,c)=>.24+c.force*.5,ok:['Un seul tir cadré, le bon.',{trophee:1,coach:12}],ko:['Un corner à la 88e. Tout ça pour ça.',{fans:-6}]}]},
 finBanc:{qui:'Entraîneur',titre:'Sur le banc',si:(s,c)=>c.part<.62,texte:c=>`${c.finale.nom}, zéro partout, 70e. Échauffe-toi. Tu entres maintenant, ou je te garde pour la prolongation ?`,choix:[
  {t:'« Maintenant »',p:(s,c)=>.14+c.force*.62+(h.level(s)-90)/420,ok:['Six minutes après, tu délivres tout le monde.',{trophee:1,but:1,fame:12,promesse:4}],ko:['Le jeu va trop vite. Tu n’entres jamais vraiment dedans.',{coach:-6}]},
  {t:'« Garde-moi »',p:(s,c)=>.12+c.force*.72,ok:['Jambes fraîches contre jambes mortes.',{trophee:1,coach:9,promesse:3}],ko:['Il n’y a pas eu de prolongation.',{axe:{5:2}}]}]},
 finRouge:{qui:'Coéquipier',titre:'Dernier défenseur',si:s=>['DC','DD','DG','MDC'].includes(s.pos),texte:c=>`${c.finale.nom}, un but d’avance, 89e. Leur attaquant file seul. Tu es le dernier.`,choix:[
  {t:'Le tacler',p:(s,c)=>.2+c.force*.45+(h.axis(s,4)-90)/280,ok:['Le ballon, rien que le ballon. Un but de défenseur.',{trophee:1,fans:14,fame:8}],ko:['Rouge et penalty. Tu vois la suite du tunnel.',{fans:-10,arret:3}]},
  {t:'L’accompagner vers l’extérieur',p:(s,c)=>.22+c.force*.4+(h.axis(s,5)-90)/300,ok:['Il s’excentre, il tire, le gardien s’en charge.',{trophee:1,coach:10,axe:{4:2}}],ko:['Il rentre sur son bon pied.',{fans:-5}]}]},
 finGants:{qui:'Coéquipier',titre:'Le dernier tir',si:s=>!field(s),texte:c=>`${c.finale.nom}. Si tu arrêtes celui-ci, c’est fini. Leur capitaine pose le ballon et ne te regarde pas.`,choix:[
  {t:'Choisir un côté',p:(s,c)=>.2+c.force*.35+(h.axis(s,0)-90)/280,ok:['La main opposée. Toute l’équipe court vers toi.',{trophee:1,fans:18,fame:14}],ko:['Il a choisi l’autre.',{axe:{5:2}}]},
  {t:'Le faire attendre, puis bouger',p:(s,c)=>.18+c.force*.3+(h.axis(s,5)-80)/300,ok:['Il doute une seconde. Il tire dans tes bras.',{trophee:1,fans:16,fame:16}],ko:['Panenka. Il fallait oser.',{fans:-3}]}]},
 finGardien:{qui:'Entraîneur',titre:'Le corner de la dernière chance',si:s=>!field(s),texte:c=>`${c.finale.nom}. Menés d’un but, 94e, corner pour nous. Tu me regardes. Tu veux monter ?`,choix:[
  {t:'Monter dans leur surface',p:(s,c)=>.08+c.force*.5+(h.axis(s,3)-80)/420,ok:['Ta tête. TA tête. On gagne en prolongation.',{trophee:1,but:1,fans:20,fame:20}],ko:['Dégagement, but vide. Tu cours, mais trop tard.',{fame:3}]},
  {t:'Rester et croire aux autres',p:(s,c)=>.06+c.force*.6,ok:[(s,c)=>`${c.ami} surgit au second poteau. Puis tu arrêtes tout.`,{trophee:1,vest:8,axe:{5:3}}],ko:['Le corner ne donne rien. C’est fini.',{}]}]},
}).map(([id,e])=>[id,{...e,finale:true,match:c=>c.finale.rival,delai:3,choix:e.choix.map(F)}])));
