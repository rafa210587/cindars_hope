'use strict';
(()=>{
 const $=id=>document.getElementById(id),F=$('form'),c=$('mapa'),ctx=c.getContext('2d'),V=VistaRotas;
 const base=ModeloRotas,clone=structuredClone;
 let guia="rosto",modeloInserir=null,elenco=null,perfilId='player',vista='downright',andar=true;
 let rascunho=!base;
 let p=Personagens.completar(base?clone(base):Mapas20.vazio()),indice=0,aba='historia',id,cam,hits=[],hover=-1,antes=[],depois=[];
 const mapa=()=>p.mapas[indice],tool=()=>$('ferramenta').value;
 function aviso(t,ruim=false){$('aviso').textContent=t;$('aviso').className=ruim?'erro':'';}
 function el(p,t,texto){const a=document.createElement(t);a.textContent=texto;p.append(a);return a;}
 function btn(p,t,fn){const a=el(p,'button',t);a.onclick=fn;return a;}
 function seguro(fn){return async(...args)=>{try{await fn(...args);}catch(e){aviso(e.message,true);}};}
 function render(){
   indice=Math.min(indice,p.mapas.length-1);
   $('voltar').disabled=!antes.length;$('refazer').disabled=!depois.length;
   $('ilha').replaceChildren(...p.mapas.map((m,i)=>new Option((i+1)+' · '+m.nome,i)));
   $('ilha').value=indice;
   if(!mapa().objetos.some(o=>o.id===id))id=mapa().objetos[0]?.id;
   for(const b of document.querySelectorAll('[data-aba]'))b.classList.toggle('ativo',b.dataset.aba===aba);
   form();desenhar(performance.now());
 }
 function mudar(fn,recriar=true){
   const velha=clone(p),modo=rascunho;
   try{
     fn();
     if(!rascunho)Rotas.validar(p);
     else{
       Personagens.tabela(p.elenco);
       ManequimEngine.medidas(p.medidas||{},'player');
       for(const [k,api] of Object.entries({mochila53:Mochila53,cultivo53:Cultivo53,chao53:Chao53,pecas53:Pecas53,moldura53:Moldura53,atlas50:Atlas50,imagens50:Imagens50,rotinas50:Rotinas50,vida50:Vida50,rpg50:Rpg50,ambiente50:Ambiente50,regioes50:Regioes50,profundezas50:Profundezas50,efeitos50:Efeitos50,artes30:Artes30,casas30:Casas30,blocos30:Blocos30,telas30:Telas30,fisica30:Fisica30,biblioteca30:Biblioteca30,voo20:Voo20,painel20:Painel20,poses20:Poses20,mundo20:Mundo20}))if(p[k])api.validar(p);
     }
     if(JSON.stringify(p)!==JSON.stringify(velha)){
       antes.push({p:velha,rascunho:modo});if(antes.length>60)antes.shift();depois=[];
       aviso(rascunho?'Em construção · use Verificar antes de exportar.':'Projeto válido. Salve o JSON para guardar a edição.');
     }
     if(recriar)render();else{$('voltar').disabled=!antes.length;$('refazer').disabled=true;}
   }catch(e){p=velha;rascunho=modo;aviso(e.message,true);render();}
 }
 function campo(pai,t,obj,k,op){
   const l=el(pai,'label',t),longos=['abertura','texto','carta','dica','eco','melodia','acordes','ajudaTexto'];
   const a=el(l,op?'select':longos.includes(k)?'textarea':'input','');
   if(op)for(const [v,label] of Object.entries(op))a.add(new Option(label,v));
   else if(k==='cor')a.type='color';
   else if(typeof obj[k]==='number')a.type='number';
   a.value=obj[k];a.dataset.campo=k;
   a.onchange=()=>mudar(()=>{
     if(a.type==='number'&&!a.value.trim())throw Error('Informe um número.');
     obj[k]=typeof obj[k]==='number'?Number(a.value):a.value.trim();
     if(k==='nome'&&obj.tipo==='pessoa')p.elenco[obj.id].nome=obj.nome;
     if(k==='protagonista')p.elenco.player.nome=obj[k];
     if(k==='tema'&&p.mundo20?.ambientes[obj.id]){
       const padrao=Mundo20.bioma(obj),alvo=p.mundo20.ambientes[obj.id];
       for(const chave of Object.keys(padrao))if(chave.startsWith('tom')||chave==='solY')alvo[chave]=padrao[chave];
     }
     a.value=obj[k];
   },k==='nome');
   return a;
 }
 function historia(){
   el(F,'h2','Sua campanha');if(rascunho)el(F,'p','Crie as ilhas e insira as peças. Salvar JSON guarda o trabalho em andamento. Verificar mostra o que falta para publicar.');campo(F,'Título',p,'titulo');campo(F,'Código do projeto',p,'id');campo(F,'Protagonista',p,'protagonista');
   const a=p.identidade;
   if(a){
     campo(F,'Série',a,'serie');campo(F,'Frase de capa',a,'lema');
     campo(F,'Título da abertura',a,'prologo');campo(F,'Primeira ação',a,'chamada');
   }
   campo(F,'Prólogo',p,'abertura');
   if(!p.gravacao50)btn(F,'Configurar gravações',()=>mudar(()=>p.gravacao50={espacos:3,modo:'auto'})).id='salvar50';
   else{
     campo(F,'Espaços de partida · 1 a 6',p.gravacao50,'espacos');
     if(p.modo30){
       const a=el(el(F,'label','Aceitar importação parcial web v2 · exige Vida e RPG'),'input','');a.id='legado51';a.type='checkbox';a.checked=!!p.gravacao50.legado51;
       a.onchange=()=>mudar(()=>{if(a.checked)p.gravacao50.legado51=true;else delete p.gravacao50.legado51});
     }
     campo(F,'Salvar',p.gravacao50,'modo',{auto:'Ao interagir',manual:'Pelo menu'});
   }
   el(F,'p','Na aba Peças, selecione um destinatário para escrever uma carta, ou o farol para editar os finais.');
 }
 function codigo(prefixo){
   const ids=new Set([...Object.keys(p.elenco),...Object.keys(p.medidas||{}),...p.mapas.flatMap(m=>[m.id,...m.objetos.map(o=>o.id)])]);
   let n=1;while(ids.has(prefixo+n))n++;return prefixo+n;
 }
 function codigoEditavel(pai,obj,lista){
   const a=el(el(pai,'label','Identificador'),'input','');a.value=obj.id;a.dataset.codigo=obj.id;
   a.onchange=()=>mudar(()=>{
     const k=a.value.trim(),old=obj.id;
     if(k===old)return;
     const todos=lista||p.mapas.flatMap(m=>[m,...m.objetos]);
     if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,69}$/.test(k)||k in Object.prototype||['player','prototype'].includes(k)||todos.some(o=>o.id===k))throw Error('Use um identificador único começando por letra.');
     if(!lista){
       if(p.elenco[k]||p.medidas?.[k])throw Error('ID ocupado por modelo ou medidas.');
       if(p.inicio.mapa===old)p.inicio.mapa=k;
       for(const m of p.mapas)for(const o of m.objetos)if(o.liga===old)o.liga=k;
       for(const t of [p.elenco,p.medidas,p.mundo20?.ambientes,p.mundo20?.pecas,p.poses20,p.artes30?.rigs,p.casas30,p.fisica30])if(t?.[old]){t[k]=t[old];delete t[old];}
       for(const item of p.regras20?.itens||[])for(const chave of ['fonte','mercado'])if(item[chave]===old)item[chave]=k;
       for(const r of [...(p.regras20?.acoes||[]),...(p.regras20?.finais||[])]){
         if(r.objeto===old)r.objeto=k;
         if(r.se.startsWith(old+'/'))r.se=k+r.se.slice(old.length);
       }
       for(const e of p.regras20?.etapas||[])if(e.id===old)e.id=k;
       for(const f of p.blocos30?.fluxos||[])if(f.objeto===old)f.objeto=k;
       for(const t of p.telas30?.telas||[])for(const a of t.itens)if(a.alvo===old)a.alvo=k;
       for(const d of Object.values(p.fisica30||{})){
         if(d.alvo===old)d.alvo=k;
         for(const i in d.areas)if(d.areas[i]===old)d.areas[i]=k;
       }
       for(const tabela of [p.rotinas50,p.ambiente50,p.imagens50?.mundo,p.imagens50?.retratos,p.biblioteca30?.vinculos,...Object.values(p.ambiente50||{}).map(a=>a.luzes)])if(tabela?.[old]){tabela[k]=tabela[old];delete tabela[old]}
       for(const par of p.regioes50||[])if(par.includes(old))par[par.indexOf(old)]=k;
       for(const r of p.atlas50?.recortes||[]){if(r[0]===old)r[0]=k;if(r[0]==='@'+old)r[0]='@'+k}
       for(const tabela of Object.values(p.vida50||{}))for(const linha of tabela){
         if(linha.npc===old)linha.npc=k;
         if(linha.objeto===old)linha.objeto=k;
       }
       if(p.profundezas50?.portal===old)p.profundezas50.portal=k;
       for(const posto of p.rpg50?.postos||[])if(posto.objeto===old)posto.objeto=k;
       if(id===old)id=k;
     }
     if(lista&&p.regras20){
       const dona=mapa().objetos.find(a=>a.finais===lista||a.respostas===lista);
       for(const r of [...p.regras20.acoes,...p.regras20.finais]){
         if(r.se===dona.id+'/'+old)r.se=dona.id+'/'+k;
         if(dona.finais&&p.regras20.finais.includes(r)&&r.id===old)r.id=k;
       }
     }
     obj.id=k;
   });
 }
 function ferramentas(){
   const m=mapa();
   const bloco=el(F,'details','');bloco.open=!m.objetos.length;el(bloco,'summary','Inserir por coordenadas');
   const linha=el(bloco,'div','');linha.className='pares';
   const tipo=el(el(linha,'label','Peça'),'select','');tipo.id='tipo20';
   for(const op of $('ferramenta').querySelectorAll('optgroup:last-child option'))tipo.add(new Option(op.textContent,op.value));
   const entrada=(t,k,v)=>{
     const a=el(el(linha,'label',t),'input','');a.id=k;a.type='number';a.value=v;return a;
   };
   const x=entrada('Coluna','coluna20',1),y=entrada('Linha','linha20',1);
   function colocar(inicio){
     const a=x.valueAsNumber-1,b=y.valueAsNumber-1;
     if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>=m.w||b<0||b>=m.h)return aviso('Coordenada fora do mapa.',true);
     aplicarFerramenta(inicio?'inicio':tipo.value,b*m.w+a);
   }
   btn(bloco,'Inserir peça',()=>colocar(false)).id='inserir20';
   if(!indice)btn(bloco,'Definir início',()=>colocar(true)).id='inicio20';
 }
 function api(){return {p,raiz:F,el,btn,campo,mudar,mapa,render,aviso,aba};}
 function ilha(){
   const m=mapa();
   el(F,'h2','Ilha '+(indice+1));
   codigoEditavel(F,m);

   if(p.mapas.length<(p.modo30?64:12))btn(F,'Acrescentar ilha vazia',()=>mudar(()=>{
     rascunho=true;p.mapas.push(Mapas20.ilha(codigo('ilha')));indice=p.mapas.length-1;
   })).id='mais-ilha';
   campo(F,'Nome',m,'nome');campo(F,'Paisagem',m,'tema',{correio:'Campo dourado',sal:'Salinas',sineta:'Sinetas',bruma:'Bruma',aurora:'Aurora'});
   if(!p.modo30&&(rascunho||indice!==p.mapas.length-1)){
     el(F,'h3','Custo da próxima rota');
     for(const k of ['fibra','cristal','moedas'])campo(F,k,m.custo,k);
   }
   if(base&&p.mapas.length<12&&!rascunho)btn(F,'Inserir nova ilha',()=>mudar(()=>{
     const n=clone(base.mapas[0]);n.nome='Nova ilha';n.id=codigo('ilha');n.tema='bruma';
     n.objetos=n.objetos.filter(o=>o.tipo!=='correio'&&o.tipo!=='pessoa');n.objetos.forEach((o,i)=>{o.id=n.id+'_'+i;if(o.tipo==='moinho')o.liga='';});
     indice=Math.min(indice+1,p.mapas.length-1);p.mapas.splice(indice,0,n);
   })).id='clonar-ilha';
   if(indice>0&&(rascunho||indice<p.mapas.length-1))btn(F,'Remover ilha',()=>mudar(()=>{p.mapas.splice(indice,1);indice--;}));
   if(indice>0&&indice<p.mapas.length-1){
     const mover=delta=>mudar(()=>{
       const novo=indice+delta;
       [p.mapas[indice],p.mapas[novo]]=[p.mapas[novo],p.mapas[indice]];indice=novo;
     });
     if(indice>1)btn(F,'Antecipar ilha',()=>mover(-1));
     if(indice<p.mapas.length-2)btn(F,'Adiar ilha',()=>mover(1));
   }
   const perspectiva=el(el(F,'label','Projeção exterior'),'select','');perspectiva.id='camera51';
   perspectiva.add(new Option('Isométrica','iso'));perspectiva.add(new Option('Frontal elevada','frontal'));
   perspectiva.value=m.frontal51?'frontal':'iso';
   perspectiva.onchange=()=>mudar(()=>Planilhas51.projetar(p,m,perspectiva.value==='frontal'));
   Mapas20.editar(api());
   el(F,'p','Use a ferramenta de terreno e clique no mapa para pintar. Cada ilha precisa de um porto acessível. O início e o farol ficam nas extremidades da viagem.');
 }
 function pecas(){
   const m=mapa(),o=m.objetos.find(a=>a.id===id);
   el(F,'h2','Peças e pessoas');ferramentas();if(!o)return;codigoEditavel(F,o);
   const sel=el(F,'select','');sel.id='peca';for(const a of m.objetos)sel.add(new Option(a.nome+' · '+a.id,a.id));sel.value=id;
   sel.onchange=()=>{id=sel.value;render();};
   el(F,'p',o.tipo+' · coluna '+(o.i%m.w+1)+' · linha '+(Math.floor(o.i/m.w)+1));
   btn(F,'Mover',()=>{$('ferramenta').value='mover';aviso('Clique no novo ponto de apoio.');});
   btn(F,'Remover',()=>mudar(()=>{
     m.objetos.splice(m.objetos.indexOf(o),1);
     if(p.mundo20)delete p.mundo20.pecas[o.id];
   }));
   campo(F,'Nome',o,'nome');if(o.tipo!=='arvore')campo(F,'Apresentação',o,'texto');
   if(o.tipo==='moinho'){
     campo(F,'Orientação inicial',o,'inicial',MotorRotas.direcoes);
     campo(F,'Orientação desejada',o,'meta',MotorRotas.direcoes);
     campo(F,'Pista',o,'dica');
     campo(F,'Também gira',o,'liga',Object.fromEntries([['','Nenhum'],...m.objetos.filter(a=>a!==o&&a.tipo==='moinho').map(a=>[a.id,a.nome])]));
   }
   if(o.tipo==='pessoa'){btn(F,'Editar aparência',()=>{perfilId=o.id;aba='elenco';render();});campo(F,'Carta',o,'carta');}
   if('quantidade' in o)campo(F,'Quantidade',o,'quantidade');
   const lista=o.respostas||o.finais;
   if(lista){
     for(const [n,r] of lista.entries()){
       const caixa=el(F,'details','');el(caixa,'summary',(n+1)+' · '+r.nome);
       codigoEditavel(caixa,r,lista);campo(caixa,'Escolha',r,'nome');
       if(o.finais)campo(caixa,'Título do final',r,'titulo');
       campo(caixa,'Resultado',r,'texto');
       if(o.respostas){
         campo(caixa,'Recompensa',r,'efeito',{fibra:'Fibra',cristal:'Cristal',moedas:'Moedas'});
         campo(caixa,'Quantidade',r,'quantidade');campo(caixa,'Trecho do epílogo',r,'eco');
       }
       if(lista.length>2)btn(caixa,'Remover escolha',()=>mudar(()=>lista.splice(n,1)));
     }
     if(lista.length<6)btn(F,'Adicionar escolha',()=>mudar(()=>{
       let num=1;while(lista.some(o=>o.id==='op'+num))num++;
       lista.push({...lista[0],id:'op'+num,nome:'Nova escolha'});
     }));
   }
 }
 function alfaiate(){
   const E=ManequimEngine;
   const ids=new Map([['player',p.protagonista]]);
   for(const m of p.mapas)for(const o of m.objetos)if(o.tipo==='pessoa')ids.set(o.id,o.nome);
   const lista=new Set([...ids.keys(),...Object.keys(p.elenco),...Object.keys(p.medidas||{})]);
   if(!lista.has(perfilId))perfilId='player';
   if(!p.elenco[perfilId]&&guia!=='corpo')guia='corpo';
   const select=el(F,'select','');select.id='perfil';
   for(const k of lista)select.add(new Option(ids.has(k)?ids.get(k)+' · '+k:p.elenco[k]?'Modelo · '+p.elenco[k].nome:k,k));
   select.value=perfilId;
   select.onchange=()=>{perfilId=select.value;const n=p.mapas.findIndex(m=>m.objetos.some(o=>o.id===perfilId));if(n>=0)indice=n;else if(perfilId==="player")indice=0;render();};
   const externo=!ids.has(perfilId);
   if(externo&&!p.elenco[perfilId])el(F,'p','ID externo. Esta prévia usa um corpo de referência, sem a arte exclusiva do jogo de origem.');
   const visual=p.elenco[perfilId];
   if(visual)select.setAttribute('aria-label','Personagem ou modelo');
   const alvo=p.mapas.flatMap(m=>m.objetos).find(o=>o.id===perfilId&&o.tipo==='pessoa');
   const nome=()=>ids.get(perfilId)||visual?.nome||perfilId;
   const palco=$('palco');
   const placa=el(palco,'canvas','');placa.id='boneco';placa.width=768;placa.height=414;
   const g=placa.getContext('2d');g.imageSmoothingEnabled=false;
   const controles=el(palco,'div','');controles.className='barra';
   const dir=el(controles,'select','');dir.id='direcao';dir.ariaLabel='Direção da prévia';
   const faces=['Direita','Frente direita','Frente','Frente esquerda','Esquerda','Costas esquerda','Costas','Costas direita'];
   Piloto.dirs.forEach((d,i)=>dir.add(new Option(faces[i],d)));
   dir.value=vista;dir.onchange=()=>vista=dir.value;
   const mover=btn(controles,andar?'Repousar':'Caminhar',()=>{andar=!andar;mover.textContent=andar?'Repousar':'Caminhar';});
   const medidas=E.medidas(p.medidas||{},perfilId);
   const indiceCor=perfilId==='player'?0:Math.max(1,p.mapas.findIndex(m=>m.objetos.some(o=>o.id===perfilId)));
   placa.onclick=e=>{
     const r=placa.getBoundingClientRect();
     if((e.clientY-r.top)/r.height>.72)dir.value=vista=Piloto.dirs[Math.floor(8*(e.clientX-r.left)/r.width)]||vista;
   };
   elenco=t=>{
     g.clearRect(0,0,placa.width,placa.height);
     const figura=(x,y,d,h,m)=>V.pessoa(g,x,y,indiceCor,t,andar,d,h,null,m,visual);
     figura(192,258,vista,216);figura(576,258,vista,216,medidas);
     g.font='600 15px system-ui';g.fillStyle='#ffe8b6';g.fillText('Corpo neutro',20,29);
     g.fillStyle='#193542';g.fillText('Com ajustes',404,29);
     for(const [i,d] of Piloto.dirs.entries()){
       g.fillStyle=vista===d?'#305665':'#0d202c';g.fillRect(i*96,292,96,122);
       figura(i*96+48,382,d,70,medidas);
       g.fillStyle=vista===d?'#ffce78':'#c3dbd8';g.font='12px system-ui';
       g.textAlign='center';g.fillText(faces[i],i*96+48,404,93);g.textAlign='start';
     }
   };
   const pacote=()=>({tipo:'personagem',versao:1,visual:{...visual,nome:nome()},medidas:{...medidas}});
   function guardar(k,dados){
     p.elenco[k]={...dados.visual};
     p.medidas={...p.medidas,[k]:{...dados.medidas}};
     perfilId=k;
   }
   function adicionar(dados){
     let n=1;
     while(lista.has('modelo'+n)||p.mapas.some(m=>m.objetos.some(o=>o.id==='modelo'+n)))n++;
     mudar(()=>guardar('modelo'+n,dados));
   }
   const biblioteca=el(F,'div','');biblioteca.className='acoes';
   btn(biblioteca,'Criar',()=>adicionar({visual:Personagens.criar('Novo personagem'),medidas:E.medidas({},'player')})).id='criar-ator';
   if(visual)btn(biblioteca,'Duplicar',()=>{
     const d=pacote();d.visual.nome=(d.visual.nome.slice(0,64)+' · cópia');adicionar(d);
   }).id='duplicar-ator';
   const arquivo=el(F,'input','');arquivo.type='file';arquivo.accept='.json';arquivo.id='arquivo-ator';arquivo.style.display='none';
   btn(biblioteca,'Importar',()=>arquivo.click());
   arquivo.onchange=seguro(async()=>{
     const f=arquivo.files[0];arquivo.value='';if(!f)return;
     if(f.size>32768)throw Error('Personagem acima de 32 KiB.');
     adicionar(Personagens.ler(JSON.parse(await f.text())));
   });
   if(visual){
     btn(biblioteca,'Exportar',()=>baixar('json',JSON.stringify(pacote(),null,2),'personagem-'+perfilId)).id='exportar-ator';
     const nomeCampo=campo(F,externo?'Nome do modelo':'Nome no jogo',alvo||(externo?visual:p),perfilId==='player'?'protagonista':'nome');
     nomeCampo.onchange=()=>mudar(()=>{
       const valor=nomeCampo.value.trim();visual.nome=valor;
       if(alvo)alvo.nome=valor;else if(!externo)p.protagonista=valor;
     });
     const linha=el(F,'div','');linha.className='destino';linha.title='Copiar o visual para o personagem escolhido, preservando nome e história';
     const destino=el(linha,'select','');destino.id='destino-ator';destino.ariaLabel='Destino do visual';
     for(const [k,n] of ids)if(k!==perfilId)destino.add(new Option(n,k));
     if(destino.length)btn(linha,'Aplicar visual',()=>mudar(()=>{
       const k=destino.value,d=pacote();d.visual.nome=ids.get(k);guardar(k,d);
       const i=p.mapas.findIndex(m=>m.objetos.some(o=>o.id===k));indice=Math.max(0,i);
     })).id='aplicar-ator';
     else linha.remove();
     if(externo){
       const ilhaAlvo=el(el(F,'label','Ilha para inserir o modelo'),'select','');
       ilhaAlvo.id='ilha-ator';
       p.mapas.forEach((m,i)=>ilhaAlvo.add(new Option(m.nome,i)));
       ilhaAlvo.value=indice;
       btn(F,'Inserir na ilha',()=>{
         indice=Number(ilhaAlvo.value);modeloInserir=perfilId;aba='pecas';$('ferramenta').value='pessoa';render();
         aviso('Clique num piso livre para inserir '+nome()+' como destinatário.');
       }).id='inserir-ator';
       btn(F,'Excluir modelo',()=>mudar(()=>{delete p.elenco[perfilId];if(p.medidas)delete p.medidas[perfilId];perfilId='player';}));
     }
   }
   const abas=el(F,'div','');abas.className='acoes guias';
   const secoes={};
   function mostrar(k){
     guia=k;
     for(const [chave,painel] of Object.entries(secoes)){
       painel.hidden=chave!==k;
       abas.querySelector('[data-guia='+chave+']').classList.toggle('ativo',chave===k);
     }
   }
   for(const [k,t] of Object.entries({rosto:'Rosto',estilo:'Cabelo',traje:'Traje',corpo:'Corpo'})){
     if(!visual&&k!=='corpo')continue;
     btn(abas,t,()=>mostrar(k)).dataset.guia=k;
     secoes[k]=el(F,'div','');secoes[k].className='campos';
   }
   if(visual){
     const campos=(pai,itens)=>{
       for(const [k,t] of Object.entries(itens)){
         const op=Personagens.opcoes[k],l=el(pai,'label',t);
         const a=el(l,op?'select':'input','');a.dataset.traco=k;
         if(op)for(const [v,n] of Object.entries(op))a.add(new Option(n,v));
         else if(typeof visual[k]==='boolean'){a.type='checkbox';a.checked=visual[k];}
         else if(k==='piscar'){Object.assign(a,{type:'number',min:0,max:10,step:.1});}
         else a.type='color';
         a.value=visual[k];
         a.onchange=()=>mudar(()=>{
           visual[k]=a.type==='checkbox'?a.checked:a.type==='number'?a.valueAsNumber:a.value;
         },false);
       }
     };
     campos(secoes.rosto,{formato:'Formato',pele:'Pele',olhos:'Olhos',iris:'Íris',sobrancelhas:'Sobrancelhas',nariz:'Nariz',boca:'Boca',expressao:'Expressão',piscar:'Piscar a cada (s)',sardas:'Sardas'});
     el(secoes.rosto,'p','Use Natural para ver a boca escolhida. Piscada de 0,5 a 10 s ou 0 para desligar.');
     campos(secoes.estilo,{penteado:'Penteado',cabelo:'Cabelo',barba:'Barba',pelo:'Cor da barba',acessorio:'Acessório',brincos:'Brincos'});
     campos(secoes.traje,{roupa:'Roupa',capa:'Capa',tecido:'Tecido',manga:'Mangas',calca:'Calça',bota:'Botas',detalhe:'Acabamento'});
   }
   mostrar(guia);
   const corpo=secoes.corpo;
   for(const [key,nome] of Object.entries({chest:'Peito',waist:'Cintura',hem:'Barra',arms:'Braços',legs:'Pernas'})){
     const l=el(corpo,'label',nome),v=el(l,'output',''),a=el(l,'input','');
     Object.assign(a,{type:'range',min:80,max:140,step:1,value:Math.round(medidas[key]*100)});
     a.dataset.medida=key;
     a.oninput=()=>{medidas[key]=+a.value/100;v.value=a.value+'%';};
     a.oninput();
     a.onchange=()=>mudar(()=>{p.medidas={...p.medidas,[perfilId]:{...medidas}};},false);
   }
   btn(corpo,'Restaurar medidas',()=>mudar(()=>{if(p.medidas)delete p.medidas[perfilId];}));
   const f=el(corpo,'input','');f.type='file';f.accept='.json';f.hidden=true;f.style.display='none';f.id='tabela-medidas';
   btn(corpo,'Importar medidas',()=>f.click());
   f.onchange=seguro(async()=>{
     const a=f.files[0];f.value='';if(!a)return;
     if(a.size>262144)throw Error('Tabela de medidas acima de 256 KiB.');
     const tabela=JSON.parse(await a.text());E.medidas(tabela,'player');
     const keys=Object.keys(tabela);
     if(!keys.length||keys.length>300||keys.some(k=>!/^[a-z0-9_-]{1,80}$/i.test(k)))throw Error('Importe de 1 a 300 perfis.');
     mudar(()=>{
       p.medidas={...p.medidas};
       for(const k of keys)p.medidas[k]=E.medidas(tabela,k);
       perfilId=keys[0];
     });
   });
   btn(corpo,'Exportar este ID',()=>baixar('json',JSON.stringify({[perfilId]:medidas},null,2),'medidas-'+perfilId));
   btn(corpo,'Exportar tabela',()=>{
     const tabela={...p.medidas,[perfilId]:medidas};
     baixar('json',JSON.stringify(Object.fromEntries(Object.keys(tabela).map(k=>[k,E.medidas(tabela,k)])),null,2),'medidas');
   });
   el(corpo,'p','O valor 100% é neutro. Os ajustes não deslocam juntas nem equipamentos. Para levar um personagem a outro ateliê, exporte o ID que ele reconhece.');
 }
 function form(){
   elenco=null;F.onchange=null;F.replaceChildren();MusicaRotas.ligar(false);
   $('palco').replaceChildren();document.body.classList.toggle('criador',aba==='elenco');
   const modulo={cultivo53:Cultivo53,planta53:Planta53,chao53:Chao53,pecas53:Pecas53,atlas:Atlas50,imagens:Imagens50,rotinas:Rotinas50,regioes:Regioes50,vida:Vida50,rpg:Rpg50,ambiente:Ambiente50,caverna:Profundezas50,diagnostico:Diagnostico50,efeitos:Efeitos50,arte:Artes30,ossos:Artes30,casas:Casas30,ui:Telas30,blocos:Blocos30,sistemas:Blocos30,fisica:Fisica30,biblioteca:Biblioteca30,mundo:Mundo20,poses:Poses20,itens:Regras20,regras:Regras20,voo:Voo20,painel:Painel20}[aba];
   if(modulo){const tick=modulo.editar(api());if(typeof tick==='function')elenco=tick;}
   if(aba==='ui'&&p.telas30)Moldura53.editar(api());
   if(aba==='ui'&&p.telas30)Mochila53.editar(api());
   if(aba==='vida'&&p.vida50)Planilhas51.editar(api());
   if(aba==='elenco')alfaiate();
   if(aba==='historia')historia();
   if(aba==='ilhas')ilha();
   if(aba==='pecas')pecas();
   if(aba==='precos'){
     el(F,'h2','Mercados');
     for(const a of ['compra','venda']){
       el(F,'h3',a==='compra'?'Preço de compra':'Preço de venda');
       for(const k of ['fibra','cristal'])campo(F,k,p.precos[a],k);
     }
     el(F,'p','O preço de compra deve superar o preço de venda. Os custos das novas rotas são editados em Ilhas.');
   }
 }
 function desenhar(ms){
   const t=ms/1000,m=mapa();
   V.aplicar(p);Mundo20.aplicar(p);Poses20.aplicar(p);
   Paisagem.ceu(ctx,c.width,c.height,t,m);cam=V.camera(m,c.width,c.height,1,null,aba==='painel'?p.painel20:null);
   hits=V.desenhar(ctx,m,cam,t,{hover,foco:aba==='pecas'?id:null,heroi:!indice?Paisagem.pos(m,p.inicio.i):null,perfil:indice,cor:p.identidade?.cor,elenco:p.elenco,medidas:p.medidas});
   if(elenco)elenco(t);
 }
 let ultima=0;
 function animar(ms){if(ms-ultima>75&&!document.querySelector('dialog').open){desenhar(ms);ultima=ms;}requestAnimationFrame(animar);}
 function mouse(e){
   const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;
   hover=V.celula(mapa(),cam,x,y);
   return V.hit(hits,x,y)?.o||mapa().objetos.find(o=>o.i===hover);
 }
 c.onpointermove=mouse;c.onpointerleave=()=>hover=-1;
 c.onpointerup=e=>{
   const o=mouse(e),m=mapa(),t=tool();
   if(t==='selecionar'){if(o){id=o.id;aba='pecas';render();}return;}
   if(hover<0)return;aplicarFerramenta(t,hover);
 };
 function aplicarFerramenta(t,hover){
   const m=mapa();
   mudar(()=>{
     if(t.length===1&&'~#'.includes(t)&&m.objetos.some(o=>o.i===hover))throw Error('Mova a peça antes de apagar o piso.');
     if(t.length===1)m.piso=m.piso.slice(0,hover)+t+m.piso.slice(hover+1);
     else if(t==='mover'){m.objetos.find(a=>a.id===id).i=hover;$('ferramenta').value='selecionar';}
     else if(t==='inicio'){if(indice)throw Error('Selecione a primeira ilha.');p.inicio.i=hover;}
     else{if(m.objetos.some(o=>o.i===hover)||'~#'.includes(m.piso[hover]))throw Error('Escolha um piso livre.');
       const a=Mapas20.peca(t,codigo(t),hover);
       if(t==='pessoa'){
         const f=modeloInserir&&p.elenco[modeloInserir];
         if(f){
           a.nome=f.nome;p.elenco[a.id]={...f};
           p.medidas={...p.medidas,[a.id]:ManequimEngine.medidas(p.medidas||{},modeloInserir)};
         }else p.elenco[a.id]=Personagens.criar(a.nome,indice);
         modeloInserir=null;
       }
       m.objetos.push(a);id=a.id;aba='pecas';$('ferramenta').value='selecionar';}
   });
 };
 $('ferramenta').onchange=()=>modeloInserir=null;
 for(const b of document.querySelectorAll('[data-aba]'))b.onclick=()=>{modeloInserir=null;aba=b.dataset.aba;render();};
 $('ilha').onchange=()=>{indice=Number($('ilha').value);$('ferramenta').value='selecionar';render();};
 $('voltar').onclick=()=>{if(antes.length){depois.push({p,rascunho});({p,rascunho}=antes.pop());render();aviso('Alteração desfeita.');}};
 $('refazer').onclick=()=>{if(depois.length){antes.push({p,rascunho});({p,rascunho}=depois.pop());render();aviso('Alteração refeita.');}};
 function validarRascunho(v){
   FormatoVaalara.seguro(v);return MotorRotas.validar(v,true);
 }
 function abrir(q){modeloInserir=null;mudar(()=>{
   rascunho=q?.tipo==='rascunho20';
   p=Personagens.completar(rascunho?validarRascunho(q.projeto):Rotas.validar(q));perfilId='player';indice=0;aba='historia';$('ferramenta').value='selecionar';});}
 if(!base||base.modo30)$('novo').hidden=true;if(!base)$('base').hidden=true;
 $('livre30').onclick=()=>mudar(()=>{
   rascunho=true;p=Personagens.completar(Mapas20.vazio());p.modo30='livre';p.identidade.serie='Aventura';p.identidade.chamada='Explorar';p.identidade.lema='Explore os arredores.';
   perfilId='player';indice=0;aba='historia';modeloInserir=null;$('ferramenta').value='selecionar';
 });
 $('vazio').onclick=()=>mudar(()=>{
   rascunho=true;p=Personagens.completar(Mapas20.vazio());perfilId='player';indice=0;aba='historia';modeloInserir=null;$('ferramenta').value='selecionar';
 });
 $('validar').onclick=seguro(()=>{Rotas.validar(p);aviso('Campanha válida para jogar e publicar.');});
 $('base').onclick=()=>abrir(clone(base));
 $('novo').onclick=()=>{
   const n=clone(base);
   for(const k of ['blocos30','casas30','artes30','biblioteca30','telas30','fisica30','mundo20','regras20','poses20','painel20','voo20'])delete n[k];
   n.elenco={};n.medidas={};n.id='voo_'+Date.now().toString(36);n.titulo='Ilhas do Amanhã';n.protagonista='Sol';n.abertura='Um último pacote espera no correio. O farol não pode se apagar.';
   n.identidade={serie:'Expedição',lema:'Leve uma mensagem até a última luz.',prologo:'A travessia',chamada:'Ir ao correio',cor:'#37799a'};
   n.mapas=[n.mapas[0],n.mapas.at(-1)];
   n.mapas[0].nome='Ilha da Partida';n.mapas[0].objetos.find(o=>o.tipo==='correio').texto='“Leve a mala ao farol.”';
   const farol=n.mapas[1].objetos.find(o=>o.tipo==='farol');farol.texto='A luz responde. O que você faz?';
   farol.finais=[{id:'luz',nome:'Ficar',titulo:'Vigia',texto:'Você cuida do farol.'},{id:'volta',nome:'Voltar',titulo:'Regresso',texto:'Você retorna ao correio.'}];
   abrir(n);
 };
 $('abrir').onclick=()=>$('arquivo').click();
 $('arquivo').onchange=seguro(async()=>{const f=$('arquivo').files[0];$('arquivo').value='';if(!f)return;if(f.size>2**26)throw Error('Limite de 64 MiB.');abrir(JSON.parse(await f.text()));});
 function compilar(){return MoldeRotas.replace('@@PROJETO_V11@@',()=>JSON.stringify(Rotas.validar(p)).replaceAll('<','\\u003c'));}
 function baixar(ext,conteudo,nome=p.id){
   const a=document.createElement('a');a.download=nome+'.'+ext;
   a.href=URL.createObjectURL(new Blob([conteudo],{type:ext==='html'?'text/html':'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }
 $('salvar').onclick=seguro(()=>{
   try{Rotas.validar(p);}
   catch(e){
     if(!rascunho)throw e;
     baixar('json',JSON.stringify({tipo:'rascunho20',projeto:validarRascunho(p)},null,2),p.id+'-rascunho');
     aviso('Rascunho salvo. Para publicar, '+e.message);return;
   }
   baixar('json',JSON.stringify(p,null,2));
 });
 $('publicar').onclick=seguro(()=>baixar('html',compilar()));
 const janela=document.querySelector('dialog'),frame=document.querySelector('iframe');
 $('testar').onclick=seguro(()=>{frame.srcdoc=compilar();janela.showModal();});
 $('parar').onclick=()=>janela.close();janela.onclose=()=>frame.srcdoc='';
 if(location.hash==='#elenco')aba='elenco';
 aviso('Selecione uma peça no mapa ou edite a história.');render();requestAnimationFrame(animar);
})();
