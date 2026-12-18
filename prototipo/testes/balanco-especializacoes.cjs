'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio');
const {run,median}=require('./balanco-escolas.cjs');
const schools={
 heavy:['hammer_iron','strength','C03 P1 C08 C10 C15 C20 C16 C23','C20 P1 C10 C03'],
 light:['dagger_copper','dexterity','L2 C02 C06 C18 C21 L3 L1','C21 L2 C06 L3'],
 ranged:['bow_basic','dexterity','D01 D02 D03 D05 D06 D08 D10 D17 D21','D10 D05 D06 D08'],
 evocation:['staff_apprentice','intelligence','E1 M01 M03 M05 M08 M10 M18','E1 M10 M18 M05'],
 conjuration:['staff_apprentice','intelligence','J1 M16 M02 J2 M20 M21 JP1 M12 J3 M23','J1 M20 M21 M23'],
 necromancy:['staff_apprentice','intelligence','N1 N3 M11 N4 NP1 N5 NP3 N6','N1 N3 M11 N4'],
 abjuration:['staff_apprentice','intelligence','M06 M15 A1 M04 M07 A3 M17 A4 AP1','A1 A3 M06 M15'],
 survival:['sword_iron','constitution','S01 S02 S05 S06 S10 S17 S20 S21','S20 S10 S05 S21'],
 crafting:['hammer_iron','intelligence','O01 O02 O03 O06 O10 O17 O18 O20 O21 O05 O11 O04 O08 O13 O19 O23','O20 O21 O03 O18']
};
const custom={
 duelist:'L1 C18 L2 L3',hunter:'D01 D21 D06 D08',pyro:'M01 M05 E1 M10',ice:'M03 M08 E1 M05',
 blade:'M21 M20 J1 M23',rift:'M20 M21 M23 J1',druid:'J1 S20 S10 S21',bastion:'M06 A4 A1 A3',
 alchemist:'O11 O03 O05 O23',smith:'O06 O03 O18 O20'
};
const results=[],logs=[];
function prepare(s,school,options,spec,mode){
 const a=s.adv,[,attr,route]=schools[school],magic=attr==='intelligence'&&school!=='crafting';
 s.bag.item_consumable_irrigator_charge=30;s.bag.item_consumable_repair_kit_standard=10;
 s.scene='farm';a.ranks={};a.slots=[];a.points=25;a.grimPractice={};
 a.attributes={[attr]:29,[magic?'willpower':'breath']:12,constitution:attr==='constitution'?37:8};
 assert.equal(av.attributePoints(s),0);
 const pending=route.split(' ');
 if(spec.id==='druid')pending.push('J1','S03','S04','S07');
 for(let round=0;round<5;round++){
   for(const id of pending){
     const d=g.catalog[id];a.grimPractice[id]=g.threshold(id,2);
     while(g.rank(a,id)<(options.includes(id)?3:1)&&!g.check(a,d))g.buy(s,id,g.rank(a,id));
   }
 }
 assert.equal(options.every(id=>g.rank(a,id)===3),true,spec.id+' '+JSON.stringify(a.ranks));
 assert(a.points<=10&&a.points>=0);
 if(mode){
   av.act(s,'av:choose:spec:'+school+':'+spec.id);assert.equal(g.specialty(a,school),spec.id);
   if(mode!=='spec')for(const id of options){
     av.act(s,'av:choose:evo:'+id+':'+mode);assert.equal(a.evolutions[id],mode);
   }
 }
 s.scene='cave';
}
module.exports={schools,custom,prepare};
if(require.main===module){
let total=0;
for(const [school,defs] of Object.entries(g.specialties))for(const spec of defs){
 const [weapon,,,rotation]=schools[school],skills=(custom[spec.id]||rotation).split(' ');
 const metrics=[];
 for(const mode of [null,'spec','a','b']){
   const plan={skills,w:'weapon_'+(['blade','duelist'].includes(spec.id)?'sword_iron':weapon),prepare:s=>prepare(s,school,skills,spec,mode),
    input(s,step){
      if(['rage','medic','priest','reaper'].includes(spec.id)&&!step)s.hp=Math.ceil(s.hp*.65);
      if(spec.id==='smith'&&!step)s.adv.durability[s.adv.right]=20;
      if(['smith','blade'].includes(spec.id)&&step%10===4)av.act(s,'av:light');
      if(['paladin','duelist'].includes(spec.id)&&step%20===0)av.act(s,'av:block');
      if(spec.id==='monk'&&step%20===0)av.act(s,'av:dodge');
      if(spec.id==='pack'&&step%50===4)av.act(s,'av:slot:0');
    }};
   const groups=[1,6].map(n=>Array.from({length:20},(_,i)=>run(plan,3,713+i,n)));
   const med=(key,index=0)=>median(groups[index].map(row=>row[key]));
   metrics.push([med('hits10'),med('hits60'),med('hits60',1),med('remaining'),med('actions'),med('mana'),med('energy')]);
   total+=40;
 }
 const change=i=>metrics[0][i]?Math.round((metrics[1][i]/metrics[0][i]-1)*100)+'%':'—';
 results.push('| '+[spec.name,skills.join(' '),metrics.map(r=>r[1]).join(' / '),metrics.map(r=>r[2]).join(' / '),metrics.map(r=>r[3]).join(' / '),change(1),change(2)].join(' | ')+' |');
 logs.push('| '+[spec.name,...[0,4,5,6].map(n=>metrics.map(r=>r[n]).join(' / '))].join(' | ')+' |');
}
assert.equal(total,4320);
const lines=['# Especializações no nível 50','',
'Cada coluna agrupa quatro medianas na mesma ordem. Ficha sem escolhas / especialização / especialização com todas as evoluções A / especialização com todas as evoluções B. Os percentuais comparam a segunda ficha com a primeira, mantendo arma, atributos, pontos investidos e ordem de ação.','',
'| Especialização | Atalhos | Dano 60 s | Dano em seis | PV finais | Variação solo | Variação grupo |','|---|---|---|---|---|---:|---:|',...results,'',
'| Especialização | Dano 10 s | Ações de técnica | Mana bruta | Vigor bruto |','|---|---|---|---|---|',...logs,'',
'Comando `node prototipo/testes/balanco-especializacoes.cjs`. São 4.320 ensaios de um minuto com o motor de balanco-escolas.cjs, 20 sementes por condição (713–732), contra uma ou seis presas de PV ampliados. A ficha compra as técnicas e pré-requisitos até o limite de 25 pontos com prática adiantada. São 29 pontos no atributo principal, 12 em Vontade para as escolas mágicas ou Fôlego para as demais, e 8 em Constituição. Atributo principal de Ofício é Inteligência.','',
'Equipamento concedido e insumos abundantes. Presas a curta distância retornam à formação inicial a cada segundo. Um projétil programado a cada quatro segundos. O roteiro tenta guarda para Paladino e Duelista, esquiva para Monge, ordem para Mestre das Feras e ataques básicos adicionais para Ferreiro e Espadachim. Berserker, Médico, Sacerdote e Ceifador iniciam com 65% da vida. A coluna de vigor mede gastos de técnicas. Sem aliados, deslocamento livre do inimigo ou situação de abate. A arena não valoriza toda a utilidade de controle, execução, deslocamento, reparo, economia e sobrevivência. As comparações de ganho são internas a cada linha.',''];
fs.writeFileSync(path.join(__dirname,'../evidencia/balanco-especializacoes.md'),lines.join('\n'));
console.log('OK',total);
}
