'use strict';
(()=>{
 const motor=()=>typeof module==='undefined'?globalThis.MotorRotas:require('./motor');
 const clone=structuredClone,serial=JSON.stringify;
 function exigir(v,msg){if(!v)throw Error(msg)}
 function monitor(s){
   const {passos=0,fila=[],listas={},estados={},rastro=[]}=s.vm46||{};
   return clone({mapa:s.mapa,pos:s.pos,dia:s.dia,moedas:s.moedas,cristal:s.cristal,fibra:s.fibra,final:s.final,
     variaveis:s.vars||{},passos,fila,listas,estados,rastro,visuais:s.visuais30||{}});
 }
 function diferenca(a,b){
   const mudancas=[];
   for(const chave of Object.keys(b)){
     if(chave==='rastro'||serial(a[chave])===serial(b[chave]))continue;
     if(['variaveis','estados','listas','visuais'].includes(chave)){
       for(const k of new Set([...Object.keys(a[chave]),...Object.keys(b[chave])])){
         const antes=a[chave][k]??null,depois=b[chave][k]??null;
         if(serial(antes)!==serial(depois))mudancas.push({chave:chave+'.'+k,antes,depois});
       }
     }else mudancas.push({chave,antes:a[chave],depois:b[chave]});
   }
   return mudancas;
 }
 const paineis=new Set(['rpg50','vida50','profundezas50']);
 function criar(projeto){
   const M=motor(),p=clone(projeto);
   let s=M.iniciar(p),log=[],historico=[],varredura=[],prova=null;
   const mapa=estado=>p.mapas.find(m=>m.id===estado.mapa);
   const alvos=()=>mapa(s).objetos.filter(o=>o.tipo!=='arvore').map(({id,nome})=>({id,nome}));
   const opcoes=alvo=>{
     const a=M.opcoes(p,s,alvo).filter(o=>!paineis.has(o.id));
     if(p.casas30?.[alvo]&&!s.final){
       for(const [k,n] of Object.entries({entrar:'Entrar',sair:'Sair',cama:'Dormir',fogao:'Cozinhar'})){
         const v=k==='cama'?'C':k==='fogao'?'F':'';
         if(!v||p.casas30[alvo].salas.some(x=>x.join('').includes(v)))a.push({id:':'+k,nome:n,detalhe:'Interior'});
       }
     }
     return a;
   };
   function tentativa(alvo,id=''){
     const inicio=performance.now();
     const o=mapa(s).objetos.find(o=>o.id===alvo);
     exigir(o&&o.tipo!=='arvore','Escolha uma peça da região atual.');
     const rota=M.caminho(p,s,o.i);
     exigir(rota,'Não há caminho livre.');
     const comandos=rota.map(i=>({tipo:'passo',i}));
     if(id){
       const a=opcoes(alvo).find(a=>a.id===id);
       exigir(a,'Ação ausente nesta peça.');exigir(!a.bloqueio,a.bloqueio);
       comandos.push(id.startsWith(':')?{tipo:'interior',objeto:alvo,evento:id.slice(1)}:{tipo:'acao',objeto:alvo,id});
     }
     exigir(log.length+comandos.length<=150000,'Reinicie a simulação para reduzir o histórico.');
     const copia=clone(s);
     let mensagem='';
     for(const c of comandos)mensagem=M.agir(p,copia,c)||mensagem;
     const rel={alvo,id,passos:rota.length,mensagem,mudancas:diferenca(monitor(s),monitor(copia)),ms:performance.now()-inicio};
     return {copia,comandos,rel};
   }
   function executar(alvo,id=''){
     const {copia,comandos,rel}=tentativa(alvo,id);
     s=copia;log.push(...comandos);historico.push(rel);prova=null;varredura=[];
     if(historico.length>100)historico.shift();
     return clone(rel);
   }
   function replay(){
     const inicio=performance.now();
     const copia=M.retomar(clone(p),JSON.parse(serial(log)));
     prova={igual:serial(copia)===serial(s),comandos:log.length,ms:performance.now()-inicio};
     return clone(prova);
   }
   function varrer(){
     varredura=[];
     alvos:for(const o of alvos()){
       for(const a of [{id:'',nome:'Acesso'},...opcoes(o.id)]){
         if(varredura.length>=512)break alvos;
         const r={alvo:o.id,id:a.id,nome:a.nome};
         if(a.bloqueio)Object.assign(r,{status:'bloqueado',motivo:a.bloqueio});
         else try{
           const {rel}=tentativa(o.id,a.id);
           Object.assign(r,{status:'executado',ms:rel.ms,passos:rel.passos,mensagem:rel.mensagem});
         }catch(e){Object.assign(r,{status:'erro',motivo:e.message})}
         varredura.push(r);
       }
     }
     return clone(varredura);
   }
   function relatorio(){
     return clone({tipo:'diagnostico50',versao:1,projeto:p.id,titulo:p.titulo,estado:monitor(s),historico,comandos:log,replay:prova,varredura});
   }
   return {executar,opcoes,alvos,varrer,replay,relatorio,estado:()=>monitor(s)};
 }
 function editar({p,raiz,el,btn}){
   el(raiz,'h2','Laboratório de testes');
   el(raiz,'p','A simulação usa o motor de jogo em uma cópia temporária. Não grava a partida. Voltar a esta aba reinicia o ensaio.');
   const status=el(raiz,'p','');status.id='diag50-resultado';status.setAttribute('role','status');
   let sim;
   try{sim=criar(p)}catch(e){status.textContent='Verifique o projeto antes de testar. '+e.message;return}
   const escolha=(rotulo,id)=>{
     const a=el(el(raiz,'label',rotulo),'select','');a.id='diag50-'+id;return a;
   };
   const alvo=escolha('Peça de destino','alvo'),acao=escolha('Ação ou fluxo','acao'),dica=el(raiz,'p','');
   const comandos=el(raiz,'div','');comandos.style.cssText='display:flex;flex-wrap:wrap;gap:5px';
   function botao(id,t,fn){
     const a=btn(comandos,t,()=>{try{fn()}catch(e){status.textContent=e.message}});
     a.id='diag50-'+id;return a;
   }
   function texto(a,v){a.textContent=JSON.stringify(v,null,2)}
   function painel(t,id,aberto=false){
     const d=el(raiz,'details','');el(d,'summary',t);d.open=aberto;
     const a=el(d,'pre','');a.id='diag50-'+id;a.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:320px;overflow:auto;font-size:12px';return a;
   }
   function mostrar(r){
     const s=sim.estado();status.textContent=(r?.mensagem||s.final||'Pronto')+' · '+s.mapa+' · dia '+s.dia+' · célula '+s.pos;
     texto(vars,{moedas:s.moedas,cristal:s.cristal,fibra:s.fibra,...s.variaveis});
     texto(vm,{passos:s.passos,fila:s.fila,listas:s.listas,estados:s.estados,rastro:s.rastro});
     texto(mudancas,r?.mudancas||[]);texto(resultados,[]);
     const ultimo=alvo.value;
     alvo.replaceChildren(...sim.alvos().map(a=>new Option(a.nome+' · '+a.id,a.id)));
     if([...alvo.options].some(o=>o.value===ultimo))alvo.value=ultimo;
     selecionar();
   }
   function selecionar(){
     const anterior=acao.value;
     const itens=sim.opcoes(alvo.value);
     acao.replaceChildren(...itens.map(o=>new Option(o.nome+' · '+o.id,o.id)));
     if(itens.some(i=>i.id===anterior))acao.value=anterior;
     acao.onchange=()=>{
       const a=itens.find(o=>o.id===acao.value);
       dica.textContent=a?.bloqueio||a?.detalhe||(!a?'Escolha uma peça com uma ação direta.':'');
       executar.disabled=!a||!!a.bloqueio;
     };
     acao.onchange();
   }
   alvo.onchange=selecionar;
   botao('ir','Só caminhar',()=>mostrar(sim.executar(alvo.value)));
   const executar=botao('executar','Ir e executar',()=>mostrar(sim.executar(alvo.value,acao.value)));
   botao('replay','Conferir replay',()=>{
     const a=sim.replay();
     status.textContent=(a.igual?'Replay idêntico':'Divergência no replay')+' · '+a.comandos+' comandos · '+a.ms.toFixed(2)+' ms';
   });
   botao('varrer','Testar região',()=>{
     const lista=sim.varrer();
     texto(resultados,lista);resultados.parentElement.open=true;
     status.textContent=lista.filter(x=>x.status==='executado').length+' de '+lista.length+' ensaios executados · '+lista.filter(x=>x.status==='erro').length+' erros · limite de 512 por região';
   });
   botao('reiniciar','Reiniciar',()=>{sim=criar(p);mostrar()});
   botao('exportar','Exportar relatório',()=>{
     sim.replay();
     const a=document.createElement('a');a.download='diagnostico-'+p.id+'.json';
     const url=URL.createObjectURL(new Blob([JSON.stringify(sim.relatorio(),null,2)],{type:'application/json'}));
     a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
   });
   const mudancas=painel('Mudanças da última ação','mudancas',true),vars=painel('Recursos e variáveis','variaveis',true);
   const vm=painel('Eventos, listas, estados e fluxos','vm',true),resultados=painel('Testes isolados da região','testes');
   el(raiz,'p','A varredura testa caminhos e ações diretas a partir do estado atual, sem abrir painéis ou jogar minijogos. O relatório inclui os comandos e os últimos 100 resumos de ações.');
   mostrar();
 }
 const api={criar,editar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Diagnostico50=api;
})();

