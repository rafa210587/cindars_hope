'use strict';
// Pressão controlada e orçamento de quatro atalhos. Sem rotação de ataques básicos.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio'),setup=require('./grimorio-arena.cjs')(av,g);
const plans=[
 ['heavy','C20 P1 C10 C03','hammer_iron','strength'],
 ['light','C21 L2 C06 L3','dagger_copper','dexterity'],
 ['ranged','D10 D05 D06 D08','bow_basic','dexterity'],
 ['evocation','E1 M18 M10 M05','staff_apprentice','intelligence'],
 ['conjuration','J1 M20 M21 M23','staff_apprentice','intelligence'],
 ['necromancy','N1 N3 M11 N4','staff_apprentice','intelligence'],
 ['abjuration','A1 A3 M06 M15','staff_apprentice','intelligence'],
 ['survival','S20 S10 S05 S21','sword_iron','constitution'],
 ['crafting','O20 O21 O03 O18','hammer_iron','intelligence']
].map(([id,spells,w,attribute])=>{
 const skills=spells.split(' ');
 for(const code of skills)assert.equal(g.catalog[code].school,id);
 return {id,skills,w:'weapon_'+w,attribute,name:g.schools.find(s=>s.id===id).name};
});
const median=values=>{const x=values.slice().sort((a,b)=>a-b);return Math.round((x[Math.floor((x.length-1)/2)]+x[Math.floor(x.length/2)])/2)};
function run(plan,rank,seed,count,level=50,boss=null){
 const {skills,w,attribute}=plan;
 const {s,p,e}=setup(skills[0],rank,0,level),f=p.visited['1-1'];
 p.world=seed;p.grace=0;p.right=w;p.durability[w]=100;
 if(plan.prepare)plan.prepare(s);
 else p.attributes={[attribute]:Math.floor(level*.6)};
 s.bag.item_ammo_arrow_wood=100;
 s.bag.item_consumable_bomb_physical=50;
 s.bag.item_consumable_camp_supply=50;
 s.bag.item_consumable_field_dressing=50;
 for(const [i,id] of skills.entries()){
   const d=g.catalog[id];
   if(plan.prepare)assert.equal(g.rank(p,id),rank);
   else p.ranks[d.storage]=rank;
   av.act(s,'av:equipSkill:'+i+':'+d.action);
   assert.equal(p.slots[i],d.action);
 }
 s.hp=av.limits(s).hp;s.energy=av.limits(s).energy;s.mana=av.limits(s).mana;
 const start=s.hp;
 let random=seed;
 const rand=()=>((random=Math.imul(1664525,random)+1013904223>>>0)/4294967296);
 const positions=Array.from({length:count},(_,i)=>({x:s.x+(i===0?32:19+rand()*35)/globalThis.PisoCaverna.width,y:s.y+(i===0?0:(rand()-.5)*58)/globalThis.PisoCaverna.height}));
 const targets=f.enemies=positions.map((pt,i)=>({...e,...pt,id:'bat'+i,level,hp:100000,maxHp:100000,next:120,postureStun:120}));
 if(boss){
   Object.assign(targets[0],{type:boss.type,boss:true,phase:1,level:boss.level});
   p.floor=level;p.visited['1-'+level]=f;f.depth=level;
 }
 av.act(s,'av:target:bat0');
 const damage=()=>targets.reduce((total,v)=>total+100000-v.hp,0);
 let hits10=0,actions=0,mana=0,energy=0,recovery=0,damageReceived=0,control=0;
 const counts=skills.map(()=>0);
 const observe=before=>{if(s.hp>before)recovery+=s.hp-before;else damageReceived+=before-s.hp};
 for(let step=0;step<300;step++){
   plan.input?.(s,step);
   if(step%5===0){
     for(let i=0;i<count;i++)Object.assign(targets[i],positions[i]);
     for(let n=0;n<skills.length;n++){
       const id=skills[n],d=g.catalog[id];
       if((p.cooldowns[d.action]||0)>p.clock)continue;
       if(g.restore.has(id)&&s.hp>=av.limits(s).hp)continue;
       const hp=s.hp,mp=s.mana,ep=s.energy;
       const result=g.withAim(s,d,positions[0],()=>av.act(s,'av:slot:'+n));
       observe(hp);
       if(result!==d.name)continue;
       mana+=mp-s.mana;energy+=ep-s.energy;actions++;counts[n]++;break;
     }
   }
   if(step%20===0)f.shots=[{id:'bat0',x:s.x,y:s.y,dx:-1,dy:0,left:100,speed:80,damage:5,element:'physical',statuses:[]}];
   const hp=s.hp;av.tick(s,.2);observe(hp);
   for(const foe of targets)if(foe.slow>p.clock||foe.distracted>p.clock)control+=.2;
   if(step===49)hits10=damage();
   assert(!p.dead&&Number.isFinite(s.mana)&&Number.isFinite(s.energy));
 }
 return {hits10,hits60:damage(),actions,counts,mana,energy,recovery,damageReceived,remaining:s.hp,start,control,arrows:100-s.bag.item_ammo_arrow_wood};
}
module.exports={run,median};
if(require.main!==module)return;
const out=['# Balanço das nove árvores','',
 'Ensaio controlado das técnicas equipadas. A simulação usa o runtime do protótipo. Os quatro atalhos recebem a mesma patente e não há passivas, ataques básicos, companheiro ou consumíveis de recuperação. Técnicas são concedidas diretamente para isolar a contribuição da patente, sem simular o custo dos pré-requisitos.','',
 'Nível 50, 30 no atributo principal, equipamento inicial, alvo a 32 unidades e vizinhos a 19–54 unidades. Vinte sementes de 713 a 732 alteram mundo e distribuição dos vizinhos. A arena aberta fixa os alvos por um segundo entre reposições, desliga os ataques espontâneos e emite um tiro físico de potência 5 a cada quatro segundos. Uma tentativa bem-sucedida por segundo, em ordem de prioridade, sem repetir ordens de invocação. Reagentes e flechas com estoque suficiente. A cura efetiva é o ganho líquido por etapa. Controle em segundos-alvo de lentidão ou distração.','',
 'Medianas por cenário. A coluna de dano compara 10 e 60 segundos. Comparar defesa, suporte e ataque separadamente. Diferenças de arma, preço de insumos, terreno, natureza estacionária e ordem de ações influenciam o resultado.',''];
