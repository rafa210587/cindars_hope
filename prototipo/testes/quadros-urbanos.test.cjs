'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
test('a mesma frutífera floresce, frutifica, muda de cor e acumula neve a cada ano',()=>{
  const env=vm.createContext({document:{createElement(){
    const canvas={getContext:()=>({
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      putImageData:im=>{canvas.pixels=Buffer.from(im.data);}
    })};
    return canvas;
  }}});
  for(const id of ['atmosfera-rural','mata-cidade'])
    vm.runInContext(fs.readFileSync(require.resolve('../'+id),'utf8'),env);
  const actor={componente:{tipo:'arvore',id:'arvore-urbana-18',w:53,h:64}};
  function copa(day){
    env.MataCidade.aplicar(actor,0,{day});
    return actor.texture.pixels;
  }
  const [primavera,verao,outono,inverno]=[1,29,57,85].map(copa);
  assert.ok(primavera.includes(Buffer.from([246,159,169,255])));
  assert.ok(verao.includes(Buffer.from([197,51,28,255])));
  assert.ok(outono.includes(Buffer.from([255,208,96,255]))||outono.includes(Buffer.from([255,209,117,255])));
  assert.ok(inverno.includes(Buffer.from([229,244,248,255])));
  assert.deepEqual(copa(113),primavera);
});
test('jardins da cidade recolhem girassóis no inverno, trocam o solo e voltam na primavera',()=>{
  const layers=[],env=vm.createContext({
    document:{createElement:()=>({getContext:()=>({translate(){}})})},
    ModulosCenario:{brush:()=>({box(){},shade(){},line(){},stone(){}})}
  });
  for(const id of ['atmosfera-rural','bairro-curral'])
    vm.runInContext(fs.readFileSync(require.resolve('../'+id),'utf8'),env);
  const g={save(){},restore(){},translate(){},scale(){},drawImage:cv=>layers.push(cv)};
  for(const jardim of ['jardim-do-solar','jardim-de-girassois']){
    layers.length=0;
    for(const day of [84,85,113])for(const parte of ['terra','girassol-01'])
      env.BairroCurral.jardim(g,{id:jardim+'-'+parte,x:0,y:0,w:73,h:41},{day});
    assert.equal(layers.length,5);
    assert.notEqual(layers[2],layers[0]);
    assert.equal(layers[3],layers[0]);
    assert.equal(layers[4],layers[1]);
  }
});
test('pose repetida continua se deslocando, roupa e animação invalidam o desenho',()=>{
  const paints=[],positions=[];
  const scene=vm.createContext({
    document:{createElement:()=>({getContext:()=>({clearRect(){},scale(){}})})},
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
  a.level=0;
  const buffers=[];
  let zoom=1;
  const camera={...g,getTransform:()=>({a:zoom}),drawImage(buffer,x,y,w,h){
    buffers.push([buffer.width,buffer.height,x,y,w,h,this.imageSmoothingEnabled]);
  }};
  for(zoom of [1,3,3,1])draw(9,.26,camera);
  assert.equal(paints.length,9);
  assert.deepEqual(buffers,[
    [160,144,-71,-84,160,144,false],
    [320,288,-71,-84,160,144,false],
    [320,288,-71,-84,160,144,false],
    [160,144,-71,-84,160,144,false]
  ]);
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
