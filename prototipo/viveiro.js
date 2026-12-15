/* Reprodutores continuam pertencendo ao jogador. Só as ovas ocupam um posto. */
(()=>{
  'use strict';
  const species={
    item_fish_common:['Peixe comum','item_roe_common',18],
    item_fish_amber_trout:['Truta âmbar','item_roe_amber_trout',27],
    item_fish_mirrorfin:['Barbatana-espelho','item_roe_mirrorfin',36]
  };
  const slot='pond:0', feed='item_animal_feed';
  const origin=()=>globalThis.Procedencia||require('./procedencia');
  const room=(s,id)=>(globalThis.Mochila||require('./mochila')).roomFor(s,id);
  const lot=v=>(globalThis.ValeSul||require('./vale-sul')).lots(v).find(l=>l.id==='pond');
  const range=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  const own=(lots,n)=>origin().valid(lots,n)&&!lots.some(origin().restricted);
  // O catálogo precisa reconhecer ovas na mochila antes da primeira recarga de uma partida.
  const items=(globalThis.AldeiaDados||require('./aldeia-dados')).items;
  for(const [name,id,value] of Object.values(species))items[id]??={name:'Ovas · '+name,value,stack:20,food:0,energy:0};
  function prepare(s){
    const v=s.village;
    v.stationJobs??={};
    v.pond??={species:'',count:0,originLots:[],feed:0,nights:0,lastDay:s.day};
  }
  function valid(v){
    const p=v.pond,jobs=v.stationJobs||{},j=jobs[slot];
    if(Object.keys(jobs).some(k=>k.startsWith('pond:')&&k!==slot))return false;
    if(p===undefined)return !Object.hasOwn(jobs,slot);
    if(!p||!range(p.lastDay,1,v.lastDay)||!range(p.feed,0,7)||!range(p.nights,0,3)||!own(p.originLots,p.count))return false;
    if((p.count||p.feed)&&!lot(v).built)return false;
    if(p.count===0)return p.species===''&&!p.nights&&!Object.hasOwn(jobs,slot);
    if(!range(p.count,2,6)||typeof p.species!=='string'||!Object.hasOwn(species,p.species))return false;
    if(p.nights!==3)return !Object.hasOwn(jobs,slot);
    return !!j&&range(j.ready,4,p.lastDay)&&j.qty===Math.floor(p.count/2)&&
      j.output===species[p.species][1]&&own(j.originLots,j.qty);
  }
  function dawn(s){
    const v=s.village,p=v.pond;
    if(s.day<=p.lastDay)return;
    p.lastDay=s.day;
    if(!p.count||!p.feed||v.stationJobs[slot])return;
    p.feed--;
    if(++p.nights===3){
      const qty=Math.floor(p.count/2);
      v.stationJobs[slot]={ready:s.day,output:species[p.species][1],qty,originLots:origin().plain('earned',qty)};
    }
  }
  function info(s){
    const p=s.village.pond,j=s.village.stationJobs[slot];
    return [p.count?species[p.species][0]+' ×'+p.count+' · '+Math.floor(p.count/2)+' pares':'Pesque no píer e traga 2 a 6 peixes próprios da mesma espécie.',
      'Ração reservada · '+p.feed+'/7 · '+p.nights+'/3 noites alimentadas',
      j?'Ovas prontas ×'+j.qty+' · produção e alimentação pausadas.':p.count&&!p.feed?'Sem ração · ciclo pausado.':'Uma ração por noite alimenta todo o viveiro. Cada par produz uma porção de ovas.'];
  }
  function remove(s,id,n){
    const lots=origin().take(s,'bag',id,n);
    if(!(s.bag[id]-=n))delete s.bag[id];
    return lots;
  }
  function give(s,id,n,lots){
    origin().give(s,'bag',id,lots);
    s.bag[id]=(s.bag[id]||0)+n;
  }
  function actions(s){
    const v=s.village,p=v.pond,site=lot(v),out=[],j=v.stationJobs[slot];
    if(s.scene!=='farm'||v.farmArea!=='south'||v.anexo||!site.built||
      Math.hypot(s.x*1500-site.door.x,s.y*1000-site.door.y)>75)return out;
    const add=(id,label,detail,disabled,run)=>out.push({id:'v:pond:'+id,label,detail,disabled,run});
    if(j)add('collect','Recolher ovas ×'+j.qty,species[p.species][2]+' de ouro por porção',
      room(s,j.output)<j.qty?'Abra espaço para o lote inteiro.':'',()=>{
        give(s,j.output,j.qty,j.originLots);delete v.stationJobs[slot];p.nights=0;
        return 'Ovas recolhidas ×'+j.qty;
      });
    if(!p.nights)for(const [id,[name,,value]] of Object.entries(species)){
      if(p.species&&id!==p.species)continue;
      const rows=s.origin?.stores.bag[id]||[];
      const available=rows.reduce((n,r)=>n+(origin().restricted(r)?0:r.n),0);
      const min=p.count?1:2,max=6-p.count;
      for(let n=min;n<=Math.min(max,Math.max(min,available));n++){
        add('stock:'+id+':'+n,'Soltar ×'+n+' · '+name,
          Math.floor((p.count+n)/2)+' pares · ovas a '+value+' de ouro · '+available+' próprios',
          available<n?'Traga peixes próprios do píer.':'',()=>{
            origin().append(p.originLots,remove(s,id,n));p.count+=n;p.species=id;
            return name+' · '+p.count+' no viveiro.';
          });
      }
    }
    if(p.count)add('withdraw','Retirar reprodutores ×'+p.count,'A ração reservada fica no viveiro.',
      p.nights?'Complete o ciclo e recolha as ovas.':room(s,p.species)<p.count?'Abra espaço para todos os peixes.':'',()=>{
        give(s,p.species,p.count,p.originLots);p.count=0;p.originLots=[];p.species='';
        return 'Reprodutores na mochila.';
      });
    for(const limit of [1,7]){
      const n=Math.min(limit,7-p.feed,s.bag[feed]||0);
      if(limit===7&&n<2)continue;
      add('feed:'+limit,'Reservar ração ×'+(n||1),p.feed+'/7 · estoque separado do silo',
        p.feed===7?'Reserva cheia.':!n?'Traga ração animal.':'',()=>{
          remove(s,feed,n);p.feed+=n;return 'Reserva do viveiro · '+p.feed+'/7';
        });
    }
    return out;
  }
  const api={prepare,valid,dawn,actions,info};
  globalThis.ViveiroRural=api;
  if(typeof module!=='undefined')module.exports=api;
})();
