'use strict';
// Ensaio de autoria por controles públicos. Não injeta modelos ou chamadas de runtime.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pixels,jogos}=require('./planos30.json');
module.exports=async({pagina,jogo,click,foto,evaluate,errors,until,tem,sleep},nome)=>{
 const pasta=path.dirname(jogo),plano=jogos[nome],vale=nome==='vale',casa=nome==='cabana';
 const ref=vale?require('./vale.json'):null;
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
 function inserir(id,tipo,n,t,x,y){
   acao('#tipo20',tipo);pos(x,y);acao('#inserir20');acao('[data-codigo]',id);campo('nome',n);
   if(tipo!=='arvore')campo('texto',t);
 }
 function sistema(id,k,t){acao('#alvo30',id);if(t)acao('#titulo-meta30',t);acao('[data-sistema='+k+']')}
 function fluxo(id,evento,n){acao('#alvo30',id);acao('#evento30',evento);acao('#nome-fluxo30',n);acao('#novo-fluxo30')}
 const no=k=>acao('[data-no30='+k+']');
 const vinculos={};
 function arte(n,id){(vinculos[n]??=[]).push(id)}
 acao(vale?'#vazio':'#livre30');
 const historia=ref||plano;
 for(const k of ['titulo','id','protagonista','abertura'])campo(k,historia[k]);
 for(const k of ['serie','lema','prologo'])campo(k,(ref?.identidade||plano)[k]);
 if(vale){
   campo('chamada',ref.identidade.chamada);
   aba('precos');
   for(const [i,key] of ['compra','venda'].entries())for(const k of ['fibra','cristal'])campo(k,ref.precos[key][k],i);
   arte('Íris','player');
   for(const [i,m] of ref.mapas.entries()){
     aba('ilhas');if(i)acao('#mais-ilha');
     acao('[data-codigo]',m.id);campo('nome',m.nome);campo('tema',m.tema);
     for(const [k,v] of Object.entries(m.custo))campo(k,v);
     acao('#planta',m.piso.match(/.{13}/g).join('\n'));acao('#pintar');
     aba('pecas');if(!i){pos(ref.inicio.i%13+1,Math.floor(ref.inicio.i/13)+1);acao('#inicio20')}
     for(const o of m.objetos){
       inserir(o.id,o.tipo,o.nome,o.texto,o.i%13+1,Math.floor(o.i/13)+1);
       for(const k of ['inicial','meta','dica','quantidade','carta'])if(k in o)campo(k,o[k]);
       for(const [j,r] of (o.respostas||o.finais||[]).entries()){
         acao('[data-codigo]',r.id,j+1);
         for(const [k,v] of Object.entries(r))if(k!=='id')campo(k,v,j+(['texto','nome'].includes(k)?1:0));
       }
       arte(({correio:'Correio',arvore:'Bosque',mercado:'Feira',porto:'Cais',cristal:'Minério',fibra:'Colheita',moinho:'Moinho',farol:'Farol'})[o.tipo]||o.nome.split(',')[0],o.id);
     }
     for(const o of m.objetos.filter(o=>o.liga)){acao('#peca',o.id);campo('liga',o.liga)}
     aba('mundo');acao('[data-mundo=ambientes]');acao('#personalizar-mundo');
     campo('tom0',['#28416e','#3067a0','#734973','#211b44','#5b4981'][i]);campo('particula',['petalas','nenhuma','cinza','luzes','petalas'][i]);
     await enviar();
   }
   vinculos['Pás']=[];
   aba('voo');acao('#ativar-voo');campo('espelhar','alternar');campo('forca',1.35);
   aba('itens');acao('#ativar-regras');campo('moedas',2);
 }else{
   aba('ilhas');campo('nome',plano.lugar);campo('tema',plano.tema);
   aba('pecas');pos(...plano.inicio);acao('#inicio20');aba('ilhas');acao('#forma','oval');acao('#gerar');aba('pecas');
   if(!casa)arte('Vigia','player');
   for(const [id,n,tipo,x,y,texto,sprite] of plano.objetos){
     inserir(id,tipo,n,texto,x,y);if(sprite)arte(sprite,id);
   }
   aba('mundo');acao('#personalizar-mundo');campo('particula',casa?'petalas':'cinza');campo('densidade',38);
   if(casa){
     aba('casas');acao('#edificio-id','cabana');acao('#nova-casa');
     acao('#planta-casa','AC...F.V\n........\nB....MS.\n........\n........');acao('#gravar-planta');
   }
   aba('fisica');acao('#ativar-fisica');
   for(const [tipo,celulas] of Object.entries(plano.solo)){acao('#pincel30',tipo);acao('#celulas30',celulas);acao('#aplicar-piso30')}
   if(!casa){campo('alvo','rocha');acao('#meta-fisica');vinculos['Estilhaços']=[];vinculos['Colheita']=[]}
   else {campo('chao','vale');vinculos.toco=[];vinculos.Colheita=[];aba('elenco');acao('#perfil','player');acao('[data-traco=cabelo]','#57351f');acao('[data-traco=tecido]','#846039');acao('[data-traco=capa]',false)}
   aba('sistemas');
   for(const args of plano.sistemas)sistema(...args);
   await enviar();
   aba('blocos');
   if(casa){
     fluxo('cabana','cama','Dormir na cabana');no('dia');no('definir');campo('variavel','energia');campo('valor',5);no('mensagem');campo('texto','Você acordou no dia {dia}.');
     fluxo('cabana','fogao','Cozinha a lenha');no('definir');campo('variavel','energia');campo('valor',5);
     no('mensagem');campo('texto','Pão na chapa. Energia {energia}.');
   }else{
     fluxo('rocha','impacto','Quebrar o geodo');no('somar');campo('variavel','moedas');campo('valor',2);no('mensagem');campo('texto','Geodo aberto! Duas moedas.');
   }
   await enviar();await foto('30-'+nome+'-blocos');
 }
 const ids={};let ix=0;
 aba('arte');
 for(const [n,alvos] of Object.entries(vinculos)){
   const matriz=pixels[n].split('\n'),w=Math.max(...matriz.map(x=>x.length));
   acao('#largura30',w);acao('#altura30',matriz.length);acao('#nova-arte');ids[n]='s'+(++ix);
   acao('#mapa-arte',matriz.map(x=>x.padEnd(w,'.')).join('\n'));acao('#pintar-arte');campo('nome',n,1);
   for(const k of alvos){acao('#alvo-arte',k);acao('#vestir-arte')}
   await enviar();
 }
 if(!vale){
   aba('blocos');
   for(const [b,i,v] of [[2,6,'Colheita'],[4,6,''],...(casa?[]:[[5,11,'Estilhaços'],[6,13,'Estilhaços']])]){
     acao('#fluxo30','b'+b);acao('#no30','n'+i);no('visual');campo('valor',v);
   }
 }
 aba('ossos');
 for(const k of vinculos.Moinho||[]){
   acao('#ator30',k);acao('#escala-corpo30',4);acao('#novo-osso');campo('arte',ids['Pás']);campo('dy',11);
   acao('#novo-movimento');campo('curva','linear');campo('segundos',2.4);acao('#angulo30',-180);
   for(const ang of [-90,0,90,180]){acao('#chave30');acao('#angulo30',ang)}
 }
 if(!casa){
   acao('#ator30','player');acao('#escala-corpo30',2.8);
   for(const ang of [1,6,13]){
     acao('#novo-movimento');campo('segundos',ang===1?2:.55);
     acao('#angulo30',-ang);acao('#chave30');acao('#angulo30',ang);
   }
 }
 if(vale){
   for(const [n,tam] of Object.entries({Farol:5,Correio:4,Feira:4,Bosque:4,Cais:4})){
     for(const k of vinculos[n]){acao('#ator30',k);acao('#escala-corpo30',tam)}
   }
   acao('#ilha',0);
 }
 await enviar();
 aba('painel');acao('#ativar-painel');campo('novo',vale?'Iniciar viagem':casa?'Ir à fazenda':'Despertar');
 campo('ouro',vale?'#ffce71':casa?'#f5c17f':'#ffce91');campo('ritmo',vale?320:365);
 if(!vale){
   campo('retorno','Voltar ao mapa');campo('tituloDiario','Bolsa');campo('simbolo',casa?'☀':'✦');campo('ajudaTexto',plano.abertura);campo('melodia',casa?'7 9 12 - 7 5 4 2 0 - 4 7':'0 - 3 7 10 - 14 12 7 - 3 5');
   campo('zoom',1.16);
 }
 aba('ui');acao('#criar-ui');
 function widget(tipo,t,x,y,w,h,opt={}){
   acao('[data-ui30='+tipo+']');campo('texto',t);campo('w',w);campo('h',h);campo('x',x);campo('y',y);
   for(const [k,v] of Object.entries(opt))campo(k,v);
 }
 if(vale){
   widget('botao','Objetivo',42,89,16,7,{acao:'objetivo'});
 }else{
   campo('ocultar','sim');
   widget('janela',plano.lugar,2,3,27,7);
   widget('barra',casa?'Energia':'Vida',2,11,22,5,{max:casa?5:10,valor:casa?'energia':'vida'});
   widget('texto','Dia',32,3,16,6,{valor:'dia'});
   const botoes=casa?[['Cabana','cabana'],['Cultivar','canteiro'],['Brumdar','brumdar'],['Pescar','pier']]:[['Cultivar','horta'],['Combate','fera'],['Geodo','rocha'],['Altar','altar']];
   for(const [j,[t,id]] of botoes.entries())widget('botao',t,2+j*19,89,18,8,{alvo:id,acao:'ir'});
   widget('botao','Bolsa',78,89,20,8,{acao:'diario'});
 }
 await enviar();await foto('30-'+nome+'-editor');
 aba('biblioteca');acao('#origem30',vale?'player':casa?'cabana':'fera');acao('#guardar30');
 await enviar();await click('#validar');
 const msg=await evaluate("document.querySelector('#aviso').textContent");
 assert.equal(msg,'Campanha válida para jogar e publicar.');
 async function baixar(q){
   return evaluate(`(async()=>{
     const ant=HTMLAnchorElement.prototype.click;let url;
     HTMLAnchorElement.prototype.click=function(){url=this.href};
     try{document.querySelector('${q}').click()}finally{HTMLAnchorElement.prototype.click=ant}
     if(!url)throw Error(document.querySelector('#aviso').textContent);
     return (await fetch(url)).text();
   })()`);
 }
 const json=await baixar('#salvar'),html=await baixar('#publicar'),novo=JSON.parse(json);
 if(vale){
   for(const k of ['mapas','inicio','titulo','protagonista','precos','abertura'])assert.deepEqual(novo[k],ref[k]);
   assert.equal(Object.keys(novo.artes30.rigs).length,44);
 }
 assert.equal(html,require('./publicar.cjs').html(novo));
 assert.deepEqual(errors,[]);
 const resumo={projeto:novo.id,operacoes:operacoes.length,modeloInicial:null,importacoes:0,ilhas:novo.mapas.length,pecas:novo.mapas.flatMap(m=>m.objetos).length,sprites:novo.artes30.sprites.length,esqueletos:Object.keys(novo.artes30.rigs).length,fluxos:novo.blocos30?.fluxos.length||0};
 for(const [sufixo,dados] of Object.entries({'.json':json,'.html':html,'-autoria.json':JSON.stringify({resumo,operacoes},null,2)}))fs.writeFileSync(path.join(pasta,nome+sufixo),dados);
 console.log('PASS',resumo);
};
