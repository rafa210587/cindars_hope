'use strict';

module.exports = function caravanCampaign(trace) {
  const completed = new Set(trace.filter(e => e.action === 'Pagamento de festa marcial').map(e => e.key));
  let proof = trace.some(e => e.action === 'Dois trabalhos de companheiros ao amanhecer');
  const received = new Set(trace.filter(e => e.action === 'Lã recolhida no caminho da feira').map(e => e.day));
  async function step({s, nav, map, buttons, close, label, read, equip, press, event, capture, name, evaluate, usePotion}) {
    const observe = () => evaluate("(()=>{const s=ultimoEstadoObservado,v=s.village,b=s.bag;return {day:s.day,date:(s.day-1)%112+1,festival:Aldeia.calendar(s).festival,post:Aldeia.festivalCheckpoint(s)?.label,match:s.adv.festivalMatch?.key,events:v.events,role:v.companions.npc_zrix,dagna:v.companions.npc_dagna,focus:v.focus,stone:b.item_material_stone||0,feed:b.item_animal_feed||0,sheep:v.herd.animal_sheep,wood:b.item_material_wood||0,wool:b.item_animal_wool||0,gold:s.gold,xp:s.xp};})()");
    const a = await observe(), opts = await buttons();
    let explicit=false, action='Jornada à feira de Vaalara';
    async function select(op) { await label(op); explicit=true; }
    const family = completed.has('fq_caravana') ? 'fq_torneio' : 'fq_caravana';
    const inTownEvent = a.date === (family === 'fq_caravana' ? 21 : 56);
    if(a.match) {
      if(s.panel)await close();
      if(s.hp<50&&s.potions)explicit=await usePotion();
      else if(s.energy>10){await press('x','KeyX');action='Ataque';explicit=true;}
      else if(s.mana>=20){await press('f','KeyF');action='Magia';explicit=true;}
      else {await press('Shift','ShiftLeft');action='Bloqueio';}
    } else if(a.role!==5) {
      if(s.scene!=='town')await map('Cindar’s Hope');
      else if(s.panel!=='companions')await nav('Companheiros');
      else {
        const op=opts.find(t=>/^Convidar · Zrix/.test(t))||(a.focus!=='npc_zrix'?opts.find(t=>/^Zrix/.test(t)):'Cuidado animal');
        if(op&&opts.includes(op)){await select(op);const after=await observe();event('Zrix e o trabalho com o rebanho',{op,role:after.role,day:a.day});if(after.role===5)await close();}
      }
    } else if(inTownEvent) {
      if(s.scene!=='town')await map('Cindar’s Hope');
      else {
        const record=Object.entries(a.events).filter(([key])=>key.startsWith(family+'_y')).at(-1)?.[1];
        const enroll=opts.find(n=>n.startsWith('Participar · ')),deliver=opts.find(n=>n.startsWith('Entregar · '));
        if(record?.done){completed.add(family);await close();}
        else if(a.post&&opts.includes(a.post)){await select(a.post);event('Início de combate da festa',{day:a.day,key:family,op:a.post,prior:record,weapon:s.weapon});await close();}
        else if(a.post)await nav(a.post);
        else if(enroll){await select(enroll);event('Inscrição na festa marcial',{day:a.day,key:family,op:enroll});await close();}
        else if(deliver){await select(deliver);const after=await observe();if(Object.entries(after.events).some(([k,r])=>k.startsWith(family+'_y')&&r.done)){
          completed.add(family);event('Pagamento de festa marcial',{key:family,day:a.day,before:a,after});await capture('pos-correcoes/'+name+'/'+family);await close();
        }}
        else await nav(a.festival);
      }
    } else if(s.scene!=='farm')await map('Fazenda');
    else if(s.freeSlots<2&&a.sheep?.stock){
      if(s.panel!=='shipping')await nav('Caixa de remessas');
      else{const manifest=require('./operar-manifesto.cjs'),names=await evaluate(manifest.choices);
       const stacks=await evaluate("Object.entries(ultimoEstadoObservado.bag).filter(([id,n])=>id.startsWith('item_material_')&&n>0&&!/mithril|blackstone|bromecian|cloth|star_iron/.test(id)).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({label:Aldeia.label(id),n}))");
       const pick=stacks.find(v=>names.includes(v.label));if(pick){await manifest.send({evaluate,label},pick.label,pick.n);explicit=true;event('Espaço para recolher lã de primeira',{day:a.day,stack:pick,before:s.freeSlots,after:(await read()).freeSlots});}
      }
    }
    else if(!a.sheep||a.feed<7||a.sheep?.stock&&!received.has(s.day)) {
      if(s.panel!=='animals')await nav('Criação de animais');
      else if(!a.sheep&&opts.includes('Adotar · Ovelha')){await select('Adotar · Ovelha');event('Reposição da ovelha no celeiro',{day:a.day,before:a,after:await observe()});}
      else if(a.feed<7&&opts.includes('Comprar ração'))await select('Comprar ração');
      else {
        const collect=opts.find(n=>/Ovelha.*recolher/i.test(n));
        if(collect){await select(collect);const after=await observe();if(after.wool>a.wool){received.add(s.day);event('Lã recolhida no caminho da feira',{day:s.day,quantity:after.wool-a.wool});}await close();}
      }
    } else if(s.panel!=='bed')await nav('Descanso');
    else if(opts.includes('Dormir até amanhã')){
      await select('Dormir até amanhã');const after=await observe();
      event('Preparação do rebanho entre as festas',{day:after.day,fed:after.sheep?.fed,stock:after.sheep?.stock,feed:after.feed,stone:after.stone});
      if(!proof&&after.day===a.day+1&&after.feed===a.feed-1&&after.sheep?.fed===after.day&&after.stone===a.stone+2){
        proof=true;event('Dois trabalhos de companheiros ao amanhecer',{before:a,after});await capture('pos-correcoes/'+name+'/companheiros-na-fazenda');
      }
      await close();
    }
    return {explicit,action};
  }
  return {has:key=>completed.has(key),companions:()=>proof,step};
};
