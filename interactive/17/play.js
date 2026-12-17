'use strict';
const $=s=>document.querySelector(s);
const locations=['Quai du Saule','Quai des Ormes'],areas=['Rue des Saules','Place du Marché','Rue des Tisserands'];
const years=['1850','1850','1880','1970','1970'];
const chapters=['Implantation','Mise en chauffe','Logements','Fermeture','Contre-épreuve'];
const defaults=()=>({step:0,factory:0,street:0,housing:null,family:0,memory:false,variant:0,alt:false});
let g=defaults(),sound=false,ctx;
const shapes={
 sound:['000001000000','000011001000','011111000100','011111010010','011111010010','011111000100','000011001000','000001000000'],
 mute:['000001000000','000011000000','011111010010','011111001100','011111001100','011111010010','000011000000','000001000000'],
 book:['111110111110','100011100010','101011101010','101011101010','100011100010','100011100010','111110111110','000001000000'],
 map:['010001000010','111011101110','101110111010','101010101010','101010101010','101110111010','111011101110','010001000010'],
 flag:['001111100000','001001111100','001111100000','001000000000','001000000000','001000000000','011100000000'],
 hammer:['000111100000','001111110000','000011111000','000110011100','001100001000','011000000000','110000000000'],
 play:['001000000','001100000','001110000','001111000','001110000','001100000','001000000'],
 arrows:['000001000000','011111100000','000001000000','000000000000','000010000000','000111111110','000010000000']
};
function icon(kind){const rows=shapes[kind];return '<svg class="icon" aria-hidden="true" viewBox="0 0 12 10" fill="currentColor" shape-rendering="crispEdges">'+rows.map((row,y)=>[...row].map((n,x)=>n==='1'?'<rect x="'+x+'" y="'+(y+1)+'" width="1" height="1"/>':'').join('')).join('')+'</svg>'}
$('#mapIcon').innerHTML=icon('map');$('#flagIcon').innerHTML=icon('flag');$('#bookIcon').innerHTML=icon('book');
function portrait(person){const c=$('#portrait').getContext('2d');const colors=['#203427','#526e4e','#96ae79','#cddb9f'];c.fillStyle=colors[2];c.fillRect(0,0,38,38);for(let y=1;y<38;y+=3)for(let x=(y%2);x<38;x+=4){c.fillStyle=colors[3];c.fillRect(x,y,1,1)}
const data=[
'        000000        ','      0011111100      ','     001122222110     ','    01122333322110    ','   0111222222222110   ','   00000000000000000  ','   000112222211100    ','   001333333322100    ','   003333333332100    ','   003300333003100    ','   013303333033100    ','   033333323332130    ','    0333322233210     ','    003333333210      ','     00330033210      ','      003333210       ','      003222210       ','    0011222211100     ','  00111331113311100   ',' 0111111311311111110  ','011101110331110111110 ','011101111011110111110 ','011111111011111111110 ','0000000000000000000000'];
data.forEach((row,y)=>[...row].forEach((n,x)=>{if(n===' ')return;c.fillStyle=colors[Number(n)];c.fillRect(3+Math.round(x*1.48),2+Math.round(y*1.5),2,2)}));
if(person===1){c.fillStyle=colors[0];c.fillRect(12,21,6,2);c.fillRect(19,21,6,2)}}
function beep(freq=230,duration=.08){if(!sound||!ctx)return;let o=ctx.createOscillator(),gain=ctx.createGain();o.type='square';o.frequency.value=freq;gain.gain.setValueAtTime(.016,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);o.connect(gain);gain.connect(ctx.destination);o.start();o.stop(ctx.currentTime+duration)}
function soundLabel(){ $('#soundIcon').innerHTML=icon(sound?'sound':'mute');$('#soundText').textContent=sound?'Son activé':'Son coupé';$('#audio').setAttribute('aria-pressed',String(sound))}
$('#audio').onclick=async()=>{if(!sound){try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();await ctx.resume();sound=true}catch{sound=false}}else sound=false;soundLabel();beep(330)};soundLabel();
setInterval(()=>{if(!document.hidden&&g.step>0&&g.step<3)beep(58,.06)},850);
function sim(f,h,s){const dx=[112,240,368][s]-[96,368][f];
const smoke=dx<0?1:dx<80?6:dx<185?5:3;
const rent=[11,12,10][s]-(smoke>=5?4:smoke>=3?2:0);
return {smoke,rent:h===s?6:rent,walk:3+Math.round(Math.abs(dx)/13)}}
function stats(f,h,s){const a=sim(f,h,s);return '<dl class="stats"><dt>Loyer / semaine</dt><dd>'+a.rent+' pièces</dd><dt>Trajet à pied</dt><dd>'+a.walk+' min</dd><dt>Jours de fumée / 7</dt><dd>'+a.smoke+'</dd></dl>'}
function eff(){return {factory:g.step===4&&g.alt&&g.variant===0?1-g.factory:g.factory,housing:g.step===4&&g.alt&&g.variant===1?(g.housing+1)%3:g.housing}}
function choice(idx,label,selected,detail='',letters='ABC'){return '<button class="option" data-pick="'+idx+'" aria-pressed="'+(idx===selected)+'"><span class="key">'+letters[idx]+'</span><span class="optName">'+label+(detail?'<span class="optDetail">'+detail+'</span>':'')+'</span><span class="tick" aria-hidden="true">'+(idx===selected?'✓':'')+'</span></button>'}
function next(label,sym='play'){return '<button class="primary" data-next>'+icon(sym)+label+'</button>'}
function write(t,p,body){$('#panel').innerHTML='<h2>'+t+'</h2><p>'+p+'</p>'+body}
function markers(){
let kind=g.step===0?'site':'street',names=kind==='site'?locations:areas;
$('#markers').innerHTML=names.map((name,i)=>{let [x,y]=Town.coords(i,kind),sel=kind==='site'?g.factory:g.street;return '<button class="marker '+(i===sel?'active':'')+'" aria-pressed="'+(i===sel)+'" title="'+name+'" aria-label="'+name+'" data-pick="'+i+'" style="left:'+x+'%;top:'+y+'%">'+(kind==='site'?'AB'[i]:String(i+1))+'</button>'}).join('');
$('#stageMap').setAttribute('aria-label',kind==='site'?'Sélection des deux terrains':'Inspection des trois quartiers')}

