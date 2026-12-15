/* Endereços de solo em pixels da planta 1500 × 1000. O estado vive na própria campanha. */
(()=>{
  'use strict';
  const south=()=>globalThis.ValeSul||require('./vale-sul.js');
  const visuals=()=>globalThis.FazendaVisual||require('./fazenda-visual.js');
  const trees=()=>globalThis.ArvoresRurais||require('./arvores-rurais.js');
  const grass=()=>globalThis.Pastagem||require('./pastagem.js');
  const village=()=>globalThis.Aldeia||require('./aldeia.js');
  const tools={hoe:'Enxada',seed:'Sementes',water:'Regador',fert:'Adubo',harvest:'Colheita',
    axe:'Machado',shovel:'Pá',sapling:'Muda',fence:'Cerca',grass:'Capim'};
  const zone=(v,i)=>v.plots?.[i]?.zone||(i<10?'initial':
    v.homesBuilt?.filter(id=>id==='greenhouse'||id==='expansion')[Math.floor((i-10)/4)]);
  function migrate(v){
    if(v.landVersion===1||!v.plots)return;
    for(let i=10;i<v.plots.length;i++){
      const p=v.plots[i],where=zone(v,i);
      if(!p.zone&&where){p.zone=where;p.slot=(i-10)%4;}
    }
    v.landVersion=1;
  }
  const grid=(x,y)=>({x:32*Math.round(x/32),y:24*Math.round(y/24)});
  const within=(x,y,l,t,r,b)=>x>=l&&x<=r&&y>=t&&y<=b;
  const strip=(x,y)=>within(x,y,176,468,368,540);
  // Terreno contínuo das clareiras. Reservar as saídas, a ponte e a área das fachadas,
  // mesmo enquanto o lote ainda está vazio.
  const ground=[
    [586,326,862,577],[869,342,1202,525],[393,366,540,506],
    [597,279,721,312],[649,235,715,287],[782,242,838,305],
    [451,536,551,588],[416,584,924,609],[472,773,906,808],
    [409,609,445,712],[211,471,346,534],[1166,406,1218,484]
  ];
  function soil(s,x,y){
    if(s.village.farmArea==='south')return south().open(s,x,y);
    if(within(x,y,653,533,697,577))return false;
    if(strip(x,y))return s.village.homesBuilt.includes('expansion');
    if(!ground.some(b=>within(x,y,...b)))return false;
    if(within(x,y,693,451,735,576)||within(x,y,584,467,838,514)||
      within(x,y,894,340,1201,408)||within(x,y,911,420,1159,493)||
      within(x,y,406,522,440,558)||within(x,y,410,628,454,676))return false;
    return visuals().clearance(x/1500,y/1000,false,visuals().layoutFor(s),s)===true;
  }
  function plotAt(s,x,y,rx=16,ry=12){
    let best=-1,d=Infinity;
    for(let i=0;i<s.village.plots.length;i++){
      const p=visuals().location(i,s);
      if(!p||(zone(s.village,i)==='greenhouse')!==(visuals().room(s)==='greenhouse'))continue;
      const dx=Math.abs(x-p.x*1500),dy=Math.abs(y-p.y*1000);
      if(dx<=rx&&dy<=ry&&dx*dx+dy*dy<d){best=i;d=dx*dx+dy*dy;}
    }
    return best;
  }
  function cursor(s,tool,x,y){
    const indoor=visuals().room(s)==='greenhouse';
    const fruit=!indoor&&globalThis.PomarRural?.target(s,x,y);
    if(fruit&&['harvest','axe','shovel'].includes(tool))return {x:fruit.x,y:fruit.y};
    const index=plotAt(s,x,y,17,13);
    if(index>=0&&!['fence','grass','axe'].includes(tool)){
      const p=visuals().location(index,s);
      return {x:Math.round(p.x*1500),y:Math.round(p.y*1000)};
    }
    if(indoor)return grid(x,y);
    if(s.village.farmArea==='south')return south().grid(x,y);
    if(tool==='axe'||tool==='shovel'){
      const tree=trees().target(s,x,y,tool);
      if(tree)return {x:tree.x,y:tree.y};
    }
    return grid(x,y);
  }
  function free(s,x,y){
    if(s.village.inGreenhouse)return false;
    if(globalThis.AgriculturaLunar?.occupied(s.village,x,y))return false;
    if(globalThis.PaisagismoRural?.occupied(s.village,x,y))return false;
    if(globalThis.PomarRural?.occupied(s.village,x,y)||s.village.scarecrows?.some(c=>c.area===s.village.farmArea&&c.x===x&&c.y===y))return false;
    if(globalThis.IrrigacaoRural?.occupied(s,x,y))return false;
    if(s.village.farmArea==='south')return soil(s,x,y)&&plotAt(s,x,y,29,20)<0;
    if(!soil(s,x,y)||grass().contains(s,x,y)||plotAt(s,x,y,29,20)>=0)return false;
    const pieces=globalThis.FazendaComponentes||require('./fazenda-componentes.js');
    return !pieces.catalogo.some(p=>p.tipo!=='arvore'&&p.tipo!=='toco'&&!pieces.removida(p.id)&&
      Math.abs(p.x+p.cx-x)<16+(p.rx||0)&&Math.abs(p.pe-y)<11+(p.ry||0));
  }
  function openSoil(s,x,y){
    return free(s,x,y)&&(s.village.farmArea==='south'||!trees().occupied(s,x,y));
  }
  function preview(s,tool,x,y,item=''){
    const v=s.village,wood=s.bag.item_material_wood||0;
    const reject=reason=>({reason,detail:'',x,y,tool});
    const room=visuals().room(s);
    if(!Object.hasOwn(tools,tool)||s.scene!=='farm'||v.anexo||room&&room!=='greenhouse')return reject('Use no exterior da fazenda.');
    if(!Number.isFinite(x)||!Number.isFinite(y)||!within(x,y,0,0,1500,1000))return reject('Fora da propriedade.');
    const reach=Math.hypot(x-s.x*1500,y-s.y*1000);
    if(reach>50)return reject('Aproxime-se do alvo.');
    const fruit=room!=='greenhouse'&&globalThis.PomarRural?.preview(s,tool,x,y,item);
    if(fruit)return fruit;
    const index=plotAt(s,x,y,1,1),existing=v.plots[index];
    if(room==='greenhouse'&&(!existing||!['hoe','water','harvest','seed','fert','shovel'].includes(tool)))
      return reject('Mire em um canteiro da estufa.');
    const valley=v.farmArea==='south';
    const onGrid=valley?x%32===16&&y%24===12:x%32===0&&y%24===0;
    if(valley&&(!onGrid||x>=1024||y>=576))return reject('Fora da grade do sul.');
    if(valley&&tool==='grass')return south().field(s,x,y);
    if(valley&&tool==='axe'){
      const result=south().chop(s,x,y);
      return !result.reason&&result.energy>s.energy?reject('Sem vigor.'):result;
    }
    if(valley&&['sapling','fence'].includes(tool))return reject('Use esta ferramenta na sede.');
    const tree=!valley&&(tool==='axe'||(tool==='shovel'&&!existing))?trees().target(s,x,y,tool):null;
    let q;
    if(tree&&tree.x===x&&tree.y===y){
      q=trees().preview(s,tool,x,y,()=>false);
      if(!q.reason&&tool==='axe'){
        const level=v.tools?.axe||0;
        q.energy=(globalThis.FerramentasRurais||require('./ferramentas-rurais.js')).catalog[level].vigor;
        if((globalThis.Mochila||require('./mochila.js')).roomFor(s,'item_material_wood')<4){
          const limit=(globalThis.BauPilhas||require('./bau-pilhas.js')).capacity(s);
          if(level!==4||!v.chest.item_material_wood&&Object.keys(v.chest).length>=limit)
            return reject('Mochila cheia. Libere espaço para 4 madeiras.');
          q.toChest=true;q.detail+=' · enviar ao baú';
        }
      }
    }else if(tool==='axe')return reject('Mire na base de uma árvore.');
    else if(existing){
      if(tool==='shovel'){
        if(existing.seed)return reject('Colha antes de desfazer o sulco.');
        if(!existing.tilled)return reject('O chão já está livre.');
        q={detail:'Desfazer sulco',energy:2,remove:true};
      }else{
        const action=tool==='hoe'?'till':tool==='seed'?'seed:'+item:
          tool==='fert'&&item==='fertilizer_improved'?'fert-improved':tool;
        if(!['hoe','seed','water','harvest','fert'].includes(tool))return reject('Canteiro ocupado.');
        if(tool==='seed'&&!/^item_seed_[a-z_]+$/.test(item))return reject('Selecione sementes na barra.');
        const option=village().plotChoice(s,index,action);
        if(!option)return reject(existing.seed?'Cultura em crescimento.':existing.tilled?'Escolha uma semente.':'Prepare com a enxada.');
        if(option.disabled)return reject(option.disabled);
        q={detail:option.label,action,energy:option.energy||0};
      }
    }else{
      if(!onGrid)return reject('Selecione uma célula.');
      if(!valley&&strip(x,y)&&!v.homesBuilt.includes('expansion'))return reject('Requer expansão do terreno.');
      if(tool==='fence'||tool==='grass'){
        q=grass().preview(s,tool,x,y,(a,b)=>free(s,a,b)&&!trees().occupied(s,a,b));
      }else if(tool==='hoe'||tool==='sapling'){
        if(!openSoil(s,x,y))return reject('Espaço reservado ou ocupado.');
        if(tool==='sapling'){
          if(reach<17||within(x,y,400,520,588,720)||within(x,y,440,572,936,610)||
            within(x,y,870,325,1220,540)||within(x,y,240,515,304,550))return reject('Deixe a passagem livre.');
          q=trees().preview(s,tool,x,y,(a,b)=>free(s,a,b));
        }else q={detail:'Abrir sulco',energy:village().plotEnergy(s,3),create:true};
      }else return reject(tool==='shovel'?'Mire num toco ou sulco vazio.':'Prepare a terra com a enxada.');
    }
    if(q.reason)return reject(q.reason);
    if(s.energy<(q.energy||0))return reject('Vigor insuficiente.');
    if(s.gold<(q.gold||0))return reject('Faltam moedas para a muda.');
    if(wood<(q.wood||0))return reject('São necessárias '+q.wood+' madeiras.');
    return {...q,reason:'',index,tool,item,x,y};
  }
  function apply(s,parts,plot,list,addWood){
    const [,,tool,px,py,item]=parts,x=Number(px),y=Number(py),v=s.village;
    const q=preview(s,tool,x,y,item);
    if(q.reason)return q.reason;
    if(tool==='axe')globalThis.AgriculturaLunar?.bonusAxe(s);
    if(q.orchard)return PomarRural.apply(s,q);
    if(q.action){
      v.index=q.index;
      return list(s,'plots').find(a=>a.id==='v:plots:'+q.action).run();
    }
    s.energy-=q.energy||0;s.gold-=q.gold||0;
    if(q.field||q.log!=null)return south().apply(s,q,addWood);
    if(q.wood)addWood(-q.wood);
    if(q.create){
      v.index=v.plots.length;
      v.plots.push({...plot(),zone:'free',...(v.farmArea==='south'?{area:'south'}:{}),x,y,tilled:true,watered:['Chuva','Tempestade'].includes(v.weather)});
      return 'Terra preparada.';
    }
    if(q.remove){
      if(v.plots[q.index].zone==='free')v.plots.splice(q.index,1);
      else v.plots[q.index].tilled=false;
      v.index=Math.min(q.index,v.plots.length-1);
      return 'Sulco desfeito.';
    }
    if(tool==='fence'||tool==='grass')return grass().apply(s,tool,x,y);
    if(q.toChest)return trees().apply(s,tool,x,y,n=>{
      v.chest.item_material_wood=(v.chest.item_material_wood||0)+n;
      (globalThis.Procedencia||require('./procedencia.js')).changed(v.chest,'item_material_wood');
    });
    return trees().apply(s,tool,x,y,addWood);
  }
  const api={tools,grid,zone,migrate,strip,soil,openSoil,preview,cursor,apply};
  globalThis.TerrenoLivre=api;
  if(typeof module!=='undefined')module.exports=api;
})();
