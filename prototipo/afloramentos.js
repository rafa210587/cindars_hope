/* Pés das rochas na encosta e pontos de trabalho no solo livre, em 1500 × 1000. */
(()=>{
  'use strict';
  const sites=[
    {id:'west',x:472,y:171,px:460,py:185},
    {id:'copper',x:594,y:172,px:581,py:185,copper:true},
    {id:'east',x:694,y:174,px:680,py:187}
  ];
  function valid(data){
    return data==null||typeof data==='object'&&!Array.isArray(data)&&Object.entries(data).every(([id,n])=>
      sites.some(p=>p.id===id)&&Number.isSafeInteger(n)&&n>=0);
  }
  // Ausente = intacto, zero = primeiro golpe, dia positivo = retorno após extração.
  function read(s,id){
    const site=sites.find(p=>p.id===id);
    if(!site)return null;
    const day=s.village.outcrops?.[id],hits=day>s.day?2:day===0?1:0;
    return {...site,hits,ready:hits===2?day:0};
  }
  const list=s=>sites.map(p=>read(s,p.id));
  const near=(s,p)=>s.scene==='farm'&&!s.village.anexo&&!s.village.inGreenhouse&&s.village.farmArea!=='south'&&
    Math.hypot(s.x*1500-p.x,s.y*1000-p.y)<=39&&s.y*1000>=p.y-3;
  function label(p){
    const title=p.copper?'Veio de cobre':'Rocha';
    return title+(p.ready?' · volta D'+p.ready:' · '+(p.hits?'último golpe':'2 golpes'));
  }
  function spots(s){
    if(!s.village)return [];
    return list(s).map(p=>({area:'outcrop:'+p.id,label:label(p),outcrop:p,x:p.px/1500,y:p.py/1000}));
  }
  const energy=p=>p.copper?1:2;
  function check(s,p,swings){
    if(p.ready)return 'Afloramento esgotado · volta no dia '+p.ready+'.';
    if((s.adv?.pick??1)<1)return 'Requer picareta grau 1.';
    if(s.energy<energy(p)*swings)return 'Vigor insuficiente.';
    if(p.hits+swings===2){
      const pack=globalThis.Mochila||require('./mochila.js');
      if(pack.roomFor(s,p.copper?'item_material_copper_ore':'item_material_stone')<(p.copper?1:2))return 'Libere espaço na mochila.';
    }
    return '';
  }
  function strike(s,id,menu=false){
    const p=read(s,id);
    if(!p||menu&&p.copper)return 'Afloramento inválido.';
    if(!menu&&!near(s,p))return 'Aproxime-se do afloramento.';
    const swings=menu?2-p.hits:1,blocked=check(s,p,swings);
    if(blocked)return blocked;
    const v=s.village;
    if(menu&&v.resourceUses>=10)return 'Recursos se renovam amanhã.';
    if(menu)v.resourceUses++;
    s.energy-=energy(p)*swings;
    const done=p.hits+swings===2;
    (v.outcrops??={})[id]=done?s.day+(p.copper?3:2):0;
    if(!done)return 'Rocha rachada · falta 1 golpe.';
    const item=p.copper?'item_material_copper_ore':'item_material_stone';
    s.bag[item]=(s.bag[item]||0)+(p.copper?1:2);
    (globalThis.Procedencia||require('./procedencia.js')).changed(s.bag,item);
    return (p.copper?'1 minério de cobre':'2 pedras')+' · volta no dia '+v.outcrops[id]+'.';
  }
  function stones(s){
    return list(s).filter(p=>!p.copper).sort((a,b)=>a.ready-b.ready||b.hits-a.hits);
  }
  function menu(s,opt){
    const p=stones(s)[0],n=2-p.hits;
    opt('forest:stone','Quebrar rocha',p.ready?'Volta no dia '+p.ready:'Encosta · 2 pedras · '+2*n+' vigor',
      check(s,p,n)||(s.village.resourceUses>=10?'Recursos se renovam amanhã.':''),()=>strike(s,p.id,true));
  }
  const api={energy,valid,read,list,near,spots,strike,menu,stones};
  globalThis.Afloramentos=api;
  if(typeof module!=='undefined')module.exports=api;
})();
