/* Manejo da fazenda. O relógio da aldeia fecha a refeição de ontem antes dos nascimentos. */
(()=>{
  'use strict';
  const species=k=>k.split('#')[0];
  const names={chicken:'Galinha',cow:'Vaca',sheep:'Ovelha',goat:'Cabra',rabbit:'Coelho',duck:'Pato',pig:'Porco'};
  const pregnancy={cow:8,pig:8,goat:6,sheep:6,rabbit:5,chicken:4,duck:5};
  const temp=['curioso','tímido','calmo'];
  const kind=k=>species(k).slice(7);
  const room=k=>['chicken','duck','rabbit'].includes(kind(k))?'coop':'barn';
  const bird=k=>['chicken','duck'].includes(kind(k));
  const level=(v,id)=>v.buildingLevels?.[id]??(v.homesBuilt?.includes(id)?1:0);
  const seats=(v,id)=>(id==='coop'?[0,4,8,12]:[0,6,10,16])[level(v,id)];
  const occupied=(v,id)=>Object.keys(v.herd).filter(k=>room(k)===id).length;
  const reserved=(v,id)=>v.husbandry?.breeding?.[id]?1:0;
  const data=()=>globalThis.AldeiaDados||require('./aldeia-dados.js');
  const village=()=>globalThis.Aldeia||require('./aldeia.js');
  const profile=k=>({shelter:room(k),cycle:village().animalCycles[species(k)],
    growing:village().growingDays[species(k)],...data().animals[species(k)]});
  const covered=(s,key)=>s.village.herd[key].fed===s.day||(globalThis.Pastagem||require('./pastagem.js')).covered(s,key);
  const label=k=>names[kind(k)]+' '+(k.split('#')[1]||1);
  const name=(v,key)=>v.herd[key]?.name||label(key);
  const natural=n=>Number.isSafeInteger(n)&&n>=0;
  const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const isName=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&[...x].length<=18&&!/[<>\p{C}]/u.test(x);
  const fmtDay=d=>['Semeio','Brasa','Véu','Gelo'][Math.floor((d-1)/28)%4]+' '+((d-1)%28+1);
  function prepare(s){
    const v=s.village,h=v.husbandry??={};
    h.version??=1;h.nextUid??=1;h.breeding??={};h.stored??={};h.lastClosedDay??=0;
    h.filter??='all';h.notices??=[];
    for(const [k,p] of Object.entries(v.herd||{})){
      if(p.uid==null)p.uid=h.nextUid++;
      p.name??=label(k);p.temperament??=temp[(p.uid-1)%3];p.affection??=20;
      p.neglect??=0;p.bond??=0;p.stock??=0;p.premium??=0;p.days??=0;p.fed??=0;
      p.tired??=p.neglect>=2;
    }
  }
  function valid(v){
    const h=v.husbandry;
    if(h==null)return true;
    if(!record(h)||h.version!==1||!natural(h.nextUid)||h.nextUid<1||!natural(h.lastClosedDay)||
      !record(h.breeding)||!record(h.stored)||!record(v.herd)||!Array.isArray(h.notices))return false;
    const seen=new Set();
    for(const [k,p] of Object.entries(v.herd)){
      if(!/^animal_[a-z]+(?:#[1-9]\d*)?$/.test(k)||!Object.hasOwn(names,kind(k))||!record(p))return false;
      if(p.uid!=null){
        if(!natural(p.uid)||!p.uid||p.uid>=h.nextUid||seen.has(p.uid)||!isName(p.name)||
          !temp.includes(p.temperament)||!natural(p.affection)||p.affection>100)return false;
        seen.add(p.uid);
      }
      for(const f of ['born','motherUid','days','fed','neglect','bond','growing','stock','premium','cooldown',
          'lastPet','lastBrush','lastTreat','lastTonic','lastGain','gained','lastMeal','recovery','mealsWeek']){
        if(p[f]!=null&&!natural(p[f]))return false;
      }
      if((p.premium||0)>(p.stock||0)||p.remainder!=null&&!(Number.isFinite(p.remainder)&&p.remainder>=0&&p.remainder<1))return false;
    }
    for(const [id,j] of Object.entries(h.breeding)){
      if(!['coop','barn'].includes(id)||!record(j)||typeof j.type!=='string'||!Object.hasOwn(pregnancy,kind(j.type))||
        !Object.hasOwn(data().animals,j.type)||room(j.type)!==id||level(v,id)<2||!natural(j.left)||j.left>pregnancy[kind(j.type)]||
        !natural(j.started)||occupied(v,id)+1>seats(v,id))return false;
      if(!bird(j.type)&&!Object.entries(v.herd).some(([k,p])=>p.uid===j.mother&&species(k)===j.type))return false;
    }
    const products=new Set(Object.values(data().animals).flatMap(a=>[a.product,a.product+'_premium']));
    return Object.entries(h.stored).every(([id,n])=>products.has(id)&&natural(n));
  }
  function rename(s,key,text){
    const p=Object.hasOwn(s.village.herd,key)&&s.village.herd[key];
    if(!p||typeof text!=='string'||!isName(text.trim()))return 'Escolha um nome de 1 a 18 caracteres sem marcação.';
    p.name=text.trim();return 'Nome atualizado · '+p.name;
  }
  function gain(p,day,n){
    if(p.lastGain!==day){p.lastGain=day;p.gained=0;}
    const amount=Math.min(n,4-p.gained,100-p.affection);
    p.affection+=amount;p.gained+=amount;
  }
  function senya(day){
    const {moon,strength}=(globalThis.CicloLunar||require('./ciclo-lunar.js')).phase(day);
    return moon!=='senya'||strength<2?0:strength===3?.5:.25;
  }
  function feedDay(s,grazed,bonus,previousWeather){
    prepare(s);
    const v=s.village,h=v.husbandry,day=s.day-1;
    if(h.lastClosedDay>=day)return;
    h.lastClosedDay=day;h.notices=[];
    const extra=senya(day);
    for(const [key,p] of Object.entries(v.herd)){
      const a=profile(key),fed=p.fed===day||(globalThis.Pastagem||require('./pastagem.js')).boarded(v,key,day)||grazed.has(key);
      p.mealsWeek=((p.mealsWeek||0)*2+Number(fed))&127;
      if(!fed){
        p.neglect++;p.bond=0;p.affection=Math.max(0,p.affection-6);p.recovery=0;
        if(p.neglect>=2)p.tired=true;
        if(p.neglect>=7){
          const stash=(id,n)=>{if(n>0)h.stored[id]=(h.stored[id]||0)+n;};
          stash(a.product,p.stock-p.premium);stash(a.product+'_premium',p.premium);
          if(h.breeding[a.shelter]?.mother===p.uid)delete h.breeding[a.shelter];
          h.notices.push(p.name+' partiu. A produção restante está na caixa do abrigo.');
          if(h.focus===p.uid)delete h.focus;
          delete v.herd[key];
        }else if([3,5,6].includes(p.neglect)){
          h.notices.push(p.name+' · alimente hoje. Faltam '+(7-p.neglect)+' dias para partir.'+
            (h.breeding[a.shelter]?.mother===p.uid?' A gestação será cancelada se partir.':''));
        }
        continue;
      }
      p.neglect=0;p.lastMeal=day;p.bond++;gain(p,day,1);
      if(p.tired){
        p.recovery=(p.recovery||0)+1;
        if(p.recovery>=2||p.lastTonic===day)p.tired=false;
      }
      if(p.growing>0){p.growing--;continue;}
      if(kind(key)==='pig'&&(previousWeather==='Tempestade'||Math.floor((day-1)/28)%4===3))continue;
      // A fração já persistida permite beneficiar também espécies de ciclo longo.
      if(extra&&p.bond>=7){
        const portion=(p.remainder||0)+extra;
        p.remainder=portion%1;
        if(portion>=1){
          p.stock++;
          h.notices.push('Senya · '+p.name+' produziu uma unidade extra.');
        }
      }
      if(++p.days>=a.cycle){
        const raised=1+bonus(s,'AnimalProductPercent')+(p.remainder||0);
        p.stock+=Math.floor(raised);p.remainder=raised%1;p.days=0;
        if(p.bond>=7)p.premium++;
      }
    }
  }
  function dawn(s){
    const v=s.village,h=v.husbandry,day=s.day-1;
    if(h.lastClosedDay!==day||h.lastBirthCheck>=day)return;
    h.lastBirthCheck=day;
    for(const [id,j] of Object.entries(h.breeding)){
      const mother=Object.values(v.herd).find(p=>p.uid===j.mother);
      if(!bird(j.type)&&(!mother||mother.lastMeal!==day||mother.tired))continue;
      if(--j.left>0)continue;
      let k=j.type,i=1;while(v.herd[k])k=j.type+'#'+(++i);
      const born={born:s.day,growing:profile(k).growing};
      if(mother){born.motherUid=mother.uid;born.motherName=mother.name;mother.cooldown=s.day+14;}
      else born.fromEgg=true;
      v.herd[k]=born;delete h.breeding[id];prepare(s);
      h.notices.push('Nasceu '+born.name+'! Alimente hoje.');
    }
  }
  function warning(v){return v.husbandry?.notices?.join(' ')||'';}
  function info(s){
    const v=s.village,h=v.husbandry;
    const list=['Rebanho · '+Object.keys(v.herd).length+' animais · afeto até +4 por dia'];
    const extra=senya(s.day);
    if(extra)list.push('Senya · +'+(extra===.5?'½':'¼')+' unidade por adulto com 7 dias seguidos de alimentação. Frações se acumulam.');
    if(warning(v))list.push(warning(v));
    for(const j of Object.values(h.breeding))list.push(names[kind(j.type)]+' · vaga reservada · '+j.left+' noite(s) de cuidado');
    return list;
  }
  function actions(s){
    prepare(s);
    const v=s.village,h=v.husbandry,out=[];
    if(s.scene!=='farm'||v.farmArea==='south'||v.anexo&&!['coop','barn'].includes(v.anexo))return out;
    const add=(id,label,detail,disabled,run)=>out.push({id:'v:care:'+id,label,detail,disabled:disabled||'',run});
    const cost=n=>s.gold<n?'Faltam '+(n-s.gold)+' de ouro.':'';
    const consume=id=>{if(--s.bag[id]===0)delete s.bag[id];};
    for(const [key,title,n] of [['brush','Escova',60],['bell','Sino',90]]){
      if(!h[key])add('buy:'+key,'Comprar · '+title,n+' ouro',cost(n),()=>{s.gold-=n;h[key]=true;return title+' disponível.';});
    }
    if(h.bell)add('ring','Tocar sino','Afeto 40 · reunir na porteira',h.ringDay===s.day?'Já chamado hoje.':'',()=>{
      h.ringDay=s.day;return 'Sino tocado.';
    });
    for(const [id,n] of Object.entries(h.stored)){
      const pack=globalThis.Mochila||require('./mochila.js');
      add('take:'+id,'Caixa do abrigo · '+village().label(id),'Retirar '+n,pack.roomFor(s,id)<n?'Mochila cheia.':'',()=>{
        s.bag[id]=(s.bag[id]||0)+n;delete h.stored[id];return 'Estoque retirado.';
      });
    }
    const entries=Object.entries(v.herd).filter(([k])=>!v.anexo||room(k)===v.anexo);
    const filters={all:'Todos',hungry:'Fome',stock:'Coleta',coop:'Galinheiro',barn:'Celeiro'};
    for(const [k] of entries)filters[species(k)]=names[kind(k)];
    const keys=Object.keys(filters);
    if(entries.length)add('filter','Filtro · '+(filters[h.filter]||filters.all),'Alternar por necessidade, abrigo e espécie','',()=>{
      h.filter=keys[(keys.indexOf(h.filter)+1)%keys.length];return filters[h.filter];
    });
    function breed(k,p){
      const type=species(k),a=profile(k),id=room(k),egg=bird(k),n=egg?20:Math.ceil(data().items[a.purchase].value*.4);
      const days=pregnancy[kind(k)],busy=h.breeding[id];
      const block=level(v,id)<2?'Requer abrigo II.':busy?'Vaga reservada · '+busy.left+' noites.':
        occupied(v,id)>=seats(v,id)?'Abrigo lotado.':v.construction?.id===id?'Reforma em curso.':
        egg?(!s.bag[a.product]?'Falta ovo comum.':''):p.growing?'Aguarde a fase adulta.':
        p.affection<60?'Afeto mínimo de 60.':p.tired||p.neglect?'Retome os cuidados.':
        p.cooldown>s.day?'Em recuperação até '+fmtDay(p.cooldown)+'.':'';
      add((egg?'egg:':'breed:')+k,egg?'Incubar · '+names[kind(k)]:'Criar filhote · '+p.name,
        (egg?'1 ovo + ':'')+n+' ouro · '+days+' noites · previsão '+fmtDay(s.day+days),block||cost(n),()=>{
          if(egg)consume(a.product);
          s.gold-=n;h.breeding[id]={type,left:days,started:s.day,...(egg?{}:{mother:p.uid})};
          return 'Vaga reservada para o filhote.';
        });
    }
    for(const type of ['animal_chicken','animal_duck'])if(data().animals[type]&&v.homesBuilt.includes('coop')&&v.anexo!=='barn')breed(type);
    for(const [k,p] of entries){
      const fed=covered(s,k),fn=h.filter;
      if(keys.includes(fn)&&!(fn==='all'||fn==='hungry'&&!fed||fn==='stock'&&p.stock||fn===room(k)||fn===species(k)))continue;
      const detail=[names[kind(k)],p.temperament,p.born?(s.day-p.born)+' d · '+fmtDay(p.born):'idade desconhecida',
        p.motherUid?'mãe '+p.motherName:p.fromEgg?'ovo':'adoção',p.tired?'cansaço':'saudável',
        fed?'alimentado':'fome',p.bond+' d de cuidado','afeto '+p.affection+'/100',
        'produção em '+((p.growing||0)+profile(k).cycle-p.days)+' d','estoque '+p.stock];
      add('focus:'+k,(h.focus===p.uid?'★ ':'')+p.name,detail.join(' · '),'',()=>{h.focus=p.uid;return p.name;});
      function care(action,title,tip,field,block,apply,n){
        add(action+':'+k,title+' · '+p.name,tip,p[field]===s.day?'Já realizado hoje.':block,()=>{
          apply();p[field]=s.day;gain(p,s.day,n);h.focus=p.uid;return title+' · '+p.name;
        });
      }
      care('pet','Afagar','+2 afeto','lastPet','',()=>{},2);
      if(!bird(k))care('brush','Escovar','1 vigor · +1 afeto','lastBrush',!h.brush?'Compre a escova.':s.energy<1?'Vigor insuficiente.':'',()=>{s.energy--;},1);
      const item=p.uid%2?'item_crop_wheat':'item_crop_carrot';
      care('treat','Oferecer '+village().label(item),'1 unidade · +1 afeto · não alimenta','lastTreat',!s.bag[item]?'Falta o agrado.':'',()=>consume(item),1);
      if(p.tired)care('tonic','Tônico','12 ouro · recupera no amanhecer','lastTonic',!fed?'Alimente antes.':cost(12),()=>{s.gold-=12;},0);
      if(!bird(k))breed(k,p);
    }
    return out;
  }
  const api={prepare,valid,actions,feedDay,dawn,warning,info,name,rename,profile,reserved};
  globalThis.CriacaoRural=api;
  if(typeof module!=='undefined')module.exports=api;
})();
