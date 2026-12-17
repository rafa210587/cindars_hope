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
for(const [de,para] of [['galeria50.html','index.html'],['guia50.md','Guia.md'],['RELATORIO50.md','Relatorio.md']])copiar(path.join(__dirname,de),para);
fs.mkdirSync(path.join(destino,'Cenas'));
for(const f of fs.readdirSync(path.join(__dirname,'evidencia')).filter(f=>/^50-.*\.png$/.test(f)&&f!=='50-galeria.png'))copiar(path.join(__dirname,'evidencia',f),'Cenas/'+f);
