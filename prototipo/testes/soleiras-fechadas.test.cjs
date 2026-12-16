'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');
const {collision}=require('../mundo.js');
const {entries}=require('../enderecos-cidade.js');
const {porId}=require('../cidade-componentes.js');
const livre=(x,y)=>collision('town',x/1250,y/833);

test('a calçada fica livre e a fachada fecha a passagem antes de encobrir o herói',()=>{
  assert.equal(entries.length,24);
  for(const {id,x,y,leaf} of entries){
    assert.ok(livre(x*1250,y*833),id+' sem acesso à calçada');
    if(id==='GateKeeper'){
      // A porta do posto fica na torre leste. O vão central é a estrada.
      assert.ok(livre(630,705));
      assert.equal(x*1250,662);
      assert.ok(!livre(x*1250,738));
      assert.ok(!livre(662,731));
      continue;
    }
    const porta=porId.get('porta-'+id);
    // A escadaria e o deque ocupam a frente dos prédios. Nesses casos,
    // use o patamar da escada e a soleira sobre o deque.
    const frente=porta.pai==='predio-templo'?porId.get('escada-do-templo').y-.9:
      id==='Fishery'?leaf[1]+leaf[3]:porta.pe;
    for(let dx=-Math.floor(leaf[2]/2);dx<=leaf[2]/2;dx++){
      assert.equal(livre(x*1250+dx,frente),false,id+' / '+dx);
    }
  }
});

test('as 24 portas funcionam sem o atlas, incluindo o giro e o recolhimento da cortina',()=>{
  const city=require('../cidade-componentes');
  require('../modulos-cenario');
  require('../bairro-residencial');
  require('../portas-cidade');
  require('../ambiente-animado');
  const ids=new Set(entries.map(({id})=>'porta-'+id));
  const original=global.document,desenhos=new Set();
  let retangulos=0;
  const ctx=new Proxy({
    createLinearGradient(){return {addColorStop(){}};},
    drawImage(cv){desenhos.add(cv);},
    fillRect(){retangulos++;}
  },{get:(g,k)=>g[k]??(()=>{})});
  global.document={createElement:()=>({getContext:()=>ctx})};
  try{
    for(let i=0;i<2;i++){
      const atores=city.atores(null,()=>null);
      assert.deepEqual(new Set(atores.map(a=>a.componentId)),ids);
      for(const ator of atores){
        const p=ator.componente,estado={village:{door:'House_'+p.id.slice(6)}};
        retangulos=0;
        ator.draw(ctx);
        if(ator.draw.passagem)assert.ok(retangulos>10,p.id);
        for(const tempo of [0,.24,.5])AmbienteAnimado.townPiece(ctx,estado,p,null,tempo,ator.draw);
      }
      // As outras duas entradas são desenhadas diretamente no contexto.
      assert.equal(desenhos.size,22);
    }
  }finally{global.document=original;}
});

test('fachadas novas bloqueiam também o forno, as alas e os cantos dos prédios',()=>{
  for(const [x,y] of [[968,215],[400,212],[304,318],[960,370],[1029,381],
    [914,402],[955,555],[102,364],[221,363]]){
    assert.equal(livre(x,y),false,'pé atravessou a fachada em '+[x,y]);
  }
  for(const {id,opening:[x,y,w,h],y:calçada} of entries){
    const centro=x+w/2;
    for(const dx of [-4,0,4]){
      assert.ok(livre(centro+dx,calçada*833),id+' sem espaço na rua');
      assert.ok(!livre(centro+dx,y+h-2),id+' permite atravessar o vão fechado');
    }
  }
});

test('cada porta preserva uma faixa livre entre a soleira e a chegada no interior',()=>{
  require('../portas-cidade.js');
  const {interiorGeo}=require('../mundo.js');
  for(const {id,opening} of entries){
    const house='House_'+id,geom=interiorGeo({house});
    const {x,y,w,h}=PortasCidade.posicao(porId.get('porta-'+id));
    assert.deepEqual([x,y,w,h],opening,id);
    for(let dx=-12;dx<=12;dx+=3)for(let dy=0;dy<=78;dy+=2){
      assert.ok(collision('interior:'+house,.5+dx/1536,(geom.frame.b-dy)/1024),id+' sem folga em '+[dx,dy]);
    }
  }
});
