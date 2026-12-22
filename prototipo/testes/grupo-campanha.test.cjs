'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const village=require('../aldeia.js'),av=require('../aventura.js'),state=require('../estado.js');
const group=require('../grupo-campanha.js');
const ids=['npc_renko','npc_liora','npc_brumdar','npc_alaric'];
const key=ids[0],act=(s,cmd)=>village.act(s,'v:companions:'+cmd);
const gear={id:'weapon_bow_steel',armor:'item_armor_light_leather',neck:'item_acc_amulet_kanthor',shield:'',cape:'cape_3',element:'fire'};
function recruit(s,id=key){
 s.village.friend[id]=60;
 for(const q of AldeiaDados.chains.filter(q=>q.npc===id&&q.step<=2))s.village.chainLog[q.id]={done:true};
 act(s,'recruit:'+id);act(s,'follow:'+id);
}
test('uma vaga na caverna e três trabalhos independentes na fazenda',()=>{
 const s=state.novo(),v=s.village;
 v.friend[key]=9;act(s,'recruit:'+key);assert.equal(v.companions[key],undefined);
 for(const id of ids)recruit(s,id);
 assert.deepEqual(v.party,[key]);
 for(const [i,id] of ids.slice(1).entries()){act(s,'focus:'+id);act(s,'job:'+i);}
 assert.deepEqual(village.farmWorkers(v),ids.slice(1));
 recruit(s,'npc_pip');act(s,'job:3');assert.equal(v.companions.npc_pip,-1);
 act(s,'focus:'+ids[3]);act(s,'release:'+ids[3]);act(s,'focus:npc_pip');act(s,'job:3');
 assert.equal(v.companions.npc_pip,3);
 act(s,'follow:npc_pip');assert.deepEqual(v.party,[key]);
 act(s,'focus:'+key);act(s,'stay:'+key);act(s,'focus:npc_pip');act(s,'follow:npc_pip');
 assert.deepEqual(v.party,['npc_pip']);assert.equal(village.farmWorkers(v).length,2);
 village.act(s,'v:bed:sleep');assert.equal(s.bag.item_material_wood,undefined);
 act(s,'stay:npc_pip');village.act(s,'v:bed:sleep');
 assert.equal(s.bag.item_material_wood,2);assert.equal(v.trees[0],s.day+7);
 v.trees.fill(s.day+7);village.act(s,'v:bed:sleep');assert.equal(s.bag.item_material_wood,2);
});
test('save anterior com três viajantes mantém recrutados e trajes e limita a expedição a um',()=>{
 const s=state.novo(),storage={getItem(){return this.raw??null},setItem(k,value){this.raw=value}};
 for(const id of ids){recruit(s,id);group.equip(s.village,id,gear);}
 assert.ok(state.salvar(s,'campanha',storage));
 const old=JSON.parse(storage.raw);old.village.party=ids.slice(0,3);storage.raw=JSON.stringify(old);
 const copy=state.carregar('campanha',storage);
 assert.deepEqual(copy.village.party,[key]);assert.deepEqual(copy.village.outfits,s.village.outfits);
 assert.deepEqual(copy.village.companions,s.village.companions);
 assert.ok(state.salvar(copy,'campanha',storage));
});
test('save da campanha preserva grupo e peças, rejeita conjunto incompatível sem corromper o anterior',()=>{
 const s=state.novo(),v=s.village,storage={getItem(){return this.raw??null},setItem(k,value){this.raw=value}};
 delete v.party;assert.ok(state.salvar(s,'campanha',storage));
 assert.deepEqual(state.carregar('campanha',storage).village.party,[]);
 village.init(s);recruit(s);
 assert.equal(group.equip(v,ids[1],gear),false);
 assert.ok(group.equip(v,key,gear));
 assert.equal(group.equip(v,key,{...gear,shield:'item_shield_round_iron'}),false);
 assert.ok(state.salvar(s,'campanha',storage));
 v.outfits[key].armor='invalida';assert.equal(state.salvar(s,'campanha',storage),false);
 const copy=state.carregar('campanha',storage);
 assert.deepEqual(copy.village.party,[key]);assert.deepEqual(copy.village.outfits[key],gear);
 assert.deepEqual(copy.bag,s.bag);
});
test('caminha atrás do herói e reaparece na nova cena sem gravar poses',()=>{
 const s=state.novo();recruit(s);
 assert.deepEqual(group.members(s),[]);s.scene='cave';
 const m=group.members(s)[0],x=s.x;
 for(let i=0;i<60;i++){s.x+=.001;group.advance(s,.02,1,()=>true);}
 assert.ok(m.x>x&&m.x<s.x);assert.ok(m.stride>0);
 s.scene='town';s.x=.2;assert.deepEqual(group.members(s),[]);
 s.scene='cave';assert.equal(group.members(s)[0].x,.2);
 assert.deepEqual(s.village.party,[key]);
});
function cave(){
 const s=state.novo();recruit(s);group.equip(s.village,key,gear);s.scene='cave';
 const e={id:'bat',type:'enemy_cave_bat',hp:1,maxHp:1,x:s.x+.032,y:s.y,stun:100};
 const rows=Array(64).fill('.'.repeat(96));
 s.adv.visited['1-1']={depth:1,layout:1,enemies:[e],nodes:[],sites:[],terrain:{mine:{rows,cell:16},formations:[]}};
 return {s,e,rows};
}
test('disparo tem preparação, derruba o inimigo e concede o abate uma vez',()=>{
 const {s,e}=cave();av.tick(s,.1);
 assert.equal(e.hp,1);assert.equal(group.members(s)[0].attack.action,'shot');
 for(let i=0;i<25;i++)av.tick(s,.1);
 assert.equal(e.hp,0);assert.equal(s.adv.kills[e.type],1);assert.ok(s.xp>0);
});
test('ignora inimigo selado, neutro ou atrás da parede e cancela impacto se o alvo ficar protegido',()=>{
 for(const kind of ['parede','selado','neutro','impacto']){
   const {s,e,rows}=cave();
   if(kind==='impacto')av.tick(s,.1);
   if(kind==='parede')rows[38]=rows[38].slice(0,49)+'#'+rows[38].slice(50);
   else if(kind==='neutro'){e.type='enemy_silence_warden';s.village.flags.warden_peaceful_forever=true;}
   else e.sealed=true;
   for(let i=0;i<10;i++)av.tick(s,.1);
   assert.equal(e.hp,1,kind);
 }
});

