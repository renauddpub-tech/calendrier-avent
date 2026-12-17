'use strict';
const Town=(()=>{
const P=['#203427','#526e4e','#96ae79','#cddb9f'];
const W=480,H=288,canvas=document.querySelector('#town'),buffer=document.createElement('canvas');
buffer.width=W;buffer.height=H;
let c=buffer.getContext('2d'),signature='',opt={},last=0;
const sites=[[7,16],[16,8]],streets=[[6,14],[10,10],[14,6]];
function xy(i,j){return [240+(i-j)*16,(i+j)*8-8]}
function r(x,y,w,h,k){c.fillStyle=P[k];c.fillRect(Math.round(x),Math.round(y),w,h)}
function noise(i,j,k=0){const h=Math.sin(i*178.71+j*53.73+k*19.491)*47234.131;return h-Math.floor(h)}
function line(x,y,X,Y,k){const n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let a=0;a<=n;a++)r(x+(X-x)*a/(n||1),y+(Y-y)*a/(n||1),1,1,k)}
function poly(points,k){c.beginPath();points.forEach(([x,y],n)=>n?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=P[k];c.fill()}
function tile(x,y,k){poly([[x,y-8],[x+16,y],[x,y+8],[x-16,y]],k)}
function pine(x,y,n){const h=11+Math.floor(n*8);r(x-1,y-4,2,5,0);for(let z=0;z<3;z++){let top=y-h-2+z*4,wd=3+z*2;poly([[x,top-5],[x+wd,top+6],[x,top+8],[x-wd,top+6]],0);poly([[x,top-4],[x,top+5],[x-wd+1,top+5]],1);r(x-1,top,1,2,2)}}
function tree(x,y,n){let h=Math.floor(n*4);r(x-1,y-8,3,9,0);r(x,y-5,1,5,1);poly([[x-8,y-9],[x-8,y-15-h],[x-4,y-15-h],[x-4,y-19-h],[x+2,y-19-h],[x+2,y-17-h],[x+6,y-17-h],[x+6,y-14-h],[x+9,y-14-h],[x+9,y-8],[x+5,y-8],[x+5,y-5],[x-4,y-5],[x-4,y-7]],0);r(x-6,y-14-h,5,6,1);r(x-3,y-17-h,6,7,2);r(x+1,y-14-h,4,5,1);r(x-6,y-12-h,4,2,2);r(x-1,y-17-h,3,2,3);r(x+3,y-10,2,2,1)}
function house(x,y,w=12,d=8,h=12,type=0){
const peak=type===1?10:7;
poly([[x-w-2,y-d/2],[x,y-w/2-d/2],[x+d+6,y-d/2+2],[x+3,y+3],[x-w-2,y-d/2+1]],1);
poly([[x-w,y-w/2],[x,y],[x,y-h],[x-w,y-h-w/2]],0);
poly([[x-w+1,y-w/2-1],[x-1,y-2],[x-1,y-h],[x-w+1,y-h-w/2+1]],type===2?2:3);
poly([[x,y],[x+d,y-d/2],[x+d,y-h-d/2],[x,y-h]],0);
poly([[x+1,y-2],[x+d-1,y-d/2-1],[x+d-1,y-h-d/2],[x+1,y-h]],2);
for(let z=3;z<w-1;z+=5){r(x-z-1,y-h+3-z/2,3,4,0);r(x-z-1,y-h+3-z/2,1,2,2);if(h>=17)r(x-z-1,y-7-z/2,3,4,0)}
for(let z=3;z<d-1;z+=4)r(x+z,y-h+2-z/2,2,4,0);
r(x-5,y-7,3,5,0);r(x-4,y-6,1,4,1);
const pitchX=d/2,peakY=y-h-d/4-peak;
poly([[x-w-2,y-h-w/2],[x+1,y-h+1],[x+pitchX+1,peakY],[x-w+pitchX,peakY-w/2]],0);
poly([[x-w,y-h-w/2-1],[x,y-h-1],[x+pitchX,peakY+1],[x-w+pitchX,peakY-w/2+1]],type===2?2:1);
for(let z=2;z<w-1;z+=4){line(x-z+1,y-h-2-z/2,x-z+pitchX-1,peakY+2-z/2,type===2?1:2)}
poly([[x+1,y-h],[x+pitchX,peakY],[x+d+1,y-h-d/2]],0);
poly([[x+3,y-h-2],[x+pitchX,peakY+3],[x+d-1,y-h-d/2-1]],2);
r(x+pitchX,y-h-7,2,2,0);
if(type!==2){let cx=x-w+5,cy=peakY-w/2+2;r(cx,cy-5,3,6,0);r(cx,cy-4,1,4,2);r(cx-1,cy-6,5,2,0)}
}
function hall(x,y){house(x+2,y+2,24,16,19,2);let z=y-26;r(x-6,z-18,9,20,0);r(x-5,z-17,5,17,3);r(x,z-17,2,17,1);poly([[x-9,z-17],[x-2,z-30],[x+6,z-17]],0);poly([[x-7,z-18],[x-2,z-27],[x-2,z-18]],1);r(x-5,z-14,6,6,0);r(x-4,z-13,4,4,3);r(x-2,z-13,1,3,0);r(x-3,z-11,2,1,0);r(x-2,z-34,1,5,0);r(x-1,z-34,5,2,1)}
function mill(x,y,closed){house(x+7,y,26,13,16,2);for(let i=0;i<2;i++){let xx=x-13+i*7,yy=y-25-i*4;r(xx,yy-14,4,19,0);r(xx+1,yy-13,2,15,2);r(xx-1,yy-15,6,2,0);for(let a=0;a<3;a++)r(xx+1,yy-10+4*a,2,1,1)}if(closed)r(x-6,y-5,5,3,1)}
function fence(x,y){for(let z=0;z<=12;z++){r(x-z,y-z/2-3,1,1,1);if(z%4===0)r(x-z,y-z/2-5,1,6,0)}}
function boat(x,y){poly([[x-11,y-2],[x-9,y-5],[x+4,y-2],[x+12,y+2],[x+9,y+5],[x-4,y+2]],0);poly([[x-8,y-4],[x+4,y-1],[x+9,y+2],[x+4,y+2],[x-8,y-1]],2);r(x-1,y-5,5,4,1);r(x,y-6,3,2,3);r(x+2,y-8,1,2,0)}
function channel(i,j){return i+j-(Math.abs(i-j-2)<7?1:0)}
function road(i,j){return [3,9,13,19].includes(i)||[5,11,15,20].includes(j)}
function bridge(x,y){r(x-7,y+16,15,12,0);for(let q=17;q<29;q+=3)r(x-6,y+q,12,2,2);poly([[x-8,y-21],[x+5,y-21],[x+7,y+20],[x-6,y+22]],0);for(let q=-19;q<19;q+=3){r(x-6,y+q,11,2,2);r(x-7,y+q,1,2,3)}r(x-9,y-23,2,42,0);r(x+6,y-22,2,40,0);for(let q=-20;q<20;q+=7){r(x-9,y+q,2,4,1);r(x+6,y+q,2,4,1)}}
function plot(x,y,on){poly([[x-21,y],[x,y-11],[x+21,y],[x,y+11]],on?0:1);poly([[x-18,y],[x,y-9],[x+18,y],[x,y+9]],3);for(let z=-12;z<=12;z+=4){r(x+z,y,2,1,2);r(x+z/2,y+3,1,1,2)}for(let [a,b] of [[-19,0],[19,0],[0,-9],[0,9]]){r(x+a,y+b-4,2,5,0);r(x+a,y+b-4,2,1,3)}}
function wash(x,y,sooty,k){r(x,y-7,1,8,0);r(x+15,y-7,1,8,0);line(x,y-6,x+15,y-6,0);for(let z=0;z<3;z++){let xx=x+2+z*4,drop=(k+z)%2;r(xx,y-5,3,4+drop,sooty?2:3);r(xx+1,y-6,1,1,0);r(xx+1,y-2+drop,2,1,sooty?1:2)}}
function shed(x,y){house(x+2,y,23,11,8,2);for(let z=0;z<4;z++){let cx=x+6+z*4,cy=y+2+z%2*4;r(cx,cy-3,5,4,0);r(cx+1,cy-3,3,2,2);r(cx+2,cy-3,1,3,1)}}
function windmill(x,y){house(x,y,13,9,21,2);let a=x-5,b=y-20;for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){line(a,b,a+u*10,b+v*9,0);for(let k=4;k<=10;k++)r(a+u*k,b+v*(k-1),3,2,3)}r(a-1,b-1,3,3,0)}
function makeBase(){
c=buffer.getContext('2d');r(0,0,W,H,2);
const objects=[];const add=(x,y,fn)=>objects.push({y,fn});
for(let i=-21;i<43;i++)for(let j=-21;j<43;j++){
const [x,y]=xy(i,j);if(x< -28||x>510||y< -12||y>325)continue;
const n=noise(i,j),m=noise(j,i,3),v=channel(i,j),isWater=v>=24&&v<=28;
if(isWater){tile(x,y,1);for(let a=0;a<6;a++){let dx=(noise(i,j,a+4)-.5)*22,dy=(noise(j,i,a+5)-.5)*6;r(x+dx,y+dy,1+Math.floor(noise(i,j,a)*5),1,a%3===0?3:2)}continue}
tile(x,y,2);
if(v===23||v===29){let sign=v===23?1:-1;line(x-16,y,x,y+sign*8,0);line(x,y+sign*8,x+16,y,0);line(x-15,y-sign,x,y+sign*6,3);line(x,y+sign*6,x+15,y-sign,3)}
const center=i+j>8&&i+j<24&&Math.abs(i-j)<18;
if(road(i,j)&&center){tile(x,y,3);for(let a=0;a<6;a++)r(x-7+noise(i,j,a)*14,y-3+noise(j,i,a+2)*6,2,1,2)}
else for(let a=0;a<6;a++){let dx=(noise(i,j,a+2)-.5)*19,dy=(noise(j,i,a+5)-.5)*8;r(x+dx,y+dy,1+(a%2),1,m>.75?3:1)}
const site=sites.findIndex(([a,b])=>Math.abs(a-i)+Math.abs(b-j)<=1);
const street=streets.findIndex(([a,b])=>a===i&&b===j);
if(site!==-1)continue;
if(street!==-1){add(x,y,()=>opt.housing===street?house(x,y+5,21,13,22,2):house(x,y,14,9,13,1));continue}
if(i===3&&j===10){add(x,y,()=>windmill(x,y));continue}
if(i===10&&j===12){add(x,y,()=>shed(x,y));continue}
if((i===8&&j===13)||(i===11&&j===10)||(i===14&&j===7))continue;
if(i===9&&j===8){add(x,y,()=>hall(x,y));continue}
if(i===9&&j===7)continue;
if(road(i,j)&&center){if(n>.86&&v<22)add(x,y,()=>{r(x,y-8,1,9,0);r(x-1,y-10,3,3,0);r(x,y-9,1,1,3)});continue}
if(center&&n>.15){add(x,y,()=>{house(x+1,y+1,11+Math.floor(n*7),8+Math.floor(m*5),9+Math.floor(m*6),m>.7?2:1);if(n>.55)fence(x+2,y+6)});continue}
if((!center&&v<22&&n>.27)||(v>29&&n>.47)||(center&&n<.13)){add(x,y,()=>{(m>.45?tree:pine)(x,y,m);if(n>.8)pine(x+6,y+3,m)});continue}
if(v>29&&i-j>-9&&i-j<5&&n<.43){add(x,y,()=>house(x,y,11,8,7,2));continue}
if(v>29&&n<.5)for(let q=-4;q<=4;q+=2){line(x-7,y+q,x+4,y+q+4,1)}
}
sites.forEach(([i,j],k)=>{let [x,y]=xy(i,j);add(x,y+3,()=>{if(opt.built&&k===opt.factory)mill(x,y,opt.closed);else if(!opt.built)plot(x,y,k===opt.factory)})});
add(224,215,()=>bridge(224,201));add(52,192,()=>boat(52,198));add(344,208,()=>boat(344,204));
objects.sort((a,b)=>a.y-b.y).forEach(obj=>obj.fn());
}
function draw(t){if(t-last<180)return;last=t;const sig=[opt.factory,opt.built,opt.closed,opt.housing].join('/');if(sig!==signature){signature=sig;makeBase()}
c=canvas.getContext('2d');c.drawImage(buffer,0,0);
const k=Math.floor(t/370);for(let [i,j] of [[8,13],[11,10],[14,7]]){const [x,y]=xy(i,j);wash(x-6,y, opt.built&&!opt.closed&&x>xy(...sites[opt.factory])[0],matchMedia('(prefers-reduced-motion: reduce)').matches?0:k)}if(!matchMedia('(prefers-reduced-motion: reduce)').matches){for(let i=0;i<17;i++){let x=(i*57+k)%478,y=198+(i*19)%12;r(x,y,4,1,2)}}
if(opt.built&&(!opt.closed||opt.memory)){const [i,j]=sites[opt.factory],[x,y]=xy(i,j);const phase=matchMedia('(prefers-reduced-motion: reduce)').matches?0:k;for(let q=0;q<44;q++){let f=(q*5+(phase%5))%220,xx=x-11+f,yy=y-43-Math.min(13,f/6)+Math.sin(q*2+phase*.18)*Math.min(11,2+f/14);if(xx>=W)continue;let sz=Math.min(12,2+f/12);for(let h=0;h<sz;h+=2)for(let w=0;w<sz;w+=2)if((h+w+q)%3&&Math.hypot(w-sz/2,h-sz/2)<sz*.55)r(xx+w,yy+h,1+(f<35),1,opt.memory?1:q%4===0?0:1)}}
}
function loop(t){draw(t);requestAnimationFrame(loop)}requestAnimationFrame(loop);
function coords(index,kind){const [i,j]=(kind==='site'?sites:streets)[index];const [x,y]=xy(i,j);return [x/W*100,(y-(kind==='site'?7:15))/H*100]}
return {update(state){opt={...state};draw(last+181)},coords}
})();
