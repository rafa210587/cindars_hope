'use strict';
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
for (const m of ['aldeia','mochila','aventura','marcas','estado']) require('../../'+m);

const metas = {
  granjeiro: {obra:'coop', objetivo:'Entregar galinheiro'},
  construtor: {obra:'barn', objetivo:'Entregar celeiro'},
  poupador: {alvo:800, objetivo:'Acumular 800 de ouro'},
  longevo: {alvo:Infinity, objetivo:'Completar horizonte com recargas diárias'}
};
const culturas = ['item_seed_wheat','item_seed_carrot'];
const item = AldeiaDados.items.item_seed_wheat;
const original = item.value;
const atingiu = (s,m) => m.obra ? s.village.homesBuilt.includes(m.obra) : s.gold>=m.alvo;
const disponivel = (s,id) => Aldeia.actions(s,id.split(':')[0]).some(a=>a.id==='v:'+id&&!a.disabled);

// Um passo por decisão. O domínio aplica disponibilidade, custos, colheita e prazos.
function decidir(s,meta) {
  const v=s.village, opcoes=[];
  const candidatar=(p,id)=>opcoes.push({p,id});
  const custo=meta.obra ? Aldeia.projectPrice(s,meta.obra) : meta.alvo;
  const madeira=meta.obra ? Aldeia.blueprint[meta.obra].wood : 0;
  const falta=madeira-(s.bag.item_material_wood||0);
  candidatar(0,'bed:sleep');
  if (v.construction) return 'bed:sleep';
  if (meta.obra && disponivel(s,'buildings:'+meta.obra)) candidatar(120,'buildings:'+meta.obra);
  for (const [id,n] of Object.entries(s.bag)) {
    if (!id.startsWith('item_crop_') || !n) continue;
    const q=Aldeia.shipmentQuote(s,id,n);
    if (q) candidatar(110,'shipping:put:'+id+':'+n+':'+q.token);
  }
  if (falta>0) {
    for (const k of ['tree','wood']) if (disponivel(s,'forest:'+k))
      candidatar((s.gold>=custo?95:50)+(k==='tree'?1:0),'forest:'+k);
  }
  if (s.gold+Aldeia.pendingShipment(s)<custo && s.energy>=2) {
    const cal=Aldeia.calendar(s);
    const boas=culturas.filter(id=>cal.day+Aldeia.cropDays(id)<=28 &&
      (cal.season==='Semeio'||cal.season===(id===culturas[0]?'Brasa':'Véu')));
    const estoque=boas.find(id=>s.bag[id]);
    const precisa=v.plots.some(p=>!p.seed) && boas.length && !estoque;
    if (precisa && s.energy>=4) {
      const cena=s.scene;
      s.scene='town';
      const ofertas=Aldeia.actions(s,'market').filter(a=>!a.disabled && boas.includes(a.offer?.item));
      ofertas.sort((a,b)=>a.offer.price-b.offer.price);
      if (ofertas.length) candidatar(55,ofertas[0].id.slice(2));
      else if (s.hour<9 && disponivel(s,'market:wait')) candidatar(54,'market:wait');
      s.scene=cena;
    }
    const alvo=v.plots.map((p,i)=>{
      if (p.seed && p.age>=Aldeia.cropDays(p.seed)) return [100,'plots:harvest',i];
      if (p.seed && !p.watered && !Aldeia.dormant(s,i)) return [80,v.water?'plots:water':'water:fill',i];
      if (!p.seed && estoque && s.energy>=(p.tilled?4:7))
        return [60,p.tilled?'plots:seed:'+estoque:'plots:till',i];
      return [0,null,i];
    }).sort((a,b)=>b[0]-a[0] || (a[2]-v.index+v.plots.length)%v.plots.length-(b[2]-v.index+v.plots.length)%v.plots.length)[0];
    if (alvo[0]) candidatar(alvo[0],alvo[2]===v.index?alvo[1]:'plots:next');
  }
  return opcoes.sort((a,b)=>b.p-a.p)[0].id;
}

