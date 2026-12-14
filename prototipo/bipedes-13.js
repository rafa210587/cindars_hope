(()=>{'use strict';
const EXCLUDED=new Set(['enemy_frost_gnawer','enemy_hollow_stagling','enemy_stone_rat','enemy_draconic_guardian','enemy_glacier_maw','enemy_deep_angler','enemy_lake_lurker','enemy_hoardmaw','enemy_void_tick','enemy_blackroot_sprout','enemy_cinder_spitter','enemy_mossling','enemy_mycobulwark','enemy_spore_imp','enemy_void_spitter','enemy_corrupted_vine_horror','enemy_fungal_patriarch','enemy_fungal_tyrant_sprout','enemy_mycelial_warden','enemy_nyx_shade_elemental','enemy_gnome_tinkerer','enemy_corrupted_orc_champion']);
const C={ink:'#171525',outline:'#292337',gold:'#f2c66e',ivory:'#f6e9c8',glow:'#a9f2ef'};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
function Bipedes13(p){
 if(!p||!p.type||EXCLUDED.has(p.type)||!p.box||!p.poly||!p.gem||!p.at)return false;
 const id=p.type.toLowerCase(),h=hash(id),isBoss=id.startsWith('boss_')||/(tyrant|champion|warden|lord|colossus|king|warlord|herald|elder|patriarch|vask|ruvash)/.test(id);
 const orc=/orc|ogre|troll|kaand/.test(id),goblin=/goblin|kobold|gnome|gravedelver/.test(id),elf=/drow|veilkin|ninrorin/.test(id),undead=/undead|lich|bone|skeleton|revenant|thrall|shade|phantom|haunt|void|corrupt|dread|oathless/.test(id),construct=/golem|construct|sentry|clockwork|rune|steam|iron|sealed|mirror/.test(id),frost=/frost|ice|rime|glacier|cold/.test(id),fire=/ember|cinder|sulfur|forge|furnace|ash|scorched/.test(id),fungal=/fung|spore|moss|root|mycel|mushroom/.test(id),caster=/mage|witch|priest|adept|cultist|acolyte|preacher|shaman|pyro|rune|herald|lich|caller|seer|sage/.test(id),armored=/knight|guard|sentry|warden|sentinel|warrior|blade|orc|golem|sealed|construct|champion|warlord|bulwark/.test(id),ranger=/bow|crossbow|archer|ranger/.test(id),spear=/spear|lance|pik|herald/.test(id),axe=/axe|berserk|orc|cleaver/.test(id),blade=/blade|knight|sword|assassin|warrior/.test(id);
 let skin,shade,lit,cloth,metal,deep;
 if(orc){skin='#638844';shade='#3d5f3d';lit='#a4bc62';cloth='#593d32';metal='#b78649';deep='#302938';}
 else if(goblin){skin=['#789753','#a58b61','#627f55'][h%3];shade='#465b43';lit='#becd76';cloth='#62483b';metal='#c7a15b';deep='#30283a';}
 else if(elf){skin=['#7891a4','#b1a0bb','#547b79'][h%3];shade='#48536b';lit='#c8d4c9';cloth='#47375c';metal='#b9a8d2';deep='#27253d';}
 else if(undead){skin='#aaa8a0';shade='#626477';lit='#d7d7cb';cloth='#49415e';metal='#a6c6d0';deep='#302942';}
 else if(construct){skin='#83969a';shade='#53616c';lit='#c0d0c8';cloth='#43505a';metal='#d3ad5c';deep='#30333d';}
 else if(frost){skin='#93b9c7';shade='#567d98';lit='#d4eff0';cloth='#435b78';metal='#b5e3ed';deep='#263952';}
 else if(fire){skin='#bd7155';shade='#814538';lit='#f0ae67';cloth='#633d3a';metal='#f0b454';deep='#392b36';}
 else if(fungal){skin='#79a28a';shade='#486c62';lit='#bdd895';cloth='#55435a';metal='#d4bf70';deep='#302a3b';}
 else {const sets=[['#b87155','#764439','#e0a06d','#596177','#c5a45e','#302c3d'],['#a77b55','#6a4c3b','#d3a777','#4e5969','#c59a58','#30303b'],['#c99069','#875843','#edbd87','#664852','#d1a460','#342e40']];[skin,shade,lit,cloth,metal,deep]=sets[h%3];}
 const row=p.row|0,k=p.k|0,walk=row===1,hit=row===2||row===3,acting=row>=4,att=p.attack||'';
 const actionMeta=globalThis.AventuraDados?.enemyActions?.[att]||{}, actionName=String(actionMeta.name||att).toLowerCase(), actionKind=Number(actionMeta.kind||0);
 const actionShot=actionKind===1||Number(actionMeta.projectiles)>1||/shot|bolt|arrow|projectile|breath|volley/.test(actionName), actionSlam=/slam|crush|smash|stomp|quake|sweep/.test(actionName), actionRush=/charge|blink|dash|burrow|lunge/.test(actionName), actionSummon=/summon|raise|call|spawn/.test(actionName);
 const attacking=!!att, spell=actionKind>=2||actionSummon||/special|ranged|spell|nova|bolt|shot|raise|overload|pulse|rift|inversion|fireball/.test(actionName),wind=acting&&k<8?k/7:0,impact=acting&&k>=8?Math.max(0,1-Math.abs(k-8)/7):0;
 const phase=k*Math.PI/8,step=walk?Math.sin(phase):0,recoil=hit?Math.sin(k*Math.PI/15):0,bob=walk?-Math.round(Math.abs(step)*2):Math.round(Math.sin(phase));
 const dir=p.dir||'right',front=dir==='down'||dir==='downRight',back=dir==='up'||dir==='upRight',diagonal=dir==='downRight'||dir==='upRight',side=dir==='right';
 const width=orc||isBoss||/(colossus|bulwark|golem|warden)/.test(id)?19:goblin?13:16;
 const headW=goblin?9:10, headTop=isBoss||/(tall|elder|lich)/.test(id)?-63:-59, variant=h%6;
 let ox=0,oy=0;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const box=(c,x,y,w,hh)=>{let X=clamp(x+ox,-38,38),Y=clamp(y+oy,-65,10);p.box(c,X-ox,Y-oy,Math.max(0,Math.min(w,38-X)),Math.max(0,Math.min(hh,10-Y)));};
 const poly=(c,...v)=>{for(let i=0;i<v.length;i+=2){v[i]=clamp(v[i]+ox,-38,38);v[i+1]=clamp(v[i+1]+oy,-65,10);v[i]-=ox;v[i+1]-=oy;}p.poly(c,...v);};
 const gem=(c,x,y,w,hh,d=2)=>{let X=clamp(x+ox,-38,38),Y=clamp(y+oy,-65,10);p.gem(c,X-ox,Y-oy,Math.max(0,Math.min(w,38-X)),Math.max(0,Math.min(hh,10-Y)),d);};
 const at=(x,y,fn)=>p.at(x,y,()=>{ox+=x;oy+=y;try{fn();}finally{ox-=x;oy-=y;}});
 const moveX=Math.round(impact*4-wind*2-recoil*3),moveY=bob+Math.round(wind*2-impact+recoil*2);
 // Back arm, attached shoulder-to-hand; swing includes elbow to avoid floating mitten anatomy.
 function arm(s,near){
  const sideShift=side?(s>0?3:-2):0, shoulderX=s*(width-5), elbowX=shoulderX+s*(3+Math.round(wind*2)), handX=elbowX+s*(2+Math.round(impact*3));
  const styleSwing=actionSlam?-Math.round(wind*11+impact*7):actionRush?Math.round(impact*7):actionShot?-Math.round(wind*5):0; const swing=(Math.round(-wind*8+impact*12)+styleSwing)*s, yShoulder=-37+(near?0:-2), yElbow=-27+swing, yHand=-21+swing;
  poly(C.ink,shoulderX-5,yShoulder,shoulderX+5,yShoulder-1,elbowX+4,yElbow-3,elbowX+5,yElbow+3,handX+4,yHand+3,handX+1,yHand+7,elbowX-1,yElbow+6,shoulderX-4,yShoulder+5);
  poly(near?skin:shade,shoulderX-3,yShoulder+2,shoulderX+3,yShoulder+1,elbowX+2,yElbow-2,elbowX+3,yElbow+2,handX+2,yHand+3,handX,yHand+5,elbowX,yElbow+4,shoulderX-2,yShoulder+4);
  if(armored){box(metal,shoulderX-4,yShoulder+1,8,3);box(deep,elbowX-3,yElbow-1,6,4);}
  box(lit,handX,yHand+1,3,2);
  return {x:handX+sideShift,y:yHand+4};
 }
 function leg(s){
  const stride=walk?Math.round(step*s*5):0, lift=walk?Math.max(0,Math.round(-step*s*4)):0;
  const hip=s*7, knee=hip+stride, ankle=hip+Math.round(stride*.65), kneeY=-15-lift, footY=-5-lift;
  poly(C.ink,hip-5,-27,hip+5,-27,knee+5,kneeY+4,knee+4,kneeY+8,ankle+4,footY+3,ankle+4,footY+6,ankle-5,footY+6,ankle-5,footY+2,knee-4,kneeY+8,knee-5,kneeY+4);
  poly(armored?deep:cloth,hip-3,-25,hip+3,-25,knee+3,kneeY+3,knee+2,kneeY+6,ankle+2,footY+1,ankle+2,footY+4,ankle-3,footY+4,ankle-3,footY+1,knee-3,kneeY+6,knee-3,kneeY+3);
  box(shade,knee-3,kneeY,6,3);
  gem(C.ink,ankle-5,footY,11,6,2);box(metal,ankle-3,footY+2,7,2);box(lit,ankle+1,footY+1,3,1);
 }
 // Weapon separated by attack pose, anchored to the front hand.
 function weapon(hand){
  const x=hand.x,y=hand.y,reach=Math.round(impact*(actionSlam?10:actionRush?13:actionShot?11:7)),tilt=Math.round(wind*6-impact*5);
  const actionTint=({fire:'#ff8a45',toxic:'#a4d45d',ice:'#8bdcf4',frost:'#8bdcf4',arcane:'#c68aff',void:'#b67cff',lightning:'#fff08a',physical:metal})[String(actionMeta.element||'').toLowerCase()]||metal;
  const transform=(px,py)=>{let u=px-x,v=py-y,U=u,V=v;if(dir==='down'){U=-v;V=u;}else if(dir==='up'||dir==='upRight'){const a=dir==='up'?-Math.PI/2:-Math.PI/4;U=u*Math.cos(a)-v*Math.sin(a);V=u*Math.sin(a)+v*Math.cos(a);}else if(dir==='downRight'){const a=Math.PI/4;U=u*Math.cos(a)-v*Math.sin(a);V=u*Math.sin(a)+v*Math.cos(a);}return [Math.round(x+U),Math.round(y+V)];};
  const wb=(c,px,py,w,hh)=>{const q=[[px,py],[px+w,py],[px,py+hh],[px+w,py+hh]].map(t=>transform(t[0],t[1])),xs=q.map(t=>t[0]),ys=q.map(t=>t[1]);box(c,Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));};
  const wg=(c,px,py,w,hh,d)=>{const q=[[px,py],[px+w,py],[px,py+hh],[px+w,py+hh]].map(t=>transform(t[0],t[1])),xs=q.map(t=>t[0]),ys=q.map(t=>t[1]);gem(c,Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),d);};
  const wp=(c,...v)=>{const q=[];for(let i=0;i<v.length;i+=2)q.push(...transform(v[i],v[i+1]));poly(c,...q);};
  if(actionShot&&!caster&&!ranger){wb(C.ink,x+1,y-11,4,23);wp(actionTint,x+4,y-2,x+17+reach,y,x+4,y+2);wg(C.ivory,x+13+reach,y-2,4,4,1);} else if(caster){
   wb(C.ink,x+1,y-13,4,25);wb(cloth,x+2,y-11,2,20);wg(C.ink,x-3,y-18,12,9,2);wg(actionTint,x-1,y-16,8,5,1);wb(impact?actionTint:(undead?'#92f4ff':'#7de9dc'),x+1,y-15,4,3);
   if(impact){wp(actionTint,x+4,y-13,x+12+reach,y-18,x+10+reach,y-10,x+4,y-8);wg(C.ivory,x+9+reach,y-17,4,4,1);}
  } else if(ranger){
   wp(C.ink,x+3,y-14,x+11,y-7,x+11,y+3,x+7,y+9,x+8,y-5);wb(metal,x+7,y-7,2,13);wp(lit,x+8,y-6,x+15+reach,y,x+8,y+1);
  } else if(spear){
   wb(C.ink,x+1,y-24,4,35);wb(cloth,x+2,y-20,2,27);wp(C.ink,x-2,y-24,x+3,y-34,x+9,y-23);wp(metal,x+1,y-25,x+4,y-32,x+7,y-24);
  } else if(axe){
   wb(C.ink,x+2,y-9,4,24);wb(cloth,x+3,y-7,2,20);wp(C.ink,x+4,y-13,x+12+reach,y-20,x+17+reach,y-13,x+14+reach,y-3,x+5,y);wp(metal,x+6,y-12,x+12+reach,y-17,x+14+reach,y-12,x+12+reach,y-5,x+6,y-3);
  } else if(blade){
   wb(C.ink,x+2,y-17,4,30);wb(cloth,x+3,y-14,2,22);wp(C.ink,x-2,y-20,x+3,y-31,x+10,y-20,x+7,y+1,x+4,y+2);wp(metal,x+1,y-20,x+4,y-28,x+8,y-20,x+6,y-1);
  } else {
   wg(C.ink,x+1,y-5,12+reach,11,3);wg(armored?metal:skin,x+3,y-3,8+reach,7,2);wb(lit,x+6,y-2,3,2);
  }
  if(spell&&impact){wg(actionTint,x+3,y-11,5,5,1);wg(C.ivory,x+7,y-8,3,3,1);}
 }
 // Feet and lower legs are one continuous shape, kept grounded across every walk frame.
 const footOrder=front?[-1,1]:[1,-1];for(const s of footOrder)leg(s);
 // Cloak and back details establish a distinct rear view without erasing the torso.
 if(back){poly(C.ink,-width,-39,-width+5,-49,-7,-53,0,-48,8,-54,width-2,-47,width,-38,width-5,-9,0,-5,-width+6,-10);poly(cloth,-width+3,-39,-width+6,-47,-7,-50,0,-46,8,-51,width-5,-45,width-3,-38,width-8,-12,0,-9,-width+8,-13); if(dir==='upRight'){poly(C.ink,-width+2,-43,-7,-51,2,-48,width-2,-44,width-4,-13,6,-10);poly(metal,width-9,-40,width-5,-44,width-1,-40,width-3,-34);poly(cloth,-8,-38,1,-43,7,-38,3,-34,-5,-34);}}
 // Far arm behind body connects at the shoulder and remains visible in three-quarter views.
 const farHand=arm(front?-1:1,false);
 // Body depth: full shoulder, tapered waist, chest muscles/plates and belt.
 poly(C.ink,-width,-40,-width+4,-45,-8,-47,0,-43,8,-47,width-4,-44,width,-38,width-7,-23,width-9,-20,9,-20,7,-24);
 poly(cloth,-width+3,-39,-width+5,-42,-8,-44,0,-41,8,-44,width-5,-42,width-2,-37,width-9,-24,width-8,-22,8,-22,5,-25);
 if(armored){poly(deep,-width+5,-39,-width+6,-43,-8,-44,0,-40,8,-44,width-6,-41,width-3,-36,width-8,-28,8,-28);poly(metal,-width+5,-39,-width+7,-41,-7,-42,-3,-38,-7,-31);poly(metal,width-6,-39,width-7,-41,7,-42,3,-38,7,-31);box(lit,-3,-39,6,3);}
 else {poly(skin,-8,-39,-5,-42,0,-39,5,-42,8,-38,6,-29,3,-26,-4,-26,-7,-30);}
 // A visible neck joins the jaw to collar; collar changes by culture and occupation.
 box(C.ink,-5,-48,10,10);box(undead?shade:skin,-3,-48,6,9);poly(C.ink,-9,-42,-5,-47,0,-44,5,-47,9,-42,5,-38,-5,-38);poly(metal,-6,-42,0,-45,6,-42,3,-39,-3,-39);
 // Head silhouette differs in proportions and contour by lineage.
 if(orc){poly(C.ink,-headW,-56,-headW-2,-61,-5,-62,0,-59,5,-62,headW+2,-60,headW,-50,headW-4,-45,4,-43,-headW+3,-46);poly(skin,-headW+2,-55,-headW,-60,-4,-60,0,-57,4,-60,headW,-58,headW-2,-50,headW-5,-46,4,-45,-headW+2,-48);}
 else if(goblin){poly(C.ink,-headW,-56,-headW-7,-62,-headW+1,-60,-3,-63,5,-60,headW+7,-64,headW,-53,headW-4,-46,-headW+3,-46);poly(skin,-headW+1,-55,-headW-4,-60,-headW+2,-58,-3,-61,5,-58,headW+3,-61,headW-1,-52,headW-5,-47,-headW+2,-48);}
 else if(construct){gem(C.ink,-headW,-59,headW*2,17,3);gem(deep,-headW+2,-57,headW*2-4,13,2);box(metal,-6,-60,12,2);}
 else {gem(C.ink,-headW,headTop,headW*2,19,4);gem(undead?shade:skin,-headW+2,headTop+2,headW*2-4,15,3);}
 // Face is painted in every orientation: two eyes front, one profile eye, rear gets hair/hood seams.
 if(!back){
  const eye=undead?'#aff8ff':(orc?'#f5d977':deep),eyeY=headTop+8;
  if(side){box(deep,2,eyeY-1,headW-3,3);box(eye,headW-4,eyeY-1,3,3);box(C.ivory,headW-3,eyeY-1,1,1);}
  else {const shift=diagonal?2:0;box(deep,-headW+2+shift,eyeY-1,headW*2-4,4);box(eye,-headW+3+shift,eyeY,3,3);box(eye,headW-5+shift,eyeY,3,3);box(C.ivory,-headW+4+shift,eyeY,1,1);box(C.ivory,headW-4+shift,eyeY,1,1);}
  if(goblin||orc){poly(shade,side?3:-3,eyeY+2,side?headW:3,eyeY+4,side?headW-1:5,eyeY+5,side?2:-4,eyeY+4);}
  else {box(shade,-2,eyeY+2,4,3);box(lit,-1,eyeY+3,2,1);}
  // Brows plus mouth create clear expressions; attack opens jaw and angry frames lower brow.
  const brow=hit||wind>.4?C.ink:shade;box(brow,-headW+2,eyeY-3,6,2);box(brow,headW-7,eyeY-3,6,2);
  if(orc||goblin){poly(C.ivory,-headW+2,eyeY+5,-headW+5,eyeY+5,-headW+4,eyeY+9);poly(C.ivory,headW-5,eyeY+5,headW-2,eyeY+5,headW-3,eyeY+9);}
  if(acting&&impact||hit){box(C.ink,-3,eyeY+7,7,3);box(C.ivory,-2,eyeY+8,5,1);}else{box(C.ink,-3,eyeY+8,7,2);box(fire?'#bd4f45':shade,-2,eyeY+9,5,1);}
  if(undead){box('#7ceeff',-6,eyeY,4,3);box('#7ceeff',3,eyeY,4,3);box(C.ink,-2,eyeY+8,4,3);}
  if(construct){box('#83e6e3',-6,eyeY,4,3);box('#83e6e3',3,eyeY,4,3);box(C.ink,-2,eyeY+7,5,3);}
 }
 // Strongly varied headgear and species traits; unique index shifts pattern and ornament placement.
 if(isBoss){poly(C.ink,-headW-3,headTop+3,-headW-5,headTop-3,-5,headTop,0,headTop-8,5,headTop,headW+5,headTop-3,headW+3,headTop+5);poly(metal,-headW,headTop+2,-headW-2,headTop-1,-5,headTop+2,0,headTop-5,5,headTop+2,headW+2,headTop-1,headW,headTop+4);gem(C.ink,-5,headTop+1,10,7,2);box(lit,-2,headTop+3,4,3);}
 else if(caster){poly(C.ink,-headW-4,headTop+5,-headW-6,headTop-3,0,headTop-11,headW+7,headTop-3,headW+4,headTop+5);poly(cloth,-headW,headTop+3,-headW-2,headTop-2,0,headTop-9,headW+3,headTop-2,headW,headTop+3);box(metal,-2,headTop-7,5,4);}
 else if(armored){poly(C.ink,-headW-2,headTop+5,-headW-3,headTop-4,-5,headTop-2,0,headTop-7,5,headTop-2,headW+3,headTop-4,headW+2,headTop+5);poly(metal,-headW,headTop+3,-headW-1,headTop-2,-5,headTop,0,headTop-5,5,headTop,headW+1,headTop-2,headW,headTop+3);box(deep,-2,headTop-1,4,5);}
 else if(h%4===0){poly(C.ink,-headW,headTop+3,-headW+2,headTop-3,0,headTop-5,headW-2,headTop-2,headW,headTop+3);poly(cloth,-headW+1,headTop+2,-headW+1,headTop-2,0,headTop-4,headW-2,headTop,headW-1,headTop+2);}
 // Species outline ornaments: tusks, antlers, crystal crown, fungus cap, ear jewelry and scars.
 if(orc){for(const s of [-1,1])poly(C.ink,s*headW,-52,s*(headW+3),-59,s*(headW+5),-51);}
 if(/draconic|dragon|wyrm/.test(id)){for(const s of [-1,1])poly(C.ink,s*5,headTop+5,s*9,headTop-2,s*10,headTop+8);}
 if(frost){poly(C.ink,-8,headTop+3,-5,headTop-5,-1,headTop+1,2,headTop-9,7,headTop+3);poly(metal,-6,headTop+2,-4,headTop-3,-1,headTop+2,2,headTop-6,5,headTop+2);}
 if(fungal){gem(shade,-11,headTop-1,7,7,2);gem(lit,-9,headTop-3,4,5,1);gem(shade,5,headTop-2,8,7,2);}
 if(elf||goblin){for(const s of [-1,1])poly(C.ink,s*headW,-54,s*(headW+6),-59,s*(headW+2),-50);}
 if(h%3===0){box(metal,headW+1,-49,2,5);box(C.gold,headW+2,-48,2,2);}
 if(isBoss){gem(metal,-6,-35,12,8,2);box(C.ivory,-2,-33,4,3);}
 // Front arm connects shoulder to fist, then weapon grows from the fist along facing direction.
 const frontHand=arm(front?1:-1,true);weapon(frontHand);
 // Species cloak/tail/backpack overlays around the waist, never detaching limb joints.
 if(/tail|lizard|kobold|demon|imp|draconic/.test(id)){poly(C.ink,-width+3,-27,-width-5,-23,-width-12,-16,-width-8,-13,-width-2,-20,-width+8,-22);poly(skin,-width+2,-26,-width-4,-22,-width-9,-17,-width-7,-17,-width+2,-21);}
 if(hit){gem(C.ivory,-width-2,-46,3,3,1);gem(C.ivory,width-1,-51,3,3,1);}
 return true;
}
globalThis.Bipedes13=Bipedes13;
})();





