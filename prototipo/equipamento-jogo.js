// Adapta o catálogo aprovado no ateliê ao inventário, sem usar seu Map de demonstração.
(()=>{
  'use strict';
  const {slots,mods,elementCost,cost}=typeof Mostruario!=='undefined'?Mostruario:require('./piloto-catalogo.js');
  const entries=Object.entries,has=Object.hasOwn;
  const models=new Map(),offers=[];
  for(const [group,rows] of entries(slots))for(const [id,m] of entries(rows))models.set(id,{...m,id,group});
  for(const [id,name] of [['item_shield_buckler','Broquel'],['item_shield_bromecian_kite','Escudo de pipa bromeciano']]){
    models.set(id,{id,name,group:'shield'});
  }
  const dyes={default:['Original','#b18155'],wine:['Vinho','#df5351'],ocean:['Oceano','#56a8d7'],
    pine:['Pinho','#62ac6d'],violet:['Violeta','#b775d8'],ivory:['Marfim','#e6d7ae']};
  const elements={fire:'Fogo',venom:'Veneno',frost:'Gelo',storm:'Eletricidade',none:'Sem afinidade'};
  const gates={mithril:60,bromecian:75,blackstone:90,meteoric:100};
  const prices={wood:85,copper:100,iron:140,steel:260,mithril:740,bromecian:880,blackstone:1200,meteoric:1400};
  // As novas famílias usam as curvas de golpe em aventura.js. As fichas abaixo
  // também atendem consumidores de dados brutos, reparos e inspeção de itens.
  const bases={
    crossbow:{type:4,damage:16,energy:12,cd:1.06,range:12,scaling:[1,.7,0,.2]},
    flail:{type:7,damage:17,energy:14,cd:.65,range:1.45,scaling:[0,.7,1,.2]},
    mace:{type:8,damage:18,energy:15,cd:.7,range:1.15,scaling:[0,.8,4,.2]}
  };
  function install(data,town){
    offers.length=0;
    for(const [id,m] of models){
      const weapon=m.group==='weapons',item=weapon?'item_'+id:id;
      if(weapon){
        if(m.proposed)data.weapons[id]={...bases[m.family],name:m.name,durability:100,proposed:true};
        data.weapons[id].two=Number(m.two);
      }
      // A lança de madeira já era vendida direto no arsenal por 35 moedas,
      // mas não tinha a ficha de mochila necessária para guardar um exemplar.
      const legacySpear=id==='weapon_spear_wood';
      if(!m.proposed&&!legacySpear)continue;
      const value=legacySpear?35:weapon?prices[m.mat]:m.group==='cape'?180:m.group==='neck'?650:
        ({leather:220,mail:330,steel:540,robe:270})[m.style]+(m.variant%2)*100;
      data.items[item]={name:m.name,equippable:1,value,source:0,reads:3,proposed:m.proposed,...(weapon?{weapon:id}:{})};
      if(town)town.items[item]={name:m.name,value,stack:1,food:0,energy:0};
      if(m.proposed)offers.push({item,m,value});
    }
  }
  function model(id){
    if(typeof id!=='string')return;
    if(models.has(id))return models.get(id);
    const entry=globalThis.AventuraDados?.items[id];
    if(!entry)return;
    const base=id.split('_living_forge_')[0];
    return models.get(entry.weapon||(base==='item_shop_armor_leather'?'item_armor_light_leather':base));
  }
  const name=id=>model(id)?.name||'';
  // A têmpera é vinculada à campanha. O recorde de exploração já persiste
  // entre expedições. Derivar o saldo evita duplicar minério em revisitas.
  const requiredFloor=[0,1,1,16,31,31,46,61,61,76,91];
  const reinforcementPrice=[0,10,15,50,80,120,175,245,330,430,550];
  function temper(a){
    const depth=Number.isInteger(a.deepestXpFloor)?Math.min(a.deepestXpFloor,101):0;
    const used=Object.values(a.upgrades||{}).reduce((n,v)=>n+Math.max(0,v.rank-2),0);
    return {depth,ore:Math.max(0,depth-15-used)};
  }
  const enchantment=v=>cost(v)-v.rank;
  const empty=Object.freeze({rank:0,element:'none',runes:Object.freeze([]),level:0,enchantment:0});
  function read(a,id){
    const v=a?.upgrades?.[model(id)?.id];
    return v?{rank:v.rank,element:v.element,runes:[...v.runes],level:v.rank,enchantment:enchantment(v)}:empty;
  }
  function valid(a){
    if(a.dye!=null&&(typeof a.dye!=='string'||a.dye!==''&&!has(dyes,a.dye)))return false;
    if(a.upgrades==null)return true;
    return typeof a.upgrades==='object'&&!Array.isArray(a.upgrades)&&entries(a.upgrades).every(([id,v])=>
      models.has(id)&&v&&Object.keys(v).length===3&&Number.isInteger(v.rank)&&v.rank>=0&&v.rank<=10&&
      typeof v.element==='string'&&has(elements,v.element)&&Array.isArray(v.runes)&&
      v.runes.every(r=>typeof r==='string'&&has(mods,r))&&new Set(v.runes).size===v.runes.length&&enchantment(v)<=10);
  }
  function owns(s,key){
    return has(s.adv.durability||{},key)||Object.values(s.adv.worn||{}).some(id=>model(id)?.id===key)||
      Object.keys(s.bag).some(id=>s.bag[id]>0&&model(id)?.id===key);
  }
  // Remover um atributo libera os encaixes. Nunca gera crédito ou revenda da melhoria.
  const total=n=>10*n+5*n*(n-1)/2;
  function quote(s,id,cmd){
    const a=s.adv,m=model(id),current=read(a,id),next={...current};
    const weapon=m?.group==='weapons';
    let group,label,detail,base=current.enchantment,active=false,color;
    let disabled=!m||!a||a.dead||!owns(s,m.id)?'Equipamento indisponível':'';
    if(cmd==='plus'||cmd==='minus'){
      group='rank';next.rank+=cmd==='plus'?1:-1;
      label=cmd==='plus'?'Reforçar +1':'Remover reforço';
      detail=(cmd==='plus'?'+':'−')+'3% de '+(weapon?'dano':m?.group==='shield'?'bloqueio':m?.effect?.toLowerCase()||'defesa');
      if(next.rank<0)disabled='Sem reforço para remover';
      if(next.rank>10)disabled='Limite de +10';
      if(cmd==='plus'&&next.rank>=3&&!disabled){
        const {depth,ore}=temper(a),required=requiredFloor[next.rank];
        detail+=' · 1 minério de têmpera';
        if(depth<required)disabled='Alcance o andar '+required;
        else if(!ore)disabled='Explore um novo andar ou remova um reforço acima de +2';
      }
      if(cmd==='minus'&&current.rank>2)detail+=' · libera 1 minério de têmpera';
    }else if(has(elements,cmd)){
      group='element';label=elements[cmd];active=current.element===cmd;
      base-=elementCost[current.element];next.element=cmd;
      detail=cmd==='none'?'Libera os pontos da afinidade':(weapon?'Imbuir golpes':'Resistência elemental')+' · '+elementCost[cmd]+' pts';
      if(active)disabled='Afinidade atual';
    }else if(has(mods,cmd)){
      group='rune';active=current.runes.includes(cmd);
      const [weight,title,attack,defense]=mods[cmd];
      label=(active?'Remover ':'')+title;detail=(weapon?attack:defense)+' · '+weight+' pt'+(weight===1?'':'s');
      if(cmd==='leech'&&weapon&&id.startsWith('weapon_sword_')&&!m.two){
        const {base,sword}=globalThis.AventuraDados.build.leech;
        detail=(100*sword).toLocaleString('pt-BR')+'% de cura · '+100*base+'% em crítico, pesado ou guarda aberta · '+weight+' pts';
      }
      next.runes=active?current.runes.filter(r=>r!==cmd):[...current.runes,cmd];
    }else if(m?.group==='armor'&&has(dyes,cmd)){
      group='dye';[label,color]=dyes[cmd];detail='Cor da roupa · grátis';active=(a.dye||'default')===cmd;
      if(active)disabled='Cor atual';
    }else return {disabled:'Opção de melhoria inválida'};
    next.level=next.rank;
    next.enchantment=enchantment(next);
    const price=cmd==='plus'?(reinforcementPrice[next.rank]||0):Math.max(0,total(next.enchantment)-total(base));
    if(next.enchantment>10)disabled='Limite de 10 pontos de encantamento';
    if(!disabled&&price>s.gold)disabled='Ouro insuficiente';
    return {id:'forge:'+id+':'+cmd,cmd,group,label,detail,disabled,active,color,price,next};
  }
  function options(s,id){
    const m=model(id);
    if(!m)return [];
    return ['plus','minus',...Object.keys(elements),...Object.keys(mods),...(m.group==='armor'?Object.keys(dyes):[])]
      .map(cmd=>quote(s,id,cmd));
  }
  function shop(s){
    const stall=s.village?.shop,npc=globalThis.AldeiaDados?.shops[stall]?.npc;
    if(!s.adv||s.adv.dead||!['npc_brumdar','npc_shop_weapons_armor'].includes(npc)||
      !globalThis.Aldeia?.shopLocal(s,stall)||!globalThis.RotinasCidade?.open(s,npc))return [];
    const discount=globalThis.Aventura?.modifier(s,'ShopBuyReductionPercent')||0;
    return offers.map(({item,m,value})=>{
      const price=Math.max(1,Math.round(value*(1-discount))),gate=gates[m.mat];
      const locked=gate&&!s.village.unlocks?.['recipe_unlock_'+m.mat+'_work']&&
        !Object.values(s.adv.visited||{}).some(f=>f.depth===gate&&f.enemies?.some(e=>e.boss&&e.hp<=0));
      const disabled=locked?'Derrote o guardião do andar '+gate:s.gold<price?'Ouro insuficiente':'';
      return {id:'smithBuy:'+item,item,label:m.name,detail:(m.effect?m.effect+' · ':'')+price+' moedas',
        disabled,price,offer:{item,quantity:1,price}};
    });
  }
  function act(s,action){
    if(!action.startsWith('forge:')&&!action.startsWith('smithBuy:')&&!action.startsWith('dye:'))return;
    const [kind,id,cmd]=action.split(':'),a=s.adv;
    if(!a||a.dead)return 'Ação indisponível.';
    if(kind==='smithBuy'){
      const row=shop(s).find(r=>r.id===action);
      if(!row||row.disabled)return row?.disabled||'Este equipamento não está à venda aqui.';
      const origin=globalThis.Procedencia;
      origin.give(s,'bag',id,origin.purchased(1,row.price));
      s.gold-=row.price;s.bag[id]=(s.bag[id]||0)+1;
      return row.label+' · comprado por '+row.price+' moedas.';
    }
    const q=kind==='dye'?quote(s,a.worn?.armor,id):quote(s,id,cmd);
    if(q.disabled||!(kind==='dye'?q.group==='dye'&&action==='dye:'+id:q.id===action))return q.disabled||'Opção inválida.';
    if(q.group==='dye'){a.dye=q.cmd==='default'?'':q.cmd;return 'Cor da roupa · '+q.label;}
    const {rank,element,runes,level}=q.next,key=model(id).id;
    a.upgrades??={};
    if(rank||q.next.enchantment)a.upgrades[key]={rank,element,runes};
    else delete a.upgrades[key];
    s.gold-=q.price;
    const limits=globalThis.Aventura?.limits(s);
    if(limits)for(const k of ['hp','energy','mana'])s[k]=Math.min(s[k],limits[k]);
    return name(id)+' +'+level+' · '+q.label+(q.price?' · −'+q.price+' moedas':'');
  }
  const api={install,read,valid,model,name,quote,options,shop,act,cost,temper};
  globalThis.ForjaJogo=api;
  if(typeof module!=='undefined')module.exports=api;
})();
