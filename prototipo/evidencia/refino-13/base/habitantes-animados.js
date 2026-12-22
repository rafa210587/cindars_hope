/* Marcha e pausas dos habitantes de Vaalara. O eixo Y do Canvas cresce para baixo. */
(() => {
  'use strict';
  const W=1536,H=1024;
  const ids=new Set(['alaric','brumdar','corvus','dagna','eiran','gruta','gurd','hess','hund','liora','maelor','mara','mella','mirela','nimble','orlan','ozzra','pip','renko','sael','savra','sylveth','thalindra','tibbet','tovin','vaalara_wanderer_01','velorin','yael','zrix'].map(id=>'npc_'+id));
  const idleColumn=new Map([...ids].map((key,i)=>[key,i]));
  const fieldHomes={
    cow:[.17,.663,40],goat:[.229,.641,29],sheep:[.204,.703,31],
    chicken:[.308,.737,20],chicklet:[.324,.744,17]
  };
  const urban={
    npc_eiran:[[.349,.519],[.359,.505],[.369,.476],[.351,.509]],
    npc_renko:[[.2538,.497],[.2458,.529],[.2738,.53],[.2588,.515]],
    npc_tovin:[[.459,.714],[.478,.724],[.484,.72],[.468,.713]],
    npc_pip:[[.373,.714],[.394,.716],[.386,.72],[.375,.717]],
    npc_alaric:[[.501,.834],[.51,.829],[.513,.819],[.501,.812]],
    npc_dagna:[[.754,.542],[.782,.54],[.776,.544],[.758,.542]],
    npc_mella:[[.3448,.5242],[.3278,.5332],[.3398,.5272],[.3548,.5192]],
    npc_maelor:[[.459,.349],[.476,.344],[.489,.338],[.473,.347]],
    npc_yael:[[.2618,.4402],[.2558,.4122],[.2558,.3952],[.2628,.4252]],
    npc_gurd:[[.411,.709],[.427,.715],[.416,.716],[.40,.714]],
    npc_hund:[[.356,.4854],[.366,.4714],[.372,.458],[.36,.4824]],
    npc_zrix:[[.499,.818],[.499,.797],[.503,.774],[.502,.81]],
    npc_liora:[[.414,.397],[.409,.383],[.41,.353],[.414,.381]],
    npc_tibbet:[[.803,.712],[.823,.711],[.84,.713],[.818,.715]],
    npc_sael:[[173/1250,583/833],[195/1250,595/833],[213/1250,605/833],[195/1250,595/833]],
    npc_sylveth:[[.2618,.493],[.2578,.455],[.2588,.438],[.2618,.473]],
    npc_savra:[[864/1250,442/833],[830/1250,442/833],[812/1250,439/833],[845/1250,441/833]],
    npc_velorin:[[.51,.708],[.533,.718],[.554,.714],[.527,.72]],
    npc_vaalara_wanderer_01:[[.624,.315],[.655,.316],[.684,.31],[.648,.316]]
  };
  const herdSpecs={cow:[.5,.09,.40,.22,.65],goat:[.6,.096,.40,.22,.65],sheep:[.6,.096,.40,.22,.65],chicken:[.7,.11,.40,.18,.60]};
  const rowBySector=[2,1,0,1,2,4,3,4],flipBySector=[false,true,false,false,true,false,false,true];
  const caches=new Map();
  const routines=globalThis.RotinasCidade||(typeof require==='function'?require('./rotinas-cidade.js'):null);
  const clerks=globalThis.TrajetoAtendentes||(typeof require==='function'?require('./trajeto-atendentes.js'):null);
  function occupancy(s,id){return routines.plan(s,id)?.place||null;}
  function residentBody(id,pose,height,t,plan){
    const actor=body(id,'npc',pose,height,t);
    actor.activity=plan.activity;actor.intent=plan.intent;return actor;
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
    let frame,flip=false,cell,cols;
    if(kind==='npc'){
      // Cinco linhas do NpcWalkAnimator. Coluna 0 é a pose de espera da última direção.
      cell=96;cols=5;flip=flipBySector[sector];
      frame=rowBySector[sector]*cols+(p.moving?Math.floor(p.distance/4)%5:0);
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
      cell=key==='chicken'?32:48;cols=19;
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
    return {x:p.x,y:p.y,height,inhabitant:true,key,kind,frame,cols,cell,flip,moving:p.moving,idle,clock,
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
  // Instrumento e candelabro já fazem parte dos sprites aprovados. Coordenadas
  // nativas por frente, três quartos, perfil, costas e costas em três quartos.
  const harpPins=[[41,61],[38,62],[60,63],null,null];
  const wicks=[
    [[22,37],[22,38],[22,35],[22,36],[20,36]],
    [[23,35],[22,34],[22,34],[21,33],[22,34]],
    [[25,37],[24,37],[25,37],[24,34],[24,37]],
    [[73,38],[71,38],[72,36],[72,35],[72,38]],
    [[23,36],[23,35],[23,35],[24,34],[24,35]]
  ];
  const letterGrips=[[67,63],[64,65],[34,66],[27,68],[30,65]];
  function carriedItem(a){
    if(a.kind!=='npc')return null;
    const row=Math.floor(a.frame/5),col=a.frame%5;
    if(a.key==='npc_tibbet'&&['tend','pray'].includes(a.activity))return {kind:'wick',pin:wicks[row][col]};
    if(a.key==='npc_liora'&&a.activity==='play')return {kind:'harp',pin:harpPins[row]};
    if(a.key==='npc_pip'&&a.activity==='deliver')return {kind:'letter',pin:letterGrips[row],behind:row>=3};
    return null;
  }
  function drawCarried(ctx,a,work,item,load){
    if(!item.pin)return;
    const [x,y]=item.pin;
    if(item.kind==='wick'){
      const flame=(a.clock*8.5)%1,tip=Math.round(Math.sin(a.clock*5)*1.2);
      const top=y+(work?work.bend*.40:0);
      ctx.fillStyle='#e78d36';ctx.fillRect(x-1+tip,top-2,3,4);
      ctx.fillStyle='#fff1a4';ctx.fillRect(x,top,2,2+Math.round(flame));
    }else if(item.kind==='harp'&&work){
      const beat=(a.clock*2.25)%1,string=Math.floor(a.clock*2.25)%3;
      const handY=y+work.bend*.3;
      if(beat<.4){
        ctx.fillStyle='#f3d5a0';ctx.fillRect(x+string*2+Math.round(beat*2),handY-7,1,10);
      }
      const finger=x-1+string*2-Math.round(3*Math.sin(beat*Math.PI));
      ctx.fillStyle='#45372c';ctx.fillRect(finger-1,handY-4,5,3);
      ctx.fillStyle='#e0b783';ctx.fillRect(finger,handY-4,4,2);
    }else if(item.kind==='letter'){
      const sheet=load('arte/habitantes/oficios.png');if(!sheet)return;
      const bob=a.moving?[0,1,0,-1,0][a.frame%5]:0;
      const present=work?work.contact:0,side=item.behind?-1:1;
      ctx.drawImage(sheet,0,32*21,32,32,x-17+side*4*present,y-18+bob-4*present,36,36);
    }
  }
  function workPose(actor){
    const g=gestures[actor.activity];if(actor.moving||actor.kind!=='npc'||!g)return null;
    const phase=Number.isFinite(actor.sinceStop)?Math.min(1,actor.sinceStop/g[1])%1:
      ((actor.clock||0)/g[1]+(idleColumn.get(actor.key)||0)*.217)%1;
    const frame=Math.min(5,Math.floor(phase*6));
    const contact=actor.activity==='craft'?[.13,.42,1,.18,.03,.05][frame]:(1-Math.cos(phase*Math.PI*2))/2;
    return {row:personalItems[actor.key]?.[actor.activity]??g[0],frame,bend:g[2]*contact,reach:g[3]*contact,contact};
  }
  function drawWork(ctx,sheet,sx,sy,a,work,load,carried){
    const k=a.height/96;
    ctx.scale(k,k);ctx.translate(-48,-94);
    if(a.activity==='sleep'){
      // O corpo se recolhe sobre o colchão. A respiração parte da caixa torácica.
      ctx.translate(47,87);ctx.rotate(-.38);ctx.scale(.77,.77+work.contact*.018);
      ctx.drawImage(sheet,sx,sy,96,96,-47,-82,96,96);return;
    }
    const bend=work.bend,reach=work.reach-(a.activity==='guard'||a.activity==='listen'?0:6);
    // As solas e o quadril ficam presos. O peito inclina e o antebraço usa a manga
    // e a mão do próprio morador, inclusive no perfil espelhado.
    ctx.drawImage(sheet,sx,sy+73,96,23,0,73,96,23);
    ctx.drawImage(sheet,sx,sy+57,53,16,0,57+bend*.30,53,16-bend*.30);
    ctx.drawImage(sheet,sx+53,sy+57,43,16,53,57+bend*.30+reach,43,16-bend*.30-reach);
    ctx.drawImage(sheet,sx+53,sy+40,43,17,53,40+bend*.40,43,17-bend*.10+reach);
    ctx.drawImage(sheet,sx,sy+40,53,17,0,40+bend*.40,53,17-bend*.10);
    ctx.drawImage(sheet,sx,sy,96,40,0,bend*.40,96,40);
    const items=!carried&&load('arte/habitantes/oficios.png');
    if(items){
      const side=Math.floor(a.frame/5)===2;
      const handX=side?65:62,handY=58+bend*.3+reach;
      ctx.drawImage(items,work.frame*32,work.row*32,32,32,handX-18,handY-20,41,41);
    }
  }
  function draw(ctx,actor,load){
    const paused=actor.idle>0&&idleColumn.has(actor.key)?load('arte/habitantes/pausa.png'):null;
    const sheet=paused||load('arte/habitantes/'+(actor.key==='npc_nymiriano'?'npc_vaalara_wanderer_01':actor.key)+'.png');if(!sheet)return false;
    const {cols,cell,frame,height,x,y,flip}=actor;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1);
    const pivot=actor.kind==='cat'?35.5:cell-2;
    const sx=paused?idleColumn.get(actor.key)*cell:frame%cols*cell;
    const sy=(Math.floor(frame/cols)+(paused?(actor.idle-1)*5:0))*cell;
    const work=workPose(actor),carried=carriedItem(actor);
    const accessory=()=>{
      ctx.save();ctx.scale(height/96,height/96);ctx.translate(-48,-94);
      drawCarried(ctx,actor,work,carried,load);ctx.restore();
    };
    if(carried?.behind)accessory();
    if(work){ctx.save();drawWork(ctx,sheet,sx,sy,actor,work,load,carried);ctx.restore();}
    else ctx.drawImage(sheet,sx,sy,cell,cell,-Math.round(height/2),-Math.round(height*pivot/cell),height,height);
    if(carried&&!carried.behind)accessory();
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
    function animal(key,home,offset,i){
      const [x,y,height]=home,phase=i*4.27,sub=key==='chicklet'?'chicken':key;
      const points=worldRoute([[x+offset,y],[x+offset+.012,y+.004],[x+offset+.013,y-.011],[x+offset-.004,y-.004]]);
      const pose=percurso('herd/'+key+'/'+offset,points,herdSpecs[sub][0]*32,[1.35,2.3,.95,2.6],t+phase);
      actors.push(body(sub,'animal',pose,height,t));
    }
    Object.entries(fieldHomes).forEach(([key,home],i)=>animal(key,home,0,i));
    Object.keys(s.village?.herd||{}).forEach((id,i)=>{
      const [key,number]=id.replace('animal_','').split('#');
      if(fieldHomes[key])animal(key,fieldHomes[key],.012*Number(number||1),i+7);
    });
    const visitor=s.village?.visitor;
    if(ids.has(visitor)&&occupancy(s,visitor)==='farm'){
      const pose=percurso('visit',worldRoute([[.622,.34],[.605,.345],[.59,.34],[.608,.34]]),22,[4,2.8,1.6,2],t);
      actors.push(residentBody(visitor,pose,43,t,routines.plan(s,visitor)));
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
    Object.entries(urban).forEach(([id,coords],i)=>{
      const plan=routines.plan(s,id);if(plan.place!=='town')return;
      if(plan.route==='festival'){
        const pose={x:318/1250*W,y:380/833*H,dx:0,dy:1,moving:false,distance:0,sinceStop:t,untilMove:Infinity,leg:0};
        actors.push(residentBody(id,pose,49,t,plan));return;
      }
      const alley=plan.route==='renko_fundos'&&globalThis.EnderecosCidade?.pathBehindRenko;
      const walkingWith=!!routines.profiles[plan.route]&&plan.route!==id,leader=walkingWith?routines.profiles[plan.route]:plan;
      const path=route(alley?'renko_fundos':walkingWith?plan.route:id,worldRoute(alley||urban[plan.route]||coords),leader.speed/(globalThis.AvenidasCidade?.scale??1),alley?alley.map((_,i)=>i===Math.floor(alley.length/2)-1?1.6:0):[1,.85,1.3,1.1].map(n=>n*leader.pause));
      const clock=alley?beforeOpening(s,t,path):t+(walkingWith?Object.keys(urban).indexOf(plan.route)*1.73-.85:i*1.73);
      actors.push(residentBody(id,travel(path,clock),49,t,plan));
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
      if(!p){path=roomPath(s.house,i,geom,allowed);p=travel(path,t+i*2.8);}
      actors.push(residentBody(id,p,55,t,plan));
      if(id==='npc_eiran'){
        const c=path?travel(path,t-.35):{...p};
        c.x=bed?bed.x+12:c.x+16;c.y=bed?bed.y+12:c.y+7;
        const cat=body('gato','cat',c,32,t);
        if(bed)cat.privateRoom=bed.room;
        actors.push(cat);
      }
    });
    return actors;
  }
  const api={town,farm,interior,draw,body,build,travel,occupancy,workPose};
  globalThis.HabitantesAnimados=api;if(typeof module!=='undefined')module.exports=api;
})();