test('ordens respeitam formação, ritual, relógio, recarga e troca de andar',()=>{
 const {s}=cave(),a=s.adv,v=s.village;
 v.party=[];assert.equal(group.order(s,'protect'),false);
 v.party=[key];v.duel={chiefId:'teste',run:a.run,floor:a.floor};
 assert.equal(group.orderState(s),null);
 delete v.duel;
 assert.equal(group.order(s,'unknown'),false);
 assert.ok(group.order(s,'focus'));
 assert.equal(group.orderState(s).order,'focus');
 assert.equal(group.order(s,'retreat'),false);
 a.clock+=6;
 assert.equal(group.orderState(s).order,'');
 assert.equal(group.order(s,'retreat'),false);
 a.clock+=6;
 assert.ok(group.order(s,'retreat'));
 a.floor++;
 assert.equal(group.orderState(s).order,'');
 assert.equal(group.order(s,'protect'),false);
});

test('proteção tem alcance, cargas, treino e persistência sem refazer o escudo',()=>{
 const s=state.novo(),storage={getItem(){return this.raw??null},setItem(k,value){this.raw=value}};
 recruit(s);s.scene='cave';av.arrive(s,require('../piso-caverna').patamar('ascent'));
 assert.ok(group.equip(s.village,key,{...gear,id:'weapon_sword_iron',shield:'item_shield_round_iron'}));
 s.village.companionXp={[key]:43200};
 assert.ok(group.order(s,'protect'));assert.equal(group.orderState(s).cooldown,10);
 const m=group.members(s)[0];m.x=s.x+.1;
 assert.equal(group.intercept(s,100),100);
 m.x=s.x;assert.equal(group.intercept(s,100),50);
 assert.ok(state.salvar(s,'campanha',storage));
 const copy=state.carregar('campanha',storage);
 assert.equal(group.orderState(copy).order,'protect');
 assert.equal(group.intercept(copy,100),50);
 assert.equal(group.intercept(copy,100),50);
 assert.equal(group.intercept(copy,100),100);
});
test('focar prioriza o chefe, recuar cancela o ataque e a autonomia volta',()=>{
 const {s,e}=cave(),boss={...e,id:'boss',boss:true,x:e.x+.003};
 const battle={foes:[e,boss],visible:()=>true,hit:()=>assert.fail('impacto após retirada')};
 const step=()=>group.advance(s,.1,2,()=>true,battle);
 assert.ok(group.order(s,'focus'));step();
 const m=group.members(s)[0];
 assert.equal(m.attack.id,boss.id);
 s.adv.clock+=12;
 assert.ok(group.order(s,'retreat'));step();assert.equal(m.attack,null);
 s.adv.clock+=6;step();assert.equal(m.attack.id,e.id);
});
test('investida interrompe o ataque do ajudante por 2,5 segundos sem congelar a formação',()=>{
 const {s,e}=cave(),m=group.members(s)[0];
 const step=()=>group.advance(s,.1,2,()=>true,{foes:[e],visible:()=>true,hit:()=>assert.fail('impacto interrompido')});
 step();assert.ok(m.attack);
 s.adv.partyStunnedUntil=s.adv.clock+2.5;
 const before=m.x;s.x+=.03;
 step();assert.equal(m.attack,null);assert.notEqual(m.x,before);
 assert.equal(group.orderState(s).stunned,2.5);assert.equal(group.order(s,'focus'),false);
 s.adv.clock+=2.5;assert.equal(group.orderState(s).stunned,0);
 assert.ok(group.order(s,'focus'));step();assert.ok(m.attack);
});
test('cajado cura abaixo de 60% em combate com recarga, varinha não cura',()=>{
 const {s}=cave();s.hp=40;
 assert.ok(group.equip(s.village,key,{...gear,id:'weapon_wand_simple'}));
 assert.equal(group.specialty(group.members(s)[0].gear),'magic');av.tick(s,.1);assert.equal(s.hp,40);
 assert.ok(group.equip(s.village,key,{...gear,id:'weapon_staff_oak'}));
 av.tick(s,.1);assert.equal(s.hp,45);av.tick(s,.1);assert.equal(s.hp,45);
});
test('a névoa do andar 100 permite a cura do companheiro de cajado',()=>{
 const {s}=cave(),a=s.adv;s.hp=40;
 a.floor=100;a.visited['1-100']={...a.visited['1-1'],depth:100};
 assert.ok(group.equip(s.village,key,{...gear,id:'weapon_staff_oak'}));
 assert.match(av.healingBlock(s),/névoa/);
 av.tick(s,.1);assert.equal(s.hp,45);
});
test('foco de arco pressiona postura e varinha aproveita exposição',()=>{
 function shot(id,focused,exposed,open=false){
   const {s,e}=cave();e.hp=e.maxHp=500;
   assert.ok(group.equip(s.village,key,{...gear,id}));
   if(focused)assert.ok(group.order(s,'focus'));
   if(exposed)e.coreExposed=s.adv.clock+5;
   if(open)e.weakUntil=s.adv.clock+5;
   // A carga da varinha termina depois da antiga janela fixa de um segundo.
   av.tick(s,.1);
   const attack=group.members(s)[0].attack;
   if(open||exposed)assert.equal(attack.intent,'heavy');
   for(let i=0;i<19&&!attack.done;i++)av.tick(s,.1);
   assert.ok(attack.done&&e.hp<500,id);
   return {damage:500-e.hp,posture:e.posture};
 }
 const normal=shot('weapon_bow_steel',false,false),focused=shot('weapon_bow_steel',true,false);
 assert.ok(focused.damage>normal.damage);
 assert.ok(focused.posture<(normal.posture??Infinity));
 const exposed=shot('weapon_wand_simple',true,true).damage;
 assert.ok(exposed>shot('weapon_wand_simple',true,false).damage);
 // Mesma carga nos dois casos, para distinguir exposição de golpe pesado.
 const charged=shot('weapon_wand_simple',true,false,true).damage;
 assert.ok(exposed>charged);
 // A exposição também aumenta o dano sem foco. Isole o ganho adicional
 // da varinha acima desse multiplicador, com um ponto para arredondamento.
 const passive=shot('weapon_wand_simple',false,true).damage;
 const baseline=shot('weapon_wand_simple',false,false,true).damage;
 assert.ok(exposed>charged*passive/baseline+1);
});

