'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const av=require('../aventura'),g=require('../grimorio'),setup=require('./grimorio-arena.cjs')(av,g);
const {run,median}=require('./balanco-escolas.cjs');
const axes=['strength','dexterity','intelligence','constitution','breath','willpower'];
// Uma ocorrência por técnica equipada compra as três patentes. Demais nós compram apenas uma.
const designs=[
 ['Ruptura','hammer_iron','C20 P1 C10 C03','P1 C03 C08 C10 C15 C20',0,4],
 ['Duelista','sword_iron','C21 L2 C06 L3','L2 C02 C06 C18 C21 L3',1,0],
 ['Duelista de aço','sword_steel','C21 L2 C06 L3','L2 C02 C06 C18 C21 L3',1,0],
 ['Duelista de cobre','dagger_copper','C21 L2 C06 L3','L2 C02 C06 C18 C21 L3',1,0],
 ['Duelista de adaga','dagger_steel','C21 L2 C06 L3','L2 C02 C06 C18 C21 L3',1,0],
 ['Chuva lunar','bow_basic','D10 D05 D06 D08','D01 D02 D03 D05 D06 D08 D10',1,0],
 ['Caçada solar','bow_basic','D01 D21 D06 D08','D01 D03 D06 D08 D10 D17 D21',1,4],
 ['Tempestade','staff_apprentice','E1 M10 M18 M05','E1 M03 M05 M10 M18',2,5],
 ['Combustão','staff_apprentice','M11 M05 E1 M10','N1 M11 E1 M03 M05 M10',2,5],
 ['Vórtice','staff_apprentice','M20 M18 M21 J1','J1 M02 M20 M21 E1 M03 M09 M05 M08 M10 M19 M18',2,5],
 ['Ceifador','staff_apprentice','N1 N3 M11 N4','N1 N3 M11 N4',2,5],
 ['Bastião','staff_apprentice','A1 A3 M06 M15','M06 M15 A1 M07 A3',2,3],
 ['Espinhos','sword_iron','S20 S10 S05 S21','S01 S02 S05 S06 S10 S17 S20 S21',3,4],
 ['Cerco','hammer_iron','O20 O21 O03 O18','O01 O02 O03 O06 O10 O17 O18 O20 O21',2,4],
 ['Lobo e bosque','staff_apprentice','J1 S20 M03 M05','J1 S01 S02 S05 S06 S10 S03 S04 S07 S17 S18 S20 M01 M03 M05',2,3]
];
function prepare(s,skills,route,attrs){
 const a=s.adv;a.ranks={};a.points=25;a.attributes={};a.slots=[];a.grimPractice={};
 for(const [key,n] of Object.entries(attrs))for(let j=0;j<n;j++)av.act(s,'av:attribute:'+key);
 assert.equal(av.attributePoints(s),0);
 for(const id of route.split(' ')){
   a.grimPractice[id]=g.threshold(id,2);
   for(let j=0;j<(skills.includes(id)?3:1);j++){
     assert.equal(g.check(a,g.catalog[id]),'',id+' em '+route);
     g.buy(s,id,j);
   }
 }
}
const rows=[],routes=[];
for(const [name,w,actions,route,main,alt] of designs){
 const skills=actions.split(' ');
 for(const [x,y] of [[49,0],[39,10],[30,19],[29,20],[19,30],[9,40],[0,49]]){
   const attrs={[axes[main]]:x,[axes[alt]]:y};
   const plan={skills,w:'weapon_'+w,prepare:s=>prepare(s,skills,route,attrs)};
   const {s}=setup(skills[0],3,0,50);plan.prepare(s);
   if(x===49)routes.push('| '+[name,w,25-s.adv.points,route,skills.map(id=>g.catalog[id].name).join(' → ')].join(' | ')+' |');
   const samples=[1,6].map(n=>Array.from({length:20},(_,i)=>run(plan,3,713+i,n)));
   if(name.startsWith('Duelista'))assert(samples.flat().every(r=>r.counts.every(n=>n>0)),name);
   const m=(key,j=0)=>median(samples[j].map(r=>r[key]));
   rows.push('| '+[name,axes[main]+' '+x+' + '+axes[alt]+' '+y,m('hits10'),m('hits60'),m('hits60',1),m('start'),m('damageReceived'),m('recovery'),m('actions'),m('mana'),m('energy'),m('arrows')].join(' | ')+' |');
 }
}
const growth=[];
for(const [code,key] of [['P1',0],['L2',1],['D08',1],['M05',2],['M06',2],['S05',3],['O03',2]]){
 const {s,p,d}=setup(code,3,0,50);
 const values=[0,10,20,30,40,49].map(n=>{
   p.attributes={[axes[key]]:n};
   const q=av.grimProfile(s,code,3);
   return d.damage?Math.round(g.perHit(d,q)*(code==='M05'?.82:1)):q.heal;
 });
 growth.push('| '+[d.name,axes[key],...values].join(' | ')+' |');
}
const levels=[];
for(const code of ['P1','L2','D08','M05','M06','S05','O03']){
 const d=g.catalog[code];
 const stats=[10,25,50,75,100].map(level=>{
   const {s,p}=setup(code,1,0,level);
   const effect=()=>{const q=av.grimProfile(s,code,1);return d.damage?Math.round(g.perHit(d,q)):q.heal};
   const unspent=effect();
   p.attributes={[axes[({L2:1})[code]??[0,1,2,3,2][d.k]]]:level-1};
   return unspent+' / '+effect();
 });
 levels.push('| '+[d.name,...stats].join(' | ')+' |');
}
const lines=['# Atributos e estilos no nível 50','',
'## Crescimento por nível e atributo','',
'Patente I fixa. Cada célula compara pontos livres / todos no atributo indicado na tabela seguinte. Ficha de laboratório, sem exigir desbloqueio. Arma inicial sem reforço.','',
'| Técnica | N10 | N25 | N50 | N75 | N100 |','|---|---:|---:|---:|---:|---:|',...levels,'',
'## Crescimento por investimento','',
'No mesmo nível e na patente III, efeito antes de defesa, crítico, reações ou dano periódico. Varia apenas o atributo indicado. Guarda Elemental mostra barreira e Bálsamo mostra cura. Os pontos restantes ficam livres nesta primeira tabela.','',
'| Técnica | Atributo | 0 | 10 | 20 | 30 | 40 | 49 |','|---|---|---:|---:|---:|---:|---:|---:|',...growth,'',
'## Distribuições com 49 pontos','',
'Medianas de 20 sementes por combinação em 60 segundos. Dano em 10 e 60 segundos contra uma presa e dano total em 60 segundos contra seis. As demais colunas usam uma presa. Gastos brutos. A cura mede ganho líquido por etapa.','',
'| Estilo | Pontos | 10 s | 60 s | Seis | PV iniciais | Dano recebido | Cura | Usos | Mana | Vigor | Flechas |','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',...rows,'',
'## Compras e rotações','',
'| Estilo | Arma | Pontos gastos de 25 | Ordem de compra | Prioridade dos atalhos |','|---|---|---:|---|---|',...routes,'',
'Cada atalho foi comprado até III, os pré-requisitos até I. Prática concedida para isolar acesso por pontos. Rotas válidas, sem buscar o custo mínimo. As comparações de atributos dentro de cada estilo preservam arma, passivas e prioridades.','',
'Ensaio controlado com o mesmo cenário de balanco-escolas.cjs, sementes 713 a 732, andar 1, alvos de nível 50 com vida ampliada e ataques suspensos, um tiro roteirizado a cada 4 s. Uma tentativa bem-sucedida por segundo, sem ataques básicos, aliado ou esquiva. Insumos abundantes, equipamento inicial concedido. Não mede mobilidade, custo de coleta, XP, vitória ou tempo de campanha. Reproduza com node prototipo/testes/atributos-escolas.cjs.',''];
fs.writeFileSync(path.join(__dirname,'../evidencia/atributos-escolas.md'),lines.join('\n'));
console.log('OK',rows.length*40);
