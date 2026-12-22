// Les dilemmes. Chacun : qui parle, quand il se présente (`si`), son texte, ses choix.
// Un choix : `p` la chance qu'il tourne bien (sûr sans elle), `ok` et `ko` ce qui s'ensuit : [texte, effets], `risque` le nom de l'échec.
// L'écran tire ses indices des effets de `ok` : ils disent donc toujours vrai. Un effet `suite` revient des saisons plus tard.
import {helpers as h} from './engine.js';
const nom=id=>h.club(id).nom;
const NEAR={DD:'AILD',DG:'AILG',DC:'MDC',MDC:'DC',MC:'MDC',MOC:'MC',AILD:'BU',AILG:'MOC',BU:'AILD'};
const field=s=>s.pos!=='GB';

export const EVENTS={
 mollet:{qui:'Entraîneur',titre:'Mollet douloureux',match:c=>c.adversaire,delai:3,poids:1.4,si:(s,c)=>c.part>.25,
  texte:c=>`Ton mollet tire encore, je sais. Mais c’est ${nom(c.adversaire)}, et j’ai besoin de toi. Tu joues ?`,choix:[
  {t:'Jouer le match',p:s=>.72-s.frag*.5,risque:'Rechute',ok:['Tu tiens quatre-vingt-dix minutes, et tu es décisif. On ne l’oubliera pas.',{coach:10,fans:8}],ko:['Tu joues bien une heure. Puis le mollet lâche.',{coach:5,arret:7,frag:.05}]},
  {t:'Entrer en fin de match',p:()=>.9,risque:'Rechute',ok:['Vingt minutes propres. Le mollet a tenu.',{coach:4}],ko:['Un sprint de trop, à la 85e.',{arret:4}]},
  {t:'Me soigner d’abord',ok:[(s,c)=>`${c.rival===s.nom?c.second:c.rival} prend ta place et la garde quelques semaines. Ton mollet, lui, est guéri.`,{coach:-7,frag:-.04}]}]},
 penalty:{qui:'Coéquipier',titre:'Penalty à la 90e',match:c=>c.adversaire,delai:4,si:(s,c)=>field(s)&&c.part>.4,
  texte:c=>`Un partout, dernière minute. ${c.ami} devrait le tirer, mais il te tend le ballon.`,choix:[
  {t:'Le tirer',p:s=>.45+(h.axis(s,0)+h.axis(s,5)-160)/300,risque:'Manqué',ok:['À ras du poteau. Le stade chante ton nom.',{fans:12,coach:4,but:1}],ko:['Le gardien part du bon côté. Silence.',{fans:-12,axe:{5:1.5}}]},
  {t:'Le lui laisser',ok:[(s,c)=>`${c.ami} marque et vient te serrer dans ses bras.`,{vest:8}]}]},
 sortie:{qui:'Coéquipier',titre:'Une nuit dehors',delai:5,si:s=>h.age(s)>=18&&h.age(s)<=29,
  texte:c=>`On sort tous ce soir, c’est l’anniversaire de ${c.ami}. Match dans deux jours. Tu viens ?`,choix:[
  {t:'Y aller',p:()=>.6,risque:'Photos dans la presse',ok:['Belle soirée. Le groupe t’a adopté.',{vest:12}],ko:['Une photo à 4 h du matin fait le tour des réseaux.',{vest:7,coach:-12,fans:-8}]},
  {t:'Passer une heure',ok:['Tu rentres à 23 h. Personne ne t’en veut.',{vest:4}]},
  {t:'Rester chez moi',ok:['Tu dors bien. On te trouve un peu distant.',{vest:-7,coach:4}]}]},
 poste:{qui:'Entraîneur',titre:'Changer de poste',une:true,phase:0,poids:1.3,si:(s,c)=>field(s)&&h.age(s)>=18&&h.age(s)<=27&&c.part<.75&&(c.poste=NEAR[s.pos]),
  texte:c=>`Je te vois ${({AILD:'ailier droit',AILG:'ailier gauche',MDC:'milieu défensif',DC:'défenseur central',MC:'milieu central',MOC:'meneur de jeu',BU:'buteur'})[c.poste]}. Tu as le profil, et la place est à prendre. Qu’en dis-tu ?`,choix:[
  {t:'Accepter le poste',ok:['Tout est à réapprendre, mais il croit en toi.',{coach:14,poste:1,promesse:4}]},
  {t:'Refuser',ok:['Il hausse les épaules. À toi de prouver que tu as raison.',{coach:-9,axe:{5:2}}]}]},
 bac:{qui:'Famille',titre:'Le lycée ou le terrain',une:true,poids:4,si:s=>h.age(s)<=17,
  texte:()=>'Le club propose de te retirer du lycée pour t’entraîner deux fois par jour. Ta mère voudrait que tu ailles au bout.',choix:[
  {t:'Finir le lycée',ok:['Des journées longues, mais la tête bien faite.',{axe:{5:7},coach:-3}]},
  {t:'Tout miser sur le foot',ok:['Tu progresses à vue d’œil. Ta mère se tait.',{axe:{0:2.5,2:2.5,3:2.5},suite:['regret',5]}]}]},
 regret:{suite:true,qui:'Famille',titre:'Et après ?',
  texte:()=>'Ton frère monte une société et te demande de l’aider à lire les contrats. Tu n’y comprends rien.',choix:[
  {t:'Reprendre des cours du soir',ok:['Tu rames, puis tu y prends goût.',{axe:{5:6},mois:-1}]},
  {t:'Laisser mon agent gérer',ok:['Il s’en charge. Et se sert au passage.',{agent:8,mois:-4}]}]},
 agent:{qui:'Agent',titre:'Un agent plus puissant',une:true,poids:1.2,si:s=>s.fame>14&&h.age(s)>=19,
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
 pret:{qui:'Directeur sportif',titre:'Un prêt en janvier',phase:0,delai:2,poids:6,si:(s,c)=>{if(s.pret||h.age(s)>21||h.age(s)<17||c.part>.33||s.contrat.fin<=s.an+1)return false;return c.pretClub=loanClub(s)},
  texte:c=>`Tu ne joues pas assez. ${nom(c.pretClub)} te prend jusqu’en juin et t’y promet du temps de jeu.`,choix:[
  {t:'Partir en prêt',ok:[(s,c)=>`Valise faite. ${nom(c.pretClub)} t’attend dimanche.`,{pret:1}]},
  {t:'Rester me battre',ok:['L’entraîneur apprécie le caractère. La place reste à gagner.',{coach:9,axe:{5:2}}]}]},
 banc:{qui:'Journaliste',titre:'Encore remplaçant',delai:4,si:(s,c)=>c.part<.45&&h.age(s)>=18,
  texte:c=>`Trois matches sans entrer. ${c.rival} joue tout. Vous comprenez les choix de votre entraîneur ?`,choix:[
  {t:'« Je mérite de jouer »',p:s=>.35+s.rel.fans/250,risque:'Mis à l’écart',ok:['Les supporters scandent ton nom. Il te relance.',{fans:10,promesse:4}],ko:['Il n’a pas aimé. Du tout.',{coach:-16,fans:5}]},
  {t:'« Je travaille »',ok:['Une réponse sage. L’entraîneur l’a lue.',{coach:8}]},
  {t:'Aller lui parler en privé',p:s=>.4+h.axis(s,5)/400,risque:'Il se braque',ok:['Il t’explique ce qui manque, et te donne ta chance.',{coach:7,promesse:3}],ko:['« Quand tu seras prêt. » Fin de la discussion.',{coach:-6}]}]},
 rumeur:{qui:'Journaliste',titre:'Un grand club te suit',delai:3,si:(s,c)=>c.gros&&s.fame>10&&!s.pret,
  texte:c=>`On vous annonce à ${nom(c.gros)}. Vous confirmez ?`,choix:[
  {t:'Laisser planer le doute',ok:['Ton agent se frotte les mains. Les tribunes, moins.',{agent:10,fame:4,fans:-10}]},
  {t:'Jurer fidélité',ok:['On te chante. On s’en souviendra si tu pars.',{fans:14,agent:-6}]},
  {t:'Ne rien dire',ok:['La rumeur s’éteint.',{coach:4}]}]},
 brassard:{qui:'Entraîneur',titre:'Le brassard',une:true,poids:2,si:(s,c)=>c.part>.7&&h.age(s)>=22&&s.rel.vest>=48,
  texte:()=>'Le capitaine s’en va. Le groupe t’écoute. Je te donne le brassard ?',choix:[
  {t:'Le porter',ok:['Premier discours, voix qui tremble. Puis on gagne.',{vest:10,coach:8,axe:{5:4},drapeau:'capitaine'}]},
  {t:'Proposer un ancien',ok:[(s,c)=>`${c.ami} le prend, touché. Toi, tu joues libéré.`,{vest:7,axe:{0:2}}]}]},
 genou:{qui:'Médecin',titre:'Le genou',une:true,poids:1.6,si:(s,c)=>h.age(s)>=20&&h.age(s)<=31,
  texte:()=>'Le ménisque est touché. Opérer, c’est trois mois. On peut aussi infiltrer et finir la saison.',choix:[
  {t:'Me faire opérer',ok:['Trois mois à regarder les autres. Le genou est neuf.',{arret:12,frag:-.12}]},
  {t:'Infiltrer et jouer',ok:['Tu serres les dents jusqu’en juin.',{coach:12,fans:6,frag:.1,suite:['cartilage',5]}]}]},
 cartilage:{suite:true,qui:'Médecin',titre:'Le prix du genou',
  texte:()=>'Tu te souviens des infiltrations ? Le cartilage est usé. Il va falloir choisir.',choix:[
  {t:'Jouer moins, durer plus',ok:['Moins de matches, mais encore des années devant toi.',{promesse:-4,usure:-.1,frag:-.08}]},
  {t:'Continuer à fond',ok:['Tu sais ce que ça coûtera.',{coach:6,usure:.3,frag:.12}]}]},
 selection:{qui:'Sélectionneur',titre:'Appel du pays',delai:5,si:s=>s.sel.m>0&&s.sel.m<60,
  texte:c=>`Je te veux pour les deux matches. Ton club dit que tu es fatigué, et ${nom(c.adversaire)} arrive juste après.`,choix:[
  {t:'Rejoindre la sélection',p:()=>.75,risque:'Blessure',ok:['Deux matches pleins sous le maillot du pays.',{fame:5,coach:-6,selection:2}],ko:['Tu reviens avec la cuisse bandée.',{coach:-12,arret:5}]},
  {t:'Me reposer',ok:['Ton club te remercie. Le sélectionneur note.',{coach:10,fame:-3}]}]},
 conseil:{qui:'Coéquipier',titre:'Un gamin te regarde',une:true,poids:1.3,si:s=>h.age(s)>=22&&h.age(s)<=30,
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
 marque:{qui:'Agent',titre:'Les crampons',une:true,si:s=>s.fame>12&&h.age(s)<=26,
  texte:()=>'Une marque t’offre un gros chèque pour dix ans. Une autre, presque rien, mais une prime si tu exploses.',choix:[
  {t:'Prendre le chèque',ok:['L’argent tombe tout de suite.',{mois:14}]},
  {t:'Parier sur moi',ok:['Tu signes pour une promesse.',{suite:['pari',5]}]}]},
 pari:{suite:true,qui:'Agent',titre:'Le pari des crampons',
  texte:()=>'Cinq ans déjà. La marque refait les comptes de ta prime.',choix:[
  {t:'Ouvrir l’enveloppe',p:s=>(h.level(s)-105)/45,risque:'Presque rien',ok:['Le gros lot. Ton propre modèle, à ton nom.',{mois:26,fame:8}],ko:['Une paire gratuite et une poignée de main.',{mois:1}]}]},
 crise:{qui:'Président',titre:'Les caisses sont vides',delai:8,poids:.8,si:s=>h.strength(s,s.club)<130&&!s.pret&&h.age(s)>=20,
  texte:c=>`${c.club} risque la relégation administrative. Je demande aux cadres de baisser leur salaire de 30 %.`,choix:[
  {t:'Accepter la baisse',ok:['Le club est sauvé. La ville sait à qui elle le doit.',{paie:.7,fans:20,vest:8}]},
  {t:'Refuser',ok:['C’est ton droit. On te le fait sentir.',{fans:-14,vest:-6}]}]},
 kine:{qui:'Coéquipier',titre:'Investir dans son corps',une:true,poids:1.5,si:s=>h.age(s)>=24&&h.age(s)<=31,
  texte:c=>`${c.ami}, 36 ans, joue encore. Son secret : un kiné et un cuisinier à plein temps, hors de prix.`,choix:[
  {t:'Payer le même suivi',ok:['Réveil à 6 h, légumes vapeur. Ton corps dira merci.',{mois:-8,frag:-.1,usure:-.28}]},
  {t:'Garder mon argent',ok:['Tu te sens très bien comme ça. Pour l’instant.',{vest:2,usure:.08}]}]},
 ancien:{qui:'Coéquipier',titre:'But contre ton ancien club',match:c=>c.ancien,delai:3,poids:2.5,si:(s,c)=>field(s)&&c.ancien&&c.part>.35,
  texte:c=>`Tu marques à ${nom(c.ancien)}, chez toi, là où tu as grandi. Tout le stade te fixe.`,choix:[
  {t:'Célébrer',ok:['Glissade au poteau de corner. Tes supporters sont fous.',{fans:12,fame:3,but:1,vest:3}]},
  {t:'Lever les mains',ok:['Les deux tribunes applaudissent.',{fame:5,fans:-3,but:1}]}]},
 nouveau:{qui:'Président',titre:'Un nouvel entraîneur',delai:4,phase:0,poids:1.2,si:s=>h.age(s)>=18,
  texte:()=>'L’entraîneur est limogé ce matin. Le nouveau veut un pressing très haut. Il te demande ce que tu en penses.',choix:[
  {t:'Me fondre dans son projet',ok:['Tu cours plus que jamais. Tout repart de zéro.',{coachNeuf:1,coach:10,axe:{3:2.5}}]},
  {t:'Dire ce que je pense',p:s=>.35+h.axis(s,5)/350,risque:'Mauvais départ',ok:['Il aime les joueurs francs. Il change même un détail.',{coachNeuf:1,coach:17,vest:5}],ko:['« Merci pour ton avis. » Tu commences sur le banc.',{coachNeuf:1,coach:-13}]}]},
 fronde:{qui:'Vestiaire',titre:'La fronde',delai:6,si:(s,c)=>c.part>.45&&h.age(s)>=21,
  texte:c=>`${c.ami} et les cadres veulent la tête de l’entraîneur. Il leur faut ta voix.`,choix:[
  {t:'Les suivre',p:()=>.55,risque:'Il reste',ok:['Il fait ses cartons lundi. Un autre arrive.',{vest:14,coachNeuf:1}],ko:['Le président le garde. Il a la liste des noms.',{vest:10,coach:-22}]},
  {t:'Défendre l’entraîneur',ok:['Il le saura. Le vestiaire aussi.',{coach:16,vest:-14}]},
  {t:'Rester en dehors',ok:['Personne n’est content, personne ne t’en veut.',{vest:-3,coach:-2}]}]},
 restaurant:{qui:'Coéquipier',titre:'Une affaire en or',une:true,si:s=>h.age(s)>=23&&s.contrat.salaire>8000,
  texte:c=>`${c.ami} ouvre un restaurant et cherche un associé. Il jure que tu doubles ta mise en trois ans.`,choix:[
  {t:'Investir gros',ok:['Tu signes sur un coin de table.',{mois:-10,vest:6,suite:['addition',3]}]},
  {t:'Décliner gentiment',ok:['Il comprend. Il te gardera une table.',{}]}]},
 addition:{suite:true,qui:'Coéquipier',titre:'L’addition',
  texte:c=>`${c.ami} t’appelle à propos du restaurant.`,choix:[
  {t:'L’écouter',p:()=>.45,risque:'Faillite',ok:['Complet tous les soirs. Il te rachète ta part au triple.',{mois:28}],ko:['Il a tout perdu. Il s’excuse longtemps.',{vest:-4}]}]},
 loin:{qui:'Famille',titre:'Loin de la maison',delai:6,poids:3,si:s=>h.country(s)!==h.start(s)&&s.saisons.at(-1)?.club!==s.club,
  texte:()=>'Nouveau pays, appartement vide. Au vestiaire, tu ne comprends pas les blagues.',choix:[
  {t:'Apprendre la langue',ok:['Trois soirs par semaine. En mars, tu fais la première blague.',{vest:12,axe:{5:3},mois:-1}]},
  {t:'Faire venir mes amis',ok:['La maison est pleine. Le vestiaire, lui, reste loin.',{vest:-8,axe:{0:2}}]}]},
 main:{qui:'Arbitre',titre:'« Il t’a touché ? »',match:c=>c.adversaire,delai:6,si:(s,c)=>field(s)&&c.part>.35,
  texte:()=>'Tu es tombé dans la surface. L’arbitre hésite et te pose la question, les yeux dans les yeux.',choix:[
  {t:'« Non, je suis tombé seul »',ok:['Pas de penalty, match nul. L’image fait le tour du monde.',{fame:9,fans:-4,coach:-6}]},
  {t:'« Oui, il y a faute »',p:()=>.6,risque:'La vidéo te trahit',ok:['Penalty, victoire. Personne n’en reparle.',{coach:6,fans:6}],ko:['Le ralenti est cruel. Deux matches de suspension.',{fame:-6,fans:-6,arret:2}]}]},
 cadre:{qui:'Entraîneur',titre:'Moins de matches',delai:3,poids:3,si:(s,c)=>h.age(s)>=32&&c.part>.4,
  texte:()=>'Tu as encore les jambes, mais pas tous les trois jours. Je te propose un match sur deux.',choix:[
  {t:'Accepter de souffler',ok:['Tu choisis tes combats. Le corps suit.',{promesse:-4,usure:-.12,frag:-.06,coach:7}]},
  {t:'Vouloir tout jouer',p:s=>.75-s.frag*.5,risque:'Claquage',ok:['À ton âge, chaque match est une victoire.',{fans:9,coach:-3,usure:.08}],ko:['La cuisse, à la 20e minute.',{arret:8,usure:.1}]}]},
 adieu:{qui:'Président',titre:'Et après le terrain ?',une:true,poids:4,si:s=>h.age(s)>=33&&s.rel.fans>=45,
  texte:c=>`Le jour où tu raccroches, je te veux dans la maison. Commence à passer tes diplômes avec les jeunes de ${c.club}.`,choix:[
  {t:'Passer mes diplômes',ok:['Le mercredi, vingt gamins t’appellent « coach ».',{axe:{5:6},fans:8,fame:4}]},
  {t:'Rester joueur jusqu’au bout',ok:['On verra plus tard. Dimanche, il y a match.',{coach:5,axe:{3:2}}]}]},
};
const loanClub=s=>h.loan(s);
