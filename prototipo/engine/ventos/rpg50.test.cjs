'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),R=require('./rpg50');
function criar(configurar=()=>{}){
 const r=R.criar(),p={mapas:[{id:'campo',objetos:[{id:'posto'}]}],rpg50:r},s={mapa:'campo',dia:1,moedas:50};
 r.postos.push({objeto:'posto',servico:'tudo',inimigo:1});configurar(r);
 R.validar(p);R.iniciar(p,s);
 const cmd=(acao,id=0)=>({tipo:'rpg50',objeto:'posto',acao,id});
 const ir=(acao,id)=>R.agir(p,s,cmd(acao,id));
 const pulsos=n=>{for(let i=0;i<n;i++)ir('pulso')};
 return {r,p,s,ir,cmd,pulsos};
}
test('RPG · valida catálogos e rejeita referências pendentes, ciclos, ritmo e serviços inválidos',()=>{
 for(const erro of [r=>r.talentos[0].anterior=1,r=>r.postos[0].servico='qualquer',r=>r.postos[0].objeto='nada',r=>r.ritmo=1,r=>r.animais[0].racao=500,r=>r.classes[0].vida=0,r=>r.inimigos[0].cerebro='toString',r=>r.itens[0].nome='<script>'])
   assert.throws(()=>criar(erro),/RPG/);
 const {p,s}=criar();const lista=[];R.opcoes(p,s,{id:'posto'},lista);assert.equal(lista[0].id,'rpg50');
});
test('RPG · transações atômicas, perda de qualidade e equipamento ao esvaziar pilha',()=>{
 const {ir,s}=criar();
 ir('fabricar',1);ir('equipar',2);assert.equal(s.rpg50.arma,2);assert.equal(s.rpg50.itens[1],2);
 const antes=structuredClone(s);assert.throws(()=>ir('fabricar',1));assert.deepEqual(s,antes);
 ir('vender',2);ir('vender',2);assert.equal(s.rpg50.arma,0);assert.equal(s.moedas,62);
 ir('comprar',2);assert.equal(s.moedas,50);
 s.moedas=0;assert.throws(()=>ir('comprar',2));assert.equal(s.rpg50.itens[2],1);
});
test('RPG · talentos por pré-requisito, mana, recarga, progressão, XP e replay',()=>{
 const run=()=>{
   const {ir,s,pulsos}=criar();
   ir('classe',2);assert.throws(()=>ir('aprender',2));ir('aprender',1);
   ir('lutar');ir('magia',1);assert.equal(s.rpg50.mana,35);
   assert.throws(()=>ir('magia',1));pulsos(5);assert.match(ir('magia',1),/Vitória/);
   assert.equal(s.rpg50.nivel,2);assert.equal(s.rpg50.xp,2);ir('aprender',2);
   ir('lutar');ir('magia',2);pulsos(5);assert.equal(s.rpg50.vitorias,2);
   return s;
 };
 assert.deepEqual(run(),run());
});
test('RPG · alcance, esquiva, defesa, desgaste, quebra e reparo',()=>{
 const {ir,s,pulsos}=criar(r=>{r.inimigos[0].velocidade=40;r.itens[1].duracao=1});
 ir('equipar',2);ir('equipar',3);ir('lutar');
 assert.match(ir('atacar'),/alcance/);assert.equal(s.rpg50.uso[2],1);
 pulsos(5);ir('atacar');assert.equal(s.rpg50.arma,0);
 pulsos(3);ir('esquivar');pulsos(2);assert.equal(s.rpg50.vida,42);
 pulsos(8);ir('defender');pulsos(2);assert.equal(s.rpg50.vida,42);assert.equal(s.rpg50.uso[3],11);
 ir('fugir');assert.throws(()=>ir('equipar',2));ir('reparar',2);ir('equipar',2);assert.equal(s.rpg50.arma,2);
});
test('RPG · combate à distância, derrota e recuperação',()=>{
 const {ir,s}=criar(r=>Object.assign(r.inimigos[0],{cerebro:'tiro',intervalo:1,alcance:300,ataque:100}));
 ir('lutar');assert.match(ir('pulso'),/Derrota/);assert.equal(s.dia,2);assert.equal(s.rpg50.arena,null);
 assert.equal(s.moedas,38);assert.equal(s.rpg50.vida,42);
});
test('RPG · cultivo exige rega, irrigação automatiza dias, expansão e reprodução',()=>{
 const {ir,s}=criar(r=>{r.limite=1;r.cultivos[0].dias=2});
 ir('plantar',1);ir('dormir');assert.throws(()=>ir('colher',1));assert.throws(()=>ir('plantar',1));
 ir('regar');ir('dormir');assert.throws(()=>ir('colher',1));
 ir('expandir');ir('plantar',1);ir('irrigar');ir('dormir');ir('colher',1);
 assert.throws(()=>ir('colher',1));ir('alimentar',1);ir('cruzar',1);
 assert.throws(()=>ir('produzir',1));ir('dormir');ir('produzir',1);ir('colher',1);
 assert.equal(s.rpg50.itens[7],2);assert.equal(s.rpg50.animais[0].total,3);
});
test('RPG · serviço, local, comandos e entradas forjadas',()=>{
 const {ir,p,s,cmd}=criar(r=>r.postos[0].servico='loja');
 assert.throws(()=>ir('lutar'));assert.throws(()=>ir('comprar',0));
 assert.throws(()=>R.agir(p,s,{...cmd('comprar',1),preco:0}));
 s.mapa='outra';assert.throws(()=>ir('comprar',1));
});

