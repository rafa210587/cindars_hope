'use strict';
(()=>{
 const coleta=()=>typeof module==='undefined'?Coleta50:require('./coleta50');
 const tabelas={
   peixes:'objeto item peso# noite# estacoes minimo# maximo#',recursos:'objeto item quantidade# dias# minimo# maximo#',desafios:'objeto tarefa origem inicio# fim# minimo# maximo#',finais:'objeto titulo texto',
   pessoas:'npc trabalho descanso inicio# fim# aniversario# romance#',
   falas:'npc id texto', escolhas:'npc origem texto destino',
   itens:'id nome valor# pilha# alimento# energia#',
   lojas:'id npc nome compra# venda#',estoque:'loja item quantidade#',
   receitas:'id nome produto quantidade# custo# ingredientes',festas:'dia# nome presente prato',
   historia:'id nome descricao npc ouro# profundidade# abates# custos',
   tarefas:'id npc tipo alvo quantidade# ouro# xp# amizade#',
   inimigos:'id nome hp# dano# defesa# xp# faixa# chefe#',
   habilidades:'id nome dano# mana# recarga# alcance# efeito potencia# duracao#',
   locais:'objeto funcao',animais:'id nome produto racao dias# quantidade#',
   cultivos:'id nome fruto dias#',preferencias:'npc item pontos#',cenas:'objeto titulo texto'
 };
 const nomes={peixes:'Pesca',recursos:'Coleta',desafios:'Objetivos locais',finais:'Desfechos',pessoas:'Rotinas e horários',falas:'Falas',escolhas:'Respostas',itens:'Itens',lojas:'Comerciantes',estoque:'Mercadorias',receitas:'Oficina',festas:'Festivais',historia:'Campanha',tarefas:'Missões locais',inimigos:'Inimigos',habilidades:'Grimório',locais:'Estações',animais:'Rebanho',cultivos:'Lavoura',preferencias:'Presentes',cenas:'Cenas'};
 const campos=k=>tabelas[k].split(' ').map(x=>x.replace('#',''));
 const criar=()=>Object.fromEntries(Object.keys(tabelas).map(k=>[k,[]]));
 const id=x=>typeof x==='string'&&/^[\p{L}\p{N}_.-]{1,110}$/u.test(x)&&!(x in Object.prototype)&&x!=='prototype';
 const exigir=(b,m)=>{if(!b)throw Error(m)};
 function linhas(k,t){
   if(!t.trim())return [];
   return t.replaceAll('\r','').split('\n').filter(x=>x.trim()).map((l,i)=>{
     const vs=l.split('\t'),keys=tabelas[k].split(' ');
     if(k==='habilidades'&&vs.length===6)vs.push('dano','0','0');
     if(k==='festas'&&vs.length===3)vs.push('');
     exigir(vs.length===keys.length,nomes[k]+' · linha '+(i+1)+' requer '+keys.length+' colunas.');
     return Object.fromEntries(keys.map((a,j)=>[a.replace('#',''),a.endsWith('#')?Number(vs[j]):vs[j].trim()]));
   });
 }
 const pares=t=>t?t.split(',').map(x=>{const [item,n]=x.split(':');exigir(id(item)&&Number.isSafeInteger(+n)&&+n>0,'Use item:quantidade nas receitas e custos.');return [item,+n]}):[];
 function validar(p,final=false){
   const a=p.vida50,objetos=new Set(p.mapas.flatMap(m=>m.objetos.map(o=>o.id)));
   for(const [k,l] of Object.entries(tabelas)){
     const r=a[k],ids=new Set();
     exigir(Array.isArray(r)&&r.length<=10000,'Tabela inválida · '+k);
     for(const [i,v] of r.entries()){
       const erro=nomes[k]+' · linha '+(i+1);
       for(const c of l.split(' ')){
         const n=c.replace('#',''),x=v[n];
         exigir(c.endsWith('#')?Number.isFinite(x)&&Math.abs(x)<=1e8:typeof x==='string'&&x.length<=4000&&!/[\t\r\n]/.test(x),erro+' · '+n);
         if(!(k==='desafios'&&n==='origem')&&['id','npc','objeto','item','produto','loja','origem','destino','racao','fruto','presente'].includes(n)&&x)exigir(id(x),erro+' · código '+x);
       }
       if(v.id!==undefined){
         const cod=k==='falas'?v.npc+'/'+v.id:v.id;
         exigir(id(v.id)&&!ids.has(cod),erro+' · código ausente ou repetido '+cod);ids.add(cod);
       }
       if(k==='pessoas')exigir(v.inicio>=0&&v.fim<=24&&v.inicio<v.fim,erro+' · horário');
       if(k==='locais')exigir(['oficina','curral','horta','diario','mina','pesca'].includes(v.funcao),erro+' · estação');
       if(k==='itens')exigir(v.valor>=0&&v.pilha>=1,erro+' · preço ou pilha');
       if(k==='lojas')exigir(v.compra>=0&&v.venda>=0,erro+' · margem');
       if(k==='receitas'){pares(v.ingredientes);exigir(v.custo>=0&&v.quantidade>0,erro)}
       if(k==='historia')pares(v.custos);
       if(final&&k!=='lojas'&&(v.npc||v.objeto))exigir(objetos.has(v.npc||v.objeto),erro+' · personagem ou peça ausente '+(v.npc||v.objeto));
     }
   }
   coleta().validar(a,final);
   if(final){
     const falas=new Set(a.falas.map(x=>x.npc+'/'+x.id));
     for(const e of a.escolhas)for(const x of [e.origem,e.destino])if(x)exigir(falas.has(e.npc+'/'+x),'Fala ausente · '+e.npc+' '+x);
     for(const e of a.estoque)exigir(a.itens.some(v=>v.id===e.item)&&a.lojas.some(v=>v.id===e.loja),'Estoque sem loja ou item · '+e.item);
   }
 }
 let atual='pessoas';
 function editar({p,raiz:F,mudar,el,btn,render}){
   el(F,'h2','Vida e campanha');
   if(!p.vida50){btn(F,'Criar catálogos',()=>mudar(()=>p.vida50=criar())).id='ativar-vida50';return}
   const a=p.vida50,s=el(F,'select','');s.id='tabela50';
   for(const k of Object.keys(tabelas))s.add(new Option(nomes[k]+' · '+a[k].length,k));
   s.value=atual;s.onchange=()=>{atual=s.value;render()};
   const k=atual,r=a[k],cs=campos(k);
   el(F,'p','Edite uma linha ou cole colunas separadas por tabulação. A ordem define a sequência da campanha.');
   if(k==='locais')el(F,'p','Funções · oficina, curral, horta, diario, mina e pesca.');
   if(k==='receitas'||k==='historia')el(F,'p','Exemplo de custo ou ingredientes · pedra:2,ferro:1');
   if(k==='falas')el(F,'p','A primeira fala de cada personagem abre a conversa. Ligue as respostas na tabela Respostas.');
   const filtros=el(F,'input',''),lista=el(F,'select','');filtros.placeholder='Pesquisar';lista.id='registro50';
   function atualizar(){
     lista.replaceChildren(new Option('Novo registro',''));
     r.forEach((v,i)=>{const txt=Object.values(v).join(' · ');if(txt.toLowerCase().includes(filtros.value.toLowerCase()))lista.add(new Option(txt.slice(0,80),i))});
     lista.onchange();
   }
   const form=el(F,'div',''),inputs=cs.map(c=>el(el(form,'label',c),'input',''));
   lista.onchange=()=>inputs.forEach((a,i)=>a.value=r[lista.value]?.[cs[i]]??'');filtros.oninput=atualizar;atualizar();
   btn(F,'Gravar registro',()=>mudar(()=>{const [v]=linhas(k,inputs.map(i=>i.value).join('\t'));exigir(v,'Preencha a linha.');r[lista.value===''?r.length:+lista.value]=v}));
   btn(F,'Remover registro',()=>{if(lista.value!=='')mudar(()=>r.splice(+lista.value,1))});
   const d=el(F,'details','');el(d,'summary','Planilha em lote');el(d,'p',cs.join(' · '));
   const t=el(d,'textarea','');t.rows=10;t.wrap='off';t.id='dados50';t.value=r.map(v=>cs.map(c=>v[c]).join('\t')).join('\n');
   btn(d,'Substituir tabela',()=>mudar(()=>a[k]=linhas(k,t.value))).id='gravar-tabela50';
 }
 function iniciar(p,s){s.vida50={etapa:0,xp:0,bolsa:{},vinculo:{},falas:{},visitas:{},concluidas:[],estoque:{},curral:{},plantas:{},feito:{},festas:[],fome:0,energia:p.moldura53?.vigor??0};
   for(const item of p.rpg50?.itens||[])if(item.vidaId)s.vida50.bolsa[item.vidaId]=item.inicio;
 }
 function resumo(p,s){
   const a=p.vida50,v=s.vida50,q=a.historia[v.etapa],f=a.festas.find(x=>x.dia===(s.dia-1)%112+1);
   return [v.alertas52?.length?'Sem correspondência na conversão · '+v.alertas52.join(', '):'',q?q.nome+' · '+q.descricao:'',f?.nome,'Moedas '+s.moedas+' · XP '+v.xp,...Object.entries(v.bolsa).filter(([,n])=>n).map(([k,n])=>(a.itens.find(x=>x.id===k)?.nome||k)+' × '+n)].filter(Boolean).join('\n');
 }
 function opcoes(p,s,o,l){
   const a=p.vida50;
   if(['peixes','recursos','desafios','finais'].some(t=>a[t].some(x=>x.objeto===o.id))||a.pessoas.some(x=>x.npc===o.id)||a.falas.some(x=>x.npc===o.id)||a.locais.some(x=>x.objeto===o.id)||a.cenas.some(x=>x.objeto===o.id))
     l.push({id:'vida50',nome:o.tipo==='pessoa'?'Conversar e negociar':'Explorar',detalhe:'',bloqueio:''});
 }
 function rotina(p,s,npc){
   const v=p.vida50.pessoas.find(x=>x.npc===npc),h=(8+Math.floor((s.passos50||0)/12))%24;
   return {h,ativa:!v||h>=v.inicio&&h<v.fim,texto:v?(h>=v.inicio&&h<v.fim?v.trabalho:v.descanso):''};
 }
 function opcoesRurais52({a,s,v,local,add,receber,pagar,contar,nome}){
   if(local('diario')){
     for(const [chave,titulo] of [['bau52','Baú'],['envio52','Remessa']]){
       const deposito=v[chave];
       for(const [i,n] of Object.entries(deposito))if(n&&a.itens.some(x=>x.id===i))
         add(titulo+' · retirar '+nome(i)+' × '+n,()=>{receber(i,n);delete deposito[i]});
       if(chave==='bau52')for(const [i,n] of Object.entries(v.bolsa))if(n)
         add(titulo+' · guardar '+nome(i),()=>{pagar(0,[[i,1]]);deposito[i]=(deposito[i]||0)+1});
     }
   }
   if(local('horta')&&v.canteiros52.length){
     const livre=v.canteiros52.findIndex(b=>!b.seed);
     if(livre>=0)for(const r of a.cultivos)add('Plantar '+r.nome+' · canteiro '+(livre+1),()=>{
       pagar(0,[[r.id,1]]);Object.assign(v.canteiros52[livre],{seed:r.id,tilled:true,age:0,watered:false,ultimoDia:s.dia});contar('Plant',r.id);
     });
     for(const [i,b] of v.canteiros52.entries()){
       const r=a.cultivos.find(x=>x.id===b.seed);if(!r)continue;
       const idade=b.age+(b.watered&&b.ultimoDia<s.dia?1:0),onde=' · canteiro '+(i+1);
       if(idade>=r.dias)add('Colher '+nome(r.fruto)+onde,()=>{
         receber(r.fruto,1);contar('Harvest',r.fruto);contar('Harvest','any');
         v.canteiros52[i]={tilled:true,age:0,seed:null,watered:false,fert:false,ultimoDia:s.dia};
       });
       else if(!b.watered||b.ultimoDia<s.dia)add('Regar '+r.nome+onde,()=>{b.age=idade;b.watered=true;b.ultimoDia=s.dia});
     }
   }
   if(local('curral'))for(const [key,x] of Object.entries(v.rebanho52)){
     const r=a.animais.find(t=>t.id===key.split('#')[0]);if(!r)continue;
     const animal=r.nome+' '+(key.split('#')[1]||'1');
     const avancar=x.fed===x.ultimoDia&&s.dia>x.ultimoDia;
     const dias=(x.days||0)+(avancar&&!x.growing?1:0),estoque=x.stock+Math.floor(dias/r.dias)*r.quantidade;
     function atualizar(){x.days=dias%r.dias;x.stock=estoque;if(avancar&&x.growing)x.growing--;x.ultimoDia=s.dia}
     if(estoque)add('Recolher '+animal+' × '+estoque,()=>{atualizar();receber(r.produto,estoque);x.stock=0});
     if(x.fed!==s.dia)add('Alimentar '+animal,()=>{pagar(0,[[r.racao,1]]);atualizar();x.fed=s.dia});
   }
 }
 function opcoesVida(p,s,o){
   const a=p.vida50,v=s.vida50,k=o.id,l=[],b=v.bolsa;
   const add=(rotulo,fn)=>l.push({rotulo,fn});
   const nome=i=>a.itens.find(x=>x.id===i)?.nome||i;
   function receber(i,n){exigir(id(i)&&Number.isSafeInteger(n)&&n>0,'Item inválido.');b[i]=(b[i]||0)+n}
   function pagar(c,ingredientes=[]){
     exigir(s.moedas>=c,'Moedas insuficientes.');
     for(const [i,n] of ingredientes){exigir((b[i]||0)>=n,'Falta '+nome(i));b[i]-=n}
     s.moedas-=c;
   }
   function contar(tipo,i){const key=tipo+'/'+i;v.feito[key]=(v.feito[key]||0)+1}
   const pessoa=a.pessoas.find(x=>x.npc===k),fala=a.falas.find(x=>x.npc===k&&(!v.falas[k]||x.id===v.falas[k]));
   if(pessoa||fala){
     add('Cumprimentar',()=>{
       if(v.visitas[k]!==s.dia){v.visitas[k]=s.dia;v.vinculo[k]=(v.vinculo[k]||0)+1}
       contar('Talk',k);delete v.falas[k];return o.texto;
     });
     for(const e of a.escolhas.filter(e=>e.npc===k&&e.origem===fala?.id))add(e.texto,()=>{v.falas[k]=e.destino;contar('Talk',k);return e.destino?'':o.texto});
     if(v.falas[k])add('Recomeçar diálogo',()=>{delete v.falas[k]});
     for(const [i,n] of Object.entries(b))if(n>0&&v.presentes52?.[k]!==s.dia)add('Oferecer '+nome(i),()=>{
       pagar(0,[[i,1]]);const pontos=a.preferencias.find(x=>x.npc===k&&x.item===i)?.pontos??1;
       if(v.presentes52)v.presentes52[k]=s.dia;v.vinculo[k]=(v.vinculo[k]||0)+pontos*(pessoa?.aniversario===(s.dia-1)%112+1?3:1);return 'Afinidade '+v.vinculo[k];
     });
     if(pessoa?.romance&&v.vinculo[k]>=10&&!v.par)add('Propor namoro',()=>{v.par=k;return 'Agora vocês formam um casal.'});
   }
   const local=t=>a.locais.some(x=>x.objeto===k&&x.funcao===t),d=s.profundezas50||{};
   const q=a.historia[v.etapa];
   if(q&&((q.npc&&q.npc===k)||(!q.npc&&local('diario'))))add('Missão · '+q.nome,()=>{
     exigir((d.maximo||0)>=q.profundidade&&(d.abates||0)>=q.abates,'Explore mais a caverna.');
     pagar(0,pares(q.custos));s.moedas+=q.ouro;v.etapa++;while(v.etapa<a.historia.length&&v.capitulos52?.includes(a.historia[v.etapa].id))v.etapa++;return 'Concluída · '+q.nome;
   });
   const tarefa=a.tarefas.find(x=>x.npc===k&&!v.concluidas.includes(x.id));
   if(tarefa)add(tarefa.tipo+' · '+nome(tarefa.alvo)+' × '+tarefa.quantidade,()=>{
     const x=tarefa;exigir((v.vinculo[k]||0)>=x.amizade,'Aumente a amizade.');
     coleta().entregar({a,s,v,tarefa:x,pagar});
     v.concluidas.push(x.id);v.xp+=x.xp;s.moedas+=x.ouro;return 'Tarefa concluída.';
   });
   for(const loja of a.lojas.filter(x=>x.npc===k))for(const item of a.estoque.filter(x=>x.loja===loja.id)){
     const i=item.item,z=loja.id+'/'+i,valor=a.itens.find(x=>x.id===i)?.valor||1;
     const preco=Math.ceil(valor*loja.compra),resto=v.dia52&&v.dia52!==s.dia?item.quantidade:v.estoque[z]??item.quantidade;
     add('Comprar '+nome(i)+' · '+preco+' moedas',()=>{exigir(rotina(p,s,k).ativa,'Loja fechada.');exigir(resto!==0,'Esgotado.');pagar(preco);receber(i,1);if(resto>0)v.estoque[z]=resto-1;return nome(i)});
     if(b[i])add('Vender '+nome(i),()=>{pagar(0,[[i,1]]);s.moedas+=Math.floor(valor*loja.venda);if(resto>=0)v.estoque[z]=resto+1;return 'Vendido.'});
   }
   if(local('oficina'))for(const r of a.receitas)add('Fabricar '+r.nome+' · '+r.custo,()=>{pagar(r.custo,pares(r.ingredientes));receber(r.produto,r.quantidade);contar('Craft',r.id);contar('Craft',r.produto);return r.nome});
   if(v.canteiros52)opcoesRurais52({a,s,v,local,add,receber,pagar,contar,nome});
   if(local('curral'))for(const r of a.animais){
     const data=v.curral[r.id];if(!data)add('Alimentar '+r.nome,()=>{pagar(0,[[r.racao,1]]);v.curral[r.id]=s.dia+r.dias;return 'Produção no dia '+v.curral[r.id]});
     else if(s.dia>=data)add('Recolher '+nome(r.produto),()=>{receber(r.produto,r.quantidade);delete v.curral[r.id]});
   }
   if(local('horta')&&!v.canteiros52?.length){
     const c=v.plantas[k];
     if(c)add('Colher '+nome(c.fruto),()=>{exigir(s.dia>=c.dia,'Aguarde o dia '+c.dia);receber(c.fruto,1);contar('Harvest',c.fruto);contar('Harvest','any');delete v.plantas[k]});
     else for(const r of a.cultivos)add('Plantar '+r.nome,()=>{pagar(0,[[r.id,1]]);v.plantas[k]={fruto:r.fruto,dia:s.dia+r.dias};contar('Plant',r.id)});
   }
   if(local('diario')){
     add('Descansar',()=>{s.dia++;v.estoque={};return 'Dia '+s.dia});
     for(const f of a.festas)if(f.dia===(s.dia-1)%112+1&&!v.festas.includes(s.dia))add('Participar · '+f.nome,()=>{if(f.prato)receber(f.prato,1);if(f.presente)receber(f.presente,1);v.festas.push(s.dia)});
   }
   for(const item of a.itens)if(b[item.id]&&(item.alimento||item.energia))add('Consumir '+item.nome,()=>{pagar(0,[[item.id,1]]);v.fome+=item.alimento;v.energia+=item.energia;return item.nome});
   coleta().opcoes({a,s,v,k,local,add,receber,pagar,contar,nome});
   if(v.etapa===a.historia.length)for(const fim of a.finais)if(fim.objeto===k)add(fim.titulo,()=>{s.final=fim.titulo;s.desfecho=fim.texto});
   return {l,fala};
 }
 function agir(p,s,cmd){
   const o=p.mapas.find(m=>m.id===s.mapa).objetos.find(o=>o.id===cmd.objeto);
   const op=[];if(o)opcoes(p,s,o,op);
   exigir(op.length&&Object.keys(cmd).length===3&&Number.isInteger(cmd.indice),'Ação inválida.');
   const compartilhada=p.rpg50?.itens.some(i=>i.vidaId);
   const parcial=compartilhada?{...s,vida50:structuredClone(s.vida50)}:s;
   if(parcial.vida50.dia52&&parcial.vida50.dia52!==s.dia){parcial.vida50.dia52=s.dia;parcial.vida50.estoque={}}
   const a=opcoesVida(p,parcial,o).l[cmd.indice];exigir(a,'Escolha ausente.');
   const texto=a.fn()||a.rotulo;
   if(compartilhada){
     for(const item of p.rpg50.itens)if(item.vidaId){
       const n=parcial.vida50.bolsa[item.vidaId]??0;
       exigir(Number.isSafeInteger(n)&&n>=0,'Quantidade inválida · '+item.nome);
     }
     Object.assign(s.vida50.bolsa,parcial.vida50.bolsa);parcial.vida50.bolsa=s.vida50.bolsa;
     Object.assign(s.vida50,parcial.vida50);parcial.vida50=s.vida50;
     Object.assign(s,parcial);
     const z=s.rpg50;
     p.rpg50.itens.forEach((item,i)=>{
       if(!item.vidaId||s.vida50.bolsa[item.vidaId])return;
       if(z.arma===i+1)z.arma=0;
       if(z.armadura===i+1)z.armadura=0;
       z.uso[i+1]=item.duracao;z.qualidade[i+1]=1;
     });
   }
   return texto;
 }
 function abrir(p,s,o,enviar,fechar){
   const d=document.createElement('dialog');d.id='vida50';
   d.style.cssText='margin:auto;padding:22px;background:#122e39;color:#fff0cd;border:1px solid #e1b56c;width:min(620px,94vw);height:fit-content;max-height:90dvh;overflow:auto;border-radius:16px;font:16px/1.5 system-ui';
   document.body.append(d);
   function criar(tag,t){const el=document.createElement(tag);el.textContent=t;d.append(el);return el}
   d.onclose=()=>{d.remove();fechar()};
   function mostrar(msg){
     d.replaceChildren();const {l,fala}=opcoesVida(p,s,o),v=s.vida50,r=rotina(p,s,o.id);
     const sair=criar('button','Voltar');sair.id='vida-sair50';sair.style.float='right';sair.onclick=()=>d.close();
     const foto=p.imagens50&&Imagens50.retrato(p,o.id);
     if(foto){const i=criar('img','');i.src=foto;i.alt=o.nome;i.style.cssText='float:left;width:96px;max-width:28%;margin:0 14px 10px 0;border-radius:10px'}
     criar('strong',o.nome+' · '+r.h+'h');if(r.texto)criar('p',r.texto+' · Afinidade '+(v.vinculo[o.id]||0));
     for(const c of p.vida50.cenas)if(c.objeto===o.id){criar('h3',c.titulo);criar('p',c.texto)}
     if(v.romances52?.[o.id])criar('p','Relacionamento · etapa '+v.romances52[o.id]);
     if(fala)criar('p',fala.texto);
     if(msg)criar('p',msg).style.color='#fed37b';
     criar('p',resumo(p,s)).style.whiteSpace='pre-line';
     if(l.length>12){const f=criar('input','');f.placeholder='Filtrar ações';f.oninput=()=>{for(const b of d.querySelectorAll('[data-vida]'))b.hidden=!b.textContent.toLowerCase().includes(f.value.toLowerCase())}}
     for(const [i,a] of l.entries()){
       const b=criar('button',a.rotulo);b.dataset.vida=i;b.style.margin='4px';b.onclick=()=>{
         try{const msg=enviar({tipo:'vida50',objeto:o.id,indice:i});if(s.final)d.close();else mostrar(msg)}catch(e){mostrar(e.message)}
       };
     }
     d.scrollTop=0;
   }
   mostrar();d.showModal();
 }
 const api={validar,iniciar,opcoes,agir,editar,abrir,criar,resumo,rotina,linhas,tabelas,opcoesVida};
 if(typeof module==='undefined')globalThis.Vida50=api;else module.exports=api;
})();
