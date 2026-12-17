'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const fs=require('node:fs'),path=require('node:path');
require('../exclusivos-oficios');
require('../exclusivos-moradias');
require('../exclusivos-servicos');
require('../giro-atlas');
require('../giro-pecas');

test('todo modelo exclusivo e do acervo tem quatro vistas na escala do jogo',()=>{
  const found=new Set();
  for(const batch of AtlasGiro)for(const [keys,w,h] of batch){
    for(const key of new Set(keys)){
      assert.ok(!found.has(key),key);
      found.add(key);
      const [id,name]=key.split('/');
      const p=name?{name}:{acervo:id.slice(1)};
      const sizes=[0,1,2,3].map(facing=>GiroPecas.size('House_'+id,{...p,facing}));
      assert.deepEqual(sizes[0],key==='MarketHall/stock_shelf'?[61,76]:[w,h]);
      assert.deepEqual(sizes[0],sizes[2]);
      assert.deepEqual(sizes[1],sizes[3]);
      assert.ok(sizes.flat().every(n=>Number.isFinite(n)&&n>0),key);
    }
  }
  const keys=new Set();
  for(const pack of [ExclusivosOficios,ExclusivosServicos,ExclusivosMoradias]){
    for(const [house,items] of Object.entries(pack.catalog)){
      for(const name of Object.keys(items))keys.add(house+'/'+name);
    }
  }
  assert.deepEqual(new Set([...found].filter(k=>!k.startsWith('@'))),keys);
  assert.equal(keys.size,154);
  assert.equal(found.size-keys.size,35);
});

test('os três recortes por modelo cabem na folha e não interceptam outros modelos',()=>{
  const sheets=new Map();
  AtlasGiro.forEach((batch,i)=>{
    for(const [side,letter] of [...'END'].entries()){
      for(const row of batch){
        const [x,y,w,h,file=i+'-'+letter]=row[3+side];
        if(!sheets.has(file)){
          const png=fs.readFileSync(path.join(__dirname,'../arte/giro-'+file+'.png'));
          sheets.set(file,{W:png.readUInt32BE(16),H:png.readUInt32BE(20),seen:[]});
        }
        const {W,H,seen}=sheets.get(file);
        assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=W&&y+h<=H,row[0].join());
        for(const [a,b,c,d] of seen)assert.ok(x>=a+c||y>=b+d||x+w<=a||y+h<=b,row[0].join());
        seen.push([x,y,w,h]);
      }
    }
  });
});
