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
   $('film').before($('effect'),$('buy'),$('slots'),$('report'),$('willPanel'));
   $('effect').before($('category'));
 }
 if(first&&live.party)$('npc').value=kits.findIndex(k=>'npc_'+k.key===live.party);
 render();
 $('report').textContent=live.report||'';
});
addEventListener('keydown',ev=>{if(ev.key!=='Escape')return;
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
 const id=codes[t]+String(n).padStart(2,'0'),v=live?.skills[id],slots=$('slots');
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
   const missing=gates[tier(n)]-sum(points[t]);
   $('buy').textContent='Invista mais '+missing+(missing===1?' ponto':' pontos')+' nesta árvore';
 }else if(v.reason==='Pré-requisito pendente.'){
   const required=extra(n)&&!points[t][extra(n)]?[extra(n)]:needs[n];
   $('buy').textContent='Requer '+required.map(i=>node(i).label).join(' ou ');
 }
 shortcutBar(id,v);
}
const icon=globalThis.IconeGrimorio;
const {trees,rows,needs,kits,levels,gates}=data, $=id=>document.getElementById(id),codes='CDMSO';
const ranks=()=>trees.map(()=>Array(25).fill(0)),sum=row=>row.reduce((a,b)=>a+b,0),tier=n=>rows.findIndex(r=>r.includes(n)),extra=n=>n===24?20:n===20?10:0;
let t=2,n=24,points=ranks(),past=[];
const total=()=>points.reduce((a,p)=>a+sum(p),0),node=i=>trees[t].nodes[i-1],label=i=>String(i).padStart(2,'0')+' '+node(i).label;
function blockers(i){
 const r=points[t],need=needs[i],out=[];
 if(r[i]>=(i===24?3:2))out.push('Patente máxima');
 if(live&&live.balance<1)out.push('Orçamento esgotado');
 if(gates[tier(i)]>sum(r))out.push('Invista '+(gates[tier(i)]-sum(r))+' ponto(s) nesta árvore');
 if(extra(i)&&!r[extra(i)])out.push('Exige '+label(extra(i)));
 if(need.length&&!need.some(j=>r[j]))out.push('Aprenda '+need.map(label).join(' ou '));
 return out;
}
function remember(){past.push({points:points.map(r=>r.slice()),t,n})}
function graph(){
 const r=points[t],map=$('map'),h=map.clientHeight,w=map.clientWidth,pos={};
 let html='',paths='';
 rows.forEach((row,k)=>{
 const y=(live?k+.5:6.5-k)*h/7;
 html+='<div class="tier" style="top:'+y+'px">'+gates[k]+' ✧</div>';
 row.forEach((i,j)=>{
 const x=w*((w<675?.5:.532)+(j-(row.length-1)/2)*(w<675?.2:.185));
 pos[i]=[x,y];const item=node(i);
 html+='<button aria-label="'+item.label+'" class="nd '+(item.fx?'':'pass ')+(r[i]?'owned':blockers(i).length?'':'can')+([10,20,24].includes(i)?' big':'')+(n===i?' selected':'')+'" style="left:'+x+'px;top:'+y+'px" data-i="'+i+'" aria-pressed="'+(n===i)+'"><canvas width="22" height="22"></canvas><i>'+'◆'.repeat(r[i])+'</i><span>'+item.label+'</span></button>';
 });
 });
 for(let i=2;i<=24;i++)for(const j of [...needs[i],extra(i)].filter(Boolean)){
 const [x,y]=pos[j],[u,v]=pos[i],z=(y+v)/2;
 if(extra(i)===j&&i===20){const mid=(x+pos[17][0])/2;paths+='<path class="must '+(r[j]?'open ':'')+(i===n?'focus':'')+'" d="M'+x+' '+y+' L'+mid+' '+(y+(live?1:-1)*h/14)+' V'+(v+(live?-1:1)*h/14)+' L'+u+' '+v+'"/>';continue}
 paths+='<path class="'+(r[j]&&r[i]?'learned ':'')+(r[j]?'open ':'')+(i===n?'focus ':'')+(extra(i)===j?'must':'')+'" d="M'+x+' '+y+' C'+x+' '+z+' '+u+' '+z+' '+u+' '+v+'"/>';
 }
 map.innerHTML='<svg class="lines" aria-hidden="true">'+paths+'</svg>'+html;
 map.querySelectorAll('button').forEach(b=>{
   const i=+b.dataset.i;
   icon(b.firstChild,t,i);
   if(live){
     const id=codes[t]+String(i).padStart(2,'0');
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
   if(live&&innerWidth>800)$('buy').scrollIntoView({block:'nearest'});
   else if(live)$('preview').scrollIntoView({block:'start'});
   else if(innerWidth<=800)$('preview').scrollIntoView({block:'nearest'})});
}
function render(){
 if(live)$('report').textContent='';
 const tree=trees[t],r=points[t],a=node(n),why=blockers(n),spent=total(),req=needs[n];
 document.body.style.setProperty('--a',tree.color);
 $('nav').innerHTML=trees.map((o,j)=>'<button class="'+(j===t?'on':'')+'"><canvas width="22" height="22"></canvas>'+o.name+'</button>').join('');
 Array.from($('nav').children).forEach((b,i)=>b.onclick=()=>{t=i;n=1;render();$('nav').children[i].focus({preventScroll:true})});
 $('readout').textContent='Nv. mín. '+Math.max(1,spent*2)+'   ·   '+spent+' / 50 pontos';
 $('meter').innerHTML=trees.map((o,i)=>'<div style="width:'+sum(points[i])*2+'%;background:'+o.color+'"></div>').join('');
 $('title').textContent=tree.title;$('desc').textContent=tree.desc;
 $('spent').textContent=r.filter(Boolean).length+' / 24 aprendidas · '+sum(r)+' pontos';
 $('undo').disabled=!past.length;
 $('nav').querySelectorAll("canvas").forEach((el,k)=>icon(el,k,[1,1,10,1,1][k]));graph();
 $('kind').textContent=codes[t]+String(n).padStart(2,'0')+'  ·  '+(a.fx?'Ativa':'Passiva')+'  ·  Camada '+(tier(n)+1);
 $('name').textContent=a.label;$('film').setAttribute('aria-label','Demonstração de '+a.label);
 $('category').textContent=a.fx?'Efeito':'Quando se aplica';

 $('req').textContent=req.length?'Exige '+gates[tier(n)]+' ponto(s) na árvore e '+(extra(n)?label(extra(n))+' mais ':'')+(req.length>1?'uma entre ':'')+req.map(label).join(' / '):'Raiz da árvore · sem pré-requisitos';
 $('why').textContent=why.length===1&&why[0].startsWith('Aprenda')?'Aprenda o talento anterior.':why.filter(w=>!w.startsWith('Aprenda')&&!w.startsWith('Exige')).join(' · ')|| (why.length?'Pré-requisito pendente':'');
 $('buy').textContent=r[n]===2?'Patente II':r[n]?'Melhorar · 1 ponto':'Aprender · 1 ponto';$('buy').disabled=!!why.length;
 $('buy').onclick=()=>{if(!blockers(n).length){remember();r[n]++;render()}};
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
 const idx=n>19?({20:18,21:5,22:17,23:6,24:20})[n]:n;
 let id=['sword_steel','bow_steel','wand_simple','sword_iron','hammer_iron'][t];
 if(!t&&[4,6].includes(n))id='dagger_steel';if(!t&&[9,10].includes(n))id='hammer_steel';
 const opt={id:'weapon_'+id,dir:dirs8[facing],action:a,suit:['mail','leather','robe','leather','leather'][t],carry:'hand',inHand:true,level:0,sparkTime:age/1000};
 const phase=clamp(f)*.999;
 if(t===0&&[3,7,8,14,19,23,24].includes(n))opt.shield=true;
 if(t>=2){
 let p,spell;
 if(t===2){
 spell='arcana/'+MagiasVisuais.bookGesture(n);p={action:'arcana',dir:dirs8[facing],age:phase*800,t:phase};
 }else if(t===3&&survIDs[idx]){
 const key='skill_survival_'+survIDs[idx];p=SobrevivenciaVisual.body(key,dirs8[facing],phase*SobrevivenciaVisual.moves[key].end);
 }else if(t===4&&craftIDs[idx]){
 const key='skill_crafting_'+craftIDs[idx];p=OficioVisual.pose(key,dirs8[facing],phase*OficioVisual.actions[key].end);
 }
 if(p){opt.gesture=GestosEquipados.gesture(p,spell||p.action);opt.action='idle';opt.empty=true;opt.inHand=false;opt.carry='back'}
 }
 const count=Piloto.frames(opt.action,opt.id),frame=opt.action==='idle'?Math.floor(age/130)%12:Math.round(phase*(count-1));
 ctx.save();ctx.translate(round(x)-80,round(y)-107);Oficina.paint(ctx,base,opt,frame);ctx.restore();
 const hand=Piloto.pose(opt,t===1&&a==='shot'?Math.round(.51*(count-1)):frame).limbs[t===1?0:1].hand;return [x+hand[0],y-3+hand[1]]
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
 const d=Grimorio.catalog[codes[t]+String(n).padStart(2,'0')];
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
 const base=Grimorio.reference(d,q),p=liveProfile||Grimorio.reference(d,q,level,Number($('willPoints').value));
 previewProfile=p;
 showWill(d,p);
 const table=$('stats');table.replaceChildren();
 function row(key,value){
   const tr=document.createElement('div'),label=document.createElement('span'),amount=document.createElement('b');
   amount.textContent=value;
   label.textContent=key;tr.append(label,amount);table.append(tr);
 }
 function note(text){const el=document.createElement('small');el.textContent=text;table.append(el)}
 $('effect').textContent=d.effect.replace(/\{([^}]+)\}( s\b)?/g,(_,list,unit)=>
   unit&&p.seconds?fmt(p.seconds)+unit:list.split('|')[q-1]+(unit||''));
 if(!d.fx){
   row('Passiva','Sem custo ou recarga');
   const triggered=['C19','C22','D19','D22','M17','M19','M22'].includes(id);
   row('Ativação',['C17','D17','O19'].includes(id)?'Após escolher o foco':triggered?'Ao cumprir a condição':'Automática');
   note(triggered?'O nome aparece na luta quando a passiva entra em ação. Não é preciso apertar um botão.':'A cena ilustra o benefício. Ele vale automaticamente nas condições descritas, sem ocupar atalho.');return;
 }
 const cost=[p.mana?p.mana+' mana':p.energy+' vigor'];
 if(materials[id])cost.push('1 '+materials[id]);
 if(d.k===1&&d.damage)cost.push('1 flecha');
 row('Custo por uso',cost.join(' + '));row('Recarga',p.cd+' s');
 if(d.damage){
   const first=['M24','D10','O20','O21'].includes(id);
   row(first?'Dano base inicial':'Dano base por acerto',Math.round(Grimorio.perHit(d,base)));
   if(liveProfile||level>1)row(liveProfile?'Com seu herói':'Nível '+level+' sem bônus',Math.round(Grimorio.perHit(d,p))+(first?' no primeiro acerto':' por acerto'));
   if(liveProfile&&p.mastery<1)note('Equipamento atual reduz o dano em '+Math.round(100*(1-p.mastery))+'%. Use uma arma adequada de grau superior ou reforce a sua.');
   if(first)note('No mesmo alvo, cada repetição conserva '+(id==='M24'?76:60)+'% do acerto anterior, até o mínimo de 20% do inicial.');
 }else row('Dano direto','Nenhum');
 if(Grimorio.restore.has(id))row('Cura direta',p.heal+' PV');
 if(id==='S18')row('Vigor recuperado',p.heal);
 if(id==='S21')row('Cura por pulso',Math.ceil(p.heal/p.count)+' PV');
 if(Grimorio.shield.has(id))row('Barreira',p.heal+' pontos');
 if(['O01','O06','O10'].includes(id))row('Reparo','Até '+p.repair+' de durabilidade');
 if(p.count>1)row('Sequência',p.count+' '+(id==='M24'?'meteoros':id==='S21'?'pulsos':'impactos')+' em '+fmt(p.duration)+' s');
 if(d.damage||Grimorio.shield.has(id)||Grimorio.restore.has(id)||id==='S21'){
   const weapon=['arma corpo a corpo','arco','cajado ou varinha','','martelo'][d.k];
   const scale=d.k===0&&p.attribute==='dexterity'?fmt(AventuraDados.build.finesse*100)+'% da Destreza':['Força','Destreza','Inteligência','Constituição','Inteligência'][d.k];
   row('Escala com',scale+(d.damage&&weapon?' + '+weapon:''));
 }
 if(id==='M01'&&q>=2)row('Explosão','Até dois vizinhos a '+p.radius+' px · 40% do dano base');
 else if(['C01','C11','C16','C18','D01','D03','D06','D11','D13','D18','D24','M01','M03','M21','S08','O08'].includes(id))row('Alvo','Uma presa');
 else if(['M10','D16','O23'].includes(id))row('Alvos em cadeia',id==='M10'?4:3);
 else if(['D05','D08','D20','D21','M08'].includes(id))row('Alvos à frente',id==='D20'?5:3);
 else if(Grimorio.areas.has(id)){
   row(Grimorio.showers.has(id)?'Raio de dispersão':'Raio da área',fmt(p.radius/20)+' m');
   if(Grimorio.showers.has(id))row('Raio do primeiro impacto',fmt(Grimorio.firstImpactRadius/20)+' m');
   if(['M11','M13','M20'].includes(id))note('Escultura Arcana soma um bônus fixo ao raio.');
   if(!Grimorio.willSpells.has(id))note('O raio aumenta com a patente da habilidade.');
 }
 if(Grimorio.willSpells.has(id))note('Cada 5 pontos investidos em Vontade aumentam a medida base em 3%, até 24% com 40 pontos.');
 if(d.damage&&d.k===0)note('Requer arma de corpo a corpo em boas condições.');
 if(d.damage&&d.k===1)note('Requer arco em boas condições. Uma flecha cobre toda a sequência.');
 if(['M01','M05','M24','O03'].includes(id))note('Breu aumenta o dano em 32% e é consumido.');
 if(['M03','M08','M10','M18','O23'].includes(id))note('Contra alvos molhados, +32% de dano.');
 if(d.damage)note('Base no nível 1 sem bônus, antes da defesa e dos críticos.');
 if(d.i===24)note('Suprema · apenas uma equipada por vez.');
}
function compare(q){
 const d=Grimorio.catalog[codes[t]+String(n).padStart(2,'0')];
 withoutWill=false;
 rank=Math.min(q,d.maxRank);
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
 const zoom=1.25,W=3072,H=2048;
 const point=([x,y])=>({x:x/(zoom*W),y:y/(zoom*H)});
 const origin=point(from),goal=point(aim);
 const emit=(kind,ms,start,end,details)=>{
   if(ms<0||ms>1150)return;
   const ev={kind,areaBonus:p.areaBonus,scene:'cave',art:d.action,rank,...start,tx:end.x,ty:end.y,...details};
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
 const up=rank>=2,d=Grimorio.catalog[codes[t]+String(n).padStart(2,'0')];
 let time=age/1000,f=clamp((time-.28)/1.18),z=time-1.15,pulse=sin(f*PI),fade=clamp((time-.49)*4)*clamp((duration()/1000-.09-time)*3);
 const passive=!node(n).fx,ink=trees[t].color,blue='#82e6ff',green='#75efae',gold='#ffcb6e',fire='#ff7026',violet='#c4a1ff',acid='#baff49';
 ctx.imageSmoothingEnabled=false;stage(time);if(!base.naturalWidth)return;
 const a=facing*PI/4,c=cos(a),s=sin(a),self=passive||Grimorio.self.has(d.id);
 const chain=d.id==='M10'||d.id==='O23'||d.id==='D16';
 const dist=self?0:chain?94:t===0?74:t===4?134:123,loc=(u,v=0,h=0)=>[160+c*(u-dist/2)-s*v,(d.id==='C24'?151:134)+.61*(s*(u-dist/2)+c*v)-h];
 const move=t===3&&n===6?27-55*ease(f):t===0&&[1,11,13,16].includes(n)?(n===11?48*ease(f*1.6):n===16?34*sin(PI*f):29*pulse):t===2&&n===16?dist*ease((f-.34)*3):t===1&&n===11?-22*pulse:t===3&&[7,11,19].includes(n)?64*ease(f)-32:0;
 const [hx,hy]=loc(move,0,t===0&&n===13?24*pulse:0),[x,y]=loc(dist);
 const multi=t===2&&[10,18,24].includes(n)||t===1&&[5,8,20,21].includes(n)||t===4&&[20,23].includes(n);
 const targets=chain?[[dist-24,0],[dist+23,-62],[dist+70,0],[dist+23,62]]
   .slice(0,d.id==='M10'?4:3).map(([u,v])=>loc(u,v)):self&&d.damage?[loc(52,-30),loc(-52,30)]:t===0&&n===11?[loc(87,(c*s>0?-1:1)*60)]:t===1&&n===20?[-2,-1,0,1,2].map(j=>loc(dist-23*Math.abs(j),j*40)):multi?(t===1&&[8,21].includes(n)?[loc(66,-18),loc(109),loc(153,18)]:[loc(dist-26,-47),[x,y],loc(dist-24,47)]):[[x,y]];
 const show=(d.damage||(!self&&!(t===4&&[5,21].includes(n))&&!(t===3&&[11,15,16,24].includes(n))&&!(t===2&&[14,16,23].includes(n))));
 if(passive){ if(t===3){let cc=({12:blue,14:fire,17:acid,7:gold,4:fire})[n]||green;for(let j=0;j<5;j++){let [u,v]=loc(43+j*12,j%2?12:-12);oval(cc+'77',u,v,12,6);spark(cc,u,v-8*sin(time*5+j),2)}}}
 const action=t===0?([3,7,8,14,19,23,24].includes(n)?'guard':[9,10,13,16].includes(n)?'heavy':n===12?'dodge':'light'):t===1?(n===1||passive?'aim':'shot'):t===3&&[7,11,19].includes(n)?'dodge':t===3&&n===4?'guard':t===4&&n===2?'draw':'idle';
 let hand;
 const drawHero=()=>{oval('#08141599',hx,hy,21,6);hand=actor(hx,hy,action,f)};
 if(d.id==='C24'){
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
 if(t===4&&[1,6,10].includes(n)){let [u,v]=loc(42);entities.push([v,()=>{box('#282730',u-14,v-17,28,18);box('#757481',u-11,v-16,22,15);box('#c2b699',u-20,v-23,40,8);blast(u,v-21,z*2,gold)}])}
 entities.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 if(!passive){
   previewEffects(d,[hx,hy],chain?targets[0]:self?[hx,hy]:[x,y],d.id==='M16'?[loc(0)]:targets);
   return;
 }
 const classic=(x,y,c)=>{for(let j=0;j<9;j++){let p=(time*.92+j*.11)%1;spark(c,x+sin(j*26+p)*26,y-p*55,1+j%3)}};
 const mark=(x,y,c)=>{arc(c,x,y,13,time,time+5.8,2);for(let j=0;j<4;j++)line(c,x+cos(j*PI/2)*12,y+sin(j*PI/2)*12,x+cos(j*PI/2)*19,y+sin(j*PI/2)*19,2)};
 const arrow=(p,x,y,c,fromX=hx+21,fromY=hy-38)=>{if(p<0||p>1)return;const u=fromX+(x-fromX)*p,v=fromY+(y-fromY)*p,ang=Math.atan2(y-fromY,x-fromX);line(c,u,v,u-cos(ang)*30,v-sin(ang)*30,2);spark('#fffad8',u,v,3)};
 const shield=(x,y,c)=>{halo(c,x,y,42);arc(c,x-15,y,38,-1.36,1.36,5);arc('#fbffeb',x-15,y,35,-1.15,1.15,2)};

 const barrier=(u,v,col)=>{ctx.save();ctx.translate(u,v);ctx.rotate(Math.atan2(s*.61,c));shield(0,0,col);ctx.restore()};
 GrimorioEfeitos.flourish(ctx,t,tier(n),rank,hx,hy,z);
 if(up)GrimorioEfeitos.mastery(ctx,t,n,hx,hy,z,a,true);
 ctx.save();ctx.globalAlpha=fade;
 const idx=[2,4,7,9,12,14,17,19].indexOf(n),cap=n===22?["Guarda partilhada","Marca estendida","Mana recuperada","Kit poupado","Material recuperado"][t]:[
 ['Vigor poupado','Retomada rápida','Postura firme','Quebra extra','Vigor recuperado','Bloqueio firme','Ritmo pronto','Sem recuo'],
 ['Mira estável','Preparo rápido','Carga mantida','Vigor poupado','Marca na névoa','Penetração','Precisão','Vigor recuperado'],
 ['Custo reduzido','Pausa de mana','Preparo rápido','Custo estável','Passagem livre','Molhado','Concentração','Reação térmica'],
 ['Fôlego','Dano reduzido','Piso instável','Saciedade','Degelo','Calor reduzido','Gás detectado','Vigor recuperado'],
 ['Troca rápida','Veio revelado','Acesso rápido','Reparo reforçado','Ajuste mantido','Peça recuperada','Durabilidade','Margem do lote']][t][idx];

 if(t===0&&n===22)barrier(hx-62,hy-15,blue);if(t===1&&n===22)arrow((time-.69)/.57,...loc(76,0,26),green,hx+(c<-.1?62:-62),hy-18);const center=loc(76,t===4&&Math.abs(c)<.1?52:0,26),[px,py]=center;
 if(t===1){mark(px,py,n===6?fire:gold);if([4,14,17,19,22].includes(n)){arrow((time-.8)/.35,px,py,blue,...hand);blast(px,py,z*2,ink,19)}}
 if(t===0&&[7,14,19,22].includes(n)){arrow((time-.66)/.44,hx+c*20,hy-25,fire,px,py);blast(hx+c*20,hy-25,z*2,blue,24)}
 if(t===2){for(let j=0;j<3;j++){let b=time*3+j*tau/3;let xx=hx+cos(b)*33,yy=hy-26+sin(b)*14;halo([violet,blue,fire][j],xx,yy,10);spark([violet,blue,fire][j],xx,yy,3)}}

 if(t===4){box('#442c20',px-18,py+10,36,7);box(gold,px-18,py+10,36,2);emblem(t,n,px,py-3,23);blast(px,py,z*2,gold,17)}
 let eu=hx+36,ev=hy-47-13*ease(time-.6);halo(ink,eu,ev,17);emblem(t,n,eu,ev,up?28:23);if(up)classic(hx,hy,ink);
 ctx.font='bold 13px Georgia';ctx.textAlign='center';box('#101621de',76,13,168,24);ctx.fillStyle=ink;ctx.fillText(cap,160,30)
 ctx.restore();
 if(t===4)actor(hx,hy,action,f);
}
function companion(){
 const k=kits[+$('npc').value],level=live?.levels[k.key]||1;
 $('comp').innerHTML='<h3>'+k.role+' · Nível '+(live?.levels[k.key]||1)+'</h3><p class="tiny">'+k.combo+'</p><p class="tiny">O parceiro aprende e melhora sozinho. Cada patente passiva reforça o ataque básico e a afinidade da própria árvore. Potência bruta de 80% a 88% da sua em ações equivalentes.</p><div class="kit">'+k.ids.map((id,j)=>{
 const i=codes.indexOf(id[0]),a=trees[i].nodes[+id.slice(1)-1];
 const r=Grimorio.kitRank(level,j);
 const status=live?['N'+levels[j],'I · II no N'+data.upgradeLevels[j],'II · Máx.'][r]:'I no N'+levels[j]+' · II no N'+data.upgradeLevels[j];
 return '<button data-id="'+id+'"><b>'+status+'</b><span style="color:'+trees[i].color+'">'+id+'</span>'+(a.fx?'◆ ':'◇ ')+a.label+'</button>'}).join('')+'</div><p class="tiny muted">Sequência fixa por nível. Clique para localizar a habilidade do herói. O companheiro não gasta seus pontos.</p>';
 $('comp').querySelectorAll('button').forEach(b=>b.onclick=()=>{const id=b.dataset.id;t=codes.indexOf(id[0]);n=+id.slice(1);render();if(live)compare(Grimorio.kitRank(level,k.ids.indexOf(id))||1);$('map').querySelector('.selected').scrollIntoView({block:'nearest',inline:'center'})});
}
$('npc').innerHTML=kits.map((k,i)=>'<option value="'+i+'">'+k.name+'</option>').join('');
$('npc').value=kits.findIndex(k=>k.key==='pip');$('npc').onchange=companion;
window.addEventListener('resize',graph);$('mobile').onclick=()=>$('nav').scrollIntoView();window.addEventListener("keydown",e=>{if(e.target.matches("select,input"))return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turn(facing+(e.key==="ArrowLeft"?-1:1))}});render();requestAnimationFrame(loop);

send({ready:true});
new ResizeObserver(()=>send({height:document.querySelector('main').getBoundingClientRect().height})).observe(document.querySelector('main'));
