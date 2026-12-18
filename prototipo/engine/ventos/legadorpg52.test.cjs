'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const L=require('./legadorpg52'),R=require('./rpg50');
const fonte=k=>fs.readFileSync(path.join(__dirname,'materiais51',k+'52.txt'),'utf8');
const p=structuredClone(require('./provas51/cindar50.json'));
p.rpg50.arsenal52=L.ler(fonte('armas'),fonte('talentos'));
p.rpg50.inimigos[0].vida=150;
function exemplo(adv={}){
 const v=structuredClone(require('./evidencia/51-partida-farm.json'));
 Object.assign(v.adv,adv);
 const s={moedas:80,dia:1,mapa:'farm',vida50:{bolsa:{}}};
 R.iniciar(p,s);
 const snapshot=structuredClone(v);
 L.aplicar(p,s,v);
 assert.deepEqual(v,snapshot);
 const agir=(acao,id=0)=>R.agir(p,s,{tipo:'rpg50',objeto:'canteiro',acao,id});
 return {s,agir,v};
}
test('Arsenal web · catálogos de edição e dados originais importados',()=>{
 R.validar(p);
 assert.equal(p.rpg50.arsenal52.armas.length,41);assert.equal(p.rpg50.arsenal52.talentos.length,66);
 for(const mapa of ['farm','town','cave']){
   const v=require('./evidencia/51-partida-'+mapa+'.json'),d=L.extrair(p,v).rpg52;
   assert.equal(d.direita,v.adv.right);assert.deepEqual(d.uso,v.adv.durability);
   assert.deepEqual(d.livro,v.adv.grimoire);assert.deepEqual(d.graus,v.adv.ranks);
 }
 assert.deepEqual(L.extrair({rpg50:R.criar()},{adv:{}}),{});
});
test('Arsenal web · alcance, desgaste só ao acertar, reparo e duas mãos',()=>{
 const id='weapon_sword_iron',i=p.rpg50.arsenal52.armas.findIndex(t=>t[0]===id)+1;
 const {s,agir}=exemplo({weaponMax:{[id]:120}});
 agir('lutar');agir('atacar');assert.equal(s.rpg50.heranca.uso[id],100);
 for(let j=0;j<5;j++)agir('pulso');
 for(let j=0;j<10;j++)agir('direita');
 agir('atacar');assert.equal(s.rpg50.heranca.uso[id],99);
 if(s.rpg50.arena)agir('fugir');
 agir('restaurar52',i);assert.equal(s.rpg50.heranca.uso[id],120);assert.equal(s.moedas,80-p.rpg50.reparo);
 const cajado=p.rpg50.arsenal52.armas.findIndex(t=>t[0]==='weapon_staff_apprentice')+1;
 agir('direita52',cajado);assert.throws(()=>agir('esquerda52',i));
 agir('guardar52',cajado);agir('esquerda52',i);assert.equal(s.rpg50.heranca.esquerda,id);
});
test('Arsenal web · habilidade ativa exige aprendizado e respeita grau importado',()=>{
 const {s,agir}=exemplo(),i=p.vida50.habilidades.findIndex(t=>t.id==='skill_crafting_bomba_improvisada')+1;
 agir('lutar');assert.throws(()=>agir('conjurar',i),/indisponível/);
 const h=exemplo({ranks:{'crafting.bomba_improvisada':3}});
 h.agir('lutar');const antes=h.s.rpg50.arena.vida;
 h.agir('conjurar',i);assert.equal(h.s.rpg50.arena.vida,antes-p.vida50.habilidades[i-1].dano-6);
});
test('Arsenal web · rejeita estado e tabelas inválidos',()=>{
 assert.throws(()=>exemplo({durability:{weapon_sword_iron:101}}));
 assert.throws(()=>exemplo({left:'weapon_staff_apprentice'}));
 assert.throws(()=>exemplo({ranks:{'crafting.bomba_improvisada':4}}));
 assert.throws(()=>L.ler(fonte('armas')+'\n'+fonte('armas'),fonte('talentos')));
});

