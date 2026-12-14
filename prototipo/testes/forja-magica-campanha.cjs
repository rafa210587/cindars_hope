'use strict';
module.exports=function createOutfitter(trace){
 let complete=trace.some(e=>e.action==='Conjunto de magia meteórica equipado');
 async function step({s,nav,map,buttons,usePotion,press,close,label,read,equip,prepareSpell,sleep,event,capture,name,evaluate,click}){
  let explicit=false,action='Preparar conjunto de magia meteórica';
  const obs=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv,b=s.bag,v=s.village;return {ore:b.item_material_star_iron||0,chest:v.chest.item_material_star_iron||0,staff:!!b.item_weapon_staff_meteoric||Object.hasOwn(a.durability,'weapon_staff_meteoric'),robe:!!b.item_armor_robe_meteoric||a.worn.armor==='item_armor_robe_meteoric',amulet:b.item_acc_amulet_senya||0,worn:a.worn,weapon:a.right,jobs:v.jobs.map(j=>j.output),stats:Object.fromEntries(Aventura.stats(s).map(x=>[x.id,x.value])),prices:Object.fromEntries(['spell_fireball','spell_ice_spike','spell_heal'].map(id=>[id,Aventura.spellCost(s,id).mana]))};})()");
  const c=await obs(),opts=await buttons(),use=async x=>{await label(x);explicit=true;};
  const target=!c.staff?'item_weapon_staff_meteoric':!c.robe?'item_armor_robe_meteoric':null,piece=target?.includes('weapon')?'Cajado':'Veste';
  if(s.scene==='cave'&&s.hp<50&&s.potions)explicit=await usePotion();
  else if(s.scene==='cave'&&s.hp<60&&s.mana>=32){if(s.spell!=='spell_heal')explicit=await prepareSpell('spell_heal');else{await press('f','KeyF');action='Magia';}}
  else if(s.scene==='cave'){
   if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await use('Retornar à superfície');await close();}
   else{await nav('Subir um andar');if(s.threat&&s.canDodge&&s.energy>15){await press(' ','Space');action='Esquiva';}else if(s.distance!=null&&s.distance<85&&s.energy>=8){await press('x','KeyX');action='Ataque';}}
  }else if(s.scene!=='farm')await map('Fazenda');
  else if(target&&s.freeSlots<2&&!c.jobs.includes(target)){
   if(s.panel!=='shipping')await nav('Caixa de remessas');
   else{
    const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices),cargo=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&!/spore|mycel|bromecian|blackstone|mithril|star_iron/.test(id)&&n>0).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))"),row=cargo.find(r=>names.includes(r.name));
    if(row){await manifest.send({evaluate,label},row.name,row.n);event('Carga liberada para a forja meteórica',{...row,before:s.freeSlots,after:(await read()).freeSlots});explicit=true;}
   }
  }else if(target&&c.ore<5&&!c.jobs.includes(target)){
   if(s.panel!=='chest')await nav('Baú');
   else{
    const op='Retirar · Ferro estelar';
    if(opts.includes(op)){const count=Math.min(5-c.ore,c.chest);await evaluate("(()=>{const e=[...document.querySelectorAll('#panelBody button')].find(e=>e.firstChild?.textContent.trim()==='Retirar · Ferro estelar'),i=e?.closest('.sale-row')?.querySelector('input');if(i){i.value='"+count+"';i.dispatchEvent(new Event('input',{bubbles:true}));}})()");await use(op);const after=await obs();event('Ferro retirado para equipamento de magia',{target,beforeChest:c.chest,afterChest:after.chest,beforeBag:c.ore,afterBag:after.ore});await close();}
   }
  }else if(target){
   if(s.panel!=='workshop')await nav('Oficina');
   else{
    const op=s.station!==2?'Forja':opts.find(n=>n.startsWith((c.jobs.includes(target)?'Recolher · ':'Fabricar · ')+piece)&&/mete[oó]r/i.test(n));
    if(op&&opts.includes(op)){await use(op);const after=await obs();event('Ofício meteórico da expedição',{op,target,before:c.ore,after:after.ore,staff:after.staff,robe:after.robe,jobs:after.jobs});if(after.staff&&after.robe)await capture('pos-correcoes/'+name+'/equipamento-meteorico-forjado');}
   }
  }else if(c.weapon!=='weapon_staff_meteoric'||c.worn.armor!=='item_armor_robe_meteoric'||c.amulet&&c.worn.amulet!=='item_acc_amulet_senya'){
   await close();await press('i','KeyI');if((await buttons()).includes('Equipamento e reparo'))await use('Equipamento e reparo');const names=await buttons();
   const patterns=c.weapon!=='weapon_staff_meteoric'?[/^Principal · .*(Cajado|Staff).*mete[oó]r|^Principal · Meteoric Staff/i,/^Preparar .*(Cajado|Staff).*mete[oó]r|^Preparar Meteoric Staff/i]:c.worn.armor!=='item_armor_robe_meteoric'?[/^Equipar .*veste.*mete[oó]r|^Equipar Meteoric Robe/i]:[/^Equipar .*(amuleto|amulet).*senya/i,/^Equipar .*senya.*(amulet|amuleto)/i];
   const matched=patterns.map(re=>names.find(n=>re.test(n))).find(Boolean);if(matched){await use(matched);const after=await obs();event('Equipamento mágico comparado',{op:matched,before:{weapon:c.weapon,worn:c.worn,stats:c.stats,prices:c.prices},after:{weapon:after.weapon,worn:after.worn,stats:after.stats,prices:after.prices}});}await close();
  }else{complete=true;event('Conjunto de magia meteórica equipado',{run:s.run,floor:s.floor,day:s.day,observed:c});await capture('pos-correcoes/'+name+'/mago-meteorico');}
  return {action,explicit};
 }
 return {done:()=>complete,step};
};
