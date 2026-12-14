'use strict';
const manifest=require('./operar-manifesto.cjs');
const shield='item_shield_bromecian_kite',potion='item_consumable_potion_hp_small';
module.exports=async function prepare({s,phase,nav,map,click,press,label,close,buttons,evaluate,equip,event}){
  if(s.scene==='cave')return null;
  const gear=await evaluate(`(()=>{const s=ultimoEstadoObservado,a=s.adv;
    return {potionSlot:s.quick.indexOf('${potion}'),freeSlot:s.quick.findIndex(v=>!v),worn:a.worn,shield:s.bag.${shield}||0,
      armor:s.bag.item_armor_medium_bromecian||0,ore:s.bag.item_material_bromecian_alloy||0,
      job:s.village.jobs.some(j=>j.id==='recipe_forge_bromecian_kite_shield'),station:s.village.station};})()`);
  const result=(action,explicit=false)=>({action,explicit});
  if(s.potions&&gear.potionSlot<0&&gear.freeSlot>=0){
    await close();await press('i','KeyI');if((await buttons()).includes('Mochila'))await label('Mochila');
    for(let i=0;i<16&&await evaluate("!!document.querySelector('#bag-prev:enabled')");i++)await click('#bag-prev');
    for(let i=0;i<16;i++){
      const found=await evaluate(`(()=>{const s=ultimoEstadoObservado,b=[...document.querySelectorAll('button[data-slot]')].find(b=>s.pack[Number(b.dataset.slot)]?.id==='${potion}');if(b)b.click();return !!b;})()`);
      if(found){
        const ok=await evaluate(`(()=>{const select=document.querySelector('select[aria-label="Atribuir à barra rápida"]');if(!select)return false;select.value='${gear.freeSlot}';select.dispatchEvent(new Event('change'));return ultimoEstadoObservado.quick[${gear.freeSlot}]==='${potion}';})()`);
        await close();if(ok){event('Poção atribuída ao atalho',{run:s.run,slot:gear.freeSlot+1,potions:s.potions});return result('Atribuir poção ao atalho',true);}break;
      }
      if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;
      await click('#bag-next');
    }
    await close();
  }
  if(phase>1)return null;
  if(gear.worn.armor!=='item_armor_medium_bromecian'&&gear.armor){
    const def=()=>evaluate("Aventura.stats(ultimoEstadoObservado).find(r=>r.id==='defense').value");
    const before=await def(),ok=await equip(/^Equipar .*bromecian.*m[eé]dia|^Equipar .*m[eé]dia.*bromecian|^Equipar .*Bromecian Medium Armor/i);
    if(ok){event('Armadura de expedição equipada',{run:s.run,before,after:await def()});return result('Usar armadura de expedição',true);}
  }
  if(phase!==0||gear.worn.shield===shield)return null;
  if(gear.shield){
    if(s.weapon!=='weapon_sword_steel')return null;
    const ok=await equip(/^Equipar .*escudo.*bromecian|^Equipar .*kite shield/i);
    if(ok){event('Escudo da fazenda equipado',{run:s.run,shield});return result('Equipar escudo fabricado',true);}
    return null;
  }
  if(!gear.job&&gear.ore<5)return null;
  if(s.scene!=='farm'){await map('Fazenda');return result('Voltar à forja da fazenda');}
  const ops=await buttons();
  if(!s.freeSlots){
    if(s.panel!=='shipping'){await nav('Caixa de remessas');return result('Reservar espaço para o escudo');}
    const items=await evaluate(manifest.choices);
    const material=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>0&&!/bromecian|blackstone|mithril|star_iron/.test(id)).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({name:Aldeia.label(id),n}))");
    const item=material.find(m=>items.includes(m.name));if(!item)return null;
    await manifest.send({evaluate,label},item.name,item.n);event('Remessa para acomodar escudo',{...item,run:s.run});return result('Despachar materiais',true);
  }
  if(s.panel!=='workshop'){await nav('Oficina');return result('Ir à oficina');}
  if(gear.station===2&&!gear.job){
    const selector='button[data-recipe-id="recipe_forge_bromecian_kite_shield"]';
    if(await evaluate('!!document.querySelector('+JSON.stringify(selector)+')')){
      await click(selector);
      if(await evaluate("!!document.querySelector('#craft-confirm:enabled')")){
        await click('#craft-confirm');
        event('Fabricação física do escudo',{op:'Confirmar fabricação',oreBefore:gear.ore,oreAfter:await evaluate('ultimoEstadoObservado.bag.item_material_bromecian_alloy||0')});
        return result('Encomendar o escudo na forja',true);
      }
    }
  }
  const action=gear.station!==2&&ops.includes('Forja')?'Forja':ops.find(t=>t.startsWith(gear.job?'Recolher · ':'Fabricar · ')&&/escudo.*bromecian|kite shield/i.test(t));
  if(action){await label(action);event('Fabricação física do escudo',{op:action,oreBefore:gear.ore,oreAfter:await evaluate('ultimoEstadoObservado.bag.item_material_bromecian_alloy||0')});return result(action,true);}
  return gear.job?result('Aguardar o escudo na bancada'):null;
};
