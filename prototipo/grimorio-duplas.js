// Cada preparo pertence a uma ativação do herói e expira no relógio do andar.
(function(){
'use strict';
const duos=[
 ['E1','M10','Circuito da maré','A onda abre um salto extra até uma presa molhada em até 4 s.'],
 ['J1','S20','Cerco do bosque','O lobo conduz uma presa até a borda dos espinhos.'],
 ['P1','L2','Gume da falha','O corte percorre a fissura e atinge além do leque.'],
 ['L1','D21','Reflexo solar','Aparar fixa a presa por 4 s para o tiro após a troca de arma.'],
 ['N2','C10','Estilhaço de osso','Ossário se rompe em cone e pressiona a postura de vizinhos.'],
 ['A1','C20','Balança de guerra','Devolva o bloqueio com abalo de postura na direção do agressor.'],
 ['J2','M03','Travessia de gelo','Após interceptar um disparo, congele a poça numa zona de lentidão.'],
 ['N3','D06','Sangue febril','Mover a presa antecipa o próximo pulso de veneno e sangramento.'],
 ['M20','M18','Olho da tempestade','O primeiro raio em até 3 s imobiliza por 0,6 s os inimigos puxados pelo vórtice.'],
 ['D01','D21','Caçada solar','Por 6 s, Flecha Solar ignora 35% da defesa de profundidade da presa marcada. Vale a maior perfuração.'],
 ['C23','C20','Revanche','Após absorver um golpe, use Ruptura em até 3 s para abalar a postura no primeiro impacto.'],
 ['M16','M05','Trilha de brasas','Por 3 s, detone o rastro da passagem com Bola de Fogo. Inimigos na trilha sofrem mais 60% da potência da bola.'],
 ['M11','M05','Combustão tóxica','Acerte a poça com Bola de Fogo para consumi-la. A explosão envenena e combina 80% da potência da bola com metade do dano restante da poça.'],
 ['M15','M06','Águas protetoras','Use Guarda Elemental em até 4 s para converter metade da cura excedente em barreira.']
].map(([from,to,name,desc])=>({from,to,name,desc}));
function create(catalog,credit,perHit){
 const pairs=Object.fromEntries(duos.map(d=>[d.from,d.to]));
 const equipped=(a,id)=>a.slots?.includes(catalog[id].action)&&a.slots.includes(catalog[pairs[id]].action);
 function get(a,id){
   const v=a.grimDuos?.[id];
   return v&&!a.dead&&v.run===a.run&&v.floor===a.floor&&v.until>a.clock&&equipped(a,id)?v:null;
 }
 function prune(a){
   if(a.grimWard?.duo&&!equipped(a,'C23'))delete a.grimWard.duo;
   if(a.grimCasts)for(const q of a.grimCasts)if(q?.duo&&(!pairs[q.id]||!equipped(a,q.id)))delete q.duo;
   if(!a.grimDuos)return;
   let active=false;
   for(const id in a.grimDuos){
     if(!Object.hasOwn(pairs,id)||!get(a,id))delete a.grimDuos[id];
     else active=true;
   }
   if(!active)delete a.grimDuos;
 }
 function prime(a,id,seconds,params){
   if(equipped(a,id))(a.grimDuos??={})[id]={run:a.run,floor:a.floor,until:a.clock+seconds,...params};
 }
 function cast(s,q,api){
   const a=s.adv;
   if(q.ally||s.scene!=='cave')return;
   const {id,p}=q;
   if(pairs[id]&&equipped(a,id)){
     q.duo=true;
     if(id==='J1')prime(a,id,4,{});
     if(id==='M16'&&api.distance(q.departure,s)>1)prime(a,id,3,{from:q.departure,to:{x:s.x,y:s.y}});
     if(id==='M11')prime(a,id,p.duration+.32,{x:q.x,y:q.y,radius:p.radius,start:q.start});
     if(id==='M15'){
       const spare=api.healingReceived(s,p.heal*(a.linkUntil>a.clock?1.35:1),'self')+s.hp-api.limits(s).hp;
       if(spare>=2)prime(a,id,4,{extra:Math.floor(spare/2)});
     }
   }
   const water=id==='M06'&&get(a,'M15');
   if(water){
     p.heal+=water.extra;
     delete a.grimDuos.M15;
     api.visual(s,'grimPulse',s,s,{code:'link',radius:18});
   }
 }
 function prep(a,q,e){
   if(!q.duo)return;
   if(['E1','P1','N2','N3'].includes(q.id)&&!q.primed){
     q.primed=true;prime(a,q.id,4,{target:e.id,x:q.x,y:q.y,from:q.from});
   }
   if(q.id==='D01')prime(a,'D01',6,{target:e.id});
   if(q.id==='M20'){
     const v=get(a,'M20');
     if(!v||v.start!==q.start)prime(a,'M20',3,{start:q.start,targets:[e.id]});
     else v.targets.push(e.id);
   }
 }
 function ignite(s,q,api,point,units){
   const a=s.adv,r=q.p.radius;
   for(const id of ['M16','M11']){
     const field=get(a,id);
     if(!field)continue;
     const toxic=id==='M11',radius=toxic?field.radius:24;
     const centers=toxic?[field]:Array.from({length:5},(_,i)=>({
       x:field.from.x+(field.to.x-field.from.x)*i/4,y:field.from.y+(field.to.y-field.from.y)*i/4
     }));
     if(!centers.some(c=>api.distance(point,c)<=radius+r&&api.sight(s,point,c)))continue;
     let residue=0;
     if(toxic){
       const pool=a.grimCasts?.find(t=>!t.ally&&t.id===id&&t.start===field.start);
       if(!pool)continue;
       residue=(pool.p.count-pool.step)*perHit(catalog.M11,pool.p)*.5;
       pool.step=pool.p.count;
       if(a.rites)a.rites.zones=a.rites.zones.filter(z=>z.id!=='M11'||z.serial!==pool.serial);
     }
     delete a.grimDuos[id];
     for(const c of centers)api.visual(s,'grimPulse',q.from,c,{art:catalog.M05.action,code:'M05',rank:q.rank,step:1,radius});
     for(const e of units)if(e.hp>0&&centers.some(c=>api.distance(c,e)<=radius&&api.sight(s,c,e))){
       const hp=e.hp;
       api.hit(s,e,q.p.power*(toxic?.8:.6)+residue,toxic?'poison':'burn',true,catalog[toxic?'M11':'M05'].action,q.from);
       if(e.hp<hp)credit(a,q);
     }
   }
 }
 function trigger(s,q,api,index,point,units,victims){
   if(index||q.ally)return;
   const a=s.adv;
   if(q.id==='M05'){ignite(s,q,api,point,units);return;}
   const extra={S20:'J1',L2:'P1',C10:'N2',C20:'A1',M03:'J2',D06:'N3',D21:'L1',M10:'E1'}[q.id];
   const prep=extra&&get(a,extra);
   if(prep){
     const target=units.find(e=>e.id===prep.target),summon=a.rites?.summons.hero;
     if(extra==='J1'&&summon?.id==='J1'){
       const prey=units.find(e=>e.id===summon.target)||units[0];
       if(prey&&!prey.boss&&api.distance(prey,point)<q.p.radius+42&&api.sight(s,prey,point)){
         const f=Math.min(1,36/Math.max(1,api.distance(prey,point)));
         api.moveOnFloor(s,prey,prey.x+(point.x-prey.x)*f,prey.y+(point.y-prey.y)*f);
         if(!victims.includes(prey)&&api.distance(prey,point)<=q.p.radius)victims.push(prey);
       }
     }
     if(extra==='E1'){
       const last=victims.at(-1)||point;
       const wet=units.find(e=>e.wetUntil>a.clock&&!victims.includes(e)&&api.distance(last,e)<=175&&api.sight(s,last,e));
       if(wet)victims.push(wet);
     }
     if(extra==='P1'){
       const len=api.distance(prep,prep.from)||1;
       const end={x:prep.x+(prep.x-prep.from.x)*55/len,y:prep.y+(prep.y-prep.from.y)*55/len};
       for(const e of units)if(!victims.includes(e)&&api.distance(e,end)<42&&api.sight(s,prep,e))victims.push(e);
     }
     if(extra==='N2'&&target&&victims.includes(target)){
       for(const e of units)if(e!==target&&api.distance(target,e)<78&&api.sight(s,target,e)&&
         (e.x-target.x)*(target.x-q.from.x)+(e.y-target.y)*(target.y-q.from.y)>0)api.hitPosture(a,e,q.p.power);
       target.distracted=Math.min(target.distracted||0,a.clock);
     }
     if(extra==='A1'&&target&&victims.includes(target))api.hitPosture(a,target,q.p.power);
     if(extra==='J2'&&a.rites)a.rites.zones.push({id:'frost',x:point.x,y:point.y,until:a.clock+3,radius:60,rank:q.rank});
     if(extra==='N3'&&target&&victims.includes(target))target.fever={x:target.x,y:target.y,until:a.clock+4};
     if(extra==='L1'&&target&&api.distance(target,q.from)<=238&&!victims.includes(target))victims.push(target);
     delete a.grimDuos[extra];api.visual(s,'grimPulse',q.from,target||point,{code:'link',radius:18});
   }
   const id={M18:'M20',D21:'D01',C20:'C23'}[q.id];
   const v=id&&get(a,id);
   if(!v)return;
   const affected=victims.filter(e=>e.hp>0&&(id==='M20'?v.targets.includes(e.id):id==='D01'?e.id===v.target&&e.markedUntil>a.clock:true));
   if(!affected.length)return;
   delete a.grimDuos[id];
   for(const e of affected){
     if(id==='M20'){
       if(api.resistStatus(s,e))continue;
       e.distracted=Math.max(e.distracted||0,a.clock+.6);
     }
     if(id==='C23')api.hitPosture(a,e,Math.round(q.p.power*.65));
     api.visual(s,'grimPulse',q.from,e,{code:'link',radius:18});
   }
   if(id==='D01')return v.target;
 }
 return {duos,prime,ready:(a,id)=>duos.some(d=>d.to===id&&get(a,d.from)),prune,cast,prep,trigger,
   ward:a=>prime(a,'C23',3)};
}
globalThis.GrimorioDuplas={create};
if(typeof module!=='undefined')module.exports=globalThis.GrimorioDuplas;
})();
