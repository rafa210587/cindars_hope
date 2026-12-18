// Interações locais. O andar guarda somente registros simples, inclusive após abrir atalhos.
(function(){
'use strict';
const blessings={
 Merithus:'Passos do Viajante · +20% de movimento, −20% de vigor no impulso',
 Kanthor:'Balança da Justiça · +25% de defesa, −25% de vigor no bloqueio',
 Kaand:'Fome de Batalha · +18% de dano físico, −10% de vigor nos ataques',
 Finan:'Fortuna Improvável · +30% na chance relativa de saque, +20% de ouro',
 Thoren:'Têmpera Eterna · metade do desgaste, +20% na extração',
 Thandra:'Fruto da Vida · +35% de regeneração de mana e vigor',
 Telisandra:'Instinto Predatório · +15% de velocidade de ataque, +20% de dano contra alvos abaixo de 35% de vida',
 Alihana:'Véu dos Mistérios · sentidos aguçados para perigos, passagens e tesouros, −30% de alcance de detecção inimiga',
 Senya:'Delírio Escarlate · 20% de chance de eco ofensivo com metade da potência',
 Nyx:'Sussurro Final · recupera 3% da vida por abate, +15% de dano contra elites',
 Selen:'Dança das Eternas Formas · −20% de recarga, −15% de mana'
};
const names={lake:'Lágrimas de Anya',camp:'Acampamento abandonado',anvil:'Bigorna esquecida',pack:'Mochila de aventureiro',
 vein:'Veio precioso',garden:'Jardim de cogumelos',wall:'Parede rachada',crystal:'Cristal de mana',remains:'Restos de explorador',
 cart:'Carrinho de mineração',spring:'Fonte subterrânea',cursed:'Baú amaldiçoado',nest:'Ninho de criaturas',eggs:'Ovos misteriosos',
 statue:'Estátua adormecida',unstable:'Cristal instável',tomb:'Sarcófago antigo',spores:'Cogumelos venenosos',oil:'Depósito de óleo'};
const ailments=['rootUntil','chillUntil','weaknessUntil','fearUntil','shadowBlindUntil','confusedUntil','silenceUntil'];
const hardness={unstable:1,oil:1,spores:1,eggs:1,nest:1,garden:1,crystal:2,vein:3};
const fragile=p=>!p.used&&!!hardness[p.type];
const explosive=p=>['unstable','oil','spores'].includes(p.type);
const label=p=>p.type==='altar'?'Altar de '+p.god:p.type==='wall'&&p.used?'Atalho escavado':names[p.type];
const ore='item_material_iron_ore',bomb='item_consumable_bomb_physical';
function create(api){
 const {A,dist,sight,neutral,add,healPlayer,maxHP,maxMana,maxEnergy,makeEnemy,foundGold,minedCount,damage,suffer,hostileStatus,grid,grim,provenance,durabilityMax,rng}=api;
 const px=(p,q)=>dist(p,q)*1280;
 const hostile=(s,f,r)=>f.enemies.some(e=>e.hp>0&&!e.sealed&&!neutral(s,e)&&px(e,s)<r&&sight(s,e,s));
 const spent=(s,p)=>p.type==='lake'?p.entry===(s.adv.expedition||0):p.used;
 function view(s,p,id,band){
   const used=spent(s,p);
   return {...p,used,id,band,label:label(p),revisit:p.type==='wall'&&used};
 }
 function endpoint(f,i){
   const n=f.discoveries?.length||0;
   if(!n||!Number.isInteger(+i)||i<0||i>=2*n)return;
   const p=f.discoveries[i%n];
   if(i<n)return p;
   if(p?.type==='wall'&&p.used&&p.dest)return {...p,...p.dest,dest:{x:p.x,y:p.y}};
 }
 function options(s,f,i){
   const a=s.adv,p=endpoint(f,i),out=[];
   if(!p||s.scene!=='cave'||a.dead||a.festivalMatch||spent(s,p)&&p.type!=='wall')return out;
   const far=px(s,p)>75||!sight(s,s,p);
   const row=(key,title,detail='',reason='')=>out.push(A('discover:'+i+':'+key,title,detail,far?'Aproxime-se de '+label(p)+'.':reason));
   const danger=()=>hostile(s,f,205)||a.lastThreat>a.clock?'Afaste-se do combate.':'';
   switch(p.type){
     case 'altar':{
       if(!blessings[p.god])break;
       const old=a.blessing?.until>a.clock?a.blessing.god:'';
       row(old?'replace-'+old:'pray',old?'Substituir bênção de '+old:'Receber bênção',blessings[p.god]+' · 120 s');break;
     }
     case 'lake':{
       const useful=s.hp<maxHP(a)||s.energy<maxEnergy(a)||s.mana<maxMana(a)||a.dot||ailments.some(k=>a[k]>a.clock);
       row('drink','Beber das águas','+40% de vida, +50% de mana e vigor, purificação e proteção da dupla. Uma vez por expedição.',danger()||(!useful?'Seus vitais já estão completos.':''));break;
     }
     case 'camp':row('rest','Descansar','+30 de vigor e uma provisão de campo',danger());break;
     case 'anvil':row('repair','Reforçar a arma','1 minério de ferro · +25% de integridade',!(a.right&&a.durability[a.right]<durabilityMax(a,a.right))?'Equipe uma arma danificada.':!s.bag[ore]?'Requer minério de ferro.':'');break;
     case 'pack':row('loot','Recolher suprimentos','Poção pequena de vida e 6 flechas');break;
     case 'vein':row('mine','Extrair minério','3 minérios · 8 de vigor',s.energy<8?'Vigor insuficiente.':'');break;
     case 'garden':row('pick','Colher ingredientes','Cogumelos luminosos e esporos');break;
     case 'wall':
       if(p.used)row('cross','Atravessar o atalho','Passagem pela rocha');
       else{
         row('pick','Escavar passagem','Picareta grau 2 · 12 de vigor',a.pick<2?'Requer picareta grau 2.':s.energy<12?'Vigor insuficiente.':'');
         row('blast','Detonar a parede','1 bomba física',!s.bag[bomb]?'Requer bomba física.':'');
       }break;
     case 'crystal':row('drink','Absorver energia','+35% de mana',s.mana>=maxMana(a)?'Mana cheia.':'');row('pick','Extrair cristal arcano');break;
     case 'remains':row('loot','Examinar a bolsa do explorador','Pista de exploração e bandagem');break;
     case 'cart':row('mine','Recolher a carga','2 minérios de ferro');row('push','Empurrar contra o inimigo','Impacto na direção do inimigo visível mais próximo',!f.enemies.some(e=>cartTarget(s,p,e))?'Nenhum alvo à vista.':'');break;
     case 'spring':row('drink','Beber e recolher água','+15 de vigor e uma porção de água');break;
     case 'cursed':{
       const guarded=p.guards?.some(id=>f.enemies.some(e=>e.id===id&&e.hp>0));
       row(p.guards?'loot':'open',p.guards?'Recolher tesouro':'Romper o selo','Derrote os vigias para recolher o tesouro.',guarded?'Ainda há vigias vivos.':'');break;
     }
     case 'nest':row('break','Destruir o ninho','Impedir a chegada de reforços');break;
     case 'eggs':row('pick','Coletar ovos','Extrair essência da casca');row('open','Provocar eclosão','Atrair a ninhada');break;
     case 'statue':row('open','Examinar as runas','Pode despertar um guardião de pedra.');break;
     case 'tomb':row('open','Erguer a tampa','Pode despertar um morto-vivo.');break;
     case 'oil':row('pick','Recolher combustível','Uma essência de fogo. Uma chama pode incendiar a poça.');break;
     case 'spores':case 'unstable':row('break','Romper','Perigo de '+(p.type==='spores'?'nuvem tóxica':'explosão')+'. Ataque à distância para evitar dano.');break;
   }
   return out;
 }
 function spawn(s,f,p,type,count){
   const ids=[];
   for(let j=0;j<count;j++){
     for(let n=0;n<32;n++){
       const angle=(n+j*4)*Math.PI/6,r=40+Math.floor(n/12)*22;
       const q={x:p.x+Math.cos(angle)*r/grid.width,y:p.y+Math.sin(angle)*r/grid.height};
       if(!grid.clear(q.x,q.y,f.nodes)||!sight(s,p,q)||px(s,q)<32||f.enemies.some(e=>e.hp>0&&px(e,q)<30))continue;
       const id=[s.adv.run,f.depth,'discovery',f.discoveries.indexOf(p),j].join('-');
       const e=makeEnemy(type,id,q.x,q.y,f.depth);
       e.next=s.adv.clock+.85;f.enemies.push(e);ids.push(id);break;
     }
   }
   return ids;
 }
 function pulse(s,f,p){
   const poison=p.type==='spores',r=poison?84:100;
   const inside=e=>px(p,e)<=r&&sight(s,p,e);
   for(const e of f.enemies)if(e.hp>0&&!e.sealed&&!neutral(s,e)&&inside(e))damage(s,e,poison?5:22+f.depth*.3,poison?'poison':'burn',p);
   if(!s.adv.dead&&inside(s)){
     suffer(s,poison?3:14+Math.floor(f.depth/6),poison?'poison':'fire');
     if(!s.adv.dead)hostileStatus(s,poison?'status_poison':'status_burn');
   }
 }
 function strike(s,f,p,fire=false,force=1){
   if(!fragile(p)||p.type==='oil'&&!fire)return '';
   p.chipped=s.adv.clock;
   p.integrity=Math.max(0,(p.integrity??hardness[p.type])-force);
   if(p.integrity)return label(p)+' · resistência '+p.integrity+'/'+hardness[p.type];
   p.used=true;p.activated=s.adv.clock;
   if(['garden','vein','crystal'].includes(p.type)){
     const item=p.type==='garden'?'item_material_glowcap':p.type==='crystal'?'item_material_arcane_crystal':'item_material_iron_ore';
     add(s,item);
     return label(p)+' · '+api.itemName(item)+' × 1';
   }
   if(explosive(p)){
     if(p.type!=='unstable')p.pulses=3;
     pulse(s,f,p);
   }else if(p.type==='eggs')spawn(s,f,p,'enemy_rot_beetle',2);
   return label(p)+' · '+(p.type==='nest'?'reforços impedidos':p.type==='eggs'?'a ninhada acordou':'área perigosa');
 }
 function tick(s,f,dt){
   for(const p of f.discoveries||[]){
     if(p.pulses>0){
       p.wait=(p.wait??1)-dt;
       if(p.wait<=0){p.pulses--;p.wait=1;pulse(s,f,p);if(s.adv.dead)return;}
     }
     if(p.type==='nest'&&!p.used&&!p.hatched&&px(p,s)<155&&sight(s,p,s)&&hostile(s,f,155)){
       p.wait=(p.wait??5)-dt;
       if(p.wait<=0){p.hatched=true;p.used=true;p.activated=s.adv.clock;spawn(s,f,p,'enemy_cave_bat',2);}
     }
   }
 }
 const cartTarget=(s,p,e)=>e.hp>0&&!e.sealed&&!neutral(s,e)&&px(p,e)<260&&sight(s,p,e);
 function use(s,f,id){
   const [,,i,key]=id.split(':'),row=options(s,f,i).find(r=>r.id===id);
   if(!row||row.disabled)return row?.disabled||'Interação indisponível.';
   const a=s.adv,p=endpoint(f,i),type=p.type;
   const consume=item=>{
     provenance.reconcile(s);provenance.take(s,'bag',item,1);
     if(!--s.bag[item])delete s.bag[item];
   };
   const gain=(k,n,cap)=>s[k]=Math.min(cap,s[k]+n);
   if(key==='break')return strike(s,f,p);
   if(type==='wall'&&(!p.dest||!grid.clear(p.dest.x,p.dest.y,f.nodes)||f.enemies.some(e=>e.hp>0&&!e.sealed&&px(e,p.dest)<26)))return 'A outra ponta da passagem está bloqueada.';
   p.used=true;p.activated=a.clock;
   switch(type){
     case 'altar':
       a.blessing={god:p.god,until:a.clock+120};
       a.affinity??={};a.affinity[p.god]=(a.affinity[p.god]||0)+1;
       return blessings[p.god]+' · 120 s';
     case 'lake':{
       p.entry=a.expedition||0;gain('hp',Math.ceil(maxHP(a)*.4),maxHP(a));
       gain('energy',Math.ceil(maxEnergy(a)/2),maxEnergy(a));gain('mana',Math.ceil(maxMana(a)/2),maxMana(a));
       delete a.dot;for(const k of ailments)delete a[k];
       if(s.village?.party?.length){const t=grim.rites.state(a);t.shared=Math.min(20,(t.shared||0)+5);}
       return 'As águas de Anya restauraram suas forças.';
     }
     case 'camp':gain('energy',30,maxEnergy(a));add(s,'item_consumable_camp_supply');break;
     case 'anvil':consume(ore);a.durability[a.right]=Math.min(durabilityMax(a,a.right),a.durability[a.right]+Math.ceil(durabilityMax(a,a.right)/4));break;
     case 'pack':add(s,'item_consumable_potion_hp_small');add(s,'item_ammo_arrow_wood',6);break;
     case 'vein':{
       const item=f.depth>55?'item_material_mithril_ore':f.depth>25?'item_material_silver_ore':ore;
       s.energy-=8;add(s,item,minedCount(s,item,3));break;
     }
     case 'garden':add(s,'item_material_glowcap',2);add(s,'item_material_spores');break;
     case 'wall':{
       if(key==='pick')s.energy-=12;
       if(key==='blast')consume(bomb);
       s.x=p.dest.x;s.y=p.dest.y;
       return 'Você atravessou a fenda. O atalho continua aberto.';
     }
     case 'crystal':if(key==='drink')gain('mana',Math.ceil(maxMana(a)*.35),maxMana(a));else add(s,'item_material_arcane_crystal');break;
     case 'remains':add(s,'item_consumable_field_dressing');a.revealUntil=Math.max(a.revealUntil||0,a.clock+15);return 'O mapa do explorador revela achados próximos por 15 s. Você encontrou uma bandagem.';
     case 'cart':{
       if(key==='mine'){add(s,ore,2);break;}
       const e=f.enemies.filter(e=>cartTarget(s,p,e)).sort((x,y)=>px(x,p)-px(y,p))[0];
       p.impact={x:e.x,y:e.y};damage(s,e,35+f.depth*.45,'stun',p);break;
     }
     case 'spring':gain('energy',15,maxEnergy(a));add(s,'item_material_water');break;
     case 'cursed':
       if(key==='open'){
         const ids=spawn(s,f,p,'enemy_undead_shambler',2);p.used=false;
         if(ids.length)p.guards=ids;
         return ids.length?'Os guardiões do baú despertaram.':'Libere espaço ao redor do baú.';
       }
       foundGold(s,30+f.depth);add(s,'item_material_arcane_crystal',2);break;
     case 'eggs':if(key==='open')spawn(s,f,p,'enemy_rot_beetle',2);else add(s,'item_essence_toxic');break;
     case 'statue':case 'tomb':
       if(rng([a.world,a.run,f.depth,i,type].join('|'))()<.5&&spawn(s,f,p,type==='statue'?'enemy_cracked_golem_shard':'enemy_undead_shambler',1).length)return 'Algo despertou entre as pedras.';
       add(s,'item_material_arcane_crystal');foundGold(s,15);break;
     case 'oil':add(s,'item_essence_fire');break;
   }
   return label(p)+' · '+(row.detail||row.label);
 }
 return {view,options,use,tick,strike,fragile};
}
globalThis.Descobertas={create,blessings,names,label};
if(typeof module!=='undefined')module.exports=globalThis.Descobertas;
})();
