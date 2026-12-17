const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const city=require('../cidade-componentes.js');

test('o piso recebe luz após o anoitecer e só lâmpadas visíveis emitem brilho',()=>{
  const layers=[],draws=[];
  const scope=vm.createContext({
    CidadeComponentes:city,
    document:{createElement(){
      const layer={getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})};
      layers.push(layer);return layer;
    }}
  });
  for(const file of ['poco-lampioes','atmosfera-rural'])
    vm.runInContext(fs.readFileSync(require.resolve('../'+file+'.js'),'utf8'),scope);
  const g={save(){},restore(){},scale(){},fillRect(){},createRadialGradient:()=>({addColorStop(){}}),
    drawImage(tile,x,y,w,h){draws.push({tile,x,y,w,h,alpha:this.globalAlpha});}};
  const cam={left:538,right:563,top:280,bottom:324,width:25,height:44};
  const s={scene:'town',day:8,hour:21,x:.36,y:.32,village:{weather:'Sol'}};
  scope.AtmosferaRural.draw(g,s,cam,0);
  assert.equal(draws.length,2);
  assert.ok(draws[0].w>draws[1].w && draws[0].alpha>=.49 && draws[0].alpha<=.53);
  assert.ok(draws[0].y+draws[0].h>252);
  scope.AtmosferaRural.draw(g,s,cam,1);
  assert.equal(layers.length,2);
  assert.equal(draws[2].tile,draws[0].tile);
  s.hour=12;s.day=29;
  scope.AtmosferaRural.draw(g,s,cam,2);
  assert.equal(draws.length,4);
});

test('poço e lampiões mantêm os pés e reutilizam as peças, com luz e água independentes',()=>{
  let layers=0;
  const scope=vm.createContext({document:{createElement(){
    const canvas={getContext(){
      let left=0,top=0;
      return {
        translate(x,y){left=x;top=y;},
        fillRect(x,y,w,h){
          assert.ok(x+left>=0&&y+top>=0&&x+left+w<=canvas.width&&y+top+h<=canvas.height);
        }
      };
    }};
    layers++;
    return canvas;
  }}});
  for(const file of ['modulos-cenario','poco-lampioes']){
    vm.runInContext(fs.readFileSync(require.resolve('../'+file+'.js'),'utf8'),scope);
  }
  const {draw,handles}=scope.PocoLampioes;
  const records=city.catalogo.filter(handles);
  const postes=records.filter(p=>p.tipo==='poste');
  assert.equal(postes.length,20);
  assert.deepEqual(postes.filter(p=>p.alturaLuz>=40).map(p=>p.id).sort(),
    ['poste-10','poste-12','poste-13','poste-9']);
  assert.equal(records.filter(p=>p.id==='poco-do-curral').length,1);
  function frame(p,hour,time){
    const result={glow:[],shimmer:[]};
    draw({
      save(){},restore(){},scale(){},
      translate(x,y){assert.equal(x,p.x+p.w/2);assert.equal(y,p.pe);},
      drawImage(tile){result.tile=tile;},
      createRadialGradient(){return {addColorStop(u,c){result.glow.push(c);}};},
      fillRect(x,y,w,h){result.shimmer.push([x,y,w,h]);}
    },p,hour,time);
    return result;
  }
  for(const p of records){
    const frozen=Object.freeze({...p});
    const day=frame(frozen,12,0),night=frame(frozen,21,0),later=frame(frozen,21,1);
    assert.equal(day.tile,night.tile);assert.equal(later.tile,night.tile);
    assert.equal(day.glow.length,0);
    if(p.tipo==='poste'){
      assert.ok(night.glow.length);assert.notDeepEqual(night.glow,later.glow);
      assert.equal(frame(frozen,7,1).glow.length,0);
    }else assert.notDeepEqual(night.shimmer,later.shimmer);
  }
  assert.equal(layers,1+new Set(records.filter(p=>p.tipo==='poste').map(p=>p.pe-p.y)).size);
});