test('RPG · o motor exige alcance e reconstitui arena, progressão e cultivo pelo histórico',()=>{
 const M=require('./motor'),p=structuredClone(require('./provas30/campo.json'));
 p.rpg50=R.criar();p.rpg50.postos=[{objeto:'horta',inimigo:1,servico:'tudo'}];
 const s=M.iniciar(p),cmd=(acao,id=0)=>({tipo:'rpg50',objeto:'horta',acao,id});
 assert.throws(()=>M.agir(p,s,cmd('plantar',1)),/alcance/);
 const log=M.caminho(p,s,p.mapas[0].objetos.find(o=>o.id==='horta').i).map(i=>({tipo:'passo',i}));
 log.push(cmd('plantar',1),cmd('regar'),cmd('dormir'),cmd('colher',1),cmd('aprender',1),cmd('lutar'),cmd('magia',1));
 for(const c of log)M.agir(p,s,c);
 assert.deepEqual(M.retomar(p,JSON.parse(JSON.stringify(log))),s);
 for(let i=0;i<5;i++){const c=cmd('pulso');M.agir(p,s,c);log.push(c)}
 const fim=cmd('magia',1);M.agir(p,s,fim);log.push(fim);
 assert.equal(s.rpg50.vitorias,1);assert.deepEqual(M.retomar(p,log),s);
});
test('Grimório de campanha · distância e recarga independentes dos talentos',()=>{
 const {p,s,ir,pulsos}=criar(r=>{r.inimigos[0].vida=80;r.ritmo=150});
 p.vida50={habilidades:[{nome:'Gume',mana:4,dano:10,alcance:1,recarga:0.8,efeito:'gelo',potencia:1,duracao:3}]};
 R.validar(p);ir('lutar');
 assert.throws(()=>ir('conjurar',1),/alcance/);assert.equal(s.rpg50.mana,18);
 pulsos(24);ir('conjurar',1);assert.equal(s.rpg50.arena.vida,70);
 const mana=s.rpg50.mana;
 pulsos(5);assert.throws(()=>ir('conjurar',1),/recarga/);assert.equal(s.rpg50.mana,mana);
 pulsos(1);ir('conjurar',1);assert.equal(s.rpg50.arena.vida,60);
});
test('Grimório · todos os registros da referência são executáveis com atributos adequados',()=>{
 const ref=require('./referencia50.cjs').catalogos(),V=require('./vida50');
 const habilidades=V.linhas('habilidades',require('./referencia50.cjs').col(ref.habilidades));
 assert.equal(habilidades.length,45);
 for(const [i,h] of habilidades.entries()){
   const {p,s,ir,pulsos}=criar(r=>{r.classes[0].mana=90;r.inimigos[0].vida=150});
   p.vida50={habilidades};R.validar(p);ir('plantar',1);ir('equipar',2);ir('lutar');pulsos(24);ir('atacar');
   const mana=s.rpg50.mana,vida=s.rpg50.arena.vida;
   assert.match(ir('conjurar',i+1),new RegExp(h.nome));
   assert.equal(s.rpg50.mana,mana-h.mana);assert.equal(s.rpg50.arena.vida,vida-h.dano);
   if(h.efeito==='cura')assert.equal(s.rpg50.vida,42);
   if(h.efeito==='reparo')assert.equal(s.rpg50.uso[2],15);
   if(h.efeito==='rega')assert.equal(s.rpg50.plantas[0].agua,1);
   if(h.efeito==='veneno'){pulsos(7);assert.equal(s.rpg50.arena.vida,vida-h.dano-2)}
 }
});
test('Grimório · mana insuficiente, custo negativo e efeito desconhecido',()=>{
 const {p,s,ir}=criar(),h={nome:'Eco',dano:0,mana:30,alcance:0,recarga:5,efeito:'cura',potencia:30,duracao:0};
 p.vida50={habilidades:[h]};R.validar(p);ir('lutar');
 const inicial=structuredClone(s);assert.throws(()=>ir('conjurar',1),/Mana/);assert.deepEqual(s,inicial);
 h.mana=-1;assert.throws(()=>R.validar(p));h.mana=5;h.efeito='inexistente';assert.throws(()=>R.validar(p));
});
