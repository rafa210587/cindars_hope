/* Estado de sessão do protótipo. Os módulos de domínio usam os mesmos objetos no navegador e em Node. */
(() => {
  'use strict';
  const prefix = 'cindars-hope.web.v1.';
  const origin=globalThis.Procedencia||(typeof require==='function'&&require('./procedencia.js'));
  const revisions=new WeakMap(),stale=new WeakSet(),invalidInventory=new WeakSet();
  const unread=Symbol('slot indisponível');
  const andares=globalThis.AndaresCompactos||(typeof require==='function'&&require('./andares-compactos.js'));
  const floorTokens=new WeakMap();
  const locais = {farm:'Fazenda',town:"Cindar’s Hope",interior:'Interior',cave:'Caverna'};
  const grupos = () => [globalThis.Aldeia,globalThis.Aventura,globalThis.Marcas,globalThis.FazendaVisual].filter(Boolean);
  function novo() {
    const s = {version:2,scene:'farm',x:.5,y:.6,day:1,hour:8,gold:100,bag:{},hp:100,
      energy:100,mana:100,level:1,xp:0,history:[],tutorial:true,intro:0,fatigue:0};
    grupos().forEach(g => g.init(s));
    origin.create(s);
    globalThis.Mochila?.sync(s);
    return s;
  }
  const campanhas=Object.freeze(['campanha','campanha2','campanha3','campanha4','campanha5']);
  function key(mode) {
    // Os modos auxiliares antigos compartilham a chave da primeira campanha.
    if(/^campanha\d+$/.test(mode)&&!campanhas.includes(mode))return null;
    return prefix+(mode==='teste'||campanhas.includes(mode)?mode:'campanha');
  }
  function reiniciar(mode,anterior){
    const k=key(mode),fresh=novo();
    revisions.set(fresh,new Map([[k,revisions.get(anterior)?.get(k)??null]]));
    return fresh;
  }
  function serialize(s) {
    if(s.adv?.spellBarrier){
      s={...s,adv:{...s.adv}};Aventura.clearSpellBarrier(s.adv);
    }
    const visited=s.adv?.visited;
    if(!visited || Object.keys(visited).length<20)return JSON.stringify(s);
    const floors={};let restante=andares.limite;
    for(const [id,floor] of Object.entries(visited)){
      const raw=JSON.stringify(floor),cached=floorTokens.get(floor);
      restante-=raw.length;
      if(restante<0)throw Error('Histórico acima do limite de leitura');
      if(cached?.raw===raw){floors[id]=cached.value;continue;}
      const value={size:raw.length,packed:andares.compactarAndar(raw)};
      if(floor&&typeof floor==='object')floorTokens.set(floor,{raw,value});
      floors[id]=value;
    }
    return JSON.stringify({...s,adv:{...s.adv,visited:{codec:'floor-lz-1',floors}}});
  }
  function salvar(s,mode='campanha',storage) {
    const k=key(mode);
    if(!k)return false;
    invalidInventory.delete(s);
    let slots=revisions.get(s);
    if(!slots){slots=new Map();revisions.set(s,slots);}
    try {
      const shelf=storage||localStorage,current=shelf.getItem(k);
      const expected=slots.get(k);
      if(slots.has(k)&&(expected===unread?current!=null:current!==expected)){stale.add(s);return false;}
      if(!slots.has(k)&&current!=null&&!decode(current)){stale.add(s);return false;}
      slots.set(k,current);stale.delete(s);
      const candidate=s.version===1?decode(JSON.stringify(s)):s;
      if(candidate?.version!==2||!validInventory(candidate)){invalidInventory.add(s);return false;}
      globalThis.Mochila?.sync(candidate,true);
      origin.reconcile(candidate);
      const data=serialize(candidate);
      shelf.setItem(k,data);slots.set(k,data);
      if(candidate!==s)Object.assign(s,candidate);
      return true;
    }
    catch {if(!slots.has(k))slots.set(k,unread);return false;}
  }
  const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  const positive=n=>Number.isSafeInteger(n)&&n>0;
  function knownItem(id){
    if(typeof id!=='string')return false;
    if(id==='item_quest_nymirian_engraving')return true; // Alias convertido por Aldeia.init.
    const d=globalThis.AventuraDados;
    if(globalThis.Aldeia?.knownItem(id)||Object.hasOwn(d?.items||{},id))return true;
    const weapon=id.startsWith('item_weapon_')&&id.slice(5);
    if(weapon&&Object.hasOwn(d?.weapons||{},weapon))return true;
    const crop=/^(item_crop_\w+)_(?:silver|gold)$/.exec(id);
    return !!(crop&&globalThis.Aldeia?.knownItem(crop[1]));
  }
  function validLand(v){
    if(v.cabana!=null&&(!record(v.cabana)||v.cabana.version!==1||
      ['legacy','bancada','forno','coletou','fogao'].some(k=>k in v.cabana&&typeof v.cabana[k]!=='boolean')||
      v.cabana.forno&&!v.cabana.bancada))return false;
    if(v.outcrops!=null&&!(globalThis.Afloramentos||require('./afloramentos.js')).valid(v.outcrops))return false;
    const seen=new Set();
    function cell(p){
      if(record(p)&&p.area==='south'){
        const id='south:'+p.x+':'+p.y;
        if(!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=1024||p.y>=576||p.x%32!==16||p.y%24!==12||seen.has(id))return false;
        seen.add(id);return true;
      }
      if(!record(p)||!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<=0||p.x>=1500||p.y<=0||p.y>=1000||p.x%32||p.y%24)return false;
      const id=p.y*1500+p.x;
      if(seen.has(id))return false;
      seen.add(id);return true;
    }
    if(!Array.isArray(v.plots)||!v.plots.every(p=>record(p)&&(!p.zone||
      (p.zone==='free'?cell(p):['greenhouse','expansion'].includes(p.zone)&&Number.isInteger(p.slot)&&p.slot>=0&&p.slot<(p.zone==='greenhouse'?[0,8,16,32][v.buildingLevels?.greenhouse||1]:4)))))return false;
    if(v.orchard!=null&&(!record(v.orchard)||!Object.entries(v.orchard).every(([id,t])=>
      record(t)&&(id.startsWith('muda-')?cell(t)&&id==='muda-'+t.x+'-'+t.y&&positive(t.planted):
        t.removed===true||positive(t.ready)))))return false;
    if(v.treeSeed!=null&&(!Number.isInteger(v.treeSeed)||v.treeSeed<0||v.treeSeed>0xffffffff))return false;
    if(v.treeHarvest!=null&&(!record(v.treeHarvest)||!Object.entries(v.treeHarvest).every(([id,n])=>
      /^(?:(?:pinheiro|macieira)-[a-z-]+|(?:muda|farm|south)-\d+-\d+)$/.test(id)&&positive(n))))return false;
    if(v.daily?.looseWood!=null&&![0,1,2].includes(v.daily.looseWood))return false;
    const pasture=v.paddock;
    if(pasture!=null){
      if(!record(pasture)||!Array.isArray(pasture.cells)||!Array.isArray(pasture.grass)||
        !pasture.cells.every(p=>cell(p)&&p.x>=192&&p.x<=352&&p.y>=480&&p.y<=528))return false;
      seen.clear();
      if(!pasture.grass.every(p=>cell(p)&&positive(p.ready)&&((p.y===624&&(p.x===224||p.x===352))||
        pasture.cells.some(c=>c.x===p.x&&c.y===p.y))))return false;
    }
    return true;
  }
  function validInventory(s,loading=false){
    const v=s.village||{},a=s.adv||{};
    if(v.landVersion===1&&!validLand(v))return false;
    if(v.encounters!=null&&!(globalThis.EncontrosMoradores||require('./encontros-moradores.js')).valid(v.encounters,s.day,v))return false;
    if(v.epilogue!=null&&!(globalThis.Epilogo||require('./epilogo')).valid(v.epilogue,s))return false;
    if(v.continuity!=null&&!(globalThis.Continuidade||require('./continuidade')).valid(v.continuity,s.day))return false;
    if(v.fountainVisit!=null&&!(globalThis.RetornoFonte||require('./retorno-fonte.js')).valid(v.fountainVisit))return false;
    if(v.fountainHelpers!=null&&!(globalThis.RetornoFonte||require('./retorno-fonte.js')).validHelpers(v.fountainHelpers))return false;
    if(v.legacyDepth!=null&&(!Number.isInteger(v.legacyDepth)||v.legacyDepth<0||v.legacyDepth>101))return false;
    if(Object.values(v.quests||{}).some(q=>q?.finishedDay!=null&&(!Number.isSafeInteger(q.finishedDay)||q.finishedDay<1||q.finishedDay>s.day)))return false;
    if(v.witnessed!=null&&(!(globalThis.EncontrosMoradores||require('./encontros-moradores.js')).valid(v.witnessed,s.day)||
      Object.entries(v.witnessed).some(([key,day])=>v.encounters?.[key]!==day)))return false;
    if((v.memoryReplies!=null||v.encounters!=null)&&!(globalThis.MemoriaMoradores||require('./memoria-moradores.js')).valid(v,s.day))return false;
    if(v.tasteHints!=null&&!(globalThis.PistasMoradores||require('./pistas-moradores.js')).valid(v.tasteHints,v))return false;
    if(v.smallTalk!=null&&!(globalThis.Cotidiano||require('./cotidiano.js')).valid(v.smallTalk,s.day))return false;
    if(v.rescue!=null&&!(globalThis.VidaMoradores||require('./vida-moradores.js')).valid(v,s.day))return false;
    if(v.waterOrders!=null&&!(globalThis.PedidosAgua||require('./pedidos-agua.js')).valid(v.waterOrders,s.day,v))return false;
    if(v.stories!=null&&!(globalThis.HistoriasVaalara||require('./historias-vaalara.js')).valid(v.stories,s.day))return false;
    if(v.social!=null&&!(globalThis.DimensoesSociais||require('./dimensoes-sociais.js')).valid(v,s.day))return false;
    if(v.invitations!=null&&!(globalThis.ConvitesMoradores||require('./convites-moradores.js')).valid(v.invitations,s.day))return false;
    if(v.remarks!=null&&!(globalThis.ReacoesMoradores||require('./reacoes-moradores.js')).valid(v.remarks,s.day))return false;
    if(v.moments!=null&&!(globalThis.CalendarioVinculos||require('./calendario-vinculos.js')).valid(v.moments,s.day))return false;
    if(!(globalThis.DemandaRural||require('./demanda-rural.js')).valid(v))return false;
    if(v.tools&&!(globalThis.GestaoFazenda||require('./gestao-fazenda.js')).valid(v))return false;
    if(v.party!=null||v.outfits!=null){
      const party=v.party??[],outfits=v.outfits??{};
      if(!Array.isArray(party)||party.length>(loading?3:1)||new Set(party).size!==party.length||!record(outfits))return false;
      if(party.length||Object.keys(outfits).length){
        const profiles=(globalThis.RotinasCidade||require('./rotinas-cidade.js')).profiles;
        if(![...party,...Object.keys(outfits)].every(k=>typeof k==='string'&&Object.hasOwn(profiles,k)&&Object.hasOwn(v.companions||{},k)))return false;
        if(!Object.values(outfits).every(g=>(globalThis.GrupoCampanha||require('./grupo-campanha.js')).valid(g)))return false;
      }
    }
    if((a.upgrades!=null||a.dye!=null)&&!globalThis.ForjaJogo?.valid(a))return false;
    for(const items of [s.bag,v.chest,v.shipment,s.deliveries,a.corpse?.items]){
      if(items!=null&&(!record(items)||!Object.entries(items).every(([id,n])=>knownItem(id)&&Number.isSafeInteger(n)&&n>=0)))return false;
    }
    if(s.pack!=null){
      if(!Array.isArray(s.pack)||![40,48].includes(s.pack.length)||
        !s.pack.every(slot=>slot===null||(record(slot)&&knownItem(slot.id)&&positive(slot.n))))return false;
      if(loading&&s.version===2){
        const totals=Object.create(null);
        for(const slot of s.pack)if(slot)totals[slot.id]=(totals[slot.id]||0)+slot.n;
        if(Object.entries(totals).some(([id,n])=>n!==s.bag[id])||
          Object.entries(s.bag).some(([id,n])=>(totals[id]||0)!==n))return false;
      }
      const index=i=>Number.isInteger(i)&&i>=0&&i<s.pack.length;
      if(s.selectedItemSlot!=null&&!index(s.selectedItemSlot))return false;
      if(!Object.entries(s.packReservations||{}).every(([i,id])=>String(Number(i))===i&&index(Number(i))&&knownItem(id)))return false;
    }
    for(const quick of [s.quick,s.quickPreset])if(quick!=null&&(!Array.isArray(quick)||quick.length!==6||!quick.every(id=>id===null||knownItem(id))))return false;
    const weapons=globalThis.AventuraDados?.weapons||{};
    if(a.protectionWear!=null&&(typeof a.protectionWear!=='object'||Array.isArray(a.protectionWear)||
      !Object.entries(a.protectionWear).every(([id,n])=>knownItem(id)&&/_(armor|shield)_/.test(id)&&Number.isFinite(n)&&n>=0&&n<=100)))return false;
    for(const gear of [a,a.corpse?.gear].filter(Boolean)){
      for(const id of [gear.left,gear.right])if(id!=null&&!Object.hasOwn(weapons,id))return false;
      if(!Object.entries(gear.weaponSource||{}).every(([w,id])=>Object.hasOwn(weapons,w)&&knownItem(id)))return false;
      if(!Object.entries(gear.durability||{}).every(([w,n])=>Object.hasOwn(weapons,w)&&Number.isFinite(n)&&n>=0))return false;
      if(!Object.entries(gear.worn||{}).every(([slot,id])=>slot==='cape'
        ? knownItem(id)&&id.startsWith('cape_')
        : ['armor','amulet','ring','ring2','shield','ammo','focus'].includes(slot)&&knownItem(id)&&!id.startsWith('cape_')))return false;
    }
    if(v.jobs!=null&&(!Array.isArray(v.jobs)||!v.jobs.every(j=>j&&Object.hasOwn(globalThis.AldeiaDados?.recipes||{},j.id)&&
      (j.output==null||knownItem(j.output))&&(j.qty==null||positive(j.qty)))))return false;
    if(v.book&&!knownItem(v.book.id))return false;
    if(loading&&s.version===2&&record(s.origin)){
      for(const map of Object.values(s.origin.stores||{})){
        if(record(map)&&Object.keys(map).some(id=>!knownItem(id)))return false;
      }
      if(Array.isArray(s.origin.slots)&&s.origin.slots.some((slot,i)=>slot&&
        (i>=(s.pack?.length||0)||(slot.id!=null&&!knownItem(slot.id)))))return false;
    }
    return Object.keys(v.process||{}).every(id=>id==='cheese'||id==='wine');
  }
  function decode(raw) {
    try {
      const s=JSON.parse(raw);
      const history=s?.adv?.visited;
      if(history?.codec==='floor-lz-1')s.adv.visited=andares.abrirAndares(history);
      else if(history?.codec==='floor-tokens-1'){
        s.adv.visited=Object.fromEntries(Object.entries(history.floors).map(([id,{dictionary,packed}])=>
          [id,JSON.parse(packed.replace(/~([0-9a-z]+);/g,(_,key)=>dictionary[parseInt(key,36)]))]));
      }
      if (![1,2].includes(s?.version) || !Object.hasOwn(locais,s.scene) || !Number.isInteger(s.day) ||
          s.day<1 || !s.bag || Array.isArray(s.bag) || typeof s.bag !== 'object' ||
          !['x','y','hour','gold','hp','energy','mana','level','xp'].every(k=>Number.isFinite(s[k]))) return null;
      if(!validInventory(s,true))return null;
      if(s.version===2&&((globalThis.Aldeia&&!record(s.village))||(globalThis.Aventura&&!record(s.adv))))return null;
      const legacy=s.version===1;
      if(!legacy&&!origin.restore(s))return null;
      grupos().forEach(g=>g.init(s));
      if(legacy&&!origin.restore(s,{legacy:true}))return null;
      s.version=2;
      globalThis.Mochila?.sync(s,true);
      origin.reconcile(s);
      return s;
    } catch { return null; }
  }
  function inspecionar(mode='campanha',storage){
    try{
      const k=key(mode);
      if(!k)return {status:'indisponivel',state:null};
      const raw=(storage||localStorage).getItem(k);
      if(raw==null)return {status:'vazio',state:null};
      const state=decode(raw);
      if(state)revisions.set(state,new Map([[k,raw]]));
      return {status:state?'pronto':'invalido',state};
    }catch{return {status:'indisponivel',state:null};}
  }
  function carregar(mode,storage){return inspecionar(mode,storage).state;}
  function nota(s,msg) {
    s.history ??= [];
    s.history.unshift({day:s.day,hour:s.hour,scene:s.scene,msg});
    if (s.history.length>50) s.history.length=50;
  }
  function dispatch(s,id) {
    globalThis.Mochila?.sync(s,true);
    const prev=JSON.stringify(s);
    const fromDay=s.day,fromHour=s.hour,fromEnergy=s.energy,fromGold=s.gold,lastWake=s.village?.lastWake;
    function rollback(){
      for(const k of Object.keys(s))delete s[k];
      Object.assign(s,JSON.parse(prev));
      origin.reconcile(s);
    }
    for (const g of [globalThis.Mochila,globalThis.ForjaJogo,...grupos()].filter(Boolean)) {
      let msg;
      try {msg=g.act(s,id);}
      catch(error){
        if(error?.code!=='ORIGIN_OVERFLOW')throw error;
        rollback();return 'O valor total excede o limite desta operação.';
      }
      if (typeof msg==='string') {
        if(globalThis.Mochila && !Mochila.sync(s,s.day>fromDay)){
          rollback();return 'Mochila cheia. Guarde um item no baú para liberar espaço.';
        }
        if(s.village?.lastWake===lastWake){
          cansaco(s,(s.day-fromDay)*24+s.hour-fromHour,Math.max(0,fromEnergy-s.energy));
        }
        if(s.adv&&s.energy<fromEnergy){
          const rules=globalThis.AventuraDados.surfaceStamina;
          const field=s.scene==='farm'&&/^v:(plots|stroke|land|crops|animals:feed):/.test(id);
          s.adv.surfaceVigorReady=Math.max(s.adv.surfaceVigorReady||0,s.adv.clock+(field?(rules.fieldDelay??rules.delay):rules.delay));
        }
        if(s.village?.lunar&&s.energy<fromEnergy&&fromDay===s.day)s.village.lunar.work=s.day;
        globalThis.FeiraRural?.debit(s,id,fromGold-s.gold);origin.reconcile(s);if(msg)nota(s,msg); return msg;
      }
    }
    return 'Ação indisponível aqui.';
  }
  function cansaco(s,hours,spent=0){
    const awake=Math.max(0,hours),nightReduction=globalThis.Aventura?.modifier?.(s,'NightFatigueReductionPercent')||0;
    s.fatigue=Math.min(100,(s.fatigue||0)+awake*2*(1-(globalThis.Aventura?.modifier?.(s,'FatigueGainReductionPercent')||0))*(1-((s.hour<6||s.hour>=18)?nightReduction:0))*(1-(s.adv?.meals?.fatigue?.value||0))*(1-((s.hour<6||s.hour>=18)?s.adv?.meals?.nightFatigue?.value||0:0))+spent*.1*(s.hunger<20?1.5:1));
    s.hunger=Math.max(0,(s.hunger??100)-awake*.72*(1-(globalThis.Aventura?.modifier?.(s,'HungerDrainReductionPercent')||0)));
  }
  // Fração de um intervalo de dez minutos, independente da cena e do FPS.
  function relogio(s,seconds,relaxed=false){
    if(!Number.isFinite(seconds)||seconds<=0)return;
    const minutesPerHour=s.scene==='cave'?(relaxed?7:3):(relaxed?4:2);
    const progress=(s.clockProgress||0)+seconds/(minutesPerHour*10);
    const steps=Math.floor(progress+1e-10);
    s.clockProgress=Math.max(0,progress-steps);
    if(!steps)return;
    let notice='';
    for(let i=0;i<steps;i++)notice=tempo(s,1/6)||notice;
    return notice;
  }
  function tempo(s,hours){
    const before=s.adv&&globalThis.Aventura?.sleepStatus(s);
    Aldeia.advanceHours(s,hours);globalThis.Mochila?.sync(s,true);cansaco(s,hours);
    if(!before)return;
    const now=Aventura.sleepStatus(s);
    if(before.remaining>1e-8&&now.remaining<=1e-8)return 'Hora de dormir. A cada hora extra você perde até 20 de vigor máximo e 20% da recuperação de vida e mana.';
    if(now.extra>before.extra&&(now.lost>before.lost||now.reduction>before.reduction))
      return 'Sono · −'+now.lost+' de vigor máximo e −'+now.reduction+'% de recuperação de vida e mana até dormir.';
  }
  function copiaTeste(s,preset) {
    const copy=JSON.parse(JSON.stringify(s));
    copy.tutorial=false;copy.intro=-1;
    if(copy.adv?.dead){copy.adv.dead=false;copy.hp=100;}
    for (const g of grupos()) {
      if ((g.presets.some(([id])=>id===preset)||g.biomeJourneys?.some(([id])=>id===preset))) { g.preset(copy,preset); break; }
    }
    return copy;
  }
  function salvarExtra(key,value) {
    try { localStorage.setItem(prefix+key,JSON.stringify(value)); return true; } catch { return false; }
  }
  function lerExtra(key,fallback) {
    try { return JSON.parse(localStorage.getItem(prefix+key)) ?? fallback; } catch { return fallback; }
  }
  const api={campanhas,reiniciar,novo,salvar,carregar,inspecionar,dispatch,copiaTeste,nota,tempo,relogio,locais,grupos,salvarExtra,lerExtra,conflito:s=>stale.has(s),inventarioInvalido:s=>invalidInventory.has(s)};
  globalThis.Estado=api;
  if (typeof module!=='undefined') module.exports=api;
})();
