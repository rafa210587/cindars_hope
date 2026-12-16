'use strict';
// Só os botões executam as ações. O save serve para observar saldos e inventário.
function play(day,control,pasture,self,invest,rest=false){
  const {frame,walk,push,button,el}=yearTest;
  const read=()=>JSON.parse(localStorage.getItem('cindars-hope.web.v1.campanha'));
  const labels=()=>[...el('panelBody').querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.firstChild?.textContent.trim());
  const route=[];
  const go=n=>route.push([n,walk(n,260,day>112&&n==='Mercado'?0:2)]);
  function cross(dest){
    if(!el('shade').hidden)el('close').click();
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'m',code:'KeyM',bubbles:true}));
    push(dest==='town'?'Estrada de Cindar’s Hope':'Estrada da fazenda');
    let i=0;while(read().scene!==dest&&i++<400)frame();
    if(i>400)throw Error('Portão '+dest+' '+document.body.innerText.slice(-300));
    route.push([dest,i]);
  }
  const start=read(),local=(day-1)%28+1,season=Math.floor((day-1)/28)%4;
  const r={day,start:start.gold,route,weather:start.village.weather,cost:{},sales:{},units:{},planted:[],water:0,harvest:0,min:100,spent:0,feed:{},herd:{},issues:[]};
  if(start.day!==day)throw Error('Calendário divergente');
  const sample=()=>{const e=+el('meter-energy').children[1].textContent;r.min=Math.min(r.min,e);return e;};
  const act=(n,category,optional=false)=>{
    const before=read(),e=sample();
    const b=button(n);
    if(optional&&(!b||b.classList.contains('blocked')||b.getAttribute('aria-disabled')==='true'))return false;
    if(!push(n,optional))return false;
    const delta=before.gold-read().gold;
    if(delta)r.cost[category]=(r.cost[category]||0)+delta;
    r.spent+=Math.max(0,e-sample());return true;
  };
  const bag=k=>read().bag[k]||0,wood='item_material_wood',feed='item_animal_feed';
  const homes=()=>read().village.homesBuilt;
  const herd=()=>Object.keys(read().village.herd);
  const own=!!pasture;
  if(own){
    r.mix={};r.grazing=[];r.grass=start.village.paddock?.grass?.length||0;
  }
  const ops=invest?.({start,day,read,el,frame,go,act,r,labels,push,sample,bag,herd,homes});
  if(invest?day<=112||day%7===1:day<=(own?24:17)||day%4===1){
    go('Bosque');
    if(day<=112&&(invest||day<=(own?24:16)))for(let i=0;i<2;i++)act('Cortar lenha',null,true);
    for(let i=0;day<=112&&i<(day<12?7:3)&&sample()>=42;i++)if(!act('Recolher fibras',null,true))break;
  }
  if(own&&(day===3||homes().includes('expansion')&&r.grass<12&&day%4===3&&day<45)){
    pasture({go,el,read,r,frame,sample});
  }
  ops?.start();
  const builds=[['coop','Galinheiro',250,12],['expansion','Expansão do terreno',400,16],['barn','Celeiro',650,24]];
  const build=builds.find(([k])=>!homes().includes(k));
  if(build&&!read().village.construction&&bag(wood)>=build[3]&&read().gold>=build[2]+(herd().length?95:25)){
    go('Construções');act('Construir · '+build[1],build[0]);
  }
  ops?.buy();
  if(homes().includes('coop')){
    go('Criação de animais');
    const orders=[['Galinha','chicken',80],['Vaca','cow',260],['Cabra','goat',180],['Ovelha','sheep',180]];
    for(const [name,k,price] of orders){
      const count=herd().filter(id=>id.split('#')[0]==='animal_'+k).length;
      if(count>=(k==='chicken'?4:2)||read().gold<price+Math.max(45,herd().length*18))continue;
      act('Adotar · '+name,'adopt_'+k,true);
    }
    ops?.supply();
    const grazing=own?Pastagem.meals(read(),day):new Map();
    for(const id of herd()){
      const k=id.split('#')[0].slice(7),name=read().village.herd[id].name;
      const n=ReservaFeno.quantity(id);
      if(ops?.auto(k))r.automatic.push(id);
      else if(grazing.has(id)){
        r.grazing.push(id);
      }else{
      while(bag(feed)<n){
        if(own){
          const mix=['wheat','carrot','frost_turnip'].find(k=>bag('item_crop_'+k));
          if(mix){
            const prev=bag(feed),name=labels().find(n=>n.startsWith('Preparar ')&&n.endsWith('· '+Aldeia.label('item_crop_'+mix)));
            if(!name||!act(name,null,true)||bag(feed)<=prev)throw Error('Mistura '+mix+' '+labels().filter(n=>n.startsWith('Preparar ')));
            r.mix[mix]=(r.mix[mix]||0)+1;r.produced=(r.produced||0)+bag(feed)-prev;
            continue;
          }
        }
        if(self)throw Error('Faltou alimento caseiro D'+day+' '+id+' '+bag(feed));
        const gold=read().gold;
        const qty=own?(gold>=25?5:1):gold>=260&&day<110?50:gold>=140&&day<112?25:gold>=25?5:1;
        if(!act(qty===1?'Ração avulsa':qty===5?'Comprar ração':'Fardo · '+qty+' rações','feed',true))throw Error('Falta de ração '+gold+' '+labels());
        r.bought=(r.bought||0)+qty;
      }
      const beforeFeed=sample();act('Alimentar · '+name);
      if(beforeFeed-sample()!==1)throw Error('Vigor do trato '+id);
      if(read().village.herd[id].fed!==day)throw Error('Fome '+id);
      r.feed[k]=(r.feed[k]||0)+n;
      }
      r.herd[k]=(r.herd[k]||0)+1;
      const collect=labels().find(n=>n.startsWith(name+' · recolher '));
      if(collect)act(collect,null,true);
    }
  }
  const stock=()=>Object.entries(read().bag).filter(([k])=>k.startsWith('item_seed_')).reduce((t,[k,n])=>t+n,0);
  const shopping=ops?.shop()|| (own?([1,6,10,14,18,22,29,30,34,38,42,46,50,54,57,59,63,67,71,75,79,85,89,94,99,104].includes(day)):[1,6,13,20,29,57,85,94,101].includes(day)||!control&&season===1&&local<=18&&start.village.plots.filter(p=>p.seed).length<10&&read().gold>=350);
  if(shopping&&read().gold>=25){
    cross('town');go('Mercado');
    for(let i=0;i<4&&read().hour<10;i++)push('Aguardar 1 hora',true);
    const special=day>112?season!==3:own?(!self&&day===14||[29,57].includes(day)):day!==1&&season!==3;
    const shop=special?'shop_seeds_tools':'shop_general_store';
    if(read().village.shop!==shop){
      push('Escolher comerciante');push(special?'Banca de sementes e utensílios':'Banca de mantimentos');
    }
    const list=own?(!self&&day===14?[['moonbean',9],['crystal_berry',3]]:day===29?[['brigandini_grape',self?5:6],['sunpepper',self?1:2]]:day===57?[['vale_pumpkin',4],['moonbean',6]]:season===0?[['wheat',10],['carrot',day===1?4:8]]:season===1?[['wheat',10]]:season===2?[['carrot',8]]:[['frost_turnip',12],['ember_berry',day===85?3:0]]):day===1?[['wheat',10],['carrot',4]]:season===0?[['moonbean',12],['crystal_berry',5],['thandra_wheat',day===13?4:0]]:season===1?[['brigandini_grape',8],['sunpepper',6]]:season===2?[['vale_pumpkin',5],['moonbean',12]]:[['ember_berry',day===85?5:0],['winter_leek',10],['snow_radish',12]];
    const order=ops?.seeds(list)||list;
    for(const [key,count] of order){
      const id='item_seed_'+key;
      for(let j=0;j<count&&read().gold>(self?10:herd().length?80:6);j++){
        const card=document.querySelector('[data-pair-item="'+id+'"]');
        if(!card)break;
        card.click();
        const b=document.querySelector('[data-shop-buy$=":'+id+'"]');
        if(!b||b.disabled)break;
        const prev=read().gold;b.click();const cost=prev-read().gold;
        if(!cost)break;r.cost[key]=(r.cost[key]||0)+cost;
      }
    }
    if(!Object.keys(r.cost).some(k=>order.some(([id])=>k===id)))r.issues.push('sem sementes '+read().village.shop+' '+stock());
    cross('farm');
  }
  ops?.install();
  const fill=()=>{
    if(ops&&read().village.inGreenhouse){
      push('Buscar água · Reservatório');
      let i=0;while(el('shade').hidden&&i++<100)frame();
      route.push(['Reservatório',i]);
      act('Encher o regador');r.refills=(r.refills||0)+1;go('Canteiros');return;
    }
    go('Pesca');act('Encher o regador');r.refills=(r.refills||0)+1;go('Canteiros');};
  go('Canteiros');
  const count=read().village.plots.length,first=read().village.index;
  for(let i=0;i<count;i++){
    if(i){
      push('Próximo canteiro');
      let t=0;while(el('shade').hidden&&t++<180)frame();
      if(t>180)throw Error('Canteiros '+i);
      route.push(['Próximo canteiro',t]);
    }
    const v=read().village,p=v.plots[v.index];
    ops?.visit?.(p);
    if(v.index!==(first+i)%count)throw Error('Índice '+v.index+' esperado '+((first+i)%count)+' '+JSON.stringify(r.strokes));
    act('Remover planta dormente',null,true);
    if(p.seed&&p.age>=Aldeia.cropDays(p.seed)){
      if(day>112)r.ripe=(r.ripe||0)+1;
      if(rest&&!r.paused&&sample()<6){
        r.paused=true;
        el('close').click();
        let frames=0;while(frames<120){frame();frames++;}
        route.push(['Pausa na lavoura',frames]);go('Canteiros');
        if(read().village.index!==v.index)throw Error('Desvio após descanso');
      }
      const name=labels().find(k=>k.startsWith('Colher '));
      if(name&&act(name,null,true)&&read().village.plots[v.index].age<p.age){
        r.harvest++;ops?.crop?.(p);
        if(day>112&&p.zone==='greenhouse'){
          const harvested=read().village.plots[v.index];
          if(harvested.seed&&harvested.watered)r.wetHarvest=(r.wetHarvest||0)+1;
        }
      }
    }
    act('Preparar a terra',null,true);
    const rank=k=>own?(/brigandini_grape|ember_berry|sunpepper|crystal_berry/.test(k)?0:/moonbean|vale_pumpkin/.test(k)?1:2):/brigandini_grape|sunpepper|ember_berry|crystal_berry/.test(k)?0:/thandra_wheat|vale_pumpkin/.test(k)?1:2;
    for(const seed of Object.keys(read().bag).filter(k=>k.startsWith('item_seed_')&&(ops&&p.zone==='greenhouse'||local+Aldeia.cropDays(k)<=28)).sort((a,b)=>rank(a)-rank(b))){
      if(!read().village.plots[v.index].seed&&act('Plantar '+Aldeia.label(seed),null,true)&&read().village.plots[v.index].seed===seed){r.planted.push(seed);break;}
    }
    const now=read().village.plots[v.index];
    if(now.seed&&!now.watered&&now.age<Aldeia.cropDays(now.seed)){
      if(!read().village.water)fill();
      if(read().village.index!==v.index)throw Error('Desvio após recarga');
      if(act('Regar',null,true)&&read().village.plots[v.index].watered)r.water++;else r.issues.push('rega '+v.index);
    }
  }
  ops?.extra();
  r.field=read().village.plots.map(p=>p.seed||null);
  r.plots=read().village.plots.filter(p=>p.seed).length;
  r.fieldHour=el('time').textContent;
  go('Caixa de remessas');
  for(const item of [...(el('manifest-item')?.options||[])].map(o=>o.value).filter(k=>/^(item_crop_|item_animal_(egg|cow_milk|goat_milk|wool)|item_material_fiber)/.test(k))){
    if(own&&/^item_crop_(wheat|carrot|frost_turnip)$/.test(item)){
      const reserve=day<5?0:day<18?(self?12:5):day<53?(self?20:16):day<80?(self?36:28):day<103?65:(112-day)*4;
      const available=bag('item_crop_wheat')+bag('item_crop_carrot')+bag('item_crop_frost_turnip');
      if(available-bag(item)<reserve)continue;
    }
    const sel=el('manifest-item'),prior=read();r.units[item]=prior.bag[item];
    sel.value=item;sel.dispatchEvent(new Event('change',{bubbles:true}));
    push('Tudo');push('Confirmar envio');
    if(read().bag[item])throw Error('Remessa '+item);
    r.sales[item]=Aldeia.pendingShipment(read())-Aldeia.pendingShipment(prior);
  }
  go('Descanso');
  r.hour=el('time').textContent;r.energy=sample();r.stock=bag(feed);
  const due=Aldeia.pendingShipment(read());
  const maintenance=Math.min(read().gold+due,ReservaFeno.upkeep(read().village));
  if(maintenance)r.cost.maintenance=maintenance;
  push('Dormir até amanhã');const after=read();r.end=after.gold;
  if(own){
    r.served=after.village.paddock?.served||[];
    if(herd().some(id=>after.village.herd[id].lastMeal!==day))throw Error('Trato incompleto '+day);
    r.food=Object.fromEntries(['wheat','carrot','frost_turnip'].map(k=>[k,bag('item_crop_'+k)]));
  }
  ops?.finish(after);
  r.nyx=after.village.nyx?.last?.day===day?after.village.nyx.last:undefined;
  if(after.day!==day+1||r.start-Object.values(r.cost).reduce((t,n)=>t+n,0)+due!==r.end||herd().length!==Object.values(r.herd).reduce((t,n)=>t+n,0))throw Error('Fechamento '+JSON.stringify(r));
  return r;
}
module.exports=async({evaluate,assert,errors,fs,path,out})=>{
  if(process.env.PROTO_INVESTIR==='1')return require('./ano-obras.cjs').run({evaluate,assert,errors,fs,path,out,play});
  const self=process.env.PROTO_AUTONOMA==='1',own=self||process.env.PROTO_PASTO==='1';
  const pasture=own?require('./ano-pasto.cjs'):null;
  if(own)await evaluate('('+pasture.observe+')()');
  const resume=own?process.env.PROTO_RETOMAR_PASTO==='1':process.env.PROTO_RETOMAR_PLANTIO==='1',control=process.env.PROTO_CONTROLE_PLANTIO==='1';
  const rows=resume?JSON.parse(fs.readFileSync(own?path.join(out,self?'ano-autonoma.json':'ano-pasto.json'):path.resolve(out,'../../.tmp/ano-dias.json'),'utf8')).rows:[];
  if(resume){
    const s=await evaluate("JSON.parse(localStorage.getItem('cindars-hope.web.v1.campanha'))");
    assert.equal(s.gold,rows.at(-1).end);assert.equal(s.day,rows.length+1);
  }
  for(let d=rows.length+1;d<=112;d++){
    const r=await evaluate('('+play+')('+d+','+control+','+(own?pasture.pasture:'null')+','+self+')');
    assert.equal(r.start,rows.at(-1)?.end??100);rows.push(r);
    if(d<6||d%7===0||r.issues.length||Object.keys(r.cost).some(k=>k!=='feed'&&k!=='maintenance'))console.log(d,r.end,r.hour,r.min,r.plots,r.herd,r.cost,r.issues);
    const save=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");
    const temp=path.resolve(out,'../../.tmp');
    fs.mkdirSync(temp,{recursive:true});
    fs.writeFileSync(path.join(temp,self?'ano-autonoma-save.json':own?'ano-pasto-save.json':resume?'ultimo-plantio.json':'ultimo-ano-intensivo.json'),save);
    fs.writeFileSync(path.join(out,self?'ano-autonoma.json':own?'ano-pasto.json':control?'ano-intensivo-ajustado.json':'ano-intensivo-final.json'),JSON.stringify({frameMs:400,rows},null,2)+'\n');
  }
  assert.deepEqual(errors,[]);
  const balance=require('./balanco-intensivo.cjs')(rows);
  if(self)assert.equal(balance.bought,0);
};
module.exports.play=play;
