// O presságio e a resolução consultam a mesma noite. Dormir cedo não muda o sorteio.
(()=>{
  'use strict';
  const calendar=()=>globalThis.CicloLunar||require('./ciclo-lunar.js');
  const provenance=()=>globalThis.Procedencia||require('./procedencia.js');
  const names={calm:'Noite tranquila',patrol:'Ronda de sombras',raid:'Incursão de sombras',rare:'Alcateia rara'};
  const guards={fence:'cerca reforçada',lamp:'lampião',scarecrow:'espantalho encantado',dog:'cão de guarda',crystal:'cristal arcano',blessing:'bênção de Alihana',bell:'sino da vigília',pulse:'pulso do fazendeiro'};
  const items={wood:'item_material_wood',stone:'item_material_stone',food:'item_animal_feed',crystal:'item_material_arcane_crystal',wheat:'item_crop_wheat',fiber:'item_material_fiber'};
  const cache=new WeakMap();
  const natural=n=>Number.isSafeInteger(n)&&n>=0;
  const night=d=>calendar().event(d);
  const nyxDay=d=>d+(21-((d-1)%28+1)+28)%28;
  function prepare(s){
    s.village.nyx??={dog:false,fence:false,scarecrow:false,armed:{},last:null,traces:0};
  }
  function valid(v){
    const n=v.nyx;
    if(n===undefined)return true;
    if(!n||![n.dog,n.fence,n.scarecrow].every(x=>typeof x==='boolean')||!natural(n.traces)||
      !n.armed||Array.isArray(n.armed)||typeof n.armed!=='object')return false;
    if(!Object.entries(n.armed).every(([key,d])=>['dog','crystal','blessing','bell'].includes(key)&&
      natural(d)&&d>0&&night(d)==='nyx'&&(key!=='dog'||n.dog)))return false;
    const w=n.watch;
    if(w!==undefined&&(!w||w.day!==v.lastDay||night(w.day)!=='nyx'||!natural(w.day)||
       !Number.isFinite(w.elapsed)||w.elapsed<0||w.elapsed>144||!Number.isFinite(w.next)||w.next<0||w.next>146||
       !Array.isArray(w.waves)||!w.waves.length||w.waves.length>3||
       new Set(w.waves.map(a=>a?.index).filter(i=>i!==null)).size!==w.waves.filter(a=>a?.index!==null).length||
       !w.waves.every(a=>a&&(a.index===null||natural(a.index)&&a.index<v.plots.length)&&typeof a.seed==='string'&&
         natural(a.hits)&&a.hits<=2)))return false;
    const l=n.last;
    return l===null||!!l&&natural(l.day)&&l.day>0&&l.day<v.lastDay&&['nyx','convergencia'].includes(night(l.day))&&
      Object.hasOwn(names,l.kind)&&natural(l.traces)&&l.traces<=3&&Array.isArray(l.lost)&&l.lost.length<=3&&
      l.lost.every(natural)&&new Set(l.lost).size===l.lost.length&&typeof l.stopped==='boolean';
  }

  // Um inteiro por campanha e data, sem consumir a sequência da caverna.
  function hash(world,day){
    let x=(world|0)^Math.imul(day,0x9e3779b1);
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return (x^(x>>>16))>>>0;
  }
  const kindFor=roll=>roll<50?'calm':roll<75?'patrol':roll<95?'raid':'rare';
  const omen=(s,day=s.day)=>kindFor(hash(s.adv?.world,day)%100);
  function localGuards(s,index){
    const v=s.village,n=v.nyx,p=v.plots[index],area=p.area||'farm';
    let x=p.x,y=p.y;
    if(p.zone!=='free'){
      const farm=globalThis.FazendaVisual||require('./fazenda-visual.js');
      const pos=farm.location(index,{village:{...v,farmArea:'farm'}});
      if(!pos)return [];
      x=Math.round(pos.x*1500);y=Math.round(pos.y*1000);
    }
    const near=a=>a.area===area&&Math.abs(x-a.x)<=96&&Math.abs(y-a.y)<=72;
    const local=[];
    if(n.scarecrow&&v.scarecrows?.some(near))local.push('scarecrow');
    if(v.landscape?.some(a=>a.kind==='lamp'&&near(a)))local.push('lamp');
    if(n.fence&&v.landscape?.some(a=>a.kind==='fence'&&near(a)))local.push('fence');
    return local;
  }
  const exposed=p=>!!(p?.seed&&p.zone!=='greenhouse'&&!p.giantId);
  function plan(s,day){
    const event=night(day);
    if(event!=='nyx'&&event!=='convergencia')return null;
    const v=s.village,n=v.nyx,seed=hash(s.adv?.world,day);
    const kind=event==='convergencia'?'patrol':omen(s,day);
    const pool=[];
    for(let i=0;i<v.plots.length;i++){
      const p=v.plots[i];
      if(exposed(p))pool.push(i);
    }
    const severity=kind==='rare'?3:kind==='raid'?1:0;
    const limit=day<=28?0:Math.min(severity,Math.floor(pool.length/10));
    const targets=[],shields=[],lost=[];
    const start=(seed>>>8)%Math.max(pool.length,1);
    // Mesmo com imunidade há um visitante visível, sem consumir proteções.
    const watch=n.watch?.day===day?n.watch:null;
    const count=watch?watch.waves.length:kind==='calm'?0:Math.min(pool.length,Math.max(1,limit));
    for(let i=0;i<count;i++){
      const wave=watch?.waves[i];
      if(wave?.index===null)continue;
      const index=wave?.index??pool[(start+i)%pool.length];
      if(wave&&(!exposed(v.plots[index])||wave.seed!==v.plots[index].seed))continue;
      targets.push(index);
      if(limit){
        const local=localGuards(s,index);
        if(local.length)for(const k of local){if(!shields.includes(k))shields.push(k);}
        else lost.push(index);
      }
    }
    for(const key of ['crystal','dog','blessing','bell']){
      if(n.armed[key]!==day)continue;
      shields.push(key);
      lost.splice(0,key==='crystal'?lost.length:1);
    }
    lost.splice(limit);
    for(const a of watch?.waves||[]){
      const i=lost.indexOf(a.index);
      if(a.hits===2&&i>=0){
        lost.splice(i,1);
        if(!shields.includes('pulse'))shields.push('pulse');
      }
    }
    return {kind,targets,shields,lost,limit,stopped:limit>0&&!lost.length,active:true};
  }
  // O relógio da campanha avança dez minutos em quatro segundos de jogo.
  // O pulso só funciona junto ao cultivo. As proteções passivas continuam disponíveis.
  const duration=36,reach=78,cost=2;
  // Um sulco removido desloca os índices seguintes. Manter a vaga preserva o prazo das outras ondas.
  function retire(v,index,removed=false){
    if(!v.nyx?.watch)return;
    for(const a of v.nyx.watch.waves){
      if(a.index===index)a.index=null;
      else if(removed&&a.index>index)a.index--;
    }
    cache.delete(v);
  }
  function tick(s,dt){
    const v=s.village,n=v?.nyx;
    if(!n||s.hour<18||night(s.day)!=='nyx')return;
    let w=n.watch;
    if(!w){
      const p=plan(s,s.day);
      if(!p.lost.length)return;
      w=n.watch={day:s.day,elapsed:0,next:0,waves:p.targets.map(index=>({index,seed:v.plots[index].seed,hits:0}))};
      cache.delete(v);
    }
    w.elapsed=Math.min(144,Math.max(w.elapsed+Math.max(0,dt),(s.hour-18)*24));
  }
  function threat(s){
    const v=s.village,w=v?.nyx?.watch;
    if(!w||w.day!==s.day||s.hour<18||s.scene!=='farm'||v.anexo||v.inGreenhouse)return;
    const p=scene(s);
    if(!p)return;
    for(const [i,a] of w.waves.entries()){
      const left=duration*(i+1)-w.elapsed;
      if(left<=0||!p.lost.includes(a.index))continue;
      const pos=(globalThis.FazendaVisual||require('./fazenda-visual.js')).location(a.index,s);
      const near=!!pos&&Math.hypot((s.x-pos.x)*1536,(s.y-pos.y)*1024)<=reach;
      return {index:a.index,hits:a.hits,pos,near,left,remaining:Math.max(0,w.next-w.elapsed),
        progress:Math.max(0,1-left/duration),area:v.plots[a.index].area||'farm'};
    }
  }
  const flashes=new WeakMap();
  function repel(s){
    const target=threat(s);
    if(!target)return;
    if(!target.near)return 'Aproxime-se do canteiro '+(target.index+1)+'.';
    if(target.remaining>0)return 'Aguarde o próximo pulso.';
    if(s.energy<cost)return 'O pulso precisa de 2 de vigor.';
    const v=s.village,w=v.nyx.watch,a=w.waves.find(row=>row.index===target.index);
    s.energy-=cost;w.next=w.elapsed+1;a.hits++;
    flashes.set(v,{day:s.day,start:w.elapsed,pos:target.pos,area:target.area,win:a.hits===2});
    cache.delete(v);
    return a.hits===2?'Sombra dispersa · canteiro '+(a.index+1)+' salvo.':'Pulso de luz · mais um para dispersar a sombra.';
  }
  function flash(s){
    const f=flashes.get(s.village),w=s.village?.nyx?.watch;
    if(f&&w&&f.day===s.day&&f.area===(s.village.farmArea||'farm')&&w.elapsed-f.start<1)
      return {...f,age:w.elapsed-f.start};
  }
  function sameCrops(v,entry){
    if(!entry.plan)return true;
    for(let i=0;i<v.plots.length;i++){
      const p=v.plots[i];
      if(entry.crops[i]!==exposed(p))return false;
    }
    return true;
  }
  function scene(s){
    const v=s?.village;
    if(!v?.nyx||s.hour<18||s.scene!=='farm'||v.inGreenhouse||v.anexo)return null;
    // O desenho é chamado a cada quadro. As opções e o fechamento sempre recalculam.
    const entry=cache.get(v);
    if(entry&&entry.day===s.day&&entry.hour===Math.floor(s.hour)&&entry.revision===v.decorRevision&&
      entry.plots===v.plots.length&&entry.scarecrows===v.scarecrows?.length&&sameCrops(v,entry))return entry.plan;
    const current=plan(s,s.day);
    const crops=current&&v.plots.map(exposed);
    cache.set(v,{day:s.day,hour:Math.floor(s.hour),revision:v.decorRevision,plots:v.plots.length,scarecrows:v.scarecrows?.length,plan:current,crops});
    return current;
  }
  function dawn(s){
    const v=s.village,n=v.nyx,day=s.day-1;
    if(day<1||n.last?.day>=day)return;
    const result=plan(s,day);
    if(!result)return;
    delete n.watch;cache.delete(v);
    for(const index of result.lost){
      const p=v.plots[index];
      // Preservar coordenadas, água da manhã, zona e treliça instalada.
      Object.assign(p,{seed:null,age:0,fert:false,tilled:true});
      for(const key of ['progress','mutation','bloom','pecked','birds','mulch','mulched','trellisUsed'])delete p[key];
    }
    const traces=result.kind==='calm'?0:result.stopped?3:1;
    n.traces+=traces;
    n.last={day,kind:result.kind,lost:result.lost,stopped:result.stopped,traces};
    for(const [key,d] of Object.entries(n.armed))if(d<=day)delete n.armed[key];
  }
  const numbers=ids=>ids.map(i=>i+1).join(', ');
  function describe(last){
    const outcome=last.lost.length?(last.lost.length===1?'Perda no canteiro ':'Perda nos canteiros ')+numbers(last.lost):last.stopped?'Defesa bem-sucedida':'Lavoura intacta';
    return names[last.kind]+' · '+outcome+(last.traces?' · Vestígios ×'+last.traces:'');
  }
  function report(s){
    const last=s.village?.nyx?.last;
    return last?.day===s.day-1?'Nyx · '+describe(last):'';
  }
  function forecast(s){
    if(!s.village?.nyx)return '';
    const day=night(s.day)==='nyx'?s.day:night(s.day+1)==='nyx'?s.day+1:0;
    if(!day){
      const d=nyxDay(s.day);
      if(d-s.day<=6)return 'Nyx em '+(d-s.day)+' dias · '+names[omen(s,d)]+' · prepare a vigília.';
      return report(s);
    }
    const p=plan(s,day);
    const risk=p.lost.length?(p.lost.length===1?'Em risco · canteiro ':'Em risco · canteiros ')+numbers(p.lost)+' · prepare a vigília':p.stopped?'Proteção suficiente':'Sem risco de perda';
    return 'Nyx '+(day===s.day?'hoje':'amanhã')+' às 18h · '+names[p.kind]+' · '+risk;
  }
  function info(s){
    const n=s.village.nyx,d=nyxDay(s.day),p=plan(s,d);
    const rows=['Nyx · '+Aldeia.farmDate(d)+' às 18h · '+names[p.kind],
      'Vigília ativa · chegue perto do canteiro marcado e pressione F ou toque na sombra duas vezes. Cada pulso usa 2 de vigor. Aguarde 1 s entre pulsos.',
      'Uma sombra alcança o cultivo a cada 36 s. A noite continua ao sair do campo. A perda é apurada ao amanhecer.',
      'Dormir cedo também encerra a vigília. Animais, estufa e primeira estação ficam protegidos.',
      'Até uma perda por dez cultivos externos. Máximo de três na alcateia e uma na incursão pequena.',
      'Em Organizar · pisos e jardim, cada lampião protege uma área de 7 × 7 ao redor da luz.',
      p.lost.length?(p.lost.length===1?'Risco atual · canteiro ':'Risco atual · canteiros ')+numbers(p.lost):'Nenhuma perda prevista com a lavoura atual.'];
    if(p.shields.length)rows.push('Proteção · '+p.shields.map(k=>guards[k]).join(', '));
    if(n.last)rows.push('Última noite · '+Aldeia.farmDate(n.last.day)+' · '+describe(n.last));
    return rows;
  }
  function actions(s){
    const v=s.village,n=v.nyx,d=nyxDay(s.day),p=plan(s,d),out=[];
    const active=s.day===d&&s.hour>=18;
    function offer(id,label,detail,reason,gold,cost,run){
      const missing=Object.entries(cost).filter(([key,num])=>(s.bag[items[key]]||0)<num).map(([k])=>Aldeia.label(items[k]));
      const disabled=reason||(s.gold<gold?'Faltam '+(gold-s.gold)+' de ouro.':missing.length?'Falta material · '+missing.join(', '):'');
      out.push({id:'v:nyx:'+id,label,detail,disabled,run(){
        if(disabled)return disabled;
        s.gold-=gold;
        for(const [key,num] of Object.entries(cost)){
          const item=items[key];provenance().take(s,'bag',item,num);
          if(!(s.bag[item]-=num))delete s.bag[item];
        }
        cache.delete(v);
        return run();
      }});
    }
    if(n.traces)offer('traces','Recolher vestígios ×'+n.traces,'Cada rastro rende uma fibra para a fazenda.','',0,{},()=>{
      const qty=n.traces;
      provenance().give(s,'bag',items.fiber,provenance().plain('earned',qty));
      s.bag[items.fiber]=(s.bag[items.fiber]||0)+qty;n.traces=0;
      return 'Fibras recuperadas ×'+qty;
    });
    const build=(id,label,detail,reason,gold,cost)=>offer(id,label,detail,n[id]?'Já instalado.':reason,gold,cost,()=>{
      n[id]=true;return label+' · pronto para a vigília.';
    });
    build('fence','Reforçar as cercas','4 madeiras e 2 pedras · cercas instaladas cobrem 7 × 7',
      v.landscape?.some(a=>a.kind==='fence')?'':'Instale uma cerca em Organizar · pisos e jardim.',0,{wood:4,stone:2});
    build('scarecrow','Encantar espantalhos','80 ouro · cada espantalho cobre 7 × 7',
      v.scarecrows?.length?'':'Monte um espantalho em Cultivos especiais.',80,{});
    if(!n.dog)build('dog','Adotar cão de guarda','140 ouro · reserve uma ração por vigília para proteger uma planta.','',140,{});
    function arm(id,label,detail,reason,cost){
      const disabled=n.armed[id]===d?'Preparado para esta noite.':reason||(!p.lost.length?'Sem perdas previstas.':'');
      offer(id==='dog'?'watch':id,label,detail,disabled,0,cost,()=>{
        if(id==='bell')s.energy-=12;
        n.armed[id]=d;return guards[id]+' · até o fim da noite de Nyx.';
      });
    }
    if(n.dog)arm('dog','Escalar cão de guarda','1 ração · protege uma planta','',{food:1});
    arm('blessing','Pedir bênção de Alihana','1 trigo · protege uma planta','',{wheat:1});
    arm('crystal','Ativar selo de cristal','1 cristal arcano · protege toda a lavoura','',{crystal:1});
    arm('bell','Tocar o sino contra as sombras','12 de vigor · afasta uma criatura depois das 18h',
      !active?'Aguarde a noite de Nyx.':s.energy<12?'Vigor insuficiente.':'',{});
    return out;
  }
  const api={prepare,valid,scene,dawn,forecast,report,info,actions,kindFor,omen,plan,tick,threat,repel,flash,retire,duration};
  globalThis.NoitesNyx=api;
  if(typeof module!=='undefined')module.exports=api;
})();
