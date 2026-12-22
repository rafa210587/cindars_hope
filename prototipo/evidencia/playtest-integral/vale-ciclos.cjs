/* Ensaios controlados de calendário, serviços, pesca, processamento e liberdade de escolha. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),D=require(root+'/aldeia-dados.js'),AD=require(root+'/aventura-dados.js'),A=require(root+'/aldeia.js'),AV=require(root+'/aventura.js'),R=require(root+'/rotinas-cidade.js'),E=require(root+'/estado.js');require(root+'/mochila.js');
const newGame=()=>E.novo(),go=(s,cmd)=>E.dispatch(s,'v:'+cmd);
function meet(s,id,hour){s.hour=hour??(R.night(id)?21:10);const p=R.plan(s,id);s.scene=p.place?.startsWith('House_')?'interior':p.place;s.house=s.scene==='interior'?p.place:null;s.village.chosen=id;return s.scene;}
function write(file,head,data){const cell=x=>'"'+(x==null?'':typeof x==='object'?JSON.stringify(x):String(x)).replaceAll('"','""')+'"';fs.writeFileSync(path.join(__dirname,file+'.csv'),'\ufeff'+[head,...data].map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n');}
const result={};
const society=[];
for(const [day,event] of Object.entries(D.festivals)){
 const s=newGame();s.day=+day;s.hour=21;s.scene='farm';const v=s.village,begin=go(s,'calendar:enroll');const fishAt=s.adv.kills.enemy_cave_bat||0;
 let action;
 switch(event.id){
 case 'festival_plantio':for(let i=0;i<5;i++){go(s,'plots:till');go(s,'plots:seed:item_seed_thandra_wheat');go(s,'plots:next');}action='5 plantios pelo menu de canteiro';break;
 case 'festival_caravana':case 'festival_torneio':s.adv.kills.enemy_cave_bat=fishAt+3;action='apenas o contador de mortes de morcego foi alterado';break;
 case 'festival_luas':for(const luna of ['Alihana','Senya','Nyx'])go(s,'shrine:echo:'+luna);action='três ecos na Fonte';break;
 case 'festival_colheita':s.bag.item_crop_wheat_gold=1;action='entregou estojo de trigo dourado preparado';break;
 case 'festival_veus':s.scene='town';go(s,'festival:veil');s.scene='farm';action='pagou o véu, voltou à fazenda';break;
 case 'festival_vigilia':go(s,'shrine:vigil');action='vigília à noite';break;
 case 'festival_ano_novo':s.scene='town';s.bag.item_crop_wheat=5;for(const id of R.peopleAt(s,'town').slice(0,5)){meet(s,id);go(s,'residents:gift');}s.scene='farm';action='cinco presentes, residentes diferentes';break;}
 const o=A.actions(s,'calendar').find(r=>r.id==='v:calendar:festival-finish'),bank=s.gold;const conclusion=go(s,'calendar:festival-finish'),paid=s.gold-bank;go(s,'calendar:festival-finish');const redeem=go(s,'calendar:festival');const hosts=[];
 for(let hr=0;hr<24;hr++){s.hour=hr;s.scene='town';const e=A.eventoNaPraca(s);if(e.hosts.length)hosts.push([hr,...e.hosts]);}
 society.push([day,event.id,event.name,event.dish,event.gift,begin,action,o?.detail,paid,s.gold-bank-paid,conclusion,redeem,hosts]);
}
write('vale-festivais',['dia','id','nome','prato','presente','inscricao_na_fazenda','como_cumpriu','progresso','ouro_pago','ouro_na_repeticao','entrega_pelo_calendario','brinde_no_calendario','presenca_real_na_praca_por_hora'],society);
const spec=[['service_thalindra_analysis','npc_thalindra'],['service_brumdar_repair_discount','npc_brumdar'],['service_yael_book_order','npc_yael'],['service_gruta_thermal_bath','npc_gruta'],['service_eiran_premium_pasture','npc_eiran'],['service_zrix_hunt_contract','npc_zrix'],['service_orlan_daily_dish','npc_orlan'],['service_ozzra_relic_identification','npc_ozzra']];
const jobs=[];for(const [id,npc] of spec){const s=newGame(),v=s.village;s.gold=1000;s.energy=11;v.friend[npc]=150;s.bag.item_unidentified_trinket=1;s.bag.item_material_abyssal_fang=1;meet(s,npc);if(id.includes('bath'))v.room='bath';
 let area=s.scene==='interior'?'services':'residents',cmd=area+':profession:'+id;const action=A.actions(s,area).find(r=>r.id==='v:'+cmd);const b=s.gold,msg=go(s,cmd),paid=b-s.gold;
 let after,repeat;
 if(id.includes('book_order')){for(let d=0;d<3;d++)go(s,'bed:sleep');after='tome_ice_studies ×'+(s.bag.tome_ice_studies||0);}
 if(id.includes('hunt_contract')){s.adv.kills.enemy_cave_bat=3;const bank=s.gold;go(s,'services:hunt');after='recompensa de '+(s.gold-bank)+' por três morcegos';}
 if(!after)after={flags:v.flags,seen:Object.keys(s.adv.seen),vigor:s.energy,pasto:v.pastureUntil,pao:s.bag.item_consumable_food_bread,amuleto:s.bag.item_acc_charm_stoneheart,banho:v.daily.rested};
 repeat=A.actions(s,area).find(r=>r.id==='v:'+cmd)?.disabled||'disponível/ausente';
 jobs.push([id,npc,s.scene,s.house,action?.disabled||'',paid,msg,after,repeat]);}
write('vale-servicos',['id','npc','cena','casa','recusa_com_requisitos','ouro_gasto','mensagem','efeito_observado','situacao_ao_repetir'],jobs);
const fish=[];for(const [pool,stocks] of Object.entries(D.fish))for(const f of stocks)fish.push([pool,f.id,f.weight,f.night,f.seasons, ['fishing_farm_pond','fishing_farm_pond_winter'].includes(pool)?'tabela escolhida na interação do píer':'tabela não selecionada por ações de pesca do protótipo']);
write('fazenda-pesca',['tabela','peixe','peso','somente_noite','estacoes','ligacao_com_interacao'],fish);
const gifts=[];for(const [npc,pref] of Object.entries(D.preferences))for(const id of Object.keys(D.giftItems)){
 const s=newGame(),v=s.village;meet(s,npc);s.bag[id]=1;const expected=A.actions(s,'residents').find(r=>r.id.startsWith('v:residents:gift')&&r.label.includes(A.label(id)));if(!expected){gifts.push([npc,id,D.giftItems[id],null,'Sem oferta']);continue;}
 const msg=go(s,expected.id.slice(2));gifts.push([npc,id,D.giftItems[id],msg.match(/amizade ([+-]?\d+)/)?.[1],msg]);}
write('moradores-presentes',['npc','item','categorias','efeito_indicado','resposta'],gifts);
const f=newGame();f.day=1;f.hour=10;f.scene='town';f.village.shop='shop_seeds_tools';f.village.marketTab='buy';const b=f.gold;
const deny=A.actions(f,'market').find(r=>r.id==='v:market:seed:item_seed_shadowroot');result.sementeLunar={mensagem:go(f,'market:seed:item_seed_shadowroot'),local:f.scene,day:f.day,hora:f.hour,ouroGasto:b-f.gold,nyx:!!f.village.flags.nyx,detalhe:deny?.detail};
for(const [key,id,rid,source,n,days] of [['queijo','cheese','recipe_goat_cheese','item_animal_goat_milk',2,1],['vinho','wine','recipe_vale_wine','item_crop_brigandini_grape',5,2]]){
 const s=newGame(),r=D.recipes[rid];s.village.station=3;s.bag[source]=n*2;go(s,'workshop:process:'+id);const wait=A.actions(s,'workshop').find(a=>a.id==='v:workshop:finish:'+id);go(s,'workshop:make:'+rid);const order=s.village.jobs[0];go(s,'workshop:collect:'+order.key);const quick=s.bag[r.output];for(let i=0;i<days;i++)go(s,'bed:sleep');go(s,'workshop:finish:'+id);
 result[key]={input:source,qty:n,output:r.output,imediato:quick,demorado:s.bag[r.output]-quick,dias:days,bloqueioNoInicio:wait.disabled};}
const x=newGame();for(let i=0;i<10;i++){go(x,'water:fill');go(x,'shipping:put:item_material_water');}go(x,'bed:sleep');result.agua={finalGold:x.gold,pago:x.village.lastReceipt};
const houses=[];for(const [id,h] of Object.entries(D.homes)){const s=newGame();s.scene='town';s.hour=R.night(h.inside[0]||h.owner)?21:12;const before=s.scene;const opened=go(s,'door:'+id);const cross=go(s,'cross:'+id);const loc=s.scene,room=s.village.room;const rooms=A.actions(s,'interior').filter(a=>a.id.startsWith('v:interior:room:')).map(a=>[a.label,a.disabled]);const left=go(s,'leave');houses.push([id,A.homeName(id),h.owner,h.residents,h.rooms,opened,cross,loc,room,rooms,left,s.scene]);}
write('vale-interiores',['id','nome','responsavel','moradores','comodos_catalogados','abertura','entrada','cena_interior','comodo_inicial','opcoes_e_restricoes','saida','cena_final'],houses);
fs.writeFileSync(path.join(__dirname,'vale-ciclos.json'),JSON.stringify(result,null,2));console.log(result);
