'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const raiz=path.resolve(__dirname,'../../../..');
const original=nome=>fs.readFileSync(path.join(raiz,nome),'utf8');

function trocar(texto,de,para) {
  if (texto.split(de).length!==2) throw Error('Contrato de integração mudou · '+de);
  return texto.replace(de,()=>para);
}

function catalogo() {
  // O próprio módulo da aldeia registra, entre outros, itens sazonais e os produtos premium.
  const aldeia=require(path.join(raiz,'aldeia.js'));
  const d=globalThis.AldeiaDados;
  const grupo=(k,fn)=>Object.fromEntries(Object.entries(d[k]).map(([id,v])=>[id,fn(v,id)]));
  return {
    items:grupo('items',(v,id)=>({name:aldeia.label(id)||v.name,value:v.value,food:v.food||0,energy:v.energy||0})),
    recipes:grupo('recipes',v=>({name:v.name,qty:v.qty,cost:v.cost,output:v.output,ingredients:{...v.ingredients}})),
    people:grupo('people',v=>({name:v.name,hello:v.hello,bye:v.bye})),
    shops:grupo('shops',v=>({name:v.name,buy:v.buy,sell:v.sell,stock:Object.fromEntries(
      Object.entries(v.stock).map(([id,[q,f,preco]])=>[id,[q,Number(f),preco]]))}))
  };
}

function criar(diretorio) {
  if (typeof diretorio!=='string'||!diretorio.trim()) throw Error('Indique um diretório novo para o Clássico.');
  const destino=path.resolve(diretorio);
  if (fs.existsSync(destino)) throw Error('O destino já existe. Escolha uma pasta nova.');
  const html=original('index.html');
  const telas=["grimorio.html","companheiros.html"];
  const files=new Set(telas);
  const fontes=[html,...telas.map(original)].join(" ");
  for (const [,nome] of fontes.matchAll(/(?:src|href)="([^"?]+\.(?:css|js))(?:\?[^"]*)?"/g)) {
    if (nome.startsWith('engine/') && nome!=='engine/grade.js') throw Error('Dependência inesperada '+nome);
    if (!/^[a-z\d_./-]+$/i.test(nome)||nome.includes('..')||path.isAbsolute(nome)) throw Error('Caminho inválido.');
    files.add(nome);
  }
  function midias(dir) {
    for (const item of fs.readdirSync(path.join(raiz,dir),{withFileTypes:true})) {
      const rel=dir+'/'+item.name;
      if (item.isDirectory()) midias(rel);
      else if (item.isFile() && /\.(png|webp|svg|ogg|wav|mp3|woff2?)$/i.test(rel)) files.add(rel);
    }
  }
  for (const pasta of ['arte','arte-hd','audio','interiores-fazenda','referencias','retratos']) midias(pasta);
  for (const file of files) fs.accessSync(path.join(raiz,file));
  const dados=catalogo();
  const entradas='<script defer src="catalogo-classico.js"></script><script defer src="classico.js"></script>';
  let pagina=trocar(html,'src="engine/grade.js"','src="grade.js"');
  pagina=trocar(pagina,'<script defer src="estado.js',entradas+'<script defer src="estado.js');
  // Os vídeos comparativos pertencem à evidência externa, excluída do pacote.
  pagina=trocar(pagina,'<button data-panel="animation">Comparar animações</button>','<button id="editar-classico" onclick="location.href=&quot;editor.html&quot;">Editar campanha</button>');
  const adaptados={
    'app.js':trocar(original('app.js'),"button(labels.animation,()=>open('animation','jump')),",''),
    'estado.js':trocar(original('estado.js'),"'cindars-hope.web.v1.'","globalThis.Classico.prefixo()"),
    'idioma.js':trocar(original('idioma.js'),"'cindars-hope.language'","'vaalara.classico.idioma'"),
    'aldeia.js':trocar(trocar(original('aldeia.js'),'function label(id){',
      'function label(id){const nome=globalThis.Classico?.mudancas.items[id]?.name;if(nome)return nome;'),
      'function greeting(s,id){','function greeting(s,id){const fala=globalThis.Classico?.mudancas.people[id]?.hello;if(fala)return fala;')
  };
  fs.mkdirSync(destino);
  const gravar=(nome,dados)=>fs.writeFileSync(path.join(destino,nome),dados,{flag:'wx'});
  const copiar=(src,nome)=>fs.copyFileSync(src,path.join(destino,nome),fs.constants.COPYFILE_EXCL);
  for (const nome of files) {
    const saida=nome==='engine/grade.js'?'grade.js':nome;
    fs.mkdirSync(path.dirname(path.join(destino,saida)),{recursive:true});
    if (Object.hasOwn(adaptados,nome)) gravar(saida,adaptados[nome]);
    else copiar(path.join(raiz,nome),saida);
  }
  for (const nome of ['editor.html','editor.css','editor.js','classico.js']) copiar(path.join(__dirname,nome),nome);
  gravar('catalogo-classico.js','globalThis.CatalogoClassico='+JSON.stringify({id:randomUUID(),dados})+';');
  gravar('index.html',pagina);
  return {destino,arquivos:files.size+6,registros:Object.fromEntries(Object.entries(dados).map(([k,v])=>[k,Object.keys(v).length]))};
}
if (require.main===module) console.log(criar(process.argv[2]));
module.exports={criar,catalogo};
