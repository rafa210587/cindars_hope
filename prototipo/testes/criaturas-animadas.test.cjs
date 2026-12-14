'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const d=require('../aventura-dados.js'),fichas=require('../criaturas-fichas.js'),motion=require('../criaturas-animadas.js');
const signatures=require('../ferramentas/caverna/poses-de-combate.json');

test('cada espécie e ataque equipado tem uma linha endereçável na própria folha sem perdas',()=>{
  assert.deepEqual(Object.keys(fichas).sort(),Object.keys(d.enemies).sort());
  for(const [type,entry] of Object.entries(d.enemies)){
    const sheet=fs.readFileSync(path.join(__dirname,'../arte/criaturas',type+'.webp'));
    assert.equal(sheet.toString('ascii',12,16),'VP8L',type);
    const sizes=sheet.readUInt32LE(21),width=(sizes&0x3fff)+1,height=((sizes>>>14)&0x3fff)+1;
    assert.equal(width,16*80,type);assert.ok(height>=5*80&&height%80===0,type);
    const rows=fichas[type][2];
    for(const id of d.sets[entry.actionset]?.actions||[])assert.ok(rows[id]>=4&&rows[id]<height/80,type+' / '+id);
  }
});
test('cada assinatura anima a preparação e a soltura dentro das duas folhas da própria espécie',()=>{
  for(const [type,poses] of Object.entries(signatures)){
    const entry=fichas[type];
    for(const dir of ['arte','arte-hd/arte']){
      const buf=fs.readFileSync(path.join(__dirname,'..',dir,'criaturas',type+'.webp'));
      const dim=buf.readUInt32LE(21);assert.equal(((dim>>>14)&0x3fff)+1,80*entry[3],type);
    }
    for(const [id,pose] of Object.entries(poses)){
      const row=entry[2][id];
      assert.ok(row<entry[3]&&(row>=4||pose==='stagger'),type+'/'+id);
      const state={clock:.99,now:1000,time:0,duration:400,motion:{phase:0}};
      assert.deepEqual(motion.sequence(type,{...state,pending:{id,at:1,duration:1}}),[row,7]);
      assert.deepEqual(motion.sequence(type,{...state,release:{art:id,at:1000}}),[row,row===3?0:8]);
    }
  }
  assert.notEqual(fichas.enemy_abyssal_void_reaver[2].reaverPhaseRend,fichas.enemy_abyssal_void_reaver[2].reaverSlash);
  assert.notEqual(fichas.enemy_veilkin_blademaster[2].mirrorReturn,fichas.enemy_veilkin_blademaster[2].mirrorRiposte);
  assert.deepEqual(motion.sequence('enemy_abyssal_void_reaver',{pending:{id:'futureMove'},time:0,motion:{phase:0}}),[0,0]);
});
test('uma folha HD desatualizada é substituída pela normal da mesma espécie',()=>{
  const type='enemy_abyssal_void_reaver',name='arte/criaturas/'+type+'.webp';
  const savedImage=global.Image,savedHd=global.ArteHD;
  let image;
  try{
    global.ArteHD={fontes:[name],versao:'teste'};
    global.Image=class{constructor(){image=this;}};
    assert.equal(motion.texture(type),null);
    assert.ok(image.src.startsWith('arte-hd/'+name));
    image.complete=true;image.naturalWidth=1280;image.naturalHeight=480;image.onload();
    assert.ok(image.src.startsWith(name));assert.equal(motion.texture(type),null);
    image.naturalHeight=fichas[type][3]*80;image.onload();assert.equal(motion.texture(type),image);
  }finally{
    if(savedImage===undefined)delete global.Image;else global.Image=savedImage;
    if(savedHd===undefined)delete global.ArteHD;else global.ArteHD=savedHd;
  }
});
test('folhas redesenhadas em Canvas têm preferência e respeitam a dimensão da espécie',()=>{
  const savedImage=global.Image,savedRedraw=global.RedesenhoCriaturas;
  const types=['enemy_gnome_tinkerer','enemy_corrupted_orc_champion','enemy_frostshard_wisp','enemy_abyssal_hound'];
  const requested=[],images=[];
  try{
    global.Image=class{constructor(){images.push(this);}};
    global.RedesenhoCriaturas={folha(type,rows){requested.push([type,rows]);return {width:1280,height:rows*80,type};}};
    for(const type of types){
      const sheet=motion.texture(type);
      assert.equal(sheet.type,type);
      const rows=fichas[type][3]||Math.max(4,...Object.values(fichas[type][2]))+1;
      assert.deepEqual([sheet.width,sheet.height],[1280,rows*80]);
    }
    assert.deepEqual(requested.map(([type])=>type),types);
    assert.deepEqual(images,[]);
  }finally{
    if(savedImage===undefined)delete global.Image;else global.Image=savedImage;
    if(savedRedraw===undefined)delete global.RedesenhoCriaturas;else global.RedesenhoCriaturas=savedRedraw;
  }
});
test('o defringe remove filete neutro externo e preserva neve, reflexo e dente internos',()=>{
  const w=11,h=5,pixels=new Uint8ClampedArray(w*h*4);
  const put=(x,y,r,g,b,a=255)=>{const i=(y*w+x)*4;pixels.set([r,g,b,a],i);};
  for(let y=1;y<4;y++){
    put(1,y,188,187,185);put(2,y,151,150,148);put(3,y,112,111,110);
    for(let x=4;x<10;x++)put(x,y,24,30,26);
  }
  put(5,2,245,242,231); // Dente branco atrás do contorno escuro
  put(1,0,178,205,232); // Reflexo frio na borda: cromático, deve permanecer
  const result=motion.limparFranjaRGBA(pixels,w,h,{limiteClaro:90,limiteEscuro:65,busca:4});
  const at=(x,y)=>(y*w+x)*4;
  assert.ok(result.removed>=6);
  for(let y=1;y<4;y++)for(let x=1;x<=3;x++)assert.equal(result.pixels[at(x,y)+3],0,`franja ${x},${y}`);
  assert.equal(result.pixels[at(5,2)+3],255,'dente interno preservado');
  assert.equal(result.pixels[at(1,0)+3],255,'reflexo frio preservado');
  assert.equal(result.pixels[at(5,2)+3],255,'silhueta escura preservada');
});
test('o sprite de emergência já isola uma única figura nas quatro fontes compostas',()=>{
  require('../mundo-dados.js');
  const expected={gravedelver_runepriest:[29,33],heralds_hand:[29,41],nyx_shade_elemental:[24,38],orc_berserker:[30,32]};
  for(const [id,size] of Object.entries(expected))assert.deepEqual(global.QuadrosMundo['foe/'+id][0].slice(3),size);
});
test('o contato começa com a soltura e os ferimentos usam a janela de exposição do combate',()=>{
  const type='enemy_rot_beetle',art='action_rot_beetle_melee';
  const pending={id:art,at:.6,duration:.6};
  const state={pending,time:0,clock:0,now:0,duration:400,motion:{phase:0}};
  const row=fichas[type][2][art];
  assert.deepEqual(motion.sequence(type,state),[row,0]);
  assert.deepEqual(motion.sequence(type,{...state,clock:.59}),[row,7]);
  assert.deepEqual(motion.sequence(type,{...state,pending:null,release:{art,at:0}}),[row,8]);
  for(const [exposed,expected] of [[false,2],[true,3]]){
    assert.deepEqual(motion.sequence(type,{...state,pending:null,impact:{exposed},impactAge:135}),[expected,8]);
  }
  assert.ok(motion.prepare({kind:11,windup:.2},true)>motion.prepare({kind:0,windup:.2},false));
  assert.ok(motion.pace('enemy_ember_hound',d.enemies.enemy_ember_hound)>motion.pace('enemy_magma_slug',d.enemies.enemy_magma_slug));
});
test('o ataque sustenta o quadro de contato antes de acelerar a recuperação',()=>{
  const type='enemy_ember_hound',art='action_ember_hound_melee',row=fichas[type][2][art];
  const sample=progress=>motion.sequence(type,{release:{art,at:0},now:progress*1000,duration:1000});
  assert.deepEqual(sample(0),[row,8]);
  assert.deepEqual(sample(.5),[row,12]);
  assert.deepEqual(sample(.63),[row,13]);
  assert.deepEqual(sample(.67),[row,13]);
  assert.deepEqual(sample(1),[row,15]);
});