function observar(s) {
  const v=s.village;
  return [s.day,s.hour,s.gold,s.energy,s.bag,v.plots,v.water,v.index,v.homesBuilt,v.construction,v.shipment,v.lastReceipt,s.adv.world,v.treeSeed,v.treeHarvest];
}
const assinatura=s=>createHash('sha256').update(JSON.stringify(observar(s))).digest('hex').slice(0,24);

function jogar(config,registro,replay) {
  const {perfil,mundo,variante,limite,preco}=config, meta=metas[perfil];
  const inicio=performance.now(), diario=[], visitas={}, compras={};
  const random=Math.random;
  let rng=mundo;
  Math.random=()=>((rng=(Math.imul(1664525,rng)+1013904223)>>>0)/4294967296);
  item.value=preco;
  try {
    let s=Estado.novo(), bruto, pos=0, pico=0;
    s.adv.world=mundo;
    s.village.treeSeed=mundo;
    const store={getItem:()=>bruto,setItem:(_,x)=>{bruto=x;}};
    const inicial=assinatura(s);
    if (replay) assert.equal(inicial,replay.inicial,'Estado inicial divergente');
    registro.inicial=inicial;
    while (s.day<=limite && !atingiu(s,meta)) {
      const dia=s.day, abertura=s.gold;
      let gasto=0, energia=s.energy;
      for (let passo=0; s.day===dia; passo++) {
        assert.ok(passo<300,'Sem progresso no dia '+dia);
        const comando=replay?replay.passos[pos]?.[0]:decidir(s,meta);
        assert.ok(typeof comando==='string','Replay incompleto no passo '+pos);
        const local=comando.split(':')[0];
        visitas[local]=(visitas[local]||0)+1;
        s.scene=local==='market'?'town':'farm';
        if (local==='water') {s.x=.663;s.y=.646;}
        const antes=s.gold;
        const linha=[comando];
        registro.passos.push(linha);
        const resposta=Estado.dispatch(s,'v:'+comando);
        s.scene='farm';
        assert.ok(s.gold>=0 && s.energy>=0 && Object.values(s.bag).every(n=>Number.isInteger(n)&&n>=0),'Saldo ou bolsa inválidos');
        if (comando.startsWith('market:buy:')) {
          const id=comando.split(':')[2];
          assert.ok(s.gold<antes,'Compra sem débito '+resposta);
          compras[id]=(compras[id]||0)+1;
        }
        if (s.day===dia) {gasto+=antes-s.gold;energia=s.energy;}
        else {
          assert.equal(s.day,dia+1);
          assert.equal(s.gold,abertura-gasto+s.village.lastReceipt,'Caixa dia '+dia);
          const previo=structuredClone(observar(s));
          assert.ok(Estado.salvar(s,'teste',store));
          s=Estado.carregar('teste',store);
          assert.deepEqual(observar(s),previo,'Save divergente dia '+dia);
        }
        linha.push(assinatura(s));
        if (replay) assert.equal(linha[1],replay.passos[pos][1],'Divergência no passo '+pos+' · '+comando);
        pos++;
      }
      pico=Math.max(pico,process.memoryUsage().heapUsed);
      diario.push({dia,ouro:s.gold,energia,receita:s.village.lastReceipt,gasto});
    }
    if (replay) assert.equal(pos,replay.passos.length,'Passos excedentes');
    return {perfil,mundo,variante,preco,objetivo:meta.objetivo,sucesso:perfil==='longevo'?diario.length===limite:atingiu(s,meta),dias:diario.length,
      ouro:s.gold,acoes:pos,ms:Math.round(performance.now()-inicio),heapMB:Math.round(pico/1048576),
      diario,visitas,compras};
  } finally {item.value=original;Math.random=random;}
}
module.exports={metas,jogar,original,decidir};
