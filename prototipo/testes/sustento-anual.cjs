'use strict';
for(const m of ['aldeia','mochila','aventura','marcas','estado','pastagem','fazenda-visual','arvores-rurais','terreno-livre'])require('../'+m);
const temporada=require('./temporada-fazenda.cjs'),livre=require('./temporada-livre.cjs');

// Mesmas duas galinhas, mesmos canteiros e calendário. Só muda a destinação
// do trigo comum antes da remessa. A produção é feita enquanto há colheita.
function aves(estrategia,meta){
 let misturas=0,estoque=0,consumo=0;
 const r=temporada({rota:'coop',dias:112,metaGalinheiro:2,prepararTrato(s,row,act){
   const n=Object.keys(s.village.herd).length;
   if(!n)return;
   consumo+=n;
   for(let i=0;i<4&&misturas<meta&&s.bag.item_crop_wheat&&s.energy>=2;i++){
     const trigo=s.bag.item_crop_wheat;
     act('animals:mix:wheat');
     if((s.bag.item_crop_wheat||0)!==trigo-1)throw Error('Mistura recusada D'+s.day);
     misturas++;
   }
   if((s.bag.item_animal_feed||0)<n&&s.gold>=310)act('animals:supply:50','racao');
 },observar(s){estoque=s.bag.item_animal_feed||0;}});
 const compras=r.diario.flatMap(d=>d.acoes).reduce((n,id)=>n+(id==='v:animals:supply:50'?50:id==='v:animals:feedbag'?5:0),0);
 return {estrategia,ouroInicial:r.diario[0].abertura,ouroFinal:r.ouro,dias:r.diario.length,diasAdocao:r.diario.flatMap(d=>d.eventos.filter(e=>e.startsWith('Adoção')).map(()=>d.dia)),
   ...r.totais,trigoDesviado:misturas,producao:misturas*4,compras,consumo,estoque};
}
function vacas(rota){
 const r=livre(temporada,rota,112);
 return {rota,ouroFinal:r.ouro,...r.totais,...r.resumo};
}
// Controle isolado por espécie, sem obra, bônus de qualidade ou remessas.
// O fechamento real aplica maturação, tempestades e repouso de inverno.
function margens(){
 const s=Estado.novo(),herd=s.village.herd,db=AldeiaDados;
 for(const id of Object.keys(db.animals))herd[id]={fed:0,growing:Aldeia.growingDays[id]};
 for(let i=0;i<112;i++){
   for(const p of Object.values(herd))p.fed=s.day;
   Estado.dispatch(s,'v:bed:sleep');
 }
 return Object.entries(herd).map(([id,p])=>{
   const a=db.animals[id],adocao=db.items[a.purchase].value,base=p.stock*db.items[a.product].value;
   const racao=Pastagem.rations(id)*112*ReservaFeno.prices[1];
   return {id,unidades:p.stock,base,adocao,racao,margem:base-adocao-racao};
 });
}
module.exports=function comparar(){
 const galinhas=[aves('compra',0),aves('mista',25),aves('producao',50)];
 for(const r of galinhas)r.remessaSacrificada=galinhas[0].remessa-r.remessa;
 return {metodo:'Simulação com dispatcher, deslocamentos abreviados, 112 dias, 100 ouro iniciais por partida. Margens isoladas usam estoque a valor base menos adoção e ração avulsa, antes de obras.',galinhas,vacas:['racao','clareiras','pasto'].map(vacas),margens:margens()};
};
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
