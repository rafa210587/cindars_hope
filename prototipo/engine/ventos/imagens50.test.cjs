'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./imagens50'),fs=require('node:fs'),path=require('node:path');
const url=(arquivo,tipo='webp')=>'data:image/'+tipo+';base64,'+fs.readFileSync(path.join(__dirname,'../..',arquivo),'base64');
const retrato=url('retratos/brumdar_ferro_quieto_neutral.webp');
const folha=url('arte-hd/arte/habitantes/npc_brumdar.webp');
const entrada=()=>({url:folha,altura:40,layout:'folha',perfil:'invertido',costas:'invertido'});
test('retratos sem conversão e folhas WebP e PNG de habitantes',()=>{
 const d=M.criar(),p={imagens50:d};d.retratos.npc_brumdar=retrato;
 const raiz=path.join(__dirname,'../../arte-hd/arte/habitantes');
 for(const nome of fs.readdirSync(raiz).filter(v=>/^npc_.*\.webp$/.test(v))){
   const u=url('arte-hd/arte/habitantes/'+nome);
   assert.deepEqual(M.dimensoes(u),[480,480]);
   d.mundo[M.nome(nome).id]={...entrada(),url:u};
 }
 d.mundo.player={...entrada(),url:url('arte/habitantes/npc_brumdar.png','png')};
 M.validar(p);assert.equal(M.retrato(p,'npc_brumdar'),retrato);assert.equal(M.retrato(p,'player'),null);
});
test('rejeita caminhos, esquemas externos, dados malformados e imagens acima do limite',()=>{
 for(const f of ['../abc.webp','nome.svg','__proto__.png','a.png.html','constructor.webp'])assert.throws(()=>M.nome(f));
 for(const u of ['https://x.png','data:image/svg+xml;base64,QUJD','data:image/jpeg;base64,MTIz',folha+'<>',folha.repeat(16)]){
   const p={imagens50:{retratos:{id:u},mundo:{}}};assert.throws(()=>M.validar(p));assert.equal(M.retrato(p,'id'),null);
 }
 assert.equal(M.nome('npc_01.JPG').tipo,'jpeg');
 const a=entrada();a.altura=-1;assert.throws(()=>M.validar({imagens50:{retratos:{},mundo:{id:a}}}));
});
test('grade de 5 linhas cobre oito direções e troca de perfil por ator',()=>{
 const a=entrada(),dirs=['right','downright','down','downleft','left','upleft','up','upright'];
 const poses=dirs.map(dir=>M.pose(a,.4,dir,true));
 assert.deepEqual(poses.map(v=>v.linha),[2,1,0,1,2,4,3,4]);
 assert.deepEqual(poses.map(v=>v.flip),[true,true,false,false,false,true,false,false]);
 assert.ok(poses.every(p=>p.coluna===3));
 assert.equal(M.pose(a,.4,'up',false).coluna,0);
});
test('recorte de quadro e alinhamento do pé, sem desenho quando o ID não existe',()=>{
 global.Image=class{complete=true;naturalWidth=480;naturalHeight=480};
 const p={imagens50:{retratos:{},mundo:{npc_brumdar:entrada()}}},draw=[];
 const g={save(){},restore(){},translate(){},scale(){},drawImage(img,...args){draw.push(args)}};
 try{
   assert.equal(M.mundo(g,p,'ausente',0,0),false);
   assert.equal(M.mundo(g,p,'npc_brumdar',0,0,.4,'left',true),true);
   assert.deepEqual(draw,[[288,192,96,96,-20,-40*94/96,40,40]]);
 }finally{delete global.Image}
});
