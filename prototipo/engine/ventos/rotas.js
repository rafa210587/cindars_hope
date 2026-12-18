'use strict';
(()=>{
 const node=typeof module!=='undefined';
 const M=node?require('./motor'):MotorRotas;
 const A=node?require('../lab/estudio/arquivo'):Arquivo;
 const P=node?require('../formato'):FormatoVaalara;
 function validar(p){
   P.seguro(p);
   if(p.versao!==11||typeof p.id!=='string'||!/^[a-zA-Z0-9_-]{1,70}$/.test(p.id))throw Error('Escolha uma campanha de rotas da versão 11.');
   M.validar(p);return p;
 }
 function retomar(p,comandos){
   if(!Array.isArray(comandos)||comandos.length>150000)throw Error('Histórico incompatível.');
   return M.retomar(p,comandos);
 }

 function partida(p,storage,notificar,espaco=1){
   if(!Number.isInteger(espaco)||espaco<1||espaco>(p.gravacao50?.espacos??1))throw Error('Espaço inválido.');
   // A biblioteca visual não altera os comandos de uma partida V11.
   const {elenco,mundo20,poses20,painel20,artes30,telas30,biblioteca30,imagens50,atlas50,chao53,pecas53,cultivo53,efeitos50,gravacao50,...anterior}=p;
   // A assinatura identifica as regras. O replay usa o projeto completo, inclusive inventário.
   for(const [chave,api] of [['voo20','Voo20'],['regras20','Regras20']]){
     if(anterior[chave]&&JSON.stringify(anterior[chave])===JSON.stringify((node?require('./'+chave):globalThis[api]).criar()))delete anterior[chave];
   }
   const grava=A.historico((_,comandos)=>retomar(p,comandos));
   const {medidas,...campanha}=anterior;
   const prefixo='vaalara.rotas.v11.'+p.id+'.'+(espaco===1?'':'slot'+espaco+'.');
   let log=[],fila=Promise.resolve(),s,alteracao=0;
   const slot=A.hash(campanha).then(h=>[prefixo+h]);
   const db=async(k,v)=>{
     const chave=k.join('/');
     if(v===undefined){
       const dados=storage.getItem(chave);
       if(!dados)return null;
       try{return JSON.parse(dados);}catch{return {formato:0};}
     }
     storage.setItem(chave,JSON.stringify(v));
   };
   async function abrir(reserva=false){
     await fila;
     const chave=await slot;
     // Um projeto V11 antigo podia ter as medidas incorporadas à chave.
     const legado=medidas&&!await db(chave)&&!await db(['reserva',...chave]);
     const r=legado?await grava.carregar(anterior,[prefixo+await A.hash(anterior)],db,reserva):
       await grava.carregar(campanha,chave,db,reserva);
     s=r.s;log=r.log;return !!r.backup;
   }
   function iniciar(){s=M.iniciar(p);log=[];return s;}
   function salvar(){
     const id=++alteracao;
     fila=fila.then(async()=>{
       if(id!==alteracao)return;
       const copia=structuredClone(log);
       await grava.gravar(campanha,await slot,db,copia);
       if(id===alteracao)notificar?.(true);
     }).catch(e=>notificar?.(false,e.message));
     return fila;
   }
   function agir(cmd){
     const r=M.agir(p,s,cmd);log.push(structuredClone(cmd));return r;
   }
   async function converter(v){
     const cmd=M.origem51(p,v);
     M.retomar(p,[cmd]);
     return grava.pacote(campanha,[cmd]);
   }
   async function importar(v){
     if(v?.formato!==4||!Array.isArray(v.comandos))throw Error('Arquivo de partida inválido.');
     const legado=medidas&&v.projeto===await A.hash(anterior);
     const r=await grava.restaurar(legado?anterior:campanha,v);
     await fila;s=r.s;log=r.log;await salvar();
   }
   return {iniciar,abrir,salvar,agir,importar,converter,exportar:()=>grava.pacote(campanha,log),get atual(){return s;},get comandos(){return log.length;}};
 }
 const api={validar,partida,retomar};
 if(node)module.exports=api;else globalThis.Rotas=api;
})();
