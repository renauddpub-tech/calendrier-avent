/* LE BUREAU DES DETTES — fictional state model, no network or tracking.
   The game is an illustration of anthropological questions, not a financial simulation.
*/
(function(root,factory){const game=factory();if(typeof module==="object"&&module.exports)module.exports=game;if(root)root.DebtLogic=game;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const cases=[
 {id:"bike",code:"A-010",icon:"🚲",subtitle:"PRÊT ENTRE VOISINS",title:"Le vélo de Sam",
  story:"Sam vous prête son vélo pour le week-end, gratuitement. Vous promettez de le rendre lundi.",
  quote:"« Tu me le rendras lundi, et ce sera parfait. »",
  reactions:{
   open:"Le vélo sera rendu. L'obligation existe, mais aucun montant monétaire n'est fixé. La confiance continue.",
   exchange:"Vous proposez à Sam de lui prêter votre perceuse la prochaine fois. Une réciprocité est convenue, sans prix en euros.",
   priced:"Votre logiciel inscrit 15 € pour le prêt. Sam reçoit une facture qu'il n'avait pas demandée. La relation vient de changer de registre."
  }},
 {id:"moving",code:"M-042",icon:"📦",subtitle:"ENTRAIDE ENTRE AMIS",title:"L'aide au déménagement",
  story:"Lou a passé son samedi à porter vos cartons. Vous aviez seulement dit : « Je te revaudrai ça. »",
  quote:"« La prochaine fois, c'est toi qui portes mon canapé ! »",
  reactions:{
   open:"Lou garde la possibilité de demander un coup de main plus tard. Rien n'est chiffré, mais une attente peut subsister.",
   exchange:"Vous convenez de l'aider lors de son propre déménagement. Cette contrepartie est négociée entre vous.",
   priced:"Lou découvre une facture de 35 €. Un service relationnel devient une somme exacte, éventuellement exigible."
  }},
 {id:"groceries",code:"V-017",icon:"🛒",subtitle:"SOLIDARITÉ DE VOISINAGE",title:"Les courses de Madame D.",
  story:"Malik apporte les courses à une voisine âgée, qui peine à se déplacer.",
  quote:"« Merci, c'est précieux pour moi. »",
  reactions:{
   open:"Malik n'exige rien en retour. C'est l'exemple d'une entraide adaptée au besoin, non d'une transaction soldée.",
   exchange:"Vous proposez une réciprocité. Mais les situations sont inégales : attendre le même service en retour peut être inadapté.",
   priced:"Le Bureau établit une facture. Elle mesure un service, mais ignore pourquoi Malik était venu aider."
  }}
];
const actions=[
 {id:"open",title:"LAISSER LA RELATION OUVERTE",subtitle:"Aucun montant, aucune échéance. Une attente peut subsister.",quantified:false,invoice:false},
 {id:"exchange",title:"CONVENIR D'UNE CONTREPARTIE",subtitle:"Un échange négocié, sans imposer de prix monétaire.",quantified:false,invoice:false},
 {id:"priced",title:"CRÉER UNE DETTE CHIFFRÉE",subtitle:"Montant précis, créance enregistrée au guichet.",quantified:true,invoice:true}
];
const archives=[
 {id:"accounts",glyph:"▦",title:"Tablettes comptables",date:"Fin du IVe millénaire av. n. è.",explanation:"Systèmes de comptes et de gestion attestés en Mésopotamie."},
 {id:"coins",glyph:"◉",title:"Pièces frappées",date:"VIIe siècle av. n. è.",explanation:"Premières pièces attestées en Lydie et en Ionie."},
 {id:"myth",glyph:"↔",title:"Troc universel originel",date:"Aucune date démontrée",explanation:"Hypothèse narrative, pas une étape historique universelle vérifiée."}
];
// Two dated documentary categories, followed by a NON-DATABLE theoretical origin story.
const archiveSlots=[
 {id:"oldest",title:"A · SOURCE DATÉE ANCIENNE",hint:"Premier document archéologique datable",answer:"accounts"},
 {id:"recent",title:"B · SOURCE DATÉE PLUS RÉCENTE",hint:"Autre document datable, plus tardif",answer:"coins"},
 {id:"nondatable",title:"C · RÉCIT NON DATABLE",hint:"Affirmation sans période historique démontrée",answer:"myth"}
];
const expectedArchiveOrder=archiveSlots.map(s=>s.answer);
const ancientOptions=[
 {id:"extend",title:"ACCEPTER UN NOUVEL ÉCHÉANCIER",subtitle:"La dette subsiste, mais le délai change.",
  reaction:"La famille obtient du temps supplémentaire. La dette de 60 mesures demeure dans le registre ; les difficultés peuvent revenir lors de la prochaine récolte."},
 {id:"enforce",title:"FAIRE EXÉCUTER LA CRÉANCE",subtitle:"Appliquer une sanction prévue dans le récit fictif.",
  reaction:"Le pouvoir contraint la famille à céder des ressources ou à travailler pour son créancier. Cet exemple fictif rappelle que les dettes peuvent être liées à des rapports de domination."},
 {id:"remit",title:"PROCLAMER UNE REMISE DE DETTES",subtitle:"Annuler cette créance au nom de la stabilité sociale.",
  reaction:"La créance est effacée dans ce scénario. Certains édits de l'ancienne Mésopotamie ont effectivement remis des catégories particulières de dettes, dans des contextes précis."}
];
const audits=[
 {id:"salt",icon:"🧂",title:"Passe-moi le sel",story:"À table, un ami te demande de lui passer le sel. Il n'attend pas de facture et ne promet rien en retour.",kind:"communism",explain:"Logique d'entraide : un besoin minuscule est satisfait sans calcul d'équivalence. Le terme « communisme » est employé ici au sens anthropologique donné par Graeber, et non comme nom d'un régime politique."},
 {id:"tribute",icon:"👑",title:"Le présent au souverain",story:"Dans une cour fictive, un dignitaire exige un don annuel au nom du rang qu'il occupe, sans proposer une contrepartie équivalente.",kind:"hierarchy",explain:"Logique hiérarchique : les devoirs sont liés au rang et à la coutume, sans exigence d'équivalence entre personnes."},
 {id:"market",icon:"🥖",title:"Deux pains contre huit unités",story:"Un boulanger et son client conviennent du prix de deux pains. Le paiement clôt la transaction, sauf autre engagement.",kind:"exchange",explain:"Logique d'échange : les parties établissent une équivalence convenue, qui permet de considérer l'opération comme réglée."}
];
const morals=[
 {id:"communism",label:"ENTRAIDE SELON LES BESOINS",subtitle:"Communisme au sens de Graeber"},
 {id:"hierarchy",label:"HIÉRARCHIE",subtitle:"Le rang et les obligations inégales"},
 {id:"exchange",label:"ÉCHANGE",subtitle:"L'équivalence et la contrepartie"}
];
const endings=[
 {id:"invoice",title:"FACTURER UNE NUIT D'ACCOMPAGNEMENT",subtitle:"Transformer le geste en somme due.",
  response:"Une créance apparaît à l'écran. Le montant peut maintenant être réclamé, contesté ou cédé selon les conditions retenues. Ce choix exprime une logique de quantification : il ne révèle pas ce que valait humainement la présence de ce proche.",
  extraQuantified:1,extraInvoice:1},
 {id:"reciprocity",title:"CONVENIR D'UNE AIDE EN RETOUR",subtitle:"Laisser les personnes décider ensemble.",
  response:"Les deux proches conviennent éventuellement d'une aide future. Le retour reste négocié : il n'existe pas de prix universel d'une nuit passée auprès de quelqu'un.",
  extraQuantified:0,extraInvoice:0},
 {id:"gift",title:"N'EXIGER AUCUN REMBOURSEMENT",subtitle:"Reconnaître le geste sans le convertir.",
  response:"Le proche dit qu'il était simplement là parce qu'on avait besoin de lui. Aucune somme ne solde le service. La relation demeure, avec son histoire et ses attentes possibles.",
  extraQuantified:0,extraInvoice:0}
];
function get(collection,id){return collection.find(x=>x.id===id)||null;}
function caseOutcome(caseId,actionId){
 const c=get(cases,caseId),a=get(actions,actionId);
 if(!c||!a)throw new Error("Dossier ou action inconnu");
 return {id:caseId,action:actionId,quantified:Number(a.quantified),invoice:Number(a.invoice),reaction:c.reactions[actionId]};
}
function calculateReceipt({amount=35,deadline=true,fee=false,transfer=false}={}){
 if(!Number.isFinite(amount)||amount<0||amount>90||amount%5!==0)throw new RangeError("Montant fictif invalide");
 const extra=amount>0&&fee?10:0;
 const total=amount+extra;
 return {amount,extra,total,deadline:Boolean(deadline)&&total>0,transfer:Boolean(transfer)&&total>0,
   invoice:total>0?1:0,quantified:total>0?1:0,
   explanation:total===0?"Montant nul : aucune dette monétaire n'est créée. Une relation peut néanmoins continuer.": "Une obligation est désormais chiffrée. Son caractère exigible ou transférable dépend de règles et de conventions qui ne sont pas simulées ici."};
}
function checkTimeline(ids){
 if(!Array.isArray(ids)||ids.length!==3||new Set(ids).size!==3||ids.some(x=>!get(archives,x)))throw new Error("Chronologie invalide");
 return ids.every((id,i)=>id===expectedArchiveOrder[i]);
}
function auditOutcome(auditId,moralId){
 const a=get(audits,auditId),m=get(morals,moralId);
 if(!a||!m)throw new Error("Situation ou principe inconnu");
 return {id:auditId,selection:moralId,match:a.kind===moralId,correct:a.kind,explanation:a.explain};
}
function report(caseOutcomes,receipt,endingId){
 const end=get(endings,endingId);if(!end)throw new Error("Fin inconnue");
 if(!Array.isArray(caseOutcomes))throw new Error("Dossiers invalides");
 const quantified=caseOutcomes.reduce((sum,c)=>sum+c.quantified,0)+(receipt?receipt.quantified:0)+end.extraQuantified;
 const invoices=caseOutcomes.reduce((sum,c)=>sum+c.invoice,0)+(receipt?receipt.invoice:0)+end.extraInvoice;
 return {quantified,invoices,ending:end,summary:"Les chiffres décrivent vos décisions de jeu, pas la valeur de ces relations. Graeber invite à distinguer dette, obligation et rapport de pouvoir."};
}
return Object.freeze({cases,actions,archives,archiveSlots,expectedArchiveOrder,ancientOptions,audits,morals,endings,caseOutcome,calculateReceipt,checkTimeline,auditOutcome,report});
});
