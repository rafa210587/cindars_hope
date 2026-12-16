'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const motion={matches:false};
globalThis.matchMedia=()=>motion;
const atmosphere=require('../atmosfera-rural');
delete globalThis.matchMedia;
require('../ciclo-lunar');

test('a água reflete as três luas nos dois lagos durante as quatro estações',()=>{
  for(const [scene,x,y] of [['farm',1226,713],['town',204,812]]){
    const cam={left:x-55,top:y-40,right:x+55,bottom:y+40,width:110,height:80};
    for(const [event,paint] of [[7,'#b5faffbf'],[14,'#ff956da3'],[21,'#b894ffaa']]){
      const traces=new Set();
      for(const period of [0,1,2,3]){
        const s={scene,day:period*28+event,hour:22,x:.5,y:.5,village:{}};
        const sample=t=>JSON.parse(frame(g=>atmosphere.draw(g,s,cam,t)))
          .filter(([ink,u,v])=>ink===paint&&Math.abs(u-x)<45&&Math.abs(v-y)<20);
        const view=sample(1);
        assert.ok(view.length>=10);
        traces.add(JSON.stringify(view));
        motion.matches=true;
        try{assert.deepEqual(sample(1),sample(5));}finally{motion.matches=false;}
        s.hour=12;
        assert.equal(sample(1).length,0);
      }
      assert.equal(traces.size,4);
    }
  }
});
test('o mapa acompanha os quatro períodos de 28 dias e reinicia no próximo ano',()=>{
  assert.deepEqual([1,28,29,56,57,84,85,112,113].map(atmosphere.season),[0,0,1,1,2,2,3,3,0]);
  const original=[88,146,55,255,20,68,149,255,120,69,32,255,88,146,55,0];
  const colors=new Set();
  for(let period=0;period<4;period++){
    const pixels=new Uint8ClampedArray(original);
    atmosphere.foliage(pixels,period);
    assert.deepEqual([...pixels.slice(3)],original.slice(3),'preserva transparência, água e madeira');
    colors.add(pixels.slice(0,3).join());
  }
  assert.equal(colors.size,4);
});

test('cache usa a imagem original, respeita a escala HD e exclui interiores e cultivos',()=>{
  const image={width:4,height:6},get=()=>image,hd=new WeakMap([[image,2]]);
  globalThis.document={createElement:()=>({getContext:()=>({
    drawImage(){},getImageData:()=>({data:new Uint8ClampedArray(4)}),putImageData(){}
  })})};
  try{
    const s={day:1,scene:'farm',village:{}},src='arte/fazenda/pecas.png';
    const texture=atmosphere.images(s,get,hd)(src);
    assert.notEqual(texture,image);
    assert.equal(hd.get(texture),2);
    assert.equal(texture.width,image.width);
    s.day=28;
    assert.equal(atmosphere.images(s,get,hd)(src),texture);
    s.day=29;
    const second=atmosphere.images(s,get,hd)(src);
    assert.notEqual(second,texture);
    for(const day of [1,29,1,29]){
      s.day=day;
      assert.equal(atmosphere.images(s,get,hd)(src),day===1?texture:second);
    }
    s.day=85;
    const winter=atmosphere.images(s,get,hd)(src);
    assert.equal(hd.get(winter),2);
    assert.equal(atmosphere.images({...s,day:29},get,hd)(src),second);
    assert.equal(atmosphere.images(s,get,hd)(src),winter);
    assert.equal(atmosphere.images(s,get,hd)('arte/fazenda-culturas.png'),image);
    s.village.inGreenhouse=true;
    assert.equal(atmosphere.images(s,get,hd)(src),image);
    s.scene='town';
    assert.notEqual(atmosphere.images(s,get,hd)('arte/cidade/terreno-2.png'),image);
  }finally{delete globalThis.document;}
});

