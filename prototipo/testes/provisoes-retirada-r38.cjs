'use strict';
const retreat=require('./momento-retirada-r37.cjs');
function organize(s,log,reduced){
 const potion='item_consumable_potion_hp_small';
 const command=id=>log.push(Estado.dispatch(s,id));
 function select(id,n){
  const i=s.pack.findIndex(x=>x?.id===id&&x.n===n);
  if(i<0)throw Error('Pilha esperada ausente: '+id+' × '+n);
  command('pack:select:'+i);
  return i;
 }
 function discard(id,n){
  const i=select(id,n),preview=Mochila.beginDiscard(s,i);
  if(preview?.quantity!==n)throw Error('Confirmação de descarte divergente');
  command('pack:discard:'+preview.token);
 }
 // The source backpack is full. Both conditions release the same slot.
 discard('item_seed_wheat',1);
 if(reduced){
  select(potion,11);command('pack:split');discard(potion,5);
  select(potion,6);command('pack:split');discard(potion,3);
 }
 select(potion,reduced?3:11);
 if(s.bag[potion]!== (reduced?3:11))throw Error('Reserva final divergente.');
}
module.exports=tools=>{
 const mode=process.env.PROTO_PROVISOES_R38;
 const prepareInventory='(s,log)=>('+organize.toString()+')(s,log,'+mode.startsWith('tres')+')';
 const sub='campanha-45-r38/provisoes/esquiva';
 if(mode.includes('preparo'))return retreat(tools,{mode,limit:3,out:sub,prepareInventory,captureBlock:true});
 if(mode.startsWith('cerco-'))return retreat(tools,{mode,limit:3,out:sub,source:sub+'/'+process.env.PROTO_CERCO_R38+'-comum.json',startBlocked:true,escape:mode.startsWith('cerco-esquiva')?heading:null});
 return retreat(tools,{mode,limit:3,out:'campanha-45-r38/provisoes',prepareInventory,restore:mode.includes('recarga')});
};
function heading(){
 const s=w36.s,f=s.adv.visited['188-85'],stairs=PisoCaverna.patamar('ascent');
 const obstacles=f.enemies.filter(e=>e.hp>0&&!e.sealed);
 const dist=(p,e)=>Math.hypot((p.x-e.x)*3072,(p.y-e.y)*2048);
 const candidates=[['a',-1,0],['w',0,-1],['d',1,0],['s',0,1]].map(([key,dx,dy])=>{
  let end=s;
  for(let i=2;i<=54;i+=2){
   const p={x:s.x+dx*i/3072,y:s.y+dy*i/2048};
   if(!PisoCaverna.clear(p.x,p.y,f.nodes))break;
   if(obstacles.every(e=>PisoCaverna.separado(p,e)))end=p;
  }
  const length=dist(s,end),gap=Math.min(...obstacles.map(e=>dist(end,e))),progress=dist(s,stairs)-dist(end,stairs);
  return {key,length,gap,progress,score:length+Math.min(gap,90)+.5*progress};
 });
 return candidates.sort((a,b)=>b.score-a.score)[0];
}
module.exports.heading=heading;
