/* A quantidade física ainda pertence ao domínio; cada lote acompanha sua origem entre os domínios. */
(() => {
  'use strict';
  const natural=n=>Number.isSafeInteger(n)&&n>=0;
  const plain=(kind,n)=>n>0?[{kind,n,basis:0,cap:0}]:[];
  const restricted=row=>row.kind==='purchased'||row.kind==='derived'||row.kind==='invalid';
  const size=rows=>rows.reduce((sum,row)=>sum+row.n,0);
  const owners=new WeakMap();
  function track(s){
    for(const [loc,items] of Object.entries({bag:s.bag,chest:s.village?.chest,shipment:s.village?.shipment,
      deliveries:s.deliveries,corpse:s.adv?.corpse?.items}))if(items)owners.set(items,{s,loc});
  }
  function changed(items,id){
    const owner=owners.get(items);
    if(!owner?.s.origin)return;
    const map=owner.s.origin.stores[owner.loc],n=items[id]||0;
    if(!n)delete map[id];else align(map[id]??=[],n);
  }
  const same=(a,b)=>a.kind===b.kind&&a.basis===b.basis&&a.cap===b.cap;
  function valid(rows,n){
    return Array.isArray(rows)&&rows.every(r=>r&&['earned','legacy','purchased','derived','invalid'].includes(r.kind)&&natural(r.n)&&r.n>0&&natural(r.basis)&&natural(r.cap)&&natural(r.n*r.basis)&&natural(r.n*r.cap)&&
      (r.kind==='purchased'?r.cap===Math.max(0,r.basis-1):r.kind==='derived'||r.basis===0&&r.cap===0))&&size(rows)===n;
  }
  function append(rows,extra){
    for(const r of extra){const last=rows.at(-1);if(last&&same(last,r)&&Number.isSafeInteger(last.n+r.n))last.n+=r.n;else rows.push({...r});}
    return rows;
  }
  function slice(rows,n,order=true){
    const indexes=rows.map((_,i)=>i);
    const priority=r=>r.kind==='invalid'?2:Number(restricted(r));
    if(order)indexes.sort((i,j)=>priority(rows[i])-priority(rows[j]));
    const used=[];
    for(const i of indexes){if(!n)break;const r=rows[i],qty=Math.min(r.n,n);if(qty){append(used,[{...r,n:qty}]);r.n-=qty;n-=qty;}}
    for(let i=rows.length-1;i>=0;i--)if(!rows[i].n)rows.splice(i,1);
    return used;
  }
  function allocate(kind,n,basis,cap){
    if(!natural(n)||!n||!natural(basis)||!natural(cap))throw Error('Lote de origem inválido.');
    const cuts=[...new Set([0,basis%n,cap%n,n])].sort((a,b)=>a-b),rows=[];
    for(let i=1;i<cuts.length;i++){
      const unit=Math.floor(basis/n)+(cuts[i-1]<basis%n?1:0);
      rows.push({kind,n:cuts[i]-cuts[i-1],basis:unit,cap:kind==='purchased'?Math.max(0,unit-1):Math.floor(cap/n)+(cuts[i-1]<cap%n?1:0)});
    }
    return rows;
  }
  const purchased=(n,paid)=>allocate('purchased',n,paid,0);
  function gear(a){
    const result={};
    for(const key of Object.keys(a?.durability||{})){const id=a.weaponSource?.[key]||'item_'+key;result[id]=(result[id]||0)+1;}
    for(const id of Object.values(a?.worn||{}))if(id)result[id]=(result[id]||0)+1;
    return result;
  }
  function containers(s){
    return {bag:s.bag||{},chest:s.village?.chest||{},shipment:s.village?.shipment||{},deliveries:s.deliveries||{},
      corpse:s.adv?.corpse?.items||{},gear:gear(s.adv),deadGear:gear(s.adv?.corpse?.gear)};
  }
  function pending(s,fn){
    for(const job of s.village?.jobs||[]){const recipe=globalThis.AldeiaDados?.recipes?.[job.id];fn(job,job.qty||recipe?.qty||1);}
    for(const [id,job] of Object.entries(s.village?.process||{}))if(job)fn(job,id==='wine'?3:1);
    for(const [id,job] of Object.entries(s.village?.stationJobs||{}))if(job?.originLots)fn(job,job.qty||(id.startsWith('wine:')?3:1));
    if(s.village?.book)fn(s.village.book,1);
  }
  function seed(s,kind){
    s.origin={version:1,stores:{}};
    track(s);
    for(const [loc,items] of Object.entries(containers(s))){
      const map=s.origin.stores[loc]={};for(const [id,n] of Object.entries(items))if(n)map[id]=plain(kind,n);
    }
    pending(s,(job,n)=>{job.originLots=plain(kind,n);});
    syncSlots(s,s.pack||[]);
    return true;
  }
  const create=s=>seed(s,'earned');
  function restore(s,{legacy=false}={}){
    if(legacy)return seed(s,'legacy');
    const actual=containers(s),source=s.origin?.version===1?s.origin.stores:null,stores={};
    for(const [loc,items] of Object.entries(actual)){
      const map=stores[loc]={};
      for(const [id,n] of Object.entries(items)){
        if(!natural(n))return false;
        if(n)map[id]=valid(source?.[loc]?.[id],n)?source[loc][id]:plain('invalid',n);
      }
    }
    const oldSlots=s.origin?.slots;
    s.origin={version:1,stores,slots:Array.isArray(oldSlots)?oldSlots:[]};
    track(s);
    const byId={};
    for(const [i,p] of (s.pack||[]).entries())if(p){
      const saved=oldSlots?.[i];
      if(!saved||saved.id!==p.id||!valid(saved.rows,p.n))stores.bag[p.id]=plain('invalid',s.bag[p.id]);
      else append(byId[p.id]??=[],saved.rows);
    }
    for(const [id,rows] of Object.entries(byId)){
      const remaining=(stores.bag[id]||[]).map(r=>({...r}));
      for(const row of rows)if(removeExact(remaining,row)!==row.n){stores.bag[id]=plain('invalid',s.bag[id]);break;}
    }
    syncSlots(s,s.pack||[]);
    pending(s,(job,n)=>{if(!source||!valid(job.originLots,n))job.originLots=plain('invalid',n);});
    return true;
  }
  function align(rows,n,kind='earned'){
    const diff=n-size(rows);
    if(diff>0)append(rows,plain(kind,diff));else if(diff<0)slice(rows,-diff);
    return rows;
  }
  function reconcile(s){
    if(!s.origin)return create(s);
    track(s);
    for(const [loc,items] of Object.entries(containers(s))){
      const map=s.origin.stores[loc]??={};
      for(const id of Object.keys(map))if(!items[id])delete map[id];
      for(const [id,n] of Object.entries(items))if(n)align(map[id]??=[],n);
    }
    return true;
  }
  function current(s,loc,id){
    if(!s.origin)create(s);
    const map=s.origin.stores[loc]??={};
    return align(map[id]??=[],containers(s)[loc][id]||0);
  }
  function removeExact(rows,lot){
    let left=lot.n;
    for(let i=0;i<rows.length&&left;i++)if(same(rows[i],lot)){
      const q=Math.min(left,rows[i].n);rows[i].n-=q;left-=q;
      if(!rows[i].n)rows.splice(i--,1);
    }
    return lot.n-left;
  }
  function containsAndRemoves(pool,lots){return lots.every(row=>removeExact(pool,row)===row.n);}
  function syncSlots(s,slots){
    if(!s.origin)return;
    const pools=Object.fromEntries(Object.entries(s.origin.stores.bag).map(([id,rows])=>[id,rows.map(r=>({...r}))]));
    const old=s.origin.slots||[],next=slots.map((p,i)=>{
      if(!p)return null;
      const keep=[],pool=pools[p.id]||[];
      for(const row of old[i]?.id===p.id&&valid(old[i].rows,sizeSafe(old[i].rows))?old[i].rows:[]){
        const n=removeExact(pool,{...row,n:Math.min(row.n,p.n-size(keep))});
        if(n)append(keep,[{...row,n}]);
      }
      return {id:p.id,rows:keep};
    });
    for(const [i,p] of slots.entries())if(p)append(next[i].rows,slice(pools[p.id]||[],p.n-size(next[i].rows)));
    s.origin.slots=next;
  }
  const sizeSafe=rows=>Array.isArray(rows)?rows.reduce((n,r)=>n+(r?.n||0),0):-1;
  function take(s,loc,id,n,preferred=-1){
    const map=current(s,loc,id);
    const selected=loc==='bag'&&s.origin.slots?.[preferred];
    const used=selected?.id===id?slice(selected.rows,n,false):[];
    for(const row of used)removeExact(map,row);
    const rest=slice(map,n-size(used));
    if(loc==='bag')for(const row of rest){
      let left=row.n;
      for(const slot of s.origin.slots||[])if(left&&slot?.id===id)left-=removeExact(slot.rows,{...row,n:left});
    }
    return append(used,rest);
  }
  function sellableSlot(s,index){
    const slot=s.pack?.[index],origin=s.origin?.slots?.[index];
    if(!slot||origin?.id!==slot.id||!valid(origin.rows,slot.n))return [];
    return origin.rows.filter(r=>r.kind!=='invalid').map(r=>({...r}));
  }
  function takeSlotLots(s,index,id,lots){
    const slot=s.origin.slots[index],pool=current(s,'bag',id);
    for(const lot of lots){removeExact(slot.rows,lot);removeExact(pool,lot);}
  }
  function give(s,loc,id,lots){append(current(s,loc,id),lots);}
  function putTracked(s,loc,id,rows){append(s.origin.stores[loc][id]??=[],rows);}
  function takeTracked(s,loc,id,n){return slice(s.origin.stores[loc][id]??=[],n);}
  function move(s,from,to,id,n){const lots=take(s,from,id,n);give(s,to,id,lots);return lots;}
  function quote(s,loc,id,n,unit,incoming=[]){
    const pool=current(s,loc,id).map(r=>({...r}));
    return priceLots(slice(append(pool,incoming),n),unit);
  }
  function priceLots(rows,unit){
    let total=0,limited=0;
    for(const r of rows){const price=restricted(r)?Math.min(r.cap,unit):unit;total+=r.n*price;if(price<unit)limited+=r.n;}
    return {total,limited,lots:rows,invalid:!Number.isFinite(total)||total>Number.MAX_SAFE_INTEGER||rows.some(r=>r.kind==='invalid'),token:rows.map(r=>[r.kind,r.n,r.basis,r.cap].join('.')).join('-')};
  }
  function derivedOutput(inputs,n){
    const max=2147483647;let basis=0,cap=0,hasRestricted=false,invalid=false;
    for(const {rows,unit} of inputs)for(const r of rows){
      hasRestricted||=restricted(r);invalid||=r.kind==='invalid';
      basis+=r.basis*r.n;cap+=r.n*(restricted(r)?r.cap:unit);
    }
    if(!natural(n)||!n||n>max||hasRestricted&&(!natural(cap)||!natural(basis)||cap>max||basis>max))
      throw Object.assign(new RangeError('O valor total excede o limite desta operação.'),{code:'ORIGIN_OVERFLOW'});
    return invalid?plain('invalid',n):hasRestricted?allocate('derived',n,basis,cap):plain('earned',n);
  }
  function derive(s,ingredients,n,unitValue){
    const inputs=Object.entries(ingredients).map(([id,quantity])=>({
      rows:slice(current(s,'bag',id).map(r=>({...r})),quantity),unit:Math.max(0,Math.floor(unitValue(id)))
    }));
    const output=derivedOutput(inputs,n);
    for(const [id,quantity] of Object.entries(ingredients))take(s,'bag',id,quantity);
    return output;
  }
  function deriveCraft(s,plan,unitValue){
    if(plan.batches===1)return derive(s,plan.ingredients,plan.qty,unitValue);
    const supplies=Object.entries(plan.ingredients).map(([id,quantity])=>({
      id,quantity,perCraft:plan.grilled?1:quantity/plan.batches,unit:Math.max(0,Math.floor(unitValue(id))),
      rows:slice(current(s,'bag',id).map(r=>({...r})),quantity),index:0
    }));
    const output=[];let left=plan.batches,fish=0;
    while(left){
      // A run only spans identical input lots. At a lot boundary simulate exactly one recipe.
      const inputs=plan.grilled?[supplies[fish]]:supplies;
      const run=inputs.reduce((n,source)=>Math.min(n,Math.max(1,Math.floor(source.rows[source.index].n/source.perCraft))),left);
      const portions=inputs.map(source=>{
        const rows=[];let needed=source.perCraft;
        while(needed){
          const lot=source.rows[source.index],n=Math.min(needed,lot.n);
          append(rows,[{...lot,n}]);needed-=n;lot.n-=n*run;if(!lot.n)source.index++;
        }
        return {rows,unit:source.unit};
      });
      const one=derivedOutput(portions,plan.qty/plan.batches);
      if(one.length===1)append(output,[{...one[0],n:one[0].n*run}]);
      else for(let i=0;i<run;i++)append(output,one);
      left-=run;
      if(plan.grilled&&supplies[fish].index===supplies[fish].rows.length)fish++;
    }
    for(const source of supplies)take(s,'bag',source.id,source.quantity);
    return output;
  }
  const api={create,restore,reconcile,purchased,take,give,move,quote,priceLots,sellableSlot,takeSlotLots,containsAndRemoves,removeExact,derive,deriveCraft,valid,plain,append,slice,restricted,containers,syncSlots,putTracked,takeTracked,changed};
  globalThis.Procedencia=api;if(typeof module!=='undefined')module.exports=api;
})();
