'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const p=require('./provas51/cindar50.json'),M=require('./motor'),P=require('./profundezas50');
const v=require('./evidencia/51-partida-cave.json');
const a=p.profundezas50,b=a.batalha53;
function partida(){
 const log=[M.origem51(p,v)],s=M.retomar(p,log),r=s.profundezas50,q=r.visitas[1];
 const fazer=(acao,i)=>{
   const c={tipo:'profundezas50',objeto:a.portal,acao,...(i===undefined?{}:{i})};
   const t=M.agir(p,s,c);log.push(c);return t;
 };
 return {s,r,q,fazer,log};
}
test('53 · atributos iniciais da espada, vigor e defesa conferem com a referência',()=>{
 const t=Object.fromEntries(require('../../aventura').stats(structuredClone(v)).map(k=>[k.id,k.value]));
 for(const [k,val] of Object.entries({lightDamage:b.leve,heavyDamage:b.pesado,baseCrit:b.critico,physicalCritDamage:b.bonus,attackEnergy:b.custo,attackCooldown:b.intervalo/1000,spellDamage:b.magia,spellMana:b.mana,hp:a.vitalidade,energy:b.vigor,vigorRegen:b.recuperacao,blockReduction:b.defesa,dodgeCost:b.esquiva,dodgeRecovery:b.folego/1000}))assert.equal(val,t[k],k);
});
test('53 · golpe, limite de recarga, aparo, magia, esquiva e replay',()=>{
 const {s,r,q,fazer,log}=partida(),e=q.inimigos.find(e=>e.hp>28);
 assert.ok(e);
 fazer('leve',e.i);assert.equal(r.luta.vigor,b.vigor-b.custo);
 assert.throws(()=>M.agir(p,structuredClone(s),{tipo:'profundezas50',objeto:a.portal,acao:'leve',i:e.i}),/recuperação/);
 fazer('ritmo',900);fazer('ritmo',800);fazer('guarda');
 assert.match(fazer('ritmo',100),/Aparo/);assert.equal(r.vida,100);
 fazer('esquiva');assert.throws(()=>M.agir(p,structuredClone(s),{tipo:'profundezas50',objeto:a.portal,acao:'esquiva'}),/indisponível/);
 fazer('projetil',e.i);assert.equal(s.rpg50.mana,100-b.mana);
 assert.deepEqual(M.retomar(p,log),s);
});
test('53 · perder a luta troca a expedição, voltar após uma luta mantém o andar',()=>{
 const {r,q,fazer}=partida(),e=q.inimigos.find(e=>e.hp>28);
 fazer('leve',e.i);const vida=e.hp;
 fazer('descer');fazer('subir');assert.equal(q.inimigos.find(v=>v.id===e.id).hp,vida);
 const outro=q.inimigos.find(v=>v.hp>24&&v.i!==e.i);fazer('leve',outro.i);r.vida=1;const anterior=r.semente;
 for(let i=0;i<4&&r.nivel;i++)fazer('ritmo',900);
 assert.equal(r.nivel,0);assert.equal(r.derrotas,1);assert.notEqual(r.semente,anterior);
 assert.deepEqual(r.visitas,{});assert.ok(!r.luta);
});
test('53 · fundos e andares têm os mesmos números e os arquivos batem com o lote escolhido',()=>{
 const fs=require('node:fs');
 assert.deepEqual(Object.keys(a.fundos53),Object.keys(a.livro52));
 for(const [k,d] of Object.entries(a.fundos53)){
   const nome='andar-'+k.padStart(3,'0')+'.webp';
   assert.ok(d==='data:image/webp;base64,'+fs.readFileSync(__dirname+'/materiais51/Fundos/'+nome,'base64'),nome);
 }
});
