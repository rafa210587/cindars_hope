'use strict';

// A função também é enviada por valor ao navegador. Os trajetos são abreviados.
// Seleção de canteiro, espera, estoque, vigor, custos e liquidação usam o dispatcher.
module.exports=function temporada({rota='mista',dias=28,semente='wheat',observar,antes,aposCampo,projetos,pasto,escolherEstufa,metaCeleiro=2,metaGalinheiro=2,prepararTrato,reservarTrato=false}={}){
  const planos={
    base:[],coop:['coop'],barn:['barn'],expansion:['expansion'],kitchen:['expansion','kitchen'],
    pantry:['expansion','kitchen','pantry'],cabras:['barn'],cheese:['barn','cheese'],
    wine:['wine'],greenhouse:['greenhouse'],adega:['expansion','kitchen','wine'],
    mista:['coop','expansion','barn','kitchen','cheese','wine','greenhouse','pantry']
  };
  if(!Object.hasOwn(planos,rota)||!Number.isInteger(dias)||dias<1||dias>224)throw Error('Rota ou horizonte inválido.');
  if(!['wheat','carrot','moonbean','crystal_berry','thandra_wheat'].includes(semente))throw Error('Semente de Semeio desconhecida.');
  const s=Estado.novo(),v=s.village,plano=projetos||planos[rota],diario=[],obras={},totais={custos:0,remessa:0,sementes:0,construcoes:0,racao:0,adocoes:0,vigor:0};
  // Mesma semente de mundo para comparar danos de Nyx entre estratégias.
  if(s.adv)s.adv.world=19;
  const wood='item_material_wood',feed='item_animal_feed',grape='item_crop_brigandini_grape';
  const byId=id=>Aldeia.actions(s,id.split(':')[0]).find(a=>a.id==='v:'+id);
  const bag=id=>s.bag[id]||0;
  const herd=()=>Object.keys(v.herd);
  let row;
  function act(id,category){
    const before=s.gold,energy=s.energy,cmd='v:'+id;
    const msg=Estado.dispatch(s,cmd);
    if(msg?.startsWith('Ação indisponível')||msg?.startsWith('Mochila cheia'))throw Error(rota+' D'+row.dia+' '+id+' '+msg);
    row.acoes.push(cmd);
    if(id!=='bed:sleep'){
      const cost=before-s.gold;
      if(cost&&!category)throw Error('Movimento sem categoria em '+id);
      if(category){row.custos+=cost;totais[category]=(totais[category]||0)+cost;}
      row.vigor+=energy-s.energy;
    }
    return msg;
  }
  function available(id){
    const a=byId(id);return !!a&&!a.disabled;
  }
  function seed(kind){
    const item='item_seed_'+kind;
    if(bag(item))return true;
    const special=!['wheat','carrot'].includes(kind);
    const shop=special?'shop_seeds_tools':'shop_general_store';
    s.scene='town';
    // Acordar entre 6h e 8h exige esperar de uma a três horas pela loja.
    for(let n=0;s.hour<9&&n<3;n++)act('market:wait');
    if(v.shop!==shop){act('market:choose');act('market:shop:'+shop);}
    const buy='market:'+(special?'seed':'buy')+':'+item;
    if(available(buy))act(buy,'sementes');
    s.scene='farm';
    return !!bag(item);
  }
  function field(){
    const reserva=reservarTrato?herd().length*3:0;
    const cal=Aldeia.calendar(s),extra=v.homesBuilt.filter(id=>id==='greenhouse'||id==='expansion');
    for(let i=0;i<v.plots.length;i++){
      if(v.index!==i)throw Error('Canteiro inesperado '+v.index);
      const p=v.plots[i],inside=p.zone?p.zone==='greenhouse':i>=10&&extra[Math.floor((i-10)/4)]==='greenhouse';
      if(p.seed&&p.age>=Aldeia.cropDays(p.seed)&&s.energy-reserva>=2&&(p.seed!=='item_seed_lunar_orchid'||p.bloom)){
        const item='item_crop_'+p.seed.slice('item_seed_'.length),before=bag(item);
        act('plots:harvest');
        row.colheita[item]=(row.colheita[item]||0)+bag(item)-before;
      }
      if(!p.seed&&s.energy-reserva>=(p.tilled?4:7)){
        // Reservar seis canteiros para a vindima de Brasa e Véu.
        const kind=inside&&escolherEstufa?escolherEstufa(s,p,row,act):
          cal.season==='Semeio'?(bag('item_seed_carrot')?'carrot':bag('item_seed_wheat')?'wheat':semente):
          inside&&cal.season==='Gelo'?'wheat':
          ['Brasa','Véu'].includes(cal.season)&&(i<6||inside)?'brigandini_grape':
          cal.season==='Gelo'?null:cal.season==='Véu'||bag('item_seed_carrot')?'carrot':'wheat';
        if(kind&&(inside||cal.day+Aldeia.cropDays('item_seed_'+kind)<=28)&&seed(kind)){
          if(!p.tilled)act('plots:till');
          act('plots:seed:item_seed_'+kind);
          if(!p.seed)throw Error('Falha ao plantar '+kind);
        }
      }
      if(p.seed&&!p.watered&&(inside||cal.season!=='Gelo')&&s.energy-reserva>=2&&!(p.seed==='item_seed_lunar_orchid'&&p.age>=6)){
        if(!v.water){
          const x=s.x,y=s.y,plot=globalThis.FazendaVisual?.location(i,s);
          s.x=.663;s.y=.646;
          try{
            act('water:fill');
            if(!v.water)throw Error('Recarga recusada no píer no dia '+s.day);
            // Limite inferior, ida e volta em linha reta, sem simular tempo de caminhada.
            if(plot&&!inside)row.distanciaMinimaPier+=Math.round(2*Math.hypot((s.x-plot.x)*1500,(s.y-plot.y)*1000));
          }finally{s.x=x;s.y=y;}
        }
        act('plots:water');
      }
      act('plots:next');
    }
  }
  function animals(){
    for(const key of herd())if(v.herd[key].stock)act('animals:collect:'+key);
    for(const [house,species,count] of [['coop','chicken',metaGalinheiro],['barn',rota==='barn'?'cow':'goat',metaCeleiro]]){
      if(!v.homesBuilt.includes(house))continue;
      const id='animal_'+species,buy='animals:buy:'+id;
      const missing=count-herd().filter(k=>k.split('#')[0]===id).length;
      for(let n=0;n<missing;n++){
        // Duas vacas podem consumir seis rações/dia entre duas remessas.
        const reserva=species==='cow'?120:65;
        if(s.gold<AldeiaDados.items[AldeiaDados.animals[id].purchase].value+reserva||!available(buy))break;
        act(buy,'adocoes');row.eventos.push('Adoção '+species);
      }
    }
    prepararTrato?.(s,row,act);
    for(const key of herd()){
      if(pasto?.(s,key))continue;
      if(bag(feed)<Pastagem.rations(key))act('animals:feedbag','racao');
      act('animals:feed:'+key);
      if(v.herd[key].fed!==s.day)throw Error('D'+s.day+' · '+key+' · '+(byId('animals:feed:'+key)?.disabled||'Falha no trato'));
    }
  }
  function build(){
    if(v.construction)return;
    const id=plano.find(k=>!v.homesBuilt.includes(k));if(!id)return;
    const b=Aldeia.blueprint[id];
    while(bag(wood)<b.wood&&s.energy>=6&&available('forest:tree'))act('forest:tree');
    while(bag(wood)<b.wood&&s.energy>=4&&available('forest:wood'))act('forest:wood');
    if(s.gold>=b.gold+65&&available('buildings:'+id)){
      act('buildings:'+id,'construcoes');
      obras[id]={inicio:s.day,entrega:v.construction.ready};row.eventos.push('Obra '+id);
    }
  }
  function production(){
    if(v.homesBuilt.includes('kitchen')){
      if(v.station!==3)act('workshop:station:3');
      const reserve=v.homesBuilt.includes('wine')?(v.process.wine?5:10):0;
      for(const [recipe,n] of [['recipe_bread',Math.floor(bag('item_crop_wheat')/2)],
        ['recipe_thandra_loaf',Math.floor(bag('item_crop_thandra_wheat')/3)],['recipe_grape_juice',bag(grape)-reserve]]){
        if(n<=0)continue;
        const q=Aldeia.reviewCraft(s,'workshop',recipe,n);
        if(!q?.token)throw Error(recipe+' '+q?.blocked);
        act('workshop:batch:'+q.token);
        act('workshop:collect:'+v.jobs[0].key);
      }
    }
    for(const id of ['cheese','wine']){
      if(!v.homesBuilt.includes(id))continue;
      if(v.process[id]?.ready<=s.day)act('workshop:finish:'+id);
      if(!v.process[id]&&available('workshop:process:'+id))act('workshop:process:'+id);
    }
    for(const item of Object.keys(s.bag)){
      if(!/^(item_crop_|item_consumable_food_|item_animal_(egg|cow_milk|goat_milk|wool))/.test(item))continue;
      const keep=item===grape&&v.homesBuilt.includes('wine')?Math.min(5,bag(item)):
        item.startsWith('item_animal_goat_milk')&&v.homesBuilt.includes('cheese')?Math.min(1,bag(item)):0;
      const n=bag(item)-keep;if(!n)continue;
      const q=Aldeia.shipmentQuote(s,item,n);if(!q)throw Error('Remessa inválida '+item);
      act('shipping:put:'+item+':'+n+':'+q.token);
      if(bag(item)!==keep)throw Error('Remessa incompleta '+item);
    }
  }
  for(let day=1;day<=dias;day++){
    row={dia:s.day,estacao:Aldeia.calendar(s).season,clima:v.weather,abertura:s.gold,custos:0,vigor:0,
      horaInicial:s.hour,distanciaMinimaPier:0,colheita:{},eventos:[],acoes:[]};
    antes?.(s,row,act);
    field();animals();build();aposCampo?.(s,row,act);production();
    row.envio={...v.shipment};row.madeira=bag(wood);row.rebanho=herd().length;
    const obra=v.construction?.id;
    row.horaDeDormir=s.hour;
    act('bed:sleep');row.remessa=v.lastReceipt;row.fechamento=s.gold;
    if(obra&&!v.construction)row.eventos.push('Entrega D'+s.day+' '+obra);
    if(s.day!==day+1||row.abertura-row.custos+row.remessa!==s.gold)throw Error('Caixa divergente no dia '+day);
    for(const key of ['custos','remessa','vigor'])totais[key]+=row[key];
    diario.push(row);
    observar?.(s,row);
  }
  return {rota,dias,semente,diario,ouro:s.gold,dia:s.day,estacao:Aldeia.calendar(s).season,obras,animais:herd(),totais};
};

if(require.main===module){
  for(const mod of ['aldeia','mochila','aventura','marcas','estado'])require('../'+mod);
  const [rota='mista',dias='28',semente='wheat']=process.argv.slice(2);
  console.log(JSON.stringify(module.exports({rota,dias:Number(dias),semente}),null,2));
}
