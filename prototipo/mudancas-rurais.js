/* Implantação sobre a mesma malha, reservas e portas que o Vale Sul desenha. */
(()=>{
 'use strict';
 const valley=()=>globalThis.ValeSul||require('./vale-sul');
 const wood='item_material_wood', annex=id=>id==='wine'||id==='cheese';
 const colors={
   jade:{name:'Jade',tiles:['#22414a','#366965','#65a689'],filter:'hue-rotate(122deg)'},
   amber:{name:'Mel',tiles:['#743e21','#c4732a','#f3bf62'],filter:'sepia(.7) saturate(1.7)'},
   iris:{name:'Íris',tiles:['#392f56','#6e4679','#bc86ae'],filter:'hue-rotate(260deg)'}
 };
 const finishes=[{id:'farmhouse',name:'Casa'},{id:'greenhouse',name:'Estufa'}];
 const paintable=['coop','barn','wine','cheese','mill','shed','stable',...finishes.map(l=>l.id)];
 const livestock=[{id:'coop',name:'Galinheiro',c:14,r:27},{id:'barn',name:'Celeiro e silo',c:18,r:27}];
 const shelter=id=>id==='coop'||id==='barn';
 const catalog=()=>valley().catalog().filter(l=>!['southWell','pond'].includes(l.id)).concat(livestock);
 const doorOffset=l=>Math.floor((l.w-(annex(l.id)?0:1))/2);
 const built=(v,id)=>id==='farmhouse'||v.homesBuilt?.includes(id)||v.buildingLevels?.[id]>0;
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const selected=new WeakMap(),flash=new WeakMap();
 function prepare(s){
   const v=s.village;v.layout??={};v.facades??={};
 }
 function reserved(v,x,y){
   const j=v.construction;
   if(!j?.move||!j.dest||shelter(j.move))return false;
   const l=catalog().find(l=>l.id===j.move),{c,r}=j.dest;
   return !!l&&x>=32*c&&x<32*(c+l.w)&&y>=24*r&&y<24*(r+l.h+1);
 }
 function routes(v){
   const V=valley(),obstacles=V.snapshot(v),reachable=new Set([15]),front=[15];
   for(let i=0;i<front.length;i++){
     const p=front[i];
     for(const n of [p+32,p-32,p+1,p-1]){
       if(n<0||n>=768||Math.abs(n%32-p%32)>1||obstacles.has(n)||reachable.has(n))continue;
       reachable.add(n);front.push(n);
     }
   }
   return !obstacles.has(15)&&V.lots(v).every(l=>{
     const p=(l.r+l.h)*32+l.c+doorOffset(l);
     return reachable.has(p)&&(l.id!=='stable'||[p-1,p+1].every(i=>reachable.has(i)));
   });
 }
 function occupied(v,l,ignore){
   const V=valley(),mask=V.snapshot(v,ignore),others=V.lots(v);
   for(let c=l.c;c<l.c+l.w;c++)for(let r=l.r;r<=l.r+l.h;r++){
     const {x,y}=V.point(c,r),body=r<l.r+l.h;
     if(c<1||c>30||r<1||r>23)return 'Além da divisa.';
     if(body&&V.road(c,r)||V.forage(c,r))return 'Estrada ou campo de forragem.';
     if(mask.has(c+32*r))return 'Obstáculo ou mirante fechado.';
     if(body&&others.some(a=>a.id!==l.id&&r===a.r+a.h&&c>=a.c&&c<a.c+a.w))return 'Faixa de acesso a outra porta.';
     if(Object.values(v.fruitTrees||{}).some(p=>p.area==='south'&&Math.abs(p.x-x)<48&&Math.abs(p.y-y)<36))return 'Copa do pomar.';
     if(v.lunar?.lens?.area==='south'&&v.lunar.lens.x===x&&v.lunar.lens.y===y||v.scarecrows?.some(a=>a.area==='south'&&a.x===x&&a.y===y))return 'Lente lunar ou espantalho.';
       if(body&&globalThis.PaisagismoRural?.occupied(v,x,y,'south')||[v.plots,v.irrigation?.pieces,body?v.landscape:null].some(arr=>arr?.some(p=>p.area==='south'&&p.x===x&&p.y===y)))return 'Plantio, irrigação ou decoração.';
   }
   return '';
 }
 const legal=(l,p)=>shelter(l.id)?object(p)&&p.c===l.c&&p.r===l.r:object(p)&&Number.isSafeInteger(p.c)&&Number.isSafeInteger(p.r)&&p.c>=1&&p.r>=1&&p.c+l.w<=31&&p.r+l.h<=23;
 function site(v,id,dest){
   const l=catalog().find(a=>a.id===id);
   if(!l)return 'Instalação fixa.';
   if(shelter(id)){
     if(!built(v,id)||dest!==null&&!legal(l,dest)||!!v.layout[id]===!!dest)return 'Escolha o outro recuo do cercado.';
     return '';
   }
   if(dest===null)return annex(id)&&v.layout[id]?'':'Já está na sede.';
   if(!legal(l,dest))return 'Além da divisa.';
   const from=v.layout[id]||l;
   if(dest.c===from.c&&dest.r===from.r)return 'Este já é o lote atual.';
   const layout={...v.layout,[id]:dest},other={...v,layout};
   // O prédio antigo continua utilizável. Não sobrepor demarcações.
   const issue=occupied(v,{...l,c:dest.c,r:dest.r});
   if(issue)return issue;
   return routes(other)?'':'Sem acesso à estrada ou à saída da montaria.';
 }
 function busy(v,id){
   return !!(v.process?.[id]||v.hives?.[id]?.nights||v.anexo===id||
     Object.keys(v.stationJobs||{}).some(key=>key.startsWith(id+':')));
 }
 function preview(s,id,dest){
   const v=s.village,paid=built(v,id),l=catalog().find(a=>a.id===id);
   if(dest&&l?.w&&valley().active(s)&&s.x*1500>=dest.c*32&&s.x*1500<(dest.c+l.w)*32&&
      s.y*1000>=dest.r*24&&s.y*1000<(dest.r+l.h)*24)return 'Saia da área da obra.';
   return (s.scene!=='farm'||v.anexo)?'Use no exterior.':v.construction?'Outra obra na fila.':
     shelter(id)&&Object.keys(v.herd||{}).length&&s.hour>=6&&s.hour<18&&v.weather!=='Tempestade'?'Aguarde o recolhimento às 18h.':
     v.moveCredit?'Receba antes o reembolso.':busy(v,id)?'Retire a produção antes da mudança.':site(v,id,dest)||
     (paid&&(s.gold<60||!(s.bag[wood]>=4))?'Separe 60 ouro e 4 madeiras.':'');
 }
 function apply(s,id,dest){
   const v=s.village,issue=preview(s,id,dest);
   if(issue)return issue;
   const name=catalog().find(l=>l.id===id).name;
   if(!built(v,id)){
     if(annex(id))return 'Construa o anexo na sede primeiro.';
     v.layout[id]={...dest};return 'Lote escolhido · '+name;
   }
   s.gold-=60;s.bag[wood]-=4;if(!s.bag[wood])delete s.bag[wood];
   v.construction={id:'move',move:id,name:'Mudança · '+name,ready:s.day+1,dest:dest&&{...dest}};
   return name+' · mudança amanhã.';
 }
 function refund(s){
   const v=s.village;
   if(!v.moveCredit)return '';
   if((globalThis.Mochila||require('./mochila')).roomFor(s,wood)<4)return 'Abra espaço para 4 madeiras.';
   s.gold+=60;s.bag[wood]=(s.bag[wood]||0)+4;delete v.moveCredit;
   return '60 ouro e 4 madeiras devolvidos.';
 }
 function finish(s,job){
   const v=s.village,id=job.move;
   const reason=busy(v,id)?'Posto ocupado.':site(v,id,job.dest);
   if(reason){v.moveCredit=reason;v.moveNotice=reason+' '+refund(s);return;}
   if(job.dest)v.layout[id]=job.dest;else delete v.layout[id];
   if(job.dest&&valley().active(s)&&!shelter(id)){
     const lot=valley().lots(v).find(a=>a.id===id);
     if(!valley().free(valley().snapshot(v),s.x,s.y))Object.assign(s,valley().world(lot.door));
   }
   v.moveNotice=job.name+' concluída.';
   selected.delete(v);
   return true;
 }
 function valid(v){
   if(v.layout!==undefined&&!object(v.layout)||v.facades!==undefined&&!object(v.facades))return false;
   for(const [id,p] of Object.entries(v.facades||{})){
     if(!paintable.includes(id)||!object(p)||!Array.isArray(p.owned)||!p.owned.every(k=>Object.hasOwn(colors,k))||
       p.active!==''&&!p.owned.includes(p.active))return false;
   }
   if(v.moveCredit!==undefined&&typeof v.moveCredit!=='string')return false;
   const j=v.construction;
   if(j?.move||j?.id==='move'){
     const l=catalog().find(l=>l.id===j.move);
     if(!l||j.id!=='move'||!built(v,j.move)||!Number.isSafeInteger(j.ready)||j.ready<1||v.moveCredit||
       !((annex(l.id)||shelter(l.id))&&j.dest===null||legal(l,j.dest)))return false;
   }
   if(!Object.keys(v.layout||{}).length)return true;
   for(const [id,d] of Object.entries(v.layout)){
     const l=catalog().find(a=>a.id===id);
     if(!l||!legal(l,d)||annex(id)&&!built(v,id))return false;
     if(shelter(id)){if(!built(v,id))return false;continue;}
     if(occupied(v,{...l,c:d.c,r:d.r},id))return false;
   }
   return routes(v);
 }
 const roof=(v,id)=>colors[v.facades?.[id]?.active]?.tiles;
 function filter(g,v,id){const c=colors[v.facades?.[id]?.active];if(c)g.filter=c.filter;}
 function actions(s){
   const v=s.village,out=[],V=valley(),list=catalog();
   const add=(code,label,detail,disabled,run)=>out.push({id:'v:move:'+code,label,detail,disabled,run});
   if(v.moveCredit)add('refund','Recuperar pagamento',v.moveCredit,'',()=>refund(s));
   const choice=selected.get(v);
   if(choice){
     const id=choice.id,l=list.find(a=>a.id===id);
     if(l&&(shelter(id)||choice.dest||annex(id)&&v.layout[id])){
       const dest=choice.dest,issue=preview(s,id,dest);
       add('confirm:'+id,'Confirmar · '+l.name,built(v,id)?'60 ouro + 4 madeiras · amanhã':'Escolher lote sem custo',
         issue||v.moveCredit||'',()=>{selected.delete(v);return apply(s,id,dest);});
       if(dest&&!shelter(id))for(const [key,name,dc,dr] of [['n','↑',0,-1],['s','↓',0,1],['w','←',-1,0],['e','→',1,0]]){
         const to={c:dest.c+dc,r:dest.r+dr};
         add('step:'+key,name+' Uma célula','Coluna '+to.c+' · linha '+to.r,!legal(l,to)?'Divisa.':'',()=>{
           choice.dest=to;return site(v,id,to)||'Lote livre.';
         });
       }
     }
     add('cancel','Cancelar prévia','Sem cobrança','',()=>{selected.delete(v);return 'Prévia encerrada.';});
     if(paintable.includes(id)&&built(v,id))for(const [k,p] of Object.entries({...colors,'':{name:'Original'}})){
       const own=!k||v.facades[id]?.owned.includes(k);
       add('paint:'+id+':'+(k||'original'),'Pintar · '+p.name,own?'Sem custo':'80 ouro',
         !own&&s.gold<80?'Falta ouro.':'',()=>{
           const f=v.facades[id]??={owned:[],active:''};
           if(k&&!f.owned.includes(k)){if(s.gold<80)return 'Falta ouro.';s.gold-=80;f.owned.push(k);}
           f.active=k;flash.set(v,{id,t:performance.now()/1000});return 'Paleta · '+p.name;
         });
     }
     return out;
   }
   for(const l of list.concat(finishes)){
     const id=l.id,home=!V.active(s),paint=paintable.includes(id)&&built(v,id);
     if(annex(id)&&!built(v,id)||!l.w&&!paint)continue;
     const back=home&&annex(id)&&v.layout[id];
     const dest=shelter(id)?(v.layout[id]?null:{c:l.c,r:l.r}):home||!l.w?null:{
       c:Math.max(1,Math.min(31-l.w,Math.floor(s.x*1500/32)-doorOffset(l))),
       r:Math.max(1,Math.min(23-l.h,Math.floor(s.y*1000/24)-l.h))};
     add('select:'+id,l.name,shelter(id)?'Pintura · '+(dest?'Recuar uma fileira':'Voltar à frente'):(l.w?l.w+'×'+l.h+' · '+(back?'voltar à sede':home?'mover no vale':'posicionar'):'')+
       (paint?(l.w?' · pintura':'Pintura de fachada'):''),v.anexo?'Saia do anexo.':!paint&&home&&!back?'Viaje ao Vale Sul.':'',
       ()=>{selected.set(v,{id,dest});return l.name+' · prévia';});
   }
   return out;
 }
 function info(s){
   const v=s.village,q=selected.get(v),d=q?.dest;
   if(shelter(q?.id))return [q.dest?'Recuar uma fileira dentro do cercado.':'Retomar a posição original.', 'Entrada, silo e abrigo mudam juntos.'];
   return [d?'Lote · coluna '+d.c+' · linha '+d.r:'Vale Sul · fique na futura entrada e selecione o prédio.',
     d?site(v,q.id,d)||'Portas e estrada acessíveis.':v.moveNotice||'Na sede, selecione o anexo para trazê-lo de volta.'];
 }
 function drawSouth(g,s,t){
   const shine=flash.get(s.village);
   if(shine&&t-shine.t>=0&&t-shine.t<1){
     const l=valley().lots(s.village).find(a=>a.id===shine.id);
     if(l){
       g.save();g.fillStyle='#fff0ad';g.globalAlpha=1-(t-shine.t);
       for(let i=0;i<11;i++){
         const x=32*l.c+i*l.w*3,y=24*l.r+(i%3)*6-(t-shine.t)*12;
         g.fillRect(x-2,y,5,1);g.fillRect(x,y-2,1,5);
       }
       g.restore();
     }
   }
   const v=s.village,q=v.construction?.move?v.construction:selected.get(v);
   if(!q?.dest||shelter(q.move||q.id))return;
   const l=catalog().find(l=>l.id===(q.move||q.id));if(!l)return;
   const x=q.dest.c*32,y=q.dest.r*24,w=l.w*32,h=l.h*24;
   g.save();g.fillStyle='#ffeab341';g.fillRect(x,y,w,h);
   g.strokeStyle='#613821';g.lineWidth=3;g.strokeRect(x,y,w,h);
   g.strokeStyle='#ffe398';g.lineWidth=1;g.setLineDash([7,4]);g.lineDashOffset=-t*10;g.strokeRect(x,y,w,h);
   for(const a of [x,x+w])for(const b of [y,y+h]){
     g.fillStyle='#5b3722';g.fillRect(a-3,b-14,6,17);g.fillStyle='#ffca69';g.fillRect(a-2,b-13,4,5);
   }
   g.fillStyle='#fff0a8';g.fillRect(x+w/2-8,y+h,16,3);g.restore();
 }
 function panel(body,s,refresh){
   const v=s.village,q=selected.get(v),V=valley();
   if(!q)return;
   const l=catalog().concat(finishes).find(a=>a.id===q.id);
   if(!l)return;
   const canvas=document.createElement('canvas');
   canvas.width=384;canvas.height=q.dest&&l.w?216:72;
   canvas.style.cssText='width:100%;max-width:420px;image-rendering:pixelated;touch-action:none';
   const g=canvas.getContext('2d');
   if(q.dest&&l.w){
     const mask=V.snapshot(v),issue=site(v,l.id,q.dest);
     for(let r=0;r<24;r++)for(let c=0;c<32;c++){
       const p=V.point(c,r);
       const taken=mask.has(r*32+c)||V.forage(c,r)||[v.plots,v.irrigation.pieces].some(rows=>rows.some(a=>a.area==='south'&&a.x===p.x&&a.y===p.y));
       g.fillStyle=taken?'#4f382d':V.road(c,r)?'#c69a67':'#637e42';g.fillRect(c*12,r*9,11,8);
     }
     for(const a of V.lots(v)){
       g.fillStyle=a.id===q.id?'#8ec9c8':'#b37746';g.fillRect(a.c*12,a.r*9,a.w*12-1,a.h*9-1);
       g.fillStyle='#fff8c5';g.fillRect(a.c*12+12*doorOffset(a)+2,(a.r+a.h)*9,7,3);
     }
     const x=q.dest.c*12,y=q.dest.r*9,w=l.w*12,h=l.h*9;
     g.fillStyle=issue?'#de5849bb':'#aedb85bb';g.fillRect(x,y,w,h);
     g.strokeStyle='#fff3c5';g.strokeRect(x+.5,y+.5,w-1,h-1);
     if(issue)for(let i=0;i<w-4;i+=6)g.fillRect(x+i,y+1,2,h-2);
     const a=x+12*doorOffset(l);
     g.fillStyle='#fff8c5';for(let i=0;i<5;i++)g.fillRect(a+1+i,y+h+1+i,10-2*i,1);
     canvas.onclick=e=>{
       const b=canvas.getBoundingClientRect();
       q.dest={c:Math.max(1,Math.min(31-l.w,Math.floor(32*(e.clientX-b.left)/b.width)-doorOffset(l))),
         r:Math.max(1,Math.min(23-l.h,Math.floor(24*(e.clientY-b.top)/b.height)-l.h))};
       refresh();
     };
   }else{
     for(const [i,k] of Object.keys(colors).entries()){
       const x=i*128;
       g.fillStyle='#9eac5a';g.fillRect(x,0,126,72);g.fillStyle='#293443';g.fillRect(x+63,0,63,72);
       g.fillStyle='#be844f';g.fillRect(x+22,27,82,24);
       for(let j=0;j<8;j++){
         const a=x+24-j,b=8+j*3;
         g.fillStyle=colors[k].tiles[j%3];g.fillRect(a,b,78+2*j,3);
       }
       g.fillStyle='#492e27';g.fillRect(x+54,34,18,17);g.fillStyle='#ffd079';g.fillRect(x+83,36,11,8);
       g.fillStyle='#14233977';g.fillRect(x+63,0,63,52);
       g.fillStyle='#fff';g.font='bold 12px "Segoe UI", system-ui, sans-serif';g.fillText(colors[k].name,x+45,66);
     }
   }
   body.append(canvas);
 }
 const api={prepare,valid,actions,info,drawSouth,preview,apply,finish,reserved,routes,filter,roof,panel,cancel:s=>selected.delete(s.village)};
 globalThis.MudancasRurais=api;
 if(typeof module!=='undefined')module.exports=api;
})();
