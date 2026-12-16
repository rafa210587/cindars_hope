/* Intenções visuais por indivíduo. A produção e o cuidado pertencem à Aldeia. */
(()=>{
  'use strict';
  const memory=new WeakMap();
  const grazing=()=>globalThis.Pastagem||require('./pastagem.js');
  const profiles={
    cow:{height:51,speed:8,reach:38,actions:['graze','chew','graze','rest'],pause:3.6},
    sheep:{height:40,speed:12,reach:24,actions:['graze','look','rest','graze'],pause:2.4},
    goat:{height:44,speed:18,reach:46,actions:['sniff','hop','graze','look'],pause:1.6},
    chicken:{height:30,speed:21,reach:12,actions:['peck','peck','flap','look'],pause:1.05},
    duck:{height:31,speed:14,reach:13,actions:['peck','splash','flap','look'],pause:1.75},
    rabbit:{height:25,speed:20,reach:14,actions:['sniff','hop','rest','look'],pause:1.4},
    pig:{height:43,speed:10,reach:32,actions:['sniff','dig','chew','rest'],pause:2.5}
  };
  const inCoop=k=>k==='chicken'||k==='duck'||k==='rabbit';
  function lunarMood(s){
    if(s.hour>=6&&s.hour<17)return '';
    const day=s.hour<6?s.day-1:s.day;
    const moon=globalThis.CicloLunar?.event(day);
    if(moon==='alihana')return 'serene';
    if(moon!=='nyx')return '';
    const kind=globalThis.NoitesNyx?.omen(s,day);
    return kind==='raid'||kind==='rare'?'alert':'';
  }
  function returnHome(b,key,mood,t){
    const bird=inCoop(key);
    // Aves junto à rampa, animais maiores junto à saída leste do pasto.
    b.tx=bird?487+b.slot%4*14:358-Math.floor(b.slot/4)*34;
    b.ty=bird?715+Math.floor(b.slot/4)*9:612+b.slot%4*18;
    b.follow=false;b.action=mood==='alert'?'look':'rest';
    if(Math.abs(b.tx-b.x)>1)b.dx=b.tx>b.x?1:-1;
    b.until=Infinity;
    b.arrive=t+Math.hypot(b.tx-b.x,b.ty-b.y)/(profiles[key].speed*1.6);
  }
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  const bounds={chicken:[489,525,715,734],pasture:[199,369,607,673]};
  function seed(id){
    let h=7;
    for(const c of id)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
    return h;
  }
  function pick(brain){
    brain.rng=(Math.imul(brain.rng,1664525)+1013904223)>>>0;
    return brain.rng/4294967296;
  }
  function start(id,key,i,t,crowded){
    const bird=inCoop(key),h=seed(id);
    const x=crowded?(bird?486+i%4*15:210+i%4*48):bird?493+i%2*29:223+i%3*66;
    const y=crowded?(bird?716+Math.floor(i/4)*9:609+Math.floor(i/4)*20):bird?716+Math.floor(i/2)*17:627+Math.floor(i/3)*39;
    return {x,y,tx:x,ty:y,dx:i%2?-1:1,action:'idle',until:t+(h%19)*.08,last:t,
      rng:h,index:h%4,phase:(h%701)*.017,attention:0,distance:0};
  }
  function decide(b,key,pet,s,others,t,birds){
    const profile=profiles[key],bird=inCoop(key);
    let [l,r,top,bottom]=bird?bounds.chicken:bounds.pasture;
    // Distribui as aves pelos lados do terreiro antes de escolher onde ciscar.
    if(bird&&birds>4){
      const x=486+b.slot%4*15,y=716+Math.floor(b.slot/4)*9;
      l=x-4;r=x+4;top=y-1;bottom=y+1;
    }else if(bird&&birds>1){
      if(b.slot%2)l=516;else r=499;
      if(birds>2){
        if(b.slot<2)bottom=718;else top=732;
      }
    }
    const hungry=pet.fed!==s.day&&!grazing().covered(s,b.id);
    const px=s.x*1500,py=s.y*1000;
    const close=Math.hypot(b.x-px,b.y-py)<(bird?32:54);
    const wet=['Chuva','Tempestade'].includes(s.village.weather);
    const trait=pet.temperament==='curioso'?1.2:pet.temperament==='tímido'?.8:pet.temperament==='calmo'?.9:1;
    let x=b.x+(pick(b)*2-1)*profile.reach*trait,y=b.y+(pick(b)*2-1)*profile.reach*.58*trait;
    let action=profile.actions[b.index++%4],duration=profile.pause*(.75+pick(b)*.55);
    duration*=2-trait;
    b.follow=false;
    if(s.village.husbandry?.ringDay===s.day&&pet.affection>=40&&b.rang!==s.day){
      b.rang=s.day;x=bird?505:360;y=bird?734:645;
      b.follow=true;action='look';duration=6;
    }else if(close&&t>=b.attention){
      b.attention=t+7;
      b.dx=px<b.x?-1:1;
      x=b.x;y=b.y;action=key==='goat'||key==='pig'||key==='rabbit'?'sniff':bird?'flap':'look';duration=1.35;
      if(hungry&&s.bag?.item_animal_feed>=grazing().rations(b.id)&&pet.bond>0){
        x=px-b.dx*(bird?14:26);y=py+7;b.follow=true;
      }
    }else if(key==='duck'&&action==='splash'){
      x=519;y=729;
    }else if(wet&&b.index%2===0){
      y=top+5;action=bird&&key!=='rabbit'?'flap':'rest';
    }else if(key==='cow'&&s.hour>=12&&b.waterDay!==s.day){
      // Lado de dentro da cerca, junto à tina no limite sul do pasto.
      b.waterDay=s.day;x=342;y=673;action='drink';
    }else if(key==='sheep'){
      let nearest,dist=Infinity;
      for(const other of others)if(other!==b){
        const d=Math.hypot(b.x-other.x,b.y-other.y);
        if(d<dist){dist=d;nearest=other;}
      }
      if(dist>38&&nearest){
        x=nearest.x+(b.x-nearest.x)*34/dist;y=nearest.y+(b.y-nearest.y)*34/dist;
        action='graze';b.follow=true;
      }
    }else if(hungry&&key==='cow'&&action==='rest')action='graze';
    else if(key==='goat'&&pet.growing>0&&action==='look')action='hop';
    else if(bird&&hungry&&action==='look')action='peck';
    b.tx=clamp(x,l,r);b.ty=clamp(y,top,bottom);
    if(Math.abs(b.tx-b.x)>1)b.dx=b.tx>b.x?1:-1;
    b.action=action;
    b.arrive=t+Math.hypot(b.x-b.tx,b.y-b.ty)/profile.speed;
    b.until=b.arrive+duration;
  }
  // Não retira a cerca sob patas nem corta o caminho de volta de um animal.
  function occupied(s,x,y){
    if(s.hour>=18||s.hour<6||s.village.weather==='Tempestade')return false;
    for(const pet of Object.values(s.village.herd)){
      const b=memory.get(pet);
      if(!b)continue;
      const near=p=>Math.abs(p.x-x)<=16&&p.y>=y-12&&p.y<=y+(y===528?36:12);
      if(near(b)||near({x:b.tx,y:b.ty})||b.trip?.some(near))return true;
    }
    return false;
  }
  function pastureWalk(b,s,t,profile){
    if(!b.trip?.length){
      if(t<(b.nextTrip||0))return false;
      const path=grazing().route(s,b.id,b.slot+(b.trips||0));
      if(!path.length)return false;
      b.trips=(b.trips||0)+1;
      b.trip=[...path,...path.slice(0,-1).reverse()];
      b.stop=path.length-1;
      b.follow=false;
    }
    const p=b.trip.shift();
    b.tx=p.x;b.ty=p.y;
    if(Math.abs(b.tx-b.x)>1)b.dx=b.tx>b.x?1:-1;
    b.action=b.trip.length===b.stop?'graze':'look';
    b.arrive=t+Math.hypot(b.x-b.tx,b.y-b.ty)/profile.speed;
    b.until=b.arrive+(b.action==='graze'?profile.pause:0);
    if(!b.trip.length)b.nextTrip=b.until+12+b.slot;
    return true;
  }
  function field(s,t,body){
    const herd=s.village?.herd||{},entries=[],flock=[];
    const mood=lunarMood(s);
    const coop=Object.keys(herd).filter(id=>inCoop(id.slice(7).split('#')[0])).length;
    const barn=Object.keys(herd).length-coop;
    let birds=0,large=0;
    for(const [id,pet] of Object.entries(herd)){
      const key=id.slice(7).split('#')[0],profile=profiles[key];
      if(!profile||!pet)continue;
      const i=inCoop(key)?birds++:large++;
      const crowded=inCoop(key)?coop>4:barn>6;
      let b=memory.get(pet);
      if(!b||t<b.last||crowded!==b.crowded||(s.village.paddock&&s.day!==b.day)){
        b=start(id,key,i,t,crowded);b.crowded=crowded;b.day=s.day;memory.set(pet,b);
      }
      b.id=id;b.slot=i;entries.push({id,pet,key,profile,b});
      if(key==='sheep')flock.push(b);
    }
    return entries.map(({id,pet,key,profile,b})=>{
      const dt=clamp(t-b.last,0,.25);b.last=t;
      if((b.mood||'')!==mood){
        b.mood=mood;b.until=t;
        // Percorrer a volta do trajeto simétrico, sem cortar as cercas do pasto ampliado.
        if(mood==='alert'&&b.trip?.length>b.stop)b.trip=b.trip.slice(2*(b.trip.length-b.stop));
      }
      if(t>=b.until&&(!b.trip?.length||Math.hypot(b.tx-b.x,b.ty-b.y)<.01)){
        if(mood==='alert'&&!b.trip?.length)returnHome(b,key,mood,t);
        else if(mood==='serene'&&!b.trip?.length){
          b.tx=b.x;b.ty=b.y;b.follow=false;b.action='rest';b.until=Infinity;b.arrive=t;
        }else if(inCoop(key)||key==='pig'||!s.village.paddock||!pastureWalk(b,s,t,profile)){
          decide(b,key,pet,s,flock,t,birds);
          const bird=inCoop(key);
          const reserved=entries.some(e=>e.b!==b&&Math.hypot((e.b.tx-b.tx)/(bird?14:32),(e.b.ty-b.ty)/(bird?9:17))<1);
          if(reserved){b.tx=b.x;b.ty=b.y;b.until=t+profile.pause;}
        }
      }
      const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy);
      const step=Math.min(d,dt*profile.speed*(mood==='alert'?1.6:1));
      if(d){b.x+=dx*step/d;b.y+=dy*step/d;b.distance+=step;}
      const moving=d>step+.01,young=pet.growing>0;
      const pose={x:b.x*1536/1500,y:b.y*1024/1000,dx:b.dx,dy:0,moving,distance:b.distance,
        leg:1,sinceStop:Math.max(0,t-(b.arrive??t)),untilMove:b.until-t};
      const height=Math.round(profile.height*(young ? .72 : 1)*(b.crowded?(inCoop(key)?.64:.83):inCoop(key)&&birds>2?.85:1));
      // Raios na escala lógica do mapa, antes do zoom. O corpo cede espaço
      // ao jogador mesmo quando o alvo de pastejo fica atrás de outro animal.
      const bird=inCoop(key),rx=height*(bird?.27:.40),ry=height*(bird?.17:.21);
      return {...body(key,'animal',pose,height,t+b.phase),rx,ry,bodyId:id,dx:!moving&&b.action==='drink'?1:b.dx,young,
        uid:pet.uid,focused:!!pet.uid&&s.village.husbandry?.focus===pet.uid,affection:pet.affection,tired:pet.tired,
        wool:key==='sheep'?(pet.stock?2:Math.min(2,pet.days||0)):undefined,
        lunarMood:mood,behavior:moving?(b.follow?'follow':'walk'):b.action};
    });
  }
  function shelter(a,s,x,y,dx,pair){
    const pet=s.village.herd[a.bodyId],late=s.hour>=21||s.hour<6;
    const phase=a.clock%8;
    let behavior='sleep';
    if(!late){
      if(a.lunarMood==='alert')behavior=phase<5?'look':'rest';
      else if(a.lunarMood==='serene')behavior=phase<3?'rest':'sleep';
      else if(pet?.fed!==s.day&&phase<2)behavior=a.key==='chicken'?'peck':a.key==='cow'?'chew':'sniff';
      else if(phase<5)behavior=a.key==='cow'?'chew':a.key==='sheep'?'rest':'look';
      else behavior='rest';
    }
    return {...a,x,y,dx,rx:undefined,ry:undefined,behavior,activity:'sleep',moving:false,frame:17,flip:dx<0,
      height:Math.round(a.height*(inCoop(a.key)?1.48:pair ? .89 : 1.32))};
  }
  const api={field,shelter,occupied};
  globalThis.Rebanho=api;
  if(typeof module!=='undefined')module.exports=api;
})();
