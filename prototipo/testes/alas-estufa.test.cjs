'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');require('../aldeia');
const E=require('../estado'),farm=require('../fazenda-visual'),world=require('../mundo');
test('estufa III mantém 24 destinos distintos e alcançáveis nas três salas',()=>{
  const s=E.novo(),v=s.village;
  v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=3;
  for(let slot=0;slot<24;slot++)v.plots.push({zone:'greenhouse',slot,tilled:true,watered:false,age:0,seed:null,fert:false});
  s.x=1159/1500;s.y=.29;
  const ids=new Set();
  for(let i=0;i<3;i++){
    v.glassRoom=i;const nav=world.farmNav(s),rows=farm.spots(s,[]).filter(p=>p.area==='plots');
    assert.equal(rows.length,[4,8,12][i]);
    for(const dst of rows){
      const pt=world.path(nav,s,dst).at(-1);assert.ok(pt,'slot '+dst.index);
      assert.equal(pt.x,dst.x);assert.equal(pt.y,dst.y);
      assert.equal(farm.nearestPlot(s,dst).index,dst.index);
      ids.add(dst.index);
    }
  }
  assert.equal(ids.size,24);
  s.y=.32;farm.watchDoor(s);assert.equal(v.glassRoom,0);
});
