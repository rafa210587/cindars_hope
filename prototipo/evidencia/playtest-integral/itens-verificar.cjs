'use strict';
const path=require('node:path'),fs=require('node:fs'),req=id=>require(path.join(__dirname,'../..',id));
const V=req('aldeia-dados'),D=req('aventura-dados'),v=req('aldeia'),a=req('aventura'),m=req('mochila'),E=req('estado');
const out={},get=(s,id)=>a.stats(s).find(r=>r.id===id)?.value;
const own=(s,id,n=1)=>{s.bag[id]=(s.bag[id]||0)+n;m.sync(s);};
function fresh(){const s=E.novo();s.bag={};return s;}
function armed(s,id){own(s,id);return E.dispatch(s,'av:equipRight:'+id);}
function target(){const s=fresh();a.preview(s,'enemies','enemy_goblin_scrounger');const p=s.adv,foes=p.visited[p.run+'-'+p.floor].enemies,e=foes[0];s.x=e.x-.02;s.y=e.y;e.maxHp=e.hp=200;p.target=e.id;p.clock=50;return [s,e];}
for(const id of ['item_shop_armor_leather','item_armor_light_leather','item_armor_light_mithril','item_armor_heavy_blackstone','item_armor_heavy_blackstone_living_forge_q2']){
 const s=fresh();own(s,id);const result=E.dispatch(s,'av:wear:'+id);out[id]={result,defense:get(s,'defense'),resist:get(s,'physicalResist'),move:get(s,'speed'),base:V.items[id].value};
}
out.municao=[];
for(const id of [null,...Object.keys(V.items).filter(id=>id.startsWith('item_ammo_'))]){
 const [s,e]=target();armed(s,'item_weapon_bow_steel');if(id){own(s,id,3);E.dispatch(s,'av:wear:'+id);}
 const before=s.bag[id];const result=E.dispatch(s,'av:light');out.municao.push({id,result,damage:200-e.hp,burn:e.burn,slow:e.slow,bagBeforeShot:before,bagAfterShot:s.bag[id],equipped:s.adv.worn?.ammo||null});
}
out.flechaSemArco={};
{
 const [s,e]=target();s.adv.right='weapon_sword_iron';s.adv.slots[0]='skill_ranged_bleeding_arrow';s.adv.ranks.ranged_bleeding_arrow=1;
 out.flechaSemArco.arma=s.adv.right;out.flechaSemArco.result=E.dispatch(s,'av:slot:0');
 out.flechaSemArco.vidaRestante=e.hp;out.flechaSemArco.status=e.dotStatus;
}
const loose=['item_consumable_potion_antidote','item_consumable_potion_fire_resist','item_consumable_potion_ice_resist','item_consumable_oil_fire','item_consumable_oil_frost','item_consumable_oil_poison','item_consumable_oil_shock','item_consumable_scroll_learn_fire_spark','item_consumable_scroll_learn_minor_heal','item_consumable_scroll_identify'];
out.promessasSemAcao=loose.map(id=>{
 const s=fresh();own(s,id);s.hp=s.mana=s.energy=10;
 return {id,receitas:Object.values(V.recipes).filter(r=>r.output===id).map(r=>r.name),acoes:a.itemActions(s,id).map(x=>x.label),resultado:E.dispatch(s,'pack:food:'+id)};
});
out.arsenal={};
{
 const s=fresh();v.preview(s,'shops','shop_brumdar');s.gold=100;
 const weapon='weapon_axe_blackstone',id='av:purchase:'+weapon;
 for(let i=0;i<12;i++){if(a.actions(s,'market').some(r=>r.id===id))break;E.dispatch(s,'av:armsPage');}
 out.arsenal={local:s.scene,casa:s.house,nivel:s.level,ouroInicial:s.gold,oferta:a.actions(s,'market').find(r=>r.id===id),retorno:E.dispatch(s,id),ouroFinal:s.gold,integridade:s.adv.durability[weapon],valorBase:V.items['item_'+weapon].value};
}
out.trajetoria=[];
for(const id of ['item_weapon_bow_wood','item_weapon_bow_meteoric','item_weapon_hammer_steel','item_weapon_staff_oak','item_weapon_wand_frost','item_weapon_wand_fire']){
 const s=fresh();const result=armed(s,id);out.trajetoria.push({id,result,leve:get(s,'lightDamage'),vigor:get(s,'attackEnergy'),recarga:get(s,'attackCooldown'),alcance:get(s,'reach'),magias:a.actions(s,'character').filter(r=>r.id.startsWith('av:spell:')).map(r=>r.label)});
}
out.precoSemValor=Object.entries(V.items).filter(([,d])=>!d.value).map(([id])=>id);
out.focoCompra={};
{
 const s=fresh();s.adv.tree='crafting';s.adv.selected='crafting_shop_sense';s.adv.ranks.crafting_shop_sense=2;
 const row=()=>a.actions(s,'skills').filter(r=>r.id.startsWith('av:variant:')||r.id.startsWith('av:trade:')).map(r=>r.id);
 out.focoCompra={opcoes:row(),msg1:E.dispatch(s,'av:variant:buy'),descontoAfinidade:get(s,'buyDiscount'),msg2:E.dispatch(s,'av:trade:buy'),descontoFoco:get(s,'buyDiscount')};
}
const save=path.join(__dirname,'itens-provas.json');fs.writeFileSync(save,JSON.stringify(out,null,2));console.log(JSON.stringify({armadura:out.item_shop_armor_leather,arsenal:out.arsenal,municoes:out.municao.map(r=>[r.id,r.damage,r.bagAfterShot]),foco:out.focoCompra,flechaSemArco:out.flechaSemArco},null,2));
