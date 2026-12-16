/* Pomar e apicultura. O relógio da campanha controla frutos e lotes.
   A prévia de flores usa o dia encerrado, antes do crescimento da lavoura. */
(()=>{
  'use strict';
  const catalog={
    pear:{name:'Pereira',price:180,days:14,season:0},
    amber_plum:{name:'Ameixeira âmbar',price:240,days:18,season:1},
    apple:{name:'Macieira',price:180,days:14,season:2}
  };
  const seasons=['Semeio','Brasa','Véu','Gelo'],wood='item_material_wood';
  const season=day=>Math.floor((day-1)/28)%4;
  const valley=()=>globalThis.ValeSul||require('./vale-sul.js');
  const ground=()=>globalThis.TerrenoLivre||require('./terreno-livre.js');
  const forest=()=>globalThis.ArvoresRurais||require('./arvores-rurais.js');
  const pieces=()=>globalThis.FazendaComponentes||require('./fazenda-componentes.js');
  const visuals=()=>globalThis.FazendaVisual||require('./fazenda-visual.js');
  const pack=()=>globalThis.Mochila||require('./mochila.js');
  const area=v=>v.farmArea||'farm';
  const near=(s,x,y)=>Math.hypot(s.x*1500-x,s.y*1000-y)<=50;
  const key=(area,x,y)=>area+'-'+x+'-'+y;
  const shakes=new WeakMap(),falls=new WeakMap();
  const apples=()=>pieces().catalogo.filter(p=>p.id.startsWith('macieira-'));
  const idBox=/^apiary#[1-4]$/;
  function prepare(s){
    const v=s.village;
    v.fruitTrees??={};v.hives??={};v.stationJobs??={};
    v.fruitDay??=s.day-1;v.flowerDay??=s.day-1;
    // O ID e o temporizador nativos continuam sob domínio de ArvoresRurais.
    for(const p of apples()){
      const id=p.id,x=p.x+p.cx,y=p.pe;
      if(v.orchard?.[id]?.removed||pieces().removida(id)){delete v.fruitTrees[id];continue;}
      const a=v.fruitTrees[id]??={x,y,area:'farm',kind:'apple',native:id,fruit:0,progress:0,planted:0,ready:0};
      const n=id==='macieira-oeste'?1:id==='macieira-centro'?2:-1;
      const ready=(n<0?v.orchard?.[id]?.ready:v.trees?.[n])||0;
      if(ready!==a.ready){a.ready=ready;a.fruit=0;a.progress=0;}
    }
  }
  function valid(v){
    if(v.fruitTrees==null)return true;
    const number=n=>Number.isSafeInteger(n)&&n>=0;
    const record=a=>a&&typeof a==='object'&&!Array.isArray(a);
    if(!record(v.fruitTrees)||!record(v.hives)||!number(v.fruitDay)||!number(v.flowerDay))return false;
    const positions=[];
    for(const [id,a] of Object.entries(v.fruitTrees)){
      if(!record(a)||!Object.hasOwn(catalog,a.kind)||!number(a.x)||!number(a.y)||
        !number(a.fruit)||a.fruit>3||!number(a.progress)||a.progress>1||!number(a.ready)||!number(a.planted))return false;
      if(a.native){
        if(a.native!==id||a.kind!=='apple'||a.area!=='farm'||!apples().some(p=>p.id===id&&p.x+p.cx===a.x&&p.pe===a.y))return false;
      }else{
        const south=a.area==='south';
        if(!['farm','south'].includes(a.area)||id!==key(a.area,a.x,a.y)||!a.planted||a.planted>(v.lastDay??Infinity)||
          a.x%32!==(south?16:0)||a.y%24!==(south?12:0)||a.x>=(south?1024:1500)||a.y>=(south?576:1000))return false;
        if(positions.some(t=>t.area===a.area&&Math.abs(t.x-a.x)<96&&Math.abs(t.y-a.y)<72))return false;
        if(v.plots?.some(p=>p.zone==='free'&&(p.area||'farm')===a.area&&p.x===a.x&&p.y===a.y))return false;
        positions.push(a);
      }
    }
    for(const [id,h] of Object.entries(v.hives)){
      if(!idBox.test(id)||!record(h)||!number(h.nights)||h.nights>3||!number(h.flowers)||h.flowers>h.nights)return false;
    }
    return Object.entries(v.stationJobs||{}).every(([k,j])=>!k.startsWith('apiary#')||
      (/^apiary#[1-4]:0$/.test(k)&&!v.hives[k.split(':')[0]]?.nights&&record(j)&&
        ['item_artisan_honey','item_artisan_honey_floral'].includes(j.output)&&number(j.ready)));
  }
  function state(a,day){
    if(a.ready>day)return 'stump';
    if(a.native||a.ready)return 'adult';
    const days=forest().nights(a.planted,catalog[a.kind].days);
    if(day-a.planted>=days)return 'adult';
    return ['sprout','sapling','young'][Math.floor(3*(day-a.planted)/days)];
  }
  function timber(s){return forest().available(s)===0?0:-1;}
  function blocked(v,x,y,map=area(v)){
    return Object.values(v.fruitTrees||{}).some(a=>!a.native&&a.area===map&&((a.x-x)/10)**2+((a.y-y)/6)**2<1);
  }
  function occupied(v,x,y,map=area(v)){
    return Object.values(v.fruitTrees||{}).some(a=>!a.native&&a.area===map&&Math.abs(a.x-x)<18&&Math.abs(a.y-y)<14);
  }
  function canopy(v,x,y,map=area(v),plantedOnly=false){
    return Object.values(v.fruitTrees||{}).some(a=>(!plantedOnly||!a.native)&&a.area===map&&Math.abs(a.x-x)<48&&Math.abs(a.y-y)<36);
  }
  function target(s,x,y){
    let best=null,d=Infinity;
    for(const a of Object.values(s.village.fruitTrees||{})){
      if(a.area!==area(s.village)||Math.abs(x-a.x)>18||y>a.y+12||y<a.y-(state(a,s.day)==='adult'?54:14))continue;
      const dist=Math.hypot(x-a.x,y-a.y);
      if(dist<d){best=a;d=dist;}
    }
    return best;
  }
  function preview(s,tool,x,y,item=''){
    const v=s.village,map=area(v),plant=tool==='sapling';
    const a=plant?null:Object.values(v.fruitTrees||{}).find(t=>t.area===map&&t.x===x&&t.y===y);
    const fromSeed=plant&&item===forest().appleSeed,kind=fromSeed?'apple':item;
    if(plant?!Object.hasOwn(catalog,kind):(!a||!['axe','harvest','shovel'].includes(tool)))return null;
    const q={orchard:true,tool,x,y,item,reason:'',detail:'',energy:0,gold:0};
    const no=reason=>({...q,reason});
    if(s.scene!=='farm'||v.anexo||visuals().room(s)||!near(s,x,y))return no('Aproxime-se do alvo.');
    if(plant){
      const south=map==='south',c=catalog[kind];
      if(fromSeed&&!(s.bag[item]>0))return no('Sem sementes de maçã na mochila.');
      if(!Number.isInteger(x)||!Number.isInteger(y)||x%32!==(south?16:0)||y%24!==(south?12:0))return no('Escolha uma célula.');
      if(Math.hypot(s.x*1500-x,s.y*1000-y)<17)return no('Afaste-se um passo da muda.');
      // As árvores da ilustração não ocupam lotes de 3 × 3. Conferir a base nativa
      // nas nove células, sem exigir outras nove ao redor de cada uma.
      const homeApple=!south&&kind==='apple';
      if(homeApple&&canopy(v,x,y,map))return no('Reserve 3 × 3 células livres para a copa.');
      for(const dx of [-32,0,32])for(const dy of [-24,0,24]){
        if(homeApple&&ground().passage(x+dx,y+dy))return no('Deixe a passagem livre.');
        if(!ground().openSoil(s,x+dx,y+dy)||canopy(v,x+dx,y+dy,map,homeApple))return no('Reserve 3 × 3 células livres para a copa.');
      }
      q.gold=fromSeed?0:c.price;q.energy=3;q.kind=kind;
      q.detail=c.name+' · '+(fromSeed?'1 semente':c.price+' ouro')+' · '+forest().nights(s.day,c.days)+' noites · frutos em '+seasons[c.season];
    }else{
      const phase=state(a,s.day),c=catalog[a.kind];
      if(tool==='harvest'){
        if(phase!=='adult')return no('Aguarde o crescimento até D'+(a.ready||a.planted+forest().nights(a.planted,c.days))+'.');
        if(!a.fruit)return no(c.name+' · sem frutos · produção em '+seasons[c.season]+'.');
        if(pack().roomFor(s,'item_fruit_'+a.kind)<a.fruit)return no('Mochila cheia.');
        q.energy=1;q.detail='Sacudir '+c.name+' · '+a.fruit+' fruto(s)';
      }else if(tool==='axe'){
        if(phase!=='adult')return no(phase==='stump'?'Toco · rebrota D'+a.ready:'Aguarde a árvore crescer.');
        q.energy=forest().axeCost(s);
        Object.assign(q,forest().destination(s));
        if(q.reason)return q;
        q.detail='Cortar '+c.name+' · 4 madeiras · rebrota em '+forest().nights(s.day)+' dias'+(a.fruit?' · perderá '+a.fruit+' fruto(s)':'');
      }else{
        if(phase==='adult')return no('Derrube a árvore antes de remover o toco.');
        q.energy=4;q.detail=phase==='stump'?'Arrancar toco · cancela a rebrota':'Retirar muda sem reembolso';
      }
    }
    return s.energy<q.energy?no('Vigor insuficiente.'):s.gold<q.gold?no('Faltam '+(q.gold-s.gold)+' de ouro.'):q;
  }
  function apply(s,input){
    const q=preview(s,input.tool,input.x,input.y,input.item);
    if(!q||q.reason)return q?.reason||'Alvo indisponível.';
    const v=s.village,map=area(v),{tool,x,y,item}=q;
    const a=target(s,x,y),id=a?.native||key(map,x,y);
    s.energy-=q.energy;s.gold-=q.gold;
    if(tool==='sapling'){
      if(item===forest().appleSeed)forest().consume(s,item);
      v.fruitTrees[key(map,x,y)]={x,y,area:map,kind:q.kind,fruit:0,progress:0,ready:0,planted:s.day};
      return catalog[q.kind].name+' plantada. Cresce no dia '+(s.day+forest().nights(s.day,catalog[q.kind].days))+'.';
    }
    if(tool==='harvest'){
      const fruit='item_fruit_'+a.kind;
      s.bag[fruit]=(s.bag[fruit]||0)+a.fruit;a.fruit=0;
      shakes.set(a,performance.now()/1000);return q.detail;
    }
    const addWood=n=>{
      const bag=q.toChest?v.chest:s.bag;bag[wood]=(bag[wood]||0)+n;
      if(q.toChest)(globalThis.Procedencia||require('./procedencia.js')).changed(bag,wood);
    };
    let result='',bonus='';
    if(a.native)result=forest().apply(s,tool,x,y,addWood,q);
    if(tool==='shovel'){delete v.fruitTrees[id];return 'Terreno liberado.';}
    if(!a.native){
      bonus=forest().reward(s,id,a.kind,q.toChest);
      addWood(4);falls.set(v,{...a,start:performance.now()/1000,dir:s.x*1500>x?-1:1});
    }
    a.ready=s.day+forest().nights(s.day);a.fruit=0;a.progress=0;
    return result||'Quatro madeiras'+(q.toChest?' no baú':'')+' · rebrota D'+a.ready+'.'+bonus;
  }
  function hives(v){
    return valley().lots(v).filter(l=>idBox.test(l.id)&&l.built).sort((a,b)=>a.id.localeCompare(b.id));
  }
  // A caixa em trânsito permanece visível, mas não disputa flores nem inicia um novo ciclo.
  const producing=(v,id)=>v.construction?.move!==id&&!v.stationJobs[id+':0'];
  function flowers(v,day){
    const matched=new Map(),seasonId=season(day);
    if(seasonId===3)return matched;
    const eligible=v.plots.filter(p=>p.area==='south'&&p.zone==='free'&&
      (seasonId===2?p.seed==='item_seed_veil_iris'&&p.age>=5:p.seed==='item_seed_sunbell'&&p.age>=4));
    for(const l of hives(v)){
      if(!producing(v,l.id))continue;
      const {x,y}=valley().point(l.c,l.r);
      const d=p=>Math.max(Math.abs(p.x-x)/32,Math.abs(p.y-y)/24);
      eligible.sort((a,b)=>d(a)-d(b)||a.y-b.y||a.x-b.x);
      if(eligible.length&&d(eligible[0])<=3)matched.set(l.id,eligible.shift());
    }
    return matched;
  }
  function closeFlowers(s){
    const day=s.day-1,v=s.village;
    if(v.flowerDay>=day)return;
    v.flowerDay=day;
    if(season(day)===3)return;
    const assignments=flowers(v,day);
    for(const l of hives(v)){
      const key=l.id+':0';
      if(!producing(v,l.id))continue;
      const h=v.hives[l.id]??={nights:0,flowers:0};
      h.nights++;if(assignments.has(l.id))h.flowers++;
      if(h.nights===4){
        v.stationJobs[key]={ready:s.day,output:h.flowers>=3?'item_artisan_honey_floral':'item_artisan_honey'};
        h.nights=0;h.flowers=0;
      }
    }
  }
  function dawn(s){
    const v=s.village,day=s.day-1;
    if(v.fruitDay>=day)return;
    prepare(s);v.fruitDay=day;
    for(const a of Object.values(v.fruitTrees)){
      if(season(day)!==catalog[a.kind].season){a.progress=0;continue;}
      if(a.fruit>=3||state(a,day)!=='adult')continue;
      if(++a.progress===2){a.fruit++;a.progress=0;}
    }
  }
  function info(s){
    const v=s.village;
    return ['Muda · reserve 3 × 3 células. Sacuda a árvore para recolher até 3 frutos.',
      'Colmeias no Vale Sul · '+hives(v).length+'/4 · deixe uma flor adulta a até 3 células por 3 noites para obter mel floral.'];
  }
  function actions(s){
    const v=s.village,out=[];
    if(s.scene!=='farm'||v.anexo||visuals().room(s))return out;
    const south=area(v)==='south';
    const point=south?valley().grid(s.x*1500,s.y*1000-24):ground().grid(s.x*1500,s.y*1000-24);
    for(const [item,c] of Object.entries(catalog)){
      const q=preview(s,'sapling',point.x,point.y,item);
      out.push({id:'v:orchard:plant:'+item,label:'Plantar ao norte · '+c.name,
        detail:c.price+' ouro · 3 vigor · '+forest().nights(s.day,c.days)+' noites · '+seasons[c.season],disabled:q.reason,run:()=>apply(s,q)});
    }
    for(const [id,a] of Object.entries(v.fruitTrees)){
      if(a.area!==area(v)||!near(s,a.x,a.y))continue;
      const q=preview(s,'harvest',a.x,a.y);
      out.push({id:'v:orchard:shake:'+id,label:'Sacudir · '+catalog[a.kind].name,detail:q.detail+' · 1 vigor',disabled:q.reason,run:()=>apply(s,q)});
    }
    if(!south)return out;
    const mapped=flowers(v,s.day);
    for(const l of hives(v)){
      const id=l.id+':0',job=v.stationJobs[id],h=v.hives[l.id],door=l.door;
      const blocked=!near(s,door.x,door.y)?'Aproxime-se da caixa.':!job?season(s.day)===3?'Pausa no Gelo.':'Produção em curso.':
        pack().roomFor(s,job.output)<1?'Mochila cheia.':'';
      out.push({id:'v:orchard:honey:'+l.id,label:l.name+' · '+(job?(job.output.endsWith('floral')?'Mel floral':'Mel comum'):'Recolher mel'),
        detail:job?'Uma unidade':(h?.nights||0)+'/4 noites · '+(h?.flowers||0)+'/3 florais · '+(mapped.has(l.id)?'flor próxima':'sem flor'),
        disabled:blocked,run:()=>{
          if(blocked||!job||v.stationJobs[id]!==job)return blocked||'Caixa vazia.';
          s.bag[job.output]=(s.bag[job.output]||0)+1;delete v.stationJobs[id];return 'Mel guardado.';
        }});
    }
    return out;
  }
  // Pixel art em coordenadas da planta, antes do zoom. O inventário nunca é
  // alterado pela queda das folhas, pelo voo ou pela indicação de mel pronto.
  const bark='#47291e',cream='#fff0b4',honey='#ffbf39';
  function px(g,c,x,y,w=1,h=1){
    g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function oval(g,c,x,y,w,h){
    for(let i=-h;i<=h;i++){
      const a=Math.round(w*Math.sqrt(1-i*i/((h+.45)**2)));
      px(g,c,x-a,y+i,a*2+1);
    }
  }
  function fruit(g,kind,x,y){
    const [shade,skin,tint]=kind==='pear'?['#70521b','#f5ce52','#fff19c']:
      kind==='apple'?['#882832','#ee5035','#ffba63']:['#8b382a','#f5862a','#ffdb69'];
    px(g,bark,x,y-6,1,4);px(g,'#afcf48',x+1,y-6,3,2);
    oval(g,shade,x,y,4,4);oval(g,skin,x,y-1,3,3);
    if(kind==='pear'){px(g,shade,x-2,y-5,5,3);px(g,skin,x-1,y-5,3,4);}
    px(g,tint,x-2,y-2,2,2);px(g,cream,x-2,y-2);
  }
  function tree(g,a,s,t,falling=false){
    const phase=state(a,s.day),size=phase==='adult'?1:phase==='young'?.72:phase==='sapling'?.47:.27;
    const elapsed=t-(shakes.get(a)??-2),shake=elapsed>=0&&elapsed<.7;
    const sway=Math.round(shake?Math.sin(31*elapsed)*4*(1-elapsed/.7):Math.sin(1.6*t+a.y)*.72);
    if(!a.native){
      if(!falling)oval(g,'#33382663',0,0,Math.round(20*size),Math.round(6*size));
      if(phase==='stump'){
        px(g,bark,-8,-9,17,10);px(g,'#97512a',-7,-8,15,8);
        for(let x=-6;x<=5;x+=4)px(g,'#66391d',x,-6,2,6);
        oval(g,bark,0,-9,8,3);oval(g,'#ebb96a',0,-9,7,2);oval(g,'#ba773b',1,-9,3,1);
        if(a.ready-s.day<=3){px(g,'#396323',3,-13,2,4);px(g,'#a9cc40',5,-15,4,3);}
        return;
      }
      g.save();g.scale(size,size);
      for(let i=0;i<42;i++){
        const x=Math.round(sway*i/42+Math.sin(i*.22)*1.5),w=i<6?10-i:5;
        px(g,bark,x-w,-i,2*w+1);px(g,'#894427',x-w+1,-i,w+2);px(g,'#d28a3f',x-w+1,-i,2);
        if(i>12)for(const sign of [-1,1]){
          const u=x+sign*(i-12)*.8;px(g,bark,u-2,-i,5,2);px(g,'#ac622e',u-1,-i,2);
        }
      }
      g.translate(sway,0);
      const palette=season(s.day)===3?['#394b44','#4c735b','#75a38f','#aac4a3','#e8f7d5']:
        season(s.day)===2?['#572f24','#874120','#b85820','#e99430','#f5c349']:
        a.kind==='amber_plum'?['#2a3830','#395946','#4b7c47','#73a243','#b7c95b']:
        ['#28351d','#3a5722','#638829','#8cad34','#bfcd59'];
      for(const [x,y,r] of [[-3,-31,17],[14,-35,14],[-16,-37,14],[1,-45,18],[11,-49,12],[-9,-51,13],[0,-57,10]]){
        oval(g,palette[0],x,y,r,r-3);oval(g,palette[1],x,y-1,r-1,r-4);
        oval(g,palette[2],x-1,y-3,r-2,r-6);oval(g,palette[3],x-3,y-5,r-5,Math.max(2,r-9));
        for(let j=0;j<14;j++){
          const u=x+(j*7%17-8)*r/12,v=y+(j*11%13-6)*r/13-1;
          px(g,palette[j%4===0?4:v<y?3:1],u,v,3,2);
          if(j%4===0)px(g,palette[4],u+2,v-1,2);
        }
      }
      g.restore();
    }
    if(phase!=='adult'){
      if(forest().nights(a.planted)<7)forest().spark(g,t,a.x,-58*size);
      return;
    }
    if(!a.fruit&&season(s.day)===catalog[a.kind].season){
      for(const [x,y] of [[-14,-34],[10,-42],[2,-26],[-3,-49],[18,-31]]){
        px(g,'#ffbd9f',x-2+sway,y-1,5,3);px(g,cream,x-1+sway,y-2,3,5);px(g,honey,x+sway,y);
      }
    }
    for(const [x,y] of [[-15,-31],[11,-39],[4,-23]].slice(0,a.fruit))fruit(g,a.kind,x+sway,y);
    if(shake)for(let j=0;j<9;j++){
      const u=(elapsed/.7+j*.1)%1;
      px(g,j%2?'#bfcd59':'#78952a',Math.sin(j*5)*20+sway,-31+32*u,3,2);
    }
  }
  function drawTrees(g,s,t,map){
    const v=s.village;
    for(const a of Object.values(v.fruitTrees||{}).filter(a=>a.area===map).sort((a,b)=>a.y-b.y)){
      if(a.native&&state(a,s.day)!=='adult')continue;
      g.save();g.translate(a.x,a.y);tree(g,a,s,t);g.restore();
    }
    const drop=falls.get(v);
    if(drop&&drop.area===map){
      const u=Math.max(0,(t-drop.start-.41)/.53);
      if(t-drop.start>=forest().fallDuration)falls.delete(v);
      else if(u<1){g.save();g.translate(drop.x,drop.y);g.rotate(drop.dir*u*u*1.55);
        g.globalAlpha*=Math.min(1,4*(1-u));tree(g,drop,s,t,true);g.restore();}
      if(u>.93){
        g.save();g.translate(drop.x,drop.y);
        forest().timber(g,{dir:drop.dir,count:4},t-drop.start-.91,s.x*1500-drop.x,s.y*1000-drop.y-10);
        g.restore();
      }
    }
  }
  function drawFarm(g,s,t){drawTrees(g,s,t,'farm');}
  function drawSouth(g,s,t){
    const v=s.village,list=hives(v);
    drawTrees(g,s,t,'south');
    if(!list.length)return;
    const assigned=flowers(v,s.day);
    const closest=list.filter(l=>near(s,l.door.x,l.door.y)).sort((a,b)=>
      Math.abs(a.door.x-s.x*1500)-Math.abs(b.door.x-s.x*1500))[0];
    if(closest){
      const o=valley().point(closest.c,closest.r);
      g.save();g.strokeStyle='#fff0a699';g.lineWidth=1;g.setLineDash([4,4]);
      g.strokeRect(o.x-112,o.y-84,224,168);
      const flower=assigned.get(closest.id);
      if(flower){g.strokeStyle=cream;g.strokeRect(flower.x-15,flower.y-11,30,22);}
      g.restore();
    }
    for(const l of list){
      const o=valley().point(l.c,l.r),job=v.stationJobs[l.id+':0'],flower=assigned.get(l.id);
      const dx=flower?flower.x-o.x:9,dy=flower?flower.y-o.y:-7;
      g.save();g.translate(o.x,o.y);
      oval(g,'#30281c66',0,6,14,4);
      for(const side of [-1,1])px(g,bark,side*8-1,1,3,8);
      px(g,bark,-11,-15,23,20);
      for(let i=0;i<3;i++){
        px(g,'#ae5c22',-10,-14+i*6,21,5);px(g,'#eca632',-10,-14+i*6,17,5);
        px(g,'#ffdf74',-10,-14+i*6,17);px(g,bark,-2,-12+i*6,6,2);
      }
      px(g,'#713820',-12,3,25,3);px(g,cream,-11,3,21);
      for(let j=0;j<9;j++){
        px(g,bark,-5-j,-23+j,11+2*j);px(g,j%3?'#408479':'#28555a',-4-j,-23+j,9+2*j);
        px(g,'#7cc7a1',-4-j,-23+j,3);
      }
      if(job){
        const y=-31+Math.sin(t*4+l.c)*1.4;
        oval(g,bark,0,y,6,6);oval(g,job.output.endsWith('floral')?'#f88a6d':honey,0,y,5,5);
        for(const x of [-3,0,3])px(g,'#a65b1e',x-1,y+(x?1:-1),2,2);px(g,cream,-2,y-4,3);
      }else if(s.hour>=6&&s.hour<18&&season(s.day)!==3&&!['Tempestade','Chuva'].includes(v.weather)){
        for(let j=0;j<3;j++){
          const k=t*1.8+j*2.08+l.c,u=.5+.5*Math.sin(k);
          const x=dx*u+Math.cos(k*3)*5,y=-11+dy*u+Math.sin(4*k)*3;
          px(g,bark,x-2,y,5,3);px(g,honey,x-1,y,1,3);px(g,honey,x+1,y,1,3);
          px(g,'#fffde5',x-1,y-(Math.sin(k*12)>0?2:1),3,2);
        }
      }
      g.restore();
    }
  }
  const api={prepare,valid,actions,info,dawn,closeFlowers,flowers,blocked,occupied,canopy,target,preview,apply,timber,catalog,drawFarm,drawSouth};
  globalThis.PomarRural=api;
  if(typeof module!=='undefined')module.exports=api;
})();
