const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../aventura-dados.js');require('../personagem-quadros.js');
const A=require('../arsenal-visual.js'),player=require('../personagem-animado.js'),effects=require('../combate-animado.js');
function pen(){
  const lines=[];
  return new Proxy({lines,globalAlpha:1},{get(object,id){
    if(id in object)return object[id];
    return (...values)=>{for(const n of values.filter(v=>typeof v==='number'))assert.ok(Number.isFinite(n),String(id));lines.push([id,...values]);};
  }});
}
test('as 40 armas e a pá têm preparo, contato e recuperação em oito direções por mão e material',()=>{
  const byType={1:'sword',2:'spear',3:'axe',4:'bow',5:'staff',6:'dagger',7:'hammer',8:'hammer',100:'hammer',101:'wand',102:'shovel'};
  assert.equal(Object.keys(D.weapons).length,41);
  for(const [id,item] of Object.entries(D.weapons)){
    const w=A.weapon(id);assert.equal(w.family,byType[item.type],id);
    for(const heavy of [false,true]){
      const swing=A.motion(id,heavy,0);
      const action=w.family==='bow'?'bow':heavy?'heavy':'sword';
      for(const dir of ['up','upright','right','downright','down','downleft','left','upleft']){
        const base={weapon:id,dir,walking:false,distance:0,idleTime:0,action};
        const prepare=player.pose({...base,age:w.wind*swing.duration*.85});
        const contact=player.pose({...base,age:w.contact*swing.duration});
        if(w.family!=='bow'){
          assert.ok(contact.hand&&prepare.hand,id);assert.notEqual(prepare.frame,contact.frame,id);
          const c=pen();A.held(c,contact,42);assert.ok(c.lines.some(op=>op[0]==='stroke'||op[0]==='fill'),id);
        }
        const fx=pen();effects.castArt(fx,{art:id,kind:heavy?'heavy':'light',x:.50,y:.4,tx:.54,ty:.44},1000*w.contact*swing.duration,1536,1024);
        assert.ok(fx.lines.some(op=>op[0]==='stroke'||op[0]==='fill'),id);
        assert.equal(player.pose({...base,age:2.5}).action,'');
      }
    }
  }
  assert.notDeepEqual(A.weapon('weapon_wand_fire').colors,A.weapon('weapon_wand_frost').colors);
});
test('todos os golpes do catálogo inimigo produzem uma assinatura de soltura finita',()=>{
  const actions=Object.values(D.enemyActions),moves=new Set();
  for(const act of actions){
    const c=pen();A.enemyTrace(c,act,0,0,49,12,.46,['#123456','#879123','#abcdef']);moves.add(A.enemyMove(act));
    assert.ok(c.lines.some(op=>op[0]==='stroke'||op[0]==='fill'||op[0]==='fillRect'),act.name);
    assert.ok(A.enemyDuration(act)>=220);
  }
  assert.equal(actions.length,362);assert.equal(moves.size,23);
});
function approach(s,e,av){
  const nodes=s.adv.visited['1-'+s.adv.floor].nodes,floor=require('../piso-caverna.js');
  for(let i=0;i<8;i++){
    const p={x:e.x+Math.cos(i*Math.PI/4)*20/3072,y:e.y+Math.sin(i*Math.PI/4)*20/2048};
    if(floor.clear(p.x,p.y,nodes)&&av.sight(s,p,e)){Object.assign(s,p);s.adv.target=e.id;return;}
  }
  assert.fail('Sem aproximação livre ao alvo '+e.id);
}
test('cada arma do catálogo chega ao renderer por ataque leve, pesado e carga da campanha',()=>{
  const Aventura=require('../aventura.js');
  for(const id of Object.keys(D.weapons))for(const command of ['light','heavy','release']){
    const s={scene:'cave',x:.5,y:.6,day:1,hour:10,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,bag:{}};
    Aventura.init(s);s.adv.world=713;Aventura.preview(s,'weapons',id);
    const e=Aventura.view(s).enemies[0];approach(s,e,Aventura);
    if(command==='release'){Aventura.act(s,'av:charge');s.adv.clock+=.5;}
    ateImpacto(s,'av:'+command);
    const swing=Aventura.effects(s).find(v=>v.kind===(command==='light'?'light':'heavy'));
    assert.equal(swing?.art,id,id+' / '+command);
    assert.ok(Aventura.effects(s).some(v=>v.kind==='impact'&&v.art===id&&v.target===e.id));
  }
});
test('a arma quebrada usa o punho e a quebra no último uso conserva a silhueta daquele golpe',()=>{
  const av=require('../aventura.js'),s={scene:'cave',x:.5,y:.6,day:1,hour:12,hp:100,energy:100,mana:100,gold:100,bag:{},level:1,xp:0};
  av.init(s);s.adv.world=713;av.preview(s,'weapons','weapon_axe_steel');const id=s.adv.right;
  s.adv.durability[id]=1;const foe=s.adv.visited['1-'+s.adv.floor].enemies[0];
  foe.hp=foe.maxHp=999;approach(s,foe,av);
  ateImpacto(s,'av:light');assert.equal(s.adv.durability[id],0);
  assert.equal(av.effects(s).findLast(ev=>ev.kind==='light').art,id);
  s.adv.clock+=4;ateImpacto(s,'av:light');assert.equal(av.effects(s).findLast(ev=>ev.kind==='light').art,'unarmed');
});
test('porte usa as mãos equipadas atuais nas oito direções e libera apenas a arma usada',()=>{
  const directions=['up','upright','right','downright','down','downleft','left','upleft'];
  for(const right of Object.keys(D.weapons))for(const dir of directions){
    const base={weapon:right,equipment:{right,left:null},dir,distance:19,idleTime:.2};
    for(const walking of [true,false]){
      const p=player.pose({...base,walking,action:'',age:0});assert.equal(p.backWeapon,right);
      const c=pen();A.stowed(c,right,dir,42,p.carryStep,false);assert.ok(c.lines.some(op=>op[0]==='stroke'));
    }
    const action=D.weapons[right].type===4?'bow':'sword';
    assert.equal(player.pose({...base,action,age:.12}).backWeapon,null);
  }
  const equipment={right:'weapon_sword_iron',left:'weapon_dagger_copper'};
  const base={equipment,dir:'up',idleTime:0,distance:0,walking:false,age:.1};
  const attack=player.pose({...base,weapon:equipment.left,action:'sword'});
  assert.equal(attack.backWeapon,equipment.right);assert.equal(attack.sideWeapon,null);
  const changed=player.pose({...base,weapon:'weapon_axe_steel',action:'sword',age:5});
  assert.equal(changed.backWeapon,equipment.right);assert.equal(changed.sideWeapon,equipment.left);
  const empty=player.pose({...base,equipment:{right:null,left:null},weapon:'weapon_axe_steel',action:'',age:0});
  assert.equal(empty.backWeapon,null);assert.equal(empty.sideWeapon,null);
});
test('saque e retorno unem o punho à mesma fixação nas oito direções, inclusive a secundária',()=>{
  const cases=[['weapon_sword_mithril',false],['weapon_dagger_copper',true],['weapon_bow_steel',false],['weapon_hammer_iron',false]];
  for(const dir of ['up','upright','right','downright','down','downleft','left','upleft'])for(const [id,secondary] of cases){
    const equipment=secondary?{right:'weapon_sword_iron',left:id}:{right:id,left:null};
    const bow=A.weapon(id).family==='bow',duration=bow?.58:A.motion(id,false,0).duration;
    const base={dir,equipment,weapon:id,action:bow?'bow':'sword',distance:0,walking:false,idleTime:0};
    const start=player.pose({...base,age:0}),finish=player.pose({...base,age:duration-1e-7}),rest=player.pose({...base,age:duration+.001});
    const seat=A.mountPoint(A.weapon(id),dir,0,secondary);
    for(const p of [start,finish]){
      const grip=A.placement(p);
      assert.ok(Math.hypot(grip.x-seat.x,grip.y-seat.y)<.002,id+' '+dir);
      assert.ok(Math.abs(grip.size-seat.size)<.002);
    }
    assert.equal(rest[secondary?'sideWeapon':'backWeapon'],id);
    const midway=player.pose({...base,age:duration*.44});
    assert.equal(midway.transition.grip,1);
    if(['sword','dagger'].includes(A.weapon(id).family))assert.equal(midway.scabbard,id);
  }
});
test('soltar a carga conserva a arma na mão e retirar uma arma não prolonga o gesto antigo',()=>{
  for(const id of ['weapon_sword_steel','weapon_bow_steel']){
    const bow=A.weapon(id).family==='bow',base={equipment:{right:id,left:null},weapon:id,dir:'upright',distance:0,walking:false,idleTime:0};
    const before=player.pose({...base,charge:{bow,age:.9},age:0}),released=player.pose({...base,action:'released',age:0});
    const a=A.placement(before),b=A.placement(released);
    assert.equal(released.transition.grip,1);
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.001,id);
    assert.ok(Math.abs(a.angle-b.angle)<.001,id);
    const removed=player.pose({...base,equipment:{right:null,left:null},action:'sword',age:.12});
    assert.ok(!removed.backWeapon&&!removed.sideWeapon&&!removed.strike);
  }
});

