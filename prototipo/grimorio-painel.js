'use strict';
const data=GrimorioDados;
let live=null;
const send=message=>parent.postMessage({book:true,...message},'*');
addEventListener('message',ev=>{
 if(ev.source!==parent||!ev.data?.bookState)return;
 const first=!live;live=ev.data.bookState;points=live.points;
 if(first){
   document.body.classList.add('campaign');
   // Começar na raiz da escola mais treinada, com preferência por Magia.
   t=points.reduce((best,row,i)=>sum(row)>sum(points[best])?i:best,t);
   n=1;
   $('effect').after($('practice'),$('buy'),$('report'),$('slots'));
   $('effect').before($('category'));
 }
 if(first&&live.party)$('npc').value=kits.findIndex(k=>'npc_'+k.key===live.party);
 render();
 $('report').textContent=live.report||'';
});
addEventListener('keydown',ev=>{if(ev.key!=='Escape')return;
 const open=ev.target.closest?.('.pathBox[open]');if(open){open.open=false;open.querySelector('summary').focus();return}
 const cancel=$('slots').querySelector('.shortcut-prompt button');
 if(cancel)cancel.click();else send({close:true})});
function shortcutBar(id,v){
 const box=$('slots'),current=v.action?live.slots.findIndex(slot=>slot?.action===v.action):-1;
 const locked=!v.action||!points[t][n];
 const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
 const title=make('strong',locked?(v.action?'Atalhos · aprenda para equipar':'Passiva · não ocupa atalho'):current<0?'Escolha um atalho':'Equipada no atalho '+(current+1));
 const bar=make('div',''),prompt=make('div','');
 bar.className='shortcut-bar';prompt.className='shortcut-prompt';
 prompt.setAttribute('role','status');
 box.append(title,bar,prompt);
 function reset(){
   bar.querySelectorAll('button').forEach(b=>b.removeAttribute('data-target'));
   prompt.replaceChildren();
   if(!locked&&v.block)prompt.textContent=v.block;
 }
 reset();
 live.slots.forEach((slot,index)=>{
   const key=index+1,active=index===current;
   const b=make('button',''),name=slot?.name||'Livre';
   b.type='button';b.disabled=locked||!!v.block&&!active;b.title=key+' · '+name;
   b.setAttribute('aria-pressed',String(active));
   b.setAttribute('aria-label','Atalho '+key+' · '+name+(active?' · Remover':slot?' · Substituir':' · Equipar'));
   b.append(make('kbd',key));
   if(slot?.icon){
     const canvas=make('canvas','');canvas.width=canvas.height=22;
     icon(canvas,...slot.icon);b.append(canvas);
   }else b.append(make('i',slot?'◆':'+'));
   b.append(make('span',name));
   const apply=()=>{
     if(!b.isConnected)return;
     box.querySelectorAll('button').forEach(el=>el.disabled=true);
     send({equip:id,slot:index,expected:slot?.action||null,clear:active});
   };
   b.onclick=()=>{
     reset();
     if(!slot&&current<0){apply();return}
     b.dataset.target='true';
     const cancel=make('button','Cancelar'),ok=make('button',active?'Remover':slot?'Substituir':'Mover');
     const change=active?'Retirar '+name+' do atalho '+key+'?':'Atalho '+key+' · '+name+' → '+node(n).label;
     prompt.append(make('strong',change));
     if(!active&&current>=0)prompt.append(make('span','O atalho '+(current+1)+' ficará livre.'));
     cancel.onclick=()=>{reset();b.focus({preventScroll:true})};
     ok.onclick=apply;
     prompt.append(cancel,ok);cancel.focus({preventScroll:true});
     prompt.scrollIntoView({block:'nearest'});
   };
   bar.append(b);
 });
}
function liveControls(){
 if(!live)return;
 const id=currentSkill().id,v=live?.skills[id],slots=$('slots');
 slots.replaceChildren();
 $('buy').disabled=!v||!!v.reason;
 $('buy').textContent=v?.reason||'Carregando…';
 $('buy').onclick=()=>{if(v&&!v.reason){$('buy').disabled=true;send({buy:id,rank:points[t][n]})}};
 if(!v)return;
 $('readout').textContent='Nível '+live.level+' · '+live.balance+(live.balance===1?' ponto disponível':' pontos disponíveis');
 const current=points[t][n],max=Grimorio.catalog[id].maxRank;
 $('kind').textContent+=' · Patente '+current+'/'+max;
 if(!v.reason)$('buy').textContent=(current?'Melhorar':'Aprender')+' · 1 ponto  ('+live.balance+' → '+(live.balance-1)+')';
 else if(v.reason==='Invista mais pontos nesta árvore.'){
   const missing=gates[tier(n)]-investment(t);
   $('buy').textContent='Invista mais '+missing+(missing===1?' ponto':' pontos')+' nesta árvore';
 }else if(v.reason==='Pré-requisito pendente.'){
   const required=extra(n)&&!points[t][extra(n)]?[extra(n)]:needs[n];
   $('buy').textContent='Requer '+required.map(i=>node(i).label).join(' ou ');
 }
 shortcutBar(id,v);
 // Técnica de entrada: progresso da prática e mestre que a ensina.
 if(v.entry){const p=document.createElement('p');p.className='entry-hint';p.textContent=v.entry;slots.prepend(p);}
}
const icon=globalThis.IconeGrimorio;
const {kits,levels}=data,$=id=>document.getElementById(id);
const trees=Grimorio.schools.map(s=>{
 const ids=s.rows.flat(),index=id=>ids.indexOf(id)+1;
 return {...s,ids,nodes:ids.map(id=>Grimorio.catalog[id]),rows:s.rows.map(r=>r.map(index)),
   needs:[[],...ids.map(id=>(s.needs[id]||[]).map(index).filter(Boolean))]};
});
$('specBox').open=innerWidth>1150;
const ranks=()=>trees.map(t=>Array(t.nodes.length+1).fill(0)),sum=row=>row.reduce((a,b)=>a+b,0);
let t=trees.findIndex(tree=>tree.ids.includes('M24')),n=trees[t].ids.indexOf('M24')+1,points=ranks(),past=[];
let rows,gates,needs;
const investment=i=>live?.investments?.[i]??sum(points[i]);
const total=()=>points.reduce((a,p,i)=>a+investment(i),0),node=i=>trees[t].nodes[i-1],currentSkill=()=>node(n),
 tier=i=>rows.findIndex(r=>r.includes(i)),label=i=>node(i).label;
