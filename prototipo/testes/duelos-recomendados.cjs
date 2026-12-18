'use strict';
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna'),D=require('../aventura-dados');
require('../aldeia');require('../mochila');
const {prepare}=require('./duelos-r22.cjs');
const equipamentos={10:['basic','light_leather'],30:['wood','medium_iron'],60:['steel','medium_steel'],80:['steel','medium_bromecian']};
function partida(n){
 const s=E.novo(),a=s.adv;
 s.intro=-1;s.tutorial=false;s.level=Math.round(.75*n);
 a.floor=n;a.world=713;s.scene='cave';a.points=a.awarded=Math.floor(s.level/2);
 const pts=s.level-1,constitution=Math.round(pts*.2),breath=Math.round(pts*.2);
 a.attributes={constitution,breath,dexterity:pts-constitution-breath};
 if(A.attributePoints(s)!==0)throw Error('Atributos');
 const [bow,armor]=equipamentos[n];
 a.right='weapon_bow_'+bow;a.left=null;a.durability[a.right]=80;
 a.worn=process.env.PROTO_SEM_ARMADURA==='1'?{}:{armor:'item_armor_'+armor};s.bag.item_ammo_arrow_wood=80;
 a.tree='ranged';
 // A ficha de veterano já cumpriu os requisitos de prática das técnicas de arco.
 a.grimPractice={D01:100,D03:100,D06:100,D05:100,D08:100};
 const ordem='steady_hand marked_prey long_sight charged_shot quick_nock steady_hand quick_nock long_sight marked_prey charged_shot steady_hand line_piercer bleeding_arrow multishot_fan quick_nock bleeding_arrow steady_hand marked_prey bleeding_arrow kiting_steps projectile_tuning long_sight steady_hand charged_shot multishot_fan projectile_tuning kiting_steps charged_shot multishot_fan projectile_tuning'.split(' ');
 for(const nome of ordem){
   if(!a.points)break;
   const id='ranged_'+nome;a.selected=id;
   const opcao=A.actions(s,'skills').find(o=>o.id==='av:buy:'+id);
   if(!opcao||opcao.disabled)throw Error(id+' '+opcao?.disabled);
   A.act(s,opcao.id);
 }
 a.slots=['marked_prey','charged_shot','bleeding_arrow','multishot_fan'].map(k=>a.ranks['ranged_'+k]?D.nodes['ranged_'+k].action:null);
 s.hp=100+5*constitution;s.energy=100+2*breath;s.mana=100;
 globalThis.Mochila.sync(s,true);A.view(s);
 const type=a.visited[a.run+'-'+n].enemies.find(o=>o.boss).type;
 const q=prepare(JSON.stringify(s),n,type,0,'parado',E,A,P,145);
 const f=q.s.adv.visited[q.s.adv.run+'-'+n];
 if(process.env.PROTO_COM_GRUPO)for(const o of f.enemies){
  const original=a.visited[a.run+'-'+n].enemies.find(b=>b.id===o.id);
  if(!original.sealed)delete o.sealed;
 }
 if(q.s.level!==s.level||q.s.adv.points||A.attributePoints(q.s)!==0||q.s.adv.right!==a.right||q.s.adv.worn?.armor!==a.worn.armor)throw Error('Carga '+n);
 return q;
}
async function gravar({evaluate,press,sleep,c,scene,dir}){
 const recuar=process.env.PROTO_RECUAR==='1';
 const pisos=process.env.PROTO_RECOMENDADOS.split(',').map(Number);
 const dados=Object.fromEntries(pisos.map(n=>[n,partida(n)]));
 require('fs').writeFileSync(dir+'/partidas.json',JSON.stringify(dados));
 await evaluate('window.recomendados='+JSON.stringify(dados)+';true');
 const tecla=(key,type)=>c('Input.dispatchKeyEvent',{key,code:/\d/.test(key)?'Digit'+key:'Key'+key.toUpperCase(),type});
 for(const n of pisos){
  const q=dados[n],arsenal=require('./arsenal-magico-campanha.cjs')([]);
  await scene(n);await sleep(380);
  await arsenal.locateGuardian({evaluate,event:()=>{},s:{panel:null},close:()=>{}});
  let anterior='',esquiva=0,carga=0;
  for(let i=0;i<1100;i++){
   const r=await evaluate(`(()=>{const a=live.adv,e=a.visited[a.run+'-'+a.floor].enemies.find(o=>o.boss);
    const p=e.pending;logAudio.push([Date.now()-epoch,'vida',live.hp,e.hp,a.dead,live.x,live.y,live.energy,live.level,a.right,a.worn.armor,live.bag.item_ammo_arrow_wood,a.cooldowns.dodge,a.cooldowns.weapon,Object.keys(a.cooldowns)]);
    const d=Math.hypot((e.x-live.x)*3072,(e.y-live.y)*2048);
    const risco=p?.areas?.some(o=>Math.hypot((o.x-live.x)*3072,(o.y-live.y)*2048)<o.radiusPx+28)??d<(p?.sweepPx||52)+24;
    return [a.dead||!e.hp,p?.at-a.clock,window.recentVisibleBoss,a.clock,live.energy,a.cooldowns.dodge,live.y,e.y,risco,live.x]})()`);
   if(r[0])break;
   const dy=(r[6]-r[7])*2048;
   let key=dy>44?'w':dy< -44?'s':anterior||q.key;
   if(recuar){
    const y=(r[6]-q.s.y)*2048,x=(r[9]-q.s.x)*3072;
    key=y>235?'w':y<48?'s':anterior==='w'?'w':'s';
    if(x>24&&y>60)key='a';
   }
   if(key!==anterior){
    if(anterior)await tecla(anterior,'keyUp');
    await tecla(key,'keyDown');anterior=key;
   }
   if(r[2])await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:r[2].cx,y:r[2].cy,pointerType:'mouse'});
   if(carga&&i>=carga){await tecla('2','keyUp');carga=0;}
   if(r[1]>0&&r[1]<.26&&esquiva<r[3]&&!(r[5]>r[3])&&(!recuar||r[8])){
    await press(' ','Space');esquiva=r[3]+.55;
   }else if(!carga&&r[4]>(recuar?25:14)){
    if(i%63===0)await press('1','Digit1');
    else if(n>=60&&i%37===3)await press('3','Digit3');
    else if(n>=60&&i%45===14)await press('4','Digit4');
    else if(i%43===9){await tecla('2','keyDown');carga=i+6;}
    else if(i%6===2)await press('x','KeyX');
   }
   await sleep(108);
  }
  if(anterior)await tecla(anterior,'keyUp');
  if(carga)await tecla('2','keyUp');
  console.log(n,await evaluate('logAudio.filter(e=>e[1]==="vida").at(-1)'));
  await sleep(2150);
 }
}
module.exports={partida,gravar};
if(require.main===module)for(const n of Object.keys(equipamentos)){
 const q=partida(+n);console.log(n,q.s.level,q.s.hp,q.e.type,q.e.hp,q.s.adv.slots,q.key);
}
