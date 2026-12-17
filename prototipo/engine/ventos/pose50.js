'use strict';
// Esqueleto próprio do editor. A projeção conserva a profundidade nos encaixes
// e deixa o deslocamento da raiz sob responsabilidade do mapa.
(()=>{
 const dirs=Object.freeze(['right','downright','down','downleft','left','upleft','up','upright']);
 const actions=Object.freeze({idle:12,walk:20,run:16,gesture:16,wave:16,interact:12,attack:16,guard:12,cast:18,bow:16});
 const frames=action=>{
   if(!Object.hasOwn(actions,action))throw Error('Ação desconhecida.');
   return actions[action];
 };
 const rootStep=()=>[0,0];
 const tau=Math.PI*2;
 const inteiro=v=>Math.round(v)||0;
 const sentido=v=>Math.abs(v)<1e-9?0:v;
 function pose(opt={},quadro=0){
   const action=opt.action||'idle',i=dirs.indexOf(opt.dir||'down'),n=frames(action);
   if(i<0||!Number.isInteger(quadro)||quadro<0||quadro>=n)throw Error('Direção ou quadro inválido.');
   const dx=sentido(Math.cos(i*tau/8)),dy=sentido(Math.sin(i*tau/8));
   // u mede a lateral anatômica, v o avanço, h a altura acima do chão.
   function projetar(u,v,h){
     const z=u*dx+v*dy;
     return [inteiro(v*dx-u*dy),inteiro(.32*z-h),z];
   }
   const fase=quadro/n,phase=tau*fase,run=action==='run',walk=action==='walk'||run;
   const step=walk?Math.cos(phase):0;
   const apoio=walk?Math.abs(Math.sin(phase)):0;
   const respiracao=walk?0:Math.sin(phase);
   const impulso=Math.sin(Math.PI*quadro/(n-1))**2;
   const cut=action==='attack',bow=action==='bow',highGuard=action==='guard';
   const gesto=action==='wave'||action==='gesture'||opt.gesture;
   const uso=action==='interact'||action==='cast';
   const giro=walk?step*1.6:cut?3*impulso:0;
   const altura=22+apoio*(run?3:1.7)-(uso||cut?3*impulso:0);
   const balanco=walk?-Math.sin(phase):0;
   const inclinar=run?5:walk?2:uso||cut?4*impulso:0;
   const hip=projetar(balanco,0,altura);
   const chest=projetar(balanco*.5,inclinar,altura+13+respiracao*.8);
   const head=projetar(balanco*.5,inclinar+1,altura+28+respiracao);
   const limbs=[-1,1].map(s=>{
     // Uma metade do ciclo desliza para trás na velocidade da passada.
     // Na outra a sola se ergue e volta à frente em arco.
     const t=(fase+(s===1?.5:0))%1,retorno=t>.5;
     const avance=walk?(run?11:7)*(retorno?-Math.cos((t-.5)*tau):1-4*t):0;
     const erguer=walk&&retorno?(run?8:5)*Math.sin((t-.5)*tau):0;
     const thigh=projetar(balanco+s*4,s*giro*.5,altura);
     const knee=projetar(s*4+balanco*.5,avance*.5+1+erguer*.8,altura*.5+erguer*.65);
     const foot=projetar(s*4.5,avance,erguer);
     const shoulder=projetar(balanco*.5+s*8,inclinar-s*giro,altura+13+respiracao*.8);
     let u=s*10,v=inclinar+2-avance,h=altura-3+Math.abs(avance)*.27;
     if(opt.inHand&&s===1){v+=5;h+=4}
     if(gesto&&s===1){u+=impulso*(4+Math.sin(phase*2)*4);v+=impulso*5;h+=impulso*28}
     if(uso){u-=s*impulso*5;v+=impulso*14;h+=(action==='cast'?16:6)*impulso}
     if(cut&&s===1){u-=impulso*8;v+=impulso*12;h+=impulso*15}
     if(highGuard){v+=9;h+=13;u*=.65}
     if(bow){v=s<0?17:7;u=s<0?-4:5;h=altura+13}
     const elbow=projetar(s*11,(v+inclinar)*.5-2,(altura+10+h)*.5-2);
     const hand=projetar(u,v,h);
     return {s,shoulder,elbow,hand,thigh,knee,foot,near:s*dx>0,roll:erguer>2?-1:0};
   });
   const angle=cut?-1.3+2.5*fase:-.65;
   const blade=[dx*Math.cos(angle),Math.sin(angle)+dy*Math.cos(angle)*.32,dy*Math.cos(angle)];
   return {i,dx,dy,phase,step,walk,back:dy<0,limbs,hip,chest,head,blade,bow,cut,highGuard,overhead:cut&&fase<.35,
     buckler:opt.shield?{center:[...limbs[0].hand]}:null};
 }
 const api={dirs,actions,frames,rootStep,pose};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Piloto=api;
})();
