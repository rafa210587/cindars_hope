'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const origem=path.resolve(__dirname,'../..');
const sdk=['projeto.js','saves.js','mundo-editor.js','dados.js','editor.html','editor.css','editor.js','inicio.js','publicar.cjs'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function fontes(){
  const files=new Set(['engine/grade.js']);
  for(const f of fs.readdirSync(origem,{withFileTypes:true}))if(f.isFile()&&/\.(html|css|js)$/.test(f.name))files.add(f.name);
  function incluir(dir){
    for(const f of fs.readdirSync(path.join(origem,dir),{withFileTypes:true})){
      const rel=dir+'/'+f.name;
      if(f.isDirectory())incluir(rel);
      else if(f.isFile()&&/\.(?:js|png|svg|webp|ogg|mp4|mp3|wav|woff2?)$/i.test(rel))files.add(rel);
    }
  }
  for(const dir of ['arte','arte-hd','audio','interiores-fazenda','referencias','retratos','evidencia/comparador'])incluir(dir);
  for(const f of ['evidencia/safras.html',...Array.from(files).filter(x=>x.endsWith('.html'))]){
    if(!fs.existsSync(path.join(origem,f)))continue;
    files.add(f);
    for(const [,src] of fs.readFileSync(path.join(origem,f),'utf8').matchAll(/(?:src|href)="([^"?#]+)/g)){
      if(/:|^\/|\/$/.test(src))continue;
      const rel=path.posix.normalize(path.posix.join(path.posix.dirname(f),src));
      if(rel.startsWith('..')||!/\.(?:css|js|html|webp|mp4|png|svg|json|mp3)$/.test(rel))continue;
      if(!fs.existsSync(path.join(origem,rel))){
        if(f.startsWith('evidencia/'))continue;
        throw Error('Dependência ausente '+rel);
      }
      files.add(rel);
    }
  }
  return [...files].sort();
}
function trocar(s,a,b){
  if(s.split(a).length!==2)throw Error('Ponto de integração ausente ou duplicado '+a);
  return s.replace(a,()=>b);
}
function adaptar(nome,texto){
  if(['idioma.js','estado.js','app.js'].includes(nome))
    return "if(typeof window!=='undefined'&&!globalThis.Vaalara)throw Error('Projeto indisponível');\n"+texto;
  if(nome==='aldeia.js'){
    let s=trocar(texto,'function label(id){','function label(id){const vnNome=globalThis.DadosNativos?.nomeItem(id);if(vnNome)return vnNome;');
    s=trocar(s,'function greeting(s,id){','function greeting(s,id){const vnFala=globalThis.DadosNativos?.saudacao(id);if(vnFala)return vnFala;');
    return trocar(s,'demand.register(crops);','demand.register(crops);globalThis.CultivosNativos=crops;');
  }
  if(nome.endsWith('.html')&&!nome.includes('/')){
    const tags=arqs=>arqs.map(k=>'<script defer src="'+k+'.js"></script>').join('');
    const ponto=texto.match(/<script\b/i)?.[0];
    if(!ponto)throw Error('Página sem scripts '+nome);
    let s=texto.replace(ponto,tags(['projeto','saves','dados','mundo-editor','base','campanha','inicio'])+ponto);
    if(nome==='index.html'){
      for(const [a,b] of [['estado','aplicar-dados'],['app','aplicar-mundo']]){
        const t='<script defer src="'+a+'.js';
        s=trocar(s,t,tags([b])+t);
      }
    }
    return s;
  }
  return texto;
}
function construir(saida,arquivo){
  const dest=path.resolve(saida);
  if(fs.existsSync(dest)||dest.startsWith(origem+path.sep))throw Error('Escolha uma pasta nova fora do protótipo');
  const arquivos=fontes(), hashes={};
  for(const f of arquivos)hashes[f]=sha(fs.readFileSync(path.join(origem,f)));
  const b={hash:sha(JSON.stringify(hashes)),dados:require('./dados').catalogo(),mundo:require('./mundo-editor').catalogo(),
    modulos:arquivos.filter(x=>x.endsWith('.js')),arquivos:arquivos.length};
  const projeto=require('./projeto');
  const p=arquivo?JSON.parse(fs.readFileSync(arquivo,'utf8')):projeto.criar('cindar-'+crypto.randomUUID(),b.hash);
  const base=JSON.parse(JSON.stringify(b));
  projeto.validar(p,base,{dados:require('./dados'),mundo:require('./mundo-editor')});
  fs.mkdirSync(dest);
  function gravar(f,v){
    const alvo=path.join(dest,f);
    fs.mkdirSync(path.dirname(alvo),{recursive:true});
    fs.writeFileSync(alvo,v,{flag:'wx'});
  }
  const adaptados=[];
  for(const f of arquivos){
    const raw=fs.readFileSync(path.join(origem,f));
    if(sha(raw)!==hashes[f])throw Error('Fonte mudou durante a geração '+f);
    const data=['aldeia.js','idioma.js','estado.js','app.js'].includes(f)||f.endsWith('.html')?adaptar(f,raw.toString()):raw;
    if(sha(data)!==hashes[f])adaptados.push(f);
    gravar(f,data);
    if(f==='index.html'){
      const previa=data.replace(/<script defer src="app\.js[^"]*"><\/script>/,'');
      if(previa===data)throw Error('Não foi possível isolar a prévia');
      gravar('previa.html',previa);
    }
  }
  for(const k of sdk)gravar(k,fs.readFileSync(path.join(__dirname,k)));
  gravar('aplicar-dados.js','DadosNativos.aplicar(Vaalara.projeto.dados);');
  gravar('aplicar-mundo.js','MundoNativo.aplicar(Vaalara.projeto.mundo);');
  gravar('base.js','globalThis.BaseNativa='+JSON.stringify(base)+';');
  gravar('campanha.js','globalThis.CampanhaNativa='+JSON.stringify(p)+';');
  gravar('projeto.json',JSON.stringify(p,null,2));
  const meta={versao:10,origem:hashes,adaptados,arquivos:{}};
  for(const f of [...arquivos,...sdk,'previa.html','aplicar-dados.js','aplicar-mundo.js','base.js','campanha.js','projeto.json'])
    meta.arquivos[f]=sha(fs.readFileSync(path.join(dest,f)));
  gravar('manifesto.json',JSON.stringify(meta,null,2));
  return {dest,base:b.hash,fontes:arquivos.length,adaptados,modulos:b.modulos.length};
}
if(require.main===module)console.log(construir(process.argv[2],process.argv[3]));
module.exports={fontes,adaptar,construir,origem};
