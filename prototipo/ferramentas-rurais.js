/* Ferraria rural e transação de um único gesto. O desenho apenas consulta a cotação. */
(()=>{
  'use strict';
  const terrain=()=>globalThis.TerrenoLivre||require('./terreno-livre.js');
  const village=()=>globalThis.Aldeia||require('./aldeia.js');
  const farm=()=>globalThis.FazendaVisual||require('./fazenda-visual.js');
  const tools=['water','hoe','axe'];
  const materials={copper:['copper_ore','cobre'],iron:['iron_ore','ferro'],silver:['silver_ore','prata'],
    crystal:['arcane_crystal','cristal arcano'],mithril:['mithril_ore','mithril'],wood:['wood','madeira'],stone:['stone','pedra']};
  const catalog=[
    {name:'Inicial',capacity:5,vigor:6,shape:'1 célula'},
    {name:'Cobre',capacity:10,vigor:5,shape:'3 em linha',fee:160,ore:{copper:3},full:220,nights:1},
    {name:'Ferro',capacity:20,vigor:4,shape:'5 em linha',fee:420,ore:{iron:4},full:540,nights:2},
    {name:'Aço',capacity:35,vigor:3,shape:'3 × 3',fee:960,ore:{iron:6,silver:2},full:1260,nights:2},
    {name:'Cristal',capacity:50,vigor:3,shape:'3 × 5',fee:2200,ore:{crystal:3,mithril:2},full:2860,nights:3}
  ];
  function init(v){return v.tools??={water:0,hoe:0,axe:0,order:null};}
  const capacity=v=>catalog[v.tools?.water??0]?.capacity??5;
  const level=n=>Number.isInteger(n)&&n>=0&&n<catalog.length;
  function valid(v){
    const t=v.tools;
    if(t==null)return true;
    const o=t.order;
    return tools.every(k=>level(t[k]))&&Number.isInteger(v.water)&&v.water>=0&&v.water<=capacity(v)&&
      (o===null||!!o&&tools.includes(o.id)&&level(o.tier)&&o.tier===t[o.id]+1&&
        Number.isSafeInteger(o.ready)&&o.ready>0&&[catalog[o.tier].fee,catalog[o.tier].full].includes(o.paid));
  }
  function price(row,mode){
    const gold=mode==='full'?row.full:row.fee,items={},text=[gold+' ouro'];
    if(mode==='ore')for(const [key,n] of Object.entries(row.ore)){
      const [id,name]=materials[key];items['item_material_'+id]=n;text.push(n+' '+name);
    }
    return {items,gold,cost:text.join(' + ')};
  }
  function missing(s,q){
    if(s.gold<q.gold)return 'Faltam '+(q.gold-s.gold)+' de ouro.';
    if(Object.entries(q.items).some(([id,n])=>(s.bag[id]||0)<n))return 'Faltam materiais · '+q.cost;
    return '';
  }
  function pay(s,q){
    const origin=globalThis.Procedencia||require('./procedencia.js');
    s.gold-=q.gold;
    for(const [id,n] of Object.entries(q.items)){
      s.bag[id]-=n;if(!s.bag[id])delete s.bag[id];
      origin.changed(s.bag,id);
    }
  }
  function quoteTool(v,id,tier,mode){
    if(!tools.includes(id)||!level(tier)||tier!==(v.tools?.[id]??0)+1||!['ore','full'].includes(mode))return {reason:'Nível indisponível.'};
    const row=catalog[tier],order=v.tools?.order||v.lunar?.order;
    const reason=order?'Dagna está trabalhando até o dia '+order.ready+'.':'';
    const prior=catalog[tier-1];
    const benefit=id==='axe'?prior.vigor+' → '+row.vigor+' vigor por corte'+(tier===4?' · envio ao baú':''):
      (id==='water'?prior.capacity+' → '+row.capacity+' cargas · ':'')+prior.shape+' → '+row.shape;
    return {reason,...price(row,mode),id,tier,benefit,name:terrain().tools[id]+' · '+row.name,nights:row.nights};
  }
  function actions(s){
    const v=s.village,t=init(v),out=[];
    if(!['farm','town','interior'].includes(s.scene))return out;
    if(t.order){
      const {id,tier,ready}=t.order;
      return [{id:'v:tools:pending',label:terrain().tools[id]+' · '+catalog[tier].name,detail:'',
        disabled:'Dagna entrega no dia '+ready+'. Continue usando a ferramenta atual.',run:()=>''}];
    }
    for(const id of tools){
      const tier=t[id]+1;
      if(!level(tier))continue;
      for(const mode of ['full','ore']){
        const q=quoteTool(v,id,tier,mode);
        const label=q.name+' · '+q.cost;
        out.push({id:['v','tools',id,tier,mode].join(':'),label,detail:q.benefit+' · '+q.nights+' noite(s) · '+(mode==='full'?'com materiais':'minérios próprios'),
          disabled:missing(s,q),run(){
            const now=quoteTool(v,id,tier,mode),reason=now.reason||missing(s,now);
            if(reason)return reason;
            pay(s,now);t.order={id,tier,paid:now.gold,ready:s.day+now.nights};
            return 'Dagna entrega '+q.name+' no dia '+t.order.ready+'.';
          }});
      }
    }
    return out;
  }
  function dawn(s){
    const t=init(s.village),o=t.order;
    if(o&&s.day>=o.ready){t[o.id]=o.tier;t.order=null;}
  }
  const steps={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const shapes=[[1,1],[1,3],[1,5],[3,3],[3,5]];
  function plots(s,area,glassRoom=s.village.glassRoom||0){
    const out=[];
    const view={...s,village:{...s.village,farmArea:'farm',inGreenhouse:area==='greenhouse',glassRoom}};
    s.village.plots.forEach((p,index)=>{
      const zone=terrain().zone(s.village,index);
      if((zone==='greenhouse'?'greenhouse':p.area||'farm')!==area)return;
      if(p.zone==='free'){out.push({x:p.x,y:p.y,index,zone,slot:index});return;}
      const pos=farm().location(index,view);
      if(pos)out.push({x:Math.round(pos.x*1500),y:Math.round(pos.y*1000),index,zone,slot:p.slot??index});
    });
    return out;
  }
  function nearest(rows,x,y,used){
    let result,distance=Infinity;
    for(const p of rows){
      const dx=p.x-x,dy=p.y-y,d=dx*dx+dy*dy;
      if(Math.abs(dx)<=18&&Math.abs(dy)<=13&&d<distance&&!used.has(p.index)){result=p;distance=d;}
    }
    return result;
  }
  // Canteiros herdados têm larguras diferentes. A linha atravessa os slots, sem pular o canal.
  function neighbor(rows,base,dx,dy){
    if(!base||base.zone==='free')return;
    const width=base.zone==='greenhouse'?4:base.zone==='initial'?5:2;
    const col=base.slot%width+dx,row=Math.floor(base.slot/width)+dy;
    if(col<0||col>=width||row<0||base.zone!=='greenhouse'&&row>=2||base.zone==='expansion'&&dy)return;
    return rows.find(p=>p.zone===base.zone&&p.slot===row*width+col);
  }
  function targets(s,origin,dir,shape){
    const area=farm().room(s)||s.village.farmArea||'farm',rows=plots(s,area),used=new Set(),cells=[],seen=new Set();
    const start=nearest(rows,origin.x,origin.y,used),[u,v]=steps[dir],[width,length]=shapes[shape];
    for(const side of (width===1?[0]:[0,-1,1])){
      let stop=false;
      for(let i=0;i<length;i++){
        const dx=u*i-v*side,dy=v*i+u*side,tx=origin.x+32*dx,ty=origin.y+24*dy;
        const match=neighbor(rows,start,dx,dy)||(area!=='greenhouse'&&nearest(rows,tx,ty,used));
        const {x,y}=match||(area==='south'?globalThis.ValeSul.grid(tx,ty):terrain().grid(tx,ty)),key=x+','+y;
        if(seen.has(key))continue;
        seen.add(key);
        if(match)used.add(match.index);
        if(!match&&(area==='greenhouse'||!terrain().openSoil(s,x,y)))stop=true;
        cells.push({x,y,index:match?.index??-1,reason:stop?'Passagem bloqueada.':''});
      }
    }
    return cells;
  }
  function quoteStroke(s,input){
    const {x,y,tool,dir}=input,shape=input.shape??input.level??0,v=s.village;
    const q={tool,x,y,shape,dir,cells:[],blocked:[],targets:[],energy:0,water:0,detail:'',reason:'',stamp:'',id:''};
    const reject=reason=>({...q,reason});
    if(!['hoe','water'].includes(tool)||!Object.hasOwn(steps,dir)||!level(shape)||shape>(v.tools?.[tool]||0))return reject('Melhore a ferramenta com Dagna.');
    if(s.scene!=='farm'||v.anexo||farm().room(s)==='farmhouse'||!Number.isInteger(x)||!Number.isInteger(y)||
      Math.hypot(x-s.x*1500,y-s.y*1000)>50)return reject('Aproxime-se do alvo.');
    const room=farm().room(s);
    const anchor=terrain().cursor(s,tool,x,y);
    if(anchor.x!==x||anchor.y!==y)return reject('Mire no centro do canteiro.');
    q.cells=targets(s,input,dir,shape);
    if(q.cells[0].reason){q.blocked=q.cells.filter(c=>c.reason);return reject(q.cells[0].reason);}
    for(const cell of q.cells){
      const p=v.plots[cell.index];
      if(!cell.reason&&tool==='water'){
        if(!p?.tilled)cell.reason='Terra sem preparo.';
        else if(p.watered)cell.reason='Já regado.';
        else if(p.seed&&p.age>=village().cropDays(p.seed))cell.reason='Cultura madura.';
      }else if(!cell.reason&&p?.tilled)cell.reason='Terra já preparada.';
      (cell.reason?q.blocked:q.targets).push(cell);
    }
    const n=q.targets.length,water=tool==='water';
    if(!n)return reject('Nenhuma célula precisa deste cuidado.');
    q.energy=Math.max(1,village().plotEnergy(s,(water?2:3)+Math.ceil((water?1.25:1.75)*(n-1))));
    q.water=water?n:0;
    q.detail=(water?'Regar':'Preparar')+' · '+n+' célula(s)'+(water?' · '+n+' cargas':'');
    if(v.water<q.water)return reject('Falta água. Reduza a área ou abasteça.');
    if(tool==='hoe'&&n>=9&&globalThis.AgriculturaLunar?.bonusFor(v,'hoe',s.day)){
      q.enchanted=true;q.energy=Math.min(q.energy,1+Math.ceil(1.75*(n-1)));
    }
    if(s.energy<q.energy)return reject('Falta vigor. Reduza a área.');
    q.stamp=[s.day,room||v.farmArea||'farm',q.energy,...q.targets.map(c=>[c.x,c.y,c.index].join(','))].join('_');
    q.id=['v','stroke',tool,x,y,dir,shape,q.stamp].join(':');
    return q;
  }
  function applyStroke(s,parts){
    const [,,tool,x,y,dir,shape,stamp]=parts,q=quoteStroke(s,{tool,x:Number(x),y:Number(y),dir,shape:Number(shape)});
    if(q.reason)return q.reason;
    if(parts.length!==8||q.stamp!==stamp)return 'A área mudou. Confira os alvos.';
    const v=s.village;
    if(q.enchanted)v.lunar.used=s.day;
    s.energy-=q.energy;v.water-=q.water;
    village().practiceWork(s);
    for(const {index,x,y} of q.targets){
      if(index>=0){
        v.index=index;
        if(tool==='water')v.plots[index].watered=true;
        else v.plots[index].tilled=true;
      }else{
        v.index=v.plots.length;
        v.plots.push({zone:'free',...(v.farmArea==='south'?{area:'south'}:{}),x,y,tilled:true,seed:null,age:0,fert:false,watered:['Chuva','Tempestade'].includes(v.weather)});
      }
    }
    return q.detail+'.';
  }
  function info(s){
    const v=s.village;
    return ['Ferraria de Dagna · um pedido por vez. A ferramenta atual continua disponível.',
      tools.map(k=>terrain().tools[k]+' · '+catalog[v.tools[k]].name).join('   /   '),
      'Segure para ampliar a área. Solte para usar ou pressione Esc para cancelar.'];
  }
  const api={init,valid,actions,dawn,capacity,catalog,price,pay,missing,quoteTool,targets,plots,quoteStroke,applyStroke,info};
  globalThis.FerramentasRurais=api;
  if(typeof module!=='undefined')module.exports=api;
})();
