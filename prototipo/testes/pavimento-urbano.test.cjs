'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const city=require('../cidade-componentes.js');

test('pavimento mantém o pé dos lotes e das muretas e acompanha edições sem repintar',()=>{
  let criadas=0;
  const scope=vm.createContext({document:{createElement(){
    criadas++;
    return {getContext(){return {
      canvas:this,fillRect(){},clearRect(){},drawImage(){},save(){},restore(){},translate(){},
      beginPath(){},rect(){},clip(){},transform(){},
      createRadialGradient(){return {addColorStop(){}};}
    };}};
  }}});
  vm.runInContext(fs.readFileSync(require.resolve('../pavimento-urbano.js'),'utf8'),scope);
  const {componente,lote,paramento}=scope.PavimentoUrbano,src={width:1024,height:270};
  const destinos=[];
  const ctx={save(){},restore(){},drawImage(...args){destinos.push(args);}};
  for(const p of city.catalogo.filter(p=>p.grupo?.startsWith('canteiro-')||p.tipo==='predio')){
    const c={...p},desenhar=c.tipo==='predio'?lote:componente;
    const ativo=desenhar(ctx,c,src,...c.atlas.slice(1));
    assert.equal(ativo,['mureta','piso-canteiro'].includes(c.tipo)||['predio-alquimia','predio-padaria'].includes(c.id));
    if(!ativo)continue;
    const anterior=criadas;
    c.x+=4;c.y+=7;
    desenhar(ctx,c,src,...c.atlas.slice(1));
    const [tile,x,y,w,h]=destinos.at(-1);
    assert.equal(criadas,anterior);
    assert.equal(tile,destinos.at(-2)[0]);
    assert.equal(x,c.x*1536/1250);
    assert.equal(w,c.w*1536/1250);
    assert.ok(Math.abs(y+h-(c.y+c.h)*1024/833)<1e-6);
  }
  assert.equal(destinos.length,40);
  const muro=city.catalogo.find(p=>p.tipo==='mureta'),gelo={...src};
  const desenhar=textura=>{componente(ctx,muro,textura,...muro.atlas.slice(1));return destinos.at(-1)[0];};
  const original=desenhar(src),inverno=desenhar(gelo),total=criadas;
  assert.notEqual(original,inverno);
  for(let i=0;i<3;i++){
    assert.equal(desenhar(src),original);assert.equal(desenhar(gelo),inverno);
  }
  assert.equal(criadas,total,'alternar as duas estações não deve recriar o piso');
  let revestidas=0;
  for(const c of city.catalogo.filter(p=>p.tipo==='muro')){
    const planos=global.PlanosBarreiras[c.id];
    if(!planos)continue;
    const pano=paramento(c,src,planos);
    if(pano===src)continue;
    assert.equal(pano.width,src.width);
    assert.equal(pano.height,src.height);
    assert.equal(paramento(c,src,planos),pano);
    revestidas++;
  }
  assert.equal(revestidas,4);
});
