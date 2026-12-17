'use strict';
// Robô de autoria. Só o processo de teste lê a referência. Na aba vazia entram
// comandos de formulário escalares. Não há importação de projeto, modelos ou JS de jogo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async({pagina,jogo,click,foto,evaluate,errors})=>{
 const destino=path.dirname(jogo),ref=require('./vale.json');
 await pagina(jogo);
 assert.equal(await evaluate('globalThis.ModeloRotas'),null);
 await click('#vazio');
 const passos=[];
 function ir(q){passos.push([q])}
 function valor(q,v,i=0){passos.push([q,v,i])}
 const aba=k=>ir('[data-aba='+k+']'),campo=(k,v,i)=>valor('[data-campo='+k+']',v,i);
 let n=0;
 async function executar(){
    n+=passos.length;
    await evaluate('('+function(acoes){
       for(const [q,v,i=0] of acoes){
         const a=document.querySelectorAll(q)[i];
         if(!a||a.disabled)throw Error('Controle indisponível '+q+' '+i);
         if(a.closest('details'))a.closest('details').open=true;
         if(v===undefined)a.click();
         else{
           if(a.type==='checkbox')a.checked=v;
           else {a.value=v;if(a.value!==String(v))throw Error(q+' não aceitou '+v)}
           a.dispatchEvent(new Event('input',{bubbles:true}));
           a.dispatchEvent(new Event('change',{bubbles:true}));
         }
         if(document.querySelector('#aviso.erro'))throw Error(q+' '+document.querySelector('#aviso').textContent);
       }
    }.toString()+')('+JSON.stringify(passos)+')');
    passos.length=0;assert.deepEqual(errors,[]);
 }
 await foto('20-vazio');
 for(const k of ['titulo','id','protagonista','abertura'])campo(k,ref[k]);
 for(const k of ['serie','lema','prologo','chamada'])campo(k,ref.identidade[k]);
 aba('precos');
 for(const [i,key] of ['compra','venda'].entries())for(const k of ['fibra','cristal'])campo(k,ref.precos[key][k],i);
 for(const [i,m] of ref.mapas.entries()){
   aba('ilhas');if(i)ir('#mais-ilha');
   valor('[data-codigo]',m.id);campo('nome',m.nome);campo('tema',m.tema);
   for(const [k,v] of Object.entries(m.custo))campo(k,v);
   valor('#colunas',m.w);valor('#linhas',m.h);ir('#gerar');
   valor('#planta',m.piso.match(new RegExp('.{'+m.w+'}','g')).join('\n'));ir('#pintar');
   aba('pecas');
   function pos(j){valor('#coluna20',j%m.w+1);valor('#linha20',Math.floor(j/m.w)+1)}
   if(!i){pos(ref.inicio.i);ir('#inicio20')}
   for(const o of m.objetos){
     valor('#tipo20',o.tipo);pos(o.i);ir('#inserir20');valor('[data-codigo]',o.id);
     campo('nome',o.nome);
     if(o.tipo!=='arvore')campo('texto',o.texto);
     for(const k of ['inicial','meta','dica','quantidade','carta'])if(k in o)campo(k,o[k]);
     for(const [j,r] of (o.respostas||o.finais||[]).entries()){
       valor('[data-codigo]',r.id,j+1);
       for(const [k,v] of Object.entries(r))if(k!=='id')campo(k,v,j+(['texto','nome'].includes(k)?1:0));
     }
   }
   for(const o of m.objetos.filter(o=>o.liga)){valor('#peca',o.id);campo('liga',o.liga)}
   await executar();
   aba('mundo');ir('[data-mundo=ambientes]');ir('#personalizar-mundo');ir('[data-mundo=pecas]');
   for(const o of m.objetos.filter(o=>o.tipo!=='pessoa')){
     valor('#peca-mundo',o.id);ir('#personalizar-mundo');
   }
   await executar();await foto('20-ilha-'+i);
 }
 aba('elenco');
 for(const [id,f] of Object.entries(ref.elenco)){
   valor('#perfil',id);
   for(const [k,v] of Object.entries(f))if(k!=='nome')valor('[data-traco='+k+']',v);
   for(const [k,v] of Object.entries(ref.medidas[id]))valor('[data-medida='+k+']',Math.round(v*100));
 }
 aba('poses');
 for(const id of Object.keys(ref.elenco)){valor('#ator-pose',id);ir('#criar-esqueleto')}
 await executar();await foto('20-ossos');
 aba('itens');ir('#ativar-regras');campo('moedas',2);
 aba('painel');ir('#ativar-painel');campo('ritmo',320);
 aba('voo');ir('#ativar-voo');campo('duracao',14);
 await executar();await foto('20-voo');await click('#validar');
 assert.equal(await evaluate("document.querySelector('#aviso').textContent"),'Campanha válida para jogar e publicar.');
 async function baixar(q){
   return evaluate(`(async()=>{
     let url;const fn=HTMLAnchorElement.prototype.click;
     HTMLAnchorElement.prototype.click=function(){url=this.href};
     try{document.querySelector('${q}').click()}finally{HTMLAnchorElement.prototype.click=fn}
     return (await fetch(url)).text();
   })()`);
 }
 const json=await baixar('#salvar'),html=await baixar('#publicar');
 const novo=JSON.parse(json);
 const {voo20,painel20,mundo20,poses20,regras20,...campanha}=novo;
 assert.deepEqual(campanha,ref);assert.equal(JSON.stringify(campanha),JSON.stringify(ref));
 assert.equal(Object.keys(mundo20.ambientes).length,5);
 assert.equal(Object.keys(mundo20.pecas).length,40);
 assert.equal(Object.keys(poses20).length,4);
 assert.deepEqual(voo20,require('./voo20').criar());
 assert.deepEqual(painel20,require('./painel20').criar());
 assert.deepEqual(regras20,require('./regras20').criar());
 assert.equal(html,require('./publicar.cjs').html(novo));
 const gravar=(nome,valor)=>fs.writeFileSync(path.join(destino,nome),valor);
 gravar('recriado.json',json);gravar('publicado.html',html);
 const resumo={operacoes:n,modeloInicial:null,importacoes:0,ilhas:novo.mapas.length,pecas:novo.mapas.reduce((n,m)=>n+m.objetos.length,0),elenco:Object.keys(poses20),camposOriginaisIguais:true,htmlIdenticoAoPublicador:true};
 gravar('autoria.json',JSON.stringify(resumo,null,2));
 console.log('PASS',resumo);
};
