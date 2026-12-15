/* Pasto do celeiro. Todas as posições usam o chão de 1500 × 1000. */
(()=>{
  'use strict';
  const steps=[[0,-24],[32,0],[0,24],[-32,0]];
  function nights(day){
    const phase=(globalThis.CicloLunar||require('./ciclo-lunar.js')).phase(day);
    return (day-1)%112<84&&phase.moon==='alihana'&&phase.strength>=2?1:2;
  }
  const gate=(x,y)=>y===528&&(x===256||x===288);
  const meadow=(x,y)=>y===624&&(x===224||x===352);
  const valid=(x,y)=>x>=192&&x<=352&&y>=480&&y<=528&&x%32===0&&y%24===0;
  const key=(x,y)=>y*1500+x;
  const cells=s=>s.village?.paddock?.cells||empty;
  const grass=s=>s.village?.paddock?.grass||empty;
  const empty=[],cache=new WeakMap();
  function geometry(list){
    if(cache.has(list))return cache.get(list);
    const map=new Map(),edges=new Map(),paths=new Map(),queue=[];
    for(const p of list){
      const {x,y}=p;
      if(!valid(x,y))continue;
      map.set(key(x,y),p);
      if(gate(x,y)){paths.set(key(x,y),[{x,y:624},{x,y:564},p]);queue.push(p);}
    }
    // A mesma busca valida a ligação com o celeiro e dá rotas sem cortar quinas.
    for(const {x,y} of queue)for(const [dx,dy] of steps){
      const k=key(x+dx,y+dy);
      if(map.has(k)&&!paths.has(k)){
        paths.set(k,[...paths.get(key(x,y)),map.get(k)]);
        queue.push(map.get(k));
      }
    }
    function edge(x,y,u,v){edges.set(key(x,y)+'/'+key(u,v),[x,y,u,v]);}
    for(const {x,y} of map.values()){
      for(const [dx,dy] of steps){
        if(map.has(key(x+dx,y+dy))||(dy>0&&gate(x,y)))continue;
        if(dx)edge(x+dx/2,y-12,x+dx/2,y+12);
        else edge(x-16,y+dy/2,x+16,y+dy/2);
      }
      if(gate(x,y))for(const dx of [-32,32]){
        if(!gate(x+dx,y)||!map.has(key(x+dx,y)))edge(x+dx/2,540,x+dx/2,550);
      }
    }
    // Uma máscara de 6 × 3 independe da ordem de construção e sobrevive à recarga.
    let rev=0;
    for(const {x,y} of map.values())rev|=1<<((x-192)/32+6*(y-480)/24);
    const g={map,edges,paths,revision:rev.toString(36)};
    cache.set(list,g);
    return g;
  }
  const revision=s=>geometry(cells(s)).revision;
  function opening(s,x,y){
    if(x<240||x>304||y<516||y>576)return false;
    const {map}=geometry(cells(s));
    return (x<=272&&map.has(key(256,528)))||(x>=272&&map.has(key(288,528)));
  }
  function contains(s,x,y){
    if(opening(s,x,y))return true;
    if(x<176||x>=368||y<468||y>=540)return false;
    return geometry(cells(s)).map.has(key(Math.round(x/32)*32,Math.round(y/24)*24));
  }
  function hits(x,y,[l,t,r,b]){
    return Math.hypot((x-Math.max(l,Math.min(r,x)))/7,(y-Math.max(t,Math.min(b,y)))/5)<1;
  }
  function blocked(s,x,y){
    if(x<169||x>375||y<463||y>555)return false;
    for(const e of geometry(cells(s)).edges.values())if(hits(x,y,e))return true;
    return false;
  }
  // O exterior precisa continuar ligado, inclusive na retirada de uma célula central.
  function enclosed(map){
    const todo=[[160,456]],seen=new Set();
    for(const [x,y] of todo){
      if(x<160||x>384||y<456||y>528||map.has(key(x,y))||seen.has(key(x,y)))continue;
      seen.add(key(x,y));
      for(const [dx,dy] of steps)todo.push([x+dx,y+dy]);
    }
    return seen.size+map.size!==32;
  }
  function change(s,x,y){
    const before=geometry(cells(s)),remove=before.map.has(key(x,y));
    const next=remove?cells(s).filter(p=>p.x!==x||p.y!==y):[...cells(s),{x,y}];
    const after=geometry(next);
    const added=[...after.edges].filter(([k])=>!before.edges.has(k)).map(([,e])=>e);
    return {remove,next,after,added};
  }
  function preview(s,tool,x,y,free){
    const result=(reason,detail='',wood=0)=>({reason,detail,energy:tool==='grass'?2:3,wood});
    if(tool==='grass'){
      if(!meadow(x,y)&&!geometry(cells(s)).map.has(key(x,y)))
        return result('Escolha uma das duas clareiras do pasto ou uma célula cercada.');
      const p=grass(s).find(p=>p.x===x&&p.y===y);
      if(p)return result(p.ready<=s.day?'Capim maduro · 1 porção disponível.':'Capim baixo · cresce em '+(p.ready-s.day)+' dia(s).');
      return result('',nights(s.day)===1?'Alihana · semeie hoje para servir amanhã.':'Capim · 1 porção a cada 2 noites fora do Gelo · 4 touceiras por vaca, 2 por cabra ou ovelha.');
    }
    if(!valid(x,y))return result('Amplie pelo lado norte do pasto do celeiro.');
    const {remove,after,added}=change(s,x,y);
    if(!remove&&!free(x,y))return result('Solo ocupado ou fora da expansão liberada.');
    if(after.paths.size!==after.map.size)return result(remove?'Esse trecho liga o restante do pasto.':'Comece na cerca norte e continue lado a lado.');
    if(enclosed(after.map))return result('Deixe uma passagem para o terreno externo.');
    const px=s.x*1500,py=s.y*1000;
    if(remove&&(globalThis.Rebanho?.occupied(s,x,y)||
      (Math.abs(px-x)<=16&&py>=y-12&&py<=y+(gate(x,y)?36:12))))
      return result('Espere a área ficar livre antes de recuar.');
    if(added.some(e=>hits(px,py,e)))return result('Afaste-se da nova cerca.');
    const loss=remove&&grass(s).some(p=>p.x===x&&p.y===y);
    // As emendas curtas na cerca antiga reaproveitam a ripa retirada.
    const wood=added.filter(([,t,,b])=>b-t!==10).length;
    return result('',(remove?'Recuar':'Ampliar')+' · '+wood+' trecho(s) novo(s)'+(loss?' · remove o capim':''),wood);
  }
  function apply(s,tool,x,y){
    const p=s.village.paddock??={cells:[],grass:[]};
    if(tool==='grass'){
      const ready=s.day+nights(s.day);
      p.grass.push({x,y,ready});
      return 'Capim semeado · cresce no dia '+ready+'.'+((ready-1)%112>=84?' Sem pastejo no Gelo.':'');
    }
    const {remove,next}=change(s,x,y);
    p.cells=next;
    if(remove)p.grass=p.grass.filter(g=>g.x!==x||g.y!==y);
    return remove?'Cerca recuada.':'Pasto ampliado · semeie capim no novo trecho.';
  }
  // Uma porção de forragem é uma touceira inteira ou um fardo do silo.
  const portions=id=>({animal_cow:2,animal_goat:1,animal_sheep:1})[id.split('#')[0]]||0;
  const rations=id=>({animal_cow:3,animal_pig:3,animal_goat:2,animal_sheep:2,animal_duck:2})[id.split('#')[0]]||1;
  // O contrato cobre o grupo cadastrado. Saves anteriores ao cadastro de UIDs mantêm o prazo.
  const boarded=(v,id,day)=>v.pastureUntil>=day+1&&(v.hay?.eiranUid==null||v.herd[id]?.uid<=v.hay.eiranUid);
  function meals(s,day){
    if((day-1)%112>=84)return new Map();
    const available=grass(s).filter(p=>p.ready<=day).sort((a,b)=>a.ready-b.ready);
    const served=new Map();
    if(!available.length)return served;
    const ids=Object.keys(s.village.herd).filter(id=>/^animal_(cow|goat|sheep)(#|$)/.test(id));
    for(let i=0;i<ids.length&&available.length;i++){
      const id=ids[(i+day)%ids.length];
      const n=portions(id);
      if(!boarded(s.village,id,day)&&s.village.herd[id].fed!==day&&available.length>=n)served.set(id,available.splice(0,n));
    }
    return served;
  }
  function covered(s,id){
    if(s.village.hay&&(s.village.hay.reserved||s.village.hay.auto)&&globalThis.ReservaFeno)
      return globalThis.ReservaFeno.plan(s).meals.has(id);
    return boarded(s.village,id,s.day)||meals(s,s.day).has(id);
  }
  function dawn(s){
    const p=s.village.paddock;
    if(!p?.grass.length)return new Set();
    if(p.lastDawn===s.day)return new Set(p.served);
    const served=meals(s,s.day-1);
    const ready=s.day-1+nights(s.day-1);
    for(const bundle of served.values())for(const g of bundle)g.ready=ready;
    p.lastDawn=s.day;p.served=[...served.keys()];
    return new Set(p.served);
  }
  function route(s,id,slot){
    const {paths}=geometry(cells(s));
    const p=meals(s,s.day).get(id);
    if(p)return paths.get(key(p[0].x,p[0].y))||[p[0]];
    if(!paths.size)return [];
    return [...paths.values()][slot%paths.size];
  }
  function outline(ctx,s,x,y,color){
    if(!valid(x,y))return;
    const {after}=change(s,x,y);
    ctx.fillStyle=color;
    for(const [l,t,r,b] of after.edges.values())ctx.fillRect(l-1,t-1,r-l+2,b-t+2);
  }
  function draw(ctx,s,t=0){
    const {map,edges}=geometry(cells(s));
    if(!map.size&&!grass(s).length)return;
    function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
    ctx.save();
    for(const {x,y} of map.values()){
      const height=gate(x,y)?43:24;
      rect('#778126',x-16,y-12,32,height);
      for(let i=0;i<height;i++){
        const u=x-16+(i*13+y)%29,v=y-12+(i*17+x)%height;
        rect(['#606e20','#8d962b','#939c36','#748428'][i%4],u,v,3,1+i%2);
        if(!(i%5))rect('#abba47',u+1,v-1,1,2);
      }
    }
    const silver=nights(s.day)===1;
    for(const {x,y,ready} of grass(s)){
      const tall=ready<=s.day;
      for(let i=0;i<20;i++){
        const u=x-12+(i*11+y)%23,v=y-6+Math.floor(i/5)*4;
        const h=tall?8+(i*5+x)%6:2+i%3;
        const lean=tall?Math.round(Math.sin(t*2+i*.3)):0;
        rect('#48531c',u-1,v-1,5,2);
        rect('#486523',u,v-h+1,3,h);
        rect('#769426',u-1,v-h+3,2,h-2);
        rect('#aec735',u+1,v-h,1,h-1);
        rect('#cad351',u+lean+1,v-h-1,1,2);
        if(tall&&i%3===0)rect(silver?'#c2ecf7':'#f4d36b',u+lean,v-h-3,2,3);
        if(silver&&i%5===0){
          const phase=(t*.55+i*.13+x*.017)%1;
          rect('#edffff',u+Math.sin(phase*6)*2,v-h-2-phase*9,1,2);
        }
      }
    }
    const posts=new Set();
    for(const [l,a,r,b] of edges.values()){
      if(a===b){
        rect('#424014',l,a-1,32,3);
        for(const h of [6,12]){
          rect('#3b2518',l,a-h,32,4);
          rect('#97602d',l,a-h,32,2);
          rect('#db9d4a',l+1,a-h,30,1);
          rect('#674021',l+9,a-h+1,7,1);
        }
      }else{
        rect('#443018',l-2,a-11,5,b-a+10);
        rect('#935729',l-1,a-11,3,b-a+9);
        rect('#ce8c44',l-1,a-11,1,b-a+8);
      }
      for(const [x,y] of [[l,a],[r,b]])if(!posts.has(key(x,y))){
        posts.add(key(x,y));
        rect('#433315',x-4,y-1,9,3);
        rect('#342318',x-3,y-17,6,18);
        rect('#875329',x-2,y-16,4,15);
        rect('#bc7839',x-2,y-15,2,12);
        rect('#341e12',x-4,y-18,8,5);
        rect('#d69245',x-3,y-17,6,3);
        rect('#f6c76e',x-2,y-17,4,1);
        rect('#493321',x-1,y-9,2,2);
      }
    }
    ctx.restore();
  }
  const api={preview,apply,dawn,nights,meals,portions,rations,boarded,covered,contains,blocked,opening,revision,route,outline,draw};
  globalThis.Pastagem=api;
  if(typeof module!=='undefined')module.exports=api;
})();
