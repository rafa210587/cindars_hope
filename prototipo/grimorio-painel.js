'use strict';
const data=GrimorioDados;
let live=null;
const send=message=>parent.postMessage({book:true,...message},'*');
addEventListener('message',ev=>{
 if(ev.source!==parent||!ev.data?.bookState)return;
 const first=!live;live=ev.data.bookState;points=live.points;
 if(first&&live.party)$('npc').value=kits.findIndex(k=>'npc_'+k.key===live.party);
 $('report').textContent=live.report||'';
 render();
});
addEventListener('keydown',ev=>{if(ev.key==='Escape')send({close:true})});
function liveControls(){
 const id=codes[t]+String(n).padStart(2,'0'),v=live?.skills[id],slots=$('slots');
 slots.replaceChildren();
 $('buy').disabled=!v||!!v.reason;
 $('buy').textContent=v?.reason||('Confirmar '+(points[t][n]?'patente '+['I','II','III'][points[t][n]]:'treino')+' · 1 ponto');
 $('buy').onclick=()=>{if(v&&!v.reason){$('buy').disabled=true;send({buy:id,rank:points[t][n]})}};
 if(!v)return;
 $('readout').textContent='Nível '+live.level+' · '+live.balance+' pontos disponíveis';
 if(v.action&&points[t][n]){
   slots.append('Preparar no atalho ',document.createElement('br'));
   live.slots.forEach((slot,index)=>{
     const b=document.createElement('button');b.textContent=(index+1)+' · '+(slot?.name||'Livre');
     b.onclick=()=>send({equip:id,slot:index});slots.append(b)
   })
 }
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
 const y=(6.5-k)*h/7;
 html+='<div class="tier" style="top:'+y+'px">'+gates[k]+' ✧</div>';
 row.forEach((i,j)=>{
 const x=w*((w<675?.5:.532)+(j-(row.length-1)/2)*(w<675?.2:.185));
 pos[i]=[x,y];const item=node(i);
 html+='<button aria-label="'+item.label+'" class="nd '+(item.fx?'':'pass ')+(r[i]?'owned':blockers(i).length?'':'can')+([10,20,24].includes(i)?' big':'')+(n===i?' selected':'')+'" style="left:'+x+'px;top:'+y+'px" data-i="'+i+'" aria-pressed="'+(n===i)+'"><canvas width="22" height="22"></canvas><i>'+'◆'.repeat(r[i])+'</i><span>'+item.label+'</span></button>';
 });
 });
 for(let i=2;i<=24;i++)for(const j of [...needs[i],extra(i)].filter(Boolean)){
 const [x,y]=pos[j],[u,v]=pos[i],z=(y+v)/2;
 if(extra(i)===j&&i===20){const mid=(x+pos[17][0])/2;paths+='<path class="must '+(r[j]?'open ':'')+(i===n?'focus':'')+'" d="M'+x+' '+y+' L'+mid+' '+(y-h/14)+' V'+(v+h/14)+' L'+u+' '+v+'"/>';continue}
 paths+='<path class="'+(r[j]?'open ':'')+(i===n?'focus ':'')+(extra(i)===j?'must':'')+'" d="M'+x+' '+y+' C'+x+' '+z+' '+u+' '+z+' '+u+' '+v+'"/>';
 }
 map.innerHTML='<svg class="lines" aria-hidden="true">'+paths+'</svg>'+html;
 map.querySelectorAll('button').forEach(b=>icon(b.firstChild,t,+b.dataset.i));
 map.querySelectorAll('button').forEach(b=>b.onclick=()=>{n=+b.dataset.i;render();if(innerWidth<=800)$('preview').scrollIntoView({block:'nearest'})});
}
function render(){
 const tree=trees[t],r=points[t],a=node(n),why=blockers(n),spent=total(),req=needs[n];
 document.body.style.setProperty('--a',tree.color);
 $('nav').innerHTML=trees.map((o,j)=>'<button class="'+(j===t?'on':'')+'"><canvas width="22" height="22"></canvas>'+o.name+'</button>').join('');
 Array.from($('nav').children).forEach((b,i)=>b.onclick=()=>{t=i;n=1;render()});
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
 companion();liveControls();compare(Math.max(1,r[n]));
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
function box(c,x,y,w=2,h=w){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))}
function line(c,x,y,u,v,k=1){let d=Math.max(1,Math.hypot(u-x,v-y));for(let i=0;i<=d;i++)box(c,x+(u-x)*i/d-k/2,y+(v-y)*i/d-k/2,k)}
function oval(c,x,y,w,h=w,fill=true){ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,tau);if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke()}}
function halo(c,x,y,r){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c+'99');g.addColorStop(1,c+'00');box(g,x-r,y-r,r*2,r*2)}
function arc(c,x,y,r,a,b,k=2,ratio=1){for(let i=0;i<=80;i++){let f=i/80,u=a+(b-a)*f;box(c,x+r*cos(u),y+ratio*r*sin(u),Math.max(1,k*sin(PI*f)))}}
function spark(c,x,y,k=3){box(c,x-k,y,2*k+1,1);box(c,x,y-k,1,2*k+1);box('#fff4cb',x-1,y-1,3)}
function blast(x,y,z,c,r=33,count=15){
 if(z<0||z>=1)return;ctx.save();ctx.globalAlpha*=1-z*z;
 halo(c,x,y,5+r*(1-z));for(let i=0;i<count;i++){const a=i*2.4,d=r*(.45+i%5*.18)*Math.sqrt(z);
 line(i%3?c:'#fff6cf',x+d*cos(a),y+d*sin(a)+14*z*z,x+d*1.16*cos(a),y+d*1.16*sin(a)+14*z*z,1+i%2)}
 ctx.restore()
}
function rune(x,y,z,c,r=30){oval(c+'38',x,y,r,r*.37);oval(c,x,y,r,r*.37,false);oval(c,x,y,r*.8,r*.28,false);
 for(let j=0;j<6;j++)spark(c,x+cos(z+j*PI/3)*r,y+.37*r*sin(z+j*PI/3),2)}
