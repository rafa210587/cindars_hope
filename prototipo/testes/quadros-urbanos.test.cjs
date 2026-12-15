'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
test('pose repetida continua se deslocando, roupa e animação invalidam o desenho',()=>{
  const paints=[],positions=[];
  const scene=vm.createContext({
    document:{createElement:()=>({getContext:()=>({clearRect(){}})})},
    GestosEquipados:{remaining:()=>-5,sample:()=>null},
    Mostruario:{slots:{weapons:{},cape:{}}},
    ForjaJogo:{model:()=>null,read:a=>({level:a.level})},
    Piloto:{profile:()=>({}),frames:()=>12,rootStep:()=>[0,0]},
    Oficina:{paint:(ctx,base,opt,f)=>paints.push(f)}
  });
  vm.runInContext(fs.readFileSync(require.resolve('../heroi-equipado'),'utf8'),scene);
  const g={save(){},restore(){},drawImage:(buffer,x)=>positions.push(x)},img={width:50};
  const a={level:0},draw=(x,time,ctx=g)=>scene.HeroiEquipado.draw(ctx,img,x,20,66,a,{time,world:true});
  draw(0,0);draw(8,.05);draw(9,.21);
  assert.deepEqual(positions,[-80,-72,-71]);assert.deepEqual(paints,[0,1]);
  a.dye='blue';draw(9,.22);draw(9,.23,{...g});draw(9,.24);
  assert.equal(paints.length,4);
  a.level=1;draw(9,.25);draw(9,.26);
  assert.equal(paints.length,6);
});
test('vinheta acompanha o jogador, preserva a resolução e não congela a névoa',()=>{
  const layers=[],blits=[],fog=[];
  function context(canvas){return {canvas,save(){},restore(){},fillRect(){},setTransform(){},scale(){},
    translate:(x,y)=>fog.push([x,y]),createRadialGradient:()=>({addColorStop(){}}),
    drawImage:(layer,x,y)=>blits.push([layer,x,y])};}
  const env=vm.createContext({CicloLunar:{event:()=> 'nyx'},document:{createElement:()=>{
    const layer={getContext:()=>context(layer)};layers.push(layer);return layer;
  }}});
  vm.runInContext(fs.readFileSync(require.resolve('../atmosfera-rural'),'utf8'),env);
  const s={scene:'town',x:.5,y:.5,day:49,hour:21,village:{weather:'Sol'}};
  const cam={scale:2,left:438,top:287,width:660,height:450,bottom:737,right:1098};
  const g=context({width:1320,height:900}),draw=t=>env.AtmosferaRural.draw(g,s,cam,t);
  draw(0);s.x+=.01;draw(1);
  assert.equal(layers.length,1);assert.equal(layers[0].width,1448);
  assert.ok(Math.abs(blits[1][1]-blits[0][1]-30.72)<.001);
  assert.notDeepEqual(fog[0],fog[9]);
  g.canvas.width=1920;cam.width=960;draw(2);
  assert.equal(blits.at(-1)[0].width,2048);
});
