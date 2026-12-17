(() => {
  'use strict';
  const capacidade=40;
  const item=id=>globalThis.AldeiaDados?.items?.[id]||{};
  const limite=id=>id.startsWith('item_seed_')?99:Math.max(1,item(id).stack||99);
  function nome(id){
    const language=globalThis.Idioma?.atual()==='en'?'en':'pt',known=globalThis.VaalaraItems?.name(id,language);
    if(known&&known!=='Item desconhecido'&&known!=='Unknown item')return known;
    return globalThis.ForjaJogo?.name(id)||(globalThis.Aldeia?.label(id)!==id?globalThis.Aldeia?.label(id):null)||item(id).name||globalThis.AventuraDados?.weapons?.[id]?.name||known||id;
  }
  const local=(pt,en)=>globalThis.Idioma?.escolher(pt,en)??pt;
  const discardRequests=new WeakMap();
  let discardSequence=0;
  // Fração do vital máximo conforme o catálogo de Vaalara, seção 7.
  const draught='item_consumable_potion_stamina_draught';
  const potions={
    item_consumable_potion_hp_large:{hp:1},item_consumable_potion_hp_small:{hp:.35},item_consumable_potion_hp_medium:{hp:.60},
    item_consumable_potion_mp_small:{mana:.40},item_consumable_potion_mp_medium:{mana:.70},
    [draught]:{energy:1}
  };
  // O preparo é transitório. Só a recarga de uma dose concluída pertence ao save.
  const preparing=new WeakMap();
  const small={group:'healthPotion',duration:.2,cooldown:1.7};
  const medium={group:'healthPotion',duration:.3,cooldown:2.3};
  const large={group:'healthPotion',duration:.6,cooldown:4};
  const mana={group:'manaPotion',duration:.50,cooldown:3};
  const food={group:'food',duration:1.5,cooldown:10};
  const stamina={group:'staminaDraught',duration:.50,cooldown:300};
  const instant={duration:0,cooldown:0};
  function timing(s,id){
    if(!s.adv||!id)return instant;
    if(id===draught)return s.scene==='cave'?stamina:{...stamina,duration:0};
    if(s.scene!=='cave')return instant;
    if(id==='item_consumable_agua_viva')return large;
    if(potions[id]?.hp)return id.endsWith('_small')?small:id.endsWith('_medium')?medium:large;
    if(potions[id]?.mana)return mana;
    if(meal(id)||item(id).food||item(id).energy)return food;
    return instant;
  }
  const meals={
    bread:[30],carrot_stew:[40,10],grilled_fish:[35],moonbean_soup:[45,0,20],miners_ration:[50,10],
    spicy_sunpepper:[35,0,0,'damage',.1,4],pumpkin_soup:[55,0,0,'cold',.25,24],grape_juice:[20,0,15],
    egg_breakfast:[40,0,0,'xp',.05,4],goat_cheese:[35,0,0,'hpMax',10,24],starroot_pie:[60,0,0,'fatigue',.15,24],
    shadow_salad:[40,0,0,'nightFatigue',.2,24],crystal_jam:[50,0,0,'energyMax',15,24],hearty_omelette:[60,0,0,'energyMax',10,24],
    mirrorfin_sashimi:[40,0,0,'crit',.1,4],thandra_loaf:[70,0,0,'cleanse'],tear_tonic:[0,0,0,'manaMax',30,24],
    pepper_feast:[0,0,0,'magic',.15,24],festival_cake:[0,0,0,'feast',.05,24]
  };
  const effectLabelsPt={damage:'dano',cold:'resistência ao frio',xp:'experiência',hpMax:'vida máxima',fatigue:'redução de fadiga',nightFatigue:'redução da fadiga noturna',energyMax:'vigor máximo',crit:'chance de crítico',cleanse:'Remove um efeito leve',manaMax:'mana máxima',magic:'dano mágico',feast:'atributos de combate'};
  const effectLabelsEn={damage:'damage',cold:'cold resistance',xp:'experience',hpMax:'maximum health',fatigue:'fatigue reduction',nightFatigue:'nighttime fatigue reduction',energyMax:'maximum stamina',crit:'critical chance',cleanse:'Removes one minor effect',manaMax:'maximum mana',magic:'magic damage',feast:'combat attributes'};
  const effectName=key=>local(effectLabelsPt[key],effectLabelsEn[key]);
  const meal=id=>id.startsWith('item_consumable_food_')?meals[id.slice(21)]:id.startsWith('item_dish_')?[45,8]:null;
  const hour=s=>s.day*24+s.hour;
  function updateMeals(s){
    const a=s.adv;if(!a?.meals)return;
    for(const [key,buff] of Object.entries(a.meals))if(buff.until<=hour(s))delete a.meals[key];
    const caps=Aventura.limits(s);
    for(const stat of ['hp','energy','mana'])s[stat]=Math.min(caps[stat],s[stat]);
  }
  function description(id){
    const m=meal(id);if(m?.[3])return m[3]==='cleanse'?effectName('cleanse'):'+'+(m[4]<1?Math.round(m[4]*100)+'%':m[4])+' '+effectName(m[3])+' · '+m[5]+' h';
    if(id.includes('_oil_'))return local('+25% contra criaturas vulneráveis · arma atual · 180 s','+25% against vulnerable creatures · current weapon · 180 s');
    if(id.endsWith('_resist'))return (id.includes('fire')?local('Reduz dano de fogo em 50%','Reduces fire damage by 50%'):local('Reduz dano de gelo em 50%','Reduces ice damage by 50%'))+' · 300 s';
    if(id.endsWith('_antidote'))return local('Remove veneno ou sangramento','Removes poison or bleeding');
    return '';
  }
  function activeEffects(s){
    const a=s.adv;if(!a)return [];
    const result=Object.entries(a.meals||{}).filter(([,buff])=>buff.until>hour(s)).map(([key,buff])=>effectName(key)+' · '+Math.ceil(buff.until-hour(s))+' h');
    for(const dot of activeDots(a)){
      const label=/burn|fire/.test(dot.status)?local('Queimadura','Burn'):/bleed/.test(dot.status)?local('Sangramento','Bleeding'):local('Veneno','Poison');
      result.push(label+' · '+Math.ceil(dot.end-a.clock)+' s');
    }
    if(a.fireResistUntil>a.clock)result.push(local('Resistência a fogo · ','Fire resistance · ')+Math.ceil(a.fireResistUntil-a.clock)+' s');
    if(a.iceResistUntil>a.clock)result.push(local('Resistência a gelo · ','Ice resistance · ')+Math.ceil(a.iceResistUntil-a.clock)+' s');
    if(a.coating?.until>a.clock)result.push(({fire:local('Óleo de fogo','Fire oil'),frost:local('Óleo de gelo','Frost oil'),poison:local('Óleo de veneno','Poison oil'),shock:local('Óleo de choque','Shock oil')}[a.coating.element])+' · '+nome('item_'+a.coating.weapon)+' · '+Math.ceil(a.coating.until-a.clock)+' s');
    return result;
  }
  function consumable(id){return !!(potions[id]||meal(id)||description(id)||item(id).food||item(id).energy);}
  function activeDots(a){return a?.dot?[a.dot,...(a.dot.other||[])].filter(dot=>dot.end>a.clock):[]}
  const antidoteTarget=dot=>/poison|toxic|bleed/.test(dot.status);
  function applyExtra(s,id){
    const a=s.adv,m=meal(id);if(!a)return;
    if(m?.[3]==='cleanse'){if(a.dot)delete a.dot;else a.chillUntil=0;}
    else if(m?.[3]){a.meals??={};a.meals[m[3]]={value:m[4],until:hour(s)+m[5]};}
    else if(id.endsWith('_antidote')){
      const burn=activeDots(a).find(dot=>!antidoteTarget(dot));
      if(burn){a.dot=burn;delete a.dot.other;}else delete a.dot;
    }
    else if(id.endsWith('_resist'))a[id.includes('fire')?'fireResistUntil':'iceResistUntil']=a.clock+300;
    else if(id.includes('_oil_'))a.coating={weapon:a.right,element:id.split('_').pop(),until:a.clock+180};
  }
  function recovery(s,pick){
    const caps=s.adv?Aventura.limits(s):{hp:100,energy:100,mana:100};
    const potion=potions[pick],d=item(pick),m=meal(pick),effects=potion||(m?{hunger:m[0],energy:m[1],mana:m[2]}:{hunger:d.food,energy:d.energy});
    const gains={};
    for(const [stat,base] of Object.entries(effects)){
      const cap=stat==='hunger'?100:caps[stat];
      if(!base||s[stat]>=cap)continue;
      const mod=potion?(stat==='hp'?'HealingReceivedPercent':null):'FoodEffectPercent';
      const bonus=mod&&s.adv?Aventura.modifier(s,mod):0;
      const recoveryRate=stat==='hp'||stat==='mana'?Aventura.recoveryFactor(s.adv):1;
      const gain=Math.min(cap-s[stat],Math.max(0,Math.round(base*(potion?cap:1)*(1+bonus)*recoveryRate)));
      if(gain)gains[stat]=gain;
    }
    if(pick==='item_consumable_agua_viva'){
      const hp=Math.round((caps.hp-s.hp)*Aventura.recoveryFactor(s.adv));
      if(hp>0)gains.hp=hp;
      if(s.fatigue>0)gains.fatigue=-Math.min(40,s.fatigue);
    }
    return gains;
  }
  function pendingUse(s){
    const a=s.adv,p=preparing.get(a);
    if(!p)return null;
    if(s.scene==='cave'&&!a.dead&&s.hp>0&&p.run===a.run&&p.floor===a.floor)return p;
    preparing.delete(a);return null;
  }
  const cancelUse=s=>preparing.delete(s.adv);
  function consumableBlock(s,id){
    if(potions[id]?.hp||id==='item_consumable_agua_viva'){
      const reason=Aventura.healingBlock(s);
      if(reason)return reason;
    }
    if((potions[id]?.hp||potions[id]?.mana)&&!Aventura.recoveryFactor(s.adv))
      return local('Durma para voltar a recuperar vida e mana.','Sleep to recover health and mana again.');
    if(pendingUse(s))return local('Já está consumindo um item.','Already using an item.');
    const {group}=timing(s,id);
    const remaining=group?s.adv.cooldowns[group]-s.adv.clock:0;
    if(remaining>1e-8)return local('Recarga · ','Cooldown · ')+Math.ceil(remaining)+' s';
    if(id.includes('_oil_')&&!(s.adv?.durability?.[s.adv.right]>0))return local('Equipe uma arma em boas condições','Equip a weapon in good condition');
    if(id.endsWith('_antidote')&&!activeDots(s.adv).some(antidoteTarget))return local('Sem veneno ou sangramento ativo','No active poison or bleeding');
    if(id==='item_consumable_food_festival_cake'&&!globalThis.AldeiaDados?.festivals?.[((s.day-1)%112)+1])return local('Disponível durante festivais','Available during festivals');
    return '';
  }
  function useInfo(s,id){
    const {duration,group,cooldown}=timing(s,id),a=s.adv;
    const remaining=group?Math.max(0,(a.cooldowns[group]||0)-a.clock):0;
    const period=remaining>0&&group==='healthPotion'?a.lastHealthPeriod||cooldown:cooldown;
    let blocked='';
    if(a?.dead||s.hp<=0)blocked=local('Você precisa retornar antes de consumir um item.','Return before consuming an item.');
    else if(!id||!s.bag[id]||!consumable(id))blocked=local('Nenhum consumível aplicável na mochila.','No usable consumables in your backpack.');
    else blocked=consumableBlock(s,id);
    if(!blocked&&id!==draught&&!description(id)&&!Object.keys(recovery(s,id)).length)
      blocked=local('Este item não recuperaria nenhum ponto agora.','This item would not restore any points right now.');
    return {duration,cooldown:period,remaining,blocked};
  }
  function consume(s,id,index){
    const a=s.adv,slot=s.pack[index],gains=recovery(s,id);
    const {group,cooldown}=timing(s,id);
    provenance.take(s,'bag',id,1,index);
    if(--slot.n===0)s.pack[index]=s.origin.slots[index]=null;
    if(--s.bag[id]===0)delete s.bag[id];
    applyExtra(s,id);
    for(const [stat,gain] of Object.entries(gains))s[stat]+=gain;
    if(id===draught&&a)a.draughtUntil=a.clock+60;
    if(group)a.cooldowns[group]=a.clock+cooldown;
    if(group==='healthPotion')a.lastHealthPeriod=cooldown;
    return local('Consumido · ','Consumed · ')+nome(id);
  }
  function tickUse(s){
    const p=pendingUse(s);
    if(!p||s.adv.clock+1e-8<p.end)return '';
    cancelUse(s);
    sync(s,true);
    if(s.pack[p.index]?.id!==p.id)return local('A pilha mudou. Confira novamente.','The stack changed. Review it again.');
    return useInfo(s,p.id).blocked||consume(s,p.id,p.index);
  }
  const organized=s=>(s.adv?.ranks?.crafting_pack_order||0)>0;
  const reserved=(s,index)=>organized(s)?s.packReservations?.[index]:null;
  function availableSlot(s,slots,id){
    const saved=slots.findIndex((slot,i)=>!slot&&reserved(s,i)===id);
    return saved>=0?saved:slots.findIndex((slot,i)=>!slot&&!reserved(s,i));
  }
  function roomFor(s,id){
    const limit=limite(id);
    return (s.pack||Array(capacidade).fill(null)).reduce((room,slot,index)=>{
      if(slot)return room+(slot.id===id?Math.max(0,limit-slot.n):0);
      const reservation=reserved(s,index);
      return room+(!reservation||reservation===id?limit:0);
    },0);
  }
  function placeQuantity(s,slots,id,n){
    const limit=limite(id);
    for(const slot of slots){
      if(n<=0)break;
      if(slot?.id!==id)continue;
      const count=Math.min(n,limit-slot.n);slot.n+=count;n-=count;
    }
    while(n>0){
      const index=availableSlot(s,slots,id);if(index<0)break;
      const count=Math.min(n,limit);slots[index]={id,n:count};n-=count;
    }
    return n;
  }
  function fitsItems(s,items){
    const slots=(s.pack||Array(capacidade).fill(null)).map(slot=>slot?{...slot}:null);
    return Object.entries(items).every(([id,n])=>placeQuantity(s,slots,id,n)===0);
  }
  function init(s){
    s.pack??=Array(capacidade).fill(null);s.quick??=Array(6).fill(null);
    if(s.village?.flags?.service_unlock_mirela_backpack_upgrade&&s.pack.length<capacidade+8){
      s.pack.push(...Array(capacidade+8-s.pack.length).fill(null));
    }
    s.selectedItemSlot??=0;s.hunger??=100;
  }
  // O total por ID pertence à campanha. A distribuição entre slots pertence à mochila.
  const provenance=globalThis.Procedencia||require('./procedencia.js');
  function sync(s,guardarExcesso=false){
    init(s);
    provenance.reconcile(s);
    const seedSlots=new Set();
    const rest={...s.bag}, slots=s.pack.map(slot=>{
      if(!slot)return null;
      if(!s.seedStacksMigrated&&slot.id.startsWith('item_seed_')){
        if(seedSlots.has(slot.id))return null;
        seedSlots.add(slot.id);
      }
      const n=Math.min(rest[slot.id]||0,slot.n,limite(slot.id));
      if(n<=0)return null;
      rest[slot.id]-=n;return {id:slot.id,n};
    });
    for(const [id,qtd] of Object.entries(rest)){
      const n=placeQuantity(s,slots,id,qtd);
      if(n>0){
        if(!guardarExcesso)return false;
        provenance.move(s,'bag','deliveries',id,n);s.deliveries??={};s.deliveries[id]=(s.deliveries[id]||0)+n;
        s.bag[id]-=n;if(!s.bag[id])delete s.bag[id];
      }
    }
    if(!s.seedStacksMigrated&&s.pack[s.selectedItemSlot]?.id.startsWith('item_seed_')){
      const moved=slots.findIndex(slot=>slot?.id===s.pack[s.selectedItemSlot].id);
      if(moved>=0)s.selectedItemSlot=moved;
    }
    provenance.syncSlots(s,slots);s.pack=slots;s.seedStacksMigrated=true;return true;
  }
  function discardProtected(id){
    return (globalThis.Aldeia?.protectedItem?.(id)??true)||/^item_tool_(hoe|watering|pickaxe)(_|$)/.test(id);
  }
  function discardState(s,index){
    const slot=s.pack?.[index];
    if(!slot||index!==s.selectedItemSlot||discardProtected(slot.id))return null;
    const origin=s.origin?.slots?.[index],total=s.bag[slot.id];
    if(origin?.id!==slot.id||!provenance.valid(origin.rows,slot.n)||!Number.isSafeInteger(total)||total<slot.n)return null;
    const shortcuts=s.quick.flatMap((id,i)=>id===slot.id?[i+1]:[]);
    return {index,id:slot.id,quantity:slot.n,remaining:total-slot.n,shortcuts,origin:JSON.stringify(origin.rows)};
  }
  function beginDiscard(s,index){
    const details=discardState(s,index);
    discardRequests.delete(s);
    if(!details)return null;
    const token=String(++discardSequence);
    discardRequests.set(s,{signature:JSON.stringify(details),token});
    return {...details,token};
  }
  function discard(s,token){
    const request=discardRequests.get(s);
    discardRequests.delete(s);
    const shown=discardState(s,s.selectedItemSlot);
    if(!request||request.token!==token||!shown||JSON.stringify(shown)!==request.signature)
      return local('A pilha mudou. Confira novamente.','The stack changed. Review it again.');
    provenance.take(s,'bag',shown.id,shown.quantity,shown.index);
    s.pack[shown.index]=null;s.origin.slots[shown.index]=null;
    if(shown.remaining)s.bag[shown.id]=shown.remaining;
    else delete s.bag[shown.id];
    return local('Pilha descartada','Stack discarded')+' · '+nome(shown.id)+' × '+shown.quantity;
  }
  function act(s,id){
    if(!id.startsWith('pack:'))return null;
    sync(s,true);
    const [,op,param]=id.split(':'),n=Number(param),slot=s.pack[s.selectedItemSlot];
    if(op==='discard')return discard(s,param);
    if(['reserve','unreserve','savePreset','loadPreset'].includes(op)){
      if(!organized(s))return local('Treine Mochila Ordenada na árvore de Ofício.','Learn Organized Backpack in the Crafting tree.');
      if(op==='reserve'){
        if(!slot)return local('Selecione uma pilha para reservar o espaço.','Select a stack to reserve its slot.');
        s.packReservations??={};s.packReservations[s.selectedItemSlot]=slot.id;
        return local('Espaço reservado para ','Slot reserved for ')+nome(slot.id)+'.';
      }
      if(op==='unreserve'){delete s.packReservations?.[s.selectedItemSlot];return local('Reserva removida.','Slot reservation removed.');}
      if(op==='savePreset'){s.quickPreset=[...s.quick];return local('Conjunto de atalhos salvo.','Quickbar saved.');}
      if(!Array.isArray(s.quickPreset)||s.quickPreset.length!==6)return local('Salve um conjunto de atalhos primeiro.','Save a quickbar first.');
      s.quick=[...s.quickPreset];return local('Conjunto de atalhos restaurado.','Quickbar restored.');
    }
    if(op==='claim'){
      if(!s.deliveries?.[param])return local('Esta entrega já foi recolhida.','This delivery has already been collected.');
      provenance.move(s,'deliveries','bag',param,1);s.bag[param]=(s.bag[param]||0)+1;if(--s.deliveries[param]===0)delete s.deliveries[param];
      return local('Entrega recolhida · ','Delivery collected · ')+nome(param);
    }
    if(op==='select' && Number.isInteger(n)&&n>=0&&n<s.pack.length){s.selectedItemSlot=n;return slotLabel(s.pack[n]);}
    if(op==='food'){
      if(s.adv?.dead)return local('Você precisa retornar antes de consumir um item.','Return before consuming an item.');
      const caps=s.adv?Aventura.limits(s):{hp:100,energy:100,mana:100};
      const preferred=['item_crop_carrot','item_crop_wheat','item_fish_common'];
      const pick=param||preferred.find(i=>s.bag[i]>0&&(item(i).food&&s.hunger<100||item(i).energy&&s.energy<caps.energy));
      const {blocked,duration}=useInfo(s,pick);
      if(blocked)return blocked;
      const index=slot?.id===pick?s.selectedItemSlot:s.pack.findIndex(v=>v?.id===pick);
      if(!duration)return consume(s,pick,index);
      const {clock,run,floor}=s.adv;
      preparing.set(s.adv,{id:pick,index,start:clock,end:clock+duration,run,floor});
      return local('Preparando · ','Preparing · ')+nome(pick);
    }
    if(op==='use' && Number.isInteger(n)&&n>=0&&n<6){
      const pick=s.quick[n];if(!pick||!s.bag[pick])return local('Atalho sem item disponível.','No item available for this shortcut.');
      if(consumable(pick))return act(s,'pack:food:'+pick);
      const i=s.pack.findIndex(slot=>slot?.id===pick);s.selectedItemSlot=i;return local('Selecionado · ','Selected · ')+nome(pick);
    }
    if(!slot)return local('Selecione uma pilha ocupada.','Select an occupied slot.');
    if(op==='bind'&&Number.isInteger(n)&&n>=0&&n<6){s.quick[n]=slot.id;return local('Item atribuído ao atalho ','Item assigned to shortcut ')+(n+1)+'.';}
    if(op==='split'){const i=availableSlot(s,s.pack,slot.id);if(i<0||slot.n<2)return local('Divisão indisponível.','Cannot split this stack.');
      const half=Math.floor(slot.n/2);const src=s.origin.slots[s.selectedItemSlot];
      s.origin.slots[i]={id:slot.id,rows:provenance.slice(src.rows,half,false)};slot.n-=half;s.pack[i]={id:slot.id,n:half};return local('Pilha dividida.','Stack split.');}
    if(op==='move'&&Number.isInteger(n)&&n>=0&&n<s.pack.length&&n!==s.selectedItemSlot){
      const dest=s.pack[n],targetReserve=reserved(s,n),sourceReserve=reserved(s,s.selectedItemSlot);
      if(targetReserve&&slot.id!==targetReserve||dest&&sourceReserve&&dest.id!==sourceReserve)return local('Remova a reserva antes de trocar os tipos de item.','Remove the reservation before swapping item types.');
      if(dest?.id===slot.id){const qty=Math.min(limite(slot.id)-dest.n,slot.n);
        if(!qty)return local('A pilha de destino está cheia.','The destination stack is full.');
        provenance.append(s.origin.slots[n].rows,provenance.slice(s.origin.slots[s.selectedItemSlot].rows,qty,false));
        dest.n+=qty;slot.n-=qty;if(!slot.n)s.pack[s.selectedItemSlot]=s.origin.slots[s.selectedItemSlot]=null;
      }else{ [s.origin.slots[n],s.origin.slots[s.selectedItemSlot]]=[s.origin.slots[s.selectedItemSlot],s.origin.slots[n]];s.pack[n]=slot;s.pack[s.selectedItemSlot]=dest; }
      s.selectedItemSlot=n;return local('Mochila reorganizada.','Backpack rearranged.');
    }
    return local('Operação indisponível.','Action unavailable.');
  }
  function slotLabel(slot){return slot?nome(slot.id)+' × '+slot.n:local('Espaço livre','Empty slot');}
  const api={init,sync,act,organized,reserved,availableSlot,stackLimit:limite,roomFor,fitsItems,nome,slotLabel,item,consumable,recovery,consumableBlock,description,activeEffects,updateMeals,draught,pendingUse,cancelUse,tickUse,useInfo,discardProtected,beginDiscard,cancelDiscard:s=>discardRequests.delete(s)};globalThis.Mochila=api;
  if(typeof module!=='undefined')module.exports=api;
})();