function bolt(x,y,u,v,c,f){for(let i=0;i<2;i++){
 let a=x,b=y;
 for(let j=1;j<=11;j++){const dx=x+(u-x)*j/11+(j===11?0:sin(Math.floor(f*17)+j*42)*Math.min(10,Math.abs(v-y)*.14)),dy=y+(v-y)*j/11+(j===11?0:sin(Math.floor(f*16)*9+j*173)*8);
 line(i?'#fffaff':c,a,b,dx,dy,i?1:4);a=dx;b=dy}
}}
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
const magicIDs=['','fire_spark','fire_spark','ice_bind','elemental_ward','chama_breve','elemental_ward','fire_spark','rajada_gelida','fire_spark','lightning_chain','toxic_cloud','toxic_cloud','slowing_sigils','ice_bind','elemental_ward','chama_breve','elemental_ward','lightning_chain','ice_bind','elemental_ward'];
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
 spell='arcana/skill_magic_'+magicIDs[idx];p={action:'arcana',dir:dirs8[facing],age:phase*800,t:phase};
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
let previewRadius=40;
let rank=1;
const cache=new Map();
function emblem(k,id,x,y,size){let key=k*100+id;if(!cache.has(key)){let v=document.createElement("canvas");v.width=v.height=22;icon(v,k,id);cache.set(key,v)}ctx.drawImage(cache.get(key),round(x-size/2),round(y-size/2),size,size)}
const meteor=()=>t===2&&n===24;
const duration=()=>meteor()?[0,6000,8000,10000][rank]:3000;
const fmt=value=>Number(value.toFixed(2)).toLocaleString('pt-BR');
const materials={O01:'kit básico',O06:'kit padrão',O05:'carga de irrigação',O03:'bomba',O20:'bomba',S03:'isca',S05:'bandagem',S10:'provisão de acampamento'};
function sheet(d,q){
 const id=d.id,liveProfile=live?.skills[id]?.stats[q-1];
 const level=Number($('heroLevel').value);
 $('levelPicker').hidden=!!live||!d.fx;
 const base=Grimorio.reference(d,q),p=liveProfile||Grimorio.reference(d,q,level);
 previewRadius=p.radius;
 const table=$('stats');table.replaceChildren();
 function row(key,value){
   const tr=document.createElement('div'),label=document.createElement('span');
   label.textContent=key;tr.append(label,String(value));table.append(tr);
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
 if(['C01','C11','C16','C18','D01','D03','D06','D11','D13','D18','D24','M01','M03','M21','S08','O08'].includes(id))row('Alvo','Uma presa');
 else if(['M10','D16','O23'].includes(id))row('Alvos em cadeia',id==='M10'?4:3);
 else if(['D05','D08','D20','D21','M08'].includes(id))row('Alvos à frente',id==='D20'?5:3);
 else if(Grimorio.areas.has(id)){
   row(Grimorio.showers.has(id)?'Raio de dispersão':'Raio da área',fmt(p.radius/20)+' m');
   if(Grimorio.showers.has(id))row('Raio do primeiro impacto',fmt((37+p.extraRadius)/20)+' m');
   note('A cada 10 níveis do herói, +0,1 m até o nível 80. '+(liveProfile?'Bônus atual de '+fmt(p.extraRadius/20)+' m.':'Bônus simulado de '+fmt(p.extraRadius/20)+' m.'));
 }
 if(d.damage&&d.k===0)note('Requer arma de corpo a corpo em boas condições.');
 if(d.damage&&d.k===1)note('Requer arco em boas condições. Uma flecha cobre toda a sequência.');
 if(['M01','M05','M24','O03'].includes(id))note('Breu aumenta o dano em 32% e é consumido.');
 if(['M03','M08','M10','M18','O23'].includes(id))note('Contra alvos molhados, +32% de dano.');
 if(d.damage)note('Base no nível 1 sem bônus, antes da defesa e dos críticos.');
 if(d.i===24)note('Suprema · apenas uma equipada por vez.');
}
function compare(q){
 const d=Grimorio.catalog[codes[t]+String(n).padStart(2,'0')];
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
 for(let r of [118,124])oval('#cfac724a',160,130,r,r*.59,false);
 for(let x of [18,302])for(let y of [47,203]){
 oval('#141a1c99',x,y,20,7);box('#26222a',x-12,y-27,24,28);box('#625452',x-9,y-26,18,23);box('#423738',x+1,y-21,8,17);box('#252125',x-14,y-28,28,8);box('#ad7845',x-12,y-26,24,3);
 halo('#ff993e',x,y-33,36+3*sin(time*8));for(let i=0;i<8;i++)box(i%2?'#ffac32':'#ffec98',x-8+i*2,y-31-(i*7+time*22)%12,4,9)}
}
function paint(){
 const up=rank>=2,powerScale=([0,1,1.16,1.34][rank])*(1+tier(n)*.025);
 const R=previewRadius;
 let time=age/1000,f=clamp((time-.28)/1.18),z=time-1.15,w=ease((time-.63)/.52),hit=clamp(1-Math.abs(z)*4),pulse=sin(f*PI),fade=clamp((time-.49)*4)*clamp((duration()/1000-.09-time)*3);
 const passive=!node(n).fx,ink=trees[t].color,blue='#82e6ff',green='#75efae',gold='#ffcb6e',fire='#ff7026',violet='#c4a1ff',acid='#baff49';
 ctx.imageSmoothingEnabled=false;stage(time);if(!base.naturalWidth)return;
 const a=facing*PI/4,c=cos(a),s=sin(a),self=passive||[ [3,5,7,8,20,21,24],[23],[6,15],[5,6,10,13,18,21,23],[1,6,10,15,16,24]][t].includes(n);
 const dist=self?0:t===0?74:t===4?134:123,loc=(u,v=0,h=0)=>[160+c*(u-dist/2)-s*v,134+.61*(s*(u-dist/2)+c*v)-h];
 const move=t===3&&n===6?27-55*ease(f):t===0&&[1,11,13,16].includes(n)?(n===11?48*ease(f*1.6):n===16?34*sin(PI*f):29*pulse):t===2&&n===16?dist*ease((f-.34)*3):t===1&&n===11?-22*pulse:t===3&&[7,11,19].includes(n)?64*ease(f)-32:0;
 const [hx,hy]=loc(move,0,t===0&&n===13?24*pulse:0),[x,y]=loc(dist),ty=y-30;
 const multi=t===2&&[10,18,24].includes(n)||t===1&&[5,8,20,21].includes(n)||t===4&&[20,23].includes(n);
 const targets=t===0&&n===11?[loc(87,(c*s>0?-1:1)*60)]:t===1&&n===20?[-2,-1,0,1,2].map(j=>loc(dist-23*Math.abs(j),j*40)):multi?(t===1&&[8,21].includes(n)?[loc(66,-18),loc(109),loc(153,18)]:[loc(dist-26,-47),[x,y],loc(dist-24,47)]):[[x,y]];
 const show=(!self&&!(t===4&&[5,21].includes(n))&&!(t===3&&[11,15,16,24].includes(n))&&!(t===2&&[14,16,23].includes(n)));
 const area=(u,v,col,r)=>{ctx.save();ctx.globalAlpha*=fade;rune(u,v,time,col,r*ease((time-.52)*2.2));ctx.restore()};
 if(!passive&&([ [5,10,20,21,24],[10,15,23],[5,11,13,15,18,20,24],[5,10,20,21,23,24],[3,6,10,11,15,20,24]][t].includes(n)))area(x,y,t===2&&n===11?acid:t===2&&[5,24].includes(n)?fire:ink,self?R*1.24:R);
 if(t===2&&n===11&&z>0){oval('#508521',x,y,R,R*.44);oval('#85ce35',x,y,R-4,R*.38);for(let i=0;i<16;i++)oval('#def783',x+sin(i*17)*R*.8,y+8*cos(i*8)-((time*24+i*4)%22),1+i%4,2,false)}
 if(t===4&&n===11&&z>0)oval('#171121ea',x,y,R*ease(z*4),R*.39);
 if(t===3&&n===24)for(let j=1;j<11*ease(time-.48);j++){let [u,v]=loc(j*12,j%2?10:-10);halo(gold,u,v,17);spark(gold,u,v,4)}
 if(passive){ if(t===3){let cc=({12:blue,14:fire,17:acid,7:gold,4:fire})[n]||green;for(let j=0;j<5;j++){let [u,v]=loc(43+j*12,j%2?12:-12);oval(cc+'77',u,v,12,6);spark(cc,u,v-8*sin(time*5+j),2)}}}
 const action=t===0?([3,7,8,14,19,23,24].includes(n)?'guard':[9,10,13,16].includes(n)?'heavy':n===12?'dodge':'light'):t===1?(n===1||passive?'aim':'shot'):t===3&&[7,11,19].includes(n)?'dodge':t===3&&n===4?'guard':t===4&&n===2?'draw':'idle';
 let hand;
 const drawHero=()=>{oval('#08141599',hx,hy,21,6);hand=actor(hx,hy,action,f)};
 const entities=[[hy,drawHero]];
 if(show)targets.forEach(([u,v],j)=>entities.push([v,()=>dummy(u,v,t===1&&[8,21].includes(n)?clamp(1-Math.abs(z+.16-j*.08)*9):t===2&&[18,24].includes(n)?0:hit)]));
 if(t===3&&n===16||t===0&&[3,22].includes(n)||t===1&&n===22){let [xx,yy]=t===3?loc(dist):[hx+(t===1&&c<-.1?62:-62),hy+15];entities.push([yy,()=>{let x=xx,y=yy;oval('#12172699',x,y,20,6);ctx.save();ctx.translate(round(x)-80,round(y)-107);Oficina.paint(ctx,base,{id:'weapon_bow_steel',action:'idle',dir:dirs8[(facing+4)%8],suit:'robe',carry:'back'},round(time*6)%12);ctx.restore()}]);}
 if(t===4&&n===5)for(let j=-1;j<=1;j++){let [u,v]=loc(dist,32*j);oval('#654435',u,v,19,9);box('#82ae56',u-4,v-8,8,9);if(z>0)oval('#5abbde99',u,v,15,6)}
 if(t===4&&[1,6,10,24].includes(n)){let [u,v]=loc(42);entities.push([v,()=>{box('#282730',u-14,v-17,28,18);box('#757481',u-11,v-16,22,15);box('#c2b699',u-20,v-23,40,8);blast(u,v-21,z*2,gold)}])}
 entities.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 const [handX,handY]=hand;
 const classic=(x,y,c)=>{for(let j=0;j<9;j++){let p=(time*.92+j*.11)%1;spark(c,x+sin(j*26+p)*26,y-p*55,1+j%3)}};
 const mark=(x,y,c)=>{arc(c,x,y,13,time,time+5.8,2);for(let j=0;j<4;j++)line(c,x+cos(j*PI/2)*12,y+sin(j*PI/2)*12,x+cos(j*PI/2)*19,y+sin(j*PI/2)*19,2)};
 const arrow=(p,x,y,c,fromX=hx+21,fromY=hy-38)=>{if(p<0||p>1)return;const u=fromX+(x-fromX)*p,v=fromY+(y-fromY)*p,ang=Math.atan2(y-fromY,x-fromX);line(c,u,v,u-cos(ang)*30,v-sin(ang)*30,2);spark('#fffad8',u,v,3)};
 const cross=(x,y,c)=>{box(c,x-3,y-9,6,18);box(c,x-9,y-3,18,6);halo(c,x,y,18)};
 const shield=(x,y,c)=>{halo(c,x,y,42);arc(c,x-15,y,38,-1.36,1.36,5);arc('#fbffeb',x-15,y,35,-1.15,1.15,2)};

 const projectile=(u,v,p,col,sz=4,curve=0,from=hand)=>{if(p<0||p>1)return;if(up)sz*=1.45;for(let i=7;i>=0;i--){let q=clamp(p-i*.024),xx=from[0]+(u-from[0])*q-s*curve*sin(PI*q),yy=from[1]+(v-from[1])*q+c*curve*.6*sin(PI*q)-8*sin(PI*q);halo(col,xx,yy,sz*2);oval(i?col:'#fff8c4',xx,yy,sz*(1-i*.1))}};
 const boom=(u,v,d,r=42)=>{if(d<=0||d>.7)return;r*=powerScale;let p=d/.7;ctx.save();ctx.globalAlpha*=1-p*p;for(let i=0;i<14;i++){let b=i*2.4,l=r*Math.sqrt(p),xx=u+cos(b)*l,yy=v+sin(b)*l*.61-13*p;halo(fire,xx,yy,22);oval(i%2?fire:gold,xx,yy,10*(1-p)+2)}blast(u,v,p,gold,r*1.4);ctx.restore()};
 const ring=(u,v,d,col,r=68)=>{r*=powerScale;if(d>=0&&d<1)oval(col,u,v,r*d,r*d*.56,false)};
 const barrier=(u,v,col)=>{ctx.save();ctx.translate(u,v);ctx.rotate(Math.atan2(s*.61,c));shield(0,0,col);ctx.restore()};
 const centered=self||t===3&&n===24||t===0&&n===23;
 GrimorioEfeitos.flourish(ctx,t,tier(n),rank,centered?hx:x,centered?hy:y,meteor()&&rank===3&&z>1.45?(z%1.45):z);
 if(up){
   const paintII=GrimorioEfeitos.mastery;
   if(passive||z<0)paintII(ctx,t,n,hx,hy,z,a,passive);
   else if(!(t===2&&[18,24].includes(n)))paintII(ctx,t,n,centered?hx:x,centered?hy:y,z,a);
 }
 ctx.save();ctx.globalAlpha=fade;
 if(passive){
 const idx=[2,4,7,9,12,14,17,19].indexOf(n),cap=n===22?["Guarda partilhada","Marca estendida","Mana recuperada","Kit poupado","Material recuperado"][t]:[
 ['Vigor poupado','Retomada rápida','Postura firme','Quebra extra','Vigor recuperado','Bloqueio firme','Ritmo pronto','Sem recuo'],
 ['Mira estável','Preparo rápido','Carga mantida','Vigor poupado','Marca na névoa','Penetração','Precisão','Vigor recuperado'],
 ['Custo reduzido','Pausa de mana','Preparo rápido','Custo estável','Passagem livre','Molhado','Concentração','Reação térmica'],
 ['Fôlego','Dano reduzido','Piso instável','Saciedade','Degelo','Calor reduzido','Gás detectado','Vigor recuperado'],
 ['Troca rápida','Veio revelado','Acesso rápido','Reparo reforçado','Ajuste mantido','Peça recuperada','Durabilidade','Margem do lote']][t][idx];

 if(t===0&&n===22)barrier(hx-62,hy-15,blue);if(t===1&&n===22)arrow((time-.69)/.57,...loc(76,0,26),green,hx+(c<-.1?62:-62),hy-18);const center=loc(76,t===4&&Math.abs(c)<.1?52:0,26),[px,py]=center;
 if(t===1){mark(px,py,n===6?fire:gold);if([4,14,17,19,22].includes(n)){arrow((time-.8)/.35,px,py,blue,...hand);blast(px,py,z*2,ink,19)}}
 if(t===0&&[7,14,19,22].includes(n)){arrow((time-.66)/.44,hx+c*20,hy-25,fire,px,py);blast(hx+c*20,hy-25,z*2,blue,24);ring(hx,hy,z,blue,40)}
 if(t===2){for(let j=0;j<3;j++){let b=time*3+j*tau/3;let xx=hx+cos(b)*33,yy=hy-26+sin(b)*14;halo([violet,blue,fire][j],xx,yy,10);spark([violet,blue,fire][j],xx,yy,3)}}

 if(t===4){box('#442c20',px-18,py+10,36,7);box(gold,px-18,py+10,36,2);emblem(t,n,px,py-3,23);blast(px,py,z*2,gold,17)}
 let eu=hx+36,ev=hy-47-13*ease(time-.6);halo(ink,eu,ev,17);emblem(t,n,eu,ev,up?28:23);ring(hx,hy,z,ink,38);if(up)classic(hx,hy,ink);
 ctx.font='bold 13px Georgia';ctx.textAlign='center';box('#101621de',76,13,168,24);ctx.fillStyle=ink;ctx.fillText(cap,160,30)
 }else if(t===2){
 if([1,3,5,11].includes(n)&&w<1){const col=n===11?acid:n===3?blue:fire;projectile(x,n===11?y:ty,w,col,n===5?11:5);}if(n===5)boom(x,ty,z,51);if([1,3,11].includes(n))blast(x,n===11?y:ty,z*2,n===11?acid:n===3?blue:fire)
 if(n===3&&z>0)for(let i=0;i<3;i++){let yy=y-i*7-2;oval(blue,x,yy,22-i*2,6,false);for(let j=-1;j<=1;j++)spark('#dcffff',x+cos(i+j*2+time)*20,yy+sin(i+j*2+time)*5,3)}
 if(n===8)for(let j=0;j<30;j++){let p=(j*.053+time*1.3)%1;let [u,v]=loc(18+p*dist,p*R*sin(j*45),19+cos(j*7)*11);let [uu,vv]=loc(p*dist,p*R*sin(j*45),19+cos(j*7)*11);line(blue,uu,vv,u,v,2);spark('#efffff',u,v,2)}
 if(n===23){for(let j=up?-5:-4;j<=(up?5:4);j++){let [u,v]=loc(n===8?dist*w:dist+(n===23?7*sin(j*2):0),j*(n===3?4:11)),h=(n===23?(up?58:45)+11*cos(j*5):24)*ease((z+.24)*4)*(1-ease((time-2.1)*3));if(h){if(up){let k=j%2?1:-1;line('#447ac4',u,v-5,u+15*k,v-h*.82,7);line('#daffff',u,v-5,u+15*k,v-h*.82,2)}box('#3c92be',u-6,v-h,12,h);box(blue,u-5,v-h,7,h);line('#ffffff',u-5,v-h,u+3,v-h-5,3);line('#58badd',u-5,v-h*.32,u+4,v-h*.72,3);spark('#efffff',u-1,v-h,2)}if(n===23)blast(u,v-26,(time-2.1)*2,blue,23)}}
 if(n===6)barrier(hx,hy-35,blue);
 if(n===10){let from=hand;targets.forEach(([u,v],i)=>{let d=z+.27-i*.13;if(d>0&&d<.65){bolt(...from,u,v-30,violet,time);halo(blue,u,v-30,25)}blast(u,v-30,d*1.6,blue,30);from=[u,v-30]})}
 if(n===13){for(let j of [-1,1])area(...loc(dist,j*32),violet,19);line(violet,...loc(dist,-32),...loc(dist,32),3)}
 if(n===15){classic(hx,hy,green);cross(hx,hy-74+6*sin(time*6),green)}
 if(n===16){for(let j=0;j<18;j++){let [u,v]=loc(move*j/18,sin(j*5)*10,8+sin(time*6+j)*9);spark(gold,u,v,2);halo(fire,u,v,10)}classic(...loc(0),fire);halo(fire,...loc(0),25)}
 if(n===18){for(let j=0;j<(up?5:3);j++){const [u,v]=targets[j%3],d=z+.14-j*(up?.33:.48);if(d>-.32&&d<.33){let top=Math.max(14,v-117);for(let k=-2;k<=2;k++)oval('#273344',u+k*10,top+k*k,15,10);if(d>0){if(up){for(let side of [-1,1]){bolt(u,top+6,u+side*26,v-9,blue,time+.6*side);spark('#fff7c1',u+side*26,v-9,5)}halo(violet,u,top+4,24)}bolt(u,top,u,v-12,blue,time);bolt(u,top+3,u+18*cos(33*j+time*3),v-28,violet,time+.2);halo(blue,u,v-16,30)}}if(up&&d>=0)GrimorioEfeitos.mastery(ctx,t,n,u,v,d,a);blast(u,v-12,d*2,blue,39)}}
 if(n===24){
 const count=[0,8,14,20][rank];
 for(let j=0;j<count;j++){
 let d=time-1.12-j*[0,4,6,8][rank]/(count-1),b=2.4*j+.26,rad=R*(j===0?0:j%4===0?.24:Math.sqrt((j*7%13+.7)/14));
 let u=x+rad*cos(b),v=y+rad*.37*sin(b);
 if(d<-.69||d>1.7)continue;
 if(d<0){oval('#ff9b4a',u,v,11,5,false);const p=1+d/.69;for(let r=8;r>=0;r--){let q=p-.025*r,xx=u-(1-q)*(facing===2?97:54),yy=v-6-(1-q)*(v+10);halo(fire,xx,yy,up?24:17);oval(r>2?fire:gold,xx,yy,(rank===3?17:up?14:10)-r);if(up){oval('#fff694',xx,yy,9-r);spark(gold,xx+12*sin(r*4+j),yy-6,2)}if(!r){oval('#75322d',xx,yy,rank===3?12:up?10:7);line('#ffcd61',xx-5,yy-3,xx+4,yy+3,2)}}}
 else{oval('#291820bb',u,v,16,7);for(let h=0;h<9;h++){let xx=u+14*cos(h*5),yy=v+5*sin(h*5);line(fire,xx,yy,xx+2,yy-5-4*sin(h+time*12),2);spark(gold,xx,yy,1)}if(up)GrimorioEfeitos.mastery(ctx,t,n,u,v,d,a);boom(u,v-7,d,22);ring(u,v,d*1.7,gold,32)}
 }}
 if(n===20){for(let i=0;i<6;i++)arc(violet,x,y-18,60*(1-ease((time-.7)/1.15)),time*6+i,time*6+i+1.2,6,.58);blast(x,ty,(time-1.78)*1.6,violet,65)}
 if(n===21)for(let i=up?-2:-1;i<=(up?2:1);i++){let d=z-(i+(up?2:1))*.24;projectile(x,ty,1+d/.52,violet,5,i*57);blast(x,ty,d*3,violet,21)}
 }else if(t===0){
 if(n===3)barrier(hx-62,hy-15,blue);if(n===24){for(let j=0;j<7;j++){let b=time*1.7+j*tau/7;emblem(0,3,hx+cos(b)*59,hy-21+sin(b)*36,22)}ring(hx,hy,z,gold,92);emblem(0,24,hx,hy-82,31)}
 else if([3,8,23].includes(n)){for(let j of (n>=23?[-1,0,1]:[0])){let [u,v]=loc(36,41*j,22);barrier(u,v,n===24?gold:blue)}if(n!==3)for(let j=0;j<3;j++)ring(hx,hy-18,z+.4-j*.22,gold,98)}
 else if([5,21].includes(n)){for(let j=0;j<(n===21?3:1);j++)arc(j?blue:gold,hx,hy-17,R*1.24+j*9,time*9+j*2,time*9+j*2+4,6,.57)}
 else {for(let j=0;j<([6,18].includes(n)?2:1);j++){let p=clamp((time-.61-j*.28)*1.65);if(p>0&&p<1)arc(j?blue:gold,hx,hy-29,54,a-2.6+p*2,a+.1+p*2,6,.74);blast(x,ty,(z-j*.28)*2,gold)}
 if(n===1)for(let j=0;j<6;j++)spark(gold,...loc(move-j*6,9*sin(j)),3);
 if(n===11&&z>0)emblem(0,3,...loc(move+18,20,32),30);
 if(n===16)for(let j=-1;j<=1;j+=2){let [u,v]=loc(dist,24*j*ease(z*3),31);emblem(0,3,u,v,26);line(fire,u-8,v-8,u+6,v+7,3)}
 if(n===6){for(let j of [-1,1])line(blue,x-17,ty+17*j,x+17,ty-17*j,3)}
 if(n===18){for(let j=0;j<3;j++)arc(violet,hx,hy-26,38+j*9,a-1.2+f,a+1.5,4)}
 if(n===13){ring(x,y,z*1.6,gold,R);blast(x,y,z*1.4,fire,R)}
 if(n===15)for(let j=-2;j<=2;j++){line(gold,...loc(30,0,13),...loc(45+65*ease(z*2),j*23,13),3)}
 if([10,20].includes(n))for(let j=0;j<10;j++){let [u,v]=n===20?loc(cos(j*.628)*58,sin(j*.628)*58):loc(22+j*12,n===15?sin(j*7)*j*4:0),h=28*sin(PI*clamp((z+.18-j*.034)*1.6));if(h>1){box('#733f32',u-7,v-h,15,h);line(gold,u-7,v-h,u+7,v-h,4);line(fire,u,v-h,u+3,v,2)}}
 if(n===20){ring(x,y,z+.1,gold,96);ring(x,y,z-.36,fire,96);if(up)ring(x,y,z-.72,gold,96)}}
 }else if(t===1){
 if(n===1||n===24)mark(x,ty,gold);
 if(n===10)for(let j=0;j<(up?20:14);j++){let [u,v]=loc(dist+sin(j*63)*R*.7,cos(j*7)*R),d=z-j%(up?10:7)*.04-Math.floor(j/(up?10:7))*.58;arrow(1+d/.46,u,v,gold,u-23,0);blast(u,v,d*3,gold,17)}
 else if(n===23)for(let j=0;j<3;j++){let b=time*4+j*tau/3;arrow(.96,hx+60*cos(b),hy-26+36*sin(b),gold,hx+60*cos(b-.55),hy-26+36*sin(b-.55))}
 else if(n===16){const p=loc(dist*.48,65,34);emblem(2,23,...p,23);arrow((time-.89)/.17,...p,gold,...hand);arrow((time-1.06)/.22,x,ty,gold,...p);blast(...p,(time-1.06)*3,gold)}
 else if(n===8||n===21){let p=(time-.89)/.26;for(let j=0;j<3;j++){let start=j?targets[j-1]:hand,stop=targets[j],d=j===0?.38:.31;arrow((p-[0,.38,.69][j])/d,stop[0],stop[1]-30,gold,start[0],start[1]-(j?30:0));blast(stop[0],stop[1]-30,(z+.16-j*.08)*3,blue,19)}if(n===21)boom(targets[2][0],targets[2][1]-25,z)}
 else if(n!==1){let count=n===20?5:[5,18,24].includes(n)?3:1;
 for(let j=0;j<count;j++){let d=z-(n===24?j*.37:0),off=j-(count-1)/2,[u,v]=loc(n===8||n===21?145:dist-(n===5&&off?26:0),n===5?47*off:n===20?31*off:0,n===13?0:30);
 let p=1+d/.26;if(n===20)[u,v]=[targets[j][0],targets[j][1]-30];if(n===18)projectile(u,v,p,blue,4,off*45);else arrow(p,u,v,n===6?fire:gold,handX,handY);if(n===3&&time<1.15)halo(gold,handX,handY,22*pulse);if(n===24&&d<0)emblem(1,24,u+cos(time*4+j*2)*39,v+sin(time*4+j*2)*29,18);blast(u,v,d*2.3,ink,26);if(n===21||n===24&&j===2)boom(u,v,d)}
 if(n===13)area(x,y,blue,23);if(n===15)for(let j=0;j<3;j++)ring(x,y,z-j*.26,gold);if(n===6&&z>0)for(let j=0;j<5;j++)box('#eb5243',x+j*3-5,ty+(j*7+time*29)%30,3,6)}
 }else if(t===3){
 if([1,15].includes(n))for(let j=0;j<10*ease(time-.48);j++){let [u,v]=loc(15+j*13,j%2?6:-6);if(n===1)oval(gold,u,v,5,3);else{halo(gold,u,v,17);spark(gold,u,v,4)}}
 if([3,8,20].includes(n)){projectile(x,y,w,green);if(n===3)classic(x,y,gold);else if(n===20){for(let i=0;i<10;i++){let u=x+cos(i*2.4)*R*.83,v=y+sin(i*2.4)*R*.4,h=ease((z+.1-i*.035)*3)*35;line("#673a1e",u,v,u+8,v-h*.6,5);line("#8ab33a",u+8,v-h*.6,u-4,v-h,4);if(h>8)emblem(3,8,u+4,v-h,15)}}else for(let i=0;i<1;i++)for(let j=0;j<4;j++)arc(green,x+cos(i*2)*i*9,y+sin(i*2)*i*5-j*8*ease(z*3),23,time+j,time+j+5,5,.33)}
 if(n===5){emblem(3,5,hx+32,hy-19,31);ring(hx,hy,z,green,R)}
 if(n===21){for(let j=0;j<7;j++){let b=j*tau/7;let u=hx+cos(b)*R,v=hy+sin(b)*R*.45;line('#8ef5ae',u,v,u,v-(30+14*sin(time*8+j)),2);spark(gold,u,v-30+9*sin(time*8+j),3)}}
 if([5,13,16,18,21,24].includes(n)){classic(hx,hy,green);cross(hx,hy-72,n===13?blue:green)}
 if(n===16){let q=loc(dist,0,32);line(green,hx,hy-32,...q,2);cross(...q,green)}
 if([6,18,21,23,24].includes(n))for(let j=0;j<(n===21&&up?4:3);j++){ring(hx,hy-14,z+.32-j*.32,n===21?green:blue,89);if(n>=23)arc('#eaffff',hx,hy-21-j*9,71,time*6+j,time*6+j+4,4,.48)}
 if(n===10)for(let j of [-1,1]){let [u,v]=[hx+53*j,hy+14*j];line(gold,u,v,u,v-46,3);spark(green,u,v-46,6)}
 if(n===11)for(let j=0;j<24;j++)oval('#bbd9df4a',loc(0)[0]+sin(j*3)*39,loc(0)[1]-(time*47+j*8)%56,17,10)
 }else{
 if(n===1)barrier(hx,hy-30,gold);
 if(n===16){let [u,v]=loc(62,0,26);if(z<.4)emblem(4,16,u,v,44);arrow(1+z/.58,u,v,fire,...loc(128,0,26));blast(u,v,z*2,gold,38)}
 if(n===15)emblem(4,15,hx,hy-80,30);
 if(n===20)emblem(4,20,...loc(36,23,18),34);
 if([3,20,21].includes(n))for(let j=0;j<(n===3?1:n===20&&up?5:3);j++){let [u,v]=loc(dist,n===3?0:cos(j*2.5)*R*.8),d=z-j*(n===20&&up?.28:.39);if(n===21&&d<0)oval(fire,u,v,9,4);else projectile(u,v,1+d/.55,gold,5,0,n===20?loc(36,23,18):hand);boom(u,v,d,31)}
 if(n===5)for(let j=-1;j<=1;j++)for(let k=0;k<11;k++)projectile(...loc(dist,j*32),(time+k/11)%1,blue,1.4);
 if(n===8)for(let j of [-1,1])line('#e9e7cf',x+j*25,y,x+j*(33-w*23),y-27,5);
 if(n===11){if(w<1)projectile(x,y,w,gold)}
 if(n===13||n===23){let [u,v]=loc(dist*.58,24);line(gold,u,v,u,v-48,6);if(n===23){for(let j=0;j<5;j++)oval(blue,u,v-j*8,12,4,false);halo(blue,u,v-48,25)}targets.forEach(([xx,yy],j)=>{let d=z+.22-j*.37;if(d>0&&d<.44)bolt(u,v-48,xx,yy-26,blue,time)})}
 if(n===18)emblem(4,18,...loc(54,30,21),34);if(n===18||n===6)for(let j=0;j<3;j++){ring(x,y,z+.12-j*.31,fire);blast(x,ty,(z-j*.31)*2,gold)}
 if([10,15,24].includes(n)){classic(hx,hy,gold);if(n===24){emblem(4,24,hx,hy-84,40);for(let j=0;j<4;j++)emblem(4,17,hx+65*cos(time*2+j*PI/2),hy-16+30*sin(time*2+j*PI/2),25)}if(n===24)for(let j=0;j<6;j++){let b=j*PI/3+time;halo(fire,hx+58*cos(b),hy-45+33*sin(b),20);spark(gold,hx+58*cos(b),hy-45+33*sin(b),6)}}
 }
 ctx.restore();
 if(t===2&&[8,16,18,21,24].includes(n)||passive&&t===4||t===0&&n===11||t===4&&s<-.5)actor(hx,hy,action,f);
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
