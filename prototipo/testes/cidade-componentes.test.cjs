const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const pecas=require('../cidade-componentes.js');
const enderecos=require('../enderecos-cidade.js');
const tela={left:0,top:0,right:1536,bottom:1024};
const imagem=src=>({src});
test('as fachadas preservam a proporção dos PNGs na grade da cidade',()=>{
  const casas=pecas.atores(tela,imagem,{modular:true}).filter(a=>a.fachadaPropria);
  assert.equal(casas.length,16);
  for(const a of casas)a.draw({
    save(){},restore(){},scale(){},translate(){},transform(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){},
    drawImage(img,x,y,w,h){
    const b=fs.readFileSync(path.resolve(__dirname,'..',img.src));
    const altura=w*1250/1536*b.readUInt32BE(20)/b.readUInt32BE(16);
    assert.ok(Math.abs(altura-h*833/1024)<=.5,img.src);
  }});
});
test('peixaria tem base nivelada no cais e planos unidos no beiral',()=>{
  const casa=pecas.atores(tela,imagem,{modular:true}).find(a=>a.componentId==='predio-peixaria');
  const planos=[];
  casa.draw({
    save(){},restore(){},scale(){},translate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){},drawImage(){},
    transform(a,b,c,d,e,f){planos.push((x,y)=>[a*x+c*y+e,b*x+d*y+f]);}
  });
  assert.equal(planos.length,3);
  const [frente,lado,teto]=planos;
  const perto=(a,b)=>assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.01);
  perto(frente(216,558),[212.8,560]);
  perto(frente(256,562),[259.2,560]);
  perto(frente(261,516),lado(261,516));
  perto(teto(261,516),lado(261,516));
  perto(teto(236,476),frente(236,476));
  perto(lado(311,539.5),[295,560-30*.39]);
  perto(teto(311,493),lado(311,493));
});
test('vento desenha as faixas contíguas sem repetir a textura completa',()=>{
  const vento=require('../vento-cidade');
  let vistos=0;
  for(const a of pecas.atores(tela,imagem)){
    const c=a.componente;
    if(!vento.perfis[c.tipo])continue;
    const calls=[],ctx={save(){},restore(){},transform(){},drawImage(...args){calls.push(args);}};
    a.draw(ctx);
    const [,u,v,w,h,x,y,width,height]=calls.pop();
    vento.desenhar(ctx,c,a.draw,1.2,1536/1250,1024/833,a.faixa);
    calls.sort((a,b)=>a[2]-b[2]);
    let source=v,dest=y;
    for(const [,sx,sy,sw,sh,dx,dy,dw,dh] of calls){
      assert.deepEqual([sx,sw,dx,dw],[u,w,x,width]);
      assert.ok(Math.abs(sy-source)<1e-6&&Math.abs(dy-dest)<1e-6,c.id);
      source+=sh;dest+=dh;
    }
    assert.ok(Math.abs(source-v-h)<1e-6&&Math.abs(dest-y-height)<1e-6,c.id);
    vistos++;
  }
  assert.ok(vistos>0);
});
test('as duas oficinas seguem o contorno novo no inspetor, na porta e na base de colisão',()=>{
  for(const [x,y,id] of [[407,287,'predio-padaria'],[813,316,'predio-alquimia'],
    [451,361,'porta-Bakery'],[846,396,'porta-AlchemyLab']])assert.equal(pecas.at(x,y).id,id);
  for(const [x,y] of [[451,270],[848,310]])assert.equal(pecas.at(x,y).tipo,'terreno');
  require('../mundo-dados.js');
  const {collision}=require('../mundo.js');
  for(const [x,y] of [[401,365],[491,354],[880,405]])assert.equal(collision('town',x/1250,y/833),false);
  for(const id of ['Bakery','AlchemyLab']){
    const {x,y}=enderecos.byId[id];
    assert.equal(collision('town',x,y),true,id);
  }
});
test('setores reais cobrem o mapa inteiro sem buracos, sobreposição ou a pintura original como fundo',()=>{
  const pixels=new Uint8Array(1250*833);
  const chamadas=[];
  pecas.terreno({drawImage:(...args)=>chamadas.push(args)},tela,imagem);
  assert.equal(chamadas.length,pecas.setores.length);
  for(const [i,c] of pecas.setores.entries()){
    assert.equal(c.tipo,'terreno');
    const nome=globalThis.RuasEditaveis.solos.includes(c.id)?c.id.replace('terreno-','solo-rua-'):c.id;
    assert.equal(chamadas[i][0].src,'arte/cidade/'+nome+'.webp');
    assert.ok(fs.existsSync(path.join(__dirname,'..',chamadas[i][0].src)));
    for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+c.w;x++)pixels[y*1250+x]++;
  }
  assert.ok(pixels.every(n=>n===1));
});
test('fachadas, folhas e bancas podem sair da composição de forma independente',()=>{
  const todos=pecas.atores(tela,imagem);
  assert.equal(new Set(todos.map(a=>a.componentId)).size,pecas.catalogo.length);
  for(const entrada of enderecos.entries){
    const porta=pecas.porId.get('porta-'+entrada.id),predio=pecas.porId.get(porta.pai);
    assert.equal(porta.tipo,'porta');
    assert.equal(predio.tipo,'predio');
    assert.ok(predio.enderecos.includes(entrada.id));
    assert.ok(pecas.atores(tela,imagem,{ocultos:new Set([porta.id])}).some(a=>a.componentId===predio.id));
    assert.ok(!pecas.atores(tela,imagem,{ocultos:new Set([predio.id])}).some(a=>a.componentId===porta.id||a.componentId===predio.id));
  }
  const bancas=pecas.catalogo.filter(c=>c.tipo==='banca');
  assert.equal(bancas.length,4);
  for(const c of bancas){
    const atores=pecas.atores(tela,imagem,{ocultos:new Set([c.id])});
    assert.equal(atores.length,todos.length-1);
    assert.ok(atores.every(a=>a.componentId!==c.id));
  }
});
test('recortes de personagens mantêm cabeça e botas, e os atlas respeitam o enquadramento',()=>{
  for(const c of pecas.catalogo.filter(c=>c.tipo==='figurante'))assert.ok(c.w>=12&&c.h>=25,c.id);
  const foco={left:300,top:300,right:400,bottom:410};
  const vistos=pecas.atores(foco,imagem);
  assert.ok(vistos.length&&vistos.length<pecas.catalogo.length);
  for(const a of vistos){
    const c=a.componente, chamadas=[];
    a.draw({drawImage:(...args)=>chamadas.push(args)});
    assert.equal(chamadas.length,1);
    const [img,u,v,w,h]=chamadas[0],scale=/\/(?:fachadas|natureza)-/.test(img.src)?2:1;
    assert.deepEqual([u,v,w,h],[c.atlas[1],c.atlas[2],c.w,c.h].map(n=>n*scale));
    assert.ok(fs.existsSync(path.join(__dirname,'..',img.src)));
  }
});
test('o clique reconhece os mecanismos, folha e duas pessoas sobrepostas a outros elementos',()=>{
  for(const [x,y,id] of [[871,124,'relogio-camara'],[302,577,'roda-peixaria'],
    [640,729,'figura-6'],[649,594,'figura-5'],[398,190,'porta-Temple']]){
    assert.equal(pecas.at(x,y).id,id);
  }
  for(const [id,pai] of [['relogio-camara','predio-camara'],['roda-peixaria','predio-peixaria']]){
    assert.equal(pecas.porId.get(id).pai,pai);
    assert.ok(!pecas.atores(tela,imagem,{ocultos:new Set([pai])}).some(a=>a.componentId===id));
  }
  assert.equal(pecas.at(635,780).tipo,'terreno');assert.equal(pecas.at(1250,0),null);
});
test('os 24 endereços mantêm o registro ao trocar a arte provisória pela fachada a 2x',()=>{
  const semFachada=src=>src.includes('/fachadas-')?null:imagem(src);
  function desenhos(carregar){
    const out=new Map();
    for(const a of pecas.atores(tela,carregar)){
      if(!['predio','porta'].includes(a.componente.tipo))continue;
      a.draw({drawImage:(...args)=>out.set(a.componentId,args)});
    }
    return out;
  }
  const base=desenhos(semFachada),finais=desenhos(imagem);
  for(const e of enderecos.entries){
    const porta=pecas.porId.get('porta-'+e.id);
    for(const id of [porta.id,porta.pai]){
      const a=base.get(id),b=finais.get(id);
      assert.match(b[0].src,/fachadas-/);
      assert.deepEqual(b.slice(1,5),a.slice(1,5).map(n=>n*2),id);
      assert.deepEqual(b.slice(5),a.slice(5),id);
    }
  }
});
test('árvores, objetos e flores usam sprites próprios e o clique acompanha a copa da praça',()=>{
  const tipos=new Set(globalThis.NaturezaCidade.tipos);
  const todos=pecas.atores(tela,imagem),naturais=todos.filter(a=>!a.componente.grupo&&tipos.has(a.componente.tipo));
  assert.equal(naturais.length,119);
  for(const a of naturais){
    const c=a.componente;
    a.draw({drawImage:(atlas,u,v,w,h)=>{
      assert.match(atlas.src,/natureza-/);
      assert.deepEqual([u,v,w,h],[c.atlas[1]*2,c.atlas[2]*2,c.w*2,c.h*2]);
    }});
  }
  assert.equal(pecas.at(570,464).id,'arvore-da-praca');
  assert.notEqual(pecas.at(555,445).id,'arvore-da-praca');
  const planta='jardim-padaria-groselha';
  assert.ok(pecas.at(420,282).id===planta);
  assert.ok(!pecas.atores(tela,imagem,{ocultos:new Set([planta])}).some(a=>a.componentId===planta));
});
test('cercas e muralhas inclinadas ordenam os trechos por sua base local',()=>{
  const perfis=globalThis.PlanosBarreiras;
  const cerca=pecas.porId.get('cerca-acesso-sul-oeste');
  const total=pecas.catalogo.filter(c=>['muro','cerca'].includes(c.tipo)&&c.id!=='muralha-porto');
  assert.deepEqual(Object.keys(perfis).sort(),total.map(c=>c.id).sort());
  const carregar=src=>src.endsWith('/barreiras.webp')?imagem(src):null;
  const cam={left:500,top:850,right:760,bottom:1010};
  const atores=pecas.atores(cam,carregar,{pessoas:[]}).filter(a=>a.componentId===cerca.id);
  assert.ok(atores.length>3);
  const meios=atores.map(a=>({x:a.x,pe:a.depthY})).sort((a,b)=>a.x-b.x);
  assert.ok(meios.at(-1).pe-meios[0].pe>35);
  const ocultos=new Set([cerca.id]);
  assert.ok(pecas.atores(cam,carregar,{pessoas:[],ocultos}).every(a=>a.componentId!==cerca.id));
});
test('antigos lotes pintados são grupos de peças, com identificação individual e cobertura de seleção',()=>{
  const ids=new Set(pecas.catalogo.map(c=>c.id));
  assert.equal(ids.size,pecas.catalogo.length);
  for(const antigo of globalThis.CidadeComponentesDados.catalogo.filter(c=>['bosque','canteiro','cultivo'].includes(c.tipo))){
    assert.ok(!ids.has(antigo.id),antigo.id);
    const grupo=pecas.catalogo.filter(p=>p.grupo===antigo.id);
    assert.ok(grupo.length>=2&&grupo.every(p=>pecas.editavel(p)),antigo.id);
  }
  for(const c of pecas.catalogo){
    const chave=globalThis.AlfaCidade.ids[c.id];
    assert.equal(atob(globalThis.AlfaCidade.mascaras[chave]).length,Math.ceil(c.w*c.h/8),c.id);
  }
});
test('editar um tronco atualiza desenho, colisão e malha de circulação; restaurar é reversível',()=>{
  require('../mundo-dados.js');
  const {collision,navGrid}=require('../mundo.js');
  const p=pecas.catalogo.find(c=>c.tipo==='arvore'&&c.grupo);
  const [x,y,pe]=[p.x,p.y,p.pe];
  const destino=[634,401],livre=()=>collision('town',destino[0]/1250,destino[1]/833);
  const anterior=navGrid('town');
  assert.ok(livre());
  try{
    pecas.editar(p.id,{x:Math.floor(destino[0]-p.w/2),y:destino[1]-(pe-y)+1});
    assert.ok(!livre());assert.notEqual(navGrid('town'),anterior);
    pecas.editar(p.id,{x:p.x,y:p.y,removida:true});
    assert.ok(livre());
    assert.ok(!pecas.atores(tela,imagem).some(a=>a.componentId===p.id));
  }finally{pecas.editar(p.id,null);}
  assert.deepEqual([p.x,p.y,p.pe],[x,y,pe]);assert.equal(pecas.alterada(p.id),false);
});
