const test=require('node:test');
const assert=require('node:assert/strict');
const {criar,passagem}=require('../corpos-mundo.js');
const livre=()=>true,fora={x:1000,y:1000};
const pessoa=(key,x,y)=>({key,x,y,kind:'npc',frame:0,moving:true});
function separados(poses){
  for(let i=0;i<poses.length;i++)assert.ok(passagem(poses[i],poses[i],poses.slice(i+1)),'contato '+poses[i].key);
}
test('as botas ocupam 16 × 8 e o passo verifica todo o segmento',()=>{
  const morador=pessoa('vendedor',25,20);
  assert.ok(!passagem({x:0,y:20},{x:50,y:20},[morador]));
  assert.ok(!passagem({x:0,y:27},{x:50,y:27},[morador]));
  assert.ok(passagem({x:0,y:28},{x:50,y:28},[morador]));
  assert.ok(passagem({x:20,y:20},{x:19,y:20},[morador]));
  assert.ok(!passagem({x:20,y:20},{x:21,y:20},[morador]));
});
test('dois moradores em sentidos opostos completam a troca e nunca se atravessam',()=>{
  const sim=criar(),sala=(x,y)=>Math.abs(y)<=14&&Math.abs(x)<=70;
  let anterior;
  for(let i=0;i<=220;i++){
    const x=Math.min(45,-45+i*.75),atores=sim.resolver([pessoa('ana',x,0),pessoa('bia',-x,0)],fora,sala,1/30);
    assert.equal(atores.length,2);separados(atores);
    if(anterior)atores.forEach((a,n)=>assert.ok(Math.hypot(a.x-anterior[n].x,a.y-anterior[n].y)<=55/30+.00001));
    anterior=atores;
  }
  assert.ok(anterior[0].x>44&&anterior[1].x< -44,JSON.stringify(anterior));
});
test('em corredor de uma fila a pessoa aguarda a saída do protagonista',()=>{
  const sim=criar(),rua=(x,y)=>Math.abs(y)<.1;
  let morador;
  for(let i=0;i<=100;i++){
    const jogador={x:i<70?30:200,y:0};
    [morador]=sim.resolver([pessoa('ana',Math.min(i,60),0)],jogador,rua,1/30);
    if(i<70){assert.ok(morador.x<=14.0001);separados([jogador,morador]);}
  }
  assert.ok(morador.x>58);
});
test('o anfitrião cede ao jogador e o destino cotidiano continua disponível depois',()=>{
  const sim=criar(),alvo=pessoa('anfitria',36,0);alvo.moving=false;
  let jogador={x:0,y:0,rumoX:1,rumoY:0},morador;
  for(let i=0;i<120;i++){
    [morador]=sim.resolver([alvo],jogador,livre,1/60);
    const proximo={...jogador,x:Math.min(80,jogador.x+2)};
    if(passagem(jogador,proximo,[morador]))jogador=proximo;
    separados([jogador,morador]);
  }
  assert.ok(jogador.x>=80);
  assert.equal(morador.x,36);assert.equal(morador.y,0);
});
test('ordem das propostas, identidade dos animais e separação no nascimento',()=>{
  const itens=['ovelha2','ovelha1','ovelha3'].map(bodyId=>({key:'sheep',bodyId,kind:'animal',x:0,y:0}));
  const a=criar().resolver(itens,fora,livre,.02);
  const b=criar().resolver([...itens].reverse(),fora,livre,.02);
  assert.deepEqual(a,b.reverse());assert.equal(a.length,3);separados(a);
});
test('o anfitrião escolhe o lado livre e espera ali até o jogador cruzar a fila',()=>{
  const sim=criar(),alvo=pessoa('anfitria',36,0);
  // O atendente precisa da faixa de cima. Um morador ocupa a opção de baixo.
  let jogador={x:0,y:0,rumoX:1,rumoY:0},menorY=0,viuEspera=false;
  const fixa=pessoa('vigia',36,11);
  fixa.activity='sleep';
  for(let i=0;i<100;i++){
    const atores=sim.resolver([alvo,fixa],jogador,livre,1/60),v=atores[0];
    if(jogador.x>=24&&jogador.x<=48&&v.y<-8){
      if(v.y===menorY)viuEspera=true;
      assert.ok(v.y<=menorY+.0001);
    }
    menorY=Math.min(v.y,menorY);
    const proximo={...jogador,x:Math.min(80,jogador.x+1)};
    if(passagem(jogador,proximo,atores))jogador=proximo;
    separados([jogador,...atores]);
  }
  assert.ok(viuEspera);assert.equal(jogador.x,80);
});
test('dormir ocupa a cama e acordar retoma no piso da agenda sem deslizar pelas paredes',()=>{
  const sim=criar(),livre=(x,y)=>x<10||x>90&&y<2,acordado=pessoa('vendedor',0,0),dormindo={...acordado,x:100,y:8,activity:'sleep'};
  const tick=a=>sim.resolver([a],fora,livre,1/60)[0];
  assert.equal(tick(acordado).x,0);assert.equal(tick(dormindo).x,100);assert.equal(tick(dormindo).y,8);
  assert.equal(tick(acordado).x,0);
});
test('os habitantes materializados nas 24 casas conservam suas identidades e apoios separados',()=>{
  const dados=require('../aldeia-dados.js');require('../aldeia.js');require('../mundo-dados.js');
  const habitantes=require('../habitantes-animados.js'),mundo=require('../mundo.js');
  assert.equal(Object.keys(dados.homes).length,24);
  for(const hour of [0,7,12,17,21])for(const house of Object.keys(dados.homes)){
    const s={scene:'interior',day:1,hour,house,village:{herd:{}}},geometria=mundo.interiorGeo(s);
    const permite=(x,y,quarto)=>mundo.collision('interior:'+house,x,y,quarto),sim=criar();
    for(let i=0;i<4;i++){
      const brutos=habitantes.interior(s,4+i/30,geometria,permite,mundo.path);
      const atores=sim.resolver(brutos,{x:768,y:910},(x,y,a)=>permite(x/1536,y/1024,a.privateRoom),1/30);
      assert.deepEqual(atores.map(identity),brutos.map(identity),house);separados(atores);
      for(const a of atores)if(a.activity!=='sleep')assert.ok(permite(a.x/1536,a.y/1024,a.privateRoom),house+' '+a.key);
      if(house==='House_AnimalYard'&&hour===0){
        const eiran=atores.find(a=>a.key==='npc_eiran'),cat=atores.find(a=>a.key==='gato');
        assert.ok(cat&&eiran);
        const quarto=geometria.roomAt(eiran.x/1536,eiran.y/1024);
        assert.ok(geometria.locked(quarto));assert.equal(geometria.roomAt(cat.x/1536,cat.y/1024),quarto);
        assert.equal(permite(cat.x/1536,cat.y/1024),false);
        assert.equal(permite(eiran.x/1536,eiran.y/1024,cat.privateRoom),false);
      }
    }
  }
  function identity(a){return a.key;}
});
test('quatro pedestres preservam espaço durante todo o cruzamento diagonal no mesmo quadro',()=>{
  let seed=123;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let n=0;n<80;n++){
    const sim=criar(),poses=()=>Array.from({length:4},(_,i)=>pessoa('n'+i,40*random(),26*random()));
    const a=sim.resolver(poses(),fora,livre,.1),b=sim.resolver(poses(),fora,livre,.1);
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
      const relativo=(p)=>({x:p[i].x-p[j].x,y:p[i].y-p[j].y});
      assert.ok(passagem(relativo(a),relativo(b),[{x:0,y:0}]),'interseção entre quadros '+n);
    }
  }
});
