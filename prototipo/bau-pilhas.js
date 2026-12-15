/* Physical chest stacks are projected from the campaign counts and their provenance ledger. */
(() => {
  'use strict';
  const origin=globalThis.Procedencia||require('./procedencia.js'),pending=new WeakMap();
  const pack=()=>globalThis.Mochila||require('./mochila.js');
  let next=0;
  const copy=rows=>rows.map(r=>({...r}));
  const size=rows=>rows.reduce((n,r)=>n+r.n,0);
  const totals=slots=>slots.reduce((result,slot)=>{
    if(slot)result[slot.id]=(result[slot.id]||0)+slot.n;
    return result;
  },{});
  function chestStacks(s){
    const pools=new Map();
    for(const [id,n] of Object.entries(s.village.chest)){
      const rows=s.origin?.stores?.chest?.[id];pools.set(id,origin.valid(rows,n)?copy(rows):origin.plain('invalid',n));
    }
    const saved=Array.isArray(s.village.chestStacks)?s.village.chestStacks:[];
    const slots=saved.map(old=>{
      if(!old||!pools.has(old.id)||!origin.valid(old.rows,old.n))return null;
      const pool=pools.get(old.id),rows=[];
      for(const lot of old.rows){
        const n=origin.removeExact(pool,lot);if(n)origin.append(rows,[{...lot,n}]);
      }
      return rows.length?{id:old.id,n:size(rows),rows}:null;
    });
    for(const [id,rows] of pools)if(rows.length)placeInFreeSlot(slots,id,rows);
    return slots;
  }
  function placeInFreeSlot(slots,id,rows){
    const slot={id,n:size(rows),rows},free=slots.indexOf(null);
    if(free<0)slots.push(slot);else slots[free]=slot;
  }
  function placeChest(slots,id,rows){
    const limit=pack().stackLimit(id);
    for(const slot of slots)if(rows.length&&slot?.id===id&&slot.n<limit){
      const lots=origin.slice(rows,Math.min(limit-slot.n,size(rows)),false);
      origin.append(slot.rows,lots);slot.n+=size(lots);
    }
    while(rows.length)placeInFreeSlot(slots,id,origin.slice(rows,Math.min(limit,size(rows)),false));
  }
  function placeBag(s,slots,id,rows){
    // Normal backpack fill order and reservations also apply to the final state of an exchange.
    const limit=pack().stackLimit(id),addTo=slot=>{
      const lots=origin.slice(rows,Math.min(limit-slot.n,size(rows)),false);
      origin.append(slot.rows,lots);slot.n+=size(lots);
    };
    for(const slot of slots)if(rows.length&&slot?.id===id&&slot.n<limit)addTo(slot);
    while(rows.length){
      const i=pack().availableSlot(s,slots,id);if(i<0)return false;
      slots[i]={id,n:0,rows:[]};addTo(slots[i]);
    }
    return true;
  }
  function plan(s,picks){
    if(!Array.isArray(picks)||!picks.length)return {error:'empty'};
    const chest=chestStacks(s),bag=s.pack.map((slot,i)=>{
      if(!slot)return null;
      const o=s.origin?.slots?.[i];
      return {id:slot.id,n:slot.n,rows:o?.id===slot.id&&origin.valid(o.rows,slot.n)?copy(o.rows):[]};
    });
    const beforeBag=totals(bag),beforeChest=totals(chest),seen=new Set(),rows=[];
    const available=new Map();
    for(const [id,n] of Object.entries(s.bag)){
      const ledger=s.origin?.stores?.bag?.[id];
      if(beforeBag[id]!==n||!origin.valid(ledger,n))return {error:'origin'};
      available.set(id,copy(ledger));
    }
    for(const slot of bag)if(slot&&(!available.has(slot.id)||!origin.valid(slot.rows,slot.n)||!origin.containsAndRemoves(available.get(slot.id),slot.rows)))return {error:'origin'};
    const signature=JSON.stringify([bag,chest,s.packReservations,pack().organized(s)]);
    for(const p of picks){
      if(!p||!['bag','chest'].includes(p.side)||!Number.isSafeInteger(p.index)||!Number.isSafeInteger(p.quantity)||p.quantity<1)return {error:'quantity'};
      const {side,id,index,quantity}=p,slots=side==='bag'?bag:chest,slot=slots[index],key=side+index;
      if(seen.has(key)||!slot||slot.id!==id||quantity>slot.n)return {error:'changed'};
      if(!origin.valid(slot.rows,slot.n))return {error:'origin'};
      seen.add(key);
      const lots=origin.slice(slot.rows,quantity,false);slot.n-=quantity;
      if(!slot.n)slots[index]=null;
      rows.push({side,id,index,quantity,lots});
    }
    // Deposits and withdrawals leave their sources before either destination is filled.
    for(const r of rows){
      if(r.side==='bag')placeChest(chest,r.id,copy(r.lots));
      else if(!placeBag(s,bag,r.id,copy(r.lots)))return {error:'bagFull'};
    }
    const bagAfter=totals(bag),chestAfter=totals(chest);
    if(Object.keys(chestAfter).length>Math.max(capacity(s),Object.keys(beforeChest).length))return {error:'chestFull'};
    if([...Object.values(bagAfter),...Object.values(chestAfter)].some(n=>!Number.isSafeInteger(n)))return {error:'overflow'};
    for(const r of rows){
      const source=(r.side==='bag'?bag:chest)[r.index];
      r.remaining=source?.id===r.id?source.n:0;
    }
    return {signature,beforeBag,beforeChest,bagAfter,chestAfter,bagSlots:bag,chestSlots:chest,rows};
  }
  function reviewChest(s,picks){
    pending.delete(s);const q=plan(s,picks);
    if(q.error)return q;
    const token=String(++next);pending.set(s,{token,picks:picks.map(p=>({...p})),signature:q.signature});
    return {...q,token};
  }
  function apply(s,token){
    const req=pending.get(s);pending.delete(s);
    const local=(pt,en)=>globalThis.Idioma?.escolher(pt,en)||pt;
    const q=req?.token===token&&plan(s,req.picks);
    if(!q||q.error||q.signature!==req.signature)return local('O conteúdo mudou. Confira a transferência novamente.','Contents changed. Review the transfer again.');
    for(const [where,slots,counts] of [['bag',q.bagSlots,q.bagAfter],['chest',q.chestSlots,q.chestAfter]]){
      const ledger={};for(const slot of slots)if(slot)origin.append(ledger[slot.id]??=[],slot.rows);
      s.origin.stores[where]=ledger;
      const destination=where==='bag'?s.bag:s.village.chest;
      for(const id of Object.keys(destination))if(!Object.hasOwn(counts,id))delete destination[id];
      Object.assign(destination,counts);
      if(where==='bag'){
        s.pack=slots.map(p=>p?{id:p.id,n:p.n}:null);s.origin.slots=slots.map(p=>p?{id:p.id,rows:p.rows}:null);
      }else s.village.chestStacks=slots;
    }
    return local('Transferência concluída.','Transfer complete.');
  }
  function capacity(s){return s.village?.homesBuilt?.includes('pantry')?48:24;}
  const api={capacity,chestStacks,reviewChest,apply};globalThis.BauPilhas=api;if(typeof module!=='undefined')module.exports=api;
})();
