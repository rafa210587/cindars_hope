/* Marcha e pausas dos habitantes de Vaalara. O eixo Y do Canvas cresce para baixo. */
(() => {
  'use strict';
  const W=1536,H=1024;
  const ids=new Set(['alaric','brumdar','corvus','dagna','eiran','gruta','gurd','hess','hund','liora','maelor','mara','mella','mirela','nimble','orlan','ozzra','pip','renko','sael','savra','sylveth','thalindra','tibbet','tovin','vaalara_wanderer_01','velorin','yael','zrix','nymiriano'].map(id=>'npc_'+id));
  const idleColumn=new Map([...ids].map((key,i)=>[key,i]));
  const rebanho=globalThis.Rebanho||(typeof require==="function"?require("./rebanho.js"):null);
  const urban={
    npc_eiran:[[.349,.519],[.359,.505],[.369,.476],[.351,.509]],
    npc_renko:[[.2538,.497],[.2458,.529],[.2738,.53],[.2588,.515]],
    npc_tovin:[[.459,.714],[.478,.724],[599/1250,596/833],[.468,.713]],
    npc_pip:[[.373,.714],[.394,.716],[.386,.72],[.375,.717]],
    npc_alaric:[[.501,.834],[.51,.829],[.513,.819],[.501,.812]],
    npc_dagna:[[.754,.542],[.782,.54],[.776,.544],[.758,.542]],
    npc_mella:[[.3448,.5242],[.3278,.5332],[.3398,.5272],[.3548,.5192]],
    npc_maelor:[[.459,.349],[.476,.344],[.489,.338],[.473,.347]],
    npc_yael:[[.2618,.4402],[.2588,.4122],[.2558,.3952],[.2628,.4252]],
    npc_gurd:[[.411,.709],[.427,.715],[.416,.716],[.40,.714]],
    npc_hund:[[.356,.4854],[.366,.4714],[.372,.458],[.36,.4824]],
    npc_zrix:[[.499,.818],[.499,.797],[.503,.774],[.502,.81]],
    npc_liora:[[.414,.397],[.409,.383],[.41,.353],[.414,.381]],
    npc_tibbet:[[.803,.712],[.823,.711],[.84,.713],[.818,.715]],
    npc_sael:[[173/1250,583/833],[195/1250,595/833],[213/1250,605/833],[195/1250,595/833]],
    npc_sylveth:[[.2618,.493],[.2578,.455],[.2588,.438],[.2618,.473]],
    npc_savra:[[864/1250,442/833],[830/1250,442/833],[812/1250,439/833],[845/1250,441/833]],
    npc_velorin:[[.51,.708],[.533,.718],[.554,.714],[.527,.72]],
    npc_vaalara_wanderer_01:[[.624,.315],[.655,.312],[.684,.31],[.648,.312]]
  };
  const herdSpecs={cow:[.5,.09,.40,.22,.65],goat:[.6,.096,.40,.22,.65],sheep:[.6,.096,.40,.22,.65],chicken:[.7,.11,.40,.18,.60],
    duck:[.62,.12,.5,.23,.61],rabbit:[.55,.14,.35,.22,.53],pig:[.54,.10,.47,.24,.77]};
  const rowBySector=[2,1,0,1,2,4,3,4],flipBySector=[false,true,false,false,true,false,false,true];
  // Algumas folhas foram desenhadas de perfil esquerdo ou com a diagonal de costas invertida.
  const leftProfile=new Set('nymiriano brumdar dagna hess mirela orlan ozzra pip sael savra tovin'.split(' '));
  const rightRear=new Set('brumdar dagna hess mara mirela orlan ozzra pip sael savra tovin'.split(' '));
  function gait(key,sector,distance){
    const row=rowBySector[sector],id=key.slice(4);
    const reverse=row===2?leftProfile.has(id):row===4&&rightRear.has(id);
    const phase=Math.floor((distance%20)*.75);
    return {frame:row*5+Math.floor(phase/3),flip:flipBySector[sector]!==reverse,phase,sector,stepFrame:Math.floor(distance%20)};
  }
  const caches=new Map();
  const routines=globalThis.RotinasCidade||(typeof require==='function'?require('./rotinas-cidade.js'):null);
  const clerks=globalThis.TrajetoAtendentes||(typeof require==='function'?require('./trajeto-atendentes.js'):null);
  function occupancy(s,id){return routines.presence(s,id)?.place||null;}
  // Referência do protagonista em mundo.js. A profissão ou a visita não muda a estatura.
  // Atlas 96, área pintada ~81%. tools/aseprite/RACE_TRAITS_REFERENCE.md
  const alturas={
    npc_gruta:60,npc_hess:60,npc_savra:60,npc_zrix:60,
    npc_gurd:55,npc_hund:55,npc_brumdar:40,npc_dagna:40,
    npc_vaalara_wanderer_01:35,npc_pip:35,npc_nimble:35,npc_renko:35,npc_ozzra:35,npc_tibbet:35,npc_tovin:35,
    npc_alaric:54,npc_mirela:53,npc_orlan:53,npc_mella:52,npc_mara:51
  };
  function porte(id,scene){
    return (alturas[id]??50)*(scene==='interior'?52/42:1);
  }
  function residentBody(id,pose,scene,t,plan){
    const actor=body(id,'npc',pose,porte(id,scene),t);
    actor.activity=plan.activity;actor.intent=plan.intent;
    if(scene==='town'&&globalThis.PracaBrasa?.paths[plan.route])actor.squareRoute=plan.route;
    return actor;
  }
  function worldRoute(points){return points.map(([x,y])=>[x*W,y*H]);}
  function build(points,speed,waits){
    const legs=[];
    let end=0;
    for(let i=0;i<points.length;i++){
      const from=points[i],to=points[(i+1)%points.length];
      const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy);
      if(!length)continue;
      const duration=length/speed,wait=waits[i%waits.length];
      legs.push({from,to,dx:dx/length,dy:dy/length,length,start:end,stop:end+duration,end:end+duration+wait});
      end+=duration+wait;
    }
    return {legs,end};
  }
  function travel(path,t){
    const clock=((t%path.end)+path.end)%path.end,leg=path.legs.find(l=>clock<l.end)||path.legs.at(-1);
    const moving=clock<leg.stop,portion=moving?(clock-leg.start)/(leg.stop-leg.start):1;
    return {x:leg.from[0]+leg.dx*leg.length*portion,y:leg.from[1]+leg.dy*leg.length*portion,
      dx:leg.dx,dy:leg.dy,moving,distance:leg.length*portion,sinceStop:Math.max(0,clock-leg.stop),
      untilMove:moving?0:leg.end-clock,leg:path.legs.indexOf(leg)};
  }
  function route(key,points,speed,waits){
    if(!caches.has(key))caches.set(key,build(points,speed,waits));
    return caches.get(key);
  }
  function body(key,kind,p,height,clock){
    const sector=(Math.round(Math.atan2(p.dy,p.dx)/(Math.PI/4))+8)%8;
    let frame,flip=false,cell,cols,phase,stepFrame;
    if(kind==='npc'){
      // Cinco linhas do NpcWalkAnimator. Coluna 0 é a pose de espera da última direção.
      cell=96;cols=5;
      ({frame,flip,phase,stepFrame}=gait(key,sector,p.moving?p.distance||0:0));
    }else if(kind==='cat'){
      cell=48;cols=18;
      const row=[2,1,0,1,2,3,4,3][sector];
      flip=sector===3||sector===4||sector===5;
      let pose;
      if(p.moving)pose=Math.floor(p.distance/1.6)%8;
      else if(p.untilMove<.32)pose=14+Math.min(3,Math.floor((.32-p.untilMove)/.08));
      else if(p.sinceStop<.36)pose=8+Math.min(2,Math.floor(p.sinceStop/.12));
      else pose=[10,11,12,13,11,10][Math.floor((p.sinceStop-.36)*4)%6];
      frame=row*cols+pose;
    }else{
      cell=['chicken','duck','rabbit'].includes(key)?32:48;cols=19;
      const profile=herdSpecs[key],side=Math.abs(p.dx)>.70;
      const stride=side?10:p.dy<0?6:2;
      flip=side&&p.dx<0;
      if(p.moving)frame=stride+Math.floor(p.distance/(profile[1]*32))%4;
      else if(p.sinceStop<.25||p.untilMove<.22)frame=stride;
      else if(p.leg===1||p.leg===3){
        // Pastar e repousar são poses laterais. Conservam o lado da aproximação.
        flip=p.dx<0;
        const graze=p.leg===1;
        frame=(graze?14:17)+Math.floor((p.sinceStop-.25)/profile[graze?3:4])%(graze?3:2);
      }else frame=side||p.dy<0?stride:Math.floor(p.sinceStop/profile[2])%2;
    }
    const breath=kind==='npc'&&!p.moving?(clock+(idleColumn.get(key)||0)*.31)%2.2:0;
    const idle=breath<1?0:breath<1.37?1:breath<1.80?2:1;
    return {x:p.x,y:p.y,height,inhabitant:true,key,kind,frame,cols,cell,flip,phase,sector,stepFrame,moving:p.moving,idle,clock,
      sinceStop:p.sinceStop,untilMove:p.untilMove};
  }
  // Índice da tira de objetos, segundos por gesto, inclinação do tronco e alcance do braço.
  const gestures={
    guard:[0,3.3,-2,3],examine:[1,2.7,5,-6],tend:[2,2.0,7,4],cook:[3,1.65,3,3],
    craft:[4,1.25,6,-7],read:[5,3.4,3,-3],trade:[6,2.15,3,4],listen:[7,3.1,-2,-4],
    play:[8,1.4,2,-3],fish:[9,2.85,-3,4],pray:[10,3.2,5,-3],deliver:[11,2.3,3,3],
    sleep:[12,4.2,2,0],greet:[13,1.8,-2,-9]
  };
  const personalItems={
    npc_tibbet:{tend:14,pray:14},npc_eiran:{tend:15},npc_dagna:{examine:16},npc_brumdar:{examine:16},
    npc_hess:{tend:17,craft:17},npc_mirela:{craft:18},npc_ozzra:{examine:19,craft:19},
    npc_mella:{trade:20},npc_pip:{deliver:21,read:21},npc_nimble:{craft:22},npc_sael:{craft:23}
  };
  function workPose(actor){
    const g=gestures[actor.activity];if(actor.moving||actor.kind!=='npc'||!g)return null;
    const phase=Number.isFinite(actor.sinceStop)?(actor.sinceStop/g[1])%1:
      ((actor.clock||0)/g[1]+(idleColumn.get(actor.key)||0)*.217)%1;
    const frame=Math.min(5,Math.floor(phase*6));
    const hammer=[.13,.42,1,.18,.03,.05,.13],u=phase*6-frame;
    const contact=actor.activity==='craft'?hammer[frame]+(hammer[frame+1]-hammer[frame])*u:(1-Math.cos(phase*Math.PI*2))/2;
    return {row:personalItems[actor.key]?.[actor.activity]??g[0],frame,bend:g[2]*contact,reach:g[3]*contact,contact};
  }
  const poses=new Map();
  function skeleton(sector,action,frame){
    if(typeof Piloto==='undefined')return null;
    const key=sector*64+(action==='walk'?12:0)+frame;
    if(!poses.has(key))poses.set(key,Piloto.pose({
      dir:Piloto.dirs[sector],action,id:'weapon_sword_iron',carry:'back',inHand:false
    },frame));
    return poses.get(key);
  }
  function draw(ctx,actor,load){
    const {key,kind,x,y,flip,height,frame,cols,cell}=actor;
    if(kind==='animal'&&actor.behavior&&globalThis.ArteRebanho){
      ArteRebanho.draw(ctx,actor);return true;
    }

    const sheet=load('arte/habitantes/'+key+'.png');if(!sheet)return false;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    if(kind==='npc'){
      ElencoArticulado.draw(ctx,actor,workPose(actor),sheet,load);
    }else{
      if(flip)ctx.scale(-1,1);
      const pivot=kind==='cat'?35.5:cell-2;
      ctx.drawImage(sheet,frame%cols*cell,Math.floor(frame/cols)*cell,cell,cell,
        -Math.round(height/2),-Math.round(height*pivot/cell),height,height);
    }
    ctx.restore();return true;
  }
  function farm(s,t,escala=globalThis.FazendaVisual?.escala||1){
    const actors=[];
    function percurso(key,points,speed,waits,clock){
      const path=route('farm/'+escala+'/'+key,points,speed/escala,waits);
      const pose=travel(path,clock);
      pose.distance*=escala;
      return pose;
    }
    actors.push(...rebanho.field(s,t,body));
    const visitor=s.village?.visitor;
    if(ids.has(visitor)&&occupancy(s,visitor)==='farm'&&!routines.plan(s,visitor).family){
      const pose=percurso('visit',worldRoute([[.622,.34],[.605,.345],[.59,.34],[.608,.34]]),22,[4,2.8,1.6,2],t);
      actors.push(residentBody(visitor,pose,'farm',t,routines.plan(s,visitor)));
    }
    return actors;
  }
  const alleyClocks=new WeakMap();
  function beforeOpening(s,t,path){
    const owner=s.village||s;
    let tick=alleyClocks.get(owner);
    if(!tick||tick.day!==s.day||tick.hour!==s.hour||t<tick.t){
      tick={day:s.day,hour:s.hour,t};alleyClocks.set(owner,tick);
    }
    // O jogo soma dez minutos a cada quatro segundos. Preenche somente o intervalo entre dois ticks.
    const hour=s.hour+Math.min(4,Math.max(0,t-tick.t))/24;
    const progress=Math.max(0,Math.min(1,hour-8));
    return Math.min(path.end-.00001,progress*path.end);
  }
  function town(s,t){
    const actors=[];
    const meeting=globalThis.EncontrosMoradores?.active(s);
    if(meeting?.route){
      // Os extremos do trecho já percorrido pelo anfitrião deixam os dois frente a frente.
      const [a,b]=globalThis.PracaBrasa?.paths[meeting.route]||worldRoute(urban[meeting.route]);
      meeting.present.forEach((id,i)=>{
        const [x,y]=i?b:a,[tx,ty]=i?a:b;
        actors.push(residentBody(id,{x,y,dx:tx-x,dy:ty-y,moving:false},'town',t,routines.plan(s,id)));
      });
    }
    Object.entries(urban).forEach(([id,coords],i)=>{
      const plan=routines.presence(s,id);if(plan.place!=='town')return;
      if(plan.meeting)return;
      if(plan.route==='festival'){
        const pose={x:318/1250*W,y:380/833*H,dx:0,dy:1,moving:false,distance:0,sinceStop:t,untilMove:Infinity,leg:0};
        actors.push(residentBody(id,pose,'town',t,plan));return;
      }
      const alley=plan.route==='renko_fundos'&&globalThis.EnderecosCidade?.pathBehindRenko;
      const walkingWith=!!routines.profiles[plan.route]&&plan.route!==id,leader=walkingWith?routines.profiles[plan.route]:plan;
      const square=globalThis.PracaBrasa?.paths[plan.route];
      const path=route(square?id+'/'+plan.route:alley?'renko_fundos':walkingWith?plan.route:id,square||worldRoute(alley||urban[plan.route]||coords),leader.speed/(globalThis.AvenidasCidade?.scale??1),alley?alley.map((_,i)=>i===Math.floor(alley.length/2)-1?1.6:0):[1,.85,1.3,1.1].map(n=>n*leader.pause));
      const local=globalThis.PercursoNoturno?.localTime(s,id,t)??t;
      const clock=alley?beforeOpening(s,t,path):local+(walkingWith?Object.keys(urban).indexOf(plan.route)*1.73-.85:i*1.73);
      actors.push(residentBody(id,travel(path,clock),'town',t,plan));
      if(id==='npc_eiran'){
        const p=travel(path,clock-.36);p.x+=17;p.y+=7;
        actors.push(body('gato','cat',p,29,t));
      }
    });
    return actors;
  }
  function roomPath(house,i,geom,allowed){
    const key='interior/'+house+'/'+i;
    if(caches.has(key))return caches.get(key);
    const rooms=geom.layout.rooms,prefer=rooms.filter(([name])=>!/bedroom|guest|bath|pantry|stock/.test(name));
    const pool=prefer.length?prefer:rooms;
    const [,x,y,w,h]=pool[i%pool.length];
    // Test the entire short segment so a chair or wall cannot split a gait mid-stride.
    let chosen;
    for(const v of [.44,.28,.66,.18,.78])for(const u of [.5,.33,.65,.16,.79]){
      const cx=geom.X(x+u*w),cy=geom.Y(y+v*h),reach=Math.min(33,w*11),offset=i%2?8:-6;
      const a=[cx-reach/2,cy],b=[cx+reach/2,cy+offset];
      if(!chosen&&Array.from({length:11},(_,k)=>allowed((a[0]+(b[0]-a[0])*k/10)/W,(a[1]+(b[1]-a[1])*k/10)/H)).every(Boolean))chosen=[a,b];
    }
    if(!chosen)chosen=[[W*.50,H*.69],[W*.512,H*.692]];
    return route(key,chosen,18,[3.5+i*.55,2.4]);
  }
  function interior(s,t,geom,allowed,nav=globalThis.Mundo?.path){
    const people=routines.peopleAt(s,s.house);
    const actors=[];
    people.forEach((id,i)=>{
      const plan=routines.plan(s,id);let p;
      const counter=routines.open(s,id)&&geom.furniture?.find(f=>f.name==='counter_'+id||
        (id==='npc_sael'&&s.house==='House_Fishery'&&f.name==='cleaning_table'));
      const bed=plan.activity==='sleep'&&geom.furniture?.find(f=>f.name==='bed_'+id);
      const bench=plan.activity!=='sleep'&&plan.anchor&&geom.furniture?.find(f=>f.name===plan.anchor);
      const post=geom.servicePosts?.[id];
      if(post&&plan.stage)p=clerks.resolve(s,t,id,post,plan.stage,plan.speed*1.65,allowed,nav);
      if(!p&&bench&&!(id==='npc_sael'&&counter&&plan.activity==='trade')){
        const shift=(bench.support?.depth||12)+10;
        for(const [dx,dy] of [[0,shift],[-22,shift],[22,shift],[0,-shift],[-28,0],[28,0]]){
          const x=bench.x+dx,y=bench.y+dy;
          if(allowed(x/W,y/H)){p={x,y,dx:-Math.sign(dx),dy:-Math.sign(dy),moving:false,distance:0};break;}
        }
      }
      if(!p&&counter){
        const y=counter.y-(counter.support?.depth||12)-10;
        for(const shift of [0,-10,10,-24,24]){
          if(allowed((counter.x+shift)/W,y/H)){p={x:counter.x+shift,y,dx:0,dy:1,moving:false,distance:0};break;}
        }
      }
      if(bed)p={x:bed.x+5,y:bed.y-bed.height*.32,dx:0,dy:1,moving:false,distance:0};
      let path;
      if(!p){path=roomPath(s.house,i,geom,allowed);p=travel(path,(globalThis.PercursoNoturno?.localTime(s,id,t)??t)+i*2.8);}
      actors.push(residentBody(id,p,'interior',t,plan));
      if(id==='npc_eiran'){
        const c=path?travel(path,t-.35):{...p};
        c.x=bed?bed.x+12:c.x+16;c.y=bed?bed.y+12:c.y+7;
        const cat=body('gato','cat',c,32,t);
        if(bed)cat.privateRoom=bed.room;
        actors.push(cat);
      }
    });
    const meeting=globalThis.EncontrosMoradores?.active(s);
    if(meeting?.place===s.house&&meeting.present.length>1){
      const group=actors.filter(a=>a.kind==='npc'&&meeting.present.includes(a.key));
      const host=group.find(a=>routines.plan(s,a.key).stage)||group[0];
      const occupied=actors.filter(a=>!group.includes(a)||a===host);
      for(const guest of group){
        if(guest===host)continue;
        for(const [dx,dy] of [[38,4],[-38,4],[30,30],[-30,30],[0,42],[38,-24],[-38,-24]]){
          const x=host.x+dx,y=host.y+dy;
          if(!allowed(x/W,y/H)||occupied.some(a=>Math.hypot(x-a.x,y-a.y)<28))continue;
          Object.assign(guest,residentBody(guest.key,{x,y,dx:-dx,dy:-dy,moving:false},'interior',t,routines.plan(s,guest.key)));
          occupied.push(guest);break;
        }
      }
      if(host&&occupied.length>actors.length-group.length+1){
        const other=occupied.at(-1);
        Object.assign(host,residentBody(host.key,{x:host.x,y:host.y,dx:other.x-host.x,dy:other.y-host.y,moving:false},'interior',t,routines.plan(s,host.key)));
      }
    }
    return actors;
  }
  // Figurantes da ilustração urbana possuem só uma vista. Reutilizam a
  // respiração do corpo, com a base imóvel e a cabeça sobre a gola.
  const extras={
    2:[10,21,2.6],3:[12,23,3.1],4:[10,21,2.4],5:[14,25,3.3],6:[14,26,3.6],
    8:[11,22,2.9],9:[10,19,2.2],10:[11,21,2.7],11:[10,20,2.5]
  };
  function extra(ctx,record,paint,t){
    const id=Number(record.id.slice(7)),[neck,belt,period]=extras[id];
    const frame=Math.floor(((t/period+id*.27)%1)*12);
    const p=skeleton(2,'idle',frame),rise=p&&p.head[1]<-53?-1:0;
    if(!rise){paint(ctx);return;}
    const x=record.x*W/1250,y=record.y*H/833,w=record.w*W/1250,k=H/833;
    function layer(top,end,offset){
      ctx.save();ctx.beginPath();ctx.rect(x,y+top*k,w,k*(end-top));ctx.clip();
      ctx.translate(0,k*offset);paint(ctx);ctx.restore();
    }
    layer(belt,record.h,0);
    layer(neck-1,belt,rise*.5);
    layer(-1,neck-1,rise);
  }
  // Os figurantes usam a mesma âncora de pés do desvio de pessoas.
  const figurinos={
    2:['#4b3220','#377258','#85a752',0],3:['#57281a','#a43c24','#e4863e',1],
    4:['#492a23','#58477c','#ae78a5',0],5:['#6a391a','#255383','#6397b7',2],
    6:['#392820','#304668','#7b8ea1',3],8:['#733a1d','#28565c','#76a49a',1],
    9:['#402822','#824123','#c08144',0],10:['#442a1d','#385781','#888bb5',1],
    11:['#653821','#516032','#9da25b',2]
  };
  const trajes=new Map();
  function figurante(ctx,record,x,y,t,escala){
    const id=+record.id.slice(7),[cabelo,tecido,luz,chapeu]=figurinos[id];
    if(!trajes.has(id)){
      const cv=document.createElement('canvas');cv.width=32;cv.height=51;
      const g=cv.getContext('2d'),{box,line}=ModulosCenario.brush(g);
      const contorno='#201821',pele=id===3||id===9?'#ae643d':'#e79a60';
      for(const u of [9,17]){
        box(contorno,u,34,7,16);box('#523534',u+1,35,5,13);box('#805139',u+1,43,5,2);
        box('#906043',u+2,40,3,2);
        box(contorno,u-1,47,9,4);box('#925636',u,48,6,1);
      }
      box(contorno,9,21,14,19);box(tecido,10,22,12,16);
      box(luz,11,23,2,14);box('#21192966',19,24,3,14);
      box('#e4ba6d',15,23,1,13);
      for(const u of [5,21]){
        box(contorno,u,24,6,12);box(tecido,u+1,24,4,9);box(luz,u+1,24,2,4);
        box(contorno,u+1,23,5,1);box(luz,u+2,25,2,1);box('#20182166',u+1,29,4,2);
        box('#bf823b',u+1,31,4,2);box(pele,u+1,34,4,3);
      }
      for(const d of [-1,1]){
        line('#342320',15,26,15+d*5,22,2);
        line('#d99a43',15,26,15+d*5,22);
      }
      box(contorno,10,31,12,4);box('#834228',10,32,12,2);
      box('#e8b658',14,31,4,4);box('#6b361f',15,32,2,2);
      box(contorno,8,8,16,13);box(contorno,10,18,12,5);
      box(cabelo,9,9,14,11);box(pele,10,13,12,7);box(pele,12,19,8,3);
      box('#ffcf89',11,13,9,5);box('#f4b573',12,18,7,2);
      for(const u of [12,18]){box(contorno,u,15,2,3);box('#fff3d7',u,15,1,1);}
      box('#914a2e',15,20,3,1);
      if(chapeu===2){
        for(let j=0;j<9;j++){
          const a=5+Math.floor(j*.55);
          box(contorno,16-a,j+2,a*2,1);
          if(j>0)box(j<4?'#e9ac49':'#b57527',17-a,j+2,2*a-2,1);
          if(j>1)box('#f7ce65',18-a,j+2,3,1);
        }
        box('#6d371e',8,10,16,2);box(contorno,1,12,30,3);
        box('#e1a036',3,12,26,2);box('#ffd876',7,12,12,1);
        box('#65361d',22,8,2,4);line('#e8c369',22,9,26,5,2);
      }else if(chapeu===3){
        box(contorno,7,6,18,9);box('#738492',8,7,16,6);
        box('#d7c188',8,12,16,2);box('#e0b44f',15,5,2,10);
      }else{
        box(contorno,10,5,12,5);box(cabelo,9,7,14,6);
        for(let u=9;u<23;u+=3)box(cabelo,u,10,2,3+(u+id)%3);
        if(chapeu){box(contorno,6,7,20,4);box(tecido,7,7,18,3);box(luz,9,6,12,2);}
        else box('#a55b2f',10,8,8,1);
      }
      trajes.set(id,cv);
    }
    const pose=Math.sin(t*2.5+id)>.25?1:0,cv=trajes.get(id);
    ctx.save();ctx.translate(x,y);ctx.scale(escala,escala);ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#1f131963';ctx.beginPath();ctx.ellipse(0,-1,13,3,0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(cv,0,0,32,32,-16,-51-pose,32,32+pose);
    ctx.drawImage(cv,0,32,32,19,-16,-19,32,19);ctx.restore();
  }
  const quieto=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function sono(ctx,x,y,t,key){
    const fase=quieto?.matches?0:(t*.72+key.length*.23)%1;
    ctx.save();
    for(let i=0;i<3;i++){
      const u=(fase+i/3)%1,k=u<.42?1:2;
      const a=Math.round(x+6+u*18),b=Math.round(y+7-u*21);
      ctx.globalAlpha=(quieto?.matches?1:Math.min(1,u*6,(1-u)*6));
      for(const borda of [1,0]){
        ctx.fillStyle=borda?'#221937':'#fff3c7';
        for(let j=0;j<5;j++){
          const ponta=j===0||j===4;
          ctx.fillRect(a+(ponta?0:4-j)*k-borda,b+j*k-borda,(ponta?5:1)*k+2*borda,k+2*borda);
        }
      }
    }
    ctx.restore();
  }
  // A cabeça repousa no travesseiro. Preservar o porte mesmo debaixo da colcha.
  function bedPose(actor,bed,rest){
    const size=actor.height*42/52;
    return {x:actor.x+(bed.x-actor.x)*rest,y:actor.y+(bed.y-63+size*.81-actor.y)*rest,
      height:actor.height+(size-actor.height)*rest};
  }
  const api={bedPose,sono,porte,town,farm,interior,figurante,draw,body,build,travel,occupancy,workPose,gait,extra,period:verb=>gestures[verb]?.[1]||1};
  globalThis.HabitantesAnimados=api;if(typeof module!=='undefined')module.exports=api;
})();