const extra=i=>{
 const id=node(i).id,base=id[0];
 if(!'DSO'.includes(base))return 0;
 return trees[t].ids.indexOf(id.endsWith('24')?base+'20':id.endsWith('20')?base+'10':'')+1;
};
function selectSkill(id){
 const school=trees.findIndex(s=>s.ids.includes(id));if(school<0)return;
 t=school;n=trees[t].ids.indexOf(id)+1;render();
}
function blockers(i){
 const d=node(i);
 if(live)return [live.skills[d.id]?.reason].filter(Boolean);
 // A demonstração ignora a prática, mas respeita custos e pré-requisitos reais.
 const a={points:50-total(),ranks:{},grimPractice:{[d.id]:100}};
 trees.forEach((s,j)=>s.nodes.forEach((v,k)=>{a.ranks[v.storage]=points[j][k+1]}));
 return [Grimorio.check(a,d)].filter(Boolean);
}
$('undo').onclick=()=>{if(!past.length)return;const state=past.pop();({points,t,n}=state);Object.assign(simulation,state.simulation);render()};
$('reset').onclick=()=>{remember();points=ranks();simulation.specializations={};simulation.evolutions={};render()};
const groupNames=['Armas','Magia','Jornada'],groups=[...new Set(trees.map(s=>s.group))];
function navigation(){
 const group=trees[t].group;
 $('map').classList.toggle('dense',trees[t].rows.length>6);
 $('groups').replaceChildren();
 groups.forEach((g,i)=>{
   const b=document.createElement('button');
   b.textContent=groupNames[i];b.setAttribute('aria-pressed',g===group);
   b.onclick=()=>{if(g!==group){t=trees.findIndex(s=>s.group===g);n=1;render();$('groups').children[i].focus({preventScroll:true})}};
   $('groups').append(b);
 });
 $('nav').replaceChildren();
 trees.forEach((tree,j)=>{
   if(tree.group!==group)return;
   const b=document.createElement('button'),pic=document.createElement('canvas'),d=tree.nodes.find(d=>d.ultimate)||tree.nodes[0];
   pic.width=pic.height=22;icon(pic,d.k,d.i);
   b.append(pic,tree.name);b.dataset.school=tree.id;b.setAttribute('aria-pressed',j===t);
   b.classList.toggle('on',j===t);
   b.onclick=()=>{t=j;n=1;render();$('nav').querySelector('.on').focus({preventScroll:true})};
   $('nav').append(b);
 });
}
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function search(){
 const q=fold($('find').value.trim()),results=$('matches');
 results.replaceChildren();results.hidden=!q;if(!q)return;
 const rows=[];
 for(const tree of trees)for(const d of tree.nodes){
   const pair=Grimorio.duos.filter(p=>p.from===d.id||p.to===d.id).map(p=>p.name+' '+p.desc).join(' ');
   const title=fold(d.label),text=fold([title,d.id,d.effect,tree.name,pair,d.ultimate?'suprema':'',d.fx?'ativa':'passiva'].join(' '));
   if(q.split(/\s+/).every(w=>text.includes(w)))rows.push({tree,d,priority:title.includes(q)?0:1});
 }
 for(const tree of trees){
   for(const spec of Grimorio.specialties[tree.id])if(fold(spec.name).includes(q))rows.push({tree,d:tree.nodes[0],priority:1,kind:'spec',option:spec});
   for(const d of tree.nodes)for(const choice of Grimorio.evolutions[d.id]||[])if(fold(choice.name).includes(q))rows.push({tree,d,priority:1,kind:'evo',option:choice});
 }
 if(!rows.length)results.textContent='Nenhuma técnica ou caminho encontrado.';
 for(const {tree,d,kind,option} of rows.sort((a,b)=>a.priority-b.priority)){
   const b=document.createElement('button'),tag=document.createElement('small');
   tag.textContent=kind==='evo'?d.label+' · III':kind==='spec'?tree.name+' · Especialização':tree.name;tag.style.color=tree.color;b.append(option?.name||d.label,tag);
   b.onclick=()=>{$('find').value='';results.hidden=true;selectSkill(d.id);
     if(!kind){$('name').scrollIntoView({block:'nearest'});return}
     if(kind==='evo')compare(3);
     const box=$(kind+'Box');box.open=true;
     box.scrollIntoView({block:'nearest'});
     const button=Array.from(box.querySelectorAll('button')).find(b=>b.dataset.choice===option.id);
     (button&&!button.disabled?button:box.querySelector('summary')).focus({preventScroll:true});};
   results.append(b);
 }
}
$('find').oninput=search;$('find').onfocus=search;
$('find').onkeydown=e=>{
 if(e.key==='Escape'){e.stopPropagation();$('find').value='';search()}
 if(e.key==='Enter')$('matches').querySelector('button')?.click();
 if(e.key==='ArrowDown')$('matches').querySelector('button')?.focus();
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#searchBox'))$('matches').hidden=true});
function remember(){past.push({points:points.map(r=>r.slice()),t,n,simulation:structuredClone(simulation)})}
function graph(){
 const r=points[t],map=$('map'),h=map.clientHeight,w=map.clientWidth,pos={};
 let html='',paths='';
 rows.forEach((row,k)=>{
 const y=(k+.5)*h/rows.length;
 html+='<div class="tier" style="top:'+y+'px">'+gates[k]+' ✧</div>';
 row.forEach((i,j)=>{
 const indent=innerWidth<=800?0:34;
 const gap=(w-indent)/Math.max(3.15,row.length);
 const x=(w+indent)/2+(j-(row.length-1)/2)*gap;
 pos[i]=[x,y];const item=node(i);
 html+='<button aria-label="'+item.label+'" class="nd '+(item.fx?'':'pass ')+(r[i]?'owned':blockers(i).length?'':'can')+((item.ultimate||item.i===10||item.i===20)?' big':'')+(n===i?' selected':'')+'" style="--cell:'+(gap-9)+'px;left:'+x+'px;top:'+y+'px" data-i="'+i+'" data-id="'+item.id+'" aria-pressed="'+(n===i)+'"><canvas width="22" height="22"></canvas><i>'+'◆'.repeat(r[i])+'</i><span>'+item.label+'</span></button>';
 });
 });
 for(let i=1;i<=trees[t].nodes.length;i++)for(const j of [...needs[i],extra(i)].filter(Boolean)){
 const [x,y]=pos[j],[u,v]=pos[i],z=(y+v)/2;
 if(node(i).row-node(j).row>1){
   const edge=x<w/2?(innerWidth<=800?6:34)+node(j).row*5:w-8;
   paths+='<path class="'+(r[j]&&r[i]?'learned ':'')+(r[j]?'open ':'')+(i===n?'focus':'')+'" d="M'+x+' '+y+' L'+edge+' '+(y+h/15)+' V'+(v-h/15)+' L'+u+' '+v+'"/>';continue
 }
 if(extra(i)===j&&node(i).i===20){const mid=x+36;paths+='<path class="must '+(r[j]?'open ':'')+(i===n?'focus':'')+'" d="M'+x+' '+y+' L'+mid+' '+(y+h/14)+' V'+(v+-h/14)+' L'+u+' '+v+'"/>';continue}
 paths+='<path class="'+(r[j]&&r[i]?'learned ':'')+(r[j]?'open ':'')+(i===n?'focus ':'')+(extra(i)===j?'must':'')+'" d="M'+x+' '+y+' C'+x+' '+z+' '+u+' '+z+' '+u+' '+v+'"/>';
 }
 map.innerHTML='<svg class="lines" aria-hidden="true">'+paths+'</svg>'+html;
 map.querySelectorAll('button').forEach(b=>{
   const i=+b.dataset.i;
   icon(b.firstChild,node(i).k,node(i).i);
   if(live){
     const id=node(i).id;
     const slot=live.slots.findIndex(entry=>entry?.action&&entry.action===live.skills[id]?.action);
     if(slot>=0){
       const key=document.createElement('kbd');key.textContent=slot+1;
       b.append(key);
     }
     b.classList.toggle('trainable',!!live.skills[id]&&!live.skills[id].reason);
   }
   const status=r[i]?'Patente '+r[i]:blockers(i)[0]||'Disponível';
   b.title=node(i).label+' · '+status;
   b.setAttribute('aria-description',status);
 });
 map.querySelectorAll('button').forEach(b=>b.onclick=()=>{n=+b.dataset.i;render();
   const focus=innerWidth<=800?$('name'):$('map').querySelector('.selected');
   focus.tabIndex=innerWidth<=800?-1:0;
   focus.focus({preventScroll:true});
   if(innerWidth<=800)$('preview').scrollIntoView({block:'start'});
   else $('preview').scrollTop=0;});
}
function mastery(id,current){
 const box=$('practice'),pairs=$('duos'),d=Grimorio.catalog[id],link=$('seeDuos');
 box.hidden=!d.fx;pairs.replaceChildren();
 link.hidden=true;
 link.onclick=null;
 if(!d.fx)return;
 const uses=live?.skills[id]?.practice||0;
 const goal=Grimorio.threshold(id,current||1),cap=Grimorio.threshold(id,2);
 const label=$('practiceLabel'),bar=$('practiceBar');
 label.textContent=live?(current===3?'✦ Maestria III · completa':
    'Para '+(current===2?'III':'II')+' · '+uses+'/'+goal+' usos válidos · 1 ponto'):
    'Prática na campanha · II em '+Grimorio.threshold(id,1)+' usos · III em '+cap+' usos';
 bar.hidden=!live||current===3;
 if(!bar.hidden){bar.max=goal;bar.value=uses}
 const equipped=code=>live?.slots.some(slot=>slot?.action===Grimorio.catalog[code].action);
 for(const {from,to,name,desc} of Grimorio.duos){
   if(from!==id&&to!==id)continue;
   const other=Grimorio.catalog[from===id?to:from];
   const button=document.createElement('button'),title=document.createElement('strong'),order=document.createElement('span');
   button.type='button';
   button.classList.toggle('paired',!!(equipped(from)&&equipped(to)));
   title.textContent='✦ '+name+(live?(button.classList.contains('paired')?' · Equipada':' · Equipe ambas'):' · Sinergia');
   order.textContent=Grimorio.catalog[from].name+' → '+Grimorio.catalog[to].name;
   button.title='Ver '+other.name;
   button.append(title,order,desc);
   button.onclick=()=>{selectSkill(other.id);$('name').scrollIntoView({block:'nearest'})};
   pairs.append(button);
 }
 const count=pairs.childElementCount;
 if(!count)return;
 link.hidden=false;
 link.textContent=count===1?'✦ Ver sinergia':'✦ Ver '+count+' sinergias';
 link.onclick=()=>{pairs.firstElementChild?.focus({preventScroll:true});pairs.scrollIntoView({block:'center'})};
}
const simulation={specializations:{},evolutions:{}};
let pendingChoice=null;
function pathBox(kind,key){
 const spec=kind==='spec',box=$(kind+'Box'),source=spec?Grimorio.specialties:Grimorio.evolutions;
 const list=source[key]||[];
 box.hidden=!list.length;
 if(!list.length)return;
 const local=spec?simulation.specializations:simulation.evolutions;
 const selected=(live?live.choices[kind][key]:local[key])||'none',active=list.find(v=>v.id===selected);
 const lock=id=>live?.locks[kind][key]?.[id];
 const summary=box.querySelector('summary'),panel=box.querySelector('.pathList'),foot=box.querySelector('.pathFooter');
 const spent=investment(t),title=document.createElement('span');
 const eligible=spec?spent>=15:points[t][n]===3;
 title.textContent=active?.name||(!live?'Comparar':eligible?'Escolher':spec?spent+'/15 pontos':'Requer III');
 summary.replaceChildren((spec?'✦ Especialização':'✧ Evolução III')+' · ',title);
 panel.replaceChildren();foot.replaceChildren();
 function choose(id){
   if(live){
     pendingChoice={kind,key,id};
     box.querySelectorAll('button').forEach(b=>b.disabled=true);
     send({choice:{kind,key,id,expected:selected}});
   }else{
     remember();$('undo').disabled=false;
     if(id==='none')delete local[key];else local[key]=id;
     compare(spec?rank:3);
     (Array.from(panel.children).find(b=>b.dataset.choice===id)||summary).focus({preventScroll:true});
   }
 }
 for(const choice of list){
   const b=document.createElement('button'),name=document.createElement('b');
   b.type='button';b.className='path';b.dataset.choice=choice.id;
   name.textContent=choice.name;
   b.append(name,choice.desc);b.setAttribute('aria-pressed',selected===choice.id);
   b.disabled=!!live&&(selected===choice.id||!!lock(choice.id));
   b.onclick=()=>choose(choice.id);panel.append(b);
 }
 const note=document.createElement('span');
 const blocked=list.filter(o=>o.id!==selected).map(o=>lock(o.id)).find(Boolean);
 note.textContent=!live?(spec?'Simulação livre · requer 15 pontos na árvore na campanha.':'Simulação livre · escolha uma opção para visualizar III.'):
   blocked||'Sem custo · altere fora de combate.';
 foot.append(note);
 if(active){
   const b=document.createElement('button');b.type='button';
   b.textContent=spec?'Retirar':'Usar original';b.disabled=!!lock('none');
   b.onclick=()=>choose('none');foot.append(b);
 }
 if(pendingChoice?.kind===kind){
   if(pendingChoice.key===key){
     summary.focus({preventScroll:true});
     if(live.report)note.textContent=live.report;
   }
   pendingChoice=null;
 }
}
function render(){
 ({rows,gates,needs}=trees[t]);
 if(live)$('report').textContent='';
 const tree=trees[t],r=points[t],a=node(n),why=blockers(n),spent=total(),req=needs[n];
 document.body.style.setProperty('--a',tree.color);
 navigation();
 $('readout').textContent='Simulação · '+spent+' / 50 pontos';
 $('meter').innerHTML=trees.map((o,i)=>'<div style="width:'+investment(i)*2+'%;background:'+o.color+'"></div>').join('');
 $('title').textContent=tree.title;$('desc').textContent=tree.desc;
 $('spent').textContent=r.filter(Boolean).length+' / '+tree.nodes.length+' aprendidas · '+investment(t)+' pontos';
 $('undo').disabled=!past.length;
 graph();
 $('kind').textContent=currentSkill().id+'  ·  '+(a.fx?'Ativa':'Passiva')+'  ·  Camada '+(tier(n)+1);
 $('name').textContent=a.label;$('film').setAttribute('aria-label','Demonstração de '+a.label);
 $('category').textContent=a.fx?'Efeito':'Quando se aplica';

 $('req').textContent=req.length?'Exige '+gates[tier(n)]+' ponto(s) na árvore e '+(extra(n)?label(extra(n))+' mais ':'')+(req.length>1?'uma entre ':'')+req.map(label).join(' / '):'Raiz da árvore · sem pré-requisitos';
 if(a.ultimate&&tree.nodes.length<24)$('req').textContent+=' · 13 pontos no conjunto '+(a.k===2?'de Magia':'de Pesado e Leve');
 $('why').textContent=why.length===1&&why[0].startsWith('Aprenda')?'Aprenda o talento anterior.':why.filter(w=>!w.startsWith('Aprenda')&&!w.startsWith('Exige')).join(' · ')|| (why.length?'Pré-requisito pendente':'');
 $('buy').textContent=r[n]===(a.fx?3:2)?'Patente máxima':r[n]?'Melhorar · 1 ponto':'Aprender · 1 ponto';$('buy').disabled=!!why.length;
 $('buy').onclick=()=>{if(!blockers(n).length){remember();r[n]++;render()}};
 mastery(currentSkill().id,r[n]);
 companion();liveControls();compare(live?r[n]+1:Math.max(1,r[n]));
}
const canvas=$('film'),ctx=canvas.getContext('2d'),base=new Image();base.src='arte/personagem.png';
const {cos,sin,PI,round}=Math,tau=2*PI,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*cos(PI*clamp(x));
let speed=1,playing=true,last=0,age=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function restart(){age=reduced?1300:0;playing=!reduced;sync();paint()}
function sync(){$('play').textContent=playing?'Pausar':'Continuar';$('time').value=age}
$('play').onclick=()=>{playing=!playing;sync()};
$('speed').onclick=()=>{speed=speed===1?.5:1;$('speed').textContent=speed===1?'1×':'½×'};
$('replay').onclick=()=>{age=0;playing=true;sync()};
$('time').oninput=()=>{age=+$('time').value;playing=false;sync();paint()};
function loop(now){if(playing){age=(age+Math.min(65,now-(last||now))*speed)%duration();paint();$('time').value=age}last=now;requestAnimationFrame(loop)}
base.onload=()=>paint();
const {box,line,oval,halo,arc,spark,blast}=GrimorioEfeitos.brushes(ctx);
const stone=['#304043','#35484b','#334449','#344347'];
function dummy(x,y,hit,dark=false){
 ctx.save();if(dark)ctx.globalAlpha=.6;
 oval('#081a22aa',x,y,21,5);box('#20191b',x-15,y-6,30,7);box('#985e38',x-13,y-5,26,3);
 box('#462b28',x-4,y-46,8,41);box('#c28a4c',x-2,y-45,4,37);
 ctx.translate(round(x),round(y-5));ctx.rotate(.15*hit);
 box('#261e23',-22,-33,44,7);box('#a97042',-21,-32,42,4);
 box('#1d1a22',-13,-41,26,32);box('#7c4538',-11,-40,22,28);
 box('#da9d51',-9,-40,16,26);box('#392630',-10,-30,20,6);
 box('#33262a',-9,-58,18,16);box('#c08142',-7,-57,14,13);
 box('#edbb69',-6,-56,10,6);box('#40262a',-8,-52,16,3);
 for(let j=0;j<4;j++)box(['#34222a','#d39863','#873a30','#f7d098'][j],-7+2*j,-34+2*j,14-j*4);
 if(hit>.3)box('#fff2c8af',-11,-39,22,26);ctx.restore()
}
const survIDs=['','instinto_sobrevivencia','','isca_improvisada','','kit_emergencia','sinal_retirada','','isca_improvisada','','campo_seguro','','','kit_emergencia','','sinal_retirada','kit_emergencia','instinto_sobrevivencia','last_breath','','last_breath'];
const craftIDs=['','field_patch','','bomba_improvisada','','irrigador_portatil','quick_repair','','marca_eficiencia','quick_repair','quick_repair','bomba_improvisada','quick_repair','marca_eficiencia','field_patch','marca_eficiencia','field_patch','quick_repair','quick_repair','','quick_repair'];
function actor(x,y,a,f){
 const {k:t,i:n,id:code}=currentSkill();
 const idx=n>19?({20:18,21:5,22:17,23:6,24:20})[n]:n;
 let id=['sword_steel','bow_steel','wand_simple','sword_iron','hammer_iron'][t];
 const grip=Grimorio.grip(currentSkill());
 if(grip==='dual'||!t&&n===4)id='dagger_steel';
 if(grip==='heavy'||!t&&n===9)id='hammer_steel';
 const opt={id:'weapon_'+id,dir:dirs8[facing],action:a,suit:['mail','leather','robe','leather','leather'][t],carry:'hand',inHand:true,level:0,sparkTime:age/1000};
 const phase=clamp(f)*.999;
 if(!grip&&t===0&&[7,14,19].includes(n))opt.shield=true;
 if(t>=2){
 let p,spell;
 if(t===2){
 spell=n>24&&currentSkill().fx?PoderesVisuais.pose(currentSkill().action):'arcana/'+MagiasVisuais.bookGesture(n);
 p={action:'arcana',dir:dirs8[facing],age:phase*800,t:phase};
 }else if(t===3&&survIDs[idx]){
 const key='skill_survival_'+survIDs[idx];p=SobrevivenciaVisual.body(key,dirs8[facing],phase*SobrevivenciaVisual.moves[key].end);
 }else if(t===4&&craftIDs[idx]){
 const key='skill_crafting_'+craftIDs[idx];p=OficioVisual.pose(key,dirs8[facing],phase*OficioVisual.actions[key].end);
 }
 if(p){opt.gesture=GestosEquipados.gesture(p,spell||p.action);opt.action='idle';opt.empty=true;opt.inHand=false;opt.carry='back'}
 }
 const martial=t<2&&currentSkill().fx;
 const sample=martial?GestosEquipados.technique(opt,currentSkill(),rank,(age-1150+Grimorio.windMs(currentSkill()))/1000):null;
 if(martial&&sample==null)opt.action='idle';
 const count=Piloto.frames(opt.action,opt.id),frame=sample??(opt.action==='idle'?Math.floor(age/130)%12:Math.round(phase*(count-1)));
 ctx.save();ctx.translate(round(x)-80,round(y)-107-(opt.lift||0));Oficina.paint(ctx,base,opt,frame);ctx.restore();
 const hand=Piloto.pose(opt,frame).limbs[t===1?0:1].hand;return [x+hand[0],y-3+hand[1]]
}
let previewProfile;
let withoutWill=false;
function showWill(d,p){
 const supported=Grimorio.willSpells.has(d.id);
 $('willPanel').hidden=!supported;
 if(!supported)return;
 $('willSim').hidden=!!live;
 const points=p.willPoints,bonus=p.areaBonus;
 const measure=profile=>d.id==='M08'?Grimorio.halfWidth(d.id,Grimorio.forwardRange,profile)*2:
   (d.id==='M23'?2:1)*profile.radius;
 const normal={...p,areaBonus:0,radius:p.normalRadius};
 const before=measure(normal),after=measure(p);
 const label=({M08:'Largura no fim do cone',M23:'Comprimento',M24:'Raio de dispersão'})[d.id]||'Raio';
 const off=withoutWill&&bonus>0;
 $('willLabel').textContent='Vontade investida '+points+' · +'+bonus+'%';
 $('willReadout').textContent=label+' · '+fmt(before/20)+' m → '+fmt(after/20)+' m';
 $('willBase').style.width=100/1.24+'%';
 $('willGain').style.width=off?'0%':(after/before-1)*100/1.24+'%';
 $('willToggle').disabled=!bonus;
 $('willToggle').setAttribute('aria-pressed',String(off));
 $('willToggle').textContent=off?'Ver com bônus':'Ver sem bônus';
 previewProfile=off?normal:p;
}
$('willToggle').onclick=()=>{
 withoutWill=!withoutWill;
 const d=Grimorio.catalog[currentSkill().id];
 sheet(d,rank);paint();
};
$('willPoints').onchange=()=>{withoutWill=false;compare(rank)};
let rank=1;
const cache=new Map();
function emblem(k,id,x,y,size){let key=k*100+id;if(!cache.has(key)){let v=document.createElement("canvas");v.width=v.height=22;icon(v,k,id);cache.set(key,v)}ctx.drawImage(cache.get(key),round(x-size/2),round(y-size/2),size,size)}
const duration=()=>Math.max(3000,2350+1000*(previewProfile?.duration||0));
const fmt=value=>Number(value.toFixed(2)).toLocaleString('pt-BR');
const materials={O01:'kit básico',O06:'kit padrão',O05:'carga de irrigação',O03:'bomba',O20:'bomba',S03:'isca',S05:'bandagem',S10:'provisão de acampamento'};
function sheet(d,q){
 const id=d.id,liveProfile=live?.skills[id]?.stats[q-1];
 const level=Number($('heroLevel').value);
 $('levelPicker').hidden=!!live||!d.fx;
 const base=Grimorio.reference(d,q),p=liveProfile||Grimorio.reference(d,q,level,Number($('willPoints').value),simulation);
 previewProfile=p;
 showWill(d,p);
 const table=$('stats');table.replaceChildren();
 function row(key,value){
   const tr=document.createElement('div'),label=document.createElement('span'),amount=document.createElement('b');
   amount.textContent=value;
   label.textContent=key;tr.append(label,amount);table.append(tr);
 }
 function note(text){const el=document.createElement('small');el.textContent=text;table.append(el)}
 $('effect').textContent=d.effect.replace(/\{([^}]+)\}( s\b)?/g,(_,list,unit)=>{
   if(d.newSkill&&d.fx)return list.split('|').slice(0,q).map((part,index)=>'I'.repeat(index+1)+' · '+part).join('\n');
   return unit&&p.seconds?fmt(p.seconds)+unit:list.split('|')[q-1]+(unit||'');
 });
 if(!d.fx){
   row('Passiva','Sem custo ou recarga');
   const triggered=['C19','C22','D19','D22','M17','M19','M22'].includes(id);
   row('Ativação',['C17','D17','O19'].includes(id)?'Após escolher o foco':triggered?'Ao cumprir a condição':'Automática');
   note(triggered?'O nome aparece na luta quando a passiva entra em ação. Não é preciso apertar um botão.':'A cena ilustra o benefício. Ele vale automaticamente nas condições descritas, sem ocupar atalho.');return;
 }
 const grip=Grimorio.grip(d);
 if(grip){
   const tip=document.createElement('strong');
   tip.textContent=(liveProfile?.gripReason?'Bloqueada · ':'')+Grimorio.gripLabels[grip];
   tip.style.display='block';
   $('effect').prepend(tip);
 }
 if(liveProfile?.gripReason)note('Bloqueada com o equipamento atual. '+liveProfile.gripReason);
 if(p.resonanceBonus)row('Afinidade elemental','+'+Math.round(p.resonanceBonus*100)+'% de potência');
 const cost=[p.mana?p.mana+' mana':p.energy+' vigor'];
 if(p.bloodCost>0)cost.push(p.bloodCost+' PV');
 if(materials[id])cost.push('1 '+materials[id]);
 if(d.k===1&&d.damage)cost.push('1 flecha');
 row('Custo por uso',cost.join(' + '));row('Recarga',p.cd+' s');
 if(live&&d.school==='necromancy')row('Ecos disponíveis',(live.echoes||0)+' / 3');
 const familiar=EscolasCatalogo.familiars[id];
 if(familiar){
   row('Duração base',familiar.seconds[q-1]+' s');
   row('Vida',familiar.hp[q-1]+' PV · só sofre dano de magias inimigas');
   row('Intervalo entre golpes',String(familiar.interval).replace('.',',')+' s');
   note('Segue você e busca outra presa após o abate. Uma invocação por vez. Repita o atalho para dar uma ordem sem gastar mana.');
 }
 if(d.damage||familiar){
   const damage=profile=>Math.round(familiar?profile.power*familiar.ratio:Grimorio.perHit(d,profile)*(id==='M05'&&q===3?.82:1));
   const first=['M24','D10','O20','O21'].includes(id);
   row(first?'Dano base inicial':'Dano base por acerto',damage(base));
   if(liveProfile||level>1||simulation.specializations[d.school]||simulation.evolutions[id])row(liveProfile?'Com seu herói':'Simulação · nível '+level,damage(p)+(first?' no primeiro acerto':' por acerto'));
   if(liveProfile&&p.mastery<1)note('Equipamento atual reduz o dano em '+Math.round(100*(1-p.mastery))+'%. Use uma arma adequada de grau superior ou reforce a sua.');
   if(first)note('No mesmo alvo, cada repetição conserva '+(id==='M24'?76:60)+'% do acerto anterior, até o mínimo de 20% do inicial.');
 }else row('Dano direto','Nenhum');
 if(Grimorio.restore.has(id))row('Cura direta',p.heal+' PV');
 if(id==='S18')row('Vigor recuperado',p.heal);
 if(id==='S21'||id==='A5')row('Cura por pulso',Math.ceil(p.heal/p.count)+' PV');
 if(Grimorio.shield.has(id))row('Barreira',p.heal+' pontos');
 if(['O01','O06','O10'].includes(id))row('Reparo','Até '+p.repair+' de durabilidade');
 if(p.count>1)row('Sequência',p.count+' '+(id==='M24'?'meteoros':id==='S21'?'pulsos':'impactos')+' em '+fmt(p.duration)+' s');
 if(d.damage||Grimorio.shield.has(id)||Grimorio.restore.has(id)||id==='S21'){
   const weapon=['arma corpo a corpo','arco','cajado ou varinha','','martelo'][d.k];
   const scale=d.k===0&&p.attribute==='dexterity'?fmt(AventuraDados.build.finesse*100)+'% da Destreza':['Força','Destreza','Inteligência','Constituição','Inteligência'][d.k];
   const labels={strength:'Força',dexterity:'Destreza',intelligence:'Inteligência',constitution:'Constituição',breath:'Fôlego',willpower:'Vontade'};
   const affinity=Object.entries(p.weights||{}).filter(([k,v])=>labels[k]&&v>0).map(([k,v])=>Math.round(v*100)+'% '+labels[k]).join(' + ');
   row('Escala com',(affinity||labels[p.attribute]||scale)+(d.damage&&weapon?' + '+weapon:''));
 }
 if(id==='M01'&&q>=2)row('Explosão','Até dois vizinhos a '+p.radius+' px · 40% do dano base');
 else if(['L3','N1','N2','N3','N5','C01','C11','C16','C18','D01','D03','D06','D11','D13','D18','D24','M01','M03','M21','S08','O08'].includes(id))row('Alvo','Uma presa');
 else if(['M10','D16','O23'].includes(id))row('Alvos em cadeia',id==='M10'?(q===3?'5 + 1 molhado':q>1?5:4):q>1?4:3);
 else if(['D05','D08','D20','D21','M08'].includes(id))row('Alvos à frente',id==='D20'?5:id==='D08'?2+q:3);
 else if(Grimorio.areas.has(id)){
   row(Grimorio.showers.has(id)?'Raio de dispersão':'Raio da área',fmt(p.radius/20)+' m');
   if(Grimorio.showers.has(id))row('Raio do primeiro impacto',fmt(Grimorio.firstImpactRadius/20)+' m');
   if(['M11','M13','M20'].includes(id))note('Escultura Arcana soma um bônus fixo ao raio.');
   if(!Grimorio.willSpells.has(id))note('A patente II amplia o raio da habilidade.');
 }
 if(id==='D01'){
   const prey=AventuraDados.skills.skill_ranged_marked_prey;
   row('Dano à distância na presa','+'+fmt(100*(prey.rangedBonus+(q-1)*prey.rangedBonusPerRank))+'%');
 }
 if(q===3&&globalThis.AparicoesVaalara?.gods[id])row('Manifestação',AparicoesVaalara.gods[id]);
 if(Grimorio.willSpells.has(id))note('Cada 5 pontos investidos em Vontade aumentam a medida base em 3%, até 24% com 40 pontos.');
 if(d.k===2&&d.damage)note('Encantamento do mesmo elemento na arma principal dá +8% de potência. Gelo ou eletricidade com água dão +4%.');
 if(['N2','N4','N7'].includes(id))note('Requer eco de Toque do Véu ou Poça de Veneno com Toque do Véu aprendido.');
 if(q===3&&['N5','N6'].includes(id))note('Com um eco, ativa o efeito adicional da patente III.');
 if(d.damage&&d.k===1)note('Requer arco em boas condições. Uma flecha cobre toda a sequência.');
 if(['M01','M05','M24','O03'].includes(id))note('Breu aumenta o dano em 32% e é consumido.');
 if(['M03','M08','M10','M18','O23'].includes(id))note('Contra alvos molhados, +32% de dano.');
 if(id==='N1')row('Alcance do toque',q===1?'2 m':'3 m');
 if(id==='P1')note('Requer martelo, machado ou arma pesada.');
 if(d.newSkill&&d.school==='light')note('Requer adaga ou espada de uma mão.');
 if(d.damage&&['heavy','crafting'].includes(d.school))note('A partir do quarto alvo, o impacto conserva '+(d.school==='heavy'?72:55)+'% do dano.');
 if(d.damage)note('Base no nível 1 sem bônus, antes da defesa e dos críticos.');
 const description=Grimorio.describe?.(id,q);
 if(description)note(description);
 if(d.ultimate)note('Suprema · apenas uma equipada por vez.');
}
function compare(q){
 const d=Grimorio.catalog[currentSkill().id];
 withoutWill=false;
 rank=Math.min(q,d.maxRank);
 pathBox('spec',trees[t].id);pathBox('evo',d.id);
 $('rank3').hidden=d.maxRank<3;
 for(let j of [1,2,3])$('rank'+j).setAttribute('aria-pressed',j===rank);
 sheet(d,rank);
 $('time').max=duration();
 restart()
}
$('heroLevel').onchange=()=>compare(rank);
$('rank3').onclick=()=>compare(3);
$('rank1').onclick=()=>compare(1);$('rank2').onclick=()=>compare(2);
let facing=1;
const dirs8=['right','downright','down','downleft','left','upleft','up','upright'],names8=['Leste','Sudeste','Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste'];
function turn(d){facing=(d+8)%8;$('bearing').textContent=names8[facing];restart()}
$('prev').onclick=()=>turn(facing-1);$('next').onclick=()=>turn(facing+1);
canvas.onclick=e=>{const b=canvas.getBoundingClientRect();turn(round(Math.atan2((e.clientY-b.top)/b.height-.5,(e.clientX-b.left)/b.width-.5)*4/PI))};
function stage(time){
 box('#182526',0,0,320,224);
 for(let j=0;j<16;j++)for(let i=-1;i<6;i++){
 let x=i*64+(j%2)*32,y=j*16;
 ctx.beginPath();ctx.moveTo(x-31,y);ctx.lineTo(x,y-15);ctx.lineTo(x+31,y);ctx.lineTo(x,y+15);ctx.closePath();ctx.fillStyle=['#364443','#414c46','#3f4b46','#3b4743'][(j*7+i*11+13)%4];ctx.fill();
 line('#5d6253',x-30,y,x,y-15);box('#212e2d90',x+(i*j%19),y,5,2)}
 for(let x of [18,302])for(let y of [47,203]){
 oval('#141a1c99',x,y,20,7);box('#26222a',x-12,y-27,24,28);box('#625452',x-9,y-26,18,23);box('#423738',x+1,y-21,8,17);box('#252125',x-14,y-28,28,8);box('#ad7845',x-12,y-26,24,3);
 halo('#ff993e',x,y-33,36+3*sin(time*8));for(let i=0;i<8;i++)box(i%2?'#ffac32':'#ffec98',x-8+i*2,y-31-(i*7+time*22)%12,4,9)}
}
// O tempo é absoluto para permitir pausar, voltar e trocar a patente sem simular dano.
function previewEffects(d,from,aim,targets){
 const p=previewProfile,wind=PoderesVisuais.windMs(d),elapsed=age-1150+wind;
 if(elapsed<0)return;
 const zoom=1.25,W=PisoCaverna.width,H=PisoCaverna.height;
 const point=([x,y])=>({x:x/(zoom*W),y:y/(zoom*H)});
 const origin=point(from),goal=point(aim);
 const emit=(kind,ms,start,end,details)=>{
   if(ms<0||ms>1150)return;
   const ev={kind,study:true,evolution:p.evolution,areaBonus:p.areaBonus,scene:'cave',art:d.action,rank,...start,tx:end.x,ty:end.y,...details};
   PoderesVisuais.drawEvent(ctx,ev,ms,W,H);
 };
 const chain=d.id==='M10'||d.id==='O23'||d.id==='D16';
 const cast={id:d.id,from:origin,...goal,p,rank,step:0,start:0,run:1,floor:1};
 ctx.save();ctx.scale(zoom,zoom);
 emit('grim',elapsed,origin,goal,{radius:p.radius,...(d.id==='M16'?{departure:point(targets[0])}:{})});
 for(let step=0;step<p.count;step++){
   const ms=elapsed-wind-Grimorio.pulseDelay(p,step)*1000;
   if(ms<0)break;
   cast.step++;
   if(ms>1150)continue;
   const {x,y,radius}=Grimorio.pulsePoint(d.id,p,step,goal,W,H);
   const end={x,y};
   emit('grimPulse',ms,origin,end,{...(d.id==='M16'?{departure:point(targets[0])}:{}),code:d.id,step,radius,chained:d.id==='M10'});
   if(chain){
     let previous=origin;
     targets.forEach((target,i)=>{
       const next=point(target);
       if(d.id==='D16'){
         if(i)emit('grimPulse',ms,previous,next,{code:'ricochet',step:i});
       }else emit('grimPulse',ms,previous,next,{code:'chain',step:d.id==='M10'?i:undefined,radius:10});
       previous=next;
     });
   }
 }
 if(cast.step<p.count)GrimorioEfeitos.fields(ctx,{scene:'cave',adv:{
   clock:elapsed/1000,run:1,floor:1,grimCasts:[cast]
 }},W,H);
 ctx.restore();
}
function paint(){
 const up=rank>=2,d=currentSkill(),t=d.k,n=d.i;
 let time=age/1000,f=clamp((time-.28)/1.18),z=time-1.15,pulse=sin(f*PI),fade=clamp((time-.49)*4)*clamp((duration()/1000-.09-time)*3);
 const passive=!d.fx,ink=trees.find(s=>s.id===d.school).color;
 ctx.imageSmoothingEnabled=false;stage(time);if(!base.naturalWidth)return;
 const a=facing*PI/4,c=cos(a),s=sin(a),self=passive||Grimorio.self.has(d.id);
 const chain=d.id==='M10'||d.id==='O23'||d.id==='D16';
 const dist=self?0:chain?94:t===0?74:t===4?134:123,loc=(u,v=0,h=0)=>[160+c*(u-dist/2)-s*v,(d.id==='C24'?151:134)+.61*(s*(u-dist/2)+c*v)-h];
 const move=!passive&&t<2&&Grimorio.steps[d.id]?
   Grimorio.steps[d.id]*.75*GestosEquipados.travel(d,z+Grimorio.windMs(d)/1000):t===3&&n===6?27-55*ease(f):t===2&&n===16?dist*ease((f-.34)*3):t===3&&[7,11,19].includes(n)?64*ease(f)-32:0;
 const [hx,hy]=loc(move,0,0),[x,y]=loc(dist);
 const multi=t===2&&[10,18,24].includes(n)||t===1&&[5,8,20,21].includes(n)||t===4&&[20,23].includes(n);
 const targets=chain?[[dist-24,0],[dist+23,-62],[dist+70,0],[dist+23,62]]
   .slice(0,d.id==='M10'?4:3).map(([u,v])=>loc(u,v)):self&&d.damage?[loc(52,-30),loc(-52,30)]:t===0&&n===11?[loc(87,(c*s>0?-1:1)*60)]:t===1&&n===20?[-2,-1,0,1,2].map(j=>loc(dist-23*Math.abs(j),j*40)):multi?(t===1&&[8,21].includes(n)?[loc(66,-18),loc(109),loc(153,18)]:[loc(dist-26,-47),[x,y],loc(dist-24,47)]):[[x,y]];
 const show=!EscolasCatalogo.summons.has(d.id)&&(d.damage||(!self&&!(t===4&&[5,21].includes(n))&&!(t===3&&[11,15,16,24].includes(n))&&!(t===2&&[14,16,23].includes(n))));
 const action=t===0?([3,7,8,14,19,23,24].includes(n)||d.id==='L1'?'guard':[9,10,13,16].includes(n)||d.id==='P1'?'heavy':n===12?'dodge':'light'):t===1?(n===1||passive?'aim':'shot'):t===3&&[7,11,19].includes(n)?'dodge':t===3&&n===4?'guard':t===4&&n===2?'draw':'idle';
 let hand;
 const drawHero=()=>{oval('#08141599',hx,hy,21,6);hand=actor(hx,hy,action,f)};
 if(!passive&&rank>=2){
   globalThis.AparicoesVaalara?.draw(ctx,d.id,hx,hy,age-1150+PoderesVisuais.windMs(d),Math.min(48,(hy-3)*.36),rank);
 }
 if(d.id==='C24'&&rank<3){
   ctx.save();ctx.scale(1.25,1.25);
   GrimorioEfeitos.guardianBehind(ctx,hx/1.25,hy/1.25,age-1150,rank);
   ctx.restore();
 }
 const entities=[[hy,drawHero]];
 if(show)targets.forEach(([u,v],j)=>entities.push([v,()=>{
   const delay=d.id==='M10'?j*.029:0;
   const impact=z-delay;
   dummy(u,v,impact<0?0:clamp(1-impact*5));
 }]));
 if(t===3&&n===16||t===0&&n===22||t===1&&n===22){let [xx,yy]=t===3?loc(dist):[hx+(t===1&&c<-.1?62:-62),hy+15];entities.push([yy,()=>{let x=xx,y=yy;oval('#12172699',x,y,20,6);ctx.save();ctx.translate(round(x)-80,round(y)-107);Oficina.paint(ctx,base,{id:'weapon_bow_steel',action:'idle',dir:dirs8[(facing+4)%8],suit:'robe',carry:'back'},round(time*6)%12);ctx.restore()}]);}
 if(t===4&&n===5)for(let j=-1;j<=1;j++){let [u,v]=loc(dist,32*j);oval('#654435',u,v,19,9);box('#82ae56',u-4,v-8,8,9);if(z>0)oval('#5abbde99',u,v,15,6)}
 if(t===4&&[1,6,10].includes(n)){let [u,v]=loc(42);entities.push([v,()=>{box('#282730',u-14,v-17,28,18);box('#757481',u-11,v-16,22,15);box('#c2b699',u-20,v-23,40,8);blast(u,v-21,z*2,'#ffcb6e')}])}
 entities.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 if(!passive){
   globalThis.EscolasEfeitos?.preview?.(ctx,d.id,hx,hy,z,rank);
   previewEffects(d,[hx,hy],chain?targets[0]:self?[hx,hy]:[x,y],d.id==='M16'?[loc(0)]:targets);
   return;
 }
 ctx.save();ctx.globalAlpha=fade;
 const idx=[2,4,7,9,12,14,17,19].indexOf(n),cap=n>24?d.label:n===22?["Guarda partilhada","Marca estendida","Mana recuperada","Kit poupado","Material recuperado"][t]:[
 ['Vigor poupado','Retomada rápida','Postura firme','Quebra extra','Vigor recuperado','Bloqueio firme','Ritmo pronto','Sem recuo'],
 ['Mira estável','Preparo rápido','Carga mantida','Vigor poupado','Marca na névoa','Penetração','Precisão','Vigor recuperado'],
 ['Custo reduzido','Pausa de mana','Preparo rápido','Custo estável','Passagem livre','Molhado','Concentração','Reação térmica'],
 ['Fôlego','Dano reduzido','Piso instável','Saciedade','Degelo','Calor reduzido','Gás detectado','Vigor recuperado'],
 ['Troca rápida','Veio revelado','Acesso rápido','Reparo reforçado','Ajuste mantido','Peça recuperada','Durabilidade','Margem do lote']][t][idx];

 const passiveAge=age-700;
 Assinaturas.passive(ctx,d.id,hx,hy,passiveAge,rank);
 if(n===22&&t<2)Assinaturas.passive(ctx,d.id,hx+(t===1&&c<-.1?62:-62),hy+15,passiveAge-130,rank);
 ctx.font='bold 13px Georgia, "Times New Roman", serif';ctx.textAlign='center';box('#101621de',76,13,168,24);ctx.fillStyle=ink;ctx.fillText(cap,160,30)
 ctx.restore();

}
function companion(){
 const k=kits[+$('npc').value],level=live?.levels[k.key]||1;
 $('mode').hidden=!live;
 if(live)$('allyMode').value=live.allyMode||'pair';
 $('allyMode').onchange=()=>send({allyMode:$('allyMode').value});
 $('comp').innerHTML='<h3>'+k.role+' · Nível '+(live?.levels[k.key]||1)+'</h3><p class="tiny">'+k.combo+'</p><p class="tiny">'+(k.rule||'')+'</p><p class="tiny">O parceiro aprende e melhora sozinho. Cada patente passiva reforça o ataque básico e a afinidade da própria árvore. Potência bruta de 80% a 88% da sua em ações equivalentes.</p><div class="kit">'+k.ids.map((id,j)=>{
 const a=Grimorio.catalog[id],i=trees.findIndex(s=>s.id===a.school);
 const r=Grimorio.kitRank(level,j);
 const status=live?['N'+levels[j],'I · II no N'+data.upgradeLevels[j],'II · Máx.'][r]:'I no N'+levels[j]+' · II no N'+data.upgradeLevels[j];
 return '<button data-id="'+id+'"><b>'+status+'</b><span style="color:'+trees[i].color+'">'+id+'</span>'+(a.fx?'◆ ':'◇ ')+a.label+'</button>'}).join('')+'</div><p class="tiny muted">12 técnicas ativas e 3 passivas por companheiro. Clique para localizar a habilidade do herói. O companheiro não gasta seus pontos.</p>';
 if(live?.allyReason&&live.party==='npc_'+k.key){
  const detail=document.createElement('p');detail.className='tiny';
  detail.textContent='Última decisão · '+live.allyReason;
  $('comp').querySelector('h3').after(detail);
 }
 $('comp').querySelectorAll('button').forEach(b=>b.onclick=()=>{const id=b.dataset.id;selectSkill(id);if(live)compare(Grimorio.kitRank(level,k.ids.indexOf(id))||1);$('map').querySelector('.selected').scrollIntoView({block:'nearest',inline:'center'})});
}
$('npc').innerHTML=kits.map((k,i)=>'<option value="'+i+'">'+k.name+'</option>').join('');
$('npc').value=kits.findIndex(k=>k.key==='pip');$('npc').onchange=companion;
window.addEventListener('resize',graph);$('mobile').onclick=()=>$('nav').scrollIntoView();window.addEventListener("keydown",e=>{if(e.target.matches("select,input"))return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turn(facing+(e.key==="ArrowLeft"?-1:1))}});render();requestAnimationFrame(loop);

// Link de demonstração. A campanha recebe a seleção do painel do jogador.
if(window===window.parent){
 const demo=Grimorio.catalog[new URLSearchParams(location.search).get('tecnica')];
 if(demo?.fx){facing=0;selectSkill(demo.id);compare(3);$('evoBox').open=true}
}
send({ready:true});
new ResizeObserver(()=>send({height:document.querySelector('main').getBoundingClientRect().height})).observe(document.querySelector('main'));
