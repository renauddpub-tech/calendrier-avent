/* GOLDEN — pure fictional compatibility model, not an instrument of sociological classification. */
(function(root,factory){const app=factory();if(typeof module==="object"&&module.exports)module.exports=app;if(root)root.GoldenLogic=app;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const questions=[
  {id:"outing",label:"Un rendez-vous parfait ?",options:[
    {id:"expo",label:"Un musée et un café"},
    {id:"karaoke",label:"Un karaoké jusqu'à 2 h"},
    {id:"stadium",label:"Un match suivi d'un dîner"},
    {id:"walk",label:"Une balade et un film"}]},
  {id:"music",label:"Ta bande-son ?",options:[
    {id:"classical",label:"Un concert classique"},
    {id:"rap",label:"Une soirée rap"},
    {id:"electro",label:"Un festival électro"},
    {id:"throwbacks",label:"Des tubes des années 2000"}]},
  {id:"pleasure",label:"Un petit plaisir ?",options:[
    {id:"reality",label:"La télé-réalité"},
    {id:"arthouse",label:"Le cinéma d'auteur"},
    {id:"fastfood",label:"Un fast-food nocturne"},
    {id:"winegames",label:"Du vin nature et des jeux vidéo"}]}
];
const profiles=[
 {id:"hector",name:"Hector",age:32,bio:"Je collectionne les cartes de musées et les premières impressions ratées. Je connais les vernissages, pas forcément le prix du dîner.",tags:["Musées","Jazz","Films d'auteur"],likes:["expo","classical","arthouse","throwbacks"],social:"Enfant de deux enseignants, il a grandi entouré de livres et de reproductions de tableaux. Il possède de nombreuses références culturelles mais vit aujourd'hui avec un budget serré.",twist:"Il regarde les compétitions de cuisine à la télévision et chante très mal du Céline Dion au karaoké.",chat:"J'adore les comédies populaires. Enfin… surtout les mauvaises, au second degré.",note:"Ressources culturelles et ressources économiques ne se confondent pas."},
 {id:"rox",name:"Rox",age:29,bio:"Karaoké, rap, grandes tablées. J'applaudis même quand tu chantes faux. Surtout quand tu chantes faux.",tags:["Karaoké","Rap","Street food"],likes:["karaoke","rap","fastfood","arthouse"],social:"Sa famille travaillait dans la restauration. Il a découvert la photographie documentaire par un ami et fréquente aujourd'hui régulièrement des expositions.",twist:"Il lit des essais historiques dans le métro. Son dernier coup de cœur ? Une exposition sur la photographie ouvrière.",chat:"Il paraît qu'il faut avoir une opinion sur chaque film. Moi, j'aime aussi regarder un film sans soutenir une thèse.",note:"Les pratiques culturelles traversent les catégories qu'on leur assigne."},
 {id:"malo",name:"Malo",age:31,bio:"Potier le jour, mauvais danseur la nuit. J'ai trois plantes et elles ont toutes un caractère difficile.",tags:["Céramique","Électro","Balades"],likes:["walk","electro","winegames","reality"],social:"Après une formation technique, il a changé de métier et appris la céramique en atelier. Ses goûts se sont construits au fil de rencontres et de mobilités professionnelles.",twist:"Il adore les émissions de compétition de cuisine, qu'il regarde en critiquant les assiettes.",chat:"On appelle mon travail artisanal maintenant. Quand j'avais dix-huit ans, c'était juste 'travailler de ses mains'.",note:"La valeur symbolique d'une pratique varie selon son contexte."},
 {id:"gaspard",name:"Gaspard",age:34,bio:"Entrepreneur en horaires de vacances. Fan de belles voitures et de restaurants sans carte. Je paie le dessert.",tags:["Voyages","Voitures","Cuisine"],likes:["stadium","classical","winegames","fastfood"],social:"Il a hérité d'un réseau d'affaires familial et dispose de ressources économiques élevées. Il fréquente des lieux prestigieux mais ne se passionne pas pour les arts les plus consacrés.",twist:"Son plaisir préféré reste un sandwich mangé sur le capot de sa voiture.",chat:"Je cherche juste les choses simples. Mais il faut quand même que ce soit un endroit bien choisi.",note:"Capital économique et capital culturel n'évoluent pas nécessairement ensemble."},
 {id:"sandro",name:"Sandro",age:28,bio:"Vocal de 4 minutes garanti. En amour, je crois à la communication et aux frites partagées.",tags:["Séries","Amis","Tubes 2000"],likes:["karaoke","throwbacks","reality","electro"],social:"Il a fait des études longues et travaille dans l'édition. Sa pratique quotidienne reste centrée sur des séries populaires, les soirées entre amis et les tubes radiophoniques.",twist:"Il peut commenter pendant des heures le montage d'un film, puis voter avec passion dans une émission de téléréalité.",chat:"Je suis censé avoir honte de ma téléréalité préférée. Mais qui a inventé cette règle ?",note:"Un même individu peut cumuler des goûts dits 'légitimes' et 'populaires'."},
 {id:"billie",name:"Billie",age:30,bio:"Je découvre l'opéra et j'en ressors avec les yeux rouges. Ce soir, j'essaie surtout de ne pas perdre mon bonnet.",tags:["Opéra","Friperies","Romans"],likes:["expo","classical","reality","walk"],social:"Il a grandi dans un environnement où l'opéra n'était pas une pratique familiale. Un collègue lui a offert un billet : il a commencé à y aller régulièrement.",twist:"Il est aussi fan de concours de chant, de baskets fluo et de jeux de cartes.",chat:"J'aime l'opéra, mais je ne sais toujours pas expliquer pourquoi avec les mots qu'on attend de moi.",note:"Les goûts se transforment au fil des rencontres et des apprentissages."},
 {id:"nino",name:"Nino",age:33,bio:"Foot le dimanche, romans le mardi, manette le reste du temps. Parfois tout le même jour.",tags:["Foot","Jeux vidéo","Livres"],likes:["stadium","rap","winegames","arthouse"],social:"Issu d'une famille d'employés, il s'est construit une bibliothèque au fil des années. Ses loisirs sportifs et vidéoludiques coexistent avec un goût affirmé pour la littérature.",twist:"Il écrit des nouvelles dans son téléphone pendant les mi-temps.",chat:"Je ne comprends pas pourquoi on s'étonne que je lise. On peut aimer le foot ET les romans, non ?",note:"Un profil individuel dépasse souvent les oppositions culturelles simplistes."},
 {id:"alban",name:"Alban",age:30,bio:"Je photographie les portes qui n'intéressent personne. Je promets de ne pas parler de focale au premier verre.",tags:["Photographie","Musées","Randos"],likes:["walk","arthouse","electro","fastfood"],social:"Il a découvert les musées pendant ses études, grâce à des amis. Il garde des liens forts avec des pratiques plus anciennes, entre randonnées et repas familiaux.",twist:"Il prend des photos de monuments le jour et adore manger des nuggets devant un film catastrophe le soir.",chat:"J'adore les films d'auteur. Et les films où les immeubles explosent. Je ne vois pas ce qu'il faudrait choisir.",note:"La socialisation est plurielle ; les goûts peuvent être dissonants."}
];
function choicesValid(choices){return questions.every(q=>q.options.some(o=>o.id===choices[q.id]));}
function overlap(choices,p){return Object.values(choices).filter(v=>p.likes.includes(v)).length;}
function returnsLike(choices,p){if(!choicesValid(choices))return false;const score=overlap(choices,p);return score>=2||(score===1&&(p.id==="sandro"||p.id==="alban"||p.id==="malo"));}
function summarize(choices,decisions){if(!choicesValid(choices))throw new Error("Choix de profil incomplets");
 const results=decisions.map(d=>{const p=profiles.find(x=>x.id===d.id);if(!p)throw new Error("Profil inconnu "+d.id);return {...d,score:overlap(choices,p),mutual:Boolean(d.like&&returnsLike(choices,p))};});
 const liked=results.filter(d=>d.like),mutual=results.filter(d=>d.mutual),passed=results.filter(d=>!d.like);
 return {liked,mutual,passed,results};
}
function revealIds(result){const all=[...(result.liked||[]).map(d=>d.id),...(result.passed||[]).map(d=>d.id)];
return [...new Set(all)].slice(0,3);}
return Object.freeze({questions,profiles,choicesValid,overlap,returnsLike,summarize,revealIds});
});