test('os quatro arcos equipáveis mantêm envergaduras e acabamentos distintos',()=>{
  const models=Object.entries(D.weapons).filter(([id,w])=>w.type===4&&id.startsWith("weapon_bow_")).map(([id])=>A.weapon(id).bow);
  assert.equal(models.length,4);
  assert.equal(new Set(models.map(b=>b.span)).size,4);
  assert.equal(new Set(models.map(b=>b.limb)).size,4);
  for(const b of models)assert.ok(b.span>=35&&b.span<=42);
});

test('os quatro arcos tensionam com as duas mãos e a flecha só sai na soltura',()=>{
  const bows=Object.keys(D.weapons).filter(id=>D.weapons[id].type===4);
  for(const id of bows)for(const dir of ['up','upright','right','downright','down','downleft','left','upleft']){
    const input={weapon:id,equipment:{right:id},dir,walking:false,distance:0,idleTime:0};
    for(const heavy of [false,true]){
      const move=A.motion(id,heavy,0),release=move.w.wind*move.duration;
      const action=heavy?'heavy':'sword';
      assert.equal(player.pose({...input,action,age:release-.005}).key,'archery/'+dir);
      assert.equal(player.pose({...input,action,age:release+.005}).archery.phase,'release');
      const event={art:id,kind:heavy?'heavy':'light',x:.2,y:.5,tx:.8,ty:.5};
      const before=pen(),after=pen();
      A.trail(before,event,release*1000-4,420,178);A.trail(after,event,release*1000+4,420,178);
      assert.equal(before.lines.length,0);assert.ok(after.lines.some(cmd=>cmd[0]==='stroke'));
    }
    const charge=player.pose({...input,age:0,charge:{age:3,bow:true}});
    assert.equal(charge.key,'archery/'+dir);assert.equal(charge.archery.phase,'hold');
    assert.equal(player.pose({...input,age:.5*.58,action:'bowMark'}).archery.attached,false);
  }
});

