'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('./cultivo53'),M=require('./motor'),R=require('./rpg50');
const p={...require('./provas51/cindar50.json')},m=p.mapas.find(m=>m.id==='farm');
const config=Object.fromEntries(require('./materiais51/cultivo53.json'));
const folha=config['#canteiros53-folha'];
p.atlas50={paginas:{[folha]:'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'../../arte/fazenda-culturas.png'),'base64')}};
p.cultivo53={mapa:m.id,folha,altura:config['#canteiros53-altura'],iniciais:config['#canteiros53-iniciais'],
 pontos:config['#canteiros53-pontos'].split('\n').map(v=>v.split(' ').map(Number)),linhas:Array.from({length:12},(_,i)=>[config['#semente53-'+i],config['#ajuste53-'+i]||0]),vinculos:[config['#rpg-cultivo53-0']]};
test('53 · edição da grade, folha, limites e regiões',()=>{
 C.validar(p);assert.equal(C.ler(p,m).length,10);assert.deepEqual(C.ler(p,{id:'cidade'}),[]);
 for(const extra of [{folha:'ausente'},{iniciais:21},{altura:35},{pontos:[[0,0],[0,0]]},{vinculos:[13]},{linhas:[['desconhecida',0]]}])
   assert.throws(()=>C.validar({...p,cultivo53:{...p.cultivo53,...extra}}),/Canteiros/);
});
test('53 · as ações de plantio, rega, descanso e colheita do RPG controlam o desenho',()=>{
 const s=M.iniciar(require('./provas51/cindar50.json')),acao=(acao,id=0)=>R.agir(p,s,{tipo:'rpg50',objeto:'canteiro',acao,id});
 const conferir=(linha,etapa,rega)=>{
   const antes=structuredClone(s),b=C.ler(p,m,s)[0];
   assert.deepEqual([b.linha,b.etapa,b.rega],[linha,etapa,rega]);assert.deepEqual(s,antes);
 };
 conferir(-1,0,false);acao('plantar',1);conferir(0,0,false);
 acao('dormir');conferir(0,0,false);
 acao('regar');conferir(0,0,true);acao('dormir');conferir(0,2,false);
 acao('regar');acao('dormir');conferir(0,4,false);acao('colher',1);conferir(-1,0,false);
});
test('53 · cultivo de Vida e canteiro migrado preservam espécies, idade e água do dia',()=>{
 const s=M.iniciar(require('./provas51/cindar50.json'));
 s.vida50.plantas.canteiro={fruto:'item_crop_carrot',dia:s.dia+1};
 s.vida50.canteiros52=[{tilled:true,seed:'item_seed_wheat',age:0,watered:true,ultimoDia:s.dia}];
 const ler=()=>C.ler(p,m,s).slice(0,2).map(b=>[b.linha,b.etapa,b.rega]);
 assert.deepEqual(ler(),[[0,0,true],[2,2,false]]);
 s.dia++;assert.deepEqual(ler(),[[0,2,false],[2,4,false]]);
});


test('53 · a camada usa o recorte e o apoio correspondentes à raiz no quadro intermediário',t=>{
 const s=M.iniciar(require('./provas51/cindar50.json'));
 s.vida50.plantas.canteiro={fruto:'item_crop_carrot',dia:s.dia+1};
 const imgs=[];
 const ctx={drawImage(...a){if(a.length===9)imgs.push(a.slice(1))},fillRect(){},save(){},restore(){}};
 const antDoc=globalThis.document,antImg=globalThis.Image;
 t.after(()=>{if(antDoc)globalThis.document=antDoc;else delete globalThis.document;if(antImg)globalThis.Image=antImg;else delete globalThis.Image});
 globalThis.document={createElement(){return {getContext:()=>ctx}}};
 globalThis.Image=class {complete=true;naturalWidth=160};
 C.desenhar(ctx,p,m,s,1);
 assert.deepEqual(imgs,[[64,72,32,36,609,333,32,36]]);
 delete s.vida50.plantas.canteiro;
 C.desenhar(ctx,p,m,s,1);assert.equal(imgs.length,1);
});
