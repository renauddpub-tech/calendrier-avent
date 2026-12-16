'use strict';

const palettes = {
  ufo: {color:'#f5a6bf'},
  op: {color:'#f6f6f0'},
  tube: {color:'#122825'}
};
const themeButtons=document.querySelectorAll('[data-palette]');
const themeKey='jocelyn-art-direction';
const currentURL=new URL(location.href);
function applyPalette(id, remember=false){
  if(!Object.hasOwn(palettes,id))return;
  document.documentElement.dataset.theme=id;
  document.querySelector('meta[name="theme-color"]').content=palettes[id].color;
  for(const button of themeButtons)button.setAttribute('aria-pressed',String(button.dataset.palette===id));
  if(remember){
    try{localStorage.setItem(themeKey,id)}catch{}
    const url=new URL(location.href);
    url.searchParams.set('da',id);
    try{history.replaceState(null,'',url)}catch{}
  }
}
let savedPalette;
try{savedPalette=localStorage.getItem(themeKey)}catch{}
const requested=currentURL.searchParams.get('da');
applyPalette(Object.hasOwn(palettes,requested)?requested:(savedPalette||'ufo'));
for(const button of themeButtons)button.addEventListener('click',()=>applyPalette(button.dataset.palette,true));

const recording=document.getElementById('pulsar-audio');
const period=1.337;
const firstPeak=period*26/125;
const totalBeats=8;
const totalTime=period*totalBeats;
let frame=0;
let starting=false;
let attempt=0;
function audioControl(){
  return '<div class="listening"><button data-do="listen" class="listen" aria-pressed="false"><span class="transport-icon" aria-hidden="true"></span><span class="listen-label">Écouter le pulsar</span></button><span class="listen-legend">CP 1919 · Sonification<br><small>8 impulsions · intervalle de 1,337 s</small></span><span class="beat-count" aria-hidden="true"></span><span class="audio-message" role="status"></span></div>';
}
function setPlaying(yes){
  const button=document.querySelector('[data-do="listen"]');
  if(!button)return;
  button.setAttribute('aria-pressed',String(yes));
  button.querySelector('.listen-label').textContent=yes?'Arrêter l’écoute':'Écouter le pulsar';
  button.closest('.listening').classList.toggle('playing',yes);
}
function tick(){
  const t=recording.currentTime;
  const cursor=document.querySelector('.play-cursor');
  if(cursor){
    const x=Math.min(t/totalTime,1)*1000;
    cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);
    cursor.classList.add('visible');
  }
  const count=document.querySelector('.beat-count');
  if(count){
    const n=Math.max(0,Math.min(totalBeats,Math.floor((t-firstPeak)/period)+1));
    const label=n===0?'·':n+' / '+totalBeats;
    if(count.textContent!==label)count.textContent=label;
  }
  if(!recording.paused&&!recording.ended)frame=requestAnimationFrame(tick);
}
function clearListening(){
  cancelAnimationFrame(frame);
  frame=0;
  document.querySelector('.play-cursor')?.classList.remove('visible');
  const count=document.querySelector('.beat-count');if(count)count.textContent='';
  setPlaying(false);
}
function stopPulsar(){
  attempt++;
  starting=false;
  recording.pause();
  if(recording.readyState>0)recording.currentTime=0;
  clearListening();
}
async function togglePulsar(){
  if(!recording.paused||starting){stopPulsar();return}
  const version=++attempt;
  const message=document.querySelector('.audio-message');
  if(message)message.textContent='';
  if(recording.ended)recording.currentTime=0;
  starting=true;
  try{
    await recording.play();
    if(version!==attempt)return;
    setPlaying(true);tick();
  }catch{
    if(version===attempt&&message)message.textContent='La lecture a été interrompue. Touche Écouter le pulsar pour réessayer.';
  }finally{if(version===attempt)starting=false}
}
recording.addEventListener('ended',clearListening);
recording.addEventListener('pause',clearListening);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPulsar()});
window.addEventListener('pagehide',stopPulsar);
