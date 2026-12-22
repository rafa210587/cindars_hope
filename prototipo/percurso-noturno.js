// Estado transitório por campanha. O relógio escolhe o destino, a sola decide
// quando avançar para o próximo trecho. Só a troca de mapas muda de coordenadas.
(()=>{
  'use strict';
  const R=globalThis.RotinasCidade||require('./rotinas-cidade.js');
  const H=globalThis.HabitantesAnimados||require('./habitantes-animados.js');
  const Q=globalThis.CaminhoQuartos||require('./caminho-quartos.js');
  const streets=()=>globalThis.CaminhoRuas||require('./caminho-ruas.js');
  const sessions=new WeakMap(),ids=Object.keys(R.profiles);
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const space=s=>s.scene==='interior'?s.house:s.scene;
  const sleep=p=>p.activity==='sleep';
  const clock=s=>s.day*24+s.hour;
  const copy=s=>({day:s.day,hour:s.hour,village:s.village});
  const ease=x=>x*x*(3-2*x);
  const scale=()=>globalThis.AvenidasCidade?.scale||1.75;
  function source(s,place,id,t,world){
    const state={...s,scene:place==='town'?'town':'interior',house:place};
    if(place==='town')return H.town(state,t).find(a=>a.key===id);
    const g=world.interiorGeo(state);
    return H.interior(state,t,g,(x,y)=>world.interiorClear(g,x*1536,y*1024),world.path).find(a=>a.key===id);
  }

  function itinerary(world,id,house,origin,destination,going,publicOnly=false){
    const geo=world.interiorGeo({house}),plan=Q.route(geo,id);
    if(!plan)return null;
    const {door,bed,points}=plan,outside=points.at(-4);
    const steps=[];
    function walk(place,path){
      for(const p of path)steps.push({place,kind:'walk',x:p.x,y:p.y});
    }
    function swing(place,leaf,opening){
      steps.push({kind:'swing',place,leaf,opening,seconds:.48});
    }
    // Tanto a folha da rua quanto a do quarto são independentes do comando do herói.
    function threshold(from,to,where){
      swing(from,where,true);
      steps.push({kind:'cross',place:from,seconds:.32,leaf:where});
      steps.push({kind:'arrive',place:to,...(to==='town'?streets().door(where):{x:768,y:world.interiorGeo({house:to}).frame.b}),seconds:.32,leaf:where});
      swing(to,where,false);
    }
    function publicWalk(place,a,b){
      const path=Q.publicRoute(world.interiorGeo({house:place}),a,b);
      if(!path.length)return false;
      walk(place,path);return true;
    }
    function outsideWalk(place,a,b){
      const path=streets().route(world,a,b);
      if(!path?.length)return false;
      walk(place,path);return true;
    }
    function streetTrip(from,to,a,b){
      if(from===to)return publicWalk(from,a,b);
      if(from!=='town'){
        if(!publicWalk(from,a,{x:768,y:world.interiorGeo({house:from}).frame.b}))return false;
        threshold(from,'town',from);
      }
      const start=from==='town'?a:streets().door(from),end=to==='town'?b:streets().door(to);
      if(!outsideWalk('town',start,end))return false;
      if(to!=='town'){
        threshold('town',to,to);
        return publicWalk(to,{x:768,y:world.interiorGeo({house:to}).frame.b},b);
      }
      return true;
    }
    function bedroom(reverse){
      const [before,center,after,feet]=points.slice(-4);
      if(reverse)walk(house,[feet,after]);
      swing(house,door,true);
      walk(house,[center,reverse?before:after]);
      swing(house,door,false);
      if(!reverse)walk(house,[feet]);
    }
    const settle={place:house,kind:'settle',seconds:1.12,feet:points.at(-1),bed};
    if(publicOnly){
      if(!streetTrip(origin.place,destination.place,origin,destination))return null;
    }else if(going){
      if(!streetTrip(origin.place,house,origin,outside))return null;
      bedroom(false);steps.push(settle);
    }else{
      steps.push(settle);bedroom(true);
      if(!streetTrip(house,destination.place,outside,destination))return null;
    }
    return {id,house,geo,door,bed,steps,going,publicOnly,place:origin.place,x:origin.x,y:origin.y,
      i:0,elapsed:0,distance:0,dx:0,dy:1,angle:0};
  }

  function next(j){j.i++;j.elapsed=0;}
  function advance(j,dt){
    const p=j.steps[j.i];
    j.moving=false;j.rest=undefined;j.fade=1;
    if(!p)return false;
    if(p.kind==='walk'){
      const d=distance(j,p);
      if(d<.05){next(j);return true;}
      const step=Math.min(d,dt*48/(j.place==='town'?scale():1));
      j.dx=(p.x-j.x)/d;j.dy=(p.y-j.y)/d;
      j.x+=j.dx*step;j.y+=j.dy*step;j.distance+=step;j.moving=step>0;
      return true;
    }
    j.elapsed=Math.min(p.seconds,j.elapsed+dt);
    const k=ease(j.elapsed/p.seconds);
    if(p.kind==='swing'){
      j.leaf=p.leaf;j.angle=p.opening?k:1-k;
      j.dx=0;j.dy=typeof p.leaf==='string'?(j.place==='town'?-1:1):(j.going?-1:1)*p.leaf.side;
    }else if(p.kind==='settle'){
      const u=j.rest=j.going?k:1-k;
      j.x=p.feet.x+5*u;j.y=p.feet.y+(p.bed.y-p.bed.height*.32-p.feet.y)*u;
      j.dx=0;j.dy=1;
    }else{
      if(p.kind==='arrive'){j.place=p.place;j.x=p.x;j.y=p.y;}
      j.fade=p.kind==='arrive'?k:1-k;
      j.moving=true;j.distance+=dt*24;
    }
    if(j.elapsed>=p.seconds)next(j);
    return true;
  }
  function pose(j,t){
    const a=H.body(j.id,'npc',j,j.place==='town'?49:55,t);
    a.journey=true;a.fade=j.fade;a.restAmount=j.rest;
    a.activity=j.rest!==undefined?'sleep':'commute';
    a.intent=j.publicOnly||j.going?'Voltando para casa.':'Começando o dia.';
    return a;
  }
  function snapshot(s){
    const plans=new Map();
    for(const id of ids){
      // Às 2h a campanha salta direto para 6h. Reservar as duas últimas horas
      // para a volta dos plantonistas antes do corte (48 s desde a meia-noite).
      const closing=R.night(id)&&s.hour<2;
      const destination=closing&&R.plan({...s,hour:2},id);
      // A volta à fazenda não percorre os corredores da hospedaria.
      plans.set(id,destination&&!destination.family?destination:R.presence(s,id));
    }
    return {state:copy(s),time:clock(s),plans};
  }
  function* warmShift(world,s,t){
    const morning={...copy(s),hour:10};
    for(const id of ids.filter(R.night)){
      const house=R.presence(s,id).place;
      if(!house?.startsWith('House_'))continue;
      yield* world.prepareRoomGrid(house);
      yield;
      const geo=world.interiorGeo({house});
      Q.route(geo,id);
      yield;
      const dest=source(morning,'town',id,t,world);
      if(dest)yield* streets().warm(world,streets().door(house),dest);
    }
  }
  function create(world){
    let preparedDay;
    function warm(s,t){
      if(s.hour<6||s.hour>=10||preparedDay===s.day||!world.prepareRoomGrid||!globalThis.requestIdleCallback)return;
      preparedDay=s.day;
      const work=warmShift(world,s,t);
      const step=deadline=>{
        if(s.day!==preparedDay||s.hour>=10||s.hour<6)return;
        const end=performance.now()+2;
        while(deadline.timeRemaining()>3&&performance.now()<end)if(work.next().done)return;
        requestIdleCallback(step);
      };
      requestIdleCallback(step);
    }
    let previous;
    const early=new Map();
    const active=new Map(),waiting=new Map(),observed=new Map(),offset=new Map();
    function schedule(s,t){
      if(previous?.time===clock(s))return;
      const now=snapshot(s),old=previous;previous=now;
      if(!old){
        // Ao carregar um save depois da meia-noite, retome a volta dos plantonistas.
        if(s.hour<2){
          previous=snapshot({...s,day:s.day-1,hour:23.99});
          schedule(s,t);
        }
        return;
      }
      const jump=now.time-old.time;
      if(jump<0||jump>1){
        for(const list of [active,waiting]){
          for(const [id,task] of list){
            if(jump<0||!task.going||!sleep(now.plans.get(id)))list.delete(id);
          }
        }
        observed.clear();offset.clear();
        // Ao voltar o relógio da prévia, a pose vem do novo horário.
        // Não iniciar o despertar dos moradores ao trocar a cena de teste.
        if(jump<0){early.clear();return;}
      }
      for(const [id,after] of now.plans){
        const before=old.plans.get(id);
        if(before.family||after.family){
          active.delete(id);waiting.delete(id);early.delete(id);observed.delete(id);
          continue;
        }
        if(!before.place||!after.place)continue;
        // Liora, Tibbet, Gurd e Hund entram no salão antes da hora de deitar.
        const publicOnly=jump>0&&jump<=1&&s.hour>=18&&before.place==='town'&&!sleep(after)
          &&after.place.startsWith('House_')&&after.place===R.plan({...s,hour:3},id).place;
        if(!publicOnly&&sleep(before)===sleep(after))continue;
        const going=sleep(after),house=going||publicOnly?after.place:before.place;
        // O salto forçado de 02h a 06h não tem quadros de jogo para percorrer.
        if(jump>1&&going)continue;
        const inFlight=active.get(id);
        const place=inFlight?.place||before.place;
        const start=observed.get(id)||(inFlight?pose(inFlight,t):source(old.state,place,id,t,world));
        if(!start)continue;
        active.delete(id);
        waiting.set(id,{id,house,going,publicOnly,start:{...start,place},after,state:now.state,t});
      }
    }
    function prepare(){
      const task=waiting.values().next().value;
      if(!task)return;
      const {id,house,going,start,after,state,t}=task;
      const end=going?null:source(state,after.place,id,t,world);
      const j=(going||end)&&itinerary(world,id,house,start,end&&{...end,place:after.place},going,task.publicOnly);
      waiting.delete(id);
      if(j){j.started=t;active.set(id,j);}
      else console.error('Percurso indisponível',id,house);
    }
    function update(s,t,dt,proposals){
      warm(s,t);schedule(s,t);prepare();
      if(s.hour>=2)early.clear();
      const place=space(s),output=proposals.filter(a=>!waiting.has(a.key)&&!active.has(a.key)&&!early.has(a.key));
      for(const a of early.values())if(a.place===place)output.push(a);
      for(const task of waiting.values())if(task.start.place===place)output.push({...task.start,moving:false});
      for(const [id,j] of active){
        if(!advance(j,dt)){
          if(!j.going)offset.set(id,j.started-t);
          active.delete(id);
          // Permanece no último apoio até a rotina comum reassumir no quadro seguinte.
          if(j.going&&R.night(id)&&s.hour<2){
            j.rest=1;
            const sleeping={...pose(j,t),place:j.place};
            early.set(id,sleeping);
            if(place===j.place)output.push(sleeping);
            continue;
          }
          const regular=proposals.find(a=>a.key===id);
          if(regular&&place===j.place)output.push({...regular,x:j.x,y:j.y});
          continue;
        }
        if(j.place===place)output.push(pose(j,t));
      }
      return output;
    }
    function commit(s,actors){
      observed.clear();
      for(const a of actors){
        if(a.kind!=='npc')continue;
        observed.set(a.key,a);
        const j=active.get(a.key);
        if(j&&j.place===space(s)&&a.journey){j.x=a.x;j.y=a.y;}
      }
    }
    function opening(leaf){
      let k=0;
      for(const j of active.values())if(j.leaf===leaf)k=Math.max(k,j.angle);
      return k;
    }
    return {update,commit,opening,active,waiting,offset};
  }
  function session(s,world){
    if(!sessions.has(s))sessions.set(s,create(world));
    return sessions.get(s);
  }
  const api={session,create,itinerary,advance,pose,opening:(s,leaf)=>sessions.get(s)?.opening(leaf)||0,
    localTime:(s,id,t)=>t+(sessions.get(s)?.offset.get(id)||0)};
  globalThis.PercursoNoturno=api;
  if(typeof module!=='undefined')module.exports=api;
})();
