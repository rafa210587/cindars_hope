'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const P=require('./publicar.cjs'),{verificar}=require('../nativo/publicar.cjs');
const destino=path.resolve(process.argv[2]),origem=path.resolve(process.argv[3]);
const copiar=(de,para)=>fs.copyFileSync(de,path.join(destino,para),fs.constants.COPYFILE_EXCL);
const dados=f=>fs.readFileSync(path.join(origem,f));
const igual=(a,b)=>assert.ok(fs.readFileSync(path.join(destino,a)).equals(dados(b)),a);
fs.mkdirSync(destino);
for(const [dir,id] of [['Cindar','cindar50'],['Orla','orla50']]){
 const base=path.join(destino,dir);
 P.publicar(base,JSON.parse(dados(id+'.json')));
 verificar(base);
 igual(dir+'/index.html',id+'.html');
 igual(dir+'/vazio.html','vazio.html');
 igual(dir+'/projeto.json',id+'.json');
 copiar(path.join(origem,id+'-autoria.json'),dir+'/autoria.json');
 console.log(dir,'manifesto, jogo, editor vazio e projeto conferidos');
}
copiar(path.join(origem,'vazio.html'),'Estudio.html');
copiar(path.join(origem,'escolha.json'),'Antes da escolha.json');
if(fs.existsSync(path.join(origem,'torneio.json')))copiar(path.join(origem,'torneio.json'),'Dia do torneio.json');
for(const [de,para] of [['galeria51.html','index.html'],['guia51.md','Guia.md'],['RELATORIO51.md','Relatorio.md']])copiar(path.join(__dirname,de),para);
fs.mkdirSync(path.join(destino,'Cenas'));
for(const f of fs.readdirSync(path.join(__dirname,'evidencia')).filter(f=>/^5[0123]-.*\.png$/.test(f)&&!/^50-(galeria|cidade-editor|caverna-editor|cindar50-|orla50-|diagnostico)/.test(f)))copiar(path.join(__dirname,'evidencia',f),'Cenas/'+f);

fs.writeFileSync(path.join(destino,'Montagem.html'),P.guiado());
const mat=path.join(destino,'Materiais');fs.mkdirSync(mat);
fs.cpSync(path.join(__dirname,'materiais51/Tabelas'),path.join(mat,'Tabelas'),{recursive:true});
for(const [,v] of require('./materiais51/cindar-passos.json'))if(v?.nomes){
 const dir=path.join(mat,v.grupo);fs.mkdirSync(dir);
 for(const n of v.nomes)fs.copyFileSync(v.grupo==='folhas'&&n==='player.png'?path.join(__dirname,'materiais51',n):['Fundos','Andares'].includes(v.grupo)?path.join(__dirname,'materiais51',v.grupo,n):path.join(__dirname,'../../',{criaturas:'arte/criaturas',retratos:'retratos',folhas:'arte-hd/arte/habitantes',atlas:'arte'}[v.grupo],n),path.join(dir,path.basename(n)));
}
