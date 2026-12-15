/* Rede da propriedade. Estoque fica na peça, vazão reinicia em cada manhã. */
(()=>{
  'use strict';
  const catalog={
    simple:{name:'Aspersor simples',fee:260,ore:{copper:2},full:300,capacity:4},
    iron:{name:'Aspersor de ferro',fee:700,ore:{iron:3,silver:1},full:850,capacity:8},
    arcane:{name:'Aspersor arcano',fee:2700,ore:{crystal:3,mithril:2},full:3360,capacity:24},
    tank:{name:'Cisterna',fee:320,ore:{wood:12,stone:8},full:400,capacity:40},
    pump:{name:'Bomba',fee:600,ore:{iron:4},full:720,capacity:0},
    channel:{name:'Canal',fee:6,ore:{stone:1},full:10,capacity:0}
  };
  const tools=()=>globalThis.FerramentasRurais||require('./ferramentas-rurais.js');
  const land=()=>globalThis.TerrenoLivre||require('./terreno-livre.js');
  const farm=()=>globalThis.FazendaVisual||require('./fazenda-visual.js');
  const area=s=>farm().room(s)||s.village.farmArea||'farm';
  const glassSocket=p=>[736,768].includes(p.x)&&[456,528].includes(p.y);
  const oldSocket=p=>p.x===1184&&[240,264].includes(p.y)&&p.room==null;
  function init(v){
    const net=v.irrigation??={pieces:[],stored:[],lastDay:0,rotation:0,nextId:1};
    for(const p of net.pieces)if(p.area==='greenhouse'&&oldSocket(p)){
      p.room=0;p.x=736;p.y=p.y===240?456:528;
    }
    return net;
  }
  const anchor=s=>(s.village.farmArea==='south'?globalThis.ValeSul:land()).grid(s.x*1500,s.y*1000);
  const sameRoom=(v,p)=>p.area!=='greenhouse'||(p.room??0)===(v.glassRoom??0);
  const occupied=(s,x,y)=>s.village.irrigation?.pieces?.some(p=>p.area===area(s)&&sameRoom(s.village,p)&&p.x===x&&p.y===y)||false;
  const sprinklers=['simple','iron','arcane'];
  const numeric=n=>Number.isSafeInteger(n)&&n>=0;
  const source=p=>{
    if(p.area==='south'&&p.x===336&&p.y===348)return 'south';
    if(p.area==='farm'){
      if(p.y===288&&(p.x===608||p.x===640))return 'well';
      if([672,736].includes(p.x)&&[528,552].includes(p.y))return 'canal';
    }
    return '';
  };
  const key=p=>[p.area==='greenhouse'?'glass'+(p.room??0):p.area,p.x,p.y].join('/');
  function valid(v){
    const net=v.irrigation;
    if(net==null)return true;
    if(![net.lastDay,net.rotation,net.nextId].every(numeric)||net.nextId<1||!Array.isArray(net.pieces)||!Array.isArray(net.stored))return false;
    const ids=new Set(),places=new Set(),pumps=new Set(),tanks=new Set();
    for(const p of net.pieces.concat(net.stored)){
      if(!p||!numeric(p.id)||!p.id||p.id>=net.nextId||ids.has(p.id)||!Object.hasOwn(catalog,p.kind)||
        !numeric(p.stock)||p.stock>catalog[p.kind].capacity||!numeric(p.lastUse))return false;
      ids.add(p.id);
    }
    for(const p of net.pieces){
      if(!['farm','south','greenhouse'].includes(p.area)||!numeric(p.x)||!numeric(p.y)||!p.x||!p.y||
        (p.area==='south'?p.x>=1024||p.y>=576||p.x%32!==16||p.y%24!==12:p.x>=1500||p.y>=1000||p.x%32||p.y%24)||places.has(key(p)))return false;
      if(p.area==='greenhouse'&&(!sprinklers.includes(p.kind)||!v.homesBuilt?.includes('greenhouse')||
        !(oldSocket(p)||glassSocket(p)&&numeric(p.room)&&p.room<(v.buildingLevels?.greenhouse||1))))return false;
      if(v.plots?.some(row=>row.zone==='free'&&(row.area||'farm')===p.area&&row.x===p.x&&row.y===p.y))return false;
      places.add(key(p));
      if(p.kind==='pump'){
        const id=source(p);if(!id||pumps.has(id))return false;
        pumps.add(id);
      }
      if(p.kind==='tank'){
        if(tanks.has(p.outlet)||!['well','canal','south'].includes(p.outlet))return false;
        tanks.add(p.outlet);
      }
    }
    return true;
  }
  function coverage(s,p,rows=tools().plots(s,p.area,p.room??0)){
    if(!sprinklers.includes(p.kind))return [];
    if(p.area==='greenhouse'){
      const room=p.room??0;
      const start=room*8+(room===2&&p.y===528?8:0);
      return rows.filter(a=>{
        if(p.kind==='arcane')return true;
        if(a.slot<start||a.slot>=start+8)return false;
        return p.kind==='iron'||(a.slot%4<2)===(p.x===736);
      });
    }
    const radius=p.kind==='arcane'?2:1,used=new Set(),cells=[];
    for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
      if(!i&&!j||p.kind==='simple'&&Math.abs(i)+Math.abs(j)!==1)continue;
      let best,d=Infinity;
      for(const row of rows){
        if(used.has(row.index))continue;
        const dx=Math.abs(row.x-p.x-32*i),dy=Math.abs(row.y-p.y-24*j);
        if(dx<=18&&dy<=13&&dx*dx+dy*dy<d){best=row;d=dx*dx+dy*dy;}
      }
      if(best){used.add(best.index);cells.push(best);}
    }
    return cells;
  }
  const outlet=p=>p.area==='south'?'south':p.y>=444?'canal':'well';
  function placement(s,p){
    if(s.scene!=='farm'||s.village.anexo||p.area==='farmhouse')return 'Use no exterior ou na estufa.';
    const net=s.village.irrigation;
    if(p.area==='greenhouse'){
      if(!sprinklers.includes(p.kind)||!s.village.homesBuilt.includes('greenhouse')||
        !glassSocket(p))return 'Instale no centro da estufa, entre os canteiros.';
    }else if(!(p.kind==='pump'&&source(p)==='south')&&!land().openSoil(s,p.x,p.y))return 'Escolha uma célula livre fora das plantações.';
    if(occupied(s,p.x,p.y))return 'Célula ocupada.';
    if(p.kind==='pump'){
      if(!source(p))return 'Instale ao sul do poço ou junto ao canal central.';
      if(net.pieces.some(a=>a.kind==='pump'&&source(a)===source(p)))return 'Saída já equipada.';
    }
    if(p.kind==='tank'&&net.pieces.some(a=>a.kind==='tank'&&a.outlet===outlet(p)))return 'Já há uma cisterna nesta saída.';
    return '';
  }
  function actions(s){
    if(s.scene!=='farm'||s.village.anexo)return [];
    const v=s.village,net=init(v),{x,y}=anchor(s),at=area(s),out=[];
    const push=(id,label,detail,disabled,run)=>out.push({id:'v:irrigation:'+id,label,detail,disabled,run});
    const here=net.pieces.find(p=>p.x===x&&p.y===y&&p.area===at&&sameRoom(v,p));
    if(here){
      const p=here,row=catalog[p.kind],n=Math.min(v.water,row.capacity-p.stock),targets=coverage(s,p).length;
      const status=row.capacity?p.stock+'/'+row.capacity+' medidas':'Rede · '+p.x+', '+p.y;
      const detail=targets?targets+' canteiro(s) · '+Math.floor(p.stock/targets)+' manhã(s) com reserva · '+(p.shortage||0)+' sem água na última rega':status;
      if(row.capacity)push('fill:'+p.id,'Abastecer · '+row.name+' · '+status,detail,
        n?'':p.stock===row.capacity?'Reservatório cheio.':'Abasteça o regador.',()=>{
          const amount=Math.min(v.water,row.capacity-p.stock);
          if(amount<1||!net.pieces.includes(p))return 'Não foi possível abastecer.';
          v.water-=amount;p.stock+=amount;return 'Transferidas '+amount+' medidas.';
        });
      push('remove:'+p.id,'Guardar · '+row.name+' · '+status,'Reinstale sem custo. '+detail,'',()=>{
        const index=net.pieces.indexOf(p);if(index<0)return 'Peça já guardada.';
        net.pieces.splice(index,1);net.stored.push(p);return 'Peça guardada com a reserva.';
      });
      return out;
    }
    const covered=new Set();
    for(const piece of net.pieces){
      if(piece.area!==at||!sameRoom(v,piece)||!sprinklers.includes(piece.kind))continue;
      for(const cell of coverage(s,piece))covered.add(cell.index);
    }
    for(const [kind,row] of Object.entries(catalog)){
      const pos={x,y,kind,area:at,...(at==='greenhouse'?{room:v.glassRoom??0}:{})},reason=placement(s,pos),stored=net.stored.find(p=>p.kind===kind);
      const targets=sprinklers.includes(kind)?coverage(s,pos):null;
      const extra=targets?.filter(c=>!covered.has(c.index)).length;
      const detail=targets?targets.length+' canteiro(s) em alcance · '+extra+' novos · '+row.capacity+' cargas'+
        (at==='greenhouse'?' · recarga manual':''):
        ({tank:'Até 40 medidas · chuva +20, tempestade +40',pump:'Até 32 medidas por manhã',channel:'Liga peças vizinhas na horizontal e vertical'})[kind];
      for(const mode of stored?['stored']:['full','ore']){
        const q=stored?{items:{},gold:0,cost:'guardado · '+stored.stock+' medidas'}:tools().price(row,mode);
        push(['place',kind,mode,x,y].join(':'),row.name+' · '+q.cost,detail,reason||tools().missing(s,q),()=>{
          const now=anchor(s);
          if(area(s)!==at||!sameRoom(v,pos)||now.x!==x||now.y!==y||stored&&!net.stored.includes(stored))return 'Alvo alterado.';
          const blocked=placement(s,pos)||tools().missing(s,q);
          if(blocked)return blocked;
          tools().pay(s,q);
          const piece=stored||{id:net.nextId++,stock:0,lastUse:0};
          if(stored)net.stored.splice(net.stored.indexOf(stored),1);
          if(at!=='greenhouse')delete piece.room;
          net.pieces.push(Object.assign(piece,pos,kind==='tank'?{outlet:outlet(pos)}:{}));
          return row.name+' instalado · '+detail;
        });
      }
    }
    return out;
  }
  // Cada peça só entra numa componente, mesmo em canais fechados em anel.
  const graphs=new WeakMap();
  function components(net){
    const signature=net.pieces.map(p=>p.id+':'+key(p)).join('|');
    const cache=graphs.get(net);if(cache?.signature===signature)return cache.groups;
    const map=new Map(net.pieces.map(p=>[key(p),p])),groups=[];
    for(const p of map.values()){
      const group=[p];map.delete(key(p));
      for(const a of group)for(const [dx,dy] of [[32,0],[-32,0],[0,24],[0,-24]]){
        const k=key({...a,x:a.x+dx,y:a.y+dy}),b=map.get(k);
        if(b){map.delete(k);group.push(b);}
      }
      groups.push(group.sort((a,b)=>a.id-b.id));
    }
    graphs.set(net,{signature,groups});return groups;
  }
  function dawn(s){
    const v=s.village,net=init(v);
    if(net.lastDay>=s.day)return;
    net.lastDay=s.day;
    const rain=v.weather==='Chuva'?20:v.weather==='Tempestade'?40:0;
    for(const group of components(net)){
      const tanks=group.filter(p=>p.kind==='tank'),heads=group.filter(p=>sprinklers.includes(p.kind));
      for(const t of tanks)t.stock=Math.min(40,t.stock+rain);
      if(!heads.length)continue;
      const pumps=group.filter(p=>p.kind==='pump').map(p=>({piece:p,remaining:32}));
      const rows=tools().plots(s,group[0].area,group[0].room??0),dry=new Set();
      // A rebrota usa apenas o saldo da rede depois de atender a lavoura em crescimento.
      const mature=[];
      function supply(h,index,regrowth=false){
        const plot=v.plots[index];
        if(plot.watered)return;
        const tank=tanks.find(t=>t.stock>0),pump=pumps.find(p=>p.remaining>0);
        if(h.stock)h.stock--;
        else if(tank){tank.stock--;tank.lastUse=s.day;}
        else if(pump){pump.remaining--;pump.piece.lastUse=s.day;}
        else {dry.add(index);return;}
        if(regrowth)plot.regrowWaterDay=s.day;
        plot.watered=true;h.lastUse=s.day;h.served++;dry.delete(index);
      }
      for(let i=0;i<heads.length;i++){
        const h=heads[(i+net.rotation)%heads.length];
        h.shortage=0;h.served=0;
        if(rain&&h.area!=='greenhouse')continue;
        for(const {index} of coverage(s,h,rows)){
          const plot=v.plots[index];
          if(!plot.tilled||plot.watered)continue;
          if(plot.seed&&plot.age>=globalThis.Aldeia.cropDays(plot.seed)){
            if(globalThis.Aldeia.canRegrow(s,index))mature.push([h,index]);
          }else supply(h,index);
        }
      }
      for(const [h,index] of mature)supply(h,index,true);
      if(dry.size)for(const h of heads)h.shortage=coverage(s,h,rows).filter(c=>dry.has(c.index)).length;
    }
    net.rotation++;
  }
  function info(s){
    const net=s.village.irrigation,{x,y}=anchor(s),areaId=area(s);
    const nearby=net.pieces.find(p=>p.area===areaId&&sameRoom(s.village,p)&&p.x===x&&p.y===y);
    const group=nearby?components(net).find(g=>g.includes(nearby)):[];
    const connected=group.some(p=>p.kind==='pump'),reserve=group.reduce((total,p)=>total+p.stock,0);
    return ['Instalação aos seus pés · '+x+', '+y+' · '+net.pieces.length+' peças em uso · '+net.stored.length+' guardadas',
      nearby?'Rede de '+group.length+' peça(s) · '+reserve+' medidas · '+(connected?'bomba ligada':'sem bomba'):
        'Use solo livre. Ligue as peças por canais em linha, sem diagonais.',
      'A rega acontece ao amanhecer. Primeiro o depósito, depois a cisterna e por fim a bomba.'];
  }
  const api={catalog,init,actions,dawn,valid,anchor,occupied,coverage,components,info};
  globalThis.IrrigacaoRural=api;
  if(typeof module!=='undefined')module.exports=api;
})();
