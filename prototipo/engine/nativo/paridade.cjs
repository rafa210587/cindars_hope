'use strict';
// Compara as mesmas suítes em árvores descartáveis. Os processos filhos só leem a própria árvore.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const executar=promisify(execFile);
const fonte=path.resolve(__dirname,'../..'),pacote=path.resolve(process.argv[2]);
const repetir=process.argv[3]==='--retestar-falhas';
const referencia=!repetir&&process.argv[3]?path.resolve(process.argv[3]):null;
const manifesto=require('./publicar.cjs').verificar(pacote);
function copiar(de,para,f,hash){
  if(/(^|\/)\.\.(\/|$)|[:\\]|^\//.test(f))throw Error(f);
  const src=path.join(de,f),dest=path.join(para,f);
  if(hash&&crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex')!==hash)throw Error('Revisão diferente '+f);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(src,dest,fs.constants.COPYFILE_EXCL);
}
function copiarTipos(de,para,dir,filtro){
  for(const f of fs.readdirSync(path.join(de,dir),{withFileTypes:true})){
    const nome=dir+'/'+f.name;
    if(f.isDirectory())copiarTipos(de,para,nome,filtro);
    if(f.isFile()&&filtro.test(nome))copiar(de,para,nome);
  }
}
async function suite(dir,nome){
  const args=['--permission','--allow-fs-read=.', '--test','--test-isolation=none','--test-reporter=tap','prototipo/testes/'+nome];
  let log;
  try{
    log=(await executar(process.execPath,args,{cwd:dir,timeout:90000,maxBuffer:8e6,windowsHide:true,
      env:{SystemRoot:process.env.SystemRoot||'',PATH:process.env.PATH,NODE_OPTIONS:'',NODE_PATH:''}})).stdout;
  }catch(e){
    if(!e.stdout||e.killed)return {problema:e.stderr?.slice(0,260)||e.message.slice(0,260)};
    log=e.stdout;
  }
  const num=k=>Number(log.match(new RegExp('^# '+k+' (\\d+)','m'))?.[1]||0);
  const total=num('tests'),aprovados=num('pass');
  const erros=[...log.matchAll(/^not ok \d+ - (.+)$/gm)].map(v=>v[1]);
  const detalhes=log.replaceAll(dir.split(path.sep).join('\\\\'),'<raiz>').match(/^ +error: (.+)$/m)?.[1]?.replaceAll(dir,'<raiz>');
  return {total,aprovados,pulados:num('skipped'),erros,detalhes};
}
async function main(){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-paridade-'));
  const versoes=['original','nativo'],resultado={};
  const pasta=v=>path.join(tmp,v);
  try{
    for(const v of versoes){
      const alvo=path.join(pasta(v),'prototipo');
      for(const [f,h] of Object.entries(manifesto.origem)){
        if(v==='original'&&!referencia&&manifesto.adaptados.includes(f)){
          const bytes=fs.readFileSync(path.join(pacote,'referencia-fonte',f+'.orig'));
          if(crypto.createHash('sha256').update(bytes).digest('hex')!==h)throw Error('Original incompatível '+f);
          fs.mkdirSync(path.dirname(path.join(alvo,f)),{recursive:true});
          fs.writeFileSync(path.join(alvo,f),bytes,{flag:'wx'});
        }else copiar(v==='original'&&referencia?referencia:pacote,alvo,f,v==='original'?h:manifesto.arquivos[f]);
      }
      copiarTipos(fonte,alvo,'ferramentas',/\.(json|cjs|js)$/);
      copiarTipos(fonte,alvo,'evidencia/lotes-iso',/\.json$/);
      for(const f of ['engine/jogo.js','engine/modelos.js'])copiar(fonte,alvo,f);
      copiarTipos(fonte,alvo,'testes',/\.(?:cjs|js|json)$/);
      copiarTipos(fonte,alvo,'evidencia/pos-correcoes',/\.json$/);
      for(const d of ['Combat/Spells','Combat/Weapons','Skills/Nodes','Enemies'])copiarTipos(path.dirname(fonte),pasta(v),'Assets/_Game/Data/'+d,/\.asset$/);
    }
    const fila=fs.readdirSync(path.join(fonte,'testes')).filter(f=>f.endsWith('.test.cjs'));
    const contagem=fila.length;
    const retestadas=[];
    if(repetir){
      const anterior=JSON.parse(fs.readFileSync(path.join(__dirname,'evidencia','suites.json'),'utf8'));
      if(anterior.resumo.base!==require(path.join(pacote,'projeto.json')).base)throw Error('Outra base');
      for(let i=fila.length-1;i>=0;i--){
        const nome=fila[i],r=anterior.resultado[nome];
        if(r?.original.total&&r.original.total===r.original.aprovados&&JSON.stringify(r.original)===JSON.stringify(r.nativo)){
          resultado[nome]=r;fila.splice(i,1);
        }else retestadas.push(nome);
      }
    }
    async function operario(){
      while(fila.length){
        const nome=fila.shift(),r={};
        for(const v of versoes)r[v]=await suite(pasta(v),nome);
        resultado[nome]=r;
        if(r.original.erros?.length||!r.original.total||JSON.stringify(r.original)!==JSON.stringify(r.nativo))console.log(nome,JSON.stringify(r).slice(0,380));
        if(Object.keys(resultado).length%40===0)console.log(Object.keys(resultado).length,'/',contagem);
      }
    }
    await Promise.all(Array.from({length:7},operario));
    const divergentes=[],incompletos=[],totais={};
    for(const v of versoes)totais[v]=Object.fromEntries(['total','aprovados','pulados'].map(k=>[k,Object.values(resultado).reduce((n,r)=>n+(r[v][k]||0),0)]));
    for(const [nome,r] of Object.entries(resultado)){
      if(!r.original.total||!r.nativo.total)incompletos.push(nome);
      if(JSON.stringify(r.original)!==JSON.stringify(r.nativo))divergentes.push(nome);
    }
    const resumo={base:require(path.join(pacote,'projeto.json')).base,contagem,retestadas,totais,divergentes,incompletos};
    console.log(resumo);
    fs.writeFileSync(path.join(__dirname,'evidencia','suites.json'),JSON.stringify({resumo,resultado},null,2));
    if(divergentes.length||incompletos.length||totais.nativo.total!==totais.nativo.aprovados)process.exitCode=1;
  }finally{
    if(path.dirname(tmp)===path.resolve(os.tmpdir())&&/^vaalara-paridade-[a-z0-9]{6}$/i.test(path.basename(tmp)))
      fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