test('a primeira conversa dá um ponto e a prévia do minério confere com o presente diário e o aniversário',()=>{
 for(const day of [1,37]){
   const s=state.novo();s.day=day;s.hour=10;
   const place=RotinasCidade.plan(s,key).place;
   if(place.startsWith('House_')){s.scene='town';village.act(s,'v:enter:'+place);}
   else s.scene=place;
   s.village.chosen=key;
   for(let i=0;i<2;i++)village.act(s,'v:residents:talk');
   assert.equal(s.village.friend[key],1);
   s.bag.item_material_iron_ore=2;
   const row=village.actions(s,'residents').find(r=>r.id==='v:residents:gift');
   const points=day===1?2:4;
   assert.ok(row.detail.includes('+'+points));
   for(let i=0;i<2;i++)village.act(s,row.id);
   assert.equal(s.bag.item_material_iron_ore,1);
   assert.equal(s.village.friend[key],points+1);
 }
});

test('três ajudantes semeiam, regam e alimentam sem consumir duas vezes nem executar o quarto trabalho',()=>{
 const s=state.novo(),v=s.village;
 v.companions={npc_renko:0,npc_liora:1,npc_brumdar:5,npc_alaric:3};
 v.herd={animal_chicken:{fed:0,days:0,stock:0,neglect:0}};
 s.bag.item_animal_feed=2;s.bag.item_seed_wheat=2;
 village.act(s,'v:bed:sleep');
 assert.equal(s.bag.item_seed_wheat,1);assert.ok(v.plots[0].watered);
 assert.equal(s.bag.item_animal_feed,1);assert.equal(v.herd.animal_chicken.fed,s.day);
 assert.equal(s.bag.item_material_wood,undefined);
 assert.match(village.assignment(v,'npc_alaric'),/aguardando vaga/);
});

