'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const V=require('../aldeia'),A=require('../aventura'),E=require('../estado'),M=require('../mochila');
const potion='item_consumable_potion_hp_medium';
test('a vigília atravessa meia-noite e 2h sem deslocar o jogador ou repor vigor',()=>{
  const s=E.novo();s.scene='town';s.hp=s.mana=10;
  const {x,y}=s;
  for(let i=1;i<=114;i++){
    E.tempo(s,1/6);
    const extra=Math.max(0,Math.floor(i/6)-14);
    assert.equal(A.sleepStatus(s).extra,extra);
    assert.equal(A.limits(s).energy,Math.max(20,100-20*extra));
    assert.equal(M.recovery(s,potion).hp||0,60-12*extra);
    assert.equal(M.recovery(s,'item_consumable_potion_mp_small').mana||0,40-8*extra);
  }
  assert.deepEqual([s.scene,s.x,s.y,s.day,s.energy],['town',x,y,2,20]);
  assert.ok(Math.abs(s.hour-3)<1e-7);
  A.tick(s,1);assert.equal(s.mana,10);
  assert.match(M.consumableBlock(s,potion),/Durma/);
});
test('sono tardio preserva minutos e restaura limites sem processar outra madrugada',t=>{
  for(const hours of [8,9,10]){
    const s=E.novo();E.tempo(s,18.5);
    const rng=t.mock.method(Math,'random',()=>(hours-8+.1)/3);
    const result=E.dispatch(s,'v:bed:sleep');
    rng.mock.restore();
    assert.match(result,new RegExp(hours+' horas'));
    assert.deepEqual([s.day,s.hour,s.hp,s.energy,s.mana,A.sleepStatus(s).awake],[2,2.5+hours,100,100,100,0]);
  }
});
test('descanso imediato de dia e encerramento do dia são opções diferentes',()=>{
  const s=E.novo();E.dispatch(s,'v:bed:sleepNow');
  assert.equal(s.day,1);assert.ok(s.hour>=16&&s.hour<=18);
  E.dispatch(s,'v:bed:sleep');assert.equal(s.day,2);assert.ok(s.hour>=0&&s.hour<=4);
  const next=E.novo();E.dispatch(next,'v:bed:sleep');
  assert.equal(next.day,2);assert.ok(next.hour>=6&&next.hour<=8);
});
test('a estalagem cobra uma diária e o descanso remove a redução de vigor',()=>{
  const s=E.novo();E.tempo(s,15);s.scene='town';V.act(s,'v:enter:House_Inn');
  s.village.room='guest_01';E.dispatch(s,'v:tavern:sleep');
  assert.deepEqual([s.day,s.gold,s.energy,A.sleepStatus(s).awake],[2,50,100,0]);
  assert.ok(s.hour>=7&&s.hour<=9);
});
test('esperar e salvar preserva a dívida de sono e saves antigos começam descansados',()=>{
  let json;
  const store={getItem:()=>json,setItem:(_,v)=>{json=v}};
  const s=E.novo();E.tempo(s,14);E.dispatch(s,'v:bed:wait');
  assert.equal(s.energy,80);assert.ok(E.salvar(s,'teste',store));
  const loaded=E.carregar('teste',store);
  assert.equal(A.sleepStatus(loaded).extra,1);assert.equal(A.limits(loaded).energy,80);
  const old=JSON.parse(json);delete old.adv.awakeHours;json=JSON.stringify(old);
  assert.equal(A.sleepStatus(E.carregar('teste',store)).awake,0);
});

test('relógio normal e relaxado respeitam o local e a abertura às 9h',()=>{
  for(const relaxed of [false,true])for(const scene of ['farm','town','interior','cave']){
    const s=E.novo();s.scene=scene;
    const frames=(scene==='cave'?(relaxed?420:180):(relaxed?240:120))*25;
    for(let i=1;i<frames;i++)E.relogio(s,.04,relaxed);
    assert.equal(Math.round(s.hour*60),530);
    E.relogio(s,.04,relaxed);
    assert.equal(s.hour,9);
    assert.equal(Math.round(A.sleepStatus(s).awake*60),60);
  }
});
test('meio intervalo na superfície e meio na mina sobrevivem ao save',()=>{
  const s=E.novo();let json;
  const store={getItem:()=>json,setItem:(_,v)=>{json=v}};
  E.relogio(s,10);assert.equal(s.hour,8);
  assert.ok(E.salvar(s,'teste',store));
  const loaded=E.carregar('teste',store);loaded.scene='cave';
  E.relogio(loaded,34.99,true);assert.equal(loaded.hour,8);
  E.relogio(loaded,.01,true);assert.equal(Math.round(loaded.hour*60),490);
  E.relogio(loaded,15);loaded.scene='farm';E.relogio(loaded,10);
  assert.equal(Math.round(loaded.hour*60),500);
});
test('dia misto de 35 minutos chega ao aviso e dormir mantém o ciclo',()=>{
  const s=E.novo();
  for(const [scene,minutes] of [['farm',4],['town',4],['cave',21],['farm',6]]){
    s.scene=scene;
    const notice=E.relogio(s,minutes*60);
    if(minutes===6)assert.match(notice,/Hora de dormir/);
  }
  assert.equal(Math.round(s.hour*60),22*60);
  assert.equal(A.limits(s).energy,100);
  E.relogio(s,120);assert.equal(A.limits(s).energy,80);
  E.relogio(s,120);assert.equal(s.day,2);assert.equal(A.limits(s).energy,60);
  E.dispatch(s,'v:bed:sleep');assert.equal(s.day,2);
  assert.equal(A.sleepStatus(s).awake,0);
  assert.equal(A.limits(s).energy,100);
});
