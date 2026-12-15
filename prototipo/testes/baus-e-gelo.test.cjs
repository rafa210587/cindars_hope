'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
function load(name,bindings){
  const scope=vm.createContext(bindings);
  vm.runInContext(fs.readFileSync(require.resolve('../'+name+'.js'),'utf8'),scope);
  return scope;
}
function sprite(){
  const pixels=new Map();
  const surface={pixels,getContext(){
    let left=0,top=0;
    return {
      translate(x,y){left=x;top=y;},
      clearRect(x,y,w,h){
        for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)pixels.delete((j+top)*surface.width+i+left);
      },
      fillRect(x,y,w,h){
        assert.ok(x+left>=0&&y+top>=0&&x+left+w<=surface.width&&y+top+h<=surface.height);
        for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)pixels.set((j+top)*surface.width+i+left,this.fillStyle);
      }
    };
  }};
  return surface;
}
test('baús mantêm pés, ferragens, sombra e largura enquanto a tampa sobe e a recarga mostra o estado salvo',()=>{
  const {BiomasCaverna:art}=load('biomas-caverna',{document:{createElement:sprite}});
  const scene=Object.freeze({}),site=Object.freeze({id:'treasure',opened:true});
  function frame(owner,point,t){
    const result={};
    art.treasure({
      save(){},restore(){},beginPath(){},fill(){},
      ellipse(...args){result.shadow=args;},
      drawImage(tile,x,y){
        const coords=[...tile.pixels.keys()];
        const xs=coords.map(c=>x+c%tile.width),ys=coords.map(c=>y+Math.floor(c/tile.width));
        result.top=Math.min(...ys);
        result.bounds=[Math.min(...xs),Math.max(...xs),Math.max(...ys)];
        result.base=coords.filter((c,i)=>ys[i]>=200-15).map(c=>[c,tile.pixels.get(c)]);
        result.tile=tile;
      }
    },point,100,200,t,owner);
    return result;
  }
  const closed=frame(scene,{...site,opened:false},0);
  assert.deepEqual(closed.bounds,[78,121,199]);
  assert.equal(closed.top,162);
  const frames=new Set();
  for(let i=0;i<=14;i++){
    const current=frame(scene,{...site},1+i*.03);
    assert.deepEqual(current.shadow,closed.shadow);
    assert.deepEqual(current.bounds,closed.bounds);
    assert.deepEqual(current.base,closed.base);
    frames.add(current.tile);
  }
  assert.ok(frames.size>=10);
  const opened=frame(scene,site,2);
  assert.ok(opened.top<closed.top-10);
  assert.equal(frame({},site,0).tile,opened.tile);
  assert.equal(frame(scene,site,100).tile,opened.tile);
});

test('nos seis andares da auditoria o baú aberto permanece aberto após revisita e recarga',()=>{
  const av=require('../aventura.js');
  const {BiomasCaverna:art}=load('biomas-caverna',{document:{createElement:sprite}});
  function frame(state,t){
    const v=av.view(state),site=v.sites.find(p=>p.kind==='treasure');
    let result;
    art.treasure({save(){},restore(){},beginPath(){},ellipse(){},fill(){},drawImage(tile){result=tile;}},
      site,site.x*1536,site.y*1024,t,v.terrain||state.adv);
    return result;
  }
  for(const floor of [1,18,36,55,73,96]){
    const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
    av.init(s);s.adv.world=713;s.adv.floor=floor;
    const site=av.view(s).sites.find(p=>p.kind==='treasure');
    for(const enemy of s.adv.visited['1-'+floor].enemies)enemy.hp=0;
    s.x=site.x;s.y=site.y;
    const closed=frame(s,0);
    assert.match(av.act(s,'av:caveChest'),/Baú aberto/);
    assert.equal(frame(s,.1),closed);
    const moved=frame(s,.3),open=frame(s,.6);
    assert.notEqual(moved,closed);assert.notEqual(moved,open);
    s.adv.floor++;av.view(s);s.adv.floor--;
    assert.equal(frame(s,5),open);
    const restored=JSON.parse(JSON.stringify(s));
    assert.equal(frame(restored,0),open);
    assert.match(av.act(restored,'av:caveChest'),/vazio/);
    assert.equal(restored.gold,s.gold);
  }
});

test('cada ponto das junções espelhadas do gelo recebe uma única camada de alfa',()=>{
  const {GaleriasGelo}=load('galerias-gelo',{
    Image:class {naturalWidth=192;},Path2D:class {rect(){}}
  });
  const W=1536,H=1024,covers=new Uint8Array(W*H),stop=Symbol('textura completa');
  const ctx={
    save(){},restore(){},clip(){},stroke(){},fillRect(){},
    set globalAlpha(value){if(value===1)throw stop;},
    translate(x,y){this.x=x;this.y=y;},
    scale(x,y){this.sx=x;this.sy=y;},
    drawImage(img,u,v,w,h,dx,dy,width,height){
      const x=this.x+(this.sx<0?-width:0),y=this.y+(this.sy<0?-height:0);
      assert.ok(x>=0&&y>=0);
      for(let j=y;j<Math.min(H,y+height);j++)for(let i=x;i<Math.min(W,x+width);i++)covers[j*W+i]++;
    }
  };
  assert.throws(()=>GaleriasGelo.draw(ctx,{lake:{},rows:['.']},1,()=>0,W,H),e=>e===stop);
  assert.equal(covers.findIndex(n=>n!==1),-1);
});
