'use strict';
(()=>{
 const opcoes={
  formato:{redondo:'Redondo',fino:'Oval',largo:'Largo'},
  olhos:{abertos:'Abertos',grandes:'Grandes',estreitos:'Estreitos'},
  sobrancelhas:{finas:'Finas',grossas:'Espessas',inclinadas:'Inclinadas'},
  nariz:{pequeno:'Pequeno',longo:'Comprido',largo:'Largo'},
  boca:{sorriso:'Sorriso',reta:'Reta',aberta:'Aberta'},
  expressao:{natural:'Natural',alegre:'Alegre',seria:'Séria',surpresa:'Surpresa',triste:'Triste'},
  penteado:{curto:'Curto',coque:'Coque',ondas:'Ondulado',topete:'Topete',trancas:'Tranças',raspado:'Raspado'},
  barba:{nenhuma:'Sem barba',cheia:'Cheia',bigode:'Bigode',cavanhaque:'Cavanhaque'},
  acessorio:{nenhum:'Nenhum',oculos:'Óculos de aviador',presilha:'Presilha',capuz:'Capuz',coroa:'Coroa'},
  roupa:{tunica:'Túnica',avental:'Avental',manto:'Manto'}
 };
 const cores=['pele','iris','cabelo','pelo','tecido','manga','calca','bota','detalhe'];
 const flags=['capa','sardas','brincos'];
 const comum={formato:'redondo',olhos:'abertos',sobrancelhas:'finas',nariz:'pequeno',boca:'sorriso',expressao:'natural',
  penteado:'curto',barba:'nenhuma',acessorio:'nenhum',roupa:'tunica',capa:false,sardas:false,brincos:true,
  pele:'#e99b62',iris:'#b96440',cabelo:'#533049',pelo:'#533049',tecido:'#be4631',manga:'#ffbe48',calca:'#2b4150',bota:'#46292a',detalhe:'#ffdc74',piscar:4.1};
 // Modelos de migração das campanhas anteriores ao editor de elenco.
 const modelos=[
  {penteado:'coque',acessorio:'presilha',capa:true},
  {penteado:'ondas',acessorio:'oculos',sardas:true,pele:'#ffba82',cabelo:'#bb4730',pelo:'#bb4730',iris:'#329997',tecido:'#367995',manga:'#ffe3a4',roupa:'avental'},
  {penteado:'topete',sobrancelhas:'grossas',barba:'cheia',brincos:false,pele:'#ac5741',cabelo:'#c1ac9b',pelo:'#c1ac9b',tecido:'#8051a0',manga:'#fde4ac',roupa:'manto'},
  {penteado:'trancas',acessorio:'capuz',pele:'#bb6045',cabelo:'#442336',pelo:'#442336',tecido:'#3a7461',manga:'#fab385'}
 ];
 function criar(nome,i=-1,cor){
  const visual={nome,...comum,...modelos[i%4]};
  if(cor)visual.tecido=cor;
  return visual;
 }
 function validar(a){
  if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).length!==Object.keys(comum).length+1||
    typeof a.nome!=='string'||!a.nome.trim()||a.nome.length>72||/[<>\x00-\x1f]/.test(a.nome)||
    !Number.isFinite(a.piscar)||a.piscar<0||a.piscar>10||(a.piscar>0&&a.piscar<.5)||
    cores.some(k=>typeof a[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(a[k]))||
    flags.some(k=>typeof a[k]!=='boolean')||
    Object.entries(opcoes).some(([k,o])=>typeof a[k]!=='string'||!Object.hasOwn(o,a[k])))
    throw Error('Confira nome, cores, traços e intervalo de piscada do personagem.');
  return a;
 }
 function tabela(t){
  if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).length>300)throw Error('Elenco inválido ou acima de 300 personagens.');
  for(const [id,a] of Object.entries(t)){
   if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,69}$/.test(id)||id in Object.prototype||id==='prototype')throw Error('ID de personagem inválido.');
   validar(a);
  }
 }
 function completar(p){
  p.elenco??={};
  p.elenco.player??=criar(p.protagonista,0,p.identidade?.cor);
  p.mapas.forEach((m,i)=>m.objetos.filter(o=>o.tipo==='pessoa').forEach(o=>p.elenco[o.id]??=criar(o.nome,i)));
  return p;
 }
 function ler(v){
  if(v?.tipo!=='personagem'||v.versao!==1||Object.keys(v).length!==4||!v.medidas)throw Error('Escolha um personagem da versão 1.');
  const E=typeof module==='undefined'?ManequimEngine:require('../manequim');
  return {visual:{...validar(v.visual)},medidas:E.medidas({player:v.medidas},'player')};
 }
 const api={criar,opcoes,validar,tabela,completar,ler};
 if(typeof module==='undefined')globalThis.Personagens=api;else module.exports=api;
})();
