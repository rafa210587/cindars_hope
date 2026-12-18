// O alvo é um ID do mesmo grupo. Nunca há referências de atores no snapshot.
(function(){
'use strict';
const roles={
 heal:['mycelial_warden','gravedelver_runepriest','cold_cult_acolyte','dread_chorister','drow_arcane_adept','gnomorin_rune_tinker'],
 rally:['goblin_shaman','orc_kaand_ashcaller','grimfang_packleader','veilkin_pyrecaller','mirror_adept','fungal_spreader','gnome_tinkerer'],
 raise:['undead_lich_acolyte','corrupted_lich_shard','ninrorin_void_acolyte','veilkin_witch','coldcult_preacher'],
 guard:['gravedelver_warder','duergar_shieldbreaker','kobold_sentry','orc_grunt','corrupted_bone_knight','drow_shadow_warden','veilkin_voidknight','ninrorin_void_knight','ninrorin_void_sentinel','icebound_sentinel','mycobulwark','clockwork_guard','goblin_shredder','sealed_knight','orc_kaand_berserker']
};
const role=Object.fromEntries(Object.entries(roles).flatMap(([task,types])=>types.map(id=>['enemy_'+id,task])));
const cost={heal:[32,0,.86,11,144],rally:[22,8,.78,12,130],raise:[72,0,1.65,32,125],guard:[0,32,.52,8,84]};
const rear=/archer|crossbow|adept|shaman|tinker|witch|acolyte|pyro|preacher|priest|caller|chorister|drummer|trapper|spitter|lich|mage/;
function create({dist,sight,neutral,visual,tier,mini}){
 function valid(s,e,o,k){
   if(!o||e===o||!e.pack||o.pack!==e.pack||o.sealed||o.illusion||o.boss||o.reassembleAt||neutral(s,o))return false;
   const t=s.adv.clock;
   if(k==='raise'){
     if(!o.dead||o.hp>0||o.raised||o.burned||o.eliteAffix||mini(o)||role[o.type]==='raise'||!(o.fellAt>=t-9))return false;
   }else if(o.hp<=0||o.dead)return false;
   if(k==='heal'&&(o.hp>=o.maxHp*.68||o.mendedUntil>t))return false;
   if(k==='guard'&&(!(role[o.type]&&role[o.type]!=='guard'||rear.test(o.type))||o.coverUntil>t||dist(s,e)>=dist(s,o)))return false;
   if(k==='rally'&&(o.frenzyUntil>t||o.stun>t||dist(s,o)*1280>150))return false;
   return dist(e,o)*1280<=cost[k][4]&&sight(s,e,o);
 }
 function act(s,f,e){
   const a=s.adv,t=a.clock,k=role[e.type],p=e.pending;
   if(!k||a.festivalMatch||e.boss||e.illusion||!e.pack||e.distracted>t||p&&!p.aid)return false;
   const [mana,energy,duration,cd]=cost[k];
   if(p){
     if(p.at>t)return true;
     e.pending=null;e.next=t+.65;
     const o=f.enemies.find(b=>b.id===p.allyId);
     if(!valid(s,e,o,k)||e.mana<mana||e.energy<energy)return true;
     const rank=p.rank;
     e.mana-=mana;e.energy-=energy;e.aidReady=t+cd;
     if(k==='heal'){
       o.hp=Math.min(o.maxHp,o.hp+Math.ceil(o.maxHp*(.12+.04*rank)));o.mendedUntil=t+8;
     }else if(k==='guard'){
       o.coverUntil=t+3+rank*.5;o.coverBy=e.id;
     }else if(k==='rally'){
       o.frenzyUntil=t+3+rank;o.rallyUntil=o.frenzyUntil;
     }else{
       e.raisedOnce=true;
       Object.assign(o,{raised:true,dead:false,hp:Math.ceil(o.maxHp*(.20+.05*rank)),pending:null,next:t+.9});
       delete o.periodic;delete o.fellAt;
     }
     visual(s,'release',e,o,{art:p.id,form:4,rank,creature:e.type});
     return true;
   }
   if(e.next>t||e.aidReady>t||e.aidCheck>t||e.recoverUntil>t||e.mana<mana||e.energy<energy||k==='raise'&&e.raisedOnce)return false;
   e.aidCheck=t+.35;
   let target,best=Infinity;
   for(const o of f.enemies){
     if(!valid(s,e,o,k))continue;
     const score=k==='heal'?o.hp/o.maxHp:dist(s,o);
     if(score>=best||f.enemies.some(b=>b.hp>0&&b.pending?.aid===k&&b.pending.allyId===o.id))continue;
     target=o;best=score;
   }
   if(!target)return false;
   const rank=({common:1,veteran:2,elite:2,legendary:3,boss:3})[tier(e)];
   e.pending={id:'aid_'+k,aid:k,rank,allyId:target.id,form:4,duration,at:t+duration,x:target.x,y:target.y};
   visual(s,'windup',e,target,{art:e.pending.id,form:4,duration,rank,creature:e.type});
   return true;
 }
 function covered(s,f,o){
   if(!(o.coverUntil>s.adv.clock))return false;
   const b=f.enemies.find(x=>x.id===o.coverBy);
   return b&&b.hp>0&&!b.sealed&&b.pack===o.pack&&!(b.postureStun>s.adv.clock||b.stun>s.adv.clock)&&
     dist(s,b)<dist(s,o)&&dist(o,b)*1280<=84&&sight(s,b,o);
 }
 return {act,covered};
}
const api={create,role};globalThis.ApoioHostil=api;
if(typeof module!=='undefined')module.exports=api;
})();
