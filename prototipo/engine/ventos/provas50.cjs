'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
module.exports=async(args,nome)=>{
 const {pagina,jogo,click,foto,evaluate,errors,until,tem,sleep,c}=args;
 const pasta=path.dirname(jogo),cindar=nome==='cindar50';
 if(!cindar&&nome!=='orla50')return require('./ensaios50.cjs')(args,nome);
 const {catalogos,cidade,col}=require('./referencia50.cjs');
 await pagina(jogo);assert.equal(await evaluate('globalThis.ModeloRotas'),null);
  const operacoes=[],pendentes=[];
 function acao(q,v,i=0){pendentes.push([q,v,i])}
 const aba=k=>acao('[data-aba='+k+']'),campo=(k,v,i)=>acao('[data-campo='+k+']',v,i);
 async function enviar(){
   while(pendentes.length){
     const lote=pendentes.splice(0,30);operacoes.push(...lote);
     await evaluate('('+function(passos){
       for(const [q,v,i] of passos){
         const a=document.querySelectorAll(q)[i];
         if(!a||a.disabled)throw Error('Controle indisponível '+q+' '+i+' '+document.querySelector('#form').innerText.slice(-140));
         if(a.closest('details'))a.closest('details').open=true;
         if(v==null)a.click();
         else{
           if(a.type==='checkbox')a.checked=v;
           else {a.value=v;if(a.value!==String(v))throw Error(q+' não aceitou '+String(v).slice(0,120))}
           a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}));
         }
         const erro=document.querySelector('#aviso.erro');if(erro)throw Error(q+' '+erro.textContent);
       }
     }.toString()+')('+JSON.stringify(lote)+')');assert.deepEqual(errors,[]);
   }
 }
 function pos(x,y){acao('#coluna20',x);acao('#linha20',y)}
 const mundo=cindar?[
 {id:'farm',nome:'Fazenda de Dornécia',w:17,h:17,x:9,y:9,
 pecas:[['cabana','peca','Cabana',7,5,'A casa do Tecelão'],['carta','peca','Correio e diário',10,7,'Objetivos e descanso'],['bancada','peca','Oficina',12,6],['curral','peca','Curral',4,8],['canteiro','peca','Horta',7,10],['lago','peca','Pesqueiro',12,12],['pinheiro','peca','Lenha',4,12],['pedreira','peca','Pedreira',14,7],['cidade','peca','Cindar’s Hope',11,9],['sul','peca','Vale Sul',7,14],['nogueira','arvore','Nogueira',4,4],['macieira','arvore','Macieira',12,3],['copa','arvore','Carvalho',14,4]],
 plantas:[['cabana',3,2,2,'#b1452e','AC...F.V/......../B....MS./......../........'],['curral',2,2,1,'#866445','V...B/...../.....'],['bancada',2,2,1,'#4a687d','A..F/..M./....']],
 solo:{agua:'13,12 14,12 13,13 12,13 11,13 12,14 13,14 14,13 14,14',terra:'6,10 7,10 8,10 6,11 7,11 8,11',trilha:'7,6 7,7 7,8 8,8 9,8 9,9 9,10 9,11 9,12 8,12 8,13 8,14 10,9 11,9 11,8 12,8 12,7',cerca:'3,7 3,8 3,9 3,10 4,10'}},
 {id:'town',nome:'Cindar’s Hope',w:33,h:37,...cidade()},
 {id:'south',nome:'Vale Sul',w:15,h:15,pecas:[['volta','peca','Fazenda',7,4],['rua','peca','Cidade',11,5],['trilha','peca','Bosque antigo',5,9],['gruta','peca','Galeria da caverna',10,10],['lua','peca','Poço sem Lua',8,12],['elmo','arvore','Pinheiro',2,6],['faisca','cristal','Afloramento',6,5],['erva','fibra','Relva',6,10],['arco','arvore','Carvalho',4,7]],solo:{rio:'2,11 3,11 4,11 5,11 6,11 7,11 8,11 9,11 10,11 12,11 13,11 14,11',tabua:'11,11',bosque:'3,6 4,6 5,6 4,8 3,8',colina:'10,8 11,8 12,8'}},
 {id:'cave',nome:'Boca da caverna',w:13,h:13,pecas:[['superficie','peca','Vale Sul',6,9],['entrada','peca','Descer às galerias',7,5],['poco','peca','Lago subterrâneo',10,8],['npc_vaelrion','pessoa','Vaelrion',4,6],['npc_nymirian','pessoa','Nymirian',10,4],['veio','cristal','Veio de quartzo',4,9]],solo:{pedra:'7,6 7,7 7,8 7,9 8,8 9,8',lava:'3,4 4,4 5,4 6,3 7,3 8,3',agua:'11,8 11,9 10,9 10,10'}}]:
 [{id:'duna',nome:'O mar de vidro',w:13,h:13,x:6,y:7,pecas:[['ampola','cristal','Ampola de luz',5,6,'Guarde uma nota do sol.'],['vigia','pessoa','Guardiã das ondas',8,8,'O som só atravessa a areia após três passos.'],['altar','farol','Torre submersa',10,5,'Devolva o acorde guardado.'],['parede','arvore','Cedro',7,4],['pedra','cristal','Sal',3,9],['cais','porto','Jangada',9,10]],solo:{areia:'5,5 5,6 6,6 6,7 7,7 8,7 8,8 9,7 10,7 10,6',agua:'4,9 5,9 6,9 7,9 8,9'}}];
 acao('#livre30');acao('#salvar50');campo('espacos',3);
 const historia=cindar?['Cindar’s Hope','cindar_renascida_50','Tecelão','Uma carta chegou à fazenda. Visite Corvus no templo, cultive o vale ou desça às galerias.','Dornécia','Descubra o que a Fonte guarda.','A carta']:['Orla de Cristal','orla_50','Yara','Carregue a ampola, caminhe pelo menos três passos e entregue a nota na torre. A guardiã ensina magia.','As marés de Sílica','Escute o eco da ampola.','O último acorde'];
 ['titulo','id','protagonista','abertura','serie','lema','prologo'].forEach((k,i)=>campo(k,historia[i]));
 for(const [i,m] of mundo.entries()){
   aba('ilhas');if(i)acao('#mais-ilha');
   acao('[data-codigo]',m.id);campo('nome',m.nome);campo('tema',cindar?(i===3?'bruma':'correio'):'sal');
   acao('#colunas',m.w);acao('#linhas',m.h);acao('#forma','plano');acao('#gerar');
   if(!i){aba('pecas');pos(m.x,m.y);acao('#inicio20')}
   if(i===1)acao('#planta',m.piso);
   if(i===1)acao('#pintar');
   aba('regioes');acao('#lote50',col(m.pecas));acao('#inserir-lote50');
   if(m.plantas){acao('#plantas50',col(m.plantas));acao('#erguer50')}
   aba('fisica');acao('#ativar-fisica');campo('passo',85);
   if(cindar)campo('chao','vale');
   for(const [k,v] of Object.entries(m.solo||{})){acao('#pincel30',k);acao('#celulas30',v);acao('#aplicar-piso30')}
   aba('ambiente');acao('#ativar-ambiente50');campo('hora',i===3?22:8);campo('passosHora',12);campo('clima',i===3?'nevoa':'sol');
   await enviar();
 }
 if(cindar){
   for(const [n,a,b] of [[0,'cidade','estrada'],[0,'sul','volta'],[1,'portao','rua'],[2,'gruta','superficie']]){
     acao('#ilha',n);aba('regioes');acao('#origem50',a);acao('#destino50',b);acao('#ligar50');
   }
   acao('#ilha',1);aba('rotinas');acao('#automaticas50');await enviar();
   aba('vida');acao('#ativar-vida50');
   for(const [k,r] of Object.entries(catalogos())){acao('#tabela50',k);acao('#dados50',col(r));acao('#gravar-tabela50')}
   await enviar();
   acao('#ilha',3);aba('caverna');acao('#portal50','entrada');acao('#ativar-caverna50');campo('niveis',101);campo('semente',219);campo('ataque',240);campo('vitalidade',4500);campo('recurso','item_material_stone');
   await enviar();await foto('50-caverna-editor');
 }
 acao('#ilha',0);aba('rpg');acao('#ativar-rpg50');acao('#objeto-rpg50',cindar?'canteiro':'vigia');acao('#tipo-rpg50','tudo');acao('#ligar-rpg50');
 if(cindar){
   for(const [k,v] of [['nome','Colono'],['vida',100],['mana',100]])acao('#rpg50-classes [data-campo='+k+']',v);
   for(const [id,tipo] of [['bancada','oficina'],['curral','fazenda'],['entrada','combate'],['npc_brumdar','loja'],['npc_corvus','escola']]){
     acao('#objeto-rpg50',id);acao('#tipo-rpg50',tipo);acao('#ligar-rpg50');
   }
 }
 aba('blocos');
 function fluxo(id,tipo,t){acao('#alvo30',id);acao('#evento30',tipo);acao('#nome-fluxo30',t);acao('#novo-fluxo30')}
 function no(k,v={}){acao('[data-no30='+k+']');for(const [x,y] of Object.entries(v))campo(x,y)}
 if(cindar){
   fluxo('','iniciar','Bolsa inicial');no('definir',{variavel:'moedas',valor:100});
   fluxo('cabana','cama','Amanhecer');no('dia');no('mensagem',{texto:'Dia {dia} em Dornécia.'});
   fluxo('cabana','fogao','Aquecer');no('mensagem',{texto:'As brasas ainda estão quentes.'});
 }else{
   acao('#var-id30','tom');acao('#var-nome30','Nota');acao('#nova-var30');
   fluxo('','funcao','Afinar');no('adicionar',{chave:'ecos',valor:7});no('estado',{chave:'luz',estado:'viajando'});no('agendar',{chave:'Ressoar',valor:3});
   fluxo('','evento','Ressoar');no('tirar',{chave:'ecos',variavel:'tom'});no('estado',{chave:'luz',estado:'acesa'});no('mensagem',{texto:'Ressoa a nota {tom}.'});
   fluxo('ampola','botao','Carregar a ampola');no('chamar',{chave:'Afinar'});no('mensagem',{texto:'Caminhe três passos.'});
   fluxo('altar','botao','Tocar o acorde');no('quando',{chave:'luz',estado:'acesa'});no('se',{variavel:'tom',valor:7});no('fim',{titulo:'O oceano despertou',texto:'O sétimo tom se espalha pelas dunas.'});
 }
 await enviar();await foto('50-'+nome+'-blocos');
 if(cindar){
   aba('arte');
   for(const [id,n,d] of [
     ['canteiro','Brotos',['...00....00','..0440..040','..054404440','...05504450','.....05000','..00..50.00','.04440500440','..055055450','....005000','..077757770','.00000000000']],
     ['pinheiro','Cedro',['......0','.....040','....04440','...0454440','..045544450','...0054400','..044545440','.04554444550','0455544555550','..005545500','.04454555440','0555544555550','0000077700000','....07770','...0777370','..000000000']],
     ['pedreira','Ardósia',['.....0000','...0061180','..066688880','.06668885550','.06688555550','0666555055550','055555000550','.00000...00']],
     ['lago','Veleiro',['.......00','......010','.....0110','....01110','...011110','..0111110...0','.01111110..020','.00000000.02220','.......70..00','000000070000000','077773333377770','.0777777777770','..00000000000']],
     ['carta','Correio rural',['....0000000','...023333220','..02221212220','..02112111220','..02222222220','..00000000000','.....0770','.....0770','.....0770','....077770','....000000']],
     ['entrada','Boca da mina',['.....00000','...00618860','..0666666660','.066000006660','.060000000660','06607777770660','06007000070060','06007000070060','06007000070060','06007000070060','00007000070000','...07777770','..0777777770']]
   ]){
     const w=Math.max(...d.map(r=>r.length));
     acao('#largura30',w);acao('#altura30',d.length);acao('#nova-arte');acao('#mapa-arte',d.map(r=>r.padEnd(w,'.')).join('\n'));acao('#pintar-arte');campo('nome',n,1);acao('#alvo-arte',id);acao('#vestir-arte');
   }
   aba('ossos');for(const id of ['pinheiro','entrada']){acao('#ator30',id);acao('#escala-corpo30',id==='entrada'?7:6)}
   aba('elenco');acao('#perfil','player');acao('[data-traco=cabelo]','#57351f');acao('[data-traco=tecido]','#846039');acao('[data-traco=capa]',false);
 }
 aba('painel');acao('#ativar-painel');campo('novo',cindar?'Chegar à fazenda':'Seguir a maré');campo('retorno','Voltar');campo('tituloDiario','Jornal');campo('ajudaTexto',historia[3]);campo('simbolo',cindar?'✦':'♫');campo('zoom',cindar?1.21:1.12);if(cindar)campo('seguir','escala');campo('melodia',cindar?'7 9 12 - 7 5 4 2 0 - 4 7':'2 7 9 - 14 12 9 7 - 2');
 aba('efeitos');acao('#ativar-efeitos50');campo('texto',historia[6]);campo('forma',cindar?'centelha':'anel');
 aba('ui');acao('#criar-ui');campo('ocultar','sim');
 function componente(k,t,x,y,w,h,ops){acao('[data-ui30='+k+']');for(const [a,b] of Object.entries({texto:t,w,h,x,y,...(cindar?{fundo:'#15251f',cor:'#ffda92'}:{}),...ops}))campo(a,b)}
 componente('janela','',2,2,30,7,{valor:'local'});componente('janela','Dia',33,2,16,7,{valor:'dia',fundo:'#202f28'});
 const btns=cindar?['Jornal','Mapa','Mochila','Grimório','Menu']:['Ampola','Guardiã','Torre','Mochila','Menu'];
 for(const [i,x] of btns.entries())componente('botao',x,2+i*19,90,18,7,i===4?{acao:'menu'}:!cindar&&i<3?{alvo:['ampola','vigia','altar'][i],acao:'ir'}:cindar&&i>0?{acao:'diario'}:{acao:'diario'});
 await enviar();
  if(cindar){
   componente('janela','',2,73,20,5,{valor:'classe50',fundo:'#332130'});
   componente('barra','Vida',2,78,20,5,{valor:'vida50',max:100});
   componente('barra','Mana',2,83,20,5,{valor:'mana50',max:100});
   componente('janela','',50,2,15,7,{valor:'relogio50',fundo:'#202f28'});
   componente('janela','Ouro',82,82,16,6,{valor:'moedas',fundo:'#202f28'});
   for(const [i,k] of ['mapa','inventario','grimorio'].entries()){
     acao('#nova-tela30');campo('nome',btns[i+1]);componente(k,btns[i+1],5,10,90,70,{});acao('#movel50');
     componente('botao','Voltar',35,84,30,8,{acao:'tela',pagina:0});
   }
   acao('#tela30',0);
   for(let i=1;i<=3;i++){acao('#componente30',2+i);campo('acao','tela');campo('pagina',i);acao('#atalho50');campo('tecla',['','KeyM','KeyI','KeyG'][i])}
 }
 await enviar();await foto('50-'+nome+'-ui');
 aba('diagnostico');await enviar();
 if(!cindar){acao('#diag50-alvo','ampola');acao('#diag50-acao','!b3');acao('#diag50-executar');acao('#diag50-replay');await enviar();await foto('50-diagnostico')}
 const arquivos=[];
 if(cindar){
   aba('imagens');await enviar();
   for(const [tipo,dir] of [['retratos','../../retratos'],['folhas','../../arte-hd/arte/habitantes']]){
     const folder=path.resolve(__dirname,dir),files=[];
     for(const f of fs.readdirSync(folder)){
       if(!f.endsWith('.webp'))continue;
       let dest=f;
       if(tipo==='retratos'){
         const id=Object.keys(require('./referencia50.cjs').pessoas).find(k=>f.split('_').includes(k.slice(4)));
         if(!id)continue;
         dest=id+'.webp';fs.mkdirSync(path.join(pasta,'retratos'),{recursive:true});
         fs.copyFileSync(path.join(folder,f),path.join(pasta,'retratos',dest));
       }else if(!f.startsWith('npc_'))continue;
       arquivos.push([tipo,f,dest]);
       files.push(tipo==='retratos'?path.join(pasta,'retratos',dest):path.join(folder,f));
     }
     const {root}=await c('DOM.getDocument'),{nodeId}=await c('DOM.querySelector',{nodeId:root.nodeId,selector:'#'+tipo+'50'});
     await c('DOM.setFileInputFiles',{nodeId,files});
     await until("Number(document.querySelector('#imagens-prontas50')?.dataset."+tipo+")==="+files.length);
   }
   aba('atlas');await enviar();
   const camadas=[...require('./bairros50.cjs').camadas(mundo[1]),...require('./pomar50.cjs')()];
   const arquivosAtlas=[...new Set(camadas.map(v=>v[1]))].map(id=>path.resolve(__dirname,'../../arte',id==='pecas'?'fazenda/pecas.png':'cidade/'+id+'.webp'));
   const {root}=await c('DOM.getDocument'),{nodeId}=await c('DOM.querySelector',{nodeId:root.nodeId,selector:'#paginas50'});
   await c('DOM.setFileInputFiles',{nodeId,files:arquivosAtlas});
   arquivos.push(...arquivosAtlas.map(f=>['atlas',path.basename(f)]));
   await until("Number(document.querySelector('#paginas-prontas50')?.textContent)==="+arquivosAtlas.length);
   acao('#recortes50',col(camadas));acao('#aplicar-recortes50');await enviar();
   acao('#ilha',1);await enviar();await sleep(800);await foto('50-cidade-editor');acao('#ilha',0);await enviar();
 }
 await click('#validar');assert.equal(await evaluate("document.querySelector('#aviso').textContent"),'Campanha válida para jogar e publicar.');
 async function baixar(q){
   return evaluate(`(async()=>{
     const ant=HTMLAnchorElement.prototype.click;let url;
     HTMLAnchorElement.prototype.click=function(){url=this.href};
     try{document.querySelector('${q}').click()}finally{HTMLAnchorElement.prototype.click=ant}
     if(!url)throw Error(document.querySelector('#aviso').textContent);
     return (await fetch(url)).text();
   })()`);
 }
 const json=await baixar('#salvar'),html=await baixar('#publicar'),p=JSON.parse(json);
 assert.deepEqual(errors,[]);assert.ok(html===require('./publicar.cjs').html(p));
 const resumo={titulo:p.titulo,controles:operacoes.length,arquivos:arquivos.length,mapas:p.mapas.length,casas:Object.keys(p.casas30||{}).length,atores:Object.keys(p.elenco).length,fluxos:p.blocos30.fluxos.length,rotinas:Object.keys(p.rotinas50||{}).length,tabelas:Object.fromEntries(Object.entries(p.vida50||{}).map(([k,v])=>[k,v.length])),sha256:crypto.createHash('sha256').update(html).digest('hex')};
 for(const [ext,dado] of Object.entries({'.json':json,'.html':html,'-autoria.json':JSON.stringify({resumo,arquivos,operacoes},null,2)}))fs.writeFileSync(path.join(pasta,nome+ext),dado);
 console.log('PASS',resumo);
};
