'use strict';
(()=>{
 function criar(){
   return {duracao:14,velocidade:.68,forca:1.35,antecedencia:4.45,espelhar:'alternar',modo:'planador',
     eventos:[['rajada',1.75,.79],['selo',3.25,.31],['rajada',5.55,.28],['selo',7.45,.69],['rajada',9.45,.7],['selo',11.9,.46]].map(([tipo,t,y])=>({tipo,t,y}))};
 }
 function validar({voo20:v}){
   const faixa=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
   if(!v||!Number.isInteger(v.duracao)||!faixa(v.duracao,3,120)||!faixa(v.velocidade,.1,3)||!faixa(v.forca,0,6)||!faixa(v.antecedencia,1,12)||
      !['alternar','sim','nao'].includes(v.espelhar)||!['planador','gravidade','livre'].includes(v.modo)||!Array.isArray(v.eventos)||v.eventos.length>80||
      v.eventos.some(e=>!e||!['rajada','selo'].includes(e.tipo)||!faixa(e.t,.1,v.duracao-.1)||!faixa(e.y,.06,.94))||
      v.eventos.filter(e=>e.tipo==='selo').length>20)throw Error('Voo inválido. Confira tempos, altura e limite de 20 selos.');
 }
 function editar({p,raiz,el,btn,campo,mudar,mapa,aviso}){
   el(raiz,'h2','Percurso de voo');
   const v=p.voo20;
   if(!v){
     el(raiz,'p','As viagens usam o planador padrão. Crie um percurso para editar os controles, a física e os obstáculos.');
     btn(raiz,'Criar percurso',()=>mudar(()=>p.voo20=criar())).id='ativar-voo';return;
   }
   const c=el(raiz,'canvas','');c.width=620;c.height=210;
   const g=c.getContext('2d');
   function pintar(){
     g.fillStyle='#0c202d';g.fillRect(0,0,620,210);
     for(let i=0;i<=10;i++){
       g.fillStyle='#264455';g.fillRect(i*62,0,1,210);
       g.fillStyle='#a3c4cd';g.font='15px system-ui';g.fillText(+(i*v.duracao/10).toFixed(1)+'s',i*62+3,205);
     }
     v.eventos.forEach(({tipo,t,y},i)=>{
       const x=620*t/v.duracao,h=y*190;
       g.fillStyle=tipo==='selo'?'#ffcb5a':'#c098ff';g.beginPath();g.arc(x,h,10,0,7);g.fill();
       g.textAlign='center';g.fillStyle='#142637';g.font='bold 12px system-ui';g.fillText(i+1,x,h+4);g.textAlign='left';
     });
   }
   pintar();raiz.onchange=()=>{if(c.isConnected){pintar();raiz.querySelectorAll('summary').forEach((a,i)=>{const e=v.eventos[i];a.textContent=(i+1)+' · '+e.tipo+' · '+e.t+' s';});}};
   const tipo=el(raiz,'select','');tipo.id='evento-voo';tipo.add(new Option('Selo dourado','selo'));tipo.add(new Option('Rajada violeta','rajada'));
   el(raiz,'p','Clique na pista para inserir. O tempo cresce da esquerda para a direita. As alturas vão de 0,06 a 0,94.');
   c.onclick=e=>{const r=c.getBoundingClientRect();
     mudar(()=>v.eventos.push({tipo:tipo.value,t:Math.max(.1,Math.min(v.duracao-.1,+((e.clientX-r.left)*v.duracao/r.width).toFixed(2))),y:Math.max(.06,Math.min(.94,+((e.clientY-r.top)*210/(190*r.height)).toFixed(2)))}));
   };
   btn(raiz,'Testar voo',()=>VooPostal.iniciar({origem:mapa(),destino:p.mapas.at(-1),config:v,terminar:n=>aviso('Teste encerrado · '+n+' selos')})).id='testar-voo';
   btn(raiz,'Limpar pista',()=>mudar(()=>v.eventos=[]));
   campo(raiz,'Controle',v,'modo',{planador:'Planador',gravidade:'Sustentação com gravidade',livre:'Travessia sem desafio'});
   campo(raiz,'Inverter alturas',v,'espelhar',{alternar:'Por destino',sim:'Sempre',nao:'Nunca'});
   const par=el(raiz,'div','');par.className='pares';
   for(const [k,t] of Object.entries({duracao:'Duração em s · 3–120',velocidade:'Velocidade · 0,1–3',forca:'Impulso · 0–6',antecedencia:'Antecedência · 1–12 s'})){
     const a=campo(par,t,v,k);a.step=k==='duracao'?1:.01;
     if(k==='duracao')a.onchange=()=>mudar(()=>{for(const e of v.eventos)e.t=Math.max(.1,Math.min(+a.value-.1,+(e.t*a.value/v.duracao).toFixed(2)));v.duracao=+a.value});
   }
   for(const [i,e] of v.eventos.entries()){
     const d=el(raiz,'details','');el(d,'summary',(i+1)+' · '+e.tipo+' · '+e.t+' s');
     campo(d,'Tipo',e,'tipo',{selo:'Selo',rajada:'Rajada'});
     campo(d,'Segundo',e,'t').step=.01;campo(d,'Altura',e,'y').step=.01;
     btn(d,'Remover',()=>mudar(()=>v.eventos.splice(i,1)));
   }
 }
 const api={criar,validar,editar};
 if(typeof module==='undefined')globalThis.Voo20=api;else module.exports=api;
})();
