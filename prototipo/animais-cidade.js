// A criação urbana é cenográfica. Usa a anatomia e as poses articuladas do
// rebanho sem entrar no save ou na simulação de cuidados.
(()=>{
  'use strict';
  const art=globalThis.ArteRebanho||require('./arte-rebanho.js');
  const sx=1536/1250,sy=1024/833;
  // Altura em pixels do mundo e sentido do olhar. Os pés são do catálogo.
  const models={
    'animal-1':{key:'duck',height:13,dx:1,phase:.2},
    'animal-2':{key:'duck',height:13,dx:1,phase:2.3},
    'animal-3':{key:'duck',height:10,dx:-1,phase:1.1,young:true},
    'animal-4':{key:'cow',height:19,dx:-1,phase:3.1,young:true},
    'animal-5':{key:'sheep',height:17,dx:-1,phase:1.7},
    'animal-6':{key:'sheep',height:17,dx:-1,phase:4.7},
    'animal-7':{key:'cow',height:23,dx:-1,phase:.6}
  };
  function depth(part){
    // O bezerro fica diante da fachada do curtume e atrás do pinheiro.
    return (part.id==='animal-4'?part.pe+3:part.pe)*sy;
  }
  function apoio(part){
    const model=models[part.id];
    if(!model||model.key==='duck')return null;
    // A mastigação muda a cabeça, nunca o apoio das patas.
    return {x:part.x+part.w/2-(part.id==='animal-4'?7/sx:0),y:part.pe-1,
      radius:model.height*.42/sx};
  }
  function pose(part,t){
    const model=models[part.id];
    if(!model)return null;
    const {key,height,dx,young,phase}=model;
    const clock=t+phase,beat=clock%8;
    const x=(part.x+part.w/2)*sx,y=part.pe*sy;
    if(key==='duck'){
      // A água oculta as patas logo abaixo da barriga. Cada ave tem uma
      // pequena deriva independente dentro do próprio trecho do lago.
      return {key,young,dx,clock,height,x:x+Math.round(1.8*Math.sin(clock*.84)),
        y:y+Math.round(Math.sin(clock*2.3)),behavior:beat<.7?'splash':'idle'};
    }
    return {key,young,dx,clock,height,x,y,
      behavior:beat<2.2?'graze':beat<4.7?'chew':beat<6?'look':'idle'};
  }
  function draw(ctx,part,t){
    const actor=pose(part,t);
    if(!actor)return false;
    const {x,y,height,clock}=actor,water=actor.key==='duck';
    ctx.save();
    if(!water)ctx.translate(apoio(part).x*sx-x,0);
    if(water){
      const u=Math.round(x),v=Math.round(y)-1;
      ctx.fillStyle='#13546380';ctx.beginPath();ctx.ellipse(u,v,height*.66,2,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#a9efe699';
      for(const side of [-1,1]){
        const d=Math.round(height*.45+((clock+side*.25)%1.5)*2);
        ctx.fillRect(u+side*d-2,v,4,1);ctx.fillRect(u+side*(d-3)-1,v+2,3,1);
      }
      ctx.beginPath();ctx.rect(u-height,v-height*1.5,height*2,height*1.5);ctx.clip();
    }else{
      if(part.id==='animal-7'){
        // Clareira sob a vaca, com borda irregular no encontro do capim e da trilha.
        const u=Math.round(x),v=Math.round(y);
        for(let j=-20;j<4;j++){
          const r=Math.round(21*Math.sqrt(1-((j+8)/13)**2));
          for(let i=-r;i<=r;i+=2){
            const k=(i*317+j*51)**2%17;
            ctx.fillStyle=i+j*.4+k*.35<-10?['#996a35','#af8043','#bd904f'][k%3]:['#51511b','#505323','#626025'][k%3];
            ctx.fillRect(u+i,v+j,2,1);
          }
        }
      }
      ctx.fillStyle='#2d241864';ctx.beginPath();ctx.ellipse(x,y-1,height*.59,height*.14,0,0,Math.PI*2);ctx.fill();
    }
    art.draw(ctx,actor);ctx.restore();
    return true;
  }
  const api={depth,pose,draw,apoio};globalThis.AnimaisCidade=api;
  if(typeof module!=='undefined')module.exports=api;
})();
