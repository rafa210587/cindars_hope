'use strict';
const {decidir}=require('./agente.cjs');
const F=require('../../equipamento-jogo'), G=require('../../grimorio');

function guardarPresentes(s,log){
  for(const x of Aldeia.actions(s,'chest')){
    if(x.disabled||!/^v:chest:put:item_(gift|dish)_/.test(x.id))continue;
    const {available,token}=x.transfer;
    log(x.id+' · '+Estado.dispatch(s,x.id+':'+available+':'+token));
  }
}


function financiar(s,alvo,log,passeio,umDia=false) {
  const dia=s.day;
  s.scene='farm';s.house=null;
  // A última audiência pode ter deixado o balcão do templo selecionado.
  // Retornar à loja de sementes como na reposição entre expedições.
  if(s.village.shop!=='shop_general_store'||s.village.marketTab!=='buy'){
    log('Retorno ao armazém após '+s.village.shop);
    s.village.shop='shop_general_store';s.village.marketTab='buy';
  }
  // Liberar espaço antes da colheita. Uma ação recusada por lotação
  // restaura o estado inteiro e invalida as referências da expedição.
  if(passeio&&Object.keys(s.bag).length>=25){
    guardarPresentes(s,log);
  }
  let anterior,vezes=0;
  for(let i=0;s.gold<alvo&&s.day-dia<(umDia?1:224)&&i<15000;i++){
    passeio?.();
    const k=decidir(s,{alvo});
    if(k==='water:fill'){s.x=.663;s.y=.646;}
    s.scene=k.startsWith('market:')?'town':'farm';
    const msg=Estado.dispatch(s,'v:'+k);
    s.scene='farm';
    if(!passeio)continue;
    const estado=[s.day,s.hour,s.gold,s.village.index,s.energy,k,msg].join('|');
    vezes=estado===anterior?vezes+1:0;
    anterior=estado;
    if(vezes>=2){
      log('Ação repetida · '+estado);
      throw Error(estado);
    }
    if(/Mochila cheia/i.test(msg))throw Error(k+' '+msg);
  }
  log('Cultivo e remessas · '+(s.day-dia)+' dias · saldo '+s.gold);
  if(s.gold<alvo&&!umDia)throw Error('Financiamento bloqueado');
}
function preparar(s,log,build) {
  const {arma,ramo}=build;
  const a=s.adv,v=s.village;
  const agir=k=>Aventura.act(s,'av:'+k);
  if(s.hour<11)Estado.tempo(s,11-s.hour);
  s.scene='interior';s.house='House_Blacksmith';v.shop='shop_blacksmith';v.marketTab='sell';
  for(const x of Aldeia.actions(s,'market')){
    if(x.disabled||!x.sale||!/^v:market:sell:item_(material|essence|monster)_/.test(x.id))continue;
    if(/stone|ore|crystal/.test(x.id))continue;
    Aldeia.act(s,[x.id,x.sale.available,x.sale.unit,x.sale.shop].join(':'));
  }
  v.marketTab='buy';
  if(!Object.hasOwn(a.durability,arma)){
    for(let i=0;i<5;i++){
      if(Aventura.actions(s,'market').some(x=>x.id==='av:purchase:'+arma&&!x.disabled)){
        log(agir('purchase:'+arma));break;
      }
      agir('armsPage');
    }
  }
  if(Object.hasOwn(a.durability,arma)&&a.right!==arma)log(agir('right:'+arma));
  if(a.right!==arma)throw Error('Não conseguiu equipar '+arma);
  if(ramo==='D'){
    const id='item_ammo_arrow_wood';
    for(let i=0;i<12&&(s.bag[id]||0)<90&&s.gold>=20;i++){
      const antes=s.bag[id],ouro=s.gold;
      Aldeia.act(s,'v:market:buy:'+id);
      if(antes===s.bag[id])break;
      build.municao?.compra(s.bag[id]-(antes||0),ouro-s.gold);
    }
  }
  const pesada='item_armor_heavy_study1';
  if(a.worn?.armor!==pesada && s.gold>=1000){
    if(!s.bag[pesada])F.act(s,'smithBuy:'+pesada);
    if(s.bag[pesada])log(agir('wear:'+pesada));
  }
  if(!a.worn?.armor) {
    const id='item_shop_armor_leather';
    if(!s.bag[id])Aldeia.act(s,'v:market:buy:'+id);
    if(s.bag[id])log(agir('wear:'+id));
  }
  if(a.durability[a.right]<60)agir('repair:'+a.right);
  for(const id of [a.right,a.worn?.armor].filter(Boolean)){
    for(const cmd of [...(id===arma?(ramo==='C'?['focus','leech']:['focus']):[]),...Array(10).fill('plus')]){
      const q=F.quote(s,id,cmd);
      if(q.active||q.disabled||s.gold<q.price+600)continue;
      F.act(s,q.id);
    }
  }
  s.scene='town';s.house=null;v.shop='shop_general_store';
  for(const size of ['medium','small']){
    const id='item_consumable_potion_hp_'+size;
    const meta=a.floor%5===0||a.floor===101?3:1;
    const estoque=build.comportamento?.estoque(a.floor,id,meta)??meta;
    for(let i=0;i<estoque&&(s.bag[id]||0)<estoque&&s.gold>150;i++){
      const n=s.bag[id];
      Aldeia.act(s,'v:market:buy:'+id);
      if(s.bag[id]===n)break;
    }
  }
  s.scene='farm';
}
function treinar(s,{atributos:lista,plano}){
  const a=s.adv;
  for(let n=0;n<100;n++){
    const i=Object.values(a.attributes||{}).reduce((x,y)=>x+y,0);
    if(!Aventura.act(s,'av:attribute:'+lista[i%lista.length]).includes('+1'))break;
  }
  for(const id of plano){
    if(!a.points)break;
    const r=G.rank(a,id);
    if(!G.check(a,G.catalog[id]))Aventura.act(s,'av:grim:'+id+':'+r);
  }
}
module.exports={guardarPresentes,financiar,preparar,treinar};