test('os golpes básicos orientam o contato ao alvo e os focos soltam o disparo pela ponta',()=>{
  for(const id of [...Object.keys(D.weapons),'unarmed']){
    const w=A.weapon(id);if(w.family==='bow')continue;
    for(const heavy of [false,true])for(const fromDraw of heavy?[false,true]:[false]){
      const duration=A.motion(id,heavy,0).duration;
      const contact=1000*duration*(fromDraw?(w.contact-w.wind)/(1-w.wind):w.contact);
      for(const [dx,dy] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]){
        const ev={art:id,kind:heavy?'heavy':'light',x:.5,y:.5,tx:.5+dx*.24,ty:.5+dy*.24,fromDraw,actorHeight:52};
        const h=A.heldGeometry(ev,contact,400,400),aim=Math.atan2(dy,dx);
        assert.ok(Math.cos(h.angle-aim)>.999,id);
        if(['wand','staff'].includes(w.family)){
          const start=pen();A.trail(start,ev,contact+.001,400,400);
          const origin=start.lines.find(([op])=>op==='translate');
          assert.ok(origin&&Math.hypot(origin[1]-h.tipX,origin[2]-h.tipY)<.01,id);
          const end=pen();A.trail(end,ev,A.impactTime(id,heavy,fromDraw)-.001,400,400);
          const hit=end.lines.find(([op])=>op==='translate');
          assert.ok(hit&&Math.hypot(hit[1]-ev.tx*400,hit[2]-(ev.ty*400-17))<.02,id);
        }else assert.ok(Math.abs(A.impactTime(id,heavy,fromDraw)-contact)<.001,id);
      }
    }
  }
});

