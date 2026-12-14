'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const adventure=require('../aventura'),spec=require('../criaturas-fichas');
require('../bestia-frente');require('../bestia-norte');
require('../movimento-arcanos');require('../movimento-bipedes');require('../movimento-feras');

test('cada criatura do lote aprovado tem frente, costas e família de movimento',()=>{
  const {ids}=Bestia_frente;
  assert.equal(ids.length,170);
  assert.equal(new Set(ids).size,170);
  for(const id of ids)assert.equal(typeof MovimentosB[spec[id][0]],'function',id);
  for(const [key,data] of [['frente',Bestia_frente],['norte',Bestia_norte]]){
    const png=fs.readFileSync(path.join(__dirname,'../arte/bestia-'+key+'.png'));
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[2016,1456]);
    assert.equal(data.sizes.length,ids.length);
    for(const [i,[w,h]] of data.sizes.entries())assert.ok(w>0&&w<=124&&h>0&&h<=96,ids[i]);
  }
});

test('ações com a mesma linha mantêm os metadados do golpe correto',()=>{
  for(const id of Bestia_frente.ids)for(const name of Object.keys(spec[id][2])){
    const action=adventure.visualMove(name);
    assert.ok(action,name);
    assert.deepEqual(Bestia_frente.actions[name].slice(0,3),[action.kind,action.element||'physical',action.projectiles||1],name);
  }
  assert.equal(Bestia_frente.actions.action_gnome_wargolem_melee[3],'slam');
  assert.equal(Bestia_frente.actions.wargolemOverheat[1],'lightning');
});