let total=0;
const alerts=[];
for(const count of [1,3,6]){
 const rotations=[];
 out.push('## '+count+(count===1?' alvo':' alvos'),'','| Árvore | Patente | Dano 10 s | Dano 60 s | Dano recebido | Cura | Controle | Mana gasta | Vigor gasto | Ações |','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|');
 for(const plan of plans){
   for(const rank of [1,2,3]){
     const rows=Array.from({length:20},(_,i)=>run(plan,rank,713+i,count));
     total+=rows.length;
     const metrics=['hits10','hits60','damageReceived','recovery','control','mana','energy','actions'].map(key=>median(rows.map(r=>r[key])));
     assert(metrics.every(Number.isFinite));assert(metrics.at(-1)>0);
     out.push('| '+[plan.name,'I'.repeat(rank),...metrics].join(' | ')+' |');
     if(rank===3)rotations.push({id:plan.id,name:plan.name,metrics});
     if(rank===3)console.log(count,plan.id,...metrics,plan.skills.map((_,j)=>median(rows.map(r=>r.counts[j]))).join('/'));
   }
 }
 out.push('');
 const offensive=rotations.filter(item=>!['abjuration','survival'].includes(item.id));
 for(const column of [0,1]){
   const baseline=median(offensive.map(item=>item.metrics[column]));
   const above=offensive.filter(item=>item.metrics[column]>baseline*1.15);
   alerts.push('| '+count+' | '+(column?'60 s':'10 s')+' | '+baseline+' | '+(above.map(item=>item.name+' (+'+Math.round(100*(item.metrics[column]/baseline-1))+'%)').join(', ')||'—')+' |');
 }
}
out.push('## Pontos para investigar','','Comparação de sete rotações ofensivas ou híbridas. As duas de sustentação, Abjuração e Sobrevivência, ficam fora desta mediana. Uma diferença acima de 15% merece teste de campo com reposicionamento, custos reais de munição e resistência dos alvos. O combate pesado também absorve golpes. As conjurações oferecem controle e a Necromancia recupera PV.','','| Alvos | Janela | Mediana do grupo | Acima de 15% |','|---:|---:|---:|---|',...alerts,'');
out.push('## Curva de potência e guardiões','','Dano em 10 s e 60 s na patente III. Um alvo com vida ampliada, sem deslocamento ou mudança de fase. As colunas de guardião copiam espécie e nível dos andares 10/50/100 do mundo 713, mantendo os 20 ensaios com a defesa do andar. O objetivo é comparar dano e resistências, sem afirmar vitória em uma luta real. Atributo principal de 60% do nível. O nível 10 com quatro habilidades III é um ensaio artificial de potência, não uma compra válida.','','| Árvore | N10 | N25 | N50 | N75 | N100 | Chefe 10 | Chefe 50 | Chefe 100 |','|---|---|---|---|---|---|---|---|---|');
const bosses=[10,50,100].map(level=>{
 const s=require('../estado').novo();s.scene='cave';s.adv.floor=level;s.adv.world=713;av.arrive(s);
 const boss=s.adv.visited['1-'+level].enemies.find(e=>e.boss);
 assert(boss);return [level,boss];
});
for(const plan of plans){
 const row=[plan.name];
 for(const [level,boss] of [[10],[25],[50],[75],[100],...bosses]){
   const rows=Array.from({length:20},(_,i)=>run(plan,3,713+i,1,level,boss));
   total+=rows.length;
   row.push(median(rows.map(r=>r.hits10))+' / '+median(rows.map(r=>r.hits60)));
 }
 out.push('| '+row.join(' | ')+' |');
}
out.push('','## Prioridade e reprodução','');
for(const p of plans)out.push('- **'+p.name+'** — '+p.skills.map(id=>g.catalog[id].name).join(' → ')+'.');
out.push('','Executar `node prototipo/testes/balanco-escolas.cjs`. Foram concluídas '+total+' simulações. As comparações de eficiência não substituem duelos móveis, inimigos com imunidade, curvas de progressão ou testes com jogadores.','');
fs.writeFileSync(path.join(__dirname,'../evidencia/balanco-escolas.md'),out.join('\n'));
console.log('PASS',total);