test('os 30 moradores exigem pontos e pedidos próprios concluídos, inclusive no comando direto',()=>{
 for(const id of Object.keys(RotinasCidade.profiles)){
   const s=state.novo(),v=s.village;
   const request=n=>AldeiaDados.chains.find(q=>q.npc===id&&q.step===n)?.id||'trust_'+id+'_'+n;
   v.friend[id]=150;
   v.chainLog[request(1)]={done:false};
   act(s,'recruit:'+id);assert.equal(v.companions[id],undefined,id);
   const invite=id==='npc_pip'?10:30,cave=id==='npc_pip'?20:60;
   v.chainLog[request(1)].done=true;v.friend[id]=invite-1;
   act(s,'recruit:'+id);assert.equal(v.companions[id],undefined,id);
   v.friend[id]=invite;act(s,'recruit:'+id);assert.equal(v.companions[id],-1,id);
   v.friend[id]=150;act(s,'follow:'+id);assert.deepEqual(v.party,[],id);
   v.chainLog[request(2)]={done:true};v.friend[id]=cave-1;act(s,'follow:'+id);assert.deepEqual(v.party,[],id);
   v.friend[id]=cave;act(s,'follow:'+id);assert.deepEqual(v.party,[id],id);
 }
});
test('Hess recebe materiais e só concede confiança ao concluir o segundo pedido',()=>{
 const s=state.novo(),v=s.village,id='npc_hess';
 s.hour=10;const place=RotinasCidade.plan(s,id).place;
 if(place.startsWith('House_')){s.scene='town';village.act(s,'v:enter:'+place);}else s.scene=place;
 v.chosen=id;v.friend[id]=22;
 for(const [n,item,qty] of [[1,'item_material_fiber',6],[2,'item_material_iron_ore',5]]){
   const q='trust_npc_hess_'+n;
   village.act(s,'v:residents:request:'+q);
   assert.equal(v.chainLog[q].done,false);
   assert.ok(village.journal(s).some(entry=>entry.id===q));
   s.bag[item]=qty-1;village.act(s,'v:residents:scene:'+q+':'+(n===1?'esperar':'curta'));
   assert.equal(v.chainLog[q].done,false);assert.equal(s.bag[item],qty-1);
   s.bag[item]++;village.act(s,'v:residents:scene:'+q+':'+(n===1?'esperar':'curta'));
   assert.equal(v.chainLog[q].done,true);assert.equal(s.bag[item],undefined);
   if(n===1){assert.equal(v.friend[id],33); // entrega +8 e esperar em silêncio +3
act(s,'recruit:'+id);v.friend[id]=52;}
 }
 assert.equal(v.friend[id],62); // entrega +8 e fivelas curtas +2
 act(s,'follow:'+id);assert.deepEqual(v.party,[id]);
});

