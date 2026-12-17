'use strict';
(()=>{
 // Três vozes de sopro, cordas dedilhadas e uma cadência diferente por escala.
 const harmonias=[[0,4,7,11],[5,9,12,16],[9,12,16,19],[7,11,14,16],[2,5,9,12],[7,11,14,19],[0,4,7,12],[-5,2,7,11]];
 const frase=[12,null,16,19,21,null,19,16,14,12,null,9,7,null,9,12,16,null,19,23,21,19,16,null,14,11,12,null,9,7,null,null];
 let trilha;
 function configurar(a){
   if(!a){trilha=null;return}
   const notas=Painel20.notas,seq=notas(a.acordes);
   trilha={...a,frase:notas(a.melodia),harmonias:seq.reduce((lista,n,i)=>{
     if(i%4===0)lista.push(seq.slice(i,i+4));return lista;
   },[])};
   indice=0;proximo=0;
 }
 let ac,saida,ligado=false,indice=0,proximo=0;
 function nota(n,quando,tempo,volume,onda='sine'){
   if(!ligado||n==null)return;
   const o=ac.createOscillator(),g=ac.createGain();
   o.type=onda;o.frequency.value=261.6256*2**((n+(trilha?.tom||0))/12);
   g.gain.setValueAtTime(.00001,quando);g.gain.linearRampToValueAtTime(volume,quando+.05);
   g.gain.exponentialRampToValueAtTime(.00001,quando+tempo);o.connect(g);g.connect(saida);
   o.start(quando);o.stop(quando+tempo+.01);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 function tempo(){
   if(!ligado||document.hidden||ac.state!=='running')return;
   const t=ac.currentTime;
   if(proximo<t)proximo=t+.035;
   while(proximo<t+.26){
     const hs=trilha?.harmonias||harmonias,mel=trilha?.frase||frase;
     const grupo=hs[(indice>>3)%hs.length],n=indice%8;
     if(n===0)nota(grupo[0]-12,proximo,3.7,.103);
     nota(grupo[[0,2,1,3,0,2,3,1][n]],proximo,1.7,.043,'triangle');
     if(indice%2===0)nota(mel[(indice>>1)%mel.length],proximo,1.85,.099,trilha?.onda);
     proximo+=(trilha?.ritmo??320)/1000;indice++;
   }
 }
 function ligar(on){
   try{
     if(on){
       if(!ac){ac=new AudioContext();saida=ac.createGain();saida.connect(ac.destination);setInterval(tempo,95);}
       ac.resume().catch(()=>{});proximo=0;
     }
     ligado=on;
     if(ac)saida.gain.setTargetAtTime(on?(trilha?.volume??44)/100:0,ac.currentTime,.06);
   }catch{ligado=false;}
   return ligado;
 }
 function efeito(tipo){
   if(!ligado)return;
   const arr=trilha?.[tipo]?Painel20.notas(trilha[tipo]):{viagem:[0,7,12,16,19],giro:[4,9],coleta:[12,16],carta:[7,11,14],fim:[0,4,7,12,16,19,24],passo:[-14]}[tipo]||[7];
   arr.forEach((n,i)=>nota(n,ac.currentTime+i*.09,tipo==='passo'?.09:.85,tipo==='passo'?.055:.15,trilha?.timbre||'triangle'));
 }
  function amostra(a,k){
   configurar(a);if(!ligar(true))return;
   proximo=ac.currentTime+4;efeito(k);
   const atual=trilha;setTimeout(()=>{if(atual===trilha)ligar(false)},2400);
 }
 globalThis.MusicaRotas={ligar,efeito,configurar,amostra};
})();
