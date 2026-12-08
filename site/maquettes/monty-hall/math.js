/* THE GREAT GOAT SHOW — probability engine (original code).
 * Standard protocol: uniform prize, knowledgeable host, goat reveal, exchange offered every time.
 * This module is independent of the UI for deterministic tests.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.GoatMath=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function randomIndex(n,rng=Math.random){
    if(!Number.isInteger(n)||n<1)throw new RangeError('Nombre de portes invalide');
    const x=rng();
    if(!(x>=0&&x<1))throw new RangeError('Le générateur doit renvoyer [0,1[');
    return Math.floor(x*n);
  }
  function roundWith(size,car,chosen,rng=Math.random){
    if(!Number.isInteger(size)||size<3||size>10000)throw new RangeError('Taille invalide');
    if(!Number.isInteger(car)||car<0||car>=size||!Number.isInteger(chosen)||chosen<0||chosen>=size)throw new RangeError('Porte invalide');
    // When the initial choice is correct, the host may spare any other goat.
    // Otherwise, the only other unopened door must be the car.
    const goats=[];
    for(let i=0;i<size;i++)if(i!==chosen&&i!==car)goats.push(i);
    const alternative=chosen===car?goats[randomIndex(goats.length,rng)]:car;
    const opened=[];
    for(let i=0;i<size;i++)if(i!==chosen&&i!==alternative)opened.push(i);
    return {size,car,chosen,alternative,opened,stayWins:chosen===car,switchWins:alternative===car};
  }
  function makeRound(size=3,rng=Math.random){
    return roundWith(size,randomIndex(size,rng),randomIndex(size,rng),rng);
  }
  function simulate(count=100,rng=Math.random){
    if(!Number.isInteger(count)||count<1||count>1000000)throw new RangeError('Nombre de manches invalide');
    let stay=0;const outcomes=[];
    for(let i=0;i<count;i++){
      const r=makeRound(3,rng);
      if(r.stayWins)stay++;
      outcomes.push(r.stayWins?0:1); // 0: stay gets car; 1: switch gets car
    }
    return {count,stay,switch:count-stay,outcomes,stayRate:stay/count,switchRate:(count-stay)/count};
  }
  function simulateRandomHost(count=1000,rng=Math.random){
    if(!Number.isInteger(count)||count<1||count>1000000)throw new RangeError('Nombre de manches invalide');
    let spoiled=0,eligible=0,stay=0,switchWins=0;
    for(let i=0;i<count;i++){
      const car=randomIndex(3,rng),chosen=randomIndex(3,rng);
      const others=[0,1,2].filter(x=>x!==chosen);
      const opened=others[randomIndex(2,rng)];
      if(opened===car){spoiled++;continue;}
      const remaining=others.find(x=>x!==opened);
      eligible++;
      if(chosen===car)stay++;
      if(remaining===car)switchWins++;
    }
    return {count,spoiled,eligible,stay,switch:switchWins,
      stayRate:eligible?stay/eligible:null,switchRate:eligible?switchWins/eligible:null};
  }
  return Object.freeze({randomIndex,roundWith,makeRound,simulate,simulateRandomHost});
});