test('os sete moradores sem cadeia do catálogo têm dois pedidos acessíveis no diálogo e no diário',()=>{
 const extra=Object.keys(RotinasCidade.profiles).filter(id=>!AldeiaDados.chains.some(q=>q.npc===id));
 assert.equal(extra.length,7);
 for(const id of extra){
   const s=state.novo(),v=s.village;
   v.quests.mq_act3_05_fragment_of_life={done:true};s.hour=10;
   const place=RotinasCidade.plan(s,id).place;
   assert.ok(place,id);s.scene=place.startsWith('House_')?'interior':place;s.house=s.scene==='interior'?place:null;
   v.chosen=id;v.friend[id]=60;
   for(const n of [1,2]){
     const q='trust_'+id+'_'+n;
     village.act(s,'v:residents:request:'+q);assert.equal(v.chainLog[q]?.done,false,q);
     const entry=village.journal(s).find(e=>e.id===q);
     assert.ok(entry,q);
     v.chainLog[q].done=true;
   }
 }
});

test('Pip pode acompanhar na primeira expedição com um peixe, conversa e os dois pedidos',()=>{
 const s=state.novo(),v=s.village,id='npc_pip';
 s.scene='town';s.hour=10;v.chosen=id;s.bag.item_fish_common=1;
 const run=cmd=>village.act(s,'v:'+cmd);
 run('residents:talk');run('residents:gift');assert.equal(v.friend[id],4);
 run('residents:request:sq_pip_1');run('services:objective:sq_pip_1');
 // O pedido termina na cena; devolver a ficha lida não muda a amizade além da entrega.
 run('residents:scene:sq_pip_1:ler');assert.equal(v.friend[id],12);
 act(s,'recruit:'+id);assert.equal(v.companions[id],-1);
 act(s,'follow:'+id);assert.deepEqual(v.party,[]);
 // A cena do jardim acontece no fim da tarde; procurar o som soma 3 à entrega.
 run('residents:request:sq_pip_2');s.hour=19;
 run('residents:scene:sq_pip_2:procurar');assert.equal(v.friend[id],23);
 act(s,'follow:'+id);assert.deepEqual(v.party,[id]);
 assert.equal(s.day,1);assert.ok(!village.actions(s,'residents').some(row=>row.id.endsWith(':confess')));
});
