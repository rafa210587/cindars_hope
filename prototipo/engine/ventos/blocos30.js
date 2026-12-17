'use strict';
// Cada fluxo é um grafo acíclico com uma entrada, duas saídas para decisões e dados simples.
// O estado mora na partida e é reconstituído pelo mesmo histórico de comandos do motor.
(()=>{
 const operacoes={chamar:'Chamar função',emitir:'Emitir evento',agendar:'Agendar evento',adicionar:'Adicionar à lista',tirar:'Retirar da lista',quantos:'Tamanho da lista',estado:'Mudar estado',quando:'Se estado',se:'Condição',somar:'Somar ou retirar',definir:'Definir valor',sortear:'Sortear de 1 até…',dia:'Avançar dias',mensagem:'Exibir texto',gesto:'Animar personagem',som:'Tocar efeito',visual:'Trocar sprite',fim:'Encerrar aventura'};
 const testes={igual:'=',diferente:'≠',maior:'>',menor:'<',minimo:'≥',maximo:'≤'};
 const sons={viagem:'Viagem',giro:'Giro',coleta:'Coleta',carta:'Carta',fim:'Final',passo:'Passo'};
 const eventos={funcao:'Função pelo nome',evento:'Evento personalizado pelo nome',botao:'Interagir por botão',iniciar:'Ao iniciar',passo:'Ao andar',interagir:'Após ação',amanhecer:'Ao mudar de dia',abrir:'Abrir mala',colher:'Coleta',dormir:'Descanso',construir:'Construção',voar:'Voo',carta:'Entrega',girar:'Giro',entrar:'Entrar',sair:'Sair',impacto:'Impacto',toque:'Contato',cama:'Usar cama',fogao:'Usar fogão'};
 const fixas={dia:'Dia',moedas:'Moedas',fibra:'Fibra',cristal:'Cristal'};
 const opcoesSistema={lenha:'Machado e rebrota',horta:'Horta e crescimento',combate:'Combate e IA',meta:'Objetivo de colheita e batalha',pesca:'Pesca',minerar:'Mineração',craft:'Fabricação',construir:'Construção e decoração',amizade:'Relacionamentos',fome:'Sobrevivência',comercio:'Comércio',fim:'Final livre'};
 const criar=()=>({variaveis:[],fluxos:[]});
 const objetos=p=>p.mapas.flatMap(m=>m.objetos);
 const existe=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 const inteiro=(v,a=-999999,b=999999)=>Number.isInteger(v)&&v>=a&&v<=b;
 const txt=(v,n=72)=>typeof v==='string'&&v.trim()&&v.length<=n&&!/[<>\x00-\x08\x0b-\x1f]/.test(v);
 const codigo=(v)=>typeof v==='string'&&/^[a-zA-Z][a-zA-Z0-9_-]{0,48}$/.test(v)&&!(v in Object.prototype)&&v!=='prototype';
 const formato=(o,chaves)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===chaves.length&&chaves.every(k=>Object.hasOwn(o,k));
 const lista=(a,max)=>Array.isArray(a)&&a.length<=max&&new Set(a.map(x=>x?.id)).size===a.length;
 function dados(op){
   switch(op){
     case 'chamar':case 'emitir':return {chave:'aviso'};
     case 'agendar':return {chave:'aviso',valor:1};
     case 'adicionar':return {chave:'bolsa',valor:1,fonte:''};
     case 'tirar':case 'quantos':return {chave:'bolsa',variavel:'moedas'};
     case 'estado':return {chave:'modo',estado:'ativo'};
     case 'quando':return {chave:'modo',estado:'ativo',senao:''};
     case 'se':return {variavel:'moedas',teste:'minimo',valor:1,fonte:'',senao:''};
     case 'somar':case 'definir':return {variavel:'moedas',valor:1,fonte:''};
     case 'sortear':return {variavel:'moedas',valor:6};
     case 'dia':case 'gesto':return {valor:1};
     case 'som':return {valor:'coleta'};
     case 'visual':return {valor:''};
     case 'fim':return {titulo:'Vitória',texto:'Aventura concluída.'};
     default:return {texto:'Concluído.'};
   }
 }
 function exigir(v,t){if(!v)throw Error(t)}
 function validar(p,publicar=false){
   const r=p.blocos30;if(r===undefined)return;
   exigir(formato(r,['variaveis','fluxos'])&&lista(r.variaveis,160)&&lista(r.fluxos,160),'Use até 160 variáveis e 160 fluxos com códigos únicos.');
   const ids=new Set(objetos(p).map(o=>o.id)),vars=new Set(Object.keys(fixas));
   for(const v of r.variaveis){
     exigir(formato(v,['id','nome','inicio','mostrar'])&&codigo(v.id)&&!vars.has(v.id)&&txt(v.nome)&&inteiro(v.inicio)&&['sim','nao'].includes(v.mostrar),'Confira nome e valor inicial da variável.');
     vars.add(v.id);
   }
   const especiais=r.fluxos.filter(f=>['funcao','evento'].includes(f?.evento));
   exigir(new Set(especiais.filter(f=>f.evento==='funcao').map(f=>f.nome)).size===especiais.filter(f=>f.evento==='funcao').length,'Use um nome único por função.');
   for(const f of r.fluxos){
     exigir(formato(f,['id','nome','objeto','evento','inicio','nos'])&&/^b[1-9]\d{0,6}$/.test(f.id)&&typeof f.id==='string'&&txt(f.nome)&&existe(eventos,f.evento)&&
      (ids.has(f.objeto)||f.objeto===''&&f.evento!=='botao')&&lista(f.nos,80),'Confira o evento, alvo e limite de 80 blocos por fluxo.');
     const catalogo=new Map(f.nos.map(n=>[n.id,n]));
     const link=id=>id===''||catalogo.has(id);
     exigir(link(f.inicio),'Entrada ausente no fluxo '+f.nome);
     for(const n of f.nos){
       exigir(existe(operacoes,n.op)&&formato(n,['id','op','prox',...Object.keys(dados(n.op))])&&typeof n.id==='string'&&/^n[1-9]\d{0,5}$/.test(n.id)&&link(n.prox),'Confira as conexões de '+f.nome);
       if('chave' in n)exigir(txt(n.chave)&&!['__proto__','prototype','constructor'].includes(n.chave)&&!(n.chave in Object.prototype),'Nome reservado.');
       if('estado' in n)exigir(txt(n.estado),'Indique o estado.');
       if(n.op==='agendar')exigir(inteiro(n.valor,1,9999),'Temporizador de 1 a 9999 passos.');
       if(n.op==='quando')exigir(link(n.senao),'Estado sem saída válida.');
       if(n.op==='se')exigir(existe(testes,n.teste)&&link(n.senao),'Confira a condição.');
       if(n.op==='fim')exigir(txt(n.titulo)&&!n.prox,'Confira o final.');
       if('texto' in n)exigir(txt(n.texto,900),'Escreva a mensagem do bloco.');
       if('variavel' in n)exigir(vars.has(n.variavel)&&(n.op==='se'||n.variavel!=='dia'),'Use Avançar dias para mudar a data e confira a variável.');
       if('fonte' in n)exigir(n.fonte===''||vars.has(n.fonte),'Variável de origem ausente.');
       if(n.op==='dia')exigir(f.evento!=='amanhecer','Um amanhecer não pode avançar o dia de novo.');
       if(n.op==='som')exigir(existe(sons,n.valor),'Som desconhecido.');
       else if(n.op==='visual')exigir(n.valor===''||txt(n.valor,80),'Confira o sprite.');
       else if('valor' in n)exigir(n.op==='gesto'?inteiro(n.valor,1,9):n.op==='dia'?inteiro(n.valor,1,99):n.op==='sortear'?inteiro(n.valor,1,999999):inteiro(n.valor),'Confira o valor do bloco.');
     }
     const visitando=new Set(),prontos=new Set();
     function visitar(id){
       if(!id||prontos.has(id))return;
       exigir(!visitando.has(id),'Conexão circular em '+f.nome+'. Use um evento para repetir.');
       visitando.add(id);const n=catalogo.get(id);visitar(n.prox);visitar(n.senao);visitando.delete(id);prontos.add(id);
     }
     for(const n of f.nos)visitar(n.id);
   }
   if(publicar){
     const vistos=new Set(),pilha=new Set();
     function conferir(f){
       exigir(!pilha.has(f),'Chamada circular em '+f.nome);
       if(vistos.has(f))return;
       pilha.add(f);
       for(const n of f.nos){
         if(!['emitir','agendar','chamar'].includes(n.op))continue;
         const alvos=especiais.filter(q=>q.evento===(n.op==='chamar'?'funcao':'evento')&&q.nome===n.chave);
         exigir(alvos.length&&alvos.every(q=>q.inicio),'Destino ausente ou vazio · '+n.chave);
         if(n.op!=='agendar')alvos.forEach(conferir);
       }
       pilha.delete(f);vistos.add(f);
     }
     r.fluxos.forEach(conferir);
   }
 }
 function iniciar(p,s){
   if(!p.blocos30)return;
   s.vars=Object.fromEntries(p.blocos30.variaveis.map(v=>[v.id,v.inicio]));
   s.sinais30=[];s.visuais30={};s.semente30=173;s.vm46={passos:0,fila:[],listas:{},estados:{}};
 }
 const ler=(s,k)=>existe(fixas,k)?s[k]:s.vars[k];
 function gravar(s,k,v){
   if(existe(fixas,k))s[k]=Math.max(0,Math.min(999999,v));
   else s.vars[k]=Math.max(-999999,Math.min(999999,v));
 }
 function comparar(a,op,b){return {igual:a===b,diferente:a!==b,maior:a>b,menor:a<b,minimo:a>=b,maximo:a<=b}[op]}
 function disparar(p,s,tipo,nome,b){
   const saida=[];
   for(const f of p.blocos30.fluxos)if(f.evento===tipo&&f.nome===nome&&!s.final){
     const r=executar(p,s,f,b);if(r)saida.push(r);
   }
   return saida.join('\n').slice(0,4000);
 }
 function executar(p,s,f,b={saldo:4096}){
   const vm=s.vm46;
   exigir(--b.saldo>0,'Limite de chamadas.');
   if(!vm.rastro)Object.defineProperty(vm,'rastro',{value:[]});
   vm.rastro.push(f.id+' · '+f.nome);if(vm.rastro.length>32)vm.rastro.shift();
   const nos=new Map(f.nos.map(n=>[n.id,n])),mensagens=[];
   const mostrar=t=>t.replace(/\{([a-zA-Z0-9_-]+)\}/g,(nome,k)=>existe(fixas,k)||existe(s.vars,k)?ler(s,k):nome);
   let id=f.inicio,restante=80;
   while(id&&!s.final){
     exigir(restante-->0,'Fluxo inválido.');
     const n=nos.get(id),v=n.fonte?ler(s,n.fonte):n.valor;
     exigir(--b.saldo>0,'Limite de blocos por ação.');
     id=n.prox;
     switch(n.op){
       case 'chamar':case 'emitir':{
         const msg=disparar(p,s,n.op==='chamar'?'funcao':'evento',n.chave,b);if(msg)mensagens.push(msg);break;
       }
       case 'agendar':exigir(vm.fila.length<256,'Fila de eventos cheia.');vm.fila.push({passo:vm.passos+v,nome:n.chave});break;
       case 'estado':vm.estados[n.chave]=n.estado;break;
       case 'quando':if(vm.estados[n.chave]!==n.estado)id=n.senao;break;
       case 'adicionar':{
         const l=vm.listas[n.chave]??=[];exigir(l.length<1024,'Lista cheia.');l.push(v);break;
       }
       case 'tirar':gravar(s,n.variavel,vm.listas[n.chave]?.shift()??0);break;
       case 'quantos':gravar(s,n.variavel,vm.listas[n.chave]?.length??0);break;
       case 'se':if(!comparar(ler(s,n.variavel),n.teste,v))id=n.senao;break;
       case 'somar':gravar(s,n.variavel,ler(s,n.variavel)+v);break;
       case 'definir':gravar(s,n.variavel,v);break;
       case 'sortear':s.semente30=(Math.imul(1664525,s.semente30)+1013904223)>>>0;gravar(s,n.variavel,1+Math.floor(s.semente30/4294967296*v));break;
       case 'dia':{
         const ciclo=p.regras20?.renovar||1;
         for(let j=0;j<v&&!s.final;j++){
           s.dia++;if((s.dia-1)%ciclo===0)s.colhidos=[];
           if(f.evento!=='amanhecer'){
             const msg=evento(p,s,'amanhecer',f.objeto,b);if(msg)mensagens.push(msg);
           }
         }break;
       }
       case 'mensagem':mensagens.push(mostrar(n.texto));break;
       case 'som':case 'gesto':if(s.sinais30.length<24)s.sinais30.push({tipo:n.op,valor:v});break;
       case 'visual':s.visuais30[f.objeto||'player']=v;break;
       case 'fim':s.final=mostrar(n.titulo);s.desfecho=mostrar(n.texto);mensagens.push(s.final);break;
     }
   }
   return mensagens.join('\n');
 }
 function opcoes(p,s,o,lista){
   for(const f of p.blocos30?.fluxos||[])if(f.objeto===o.id&&f.evento==='botao'&&f.inicio&&!s.final)lista.push({id:'!'+f.id,nome:f.nome,detalhe:'',bloqueio:''});
 }
 function agir(p,s,o,id){
   const f=p.blocos30?.fluxos.find(f=>f.objeto===o.id&&f.evento==='botao'&&'!'+f.id===id);
   exigir(!s.final&&f?.inicio,'Fluxo indisponível.');
   s.sinais30=[];
   return executar(p,s,f)||f.nome;
 }
 function evento(p,s,gatilho,objeto='',b={saldo:4096}){
   const textos=[];
   if(gatilho==='passo'&&s.vm46){
     const vm=s.vm46;vm.passos++;
     const fila=vm.fila;vm.fila=[];
     for(const e of fila)if(e.passo>vm.passos)vm.fila.push(e);else{
       const t=disparar(p,s,'evento',e.nome,b);if(t)textos.push(t);
     }
   }
   for(const f of p.blocos30?.fluxos||[]){
     if(s.final)break;
     if(f.evento!==gatilho||gatilho==='botao'||(f.objeto&&f.objeto!==objeto&&!['passo','iniciar','amanhecer'].includes(gatilho)))continue;
     const t=executar(p,s,f,b);if(t)textos.push(t);
   }
   return textos.join('\n').slice(0,4000);
 }
 function resumo(p,s){return (p.blocos30?.variaveis||[]).filter(v=>v.mostrar==='sim').map(v=>v.nome+' '+s.vars[v.id]).join(' · ')}
 function visual(s,id){return s?.visuais30?.[id]||''}

 function livre(lista,prefixo){let i=1;while(lista.some(a=>a.id===prefixo+i))i++;return prefixo+i}
 function criarFluxo(r,objeto,nome,evento='botao'){
   const f={id:livre(r.fluxos,'b'),nome,objeto,evento,inicio:'',nos:[]};
   r.fluxos.push(f);return f;
 }
 function novoNo(f,op){
   const n={id:livre(f.nos,'n'),op,prox:'',...dados(op)};f.nos.push(n);return n;
 }
 // As receitas geram os mesmos dados editáveis da montagem manual. Nenhum
 // caso de runtime consulta o nome do sistema, da variável ou da aventura.
 function sistema(r,objeto,tipo,titulo='Uma nova estação'){
   const antes=r.fluxos.length;
   function variavel(id,nome,inicio=0,mostrar='sim'){
     if(!r.variaveis.some(v=>v.id===id))r.variaveis.push({id,nome,inicio,mostrar});
   }
   const somar=(variavel,valor)=>({op:'somar',variavel,valor});
   const definir=(variavel,valor,fonte='')=>({op:'definir',variavel,valor,fonte});
   const sortear=(variavel,valor)=>({op:'sortear',variavel,valor});
   const mensagem=texto=>({op:'mensagem',texto});
   const som=valor=>({op:'som',valor});
   const gesto=valor=>({op:'gesto',valor});
   const dia={op:'dia',valor:1};
   const se=(variavel,teste,valor,sim,nao,fonte='')=>({op:'se',variavel,teste,valor,sim,nao,fonte});
   const exigir=(k,v,sim,t)=>se(k,'minimo',v,sim,[mensagem(t)]);
   const fim={op:'fim',titulo,texto:'Você cumpriu o objetivo no dia {dia}.'};
   function fluxo(nome,seq,evento='botao'){
     const f=criarFluxo(r,objeto,nome,evento);
     function trecho(lista,ligar){
       for(const {op,sim,nao,...campos} of lista){
         const n=Object.assign(novoNo(f,op),campos);ligar(n.id);
         if(op==='se'){
           trecho(sim,id=>n.prox=id);trecho(nao,id=>n.senao=id);break;
         }
         ligar=id=>n.prox=id;
       }
     }
     trecho(seq,id=>f.inicio=id);
   }
   function energia(){variavel('energia','Energia',5)}
   function vida(){variavel('vida','Vida',10)}
   function combate(){
     vida();energia();variavel('inimigo','Inimigo',6);variavel('vitorias','Vitórias');
     variavel('guarda','Guarda',0,'nao');
     // Abaixo da metade da vida a criatura enfurece. A defesa dura um turno.
     const resposta=[
       se('guarda','igual',1,[definir('guarda',0),mensagem('A defesa absorveu a resposta.')],[
         se('inimigo','maximo',3,[somar('vida',-3),mensagem('Contra-ataque furioso! Vida {vida}.'),
           se('vida','maximo',0,[definir('vida',10),definir('inimigo',6),dia,mensagem('Você se recuperou ao amanhecer.')],[])],
           [somar('vida',-1),mensagem('O inimigo atacou. Vida {vida}.'),
           se('vida','maximo',0,[definir('vida',10),definir('inimigo',6),dia,mensagem('Você se recuperou ao amanhecer.')],[])])
       ])
     ];
     const golpe=dano=>[gesto(1),som('giro'),somar('inimigo',-dano),
       se('inimigo','maximo',0,[somar('vitorias',1),somar('moedas',3),definir('inimigo',0),definir('guarda',0),som('coleta'),mensagem('Vitória! Você recebeu três moedas.')],resposta)];
     const vivo=sim=>exigir('inimigo',1,sim,'O adversário já foi vencido.');
     fluxo('Atacar',[vivo(golpe(3))]);
     fluxo('Habilidade',[vivo([exigir('energia',2,[somar('energia',-2),...golpe(6)],'São necessários dois pontos de energia.')])]);
     fluxo('Defender',[vivo([definir('guarda',1),gesto(2),mensagem('Guarda preparada para o próximo golpe.')])]);
   }
   switch(tipo){
     case 'lenha':{
       variavel('machado','Machado',0,'nao');variavel('madeira','Madeira');
       variavel('tronco','Resistência',3,'nao');variavel('broto','Rebrota',0,'nao');
       fluxo('Equipar machado',[definir('machado',1),mensagem('Machado equipado.')]);
       fluxo('Cortar árvore',[exigir('machado',1,[exigir('tronco',1,[gesto(1),som('giro'),somar('tronco',-1),
         se('tronco','igual',0,[somar('madeira',2),definir('broto',0,'dia'),somar('broto',3),
         {op:'visual',valor:'toco'},mensagem('Duas madeiras. A árvore voltará no dia {broto}.')],
         [mensagem('Restam {tronco} golpes.')])],'A árvore está crescendo.')],'Equipe o machado antes de cortar.')]);
       fluxo('Rebrota',[se('tronco','igual',0,[se('dia','minimo',0,[definir('tronco',3),{op:'visual',valor:''},mensagem('Uma árvore voltou a crescer.')],[],'broto')],[])],'amanhecer');
       break;
     }
     case 'horta':{
       energia();variavel('colheita','Colheita');variavel('plantio','Cultivo',0,'nao');variavel('maduro','Dia de colher',0,'nao');
       fluxo('Plantar',[se('plantio','igual',0,[definir('plantio',1),mensagem('Sementes plantadas. Regue o canteiro.')],[mensagem('O canteiro já está ocupado.')])]);
       fluxo('Regar',[se('plantio','igual',1,[definir('maduro',0,'dia'),somar('maduro',1),definir('plantio',2),som('coleta'),mensagem('A colheita estará pronta no dia {maduro}.')],[mensagem('Plante sementes antes de regar. O canteiro precisa de água uma única vez.')])]);
       fluxo('Descansar',[dia,definir('energia',5),mensagem('Amanheceu. Dia {dia}.')]);
       fluxo('Colher',[exigir('plantio',2,[se('dia','minimo',0,[definir('plantio',0),somar('colheita',1),som('coleta'),mensagem('Colheita guardada. Total {colheita}.')],[mensagem('Espere até o dia {maduro}.')],'maduro')],'Plante e regue primeiro.')]);
       break;
     }
     case 'combate':combate();break;
     case 'meta':
       variavel('colheita','Colheita');variavel('vitorias','Vitórias');
       fluxo('Concluir aventura',[exigir('colheita',1,[exigir('vitorias',1,[fim],'Derrote o adversário primeiro.')],'Colha o canteiro primeiro.')]);break;
     case 'fim':fluxo('Concluir aventura',[fim]);break;
     case 'pesca':
       energia();variavel('peixe','Peixe');variavel('mordida','Sorte',0,'nao');
       fluxo('Pescar',[exigir('energia',1,[somar('energia',-1),sortear('mordida',6),
         exigir('mordida',3,[somar('peixe',1),som('coleta'),mensagem('Você pescou um peixe!')],'A isca escapou.')],'Descanse antes de pescar.')]);break;
     case 'minerar':
       energia();variavel('pedra','Pedra');variavel('minerio','Minério');
       fluxo('Minerar',[exigir('energia',1,[somar('energia',-1),somar('pedra',1),sortear('minerio',3),
         exigir('minerio',3,[somar('cristal',1),mensagem('Pedra e cristal extraídos.')],'Pedra extraída.')],'Falta energia.')]);break;
     case 'craft':
       variavel('pedra','Pedra');variavel('bloco','Blocos');
       fluxo('Fabricar bloco',[exigir('pedra',2,[somar('pedra',-2),somar('bloco',1),som('giro'),mensagem('Duas pedras formaram um bloco.')],'Reúna duas pedras.')]);break;
     case 'construir':
       variavel('bloco','Blocos');variavel('casa','Construção');variavel('decoracao','Decoração');
       fluxo('Construir',[se('casa','igual',0,[exigir('bloco',1,[somar('bloco',-1),definir('casa',1),{op:'visual',valor:'casa'},mensagem('Construção concluída.')],'Fabrique um bloco.')],[mensagem('A construção está pronta.')])]);
       fluxo('Decorar',[exigir('casa',1,[exigir('moedas',1,[somar('moedas',-1),somar('decoracao',1),{op:'visual',valor:'decorada'},mensagem('Decoração instalada.')],'Falta uma moeda.')],'Construa primeiro.')]);break;
     case 'amizade':
       variavel('amizade','Amizade');variavel('visita','Última visita',0,'nao');
       fluxo('Conversar',[se('visita','igual',0,[mensagem('Foi bom conversar. Volte amanhã.')],
         [definir('visita',0,'dia'),somar('amizade',1),exigir('amizade',3,[mensagem('Já somos bons amigos!')],'Que bom ver você de novo.')],'dia')]);break;
     case 'fome':
       vida();variavel('saciedade','Saciedade',3);variavel('colheita','Colheita');
       fluxo('Consumo diário',[se('saciedade','maior',0,[somar('saciedade',-1)],[somar('vida',-1),
         se('vida','maximo',0,[{op:'fim',titulo:'Exaustão',texto:'Você precisa se alimentar diariamente.'}],[mensagem('Fome! Vida {vida}.')])])],'amanhecer');
       fluxo('Comer',[exigir('colheita',1,[somar('colheita',-1),somar('saciedade',2),mensagem('Saciedade {saciedade}.')],'Falta uma colheita.')]);break;
     case 'comercio':
       variavel('colheita','Colheita');
       fluxo('Vender colheita',[exigir('colheita',1,[somar('colheita',-1),somar('moedas',4),mensagem('Venda concluída. Saldo {moedas}.')],'Falta uma colheita.')]);
       fluxo('Comprar colheita',[exigir('moedas',6,[somar('moedas',-6),somar('colheita',1),mensagem('Compra concluída.')],'São necessárias seis moedas.')]);break;
     default:throw Error('Sistema desconhecido.');
   }
   return r.fluxos.slice(antes);
 }

 let alvo='',atual='',selecao='',saida='prox';
 function editar({p,raiz,el,btn,campo,mudar,mapa,render,aviso,aba}){
   const r=p.blocos30||criar();
   const todos=objetos(p),locais=mapa().objetos;
   const alvos=Object.fromEntries(todos.map(o=>[o.id,o.nome+' · '+o.id]));
   if(!existe(alvos,alvo))alvo=locais[0]?.id||todos[0]?.id||'';
   function gravar(fn,refazer=true){
     mudar(()=>{p.blocos30=r;fn();validar(p)},refazer);
   }
   function escolha(pai,titulo,id,opcoes,valor,acao){
     const a=el(el(pai,'label',titulo),'select','');a.id=id;
     for(const [k,t] of Object.entries(opcoes))a.add(new Option(t,k));
     a.value=valor;a.onchange=()=>acao(a.value);return a;
   }
   function entrada(pai,t,id,v,tipo='text'){
     const a=el(el(pai,'label',t),'input','');Object.assign(a,{id,type:tipo,value:v});return a;
   }
   function grade(pai){const d=el(pai,'div','');d.className='pares';return d}
   function abrir(f,n){
     atual=f?.id||'';selecao=n?.id||f?.inicio||'';saida='prox';
   }

   el(raiz,'h2',aba==='sistemas'?'Sistemas de jogo':'Blocos visuais');
   escolha(raiz,'Alvo para novas ações','alvo30',{'':'Global · eventos',...alvos},alvo,v=>alvo=v);
   if(aba==='sistemas'){
     el(raiz,'p','Cada sistema acrescenta ações, condições e variáveis à peça escolhida. Abra Blocos para ajustar os circuitos. Variáveis de mesmo código são compartilhadas.');
     const titulo=entrada(raiz,'Título para os finais','titulo-meta30','Uma nova estação');
     const acoes=grade(raiz);
     for(const [k,nome] of Object.entries(opcoesSistema)){
       const b=btn(acoes,nome,()=>{
         if(!alvo)return aviso('Escolha uma peça na lista.',true);
         gravar(()=>abrir(sistema(r,alvo,k,titulo.value.trim())[0]));
       });
       b.dataset.sistema=k;
     }
     el(raiz,'p','Horta usa Plantar, Regar, Descansar e Colher. O objetivo duplo exige uma colheita e uma vitória. Para fabricar, use duas pedras da mineração. Construir e decorar podem trocar sprites com os nomes casa e decorada.');
     el(raiz,'h3','Fluxos no projeto · '+r.fluxos.length);
     for(const f of r.fluxos){
       const b=btn(raiz,f.nome+' · '+(f.objeto||'Global'),()=>{abrir(f);document.querySelector('[data-aba=blocos]').click()});b.dataset.fluxo=f.id;
     }
     return;
   }
   const vars={...fixas,...Object.fromEntries(r.variaveis.map(v=>[v.id,v.nome+' · '+v.id]))};
   const grupo=el(raiz,'details','');el(grupo,'summary','Variáveis · '+r.variaveis.length);
   const linha=grade(grupo);
   const chave=entrada(linha,'Código sem espaços','var-id30',livre(r.variaveis,'v'));
   const nome=entrada(linha,'Nome','var-nome30','Contador'),inicio=entrada(grupo,'Valor inicial','var-inicio30',0,'number');
   btn(grupo,'Adicionar variável',()=>gravar(()=>r.variaveis.push({id:chave.value.trim(),nome:nome.value.trim(),inicio:inicio.valueAsNumber,mostrar:'sim'}))).id='nova-var30';
   for(const v of r.variaveis){
     const d=el(grupo,'details','');el(d,'summary',v.nome+' · '+v.id);
     campo(d,'Nome',v,'nome');campo(d,'Valor inicial',v,'inicio');campo(d,'Exibir no diário',v,'mostrar',{sim:'Sim',nao:'Não'});
     btn(d,'Excluir variável',()=>gravar(()=>r.variaveis.splice(r.variaveis.indexOf(v),1)));
   }
   const l=grade(raiz),rotulo=entrada(l,'Novo fluxo','nome-fluxo30','Interagir');
   const evento=escolha(l,'Disparo','evento30',eventos,alvo?'botao':'iniciar',()=>{});
   btn(raiz,'Criar fluxo',()=>gravar(()=>abrir(criarFluxo(r,alvo,rotulo.value.trim(),evento.value)))).id='novo-fluxo30';
   if(!r.fluxos.length){el(raiz,'p','Crie um fluxo. Adicione blocos em sequência, ou abra Sistemas para começar com uma receita.');return}
   const f=r.fluxos.find(v=>v.id===atual)||r.fluxos[0];
   escolha(raiz,'Editar fluxo','fluxo30',Object.fromEntries(r.fluxos.map(v=>[v.id,v.nome+' · '+(v.objeto||'global')+' · '+v.id])),f.id,id=>{abrir(r.fluxos.find(v=>v.id===id));render()});
   const ajustes=el(raiz,'details','');el(ajustes,'summary','Evento, destino e cópia');
   campo(ajustes,'Nome da ação',f,'nome');
   campo(ajustes,'Ativar',f,'evento',eventos);
   campo(ajustes,'Peça',f,'objeto',{'':'Global',...alvos});
   btn(ajustes,'Duplicar no alvo',()=>gravar(()=>{
     const copia=structuredClone(f);copia.id=livre(r.fluxos,'b');copia.objeto=alvo;
     copia.nome=f.nome.slice(0,62)+' · cópia';r.fluxos.push(copia);abrir(copia);
   }));
   btn(ajustes,'Excluir fluxo',()=>gravar(()=>{r.fluxos.splice(r.fluxos.indexOf(f),1);abrir(r.fluxos[0])}));
   const n=f.nos.find(v=>v.id===selecao)||f.nos.find(v=>v.id===f.inicio)||f.nos[0];
   if(n?.op!=='se')saida='prox';
   const rotuloNo=v=>v.id+' · '+operacoes[v.op];
   const links={'':'Encerrar',...Object.fromEntries(f.nos.map(v=>[v.id,rotuloNo(v)]))};
   const ligar=(pai,k,t,obj,id)=>{
     const lista={...links};if(obj!==f)delete lista[obj.id];
     escolha(pai,t,id,lista,obj[k],valor=>gravar(()=>obj[k]=valor));
   };
   ligar(ajustes,'inicio','Primeiro bloco',f,'entrada30');
   const eventoAtual=el(raiz,'div',eventos[f.evento]+' → '+(f.inicio||'Adicione o primeiro bloco'));
   eventoAtual.style.cssText='padding:10px;color:#0e2734;background:#84d1bd;border-radius:8px;margin-top:9px;font-weight:700';
   if(n){
     const grafico=el(raiz,'div','');grafico.style.cssText='max-height:265px;overflow:auto;border-radius:7px;background:#0b1f2a;margin-top:7px';
     const base=el(grafico,'canvas','');base.id='grafo30';base.width=690;base.height=2*(f.nos.length*47+8);
     base.style.cssText='display:block;width:100%;cursor:pointer;touch-action:pan-y';
     const g=base.getContext('2d');g.scale(2,2);
     const y=i=>i*47+24,num=id=>f.nos.findIndex(v=>v.id===id);
     const campos=el(raiz,'div','');
     function desenho(){
       g.clearRect(0,0,345,base.height/2);
       g.font='bold 12px system-ui';g.textBaseline='middle';
       for(const [i,b] of f.nos.entries())for(const ramo of ['prox','senao']){
         if(!b[ramo])continue;
         const j=num(b[ramo]),desde=y(i)+(b.op==='se'?(ramo==='prox'?-7:7):0),ate=y(j);
         const x=267+((i*11+(ramo==='senao'?19:0))%64);
         g.strokeStyle=ramo==='prox'?'#67d7b8':'#ff936f';g.lineWidth=b===n?2:1;
         g.beginPath();g.moveTo(240,desde);g.lineTo(x,desde);g.lineTo(x,ate);g.lineTo(240,ate);g.lineTo(245,ate-3);g.moveTo(240,ate);g.lineTo(245,ate+3);g.stroke();
       }
       for(const [i,b] of f.nos.entries()){
         const cy=y(i);
         g.fillStyle=b===n?'#ffcf80':b.op==='se'?'#473b64':'#254857';
         g.beginPath();g.roundRect(6,cy-18,232,36,6);g.fill();
         g.fillStyle=b===n?'#172c37':'#fff2d6';g.fillText(rotuloNo(b),14,cy-7,155);
         g.font='11px system-ui';
         const valor=b.variavel?[b.variavel,testes[b.teste]||'',b.fonte||b.valor].join(' '):b.chave||b.titulo||b.texto||String(b.valor);
         g.fillText(valor,14,cy+7,155);
         g.fillText((b.op==='se'?'Sim ':'→ ')+(b.prox||'·'),174,cy+(b.op==='se'?-7:0));
         if('senao' in b)g.fillText('Não '+(b.senao||'·'),174,cy+7);
         g.font='bold 12px system-ui';
       }
     }
     desenho();grafico.scrollTop=Math.max(0,y(num(n.id))*grafico.clientWidth/345-106);
     base.onclick=e=>{
       const rect=base.getBoundingClientRect(),i=Math.floor((e.clientY-rect.top)*base.height/2/rect.height/47);
       if(f.nos[i]){abrir(f,f.nos[i]);render()}
     };
     escolha(campos,'Bloco selecionado','no30',Object.fromEntries(f.nos.map(v=>[v.id,rotuloNo(v)])),n.id,id=>{abrir(f,f.nos[num(id)]);render()});
     if('variavel' in n){
       const destino={...vars};if(n.op!=='se')delete destino.dia;
       campo(campos,'Variável',n,'variavel',destino);
     }
     if('chave' in n)campo(campos,['chamar','emitir','agendar'].includes(n.op)?'Nome exato do fluxo':'Nome da lista ou máquina',n,'chave');
     if('estado' in n)campo(campos,'Estado',n,'estado');
     if(n.op==='agendar')el(campos,'p','Valor em passos do protagonista.');
     if(n.op==='se')campo(campos,'Comparar',n,'teste',testes);
     if('fonte' in n)campo(campos,'Origem do valor',n,'fonte',{'':'Número abaixo',...vars});
     if('valor' in n)campo(campos,n.op==='visual'?'Sprite · vazio restaura':n.op==='gesto'?'Tecla de animação · 1 a 9':'Valor',n,'valor',n.op==='som'?sons:null);
     if(n.op==='fim')campo(campos,'Título',n,'titulo');
     if('texto' in n){campo(campos,'Mensagem',n,'texto');el(campos,'p','Use {dia}, {moedas} ou o código de uma variável entre chaves.')}
     campos.onchange=()=>{if(base.isConnected)desenho()};
     if(n.op!=='fim')ligar(campos,'prox',n.op==='se'?'Se verdadeiro':'Próximo',n,'prox30');
     if('senao' in n){
       ligar(campos,'senao','Se falso',n,'senao30');
       escolha(campos,'Adicionar bloco na saída','ramo30',{prox:'Sim',senao:'Não'},saida,v=>saida=v);
     }
     btn(campos,'Excluir bloco',()=>gravar(()=>{
       for(const b of f.nos)for(const k of ['prox','senao'])if(b[k]===n.id)b[k]=n.prox;
       if(f.inicio===n.id)f.inicio=n.prox;
       f.nos.splice(f.nos.indexOf(n),1);abrir(f);
     }));
   }
   el(raiz,'h3','Adicionar bloco');
   const botoes=grade(raiz);
   for(const [k,titulo] of Object.entries(operacoes)){
     const b=btn(botoes,'+ '+titulo,()=>gravar(()=>{
       const a=novoNo(f,k);
       if(!f.inicio)f.inicio=a.id;
       else if(n&&n.op!=='fim'){
         if(k!=='fim')a.prox=n[saida];
         n[saida]=a.id;
       }
       abrir(f,a);
     }));b.dataset.no30=k;
   }
   el(raiz,'p','Clique em um bloco e selecione o destino das saídas. Verde indica continuidade, laranja indica a alternativa. Após um final, um novo bloco fica solto até ser ligado.');
 }
 const api={criar,validar,editar,iniciar,opcoes,agir,evento,resumo,visual,sistema};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Blocos30=api;
})();



