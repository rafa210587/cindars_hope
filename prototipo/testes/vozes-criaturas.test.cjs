'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const dados=require('../aventura-dados');
require('../vozes-criaturas');
const V=globalThis.VozesCriaturas, tipos=Object.keys(dados.enemies);

test('Cada espécie tem assinatura própria e cada guardião tem seu motivo',()=>{
  const assinaturas=new Set(),motivos=new Set();
  for(const type of tipos){
    const e=Object.freeze({type}),p=V.perfil(e);
    assert.equal(V.perfil({type}),p);
    assert.equal(p.chefe,Boolean(dados.enemies[type].boss),type);
    assinaturas.add([p.familia,p.hz,...p.notas].join('/'));
    if(p.chefe)motivos.add(p.notas.join('/'));
  }
  assert.equal(assinaturas.size,tipos.length);
  assert.equal(motivos.size,tipos.filter(id=>dados.enemies[id].boss).length);
  assert.equal(V.perfil({type:'enemy_cave_mite',boss:true}).chefe,true);
  assert.equal(V.perfil({type:'enemy_cave_mite'}).chefe,false);
});
test('Falas de humanoide distinguem aviso e queda, sem falar ao sofrer dano',()=>{
  const p=V.perfil({type:'enemy_gravedelver_artificer_lord'});
  assert.ok(V.frase(p,'especial'));assert.ok(V.frase(p,'morte'));
  assert.notEqual(V.frase(p,'especial'),V.frase(p,'morte'));
  assert.equal(V.frase(p,'dano'),'');
  for(const type of ['enemy_gnome_wargolem','enemy_cave_mite','enemy_cave_mite_queen','enemy_cave_bat']){
    assert.equal(V.frase(V.perfil({type}),'especial'),'');
  }
});
test('Agendamento dos três eventos é limitado e libera todas as conexões',()=>{
  let fontes=[],nos=[],buffers=0;
  function parametro(){
    const check=(v,t)=>assert.ok(Number.isFinite(v)&&t>=1&&t<3.1);
    return {setValueAtTime:check,linearRampToValueAtTime:check,
      exponentialRampToValueAtTime(v,t){assert.ok(v>0);check(v,t);}};
  }
  function node(){
    const n={connect(dest){this.dest=dest;},disconnect(){this.dest=null;},
      start(t){this.t=t;},stop(t){assert.ok(t>this.t&&t<3.1);fontes.push(this);},
      gain:parametro(),frequency:parametro(),Q:parametro()};
    nos.push(n);return n;
  }
  const ctx={currentTime:1,sampleRate:44100,createGain:node,createBufferSource:node,
    createOscillator:node,createBiquadFilter:node,
    createBuffer(c,n){buffers++;return {getChannelData:()=>new Float32Array(n)};}};
  for(const type of tipos)for(const evento of ['especial','dano','morte']){
    fontes=[];nos=[];
    V.tocar(ctx,{},V.perfil({type}),evento);
    assert.ok(fontes.length>=5&&fontes.length<=10);
    for(const f of fontes)f.onended();
    assert.ok(nos.every(n=>n.dest===null));
  }
  assert.equal(buffers,1);
});