function frame(draw){
  let depth=0;
  const trace=[];
  const g={save(){depth++;},restore(){depth--;},translate(){},scale(){},
    createRadialGradient(){return {addColorStop:(p,c)=>trace.push([p,c])};},
    fillRect(...rect){assert.ok(rect.every(Number.isFinite));trace.push([this.fillStyle,...rect]);}
  };
  draw(g);
  assert.equal(depth,0);
  return JSON.stringify(trace);
}
test('a luz diurna muda a cada estação sem substituir a iluminação noturna',()=>{
  const cam={left:0,top:0,right:480,bottom:300,width:480,height:300};
  const luz=(day,hour)=>JSON.parse(frame(g=>atmosphere.draw(g,{scene:'town',day,hour},cam,2)))
    .filter(([,x,y,w,h])=>x===0&&y===0&&w===480&&h===300).map(([cor])=>cor);
  const dias=[1,29,57,85],tons=dias.map(day=>luz(day,12)[0]);
  assert.equal(new Set(tons).size,4);
  for(const day of dias)assert.ok(!luz(day,21).some(c=>tons.includes(c)));
});
test('bandos, folhas e cristais acompanham estação, horário, clima e movimento reduzido',()=>{
  const cam={left:0,top:0,right:480,bottom:300,width:480,height:300};
  const sample=(day,hour=12,weather='Sol',t=2)=>JSON.parse(frame(g=>atmosphere.draw(g,
    {scene:'town',day,hour,village:{weather}},cam,t)));
  const count=(trace,color)=>trace.filter(([ink])=>ink===color).length;
  const birds=trace=>count(trace,'#292333');
  assert.equal(birds(sample(1)),3);
  for(const args of [[1,21],[1,12,'Chuva'],[1,12,'Sol',10],[29],[57],[85]])
    assert.equal(birds(sample(...args)),0);
  const leaves=t=>sample(57,12,'Sol',t).filter(([ink])=>ink==='#88351edb');
  assert.ok(leaves(2).length>0);
  assert.notDeepEqual(leaves(2),leaves(2.4));
  const crystals=trace=>count(trace,'#84c9f8ae');
  assert.ok(crystals(sample(85))>0);
  assert.ok(crystals(sample(85,12,'Neve'))>crystals(sample(85)));
  assert.equal(crystals(sample(85,12,'Chuva')),0);
  motion.matches=true;
  try{
    assert.equal(birds(sample(1)),0);
    assert.deepEqual(leaves(2),leaves(3));
    assert.deepEqual(sample(85),sample(85,12,'Sol',5));
  }finally{motion.matches=false;}
});
test('pétalas continuam caindo e não ficam presas à câmera durante a caminhada',()=>{
  for(const scene of ['farm','town']){
    const s={day:1,hour:12,scene};
    const sample=(left,top,t)=>{
      const cam={left,top,right:left+400,bottom:top+250,width:400,height:250};
      return JSON.parse(frame(g=>atmosphere.draw(g,s,cam,t)))
        .filter(([color])=>color==='#fdaccca0').map(([,x,y])=>[x-left,y-top]);
    };
    const still=sample(390,260,1),scroll=sample(410,280,1);
    assert.equal(still.length,16);
    assert.notDeepEqual(still,scroll);
    assert.notDeepEqual(scroll,sample(410,280,1.5));
    assert.ok(scroll.every(([x,y])=>x>=0&&x<=400&&y>=0&&y<=250));
  }
});
test('luar começa às 18h, preserva estado, diferencia os eventos e respeita movimento reduzido',()=>{
  const cam={left:390,top:260,right:790,bottom:510,width:400,height:250};
  const draw=(day,hour,t)=>{
    const s={day,hour,scene:'farm',x:.4,y:.4,village:{weather:'Chuva'}};
    const before=structuredClone(s);
    const result=frame(g=>atmosphere.draw(g,s,cam,t));
    assert.deepEqual(s,before);
    return result;
  };
  const days=[1,7,14,21,28];
  assert.equal(new Set(days.map(d=>draw(d,17,0))).size,1);
  assert.equal(new Set(days.map(d=>draw(d,18,0))).size,5);
  assert.notEqual(draw(21,20,0),draw(21,20,1));
  motion.matches=true;
  try{for(const day of days)assert.equal(draw(day,20,0),draw(day,20,1));}
  finally{motion.matches=false;}
});
test('cada grau de mutação soma uma gema e uma faísca à planta',()=>{
  const counts=[0,1,2,3].map(mutation=>JSON.parse(frame(g=>atmosphere.fruit(g,{mutation},32,32,1))).length);
  assert.equal(counts[0],0);
  assert.ok(counts[1]>0&&counts[2]>counts[1]&&counts[3]>counts[2]);
});
test('Nyx mostra a incursão no alvo e acende as proteções existentes na área',()=>{
  const cam={left:390,top:260,right:790,bottom:510,width:400,height:250};
  const s={day:49,hour:22,scene:'farm',x:.4,y:.4,village:{
    landscape:[{x:611,y:330,area:'farm',kind:'fence'},{x:623,y:362,area:'farm',kind:'lamp'}],
    scarecrows:[{x:640,y:350,area:'farm'}]
  }};
  const scene={active:true,kind:'rare',targets:[2],shields:[],stopped:false};
  globalThis.NoitesNyx={scene:()=>scene};
  globalThis.FazendaVisual={location:i=>{assert.equal(i,2);return {x:.41,y:.35};}};
  try{
    const draw=()=>frame(g=>atmosphere.draw(g,s,cam,0));
    assert.match(draw(),/#e8559e/);
    scene.stopped=true;scene.shields=['dog','bell','lamp','scarecrow','fence','crystal'];
    const protectedView=draw();
    for(const color of ['#73f4f0','#d99255','#eead42','#ffcd6c86','#b4e5ff','#74f8fa','#8cffff'])
      assert.ok(protectedView.includes(color),color);
  }finally{delete globalThis.NoitesNyx;delete globalThis.FazendaVisual;}
});
