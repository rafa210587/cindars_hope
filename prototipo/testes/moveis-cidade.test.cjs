'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
require('../mundo-dados.js');
const mundo=require('../mundo.js');
const {caixas,casas}=require('../moveis-cidade.js');

test('Cada endereço da cidade tem um conjunto próprio de móveis',()=>{
  assert.deepEqual(Object.keys(casas).map(k=>'House_'+k).sort(),Object.keys(InterioresMundo).sort());
});
for(const [nome,lista] of Object.entries(caixas)){
  test('Recortes dentro da folha RGBA de '+nome,()=>{
    const png=fs.readFileSync(path.join(__dirname,'../arte/interiores',nome+'.png'));
    assert.equal(png[25],6);
    for(const [x,y,w,h] of lista){
      assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=png.readUInt32BE(16)&&y+h<=png.readUInt32BE(20));
    }
  });
}
for(const [id,d] of Object.entries(casas)){
  test(id+' · móveis ligados aos apoios existentes',()=>{
    const g=mundo.interiorGeo({house:'House_'+id});
    assert.ok(d.acabamento);
    assert.match(d.painel[0],/^#[a-f0-9]{6}$/);
    for(const i of d.painel.slice(1))if(i!=null)assert.ok(caixas.paredes[i]);
    if(g.furniture.some(p=>p.sprite==='bed'))assert.ok(caixas.leitos[d.colcha]);
    for(const i of d.acabamento.slice(0,3))if(i!=null)assert.ok(caixas.paredes[i]);
    for(const i of d.slice(2))if(i!=null)assert.ok(caixas[d[0]][i]);
    for(const [nome,[i,w,h,folha]] of Object.entries(d[1])){
      assert.ok(caixas[folha||d[0]][i],nome);
      const apoios=g.furniture.filter(p=>p.name===nome||p.room+'/'+p.name===nome);
      assert.ok(apoios.length,nome);
      for(const p of apoios){
        const room=g.rectangles.find(r=>r.id===p.room);
        assert.ok(w>0&&h>0&&p.x-w/2>=room.l&&p.x+w/2<=room.r,nome);
      }
    }
  });
}

const {planta}=require('../projecao-interiores.js');
for(const [id,dados] of Object.entries(casas)){
  test(id+' · piso, ida e volta do cursor, alvos dos móveis',()=>{
    const house='House_'+id,geo=mundo.interiorGeo({house}),iso=planta(geo);
    assert.ok(iso);
    const {l,r,t,b}=geo.frame;
    const a=iso.ponto(l,t),lado=iso.ponto(r,t),frente=iso.ponto(l,b);
    assert.equal(a.y,lado.y,'a parede do fundo é horizontal');
    assert.equal(a.x,frente.x,'a lateral não inclina com a fachada');
    assert.ok(Math.abs((lado.x-a.x)/(r-l)-(frente.y-a.y)/(b-t))<1e-6);
    for(const aplicar of [iso.piso,iso.parede,iso.emPe]){
      aplicar({transform(x,xy,yx,y){
        assert.equal(xy,0);assert.equal(yx,0);
        assert.ok(x>0&&y>0);
      }},l,t);
    }
    const spots=mundo.interiorSpots({house});
    for(const p of geo.furniture){
      const q=iso.ponto(p.x,p.y),r=iso.inversa(q.x,q.y);
      assert.ok(Math.hypot(r.x-p.x,r.y-p.y)<1e-6);
      if(p.approach){
        // As cadeiras em primeiro plano podem ocultar uma parte do tampo.
        const height=dados[1][p.room+'/'+p.name]?.[2]||dados[1][p.name]?.[2]||p.height;
        assert.ok([.15,.35,.55,.75,.88].some(h=>{
          const hit=iso.inversa(q.x,q.y-height*h);
          return iso.aproximar(hit.x,hit.y,dados[1])===p.approach;
        }),p.room+'/'+p.name+' · toque na peça');
      }
      if(!geo.program.actions?.[p.name])continue;
      const hit=iso.inversa(q.x,q.y-(dados[1][p.name]?.[2]||p.height)*.55);
      assert.equal(iso.alvo(hit.x,hit.y,spots,dados[1])?.furniture,p.name);
    }
  });
}
