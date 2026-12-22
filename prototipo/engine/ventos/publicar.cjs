'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {validar}=require('./rotas');
const ler=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const base=['../grade.js','../formato.js','pose50.js','../manequim.js','personagens.js','motor.js','../lab/estudio/arquivo.js','rotas.js','paisagem.js','mundo20.js','poses20.js','regras20.js','voo20.js','painel20.js','rostos.js','artes30.js','interiores53.js','casas30.js','blocos30.js','fisica30.js','telas30.js','biblioteca30.js','regioes50.js','imagens50.js','atlas50.js','rotinas50.js','coleta50.js','ambiente50.js','legadovida52.js','legadorpg52.js','vida50.js','rpg50.js','../../andares-compactos.js','expedicao52.js','janela53.js','batalha53.js','fundos53.js','mochila53.js','mapamina52.js','galerias52.js','profundezas50.js','efeitos50.js','cultivo53.js','planta53.js','chao53.js','pecas53.js','moldura53.js','vista.js'];
const tag=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>';
const serial=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const css=f=>'<style>'+ler(f)+'</style>';
const inserir=(s,k,v)=>{
  if(s.split(k).length!==2)throw Error('Verifique a marca '+k);
  return s.replace(k,()=>v);
};
function molde(){
 let s=inserir(ler('capa.html'),'<!--ESTILO-->',css('estilo.css'));
 const dados='<script id="projeto" type="application/json">@@PROJETO_V11@@</script>';
 return inserir(s,'<!--JOGO-->',dados+[...base,'voo.js','musica.js','jogar.js'].map(f=>tag(ler(f))).join('\n'));
}
function html(p){return inserir(molde(),'@@PROJETO_V11@@',serial(validar(p)));}
function estudio(p=JSON.parse(ler('vale20.json'))){
 const scripts=[...base,'mapas20.js','planilhas51.js','diagnostico50.js','voo.js','musica.js'].map(f=>tag(ler(f))).join('\n');
 const vars=tag('globalThis.ModeloRotas='+serial(p?validar(p):null)+';globalThis.MoldeRotas='+serial(molde())+';');
 return inserir(inserir(ler('editor.html'),'<!--ESTILO-->',css('editor.css')),'<!--EDITOR-->',scripts+vars+tag(ler('editor.js')));
}
function guiado(){
 const aulas={};
 for(const [id,nome] of [['cindar','Cindar’s Hope'],['orla','Orla de Cristal']]){
   const passos=JSON.parse(ler('materiais51/'+id+'-passos.json'));
   for(const a of passos){
     const v=a[1];
     if(v?.texto)a[1]=ler('materiais51/'+v.texto).replaceAll('\r\n','\n');
     else if(v?.grupo)a[1]={grupo:v.grupo,quantidade:v.nomes?.length||fs.readdirSync(path.join(__dirname,'materiais51/Tabelas')).filter(f=>f.endsWith('.tsv')).length};
   }
   aulas[id]={nome,passos};
 }
 const fim=tag('globalThis.Aulas51='+serial(aulas))+tag(ler('aula51.js'));
 return estudio(null).replace(/<\/body>\s*<\/html>\s*$/,()=>fim+'</body></html>');
}
function publicar(destino,p){
 const dir=path.resolve(destino);
 if(dir.startsWith(path.resolve(__dirname,'../..')+path.sep)||fs.existsSync(dir))throw Error('Escolha uma pasta nova fora do protótipo.');
 const files={'index.html':html(p),'editor.html':estudio(p),'vazio.html':estudio(null),'projeto.json':JSON.stringify(p,null,2),'Guia.md':p.gravacao50?ler('guia51.md'):(p.modo30?'':ler('guia.md')+'\n')+ler('guia30.md')};
 const hashes=Object.fromEntries(Object.entries(files).map(([f,s])=>[f,crypto.createHash('sha256').update(s).digest('hex')]));
 fs.mkdirSync(dir);
 for(const [f,v] of Object.entries(files))fs.writeFileSync(path.join(dir,f),v,{flag:'wx'});
 fs.writeFileSync(path.join(dir,'manifesto.json'),JSON.stringify({versao:11,estudio:53,id:p.id,modulos:[...base,'voo.js','musica.js','jogar.js','editor.js','mapas20.js','planilhas51.js','diagnostico50.js'].map(f=>path.basename(f)),arquivos:hashes},null,2),{flag:'wx'});
 return {dest:dir,projeto:p.titulo,ilhas:p.mapas.length};
}
if(require.main===module)console.log(publicar(process.argv[2],JSON.parse(process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):ler('vale20.json'))));
module.exports={publicar,html,estudio,guiado};
