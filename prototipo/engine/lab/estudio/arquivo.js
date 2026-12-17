(()=>{
 'use strict';
 const [M,Modelos]=typeof module==='undefined'?[globalThis.MotorRotas??Mundo,globalThis.Modelos]:[require('./mundo'),require('./modelos')];
 function migrar(v){
   if(v?.versao===3)return M.validar(v,false);
   if(![1,2].includes(v?.versao))throw Error('Formato de projeto desconhecido.');
   const v1=v.versao===1,p=Modelos.criar();
   if(v1&&(!['areia','bosque'].includes(v.tema)||!Number.isInteger(v.meta)||v.meta<1||v.meta>80))throw Error('Meta ou ambiente inválido.');
   p.nome=v.nome;
   if(!v1){
     const a=v.sistemas,n=v.narrativa;
     if(!a||!n||!Array.isArray(v.mapas)||v.mapas.length!==3)throw Error('Projeto 2 incompleto.');
     p.efeitos=structuredClone(v.efeitos);
     const c=p.aventura;
     Object.assign(c.heroi,{vida:a.vida,mana:a.mana,ouro:a.ouro,ataque:a.ataque});
     Object.assign(c.inimigos[0],{vida:a.vidaInimigo,ataque:a.danoInimigo,ouro:a.premio});
     Object.assign(c.magias[0],{custo:a.custoMagia,poder:a.danoMagia});
     c.magias=c.magias.filter(m=>m.custo<=a.mana);
     c.itens.find(i=>i.id==='espada').poder=a.bonusEspada;
     Object.assign(c.itens.find(i=>i.id==='semente'),{inicial:a.sementes,compra:a.precoSemente});
     c.itens.find(i=>i.id==='fruta').venda=a.precoFruta;
     c.itens.find(i=>i.id==='ovo').venda=a.precoOvo;
     c.receitas[0].ingredientes=[{item:'minerio',qtd:a.custoForja}];
     Object.assign(p.campo.culturas[0],{dias:a.diasCultivo,rendimento:a.rendimento});
     const npc={...p.historia.npcs[0],nome:n.nome,rotina:n.rotina,saudacao:n.saudacao,despedida:n.despedida};
     const converter=(r,i)=>({id:'regra'+i,titulo:r.titulo,ouro:r.ouro,meta:r.meta,item:'',quantidade:0,
       campo:({frutas:'item:fruta',minerio:'item:minerio',afinidade:'amizade:caio'})[r.campo]||r.campo});
     p.historia={npcs:[npc],missoes:n.missoes.map((r,i)=>({...converter(r,i),npc:'caio'})),eventos:n.eventos.map(converter)};
   }else{
     p.modulos.historia=false;
     p.metaColeta={id:v.tema==='areia'?'minerio':'fruta',meta:v.meta};
   }
   const tabelas={H:['porta','lar'],D:['porta','lar'],P:['porta','trilha'],F:['horta'],T:['arvore'],G:['animal','galinha'],
     N:['npc','caio'],A:['poltrona'],B:['cama'],C:['armario'],X:['inimigo','limo'],M:['recurso','minerio'],'*':['recurso',p.metaColeta?.id||'fruta']};
   let seq=0;
   p.mapas=(v1?[v.mapa]:v.mapas).map((linhas,z)=>{
     if(!Array.isArray(linhas)||linhas.length!==9||!linhas.every(l=>typeof l==='string'&&l.length===9&&/^[.THDPNnFGABCXM@~*]+$/.test(l)))throw Error('Mapa antigo inválido.');
     const chars=linhas.join('');
     if(chars.split('@').length!==2)throw Error('Início antigo inválido.');
     const m=Modelos.mapa(['vila','lar','serra'][z],v1?v.nome:v.locais[z],9,9,v1?v.tema:z===1?'sala':z===v.areia?'areia':'bosque');
     m.piso=chars.replace(/[^~]/g,'.');
     if(!z)p.inicio={mapa:m.id,i:chars.indexOf('@')};
     [...chars].forEach((c,i)=>{
       if(!tabelas[c])return;
       const [tipo,ref='']=tabelas[c];
       m.objetos.push({id:'legado'+seq++,i,tipo,ref,b:c==='N'&&chars.includes('n')?chars.indexOf('n'):null,arte:''});
     });
     if(!v1&&z===1)for(const tipo of ['forja','balcao']){
       const i=[...m.piso].findIndex((v,i)=>v==='.'&&!m.objetos.some(o=>o.i===i)&&i!==chars.indexOf('@'));
       if(i>=0)m.objetos.push({id:'legado'+seq++,i,tipo,ref:'',b:null,arte:''});
     }
     return m;
   });
   return M.validar(p,false);
 }
 async function hash(valor){
   const bytes=new TextEncoder().encode(JSON.stringify(valor));
   return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes))).join('-');
 }
 function historico(retomar){
 async function pacote(p,log){
   const dados={formato:4,projeto:await hash(p),comandos:structuredClone(log)};
   return {...dados,assinatura:await hash(dados)};
 }
 async function restaurar(p,v){
   if(Array.isArray(v))return {s:retomar(p,v),log:v,legado:true};
   if(v?.formato!==4||v.projeto!==await hash(p))throw Error('A gravação pertence a outro projeto ou versão.');
   const {assinatura,...dados}=v;
   if(assinatura!==await hash(dados))throw Error('Gravação danificada.');
   return {s:retomar(p,v.comandos),log:v.comandos};
 }
 async function carregar(p,key,db,anterior=false){
   const backup=['reserva',...key];
   const principal=anterior?null:await db(key);
   if(principal){
     try{return await restaurar(p,principal);}catch(e){
       if(!await db(backup))throw e;
     }
   }
   const v=await db(backup);
   if(!v)throw Error('Não há gravação neste espaço.');
   return {...await restaurar(p,v),backup:true};
 }
 async function gravar(p,key,db,log){
   const novo=await pacote(p,log),antes=await db(key);
   let valido=false;
   if(antes)try{await restaurar(p,antes);valido=true;}catch{}
   if(valido)await db(['reserva',...key],antes);
   else if(!await db(['reserva',...key]))await db(['reserva',...key],novo);
   await db(key,novo);
 }
 return {pacote,restaurar,carregar,gravar};
 }
 const api={migrar,hash,historico,...historico(M.retomar)};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Arquivo=api;
})();
