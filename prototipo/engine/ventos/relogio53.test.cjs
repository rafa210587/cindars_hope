'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./motor'),R=require('./moldura53'),A=require('./ambiente50');
const p=require('./provas51/cindar50.json'),original=require('./evidencia/51-partida-town.json');
const turno={tipo:'tempo53',minutos:5};
test('Relógio · ritmos de superfície e da mina',()=>{
 for(const [ritmo,duracoes] of [['passos',[0,0]],['normal',[120,180]],['relaxado',[240,420]]]){
   const projeto={moldura53:{ritmo,subsolo:'cave'}};
   assert.deepEqual(['farm','cave'].map(mapa=>12*R.intervalo(projeto,{mapa})),duracoes);
 }
});
test('Relógio · restauração, meia-noite e replay do dia seguinte',()=>{
 const inicio=M.origem51(p,{...original,hour:23+55/60}),s=M.retomar(p,[inicio]);
 assert.equal(R.leitura(p,s).hora,'23h55');
 M.agir(p,s,turno);
 assert.equal(R.leitura(p,s).hora,'00h00');assert.equal(s.dia,original.day+1);
 for(let i=0;i<8;i++)M.agir(p,s,{tipo:'tempo53',minutos:60});
 assert.equal(s.dia,original.day+1);assert.equal(R.leitura(p,s).hora,'08h00');
 assert.deepEqual(s,M.retomar(p,[inicio,turno,...Array(8).fill({tipo:'tempo53',minutos:60})]));
});
test('Relógio · rejeita valores inválidos sem avançar o tempo',()=>{
 const s=M.iniciar(p),copia=structuredClone(s);
 for(const hour of [-1,24,'8',NaN])assert.throws(()=>M.origem51(p,{...original,hour}));
 for(const minutos of [0,1,-5,120,1.5])assert.throws(()=>M.agir(p,s,{tipo:'tempo53',minutos}));
 assert.deepEqual(s,copia);
});
test('Relógio · as estações da paisagem e da moldura viram juntas',()=>{
 for(const mapa of ['farm','town','south']){
   const a=p.ambiente50[mapa];assert.equal(a.luz53,true);
   for(const [i,estacao] of ['primavera','verao','outono','inverno','primavera'].entries()){
     const s={dia:1+i*28,mapa};assert.equal(A.tempo(a,s).estacao,estacao);
     assert.equal(R.leitura(p,s).data,'Dia 1 de '+p.moldura53.estacoes.split('|')[i%4]);
   }
 }
});
test('Mina · clique na câmera ampla e no minimapa em duas dimensões',()=>{
 const {celula}=require('./mapamina52'),q={w:96,h:64,pos:96*32+48};
 for(const [width,height] of [[560,320],[840,480]]){
   const cv={width,height,dataset:{imersao:'sim'}};
   assert.equal(celula(q,width/2,height*.54,cv),q.pos);
   const x=width-153+.75,y=height-132+.75;
   assert.notEqual(celula(q,x,y,cv),0);
   cv.dataset.mini='sim';assert.equal(celula(q,x,y,cv),0);
   assert.equal(celula(q,-1,0,cv),-1);
 }
});
test('Conversão da cidade · posição fracionária permanece até o primeiro passo',()=>{
 const inicio=M.origem51(p,original),s=M.retomar(p,[inicio]);
 const m=p.mapas.find(m=>m.id===s.mapa);
 const pos={x:original.x*m.w*m.planta53.passo,y:original.y*m.h*m.planta53.passo};
 assert.deepEqual(s.apoio53,pos);
 M.agir(p,s,turno);assert.deepEqual(s.apoio53,pos);
 const i=[1,-1,m.w,-m.w].map(d=>s.pos+d).find(i=>M.caminho(p,s,i)?.length===1);
 const passo={tipo:'passo',i};
 M.agir(p,s,passo);assert.equal(s.apoio53,undefined);
 assert.deepEqual(M.retomar(p,[inicio,turno,passo]),s);
});
