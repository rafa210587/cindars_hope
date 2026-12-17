'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('./atlas50');
const arquivo=(nome,mime)=>'data:image/'+mime+';base64,'+fs.readFileSync(path.join(__dirname,'../../arte',nome),'base64');
const paginas={cultivos:arquivo('../arte-hd/arte/fazenda-culturas.webp','webp'),telhado:arquivo('exclusivos-moradias-a.png','png')};
const linha='oficina\ttelhado\t12\t9\t100\t120\t-50\t-115\t100\t120';
const porta='oficina\ttelhado\t14\t73\t18\t40\t-9\t-40\t18\t40';
const flor='@aldeia\tcultivos\t0\t0\t5\t8\t-240.5\t72\t10\t16';
const projeto=(tsv=[linha,porta,flor,flor+'\t90'].join('\r\n'))=>({mapas:[{id:'aldeia',objetos:[{id:'oficina'}]}],atlas50:{paginas,recortes:A.ler(tsv)}});
test('lê PNG e WebP originais com dez campos e ordenação opcional',()=>{
 const p=projeto();A.validar(p);assert.equal(A.altura(p,'oficina'),115);assert.equal(A.altura(p,'ausente'),0);
 const extras=A.extras(p,p.mapas[0]);assert.equal(extras.length,2);
 assert.equal(extras[0].x,-235.5);assert.equal(extras[0].y,88);assert.equal(extras[1].y,90);
 assert.deepEqual(A.extras(p,{id:'outra'}),[]);assert.deepEqual(A.ler(''),[]);
});
test('só desenha uma fachada completa e respeita camadas, escala e decoração absoluta',()=>{
 let pronto=false;
 global.Image=class{get complete(){return pronto}naturalWidth=512};
 try{
   const p=projeto(),draw=[];
   const ctx={save(){},restore(){},drawImage(img,...args){draw.push(args)}};
   assert.equal(A.desenhar(ctx,p,'oficina',80,90),false);assert.deepEqual(draw,[]);
   pronto=true;
   assert.equal(A.desenhar(ctx,p,'oficina',80,90),true);
   assert.equal(A.desenhar(ctx,p,'inexistente',0,0),false);
   A.extras(p,p.mapas[0])[0].desenhar(ctx);
   assert.deepEqual(draw,[[12,9,100,120,30,-25,100,120],[14,73,18,40,71,50,18,40],[0,0,5,8,-240.5,72,10,16]]);
   p.atlas50.recortes=A.ler(porta);assert.equal(A.altura(p,'oficina'),40);
 }finally{delete global.Image}
});
test('rejeita páginas externas, destinos ausentes, recortes fora da página e tamanhos inválidos',()=>{
 for(const s of ['a\tb',linha.replace('telhado','ausente'),linha.replace('oficina','outra'),linha.replace('120','100000'),linha.replace('-50','NaN'),linha+'\t4',flor.replace('@aldeia','@rua')]){
   assert.throws(()=>A.validar(projeto(s)));
 }
 for(const v of ['https://example.test/mapa.png','data:image/png;base64,QUJD','data:image/svg+xml;base64,QUJD'])assert.throws(()=>A.imagem(v));
 const p=projeto();p.atlas50.paginas={...paginas,a:paginas.telhado,b:paginas.telhado,c:paginas.telhado};assert.throws(()=>A.validar(p),/6 MiB/);
});

test('recorte visual aceita arraste reverso, clique pontual e limita às bordas da página',()=>{
 assert.deepEqual(A.recortar([100,80],[8,4],120,120),[8,4,92,76]);
 assert.deepEqual(A.recortar([-5,10.5],[400,200],120,120),[0,10,120,110]);
 assert.deepEqual(A.recortar([120,120],[120,120],120,120),[119,119,1,1]);
});
test('camada ancorada usa base relativa, decoração livre desloca ordem Y e edição não altera origem',()=>{
 const p=projeto(),d=p.atlas50;
 const movida=A.posicionar(d.recortes[0],[64,104],[64,104]);
 assert.deepEqual(movida.slice(6),[-50,-120,100,120]);
 const camada=A.camadas(d,0,movida);
 assert.equal(d.recortes[0][7],-115);assert.equal(camada.recortes[0][7],-120);
 const solta=A.posicionar(d.recortes[3],[50,36],[0,0]);
 assert.deepEqual(solta.slice(6),[45,20,10,16,38]);
 const outra=A.camadas(camada,-1,solta);A.validar({...p,atlas50:outra});
 assert.deepEqual(A.camadas(outra,4,null),camada);
 assert.throws(()=>A.camadas(outra,-1,null),/escolha/);
 assert.throws(()=>A.camadas(outra,8,null),/inexistente/);
});
