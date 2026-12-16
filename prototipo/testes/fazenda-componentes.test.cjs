const test=require('node:test');
const assert=require('node:assert/strict');
require('../mundo-dados.js');
const world=require('../mundo.js'),db=require('../fazenda-componentes.js');
const point=(x,y)=>({x:x/1500,y:y/1000});
const livre=(x,y)=>world.collision('farm',x/1500,y/1000);
test('as peças do quintal, da mina e dos abrigos têm apoio, seleção e remoção independentes',()=>{
  const pots=db.catalogo.filter(p=>p.plant);
  assert.equal(new Set(pots.map(p=>p.id)).size,12);
  const view={left:0,right:1536,top:0,bottom:1024};
  const actors=()=>db.atores(view,()=>({}),0).map(a=>a.componentId);
  for(const p of pots){
    const {x,y,pe,id}=p;
    const pick=()=>db.pecaNoMapa(x+p.cx,pe-12)?.id;
    assert.equal(pick(),id);assert.ok(actors().includes(id));
    const before=livre(x+p.cx,pe);
    try{
      db.editar(id,{x,y,removida:true});
      assert.notEqual(pick(),id);assert.ok(!actors().includes(id));
      if(p.plant==='banco')assert.equal(livre(x+p.cx,pe),before);
      else{
        assert.equal(before,false,p.id);
        assert.equal(db.bloqueia(x+p.cx,pe,2,1),false,p.id);
      }
      db.editar(id,{x,y:y+50});
      assert.equal(p.pe,pe+50);assert.notEqual(pick(),id);
      assert.equal(db.pecaNoMapa(x+p.cx,pe+38)?.id,id);
    }finally{db.editar(id,null);}
  }
});
function trajeto(a,b){
  const origem=point(...a),destino=point(...b),rota=world.path('farm',origem,destino);
  assert.deepEqual(rota.at(-1),destino);
  let anterior=origem;
  for(const p of rota){
    const n=Math.max(1,Math.ceil(Math.hypot((p.x-anterior.x)*1500,(p.y-anterior.y)*1000)*2));
    for(let i=1;i<=n;i++)assert.ok(world.collision('farm',anterior.x+(p.x-anterior.x)*i/n,anterior.y+(p.y-anterior.y)*i/n));
    anterior=p;
  }
}
test('porteira contorna a base do barril, e o vão entre as ripas dá acesso ao pomar',()=>{
  trajeto([500,590],[390,651]);trajeto([390,651],[500,590]);
  trajeto([586,373],[516,426]);trajeto([516,450],[586,373]);
  for(const [x,y] of [[419,648],[552,420],[551,355],[516,439]])assert.equal(livre(x,y),false);
});
test('retirar uma macieira deixa só o chão, e mudar sua posição transfere a base e oclusão',()=>{
  const p=db.porId.get('macieira-nordeste'),vizinha=db.porId.get('macieira-noroeste');
  const inicio={x:p.x,y:p.y},outra={...vizinha},pe=p.pe;
  try{
    db.editar(p.id,{...inicio,removida:true});
    assert.ok(livre(516,439));assert.equal(livre(451,440),false);
    db.editar(p.id,{x:inicio.x+12,y:inicio.y+20});
    assert.ok(livre(516,439));assert.equal(livre(528,459),false);
    assert.equal(p.pe,pe+20);assert.deepEqual(vizinha,outra);
  }finally{db.editar(p.id,null);}
  assert.equal(livre(516,439),false);
});

test('cada trecho de ripas tem seleção própria e a colisão acompanha a edição',()=>{
  const rails=db.catalogo.filter(p=>p.rails);
  assert.equal(rails.length,16);
  for(const p of rails){
    const [x,y]=p.rails[0];
    assert.equal(db.pecaNoMapa(p.x+x,p.y+y-9)?.id,p.id);
  }
  const p=db.porId.get('cerca-pomar-leste'),start={x:p.x,y:p.y};
  const block=(x,y)=>db.bloqueia(x,y,2,1);
  try{
    assert.equal(block(554,420),true);
    assert.equal(block(634,420),false);
    assert.equal(db.editar(p.id,{x:p.x+80,y:p.y}),true);
    assert.equal(block(554,420),false);
    assert.equal(block(634,420),true);
    db.editar(p.id,{...start,removida:true});
    assert.equal(block(554,420),false);
    assert.equal(block(634,420),false);
  }finally{db.editar(p.id,null);}
  assert.ok(block(554,420));
});
test('acessos funcionais são inspecionáveis e preservam a posição original',()=>{
  const layers=require('../camadas-vale.js');
  assert.equal(new Set(db.catalogo.map(p=>p.id)).size,db.catalogo.length);
  for(const p of db.catalogo.filter(o=>o.fixed)){
    assert.equal(db.editavel(p),false);
    assert.equal(db.editar(p.id,{x:15,y:15}),false);
  }
  for(const p of layers.catalogo.filter(o=>o.wind)){
    assert.ok(Math.abs(layers.brisa(p,2))<=1.65);
    assert.notEqual(layers.brisa(p,0),layers.brisa(p,3));
  }
});

