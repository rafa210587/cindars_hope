const test=require('node:test'),assert=require('node:assert/strict');
const farm=require('../fazenda-visual'),anexos=require('../interiores-fazenda');
const pos=(x,y)=>({x:x/1500,y:y/1000});
const livre=(x,y)=>farm.clearance(x/1500,y/1000,true);

test('casa e estufa apoiam a sola fora dos móveis e da guarnição das paredes',()=>{
  for(const [x,y] of [[990,298],[1133,301],[1144,277],[1227,244],[990,187],[1000,169],[1150,190]])
    assert.equal(livre(x,y),false,[x,y].join(','));
  for(const [x,y] of [[990,295],[1006,298],[1159,302],[990,199]])
    assert.equal(livre(x,y),true,[x,y].join(','));
  for(const [x,y,pass] of [[610,408,false],[610,428,true],[612,603,false],[612,627,true],[750,648,true],[670,330,false]]){
    assert.equal(farm.clearance(x/1500,y/1000,false,33),pass,[x,y].join(','));
  }
  for(const [sala,x,topo] of [['farmhouse',1000,165],['greenhouse',1150,186]]){
    for(let y=topo+2;y<topo+12;y+=.25)
      if(livre(x,y))assert.equal(farm.room(pos(x,y)),sala,'telhado fecha sobre o piso livre');
  }
});

test('as paredes traseira e frontal dos quatro anexos detêm a frente da sola',()=>{
  for(const p of Object.values(anexos.planos)){
    const passo=(x,y)=>{const q=anexos.ponto(p,x,y);return anexos.livre(p,q.x,q.y);};
    assert.equal(passo(p.largura/2,3.5),false,p.nome);
    assert.equal(passo(p.largura/2,6),true,p.nome);
    assert.equal(passo(p.largura/2+38,p.profundidade-3.4),false,p.nome);
    assert.equal(passo(p.largura/2,p.profundidade-3.4),true,p.nome);
  }
});