test('as famílias transferem o peso conforme a arma e mantêm a empunhadura sobre a mão',()=>{
  const signatures=new Set();
  for(const id of ['weapon_sword_iron','weapon_axe_iron','weapon_dagger_copper','weapon_spear_iron',
    'weapon_hammer_iron','weapon_tool_shovel','weapon_staff_oak','weapon_wand_frost','unarmed']){
    const w=A.weapon(id),duration=w.recover*1.7;
    const at=(dir,t)=>player.pose({equipment:{right:id},weapon:id,dir,action:'heavy',age:duration*t,walking:false,distance:0,idleTime:0});
    const wind=at('right',w.wind),hit=at('right',w.contact),rest=at('right',.9999);
    assert.ok(wind.stance.lean<0&&hit.stance.lean>0&&wind.stance.drop>0,id);
    assert.ok(wind.stance.spread>0&&rest.stance.spread<.00001,id);
    assert.equal(at('left',w.wind).stance.lean,-wind.stance.lean);
    signatures.add([wind.stance.lean,hit.stance.lean,wind.stance.drop,hit.stance.spread].join(','));
    for(const dir of ['right','left','upright','down','up']){
      const p=at(dir,w.contact),anchor=A.placement(p),scale=42/QuadrosPersonagem[p.key].height;
      assert.ok(Math.hypot(anchor.x-p.hand[0]*scale,anchor.y-p.hand[1]*scale)<.001,id);
    }
  }
  assert.equal(signatures.size,9);
});

test('a espada seleciona 18 poses próprias por golpe, com oito rumos e continuidade da carga',()=>{
  const id='weapon_sword_steel',w=A.weapon(id),equipment={right:id};
  for(const dir of ['right','downright','down','downleft','left','upleft','up','upright']){
    const input={dir,weapon:id,equipment,walking:false,distance:0,idleTime:0};
    for(const [style,action,span] of [['light','sword',w.recover],['heavy','heavy',w.recover*1.7]]){
      const key='sword/'+style+'/'+dir,clip=QuadrosPersonagem[key];
      assert.equal(clip.sheet,'espada');assert.equal(clip.phase.length,18);
      for(const [frame,t] of clip.phase.entries()){
        const p=player.pose({...input,action,age:t*span});
        assert.equal(p.key,key);assert.equal(p.frame,frame);assert.equal(p.flip,false);
      }
    }
    const ready=player.pose({...input,age:1,charge:{age:1,bow:false}});
    const release=player.pose({...input,action:'released',age:0});
    assert.equal(ready.frame,release.frame);assert.deepEqual(ready.hand,release.hand);
    assert.deepEqual(A.placement(ready),A.placement(release));
  }
});