test('quebrar libera a sola só na visita atual e não grava uma edição nem um item',()=>{
  const s={village:{}},other={village:{}},p=db.porId.get('vaso-agua');
  const at=state=>db.bloqueia(p.x+p.cx,p.pe,3,1,state);
  const snapshot=JSON.stringify(s),before=db.revisao;
  assert.ok(at(s));
  assert.ok(db.quebrar(s,p,1));assert.equal(db.quebrar(s,p,1),false);
  assert.equal(at(s),false);assert.equal(at(other),true);
  assert.ok(db.intacto(s,db.porId.get('vaso-melissa')));
  assert.equal(JSON.stringify(s),snapshot);
  assert.equal(db.revisao,before);assert.equal(db.removida(p.id),false);
  assert.ok(db.revision(s)>0);
  db.sair(s);assert.ok(at(s));assert.equal(db.revision(s),0);
  assert.equal(db.quebrar(s,db.porId.get('banco-sede'),2),false);
});

test('a profundidade e a colisão das cercas acompanham cada poste e ripa',()=>{
  const layers=require('../camadas-vale.js');
  for(const p of layers.catalogo.filter(p=>p.rails)){
    const parts=layers.actor(p,{season:0},0,{x:165/1500});
    assert.equal(parts.length,2*p.rails.length-1);
    for(const [i,[dx,dy]] of p.rails.entries()){
      const x=p.x+dx,y=p.y+dy,post=parts[p.rails.length-1+i];
      assert.equal(post.y,y*(1024/1000));
      assert.ok(layers.collision(p,x,y,2,1),p.id);
    }
  }
  const p=db.porId.get('cerca-pasto-norte');
  const near=layers.actor(p,{season:0},0,{x:165/1500}).filter(a=>Math.abs(a.x*1500/1536-165)<18);
  assert.ok(near.length>=2);
  assert.ok(near.every(a=>a.y<584*1024/1000&&a.y>563*1024/1000));
  assert.equal(layers.collision(p,165,594,8,4),false);
});

test('árvores e rochas da borda são peças móveis, sem colisão ou imagem residual',()=>{
  const cam={left:0,top:0,right:1536,bottom:1024};
  for(const tipo of ['rocha','conifera','folhosa']){
    const p=db.catalogo.find(o=>o.borda&&o.tipo===tipo&&o.w>20);
    const visible=()=>db.atores(cam,()=>null,0).filter(a=>a.componentId===p.id);
    const target={x:750-p.cx,y:360-(p.pe-p.y)};
    assert.equal(db.bloqueia(750,360),false);
    try{
      assert.ok(db.editar(p.id,target));
      const [a]=visible();
      assert.equal(visible().length,1);
      assert.equal(a.y,360*(1024/1000));
      assert.equal(db.bloqueia(750,360),true);
      assert.equal(db.pecaNoMapa(750,360-10)?.id,p.id);
      assert.ok(db.editar(p.id,{...target,removida:true}));
      assert.equal(db.bloqueia(750,360),false);
      assert.equal(visible().length,0);
    }finally{db.editar(p.id,null);}
  }
});

test('as divisas não cruzam os projetos nem fecham a frente dos lotes',()=>{
  const layers=require('../camadas-vale.js');
  const lotes=[[455,671,540,705],[563,675,684,732],[708,683,801,731],[824,668,930,730],[1120,194,1243,305]];
  for(const [i,[l,t,r,b]] of lotes.entries()){
    const p=db.porId.get(i===4?'cerca-estufa':'cerca-divisa-'+i);
    for(let y=t;y<=b+15;y+=2)for(let x=l;x<=r;x+=2)
      assert.equal(layers.collision(p,x,y,0,0),false,p.id+' em '+[x,y]);
  }
});

test('o poço cabe inteiro no componente com margem sob a alvenaria',()=>{
  const solo=require('../solo-vale.js'),p=db.porId.get('poco-vale');
  for(let season=0;season<4;season++){
    let fundo=0;
    solo.objeto({fillRect(x,y,w,h){
      assert.ok(x>=0&&y>=0&&x+w<=p.w&&y+h<p.h,[x,y,w,h].join(','));
      fundo=Math.max(fundo,y+h);
    }},p,season);
    assert.ok(fundo>=p.pe-p.y);
  }
});
