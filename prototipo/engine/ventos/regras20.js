'use strict';
(()=>{
 const criar=()=>({moedas:2,fibra:0,cristal:0,sono:1,viagem:1,renovar:1,itens:[],acoes:[],finais:[],etapas:[]});
 const tipos={missao:'Missão',dialogo:'Diálogo',acao:'Interação',desafio:'Sequência',evento:'Evento automático'};
 const gatilhos={abrir:'Abrir mala',colher:'Coletar',girar:'Girar moinho',carta:'Entregar carta',construir:'Construir rota',voar:'Embarcar',dormir:'Dormir',interagir:'Qualquer ação aqui'};
 const repeticoes={unica:'Uma vez',diaria:'Uma vez por dia',livre:'Sem limite'};
 const basicos={moedas:'Moedas',fibra:'Fibra',cristal:'Cristal'};
 const especiais={selos:'Total de melhores selos',dia:'Dia',cartas:'Cartas entregues',rotas:'Rotas abertas',mala:'Mala obtida'};
 const objetos=p=>p.mapas.flatMap(m=>m.objetos.filter(o=>o.tipo!=='arvore'));
 const validos=(lista,max=128)=>Array.isArray(lista)&&lista.length<=max&&new Set(lista.map(a=>a.id)).size===lista.length;
 const num=(n,min=0,max=9999)=>Number.isInteger(n)&&n>=min&&n<=max;
 const texto=(s,max=90)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[<>\x00-\x08]/.test(s);
 const forma=(obj,campos)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===campos.length&&campos.every(k=>Object.hasOwn(obj,k));
 const opcao=(v,t)=>typeof v==='string'&&Object.hasOwn(t,v);
 function validar(p){
   const r=p.regras20,os=objetos(p),ids=new Set(os.map(o=>o.id));
   function exigir(v,t){if(!v)throw Error(t)}
   exigir(forma(r,Object.keys(criar()))&&Object.keys(basicos).every(k=>num(r[k]))&&num(r.viagem,0,99)&&num(r.sono,1,99)&&num(r.renovar,1,99),'Confira estoque e duração dos dias.');
   exigir(validos(r.itens,64)&&validos(r.acoes)&&validos(r.finais,6),'Confira limites e códigos repetidos nas regras.');
   const itens=new Set(Object.keys(basicos));
   for(const a of r.itens){
     exigir(forma(a,['id','nome','icone','inicial','compra','venda','mercado','fonte','quantidade',...(a.moeda===undefined?[]:['moeda'])])&&
       (a.moeda===undefined||itens.has(a.moeda))&&
       typeof a.id==='string'&&/^i[0-9]{1,6}$/.test(a.id)&&texto(a.nome)&&texto(a.icone,8)&&
       num(a.inicial)&&num(a.compra)&&num(a.venda)&&(!a.compra||a.compra>a.venda)&&num(a.quantidade,1)&&
       (a.fonte===''||ids.has(a.fonte))&&(a.mercado==='*'||os.some(o=>o.id===a.mercado&&o.tipo==='mercado')),
       'Confira o item, sua fonte e seu mercado. Compra ativa precisa superar a venda.');
     itens.add(a.id);
   }
   const condicoes=new Set(['',...itens,...Object.keys(especiais),...r.acoes.map(a=>a.id)]);
   for(const o of os)for(const x of o.respostas||[])condicoes.add(o.id+'/'+x.id);
   const cond=a=>condicoes.has(a.se)&&num(a.minimo,1);
   for(const a of r.acoes){
     exigir(forma(a,['id','tipo','objeto','nome','texto','se','minimo','consumir','custo','dar','quantidade','repetir','gatilho','codigo','grupo'])&&
       typeof a.id==='string'&&/^a[0-9]{1,6}$/.test(a.id)&&opcao(a.tipo,tipos)&&ids.has(a.objeto)&&texto(a.nome)&&texto(a.texto,900)&&
       cond(a)&&a.se!==a.id&&(!a.consumir?a.consumir==='':itens.has(a.consumir))&&num(a.custo,1)&&
       (a.dar===''||itens.has(a.dar))&&num(a.quantidade,1)&&opcao(a.repetir,repeticoes)&&opcao(a.gatilho,gatilhos)&&
       typeof a.codigo==='string'&&/^[123]{1,12}$/.test(a.codigo)&&num(a.grupo,0,99),'Confira a ação, suas referências e a sequência de 1 a 12 dígitos entre 1 e 3.');
     if(a.tipo==='evento'){
       const o=os.find(o=>o.id===a.objeto);
       const t={abrir:'correio',girar:'moinho',carta:'pessoa',construir:'porto',voar:'porto',dormir:'mercado'};
       exigir(a.gatilho==='interagir'||(a.gatilho==='colher'?['fibra','cristal'].includes(o.tipo):t[a.gatilho]===o.tipo),'O gatilho não ocorre na peça selecionada.');
     }
     const vistos=new Set();
     for(let atual=a;atual;atual=r.acoes.find(x=>x.id===atual.se)){
       exigir(!vistos.has(atual.id),'Dependência circular entre ações.');
       vistos.add(atual.id);
     }
   }
   exigir(validos(r.etapas,12),'Confira as etapas das ilhas.');
   for(const etapa of r.etapas){
     const ilha=p.mapas.find(m=>m.id===etapa.id);
     const missao=r.acoes.find(a=>a.id===etapa.acao);
     exigir(ilha&&forma(etapa,['id','entregas','moinhos','acao','ordem'])&&['sim','nao'].includes(etapa.entregas)&&
       ['sim','nao'].includes(etapa.moinhos)&&['entrega','puzzle','missao'].includes(etapa.ordem)&&
       (etapa.acao===''||missao&&missao.tipo!=='evento'&&!missao.grupo&&ilha.objetos.some(o=>o.id===missao.objeto)),
       'Confira a etapa da ilha e a ação obrigatória.');
   }
   const finais=os.find(o=>o.tipo==='farol')?.finais||[];
   exigir((!r.finais.length||r.finais.length<finais.length)&&r.finais.every(a=>forma(a,['id','se','minimo'])&&finais.some(f=>f.id===a.id)&&cond(a)),'Deixe ao menos um final livre e confira os requisitos.');
 }
 function iniciar(p,s){
   const r=p.regras20;
   for(const k in basicos)s[k]=r[k];
   s.bolsa=Object.fromEntries(r.itens.map(a=>[a.id,a.inicial]));
   s.feitas={};s.ultimo={};s.puzzle={};
 }
 function valor(s,k){
   if(!k)return Infinity;
   if(Object.hasOwn(basicos,k)||k==='dia')return s[k];
   if(k==='cartas'||k==='rotas')return s[k].length;
   if(k==='mala')return +s.mala;
   if(k==='selos')return Object.values(s.selos).reduce((n,v)=>n+v,0);
   if(k.includes('/')){const [id,x]=k.split('/');return +(s.respostas[id]===x)}
   return s.bolsa[k]??s.feitas[k]??0;
 }
 function somar(s,k,n){
   if(!k)return;
   if(Object.hasOwn(basicos,k))s[k]+=n;else s.bolsa[k]+=n;
 }
 function rotulo(p,k){
   return basicos[k]||especiais[k]||p.regras20.itens.find(i=>i.id===k)?.nome||p.regras20.acoes.find(a=>a.id===k)?.nome||
     objetos(p).find(o=>o.id===k.split('/')[0])?.respostas?.find(x=>x.id===k.split('/')[1])?.nome||k;
 }
 const requisito=(p,s,a)=>valor(s,a.se)<a.minimo?'Requer '+rotulo(p,a.se)+' × '+a.minimo:'';
 function disponivel(r,s,a){
   return !(a.repetir==='unica'&&s.feitas[a.id]||a.repetir==='diaria'&&s.ultimo[a.id]===s.dia||
     a.grupo&&r.acoes.some(x=>x.grupo===a.grupo&&s.feitas[x.id]));
 }
 function opcoes(p,s,o,lista){
   const r=p.regras20;
   for(const i of r.itens){
     const nome=i.icone+' '+i.nome;
     if(i.fonte===o.id&&s.ultimo[i.id]!==s.dia)lista.push({id:'@pegar/'+i.id,nome:'Coletar '+nome+' × '+i.quantidade});
     if(o.tipo!=='mercado'||i.mercado!=='*'&&o.id!==i.mercado)continue;
     const moeda=i.moeda||'moedas',unidade=rotulo(p,moeda);
     if(i.compra)lista.push({id:'@comprar/'+i.id,nome:'Comprar '+nome,detalhe:i.compra+' '+unidade,bloqueio:valor(s,moeda)<i.compra?'Saldo insuficiente.':''});
     if(i.venda)lista.push({id:'@vender/'+i.id,nome:'Vender '+nome,detalhe:i.venda+' '+unidade,bloqueio:!s.bolsa[i.id]?'Sem estoque.':''});
   }
   if(o.tipo==='farol')for(const a of r.finais){
     const escolha=lista.find(x=>x.id===a.id);
     escolha.bloqueio||=requisito(p,s,a);
   }
   for(const a of r.acoes){
     if(a.objeto!==o.id||a.tipo==='evento'||!disponivel(r,s,a))continue;
     const falta=requisito(p,s,a);
     if(falta&&a.tipo==='dialogo')continue;
     const bloqueio=falta||(valor(s,a.consumir)<a.custo?'Falta '+rotulo(p,a.consumir)+' × '+a.custo:'');
     const detalhe=[a.consumir&&'Entregar '+rotulo(p,a.consumir)+' × '+a.custo,a.dar&&'Receber '+rotulo(p,a.dar)+' × '+a.quantidade].filter(Boolean).join(' · ');
     if(a.tipo==='desafio'){
       for(const n of [1,2,3])lista.push({id:'@resolver/'+a.id+'/'+n,nome:a.nome+' · '+n,detalhe:(s.puzzle[a.id]||0)+' de '+a.codigo.length,bloqueio});
     }else lista.push({id:'@fazer/'+a.id,nome:a.nome,detalhe,bloqueio});
   }
 }
 function concluir(s,a){
   somar(s,a.consumir,-a.custo);somar(s,a.dar,a.quantidade);
   s.feitas[a.id]=(s.feitas[a.id]||0)+1;s.ultimo[a.id]=s.dia;
   return a.texto;
 }
 function agir(p,s,o,id){
   // MotorRotas valida a proximidade, o comando e a disponibilidade antes da execução.
   const [op,k,n]=id.split('/'),r=p.regras20;
   const i=r.itens.find(i=>i.id===k);
   if(op==='@pegar'){s.ultimo[k]=s.dia;somar(s,k,i.quantidade);return i.nome+' +'+i.quantidade}
   if(op==='@comprar'){somar(s,k,1);somar(s,i.moeda||'moedas',-i.compra);return i.nome+' +1'}
   if(op==='@vender'){somar(s,k,-1);const moeda=i.moeda||'moedas';somar(s,moeda,i.venda);return '+'+i.venda+' '+rotulo(p,moeda)}
   const a=r.acoes.find(a=>a.id===k);
   if(op==='@resolver'){
     const indice=s.puzzle[k]||0;
     if(a.codigo[indice]!==n){s.puzzle[k]=0;return 'Sequência reiniciada.'}
     if(indice+1<a.codigo.length){s.puzzle[k]=indice+1;return 'Certo! Continue a sequência.'}
     s.puzzle[k]=0;
   }
   return concluir(s,a);
 }
 function eventos(p,s,o,id){
   const r=p.regras20;
   const tipo=id.startsWith('@')?'':o.tipo==='pessoa'?'carta':o.tipo==='moinho'?'girar':id.startsWith('voar_')?'voar':id;
   for(const a of r.acoes){
     if(a.tipo!=='evento'||a.objeto!==o.id||a.gatilho!==tipo&&a.gatilho!=='interagir')continue;
     if(disponivel(r,s,a)&&!requisito(p,s,a)&&valor(s,a.consumir)>=a.custo)s.mensagem+='\n'+concluir(s,a);
   }
 }
 function resumo(p,s){
   if(!p.regras20)return '';
   const r=p.regras20;
   return [...r.itens.map(i=>i.icone+' '+i.nome+' × '+s.bolsa[i.id]),...r.acoes.filter(a=>a.tipo==='missao').map(a=>{
     const estado=s.feitas[a.id]?'✓':requisito(p,s,a)||'○';
     return estado+' · '+a.nome+' — '+objetos(p).find(o=>o.id===a.objeto).nome+(a.consumir?' · '+rotulo(p,a.consumir)+' × '+a.custo:'');
   })].join('\n');
 }
 function editar({p,raiz,el,btn,campo,mudar,mapa,aba}){
   const r=p.regras20;
   el(raiz,'h2',aba==='itens'?'Inventário e tempo':'Missões e eventos');
   if(!r){
     el(raiz,'p','Comece com os valores originais e adicione recursos, missões, conversas ou desafios.');
     btn(raiz,'Configurar regras',()=>mudar(()=>p.regras20=criar())).id='ativar-regras';
     return;
   }
   const todos=objetos(p),opcoes=lista=>Object.fromEntries(lista.map(x=>[x.id,x.nome+' · '+x.id]));
   const fontes=opcoes(todos),itens={'':'Nenhum',...basicos,...opcoes(r.itens)};
   function adicionar(lista,prefixo,dados){
     let n=1;while(lista.some(i=>i.id===prefixo+n))n++;
     lista.push({id:prefixo+n,...dados});
   }
   function painel(lista,a,titulo){
     const d=el(raiz,'details','');
     el(d,'summary',titulo);
     btn(d,'Remover',()=>mudar(()=>lista.splice(lista.indexOf(a),1)));
     return d;
   }
   if(aba==='itens'){
     el(raiz,'h3','Estoque inicial');
     for(const [k,n] of Object.entries(basicos))campo(raiz,n,r,k);
     el(raiz,'h3','Passagem dos dias');
     campo(raiz,'Dias por descanso',r,'sono');
     campo(raiz,'Dias por voo',r,'viagem');
     campo(raiz,'Renovar fibra e cristal a cada quantos dias?',r,'renovar');
     el(raiz,'h3','Recursos adicionais');
     el(raiz,'p','Preço 0 desativa a operação. Um recurso criado antes pode virar moeda de troca. Fonte permite uma coleta por dia na peça escolhida.');
     btn(raiz,'Criar item',()=>mudar(()=>adicionar(r.itens,'i',{nome:'Novo recurso',icone:'◆',moeda:'moedas',inicial:0,compra:3,venda:1,fonte:'',mercado:'*',quantidade:1}))).id='criar-item';
     const moedas={...basicos};
     for(const i of r.itens){
       const d=painel(r.itens,i,i.icone+' '+i.nome);
       campo(d,'Nome',i,'nome');campo(d,'Ícone de texto',i,'icone');campo(d,'Na mala ao iniciar',i,'inicial');
       campo(d,'Fonte',i,'fonte',{'':'Sem coleta',...fontes});
       campo(d,'Quantidade por coleta',i,'quantidade');
       campo(d,'Banca',i,'mercado',{'*':'Todas',...opcoes(todos.filter(o=>o.tipo==='mercado'))});
       const pagamento=campo(d,'Moeda ou recurso de troca',{moeda:i.moeda||'moedas'},'moeda',moedas);
       pagamento.onchange=()=>mudar(()=>i.moeda=pagamento.value,false);
       moedas[i.id]=i.nome;
       campo(d,'Preço para comprar',i,'compra');campo(d,'Preço de revenda',i,'venda');
     }
     return;
   }
   const condicoes={...itens,...especiais,...opcoes(r.acoes)};
   for(const o of todos)for(const x of o.respostas||[])condicoes[o.id+'/'+x.id]=o.nome+' · '+x.nome;
   function condicao(d,a){
     const op={...condicoes};if(a.tipo)delete op[a.id];
     campo(d,'Exigir',a,'se',op);campo(d,'Mínimo necessário',a,'minimo');
   }
   el(raiz,'p','Escolha uma peça da campanha. Para ramificar uma conversa, exija a ação anterior e atribua o mesmo grupo às alternativas que se excluem.');
   const origem=mapa().objetos.find(o=>o.tipo!=='arvore')||todos[0];
   if(!origem){el(raiz,'p','Insira uma peça interativa no mapa para vincular ações.');return}
   for(const [tipo,nome] of Object.entries(tipos)){
     btn(raiz,'+ '+nome,()=>mudar(()=>adicionar(r.acoes,'a',{nome:tipo==='desafio'?'Toque na ordem 1, 2, 3':nome,tipo,objeto:origem.id,texto:'Concluído!',se:'',minimo:1,consumir:'',custo:1,dar:'',quantidade:1,repetir:'unica',gatilho:'interagir',codigo:'123',grupo:0}))).dataset.regra=tipo;
   }
   for(const a of r.acoes){
     const d=painel(r.acoes,a,a.id+' · '+a.nome);
     el(d,'p',tipos[a.tipo]);
     campo(d,'Peça',a,'objeto',fontes);
     campo(d,'Nome ou pergunta',a,'nome');
     if(a.tipo==='evento')campo(d,'Quando',a,'gatilho',gatilhos);
     if(a.tipo==='desafio')campo(d,'Sequência de teclas 1, 2 e 3',a,'codigo');
     campo(d,'Resposta ou resultado',a,'texto');
     condicao(d,a);
     campo(d,'Consumir',a,'consumir',itens);campo(d,'Custo',a,'custo');
     campo(d,'Entregar ao jogador',a,'dar',itens);campo(d,'Quantidade',a,'quantidade');
     campo(d,'Disponibilidade',a,'repetir',repeticoes);
     campo(d,'Grupo exclusivo (0 desativa)',a,'grupo');
   }
   el(raiz,'h3','Objetivos da ilha · '+mapa().nome);
   const etapa=r.etapas.find(e=>e.id===mapa().id);
   if(!etapa)btn(raiz,'Personalizar progressão',()=>mudar(()=>r.etapas.push({id:mapa().id,entregas:'sim',moinhos:'sim',acao:'',ordem:'entrega'}))).id='etapa20';
   else{
     const sim={sim:'Obrigatório',nao:'Opcional'};
     campo(raiz,'Entregar cartas',etapa,'entregas',sim);
     campo(raiz,'Alinhar moinhos',etapa,'moinhos',sim);
     const locais=r.acoes.filter(a=>a.tipo!=='evento'&&!a.grupo&&mapa().objetos.some(o=>o.id===a.objeto));
     campo(raiz,'Ação obrigatória',etapa,'acao',{'':'Nenhuma',...opcoes(locais)});
     campo(raiz,'Primeiro objetivo sugerido',etapa,'ordem',{entrega:'Entrega',puzzle:'Moinho',missao:'Ação obrigatória'});
     el(raiz,'p','Teste os requisitos da ação antes de publicar. Eles precisam ser alcançáveis antes de sair da ilha.');
     btn(raiz,'Usar progressão padrão',()=>mudar(()=>r.etapas.splice(r.etapas.indexOf(etapa),1)));
   }
   el(raiz,'h3','Requisitos dos finais');
   el(raiz,'p','Mantenha uma escolha disponível para todos.');
   const finais=todos.find(o=>o.tipo==='farol')?.finais||[];
   for(const fim of finais){
     const a=r.finais.find(x=>x.id===fim.id);
     if(a)condicao(painel(r.finais,a,fim.nome),a);
     else if(r.finais.length<finais.length-1)btn(raiz,'Condicionar · '+fim.nome,()=>mudar(()=>r.finais.push({id:fim.id,se:'',minimo:1})));
   }
 }
 const api={editar,validar,resumo,criar,iniciar,opcoes,agir,eventos};
 if(typeof module==='undefined')globalThis.Regras20=api;else module.exports=api;
})();
