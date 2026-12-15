const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const city=require('../cidade-componentes.js');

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
  assert.equal(records.filter(p=>p.tipo==='poste').length,22);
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