function render(){
const {factory:f,housing:h}=eff();
$('#year').textContent=years[g.step];$('#stepName').textContent='CHAPITRE 0'+(g.step+1)+' / 05';$('#bars').innerHTML=chapters.map((_,i)=>'<i class="'+(i<=g.step?'on':'')+'"></i>').join('');
$('#tracks').innerHTML=chapters.map((name,i)=>(i?'<span class="rail"></span>':'')+'<span title="'+name+'" class="node '+(i<=g.step?'active':'')+'"></span>').join('');
const fam=g.step===2, person=fam?(g.family?'Abel Martin':'Louise Perrin'):'Alma Rivet';
$('#person').textContent=person;$('#role').textContent=fam?(g.family?'Contremaître · 12 pièces':'Fileuse · 7 pièces'):'Ingénieure de la ville';portrait(fam&&g.family?1:0);
$('#legendPlot').innerHTML=g.step===0?'<i class="sw plot"></i>Terrain à bâtir':'<i class="sw plot"></i>Quartier à visiter';
if(g.step===0){write('Où bâtir la filature ?','Deux terrains longent le canal. Le vent souffle vers l’est. Choisissez votre quai.', '<div class="opts">'+locations.map((n,i)=>choice(i,n,g.factory,i?'À l’est du bourg':'À l’ouest du bourg')).join('')+'</div>'+next('Construire ici','hammer'))}
if(g.step===1){write('La chaudière s’allume.','Sous le vent, les draps se couvrent de suie. Touchez les rues numérotées pour comparer les loyers.',
'<div class="hint">'+(g.street+1)+' · '+areas[g.street]+'</div>'+stats(f,null,g.street)+next('Rencontrer les familles'))}
if(g.step===2){let budget=g.family?12:7,price=sim(f,null,g.street).rent;
write('Où se loger ?','Visitez les rues avec chaque famille, puis choisissez où construire un immeuble à loyer modéré.',
'<div class="family"><button data-family="0" aria-pressed="'+(!g.family)+'">Louise · 7 pièces</button><button data-family="1" aria-pressed="'+!!g.family+'">Abel · 12 pièces</button></div><div class="hint">'+areas[g.street]+' · '+price+' pièces par semaine.<br>'+(price>budget?'Il manque '+(price-budget)+' pièce'+(price-budget>1?'s':'')+' à '+(g.family?'Abel':'Louise')+'.':'Ce loyer est accessible à '+(g.family?'Abel':'Louise')+'.')+'<br>Avec l’immeuble municipal : 6 pièces.</div>'+next('Bâtir dans cette rue','hammer'))}
if(g.step===3){let current=sim(f,h,g.street);write('La filature ferme.','En 1970, la cheminée s’éteint. Sélectionnez une rue pour voir ce que la ville a conservé.',
'<button class="switch" data-layer aria-pressed="'+g.memory+'">'+(g.memory?'Masquer les anciennes fumées':'Revoir les fumées de 1850')+'</button><div class="hint">'+areas[g.street]+'<br>Loyer hérité : '+current.rent+' pièces / semaine.'+(g.street===h?' Immeuble municipal.':'')+'</div>'+next('Changer une décision','arrows'))}
if(g.step===4){
let a=sim(g.factory,g.housing,g.street),b=sim(g.variant===0?1-g.factory:g.factory,g.variant===1?(g.housing+1)%3:g.housing,g.street);
write('Et si…','Changez une seule décision. Choisissez une rue sur la carte pour comparer les deux histoires.',
'<div class="nd"><button data-variant="0" aria-pressed="'+(g.variant===0)+'">Déplacer l’usine</button><button data-variant="1" aria-pressed="'+(g.variant===1)+'">Déplacer l’immeuble</button></div><div class="family" style="margin-top:9px"><button data-alt="0" aria-pressed="'+(!g.alt)+'">Votre ville</button><button data-alt="1" aria-pressed="'+g.alt+'">Autre histoire</button></div><div class="hint">'+areas[g.street]+'<br>Votre ville : '+a.smoke+' j de fumée / 7, '+a.rent+' pièces.<br>Variante : '+b.smoke+' j de fumée / 7, '+b.rent+' pièces.</div>'+next('Découvrir les villes réelles'))}
Town.update({factory:f,housing:h,built:g.step>0,closed:g.step>=3,memory:g.step===4||g.memory});markers()
}
function choose(i){if(g.step===0)g.factory=i;else g.street=i;beep(190+i*30);render()}
function advance(){beep(g.step===0?100:320,.12);if(g.step===4){showNotes(true);return}if(g.step===2)g.housing=g.street;if(g.step===0)g.street=0;g.step++;render()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.hasAttribute('data-pick'))choose(+b.dataset.pick);
else if(b.hasAttribute('data-next'))advance();
else if(b.hasAttribute('data-family')){g.family=+b.dataset.family;render()}
else if(b.hasAttribute('data-layer')){g.memory=!g.memory;render()}
else if(b.hasAttribute('data-variant')){g.variant=+b.dataset.variant;g.alt=true;render()}
else if(b.hasAttribute('data-alt')){g.alt=!!+b.dataset.alt;render()}
else if(b.hasAttribute('data-reset')){g=defaults();$('#journal').close();render();window.scrollTo({top:0,behavior:'smooth'})}});
function showNotes(end=false){const records=[
['Manchester','Le vent du sud-ouest exposait davantage les logements situés au nord-est des usines. Les cartes des cheminées et les professions recensées permettent de retrouver cette empreinte.','Heblich, Trew et Zylberberg, 2021','https://doi.org/10.1086/713101'],
['Paris','Sous l’Ancien Régime, des hôtels particuliers s’élèvent déjà à l’ouest, tandis que le travail du meuble se concentre dans le faubourg Saint-Antoine. La division sociale précède les grandes usines.','CNES · Géographie de Paris','https://cnes.fr/geoimage/paris-ville-capitale-ville-mondiale'],
['Marseille','L’extension du port vers la Joliette a renforcé le nord industriel. Des quartiers aisés se concentrent au sud. La répartition sociale prend ici une autre direction.','Insee · Ségrégation résidentielle','https://www.insee.fr/fr/statistiques/8276022']];
$('#journalContent').innerHTML='<h2>'+(end?'Du jeu à la ville':'Le carnet d’Alma')+'</h2><p>'+(end?'Trois villes permettent de relire vos choix.':'Val-des-Forges est une ville fictive. Les loyers, les temps de trajet et les jours de fumée servent à comparer les décisions dans le jeu.')+'</p>'+records.map(([t,d,l,u])=>'<div class="entry"><strong>'+t+'</strong><p>'+d+'</p><a href="'+u+'" target="_blank" rel="noopener">'+l+'</a></div>').join('')+(end?'<p class="subtle">Les valeurs de Val-des-Forges sont simulées.</p>':'')+(g.step>0?'<button class="primary" data-reset>Recommencer la partie</button>':'');
$('#journal').showModal()}
$('#notes').onclick=()=>showNotes();$('#close').onclick=()=>$('#journal').close();$('#journal').addEventListener('click',e=>{if(e.target===$('#journal')){const b=$('#journal').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('#journal').close()}});
document.addEventListener('keydown',e=>{if($('#journal').open||e.altKey||e.ctrlKey||e.metaKey)return;let n=g.step===0?2:3,current=g.step===0?g.factory:g.street;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose((current+(e.key==='ArrowRight'?1:-1)+n)%n)}});
render();
