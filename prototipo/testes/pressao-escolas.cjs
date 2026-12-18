'use strict';
// Encontro ativo. O alvo conserva vida, defesas e IA do piso. Herói não esquiva.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),D=require('../aventura-dados'),G=require('../grimorio');
const pressure=require('../pressao-escolas'),templates=new Map(),steps=20;
for(const depth of [1,10,20,21,35,50,70,90,100,101]){
 const ordinary=pressure.factors({type:'enemy_cave_bat'},depth);
 assert.equal(ordinary.hp>1,depth>20&&depth<=100);
 assert.equal(ordinary.damage>1,depth>20&&depth<=100);
 assert.deepEqual(pressure.factors({type:'enemy_cave_bat',boss:true},depth),{hp:1,damage:1});
}
const builds=[
 ['Espada','light','dexterity',['sword_iron','sword_steel','sword_meteoric'],'L2 C02 C06 C18 C21 L3 C01','C21 L2 C06 L3','C01 L2'],
 ['Arco','ranged','dexterity',['bow_basic','bow_steel','bow_meteoric'],'D01 D02 D03 D05 D06 D08 D10','D10 D05 D06 D08','D01 D03'],
 ['Cajado','evocation','intelligence',['staff_apprentice','staff_oak','staff_meteoric'],'E1 M03 M05 M10 M18 M09 M14','E1 M10 M18 M05','E1 M03']
];
function floor(depth){
 if(!templates.has(depth)){
   const s=E.novo();s.adv.world=713;s.adv.floor=depth;s.scene='cave';A.arrive(s);
   const all=s.adv.visited['1-'+depth].enemies;
   const common=all.filter(e=>!e.sealed&&!e.boss&&!D.enemies[e.type].mini&&!D.enemies[e.type].elite);
   assert(all.filter(e=>e.boss).every(e=>!e.schoolPressure));
   assert(common.every(e=>(e.schoolPressure??1)===pressure.factors(e,depth).damage));
   // Uma vítima ferida e outra em formato antigo sem multiplicador.
   const save=structuredClone(s),sample=save.adv.visited['1-'+depth].enemies;
   sample[1].hp-=2;delete sample[2].schoolPressure;
   const snapshot=list=>list.map(e=>[e.id,e.hp,e.maxHp,e.schoolPressure]);
   const expected=snapshot(sample);
   let raw;
   assert(E.salvar(save,'teste',{getItem:()=>null,setItem:(_,v)=>raw=v}));
   const copy=E.carregar('teste',{getItem:()=>raw});A.arrive(copy);
   assert.deepEqual(snapshot(copy.adv.visited['1-'+depth].enemies),expected);
   templates.set(depth,{comum:common.filter(e=>!e.eliteAffix),elite:common.filter(e=>e.eliteAffix),chefe:all.filter(e=>e.boss)});
 }
 return templates.get(depth);
}
const px=(s,e)=>Math.hypot((s.x-e.x)*globalThis.PisoCaverna.width,(s.y-e.y)*globalThis.PisoCaverna.height);
function simulate(depth,tier,build,kind,i,mode,control){
 const [name,school,key,weapons,route,full,early]=build,s=E.novo(),a=s.adv;
 s.level=depth;s.scene='cave';s.x=.5;s.y=.6;s.bag.item_ammo_arrow_wood=100;
 const rank=tier?3:1,skills=(tier?full:early).split(' '),w='weapon_'+weapons[tier];
 let order=route;
 if(tier&&i%3===0&&school==='light'){skills[3]='C11';order='L2 C02 C06 C11 C18 C21 C01'}
 if(tier&&i%3===0&&school==='ranged')skills.splice(0,4,'D01','D10','D06','D08');
 if(tier&&i%3===1&&school==='evocation'){skills.splice(0,4,'M03','E1','M08','M18');order='E1 M03 M08 M10 M18 M09 M14'}
 a.world=713+i;a.floor=depth;a.grace=0;a.points=a.awarded=Math.floor(depth/2);a.right=w;a.durability[w]=100;a.heading='right';
 a.worn={armor:'item_armor_'+['light_leather','medium_steel','medium_bromecian'][tier]};
 const c=Math.floor((depth-1)*.25),n=Math.floor((depth-1)*.15);
 a.attributes={constitution:c,[key]:depth-1-c-n,[key==='intelligence'?'willpower':'breath']:n};
 const sequence=tier?order.split(' '):skills;
 a.grimPractice={};
 for(const id of sequence){
   a.grimPractice[id]=100;
   for(let j=0;j<(skills.includes(id)?rank:1);j++){
     assert.equal(G.check(a,G.catalog[id]),'',name+' '+id);
     G.buy(s,id,j);
   }
 }
 if(mode){
   const spec=G.specialties[school][i%3];
   a.specializations={[school]:spec.id};a.evolutions=Object.fromEntries(skills.map(id=>[id,i%2?'a':'b']));
   assert.equal(G.specialty(a,school),spec.id);
 }
 a.slots=skills.map(id=>G.catalog[id].action);
 const limits=A.limits(s);Object.assign(s,{hp:limits.hp,energy:limits.energy,mana:limits.mana});
 const list=floor(depth)[kind==='trio'?'comum':kind];assert(list.length);
 const foes=Array.from({length:kind==='trio'?3:1},(_,j)=>{
   const e=structuredClone(list[(i+j)%list.length]),x=s.x+(38+(i%5)*4+Math.abs(j-1)*8)/globalThis.PisoCaverna.width,y=s.y+(kind==='trio'?(j-1)*31:0)/globalThis.PisoCaverna.height;
   if(control&&e.schoolPressure){
     e.hp=e.maxHp=Math.round(e.hp/pressure.factors(e,depth).hp);
     delete e.schoolPressure;
   }
   return Object.assign(e,{x,y,postX:x,postY:y,pack:'pack-test'});
 });
 a.visited['1-'+depth]={depth,layout:1,enemies:[...foes],nodes:[],sites:[],terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16},formations:[]}};
 let taken=0,casts=0,basics=0,elapsed=0,contact=false;
 for(let step=0;step<450&&!a.dead&&foes.some(e=>e.hp>0);step++){
   if(step%8===0){
     const e=foes.filter(e=>e.hp>0).sort((x,y)=>px(s,x)-px(s,y))[0];A.act(s,'av:target:'+e.id);
     let cast=false;
     for(const [k,id] of skills.entries()){
       const d=G.catalog[id];if(a.cooldowns[d.action]>a.clock)continue;
       if(name==='Espada'&&px(s,e)>68)continue;
       if(A.act(s,'av:slot:'+k)===d.name){casts++;cast=true;break}
     }
     if(!cast){A.act(s,'av:light');basics++}
   }
   const hp=s.hp;A.tick(s,.1);elapsed+=.1;taken+=Math.max(0,hp-s.hp);
   if(foes.some(e=>e.uses>0))contact=true;
 }
 const win=!a.dead&&foes.every(e=>e.hp<=0);
 return {win,death:!!a.dead,elapsed,taken,casts,basics,contact,hp:limits.hp,life:foes.reduce((total,e)=>total+e.maxHp,0),name};
}
const med=ns=>{const a=ns.sort((a,b)=>a-b);return a.length?((a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2).toFixed(1):'—'};
const out=['# Pressão em encontros ativos','',
 'Simulação de laboratório no protótipo com node prototipo/testes/pressao-escolas.cjs. Herói e criaturas no mesmo nível. Vida, espécie e IA de criaturas geradas no mundo 713. O encontro usa arena plana. Cada variação altera distância inicial, amostra de espécies ou afixos e semente de combate. Grupos sintéticos de três comuns do andar. As espécies podem se repetir. Chefes conservam ações e fases, sem geometria da sala original.','',
 'Espada, arco e cajado com prioridade de técnicas a cada 0,8 s e ataques leves nos intervalos livres. Sem esquiva, poções, reposicionamento voluntário ou companheiro. Equipamento concedido, prática adiantada e compras pelo grimório. 25% dos pontos em Constituição, 15% em Fôlego ou Vontade, demais em Destreza ou Inteligência, com arredondamento para baixo nas parcelas secundárias. Início com duas técnicas I. Demais andares com quatro III. Em cada par de ensaios o modo base deixa as novas escolhas em branco. O modo avançado alterna as três especializações da árvore e os dois ramos de evolução ao longo das 20 sementes de cada arma.','',
 'As linhas sem pressão retiram o bônus de PV e dano do encontro gerado. As demais mantêm o ajuste de produção. Sem ajuste em chefes ou primeiros andares. Elite aqui é um inimigo comum com afixo. Nível 10 usa Avanço de Aço, Presa de Tandra ou Maré da Fonte na abertura. Nos outros níveis, a rotação inclui Arrancada para o Duelista, marca para o Caçador e gelo para o Mago Glacial. As rotações são iguais entre cada par de controles.','',
 'Por linha, 60 lutas de até 45 s. Tempo mediano apenas nas vitórias. Dano recebido bruto por etapa, limitado pela vida antes do golpe fatal. Ataque indica quantas lutas tiveram ao menos uma ação liberada pela composição inicial. Não equivale a um acerto. Mortes e estouros de tempo aparecem separados.','',
 '| Andar | Encontro | Escolhas | Vida inimiga | Vitórias | Mortes | Limite | Segundos | Dano recebido | Ataque |','|---|---|---|---:|---:|---:|---:|---:|---:|---:|'];
let total=0;
for(const [tier,depth] of [10,50,90].entries())for(const kind of ['comum','trio','elite','chefe'])for(const variant of (!tier?[0]:kind==='chefe'?[0,1]:[0,1,2,3])){
 const control=variant>=2,mode=variant%2;
 const all=builds.flatMap(b=>Array.from({length:steps},(_,i)=>simulate(depth,tier,b,kind,i,mode,control)));
 total+=all.length;
 const wins=all.filter(r=>r.win),deaths=all.filter(r=>r.death).length;
 const line='| '+[depth,kind,(mode?'avançado':'base')+(control?' • sem pressão':''),med(all.map(r=>r.life)),wins.length,deaths,all.length-wins.length-deaths,med(wins.map(r=>r.elapsed)),med(all.map(r=>r.taken)),all.filter(r=>r.contact).length].join(' | ')+' |';
 out.push(line);console.log(line);
}
out.push('','Total de '+total+' confrontos. As mortes deste herói estacionário representam exposição deliberada a ataques anunciados. Não indicam a chance de vitória de um jogador em campanha.','');
fs.writeFileSync(path.join(__dirname,'../evidencia/pressao-escolas.md'),out.join('\n'));
