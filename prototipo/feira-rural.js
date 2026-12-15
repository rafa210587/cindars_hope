(()=>{
 'use strict';
 const D=globalThis.AldeiaDados||require('./aldeia-dados.js'),P=globalThis.Procedencia||require('./procedencia.js');
 const catalog={
   bells:['Renko','item_crop_sunbell',4,20],peppers:['Estalagem','item_crop_sunpepper',4,33],pumpkins:['Pip','item_crop_vale_pumpkin',4,49],frost:['Estalagem','item_crop_frost_turnip',4,20],
   renko:['Renko','item_crop_wheat',6,12],pip:['Pip','item_crop_carrot',4,16],inn:['Estalagem','item_crop_frost_turnip',4,18],
   eiran:['Eiran','item_animal_egg',4,12],cheese:['Estalagem','item_consumable_food_goat_cheese',2,125],hess:['Hess','item_artisan_wool_cloth',2,110]};
 const events={7:'Plantio',21:'Caravana',63:'Colheita',112:'Ano Novo'};
 const clients={bells:'renko',peppers:'orlan',pumpkins:'pip',frost:'orlan',renko:'renko',pip:'pip',inn:'orlan',eiran:'eiran',cheese:'orlan',hess:'hess'};
 const decor={crest:'Brasão da propriedade',scarecrow:'Espantalho de festa',tile:'Ladrilho de colheita'};
 const selection=new WeakMap();
 const day=d=>(d-1)%112+1,year=d=>Math.ceil(d/112),week=d=>Math.ceil(d/7);
 const grade=k=>/_(gold|senya[23])$/.test(k)?10:/_(silver|premium|senya1)$/.test(k)?5:0,base=k=>k.replace(/_(gold|silver|premium|senya[123])$/,'');
 const family=k=>k.includes('honey')?'Mel':k.startsWith('item_crop_')?'Campo':k.startsWith('item_fruit_')?'Pomar':k.startsWith('item_animal_')&&k!=='item_animal_feed'?'Animal':/^item_artisan_|goat_cheese|vale_wine/.test(k)?'Artesanato':'';
 const client=id=>id.replace(/Quality$/,'');
 function offer(id){
   const [name,item,qty,price]=catalog[client(id)];
   const gold=Math.min(60,Math.floor(qty*price*.15));
   return {id,name,item,qty,price,bonus:gold,...(id.endsWith('Quality')?{minimum:5}:{})};
 }
 function specialist(f){
   const n=Object.values(f.years).reduce((sum,y)=>sum+y.orders,0);
   return n>=12||n>=6&&Object.keys(f.awards).length>=2;
 }
 function offers(s,w){
   const v=s.village,main=(w%4===3?['bells','peppers','pumpkins','frost']:['renko','renko','pip','inn'])[Math.floor(((w-1)%16)/4)],other=[];
   const herd=kind=>Object.keys(v.herd).some(k=>k.split('#')[0]==='animal_'+kind);
   if(herd('chicken')||eligibleLots(s,'item_animal_egg')>=4)other.push('eiran');
   if(eligibleLots(s,'item_consumable_food_goat_cheese')>=2||v.homesBuilt.includes('cheese')&&(herd('goat')||s.bag.item_animal_goat_milk>=2))other.push('cheese');
   if(eligibleLots(s,'item_artisan_wool_cloth')>=2||v.machines?.includes?.('cloth')&&(herd('sheep')||s.bag.item_animal_wool>=2))other.push('hess');
   if(w>16){
     const premium=[main,'renko','pip','inn','eiran'].find(id=>{
       const [,k,n]=catalog[id];
       return ['_silver','_gold','_premium'].some(suffix=>eligibleLots(s,k+suffix)>=n);
     });
     if(premium||!other.length||w%2) return [offer(main),offer((premium||main)+'Quality')];
   }
   return [main,...(other.length?[other[(w-1)%other.length]]:[])].map(offer);
 }
 function page(f,d){
   return f.years[year(d)]??={orders:0,received:0,bonus:0,shipping:0,works:0,purchases:0,best:0,seasons:[0,0,0,0],families:{},first:''};
 }
 function prepare(s){
   const v=s.village,w=week(s.day);
   if(!v.fair)v.fair={week:w,offers:offers(s,w),chosen:'',locked:null,receipt:0,paid:0,exhibits:[],awards:{},years:{},entry:null};
   v.fair.decor??=[];
   page(v.fair,s.day);
 }
 function eligibleLots(s,item){
   const n=s.bag[item]||0;if(!n)return 0;
   let count=0;
   for(const lot of P.quote(s,'bag',item,n,1).lots){if(P.restricted(lot))break;count+=lot.n;}
   return count;
 }
 function quoteDelivery(s,id,item){
   const f=s.village.fair,o=f.offers.find(k=>k.id===id);
   if(!o||base(item)!==o.item||grade(item)<(o.minimum||0)||!Object.hasOwn(D.items,item)||f.chosen!==id||f.locked||f.paid===f.week)return null;
   const n=eligibleLots(s,item),unit=grade(item)?D.items[item].value:o.price;
   return {id,item,qty:o.qty,total:unit*o.qty+o.bonus,week:f.week,available:n,shipping:Aldeia.shipmentQuote(s,item,o.qty)?.added||0};
 }
 function consume(s,k,n){P.take(s,'bag',k,n);if(!(s.bag[k]-=n))delete s.bag[k];}
 function score(entry){
   if(entry.animal)return entry.points;
   return entry.items.reduce((sum,k)=>sum+15+(grade(k)||(family(k)==='Artesanato'?5:0)),0)+(new Set(entry.items.map(family)).size===3?15:0);
 }
 function result(s){
   const f=s.village.fair,e=f.entry;if(!e||s.day<e.day||s.day===e.day&&s.hour<18)return;
   const points=score(e),award=points>=75?'Ouro':points>=55?'Prata':points>=30?'Bronze':day(e.day)===7?'Placa de madeira':'Participação';
   const p=page(f,e.day);p.best=Math.max(p.best,points);f.exhibits.unshift({day:e.day,points,award,...(e.animal?{name:e.name,animal:e.animal}:{})});f.exhibits.length=Math.min(f.exhibits.length,8);
   f.awards[day(e.day)]=Math.max(points,f.awards[day(e.day)]||0);f.entry=null;
 }
 function dawn(s){
   const v=s.village,f=v.fair,w=week(s.day),p=page(f,s.day-1);
   p.shipping+=v.lastReceipt;f.receipt=0;result(s);delete f.donation;
   if(f.locked&&f.paid<f.locked.week){
     const q=f.locked;
     f.paid=q.week;f.receipt=q.total;s.gold+=q.total;v.lastReceipt+=q.total;
     p.orders++;p.received+=q.total;p.bonus+=offer(q.id).bonus;f.locked=null;f.chosen='';
   }
   p.seasons[Math.floor((day(s.day-1)-1)/28)]+=v.lastReceipt;
   if(f.week!==w){f.offers=offers(s,w);f.week=w;f.chosen='';delete f.preview;}
   page(f,s.day);
 }
 function record(s,k,n){
   const a=page(s.village.fair,s.day),group=family(k);if(!group)return;
   a.first||=k;a.families[group]=(a.families[group]||0)+n;
 }
 function debit(s,id,n){
   if(!s.village?.fair||n<=0)return;
   const p=page(s.village.fair,s.day);
   if(/^v:(buildings|projects|home|move|decor|hay):/.test(id))p.works+=n;
   else if(/^v:(irrigation|care|animals|lunar|orchard|industry|tools|pond|crops):/.test(id)||/^v:market:.*(seed|feed|fertilizer)/.test(id))p.purchases+=n;
 }
 function actions(s){
   const f=s.village.fair,out=[],o=f.offers.find(k=>k.id===f.chosen);
   const opt=(key,label,detail,disabled,run)=>out.push({id:'v:ruralOrders:'+key,label,detail,disabled,run});
   if(f.mutationWeek!==f.week)for(const k of Object.keys(s.bag)){
     if(!/^item_crop_.*_senya[123]$/.test(k)||!eligibleLots(s,k))continue;
     const price=D.items[k].value+15;
     opt('senya:'+k,'Maelor · '+Aldeia.label(k),'Entregar 1 por '+price+' ouro · um exemplar por semana','',()=>{
       consume(s,k,1);s.gold+=price;f.mutationWeek=f.week;
       const p=page(f,s.day);p.received+=price;p.bonus+=15;p.orders++;
       return 'Maelor recebeu o exemplar de Senya.';
     });
   }
   if(!f.locked&&f.paid!==f.week){
     if(!f.chosen)for(const a of f.offers)opt('accept:'+a.id,'Aceitar · '+a.name+' · '+((a.minimum?D.items[a.item+'_silver'].value:a.price)*a.qty+a.bonus)+' ouro'+(a.minimum?' ou mais':''),a.qty+' × '+Aldeia.label(a.item)+(a.minimum?' · prata ou superior':' · comum ou superior')+' · prêmio '+a.bonus+' · até D'+f.week*7,'',()=>{f.chosen=a.id;return 'Encomenda aceita.';});
     if(o){
       if(f.preview){
         const q=quoteDelivery(s,o.id,f.preview);
         if(q)opt('confirm','Lacrar · '+q.total+' ouro',q.qty+' × '+Aldeia.label(q.item)+' · remessa '+q.shipping+' · pagamento amanhã',q.available<q.qty?'Lote insuficiente.':'',()=>{
           consume(s,q.item,q.qty);f.locked=q;delete f.preview;return 'Lote lacrado.';
         });
         opt('cancel','Cancelar seleção','Sem consumo','',()=>{delete f.preview;return 'Seleção cancelada.';});
       }else{
         for(const k of new Set([o.minimum?o.item+'_silver':o.item,...Object.keys(s.bag).filter(k=>base(k)===o.item)])){
           const q=quoteDelivery(s,o.id,k);if(!q)continue;
           opt('deliver:'+o.id+':'+k,'Separar · '+Aldeia.label(k),q.available+'/'+q.qty+' próprias · '+q.total+' ouro',q.available<q.qty?'Falta produção própria livre.':'',()=>{f.preview=k;return 'Confira a entrega.';});
         }
         opt('drop','Desistir até a próxima semana','Sem multa','',()=>{f.chosen='skip';return 'Pedido dispensado.';});
       }
     }
   }
   if(year(s.day)>1)for(const [id,name] of Object.entries(decor)){
     if(f.decor.includes(id))continue;
     opt('decor:'+id,'Encomendar · '+name,'Feito para o quadro da fazenda · 80 ouro',s.gold<80?'Faltam moedas.':'',()=>{
       if(f.decor.includes(id)||s.gold<80)return 'Pedido indisponível.';
       f.decor.push(id);s.gold-=80;page(f,s.day).purchases+=80;return name+' instalado.';
     });
   }
   const d=events[day(s.day)]?s.day:s.day+1,event=events[day(d)];
   if(f.entry&&s.day>=f.entry.day&&s.hour>=18)opt('result','Abrir resultado','', '',()=>{result(s);return f.exhibits[0].award;});
   if(!event||d===s.day&&s.hour>=17||f.exhibits.some(e=>e.day===d))return out;
   const mode=day(d),max=mode===7?1:3;
   if(mode===21){
     if(!f.entry)for(const [key,a] of Object.entries(s.village.herd)){
       const points=Math.min(40,4*(a.bond||0))+Math.floor(30*(a.mealsWeek||0).toString(2).split('1').slice(1).length/7)+(!a.growing&&!a.neglect?20:0);
       opt('pet:'+key,'Caravana · '+(a.name||key),points+'/90 · vínculo, alimentação e saúde','',()=>{f.entry={animal:key,name:a.name||key,points,day:d,items:[]};return 'Inscrição enviada.';});
     }
   }else if((f.entry?.items.length||0)<max){
     const items=f.entry?.items||[];
     for(const k of Object.keys(s.bag)){
       if(!family(k)||mode===7&&family(k)!=='Campo'||mode===112&&family(k)!=='Artesanato'||items.some(x=>base(k)===base(x))||!eligibleLots(s,k))continue;
       const next={day:d,items:[...items,k]};
       opt('exhibit:'+k,event+' · doar '+Aldeia.label(k),'1 unidade · projeção '+score(next)+'/90 · vale '+(Aldeia.shipmentQuote(s,k,1)?.added||0)+' ouro','',()=>{f.donation=k;return 'Confirme a doação.';});
       if(f.donation===k){
         const last=mode===63&&family(k)==='Campo'&&k.endsWith('_gold')&&Object.keys(s.bag).reduce((n,x)=>n+(family(x)==='Campo'&&x.endsWith('_gold')?s.bag[x]:0),0)===1;
         opt('donate','Confirmar doação · '+Aldeia.label(k),(last?'Última colheita dourada da missão! ':'')+'Doar 1 · perde '+(Aldeia.shipmentQuote(s,k,1)?.added||0)+' ouro em remessa.','',()=>{consume(s,k,1);f.entry=next;delete f.donation;return 'Mostruário atualizado.';});
         opt('keep','Cancelar doação','Guardar o item na mochila','',()=>{delete f.donation;return 'Item preservado.';});
       }
     }
   }
   return out;
 }
 function info(s){
   const f=s.village.fair;
   const y=selection.get(f)||year(s.day),p=f.years[y]||f.years[year(s.day)];
   const stock=Object.entries(s.bag).reduce((n,[k,q])=>n+(family(k)?q:0),0);
   const n=Object.values(f.years).reduce((sum,a)=>sum+a.orders,0);
   return ['Semana '+f.week+' · até D'+7*f.week+' · '+(f.locked?'Lacre de '+f.locked.total+' ouro':f.chosen==='skip'?'Dispensada':f.paid===f.week?'Encomenda paga':f.chosen?'Cliente · '+offer(f.chosen).name:'Encomendas opcionais'),
   ...(s.day===1?['Aceite se quiser. Separe sua própria produção e confirme o lacre. O pagamento chega ao amanhecer.']:[]),
   f.offers.length<2?'Crie animais ou produza tecidos para pedidos especiais.':'Escolha um pedido por semana.',
   'Feiras · D7, 21, 63 e 112. Entregue na véspera ou antes das 17h. Bronze 30 · prata 55 · ouro 75.',
   ...(f.entry?['D'+f.entry.day+' · '+(f.entry.name||events[day(f.entry.day)])+' · '+score(f.entry)+' pontos. '+(f.entry.animal?'Vínculo, refeições e saúde.':day(f.entry.day)===7?'Participar já garante a placa de madeira.':day(f.entry.day)===112?'Use três artesanatos distintos.':'Combine três famílias ou use qualidade superior.')]:[]),
   ...f.exhibits.filter(e=>year(e.day)===Number(y)).map(e=>'D'+e.day+' · '+(e.name||events[day(e.day)])+' · '+e.award+' · '+e.points+'/90'),
   specialist(f)?'Moldura de especialista conquistada.':'Especialista · '+n+' de 6 contratos e '+Object.keys(f.awards).length+' de 2 modalidades, ou 12 contratos.',
   'Ano '+y+' · remessas '+p.shipping+' · contratos '+p.orders+' ('+p.received+' ouro, prêmio '+p.bonus+') · obras '+p.works+' · compras rurais '+p.purchases,
   'Recebido · '+p.seasons.map((amount,i)=>['Semeio','Brasa','Véu','Gelo'][i]+' '+amount).join(' / '),
   'Melhor nota '+p.best+' · primeiro produto '+(p.first?Aldeia.label(p.first):'—')+' · '+Object.entries(p.families).map(([k,n])=>k+' ×'+n).join(', '),
   'Estoque atual na mochila · '+stock+' produtos. Receitas excluem outras atividades do RPG.'];
 }
 function panel(body,s,refresh){
   const f=s.village.fair;
   function el(tag,text,parent=body){
     const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
   }
   const years=el('div','');years.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
   for(const y of Object.keys(f.years).reverse()){
     const b=el('button','Safra '+y,years);
     b.disabled=Number(y)===(selection.get(f)||year(s.day));
     b.onclick=()=>{selection.set(f,Number(y));refresh();};
   }
   if(f.locked||f.paid===f.week||f.chosen==='skip')return;
   for(const o of f.offers){
     if(f.chosen&&f.chosen!==o.id)continue;
     const row=el('div','');
     row.style.cssText='display:flex;align-items:center;gap:10px;padding:8px;margin:5px 0;border-radius:7px;background:#192925;border:1px solid '+(specialist(f)?'#ffd478':'#756244');
     const npc=clients[client(o.id)],file=globalThis.Retratos?.find(path=>path.startsWith(npc+'_'));
     if(file){
       const pic=el('img','',row);pic.src='retratos/'+file;pic.alt=D.people['npc_'+npc].name;
       pic.style.cssText='width:54px;height:60px;object-fit:cover;object-position:top;border-radius:5px;image-rendering:pixelated';
     }
     const key=f.preview||[o.item,o.item+'_silver',o.item+'_premium',o.item+'_gold',o.item+'_senya1',o.item+'_senya2',o.item+'_senya3'].find(k=>grade(k)>=(o.minimum||0)&&eligibleLots(s,k)>=o.qty)||(o.minimum?o.item+'_silver':o.item);
     const left=f.week*7-s.day+1;
     const data=el('div','',row);
     el('strong',o.name+' · '+(left===1?'último dia':left+' dias'),data);
     el('div',Aldeia.label(key)+' · '+eligibleLots(s,key)+'/'+o.qty+' próprias · mínimo '+(o.minimum?'prata':'comum'),data);
     const paid=D.items[key].value*o.qty+o.bonus,ship=Aldeia.shipmentQuote(s,key,o.qty)?.added??'—';
     el('div',paid+' ouro · remessa '+ship+' · prêmio '+o.bonus,data);
   }
 }
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 function valid(v){
   const f=v.fair;if(f===undefined)return true;
   if(!f||f.mutationWeek!==undefined&&(!nat(f.mutationWeek)||f.mutationWeek>f.week)||!nat(f.week)||!f.week||!nat(f.paid)||f.paid>f.week||!Array.isArray(f.offers)||!f.offers.length||f.offers.length>2||
     !f.offers.every(o=>o&&typeof o.id==='string'&&Object.hasOwn(catalog,client(o.id))&&
       (!o.id.endsWith('Quality')?o.minimum===undefined:f.week>16&&!!D.items[o.item+'_silver'])&&
       Object.entries(offer(o.id)).every(([k,n])=>o[k]===n))||
     f.preview&&(!Object.hasOwn(D.items,f.preview)||base(f.preview)!==f.offers.find(o=>o.id===f.chosen)?.item)||
     f.decor&&(!Array.isArray(f.decor)||f.decor.some(k=>!Object.hasOwn(decor,k))||new Set(f.decor).size!==f.decor.length)||
     !f.awards||Array.isArray(f.awards)||Object.entries(f.awards).some(([d,p])=>!Object.hasOwn(events,d)||!nat(p)||p>90)||
     f.chosen&&f.chosen!=='skip'&&!f.offers.some(o=>o.id===f.chosen))return false;
   if(f.locked){
     const q=f.locked,o=f.offers.find(a=>a.id===q.id);
     if(!o||q.id!==f.chosen||q.week!==f.week||q.week<=f.paid||q.qty!==o.qty||!Object.hasOwn(D.items,q.item)||base(q.item)!==o.item||grade(q.item)<(o.minimum||0)||q.total!==(grade(q.item)?D.items[q.item].value:o.price)*q.qty+o.bonus)return false;
   }
   return Array.isArray(f.exhibits)&&f.exhibits.length<=8&&f.exhibits.every(e=>e&&nat(e.day)&&events[day(e.day)]&&nat(e.points)&&e.points<=90)&&
   (!f.entry||events[day(f.entry.day)]&&!f.exhibits.some(e=>e.day===f.entry.day))&&
   (!f.entry||nat(f.entry.day)&&Array.isArray(f.entry.items)&&f.entry.items.length<=3&&f.entry.items.every(k=>Object.hasOwn(D.items,k)&&family(k))&&(!f.entry.animal||nat(f.entry.points)&&f.entry.points<=90))&&
   !!f.years&&Object.values(f.years).every(p=>p&&[p.orders,p.shipping,p.works,p.purchases,p.best,p.received,p.bonus].every(nat)&&Array.isArray(p.seasons)&&p.seasons.length===4&&p.seasons.every(nat)&&p.families&&Object.values(p.families).every(nat));
 }
 function scoreboard(g,s,t,x,y){
   const f=s.village.fair,last=f.exhibits[0],points=f.entry?score(f.entry):last?.points||0;
   const box=(k,a,b,w,h)=>{g.fillStyle=k;g.fillRect(x+a,y+b,w,h);};
   const trim=specialist(f)?'#ffdf78':'#ad713b',ink='#392731';
   box(ink,3,3,4,24);box(ink,25,3,4,24);
   box(ink,0,0,32,21);box(trim,1,1,30,19);box('#263635',2,3,28,15);
   for(let i=0;i<9;i++){
     const color=points>=10*(i+1)?i>=7?'#ffd875':i>=5?'#badbe5':'#d18043':'#605448';
     box(color,3+i*3,14,2,2);
   }
   if(points){
     const ribbon=points>=75?'#ffce57':points>=55?'#cddce4':'#de784d';
     box('#c5483c',6,8,2,5);box('#782f37',9,8,2,5);
     box(ribbon,5,6,7,3);box(ribbon,6,5,5,5);box('#fff7c8',7,6,2,2);
     const font=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
     for(const [n,d] of String(points).padStart(2,'0').split('').entries()){
       for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(Number(font[d][j])&(4>>i))box('#ffeeb2',15+n*7+i*2,5+j*1.5,2,1.5);
     }
   }else{
     for(let i=0;i<3;i++){
       const bob=Math.round(Math.sin(i+t*3));
       box('#efc469',7+i*7,7+bob,4,4);box('#96b963',9+i*7,5+bob,3,2);box('#fff2af',7+i*7,7+bob,1,1);
     }
   }
 }
 function drawBooth(g,s,t){
   if(!s.village?.fair||!events[day(s.day)])return;
   g.save();g.scale(1536/1250,1024/833);scoreboard(g,s,t,315,361);g.restore();
 }
 function drawFarm(g,s,t){
   const f=s.village?.fair;if(!f)return;
   if(events[day(s.day)]||events[day(s.day+1)]||f.exhibits.length)scoreboard(g,s,t,1123,346);
   const box=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h);};
   if(f.decor?.includes('tile'))for(let i=0;i<4;i++){
     const x=1147+i*11;box('#513425',x,400,11,9);box('#a1673c',x,400,10,8);box('#eebb73',x+1,400,8,7);
     box('#4c7766',x+2,403,6,2);box('#316054',x+4,401,2,6);box('#ffdf8c',x+4,403,2,2);
     box('#ffdc88',x+1,400,8,1);box('#523529',x+1,408,9,1);
   }
   if(f.decor?.includes('crest')){
     box('#3c2923',1167,335,5,19);box('#9e5e33',1168,336,2,16);
     for(let i=0;i<6;i++){
       box('#432728',1161+i,334+i*2,17-2*i,10);
       box('#c5833d',1162+i,335+i*2,15-2*i,8);
       box('#fcd67d',1163+i,336+i*2,13-2*i,6);
       box('#23626a',1164+i,337+i*2,11-2*i,4);
     }
     for(let i=0;i<4;i++){box('#ffdb70',1166+i,339+i,1,3);box('#ffdb70',1172-i,339+i,1,3);}
     box('#e9ad47',1169,338,1,8);
   }
   if(f.decor?.includes('scarecrow')){
     const ink='#3c2322',b=(k,x,y,w,h)=>box(k,1212+x,352+y,w,h);
     b('#241b1966',-9,37,19,3);b(ink,-2,0,4,39);b('#9b5926',-1,0,2,38);
     b(ink,-14,12,28,4);b('#b86e38',-13,13,26,2);
     for(let i=-5;i<=5;i+=2)b(i%3?'#bc7630':'#f3c45b',i,23,1,6+(i+5)%3);
     b(ink,-10,10,20,8);b('#32625e',-9,11,18,6);b(ink,-7,14,14,13);
     b('#254e4b',-6,15,12,11);b('#44786b',-5,14,9,10);b('#8bad75',-5,16,1,7);
     b('#d39043',2,21,3,3);b('#eeb460',-1,17,1,1);b('#eeb460',-1,20,1,1);
     b('#772a21',-7,10,14,4);b('#d24a27',-6,11,11,2);b('#ef8138',-5,11,5,1);
     const wave=Math.round(Math.sin(t*3));
     b('#942a22',4,12,4,6);b('#d84b2c',6,14,4,3);b('#e36935',9,14+wave,3,3);
     b(ink,-7,1,14,9);b('#a55325',-6,2,12,8);b('#e58b30',-5,3,10,6);
     for(const dx of [-4,2]){b(ink,dx,4,2,2);b('#ffdb75',dx+1,4,1,1);}
     b('#582322',-2,8,4,1);b('#eec25d',-1,6,2,1);
     b(ink,-11,-1,22,4);b('#c6772c',-10,0,20,2);b('#ecad48',-9,0,16,1);
     for(let i=0;i<5;i++){b(ink,-4-i,-6+i,8+2*i,2);b(i%2?'#d49740':'#efb85a',-3-i,-6+i,6+2*i,1);}
     b('#754028',-7,-2,14,2);b('#ffe188',-4,-2,2,2);
   }
   if(!f.locked&&!f.receipt)return;
   const y=350+Math.round(Math.sin(t*3)*2);
   g.fillStyle='#442d30';g.fillRect(1160,y,21,15);g.fillStyle='#ffebbc';g.fillRect(1162,y+2,17,11);
   for(let i=0;i<8;i++){g.fillStyle='#b88654';g.fillRect(1162+i,y+2+i,2,1);g.fillRect(1177-i,y+2+i,2,1);}
   g.fillStyle=f.locked?'#b63736':'#49944c';g.fillRect(1168,y+6,6,6);
 }
 const api={prepare,valid,dawn,record,debit,offers,quoteDelivery,eligibleLots,actions,info,score,drawFarm,drawBooth,panel,specialist};
 globalThis.FeiraRural=api;if(typeof module!=='undefined')module.exports=api;
})();
