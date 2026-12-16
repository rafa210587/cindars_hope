'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('../aventura-dados');require('../vozes-criaturas');require('../trilha-vaalara');
const {regencia,limite}=TrilhaVaalara;
const audio=id=>assert.ok(fs.statSync(path.join(__dirname,'../audio',id+'.mp3')).size>5000,id);
test('abertura, estações, interiores, ameaça real e nove faixas de exploração',()=>{
 const d=regencia(),s={day:1,hour:22,scene:'farm',village:{nyx:{watch:{}}}};
 global.NoitesNyx={threat:()=>null};
 assert.equal(d.faixa(null),'farm0');
 for(const [scene,base] of [['farm','farm'],['town','town'],['interior','town']]){
  s.scene=scene;
  for(let k=0;k<4;k++){s.day=1+k*28;assert.equal(d.faixa(s),base+k);audio(d.faixa(s));}
 }
 s.scene='farm';
 for(const [i,progress] of [.1,.5,.9].entries()){
  NoitesNyx.threat=()=>({progress});assert.equal(d.faixa(s),'night-'+i);audio(d.faixa(s));
 }
 s.hour=10;assert.equal(d.faixa(s),'farm3');
 global.BiomasCaverna={bandFor:n=>n};
 s.scene='cave';s.adv={};const ids=new Set();
 for(let i=0;i<9;i++){s.adv.floor=i;ids.add(d.faixa(s));audio(d.faixa(s));}
 assert.equal(ids.size,9);
});
test('os 14 temas respeitam a vida e a saída de combate; o piano de vitória toca uma vez',()=>{
 global.BiomasCaverna={bandFor:()=>8};
 const bosses=Object.keys(AventuraDados.enemies).filter(k=>AventuraDados.enemies[k].boss);
 assert.equal(bosses.length,14);
 for(const type of bosses){
  const e={type,boss:true,hp:100,maxHp:100};
  const s={scene:'cave',adv:{run:1,floor:101,clock:1,visited:{'1-101':{enemies:[e]}}}};
  const d=regencia();assert.equal(d.faixa(s),'arquivo');
  d.encontro(s,[e]);
  for(const [i,hp] of [100,70,30].entries()){e.hp=hp;assert.equal(d.faixa(s),type+'-'+i);audio(d.faixa(s));}
  s.adv.clock=5;d.encontro(s,[]);assert.equal(d.faixa(s),'arquivo');
  e.sealed=true;d.encontro(s,[e]);assert.equal(d.faixa(s),'arquivo');
  if(type==='boss_ithryndor'){d.venceu();assert.equal(d.faixa(s),'vitoria');audio('vitoria');d.fim();assert.equal(d.faixa(s),'arquivo');}
 }
});
test('cinco inimigos iguais geram um único aviso; gêneros diferentes também respeitam o limite geral',()=>{
 for(const tipo of ['especial','morte']){
  const gate=limite(),p={id:'morcego'};
  assert.equal(Array.from({length:5},(_,i)=>gate(tipo,{},p,false,i*.18)).filter(Boolean).length,1);
  assert.equal(gate(tipo,{},{id:'rato'},false,.21),false);
  assert.equal(gate(tipo,{},p,false,3),true);
 }
});
test('contagem por indivíduo, crítico, prioridade e morte única',()=>{
 const gate=limite(),p={chefe:true,id:'rei'},a={},b={};
 for(let j=0;j<4;j++)assert.equal(gate('dano',a,p,false,j),false);
 assert.equal(gate('dano',b,p,false,4),false);
 assert.ok(gate('dano',a,p,false,4));
 assert.ok(gate('dano',a,p,true,5));
 assert.ok(!gate('dano',a,p,true,5.1));
 assert.ok(gate('especial',a,p,false,5.1));
 assert.ok(!gate('dano',a,p,true,5.95));
 assert.ok(gate('morte',a,p,false,6));assert.ok(!gate('morte',a,p,false,9));
});
test('todo humanoide com fala tem as duas gravações locais',()=>{
 let total=0;
 for(const type of Object.keys(AventuraDados.enemies)){
  const p=VozesCriaturas.perfil({type});if(!p.voz)continue;
  for(const tipo of ['especial','morte'])audio('falas/'+type+'-'+tipo);
  total++;
 }
 assert.equal(total,47);
});
require('../elenco-vozes');
test('as 178 espécies têm efeitos e cada clipe de elenco tem destino e crédito',()=>{
 const vistos=new Set(),base=path.resolve(__dirname,'../audio/elenco');
 const creditos=fs.readFileSync(path.join(base,'Creditos.txt'),'utf8');
 const tipos=Object.keys(AventuraDados.enemies);
 assert.equal(tipos.length,178);
 for(const type of tipos){
  const perfil=VozesCriaturas.perfil({type});
  assert.ok(perfil.hz>0&&perfil.notas.length);
  const grupo=ElencoVaalara.grupo(type);
  if(!grupo)continue;
  for(const id of grupo.slice(1).flat()){
   assert.ok(fs.statSync(path.join(base,id+'.mp3')).size>2000,id);vistos.add(id+'.mp3');assert.ok(creditos.includes(id+'.mp3  ←'));
  }
 }
 assert.deepEqual([...vistos].sort(),fs.readdirSync(base).filter(f=>f.endsWith('.mp3')).sort());
});
test('o anão alterna falas, mantém reações curtas e não mistura idiomas no intervalo',()=>{
 const pick=ElencoVaalara.selecao(),p=VozesCriaturas.perfil({type:'enemy_gravedelver_artificer_lord'});
 assert.match(pick(p,'especial',true).src,/anao-1\.mp3/);
 assert.equal(pick(p,'especial',false).frase,false);
 assert.match(pick(p,'especial',true).src,/anao-2\.mp3/);
 assert.match(pick(p,'dano',false).src,/anao-7\.mp3/);
 assert.match(pick(p,'morte',false).src,/anao-10\.mp3/);
 assert.equal(pick({id:'desconhecido'},'especial',true),null);
});
test('95 criaturas têm especial e morte sem fala e os sete chefes têm dor',()=>{
 const pick=ElencoVaalara.selecao();
 let total=0,chefes=0;
 for(const type of Object.keys(AventuraDados.enemies)){
  const perfil=VozesCriaturas.perfil({type});
  if(ElencoVaalara.grupo(type)?.[0]!==type)continue;
  total++;
  for(const tipo of ['especial','morte','dano']){
   const clip=pick(perfil,tipo,false);
   if(tipo==='dano'&&!perfil.chefe){assert.equal(clip,null);continue;}
   if(tipo==='dano')chefes++;
   assert.deepEqual(clip,{src:'audio/elenco/'+type+'-'+(tipo==='dano'?'dor':tipo)+'.mp3',frase:false});
  }
 }
 assert.deepEqual([total,chefes],[95,7]);
});
