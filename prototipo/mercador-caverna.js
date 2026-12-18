/* Ofertas e seleção do CaveWanderingMerchant. Somente na primeira visita. */
(() => {
  'use strict';
  const tables=[
    [['item_consumable_potion_hp_small',2,60],
     ['item_consumable_food_bread',3,30],
     ['item_consumable_repair_kit_basic',1,45],
     ['item_consumable_food_miners_ration',2,90],
     ['item_material_wood',5,25],
     ['item_material_stone',5,25]],
    [['item_material_copper_ore',3,30],
     ['item_material_iron_ore',2,36],
     ['item_consumable_food_bread',5,45]],
    [['item_material_glowcap',3,48],
     ['item_material_spores',4,50],
     ['item_consumable_potion_mp_small',2,100],
     ['item_essence_toxic',1,50]],
    [['item_material_frost_core',1,50],
     ['item_consumable_potion_ice_resist',2,140],
     ['item_essence_ice',1,65]],
    [['item_material_ember_fang',1,50],
     ['item_consumable_potion_fire_resist',2,140],
     ['item_essence_fire',1,65]],
    [['item_material_silver_ore',2,66],
     ['item_consumable_repair_kit_standard',1,90],
     ['item_consumable_potion_hp_medium',2,180]],
    [['item_material_mithril_ore',1,88],
     ['item_material_arcane_crystal',1,66],
     ['item_essence_arcane',1,82],
     ['item_consumable_repair_kit_superior',1,180]],
    [['item_essence_void',1,99],
     ['item_material_star_iron',1,132],
     ['item_consumable_potion_mp_medium',2,190]],
  ];
  function hash(text){
    let value=2166136261;
    for(let i=0;i<text.length;i++)value=Math.imul(value^text.charCodeAt(i),16777619);
    return value===-2147483648?0:value;
  }
  function firstVisit(a,f,geometry){
    const key=a.world+'|'+a.run+'|'+f.depth,salt=key+'|wandering_merchant';
    if(Math.abs(hash(salt))%100>=22)return null;
    const tier=[10,25,40,55,70,85,Infinity].findIndex(max=>f.depth<=max)+1;
    const pool=[...tables[0],...tables[tier]],indices=pool.map((_,i)=>i);
    indices.sort((i,j)=>hash(salt+'_stock|'+i)-hash(salt+'_stock|'+j)||i-j);
    const scatter=hash(salt+'_tile')>>>0;
    const place=geometry.arenaPoint(f,{x:.25+(scatter%1000)/2000,y:.28+(Math.floor(scatter/1000)%1000)/2600});
    if(!place)return null;
    const secret=(hash('fable_34_secret_offer_v1|'+a.run+'|'+key+'|cave_secret_offer')>>>0)%100<15;
    return {x:place.x,y:place.y,offers:indices.slice(0,3).map(i=>pool[i].slice()),secret};
  }
  const legacyMerchant=Object.freeze({legacy:true,secret:true});
  function current(s){
    const a=s.adv;
    if(s.scene!=='cave'||!a||a.dead||a.festivalMatch)return null;
    const f=a.visited?.[a.run+'-'+a.floor];
    if(!f)return null;
    if(Object.hasOwn(f,'merchant'))return f.merchant;
    return a.floor>=5?legacyMerchant:null;
  }
  const passos=new WeakMap();
  const pose=m=>passos.get(m)||{dx:0,dy:1,moving:false};
  function caminhar(s,f,dt,geometry){
    const m=f.merchant;
    if(!m||m.legacy||!dt||s.adv.festivalMatch)return;
    let p=passos.get(m);
    if(!p){
      p={dx:0,dy:1,moving:false,distance:0,restante:0,rumo:f.depth%8};
      passos.set(m,p);
    }
    p.moving=false;
    if(Math.hypot((s.x-m.x)*globalThis.PisoCaverna.width,(s.y-m.y)*globalThis.PisoCaverna.height)<=75)return;
    const livre=(dx,dy,d)=>geometry.clear(m.x+dx*d/globalThis.PisoCaverna.width,m.y+dy*d/globalThis.PisoCaverna.height,f.nodes);
    if(p.restante<=0){
      let melhor=0;
      for(let i=0;i<8;i++){
        const rumo=(p.rumo+3*i+1)%8,ang=rumo*Math.PI/4,dx=Math.cos(ang),dy=Math.sin(ang);
        let d=0;
        while(d<144&&livre(dx,dy,d+4))d+=4;
        if(d>melhor){melhor=d;p.dx=dx;p.dy=dy;p.proximo=rumo;}
        if(d===144)break;
      }
      if(!melhor)return;
      p.rumo=p.proximo;p.restante=melhor;
    }
    const d=Math.min(p.restante,dt*22);
    if(!livre(p.dx,p.dy,d)){p.restante=0;return;}
    m.x+=p.dx*d/globalThis.PisoCaverna.width;m.y+=p.dy*d/globalThis.PisoCaverna.height;
    p.restante-=d;p.distance+=d;p.moving=true;
  }
  const api={firstVisit,current,caminhar,pose};globalThis.MercadorCaverna=api;
  if(typeof module!=='undefined')module.exports=api;
})();
