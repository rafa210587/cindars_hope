// Estado transitório de combate. Só IDs, coordenadas, números e marcadores no save.
(function(){
'use strict';
function create({catalog,rank,credit,combo,summons,familiars,D}){
 const state=a=>a.rites??={floor:a.floor,run:a.run,buffs:{},echoes:{},summons:{},zones:[]};
 const pos=p=>({x:p.x,y:p.y});
 const owner=q=>q.ally||'hero';
 const token=q=>({id:q.id,spec:q.p.spec,serial:q.serial,run:q.run,floor:q.floor,ally:q.ally||'',rank:q.rank,power:q.p.power,credited:!!q.credited});
 const alive=(a,b)=>b?.until>a.clock;
 const buff=(a,id)=>alive(a,a.rites?.buffs[id])?a.rites.buffs[id]:null;
 function grant(a,q,time,extra={}){
   const t=state(a);
   return t.buffs[q.id]={...token(q),until:a.clock+time,...extra};
 }
 function zone(a,q,at,time,radius,extra={}){
   const z={...token(q),...pos(at),radius,until:a.clock+time,...extra};
   state(a).zones.push(z);return z;
 }
 function pulse(s,api,q,to,from=q){
   api.visual(s,'grimPulse',from,to,{art:catalog[q.id].action,code:q.id,rank:q.rank,radius:q.radius||35,ally:q.ally,step:0});
 }
 function damage(s,api,q,e,value,status,from=s){
   if(!e||e.hp<=0||!api.sight(s,from,e))return;
   const before=e.hp,d=catalog[q.id==='toxicTrail'?'M11':q.id];
   api.hit(s,e,value,status,d.k===2,d.action,from,0,null,!q.ally);
   if(e.hp<before)credit(s.adv,q);
 }
 const stable=e=>e.boss||D.massive(e);
 function move(s,api,e,at,length){
   if(stable(e))return;
   const dist=api.distance(e,at);if(!dist)return;
   const f=Math.max(-1,length/dist);
   api.moveOnFloor(s,e,e.x+(e.x-at.x)*f,e.y+(e.y-at.y)*f);
 }
 function command(a,id){
   const m=a.rites?.summons.hero;
   return m?.id===id&&alive(a,m)&&!m.ordered?m:null;
 }
 function canRepeat(a,id){
   return command(a,id)||id==='M16'&&buff(a,id);
 }
 const echoCosts=new Set(['N2','N4','N7']);
 function block(a,d,who='hero'){
   if(echoCosts.has(d.id)&&!(a.rites?.echoes[who]>0))return 'Gere um eco com Toque do Véu.';
   if(who!=='hero')return '';
   return '';
 }
 function repeat(s,d,api,point){
   const a=s.adv,m=command(a,d.id);
   if(m){
     const max=218+20*rank(a,'JP2'),p=point||api.aim(s,max);
     if(!p||api.distance(s,p)>max+.01||!api.sight(s,s,p))return 'Ordem fora de alcance.';
     m.ordered=true;m.goal=pos(p);
     m.target=api.foes(s).filter(e=>api.distance(e,p)<60&&api.sight(s,m,e)).sort((x,y)=>api.distance(x,p)-api.distance(y,p))[0]?.id;
     if(m.rank===3&&m.id==='N4'){grant(a,{...m,p:{power:m.power}},m.until-a.clock);delete a.rites.summons.hero;}
     if(m.rank===3&&m.id==='J3'){
       for(const e of api.foes(s))if(api.distance(m,e)<72&&api.sight(s,m,e)){api.hitPosture(a,e,m.power);credit(a,m)}
     }
     pulse(s,api,m,p,m);return 'Ordem · '+d.name;
   }
   const back=buff(a,'M16');
   if(d.id==='M16'&&back){
     if(!api.sight(s,s,back)||api.distance(s,back)>180||api.foes(s).some(e=>api.distance(back,e)<20))return 'Origem bloqueada.';
     const from=pos(s);api.moveOnFloor(s,s,back.x,back.y);
     delete a.rites.buffs.M16;pulse(s,api,back,s,from);return 'Retorno de Cinza';
   }
 }
 function spend(s,q,api){
   const a=s.adv,t=state(a),who=owner(q),available=t.echoes[who]||0;
   const n=q.id==='N7'?Math.min(available,q.rank):echoCosts.has(q.id)||q.id==='N6'&&q.rank===3||q.id==='N5'&&q.rank===3?Math.min(1,available):0;
   if(!n)return;
   q.ecos=n;t.echoes[who]=available-n;
   if(!q.ally){
     s.energy=Math.min(api.limits(s).energy,s.energy+n*rank(a,'NP1'));
     if(rank(a,'NP4'))api.grantBlessing(a,Math.round(api.limits(s).hp*n*.01*rank(a,'NP4')));
   }
 }
 function cast(s,q,api){
   const a=s.adv,{id,p,rank:r}=q,who=owner(q),t=state(a);
   const skill=code=>q.ally?0:rank(a,code);
   spend(s,q,api);
   if(summons.has(id)){
     const life=familiars[id].seconds[r-1]+skill('JP1');
     const m=t.summons[who]={...token(q),...pos(q.from),goal:pos(q),target:q.target,until:a.clock+life,next:a.clock+.32,
       hp:familiars[id].hp[r-1],hits:r>1?2:1,ordered:false,updated:a.clock};
     if(id==='J3')api.moveOnFloor(s,m,q.x,q.y);
     return;
   }
   switch(id){
   case 'S10':if(r===3)zone(a,q,q,33,90,{next:a.clock+4,budget:Math.round(p.heal*.5)});break;
   case 'S16':case 'C24':case 'O24':if(r===3)grant(a,q,p.seconds);break;
   case 'S03':if(r===3)zone(a,q,q,4,28);break;
   case 'M11':case 'O11':if(r===3)zone(a,q,q,id==='M11'?5:4,p.radius);break;
   case 'D11':if(r===3)zone(a,q,q.departure,5,28);break;
   case 'D15':case 'O23':if(r===3)zone(a,q,q,1.8,Math.max(60,p.radius),{next:a.clock+1});break;
   case 'L1':grant(a,q,(r===1?.25:.35)+.04*skill('LP2'));break;
   case 'A1':grant(a,q,(r===1?1:1.5)+.4*skill('AP1'));break;
   case 'A2':
     grant(a,q,5);
     if(r>1&&/fire|burn/.test(a.dot?.status||'')){a.dot=null;credit(a,t.buffs.A2)}
     break;
   case 'A3':grant(a,q,(r===1?3:4)+.4*skill('AP1'));break;
   case 'A4':zone(a,q,q,r===1?4:5,p.radius);break;
   case 'N6':zone(a,q,q,r===1?3:4,p.radius,{toxic:q.ecos>0});break;
   case 'N7':zone(a,q,q,q.ecos>1?4:3,q.ecos>1?80:54,{silence:q.ecos===3});break;
   case 'M16':if(!q.ally&&r===3)grant(a,q,1,pos(q.departure));break;
   case 'M23':if(r===3)zone(a,q,q,4,p.radius,{hits:2});break;
   case 'M13':if(r===3)zone(a,q,q,4,p.radius);break;
   case 'M05':if(r===3)zone(a,q,q,2.4,p.radius,{next:a.clock+.7});break;
   case 'S20':case 'O05':case 'C13':case 'S11':if(r===3)zone(a,q,id==='S11'?q.departure||q.from:q,id==='S11'?1.5:3,p.radius);break;
   case 'D23':case 'S23':case 'L2':if(r===3)zone(a,q,q.from,.85,p.radius,{hits:id==='S23'?2:1});break;
   case 'C11':case 'O01':case 'O06':case 'S05':case 'S13':case 'S06':
     if(r===3&&!q.ally)grant(a,q,({C01:1,C11:1,S05:4,S06:7,S13:8})[id]||20);break;
   }
 }
 function areaTick(s,api,z,units){
   const a=s.adv;
   if(z.id==='A4'&&z.rank===3&&!z.cleansed&&api.distance(z,s)<=z.radius&&a.chillUntil>a.clock){
     a.chillUntil=0;z.cleansed=true;credit(a,z);
   }
   if(z.next>a.clock)return;
   if(z.id==='S10'){
     z.next=a.clock+4;
     if(z.budget>0&&s.village?.party?.length&&api.distance(z,s)<=z.radius){
       const n=Math.min(5,z.budget);z.budget-=n;state(a).shared=Math.min(20,(state(a).shared||0)+n);
     }
     return;
   }
   const near=units.filter(e=>api.distance(e,z)<=z.radius&&api.sight(s,z,e));
   if(z.id==='S03'&&near.length){
     z.until=0;pulse(s,api,z,z);
     for(const e of units)if(!stable(e)&&api.distance(z,e)<72&&api.sight(s,z,e)&&!api.resistStatus(s,e))e.distracted=a.clock+2;
     return;
   }
   if(z.id==='M11'||z.id==='O11'){
     z.follow??=near[0]?.id;
     const e=units.find(o=>o.id===z.follow);
     if(e&&!near.includes(e)&&api.distance(z,e)<z.radius+40&&api.sight(s,z,e)){
       z.until=0;
       zone(a,{...z,p:z},e,2,30,{id:z.id==='O11'?'pitchTrail':'toxicTrail',toxic:z.id==='M11'});
     }
     return;
   }
   if(z.mine&&near.length){z.until=0;pulse(s,api,z,z);for(const e of near)damage(s,api,z,e,z.power*.4,null,z);return}
   if(z.id==='M05'){z.next=a.clock+.8;for(const e of near)damage(s,api,z,e,z.power*.12,'burn',z);return}
   for(const e of near){
     if((z.seen??=[]).includes(e.id))continue;
     z.seen.push(e.id);
     if(z.id==='D11'&&!stable(e)&&!api.resistStatus(s,e)){e.distracted=a.clock+1;z.until=0;break}
     if(z.id==='D15')move(s,api,e,z,-28);
     if(z.id==='O23'&&!api.resistStatus(s,e)){e.slow=a.clock+2;pulse(s,api,z,e)}
     if(z.id==='N7'){
       if(z.silence&&!stable(e)&&!api.resistStatus(s,e)){e.pending=null;e.distracted=a.clock+.8}
       if(stable(e))api.hitPosture(a,e,z.power);
       credit(a,z);
     }
     if(z.id==='pitchTrail')e.pitchUntil=a.clock+3;
     if(z.toxic)damage(s,api,z,e,z.power*.2,'poison',z);
     if(z.id==='O05'||z.id==='J2')e.wetUntil=Math.max(e.wetUntil||0,a.clock+3);
     if(z.id==='S20'&&api.distance(e,z)>=z.radius*.7)damage(s,api,z,e,z.power*.25,null,z);
     if((z.id==='frost'||z.id==='C13')&&!api.resistStatus(s,e))e.slow=a.clock+2;
     if(z.id==='S11'&&!stable(e)&&!api.resistStatus(s,e))e.distracted=a.clock+.75;
   }
 }
 // Busca curta em células de 16 px, recalculada só quando o herói muda de posição.
 function beacon(s,api,t){
   const a=s.adv,f=a.visited?.[a.run+'-'+a.floor],grid=api.caveFloor;
   if(!grid||!f||a.beaconRank!==3||!(a.beaconUntil>a.clock))return;
   if(t.pathFrom&&(t.pathAt>a.clock||api.distance(t.pathFrom,s)<10))return;
   t.pathAt=a.clock+.45;t.pathFrom=pos(s);delete t.waypoint;
   const exit=grid.patamar('ascent');
   if(api.sight(s,s,exit))return;
   const queue=[{...pos(s),i:0,j:0}],seen=new Set([0]);
   for(let n=0;n<queue.length&&n<24000;n++){
     let p=queue[n];
     if(api.distance(p,exit)<32){
       while(p.prev&&p.prev.prev&&(!api.sight(s,s,p)||api.distance(p,s)>94))p=p.prev;
       t.waypoint=pos(p);return;
     }
     for(const [di,dj] of [[1,0],[0,1],[-1,0],[0,-1]]){
       const i=p.i+di,j=p.j+dj,k=i*512+j;
       if(seen.has(k))continue;
       seen.add(k);
       const x=s.x+i*16/api.w,y=s.y+j*16/api.h;
       if(grid.clear(x,y,f.nodes))queue.push({x,y,i,j,prev:p});
     }
   }
 }
 // A locomoção continua durante a recuperação do golpe. Familiares respeitam
 // o terreno, mas não usam o empurrão dos monstros contra o próprio herói.
 function escort(s,api,m,units,profile){
   const a=s.adv,dt=Math.max(0,Math.min(.25,a.clock-(m.updated??a.clock)));
   m.updated=a.clock;
   const guard=m.id==='J2';
   if(guard)Object.assign(m,pos(s));
   const gap=api.distance(m,s);
   if(gap>220)m.returning=true;
   if(gap<52)m.returning=false;
   const canHunt=e=>e.hp>0&&api.distance(s,e)<=(guard?profile.reach:190)&&api.sight(s,m,e)&&api.sight(s,s,e);
   let prey=m.target&&!m.returning&&units.find(e=>e.id===m.target&&e.hp>0);
   if(prey&&(api.distance(s,prey)>(guard?profile.reach:m.ordered?258:210)||!api.sight(s,m,prey)||!api.sight(s,s,prey)))prey=null;
   if(!prey&&!m.returning&&(!m.scan||a.clock>=m.scan||m.target)){
     m.scan=a.clock+.12;
     let best=Infinity;
     for(const e of units){
       if(!canHunt(e))continue;
       const score=api.distance(m,e)+api.distance(s,e)*.35;
       if(score<best){prey=e;best=score}
     }
   }
   m.target=prey?.id;
   const goal=prey||s,dist=api.distance(m,goal);
   const stop=prey?profile.reach:38;
   if(!guard&&dist>stop&&dt>0){
     const speed=prey?(m.id==='J3'?145:210):280;
     const f=Math.min(dist-stop+1,speed*dt)/dist;
     const floor=a.festivalMatch?.arena||a.visited[a.run+'-'+a.floor];
     const x=m.x+(goal.x-m.x)*f,y=m.y+(goal.y-m.y)*f;
     api.caveFloor.move(m,x,y,floor.nodes,units);
     m.facingRight=goal.x>=m.x;
     if(api.distance(m,goal)>dist-(dist*f)*.1)m.stuck=(m.stuck||0)+dt;
     else m.stuck=0;
     // Reunir a dupla se o herói passou por uma curva ou esquivou por um bloqueio.
     if(m.stuck>.55||gap>350){
       Object.assign(m,pos(s));m.stuck=0;m.target=null;m.returning=false;
       return null;
     }
   }else m.stuck=0;
   if(!prey||a.clock+1e-8<m.next||api.distance(m,prey)>profile.reach||!api.sight(s,m,prey))return null;
   m.lastStrike=a.clock;
   m.facingRight=prey.x>=m.x;
   m.next=a.clock+profile.interval;
   return prey;
 }
 function tick(s,api){
   const a=s.adv,t=a.rites;if(!t)return;
   if(a.dead||s.scene!=='cave'||t.floor!==a.floor||t.run!==a.run){delete a.rites;return}
   beacon(s,api,t);
   const current=s.village?.party?.[0];
   for(const [id,b] of Object.entries(t.buffs))if(!alive(a,b)||b.ally&&b.ally!==current){
     if(id==='A5'&&a.grimWard?.id==='A5'){a.barrier=a.spellBarrier?.points||0;delete a.grimWard}
     delete t.buffs[id];
   }
   if(!t.last||api.distance(s,t.last)>2){t.last=pos(s);t.still=a.clock}
   if(t.shades&&a.clock>=t.shades.at){
     const wave=t.shades;delete t.shades;
     const targets=api.foes(s).filter(e=>api.distance(e,wave)<118&&api.sight(s,wave,e)).sort((x,y)=>api.distance(x,wave)-api.distance(y,wave));
     for(let i=0;i<wave.n&&targets.length;i++){
       const foe=targets[i%targets.length];
       const from={x:foe.x+Math.cos(i*2.09)*25/api.w,y:foe.y+Math.sin(i*2.09)*25/api.h};
       pulse(s,api,{...wave,id:'N1'},foe,from);
       damage(s,api,wave,foe,wave.power*.35,null,wave);
       if(foe.hp<=0)targets.splice(i%targets.length,1);
     }
   }
   if(!t.zones.length&&!Object.keys(t.summons).length)return;
   const units=api.foes(s);
   t.zones=t.zones.filter(z=>alive(a,z)&&(!z.ally||z.ally===current));
   for(const z of t.zones)areaTick(s,api,z,units);
   for(const [key,m] of Object.entries(t.summons)){
     if(!alive(a,m)||m.ally&&m.ally!==current){
       if(m.id==='J2'&&m.rank===3&&!m.ally)zone(a,{...m,p:m},m,3,55);
       delete t.summons[key];continue;
     }
     const profile=familiars[m.id];
     m.hp??=profile.hp[m.rank-1];
     const e=escort(s,api,m,units,profile);
     if(!e)continue;
     damage(s,api,m,e,m.power*profile.ratio*(m.spec==='pack'&&m.ordered?1.20:1)*(m.hunt>a.clock?1.15:1),null,m);
     if(m.id==='J3'&&m.rank>1&&!m.slam){api.hitPosture(a,e,m.power*.65);m.slam=true}
     if(m.id==='J1'&&m.ordered&&m.rank===3)move(s,api,e,s,16);
     if(m.id==='J4'&&m.rank>1){
       const other=units.find(o=>o!==e&&o.hp>0&&api.distance(m,o)<100&&api.distance(s,o)<190&&api.sight(s,m,o));
       if(other)m.target=other.id;
       if(m.rank===3&&!m.trapped&&!stable(e)&&!api.resistStatus(s,e)){e.distracted=a.clock+1;m.trapped=true}
     }
     api.visual(s,'grimPulse',m,e,{art:catalog[m.id].action,code:m.id,rank:m.rank,ally:m.ally,familiarStrike:true});
   }
 }

 function incoming(s,api,amount,element,source){
   const a=s.adv,t=a.rites;if(!t||amount<=0)return amount;
   if(source&&t.shared>0&&s.village?.party?.length){
     const used=Math.min(t.shared,amount);amount-=used;t.shared-=used;if(!amount)return 0;
   }
   const foe=source&&api.foes(s).find(e=>e===source||e.id===source.id);
   if(source){
     for(const id of ['L1','A1','N4','C11']){
       const b=buff(a,id);if(!b)continue;
       delete t.buffs[id];credit(a,b);
       if(foe&&id!=='N4'){
         damage(s,api,b,foe,b.power*(b.rank===3?1.25:.8));
         pulse(s,api,b,foe,s);
         if(b.spec==='duelist')t.riposte=a.clock+4;
         if(!b.ally&&id==='L1')combo.prime(a,id,4,{target:foe.id});
         if(id==='A1'){
           if(b.rank===3&&b.until-a.clock>=1)api.hitPosture(a,foe,b.power);
           if(!b.ally)combo.prime(a,id,4,{target:foe.id});
         }
       }
       return 0;
     }
   }
   const mist=buff(a,'A2');
   if(mist&&/burn|fire/.test(element)){
     delete t.buffs.A2;credit(a,mist);amount*=.4;
     if(mist.rank===3)for(const e of api.foes(s))if(api.distance(e,s)<65&&api.sight(s,s,e))e.wetUntil=a.clock+4;
   }
   for(const z of t.zones)if(alive(a,z)){
     if(z.id==='A4'&&api.distance(z,s)<=z.radius){amount*=z.spec==='bastion'?.65:.75;credit(a,z);break}
     if(z.id==='N7'&&foe&&api.distance(z,foe)<=z.radius){amount*=.65;credit(a,z);break}
   }
   return Math.ceil(amount);
 }
 function harmFamiliar(s,api,m,amount,from,art){
   const a=s.adv,key=owner(m);
   if(!alive(a,m)||a.rites?.summons[key]!==m||!(amount>0))return;
   m.hp??=familiars[m.id].hp[m.rank-1];
   const loss=Math.min(m.hp,Math.ceil(amount));
   m.hp-=loss;m.hurtAt=a.clock;
   api.visual(s,'impact',from,m,{...art,amount:loss});
   if(!m.hp)delete a.rites.summons[key];
 }
 function shot(s,api,p,contact){
   const a=s.adv,t=a.rites;if(!t)return false;
   const foe=api.foes(s).find(e=>e.id===p.id);if(foe?.boss||p.boss||p.art?.includes('special'))return false;
   for(const z of t.zones){
     if(!alive(a,z)||api.distance(z,p)>z.radius)continue;
     if(z.id==='M13'&&!p.sigiled){p.sigiled=true;p.speed*=.55}
     if(z.id==='N6'&&!p.veiled){p.veiled=true;p.damage*=.6;credit(a,z)}
     if(z.hits>0){
       if(!--z.hits){
         z.until=0;
         if(z.id==='M23')for(const e of api.foes(s))if(api.distance(z,e)<z.radius)damage(s,api,z,e,z.power*.3,null,z);
       }
       api.visual(s,'deflect',p,p,{art:p.art});return true;
     }
   }
   if(!contact)return false;
   const b=buff(a,'A3')||Object.values(t.summons).find(v=>v.id==='J2'&&alive(a,v)&&v.hits>0);
   if(!b)return false;
   if(b.id==='A3'){
     if(foe&&b.rank===3)damage(s,api,b,foe,b.power);
     delete t.buffs.A3;
   }else b.hits--;
   if(!b.ally&&b.id==='J2')combo.prime(a,'J2',4,{});
   credit(a,b);api.visual(s,'deflect',p,s,{art:p.art});return true;
 }
 function afterHit(s,api,e,n,art){
   const a=s.adv,b=buff(a,'N5');
   if(e.hp<=0&&e.transferMark&&e.markedUntil>a.clock){
     const next=api.foes(s).find(o=>o!==e&&o.hp>0&&api.distance(o,e)<105&&api.sight(s,e,o));
     if(next){next.markedRank=3;next.markedUntil=e.markedUntil}
     delete e.transferMark;
   }
   if(!b||e.id!==b.target||b.remaining<=0||n<=0)return;
   const heal=Math.min(b.remaining,Math.ceil(n*.18));b.remaining-=heal;
   const before=s.hp,share=b.share&&s.village?.party?.length?Math.floor(heal/2):0;
   if(share)a.rites.shared=Math.min(20,(a.rites.shared||0)+share);
   api.healPlayer(s,heal-share,'drain');
   if(s.hp>before)credit(a,b);
 }
 function areaHeal(s,q,api,index){
   const a=s.adv,p=q.p,hp=s.hp,n=Math.ceil(p.heal/p.count),extra=n+hp-api.limits(s).hp;
   api.healPlayer(s,n,q.ally?'ally':'self');
   if(s.hp>hp)credit(a,q);
   if(p.spec==='priest'&&q.id==='A5'){
     const excess=Math.max(0,hp+api.healingReceived(s,n,'self')-api.limits(s).hp);
     q.surplus=(q.surplus||0)+excess;
     const old=a.barrier;
     api.grantBlessing(a,Math.floor(Math.min(q.surplus*.5,api.limits(s).hp*.15)));
     if(a.barrier>old){a.grimWard=token(q);grant(a,q,4)}
   }
   if(q.rank<3||index!==p.count-1)return;
   if(q.id==='S21'&&a.dot){a.dot=null;credit(a,q)}
   if(q.id==='A5'&&extra>0){
     const old=a.barrier;api.grantBlessing(a,Math.min(extra,Math.ceil(api.limits(s).hp*.12)));
     if(a.barrier>old){a.grimWard=token(q);grant(a,q,4)}
   }
 }
 function contact(s,q,api,e,index,units,point){
   const a=s.adv,t=state(a),{id,rank:r,p}=q,who=owner(q),hero=!q.ally;
   const near=(radius,except=e)=>units.filter(o=>o!==except&&o.hp>0&&api.distance(o,e)<=radius&&api.sight(s,o,e));
   const control=()=>!stable(e)&&!api.resistStatus(s,e);
   if(id==='N2'&&control()){
     e.distracted=a.clock+(r===1?1:1.5)+(hero?.2*rank(a,'NP2'):0);credit(a,q);
     const o=near(52).find(x=>!stable(x));if(r===3&&o&&!api.resistStatus(s,o))o.distracted=a.clock+.75;
   }
   if(id==='N5'){
     grant(a,q,4+(hero?rank(a,'NP3'):0),{target:e.id,remaining:Math.ceil(api.limits(s).hp*(r===1?.06:.08)),share:q.ecos>0});
   }
   if(id==='P1')api.hitPosture(a,e,p.power*(r>1?1:.7));
   if(id==='E1'){
     e.wetUntil=a.clock+3;move(s,api,e,q.from,index?-24:25);
   }
   if(id==='L3'){
     const flank=e.provokedUntil>a.clock||e.distracted>a.clock||e.shadowUntil>a.clock;
     if(r===3&&flank&&control()){e.pending=null;e.distracted=a.clock+.5;e.shadowUntil=0}
     else e.shadowUntil=a.clock+(r===1?3:5);
   }
   if(id==='L4'&&!q.ally){
     const d=api.distance(s,e)||1;
     api.dodgeOnFloor(s,{x:(e.x-s.x)*api.w/d,y:(e.y-s.y)*api.h/d},Math.min(d,55));
     if(r===3&&control())e.distracted=a.clock+1;
   }
   if(hero&&catalog[id].school==='light'&&(e.shadowUntil>a.clock||e.distracted>a.clock))t.flank=a.clock+3;
   if(r<3)return;
   const once=()=>{if(q.added)return false;q.added=true;return true};
   if(id==='M03'&&e.wetUntil>a.clock&&control())e.distracted=a.clock+1;
   if(id==='M08'&&e.wetUntil>a.clock)move(s,api,e,q.from,36);
   if(id==='M18'&&index===p.count-1&&once()){
     for(const o of near(130).filter(o=>o.wetUntil>a.clock&&api.distance(point,o)>p.radius).slice(0,2)){
       damage(s,api,q,o,p.power*.45,null,e);api.visual(s,'grimPulse',e,o,{art:catalog.M10.action,code:'chain',rank:r});
     }
   }
   if(id==='C21'&&index===1&&control())e.pending=null;
   if(hero&&id==='C01')grant(a,q,1);
   if(id==='O08'&&control())move(s,api,e,q.from,-48);
   if(id==='C16'){
     const d=api.distance(q.from,e)||1;
     if(!api.sight(s,e,{x:e.x+(e.x-q.from.x)*30/d,y:e.y+(e.y-q.from.y)*30/d}))api.hitPosture(a,e,p.power);
   }
   if(id==='C18'&&hero&&index===1&&q.impacts[e.id])grant(a,q,3);
   if(id==='D18'&&control())e.pending=null;
   if(id==='D13'&&control()){
     const d=api.distance(q.from,e)||1;
     if(!api.sight(s,e,{x:e.x+(e.x-q.from.x)*30/d,y:e.y+(e.y-q.from.y)*30/d}))e.distracted=a.clock+1;
   }
   if(id==='S08'&&e.distracted>a.clock)for(const o of near(68).filter(o=>!stable(o)).slice(0,2))if(!api.resistStatus(s,o))o.distracted=a.clock+1;
   if(id==='M01'&&e.periodic?.status_burn&&once()){
     const o=near(90).find(x=>!q.impacts[x.id]&&api.distance(point,x)>p.radius);
     if(o)damage(s,api,q,o,p.power*.3,'burn',e);
   }
   if(id==='O03'&&once())for(const o of units.filter(o=>api.distance(point,o)>p.radius&&api.distance(point,o)<=p.radius+36&&api.sight(s,point,o)))damage(s,api,q,o,p.power*.3,null,e);
   if(id==='D03'&&hero&&(e.postureStun>a.clock||e.recoverUntil>a.clock)&&once()){
     const arrow='item_ammo_arrow_wood';s.bag[arrow]=(s.bag[arrow]||0)+1;
   }
 }
 function finish(s,q,api,index,units,point,victims){
   const {id,p}=q,a=s.adv,last=victims.at(-1);
   if(id==='D08'&&victims.length>=3)api.hitPosture(a,last,p.power*2);
   if(id==='D21'&&last)for(const e of units)if(api.distance(last,e)<100)api.reveal(s,e);
   if(id==='O21'&&index===2&&!last)zone(a,q,point,3,p.radius,{mine:true});
   if(id==='C05'||id==='C10'||id==='C20'&&index===p.count-1){
     const axis=api.direction(s);
     for(const e of units){
       if(victims.includes(e)||api.distance(e,point)>p.radius+(id==='C20'?60:22)||!api.sight(s,point,e))continue;
       if(id==='C05')move(s,api,e,point,22);
       if(id==='C10')api.hitPosture(a,e,p.power*.6);
       if(id==='C20'&&((e.x-point.x)*api.w*axis.x+(e.y-point.y)*api.h*axis.y)>.85*api.distance(e,point))damage(s,api,q,e,p.power*.5,null,point);
     }
   }
 }
 function onDamage(s,q,api,e){
   const a=s.adv,t=state(a),who=owner(q);
   if((q.id==='N1'||q.id==='M11'&&(q.ally||rank(a,'N1')))&&!q.harvested){
     q.harvested=true;
     if(q.id==='N1'&&q.rank===3&&t.echoes[who]===3)api.healPlayer(s,Math.ceil((api.limits(s).hp-s.hp)*.04),q.ally?'ally':'self');
     t.echoes[who]=Math.min(3,(t.echoes[who]||0)+1);
   }
   if(q.id==='C15'&&!q.ally&&q.rank===3&&e.postureStun>a.clock)t.execution={target:e.id,until:a.clock+3};
   if(q.id==='N3'&&q.rank===3&&e.hp<=0&&!q.spread){
     const o=api.foes(s).find(o=>o.hp>0&&api.distance(o,e)<60&&api.sight(s,e,o));
     if(o){q.spread=true;damage(s,api,q,o,q.p.power*.18,'poison',e)}
   }
 }
 return {state,finish,block,canRepeat,repeat,cast,tick,contact,onDamage,incoming,harmFamiliar,shot,afterHit,areaHeal,buff,grant,damage,zone,move};
}
globalThis.EscolasRitos={create};
if(typeof module!=='undefined')module.exports=globalThis.EscolasRitos;
})();
