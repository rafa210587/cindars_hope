/* Cada peça nativa usa o ID da ilustração. A campanha só guarda diferenças:
   uma remoção, um dia de rebrota ou as coordenadas e datas de uma nova muda. */
(()=>{
  'use strict';
  const pieces=globalThis.FazendaComponentes||(typeof require==='function'&&require('./fazenda-componentes.js'));
  const native=pieces.catalogo.filter(p=>!p.borda&&(p.tipo==='arvore'||p.tipo==='toco'));
  const edge=new Set(['pinheiro-oeste','pinheiro-trilha-rio']);
  const grove=['pinheiro-leste','macieira-oeste','macieira-centro'];
  // O primeiro corte equivale ao custo da muda (4 madeiras de 3). A margem vem das rebrotas.
  const DAYS=7,WOOD=4,PRICE=12,scale=1536/1500;
  // A data do plantio fixa o prazo. A rebrota de um toco já tem a própria data.
  function nights(day,base=DAYS){
    const phase=(globalThis.CicloLunar||require('./ciclo-lunar.js')).phase(day);
    return phase.moon==='alihana'&&phase.strength>=2?base-1:base;
  }
  function spark(g,t,x,y){
    const u=(t*.68+x*.017)%1;
    const dx=Math.round(7*Math.sin(u*6.28)),dy=-Math.round(u*13);
    rect(g,'#77cce9',dx-1,dy+y,3,1);
    rect(g,'#77cce9',dx,dy+y-1,1,3);
    rect(g,'#ebffff',dx,dy+y,1,1);
  }
  const cone='item_tree_pinecone',appleSeed='item_tree_apple_seed',wood='item_material_wood';
  const pack=()=>globalThis.Mochila||require('./mochila.js');
  const origin=()=>globalThis.Procedencia||require('./procedencia.js');
  const cache=new WeakMap(),falls=new WeakMap();
  let serial=0;
  function init(s,fresh=false){
    const v=s.village;
    // Os três dias de rebrota legados continuam sendo a fonte de verdade.
    v.trees??=[0,0,0];
    v.orchard??={};
    v.treeHarvest??={};
    // Um save antigo sem semente deve repetir o mesmo resultado mesmo antes de ser salvo novamente.
    v.treeSeed??=fresh&&globalThis.crypto?.getRandomValues?globalThis.crypto.getRandomValues(new Uint32Array(1))[0]:0;
  }
  function axeCost(s){
    const tier=s.village.tools?.axe||0;
    return (globalThis.FerramentasRurais||require('./ferramentas-rurais.js')).catalog[tier].vigor;
  }
  function destination(s){
    if(pack().roomFor(s,wood)>=WOOD)return {};
    const v=s.village,limit=(globalThis.BauPilhas||require('./bau-pilhas.js')).capacity(s);
    if(v.tools?.axe===4&&(v.chest[wood]||Object.keys(v.chest).length<limit))return {toChest:true};
    return {reason:'Mochila cheia. Libere espaço para 4 madeiras.'};
  }
  // O índice do corte só avança quando a árvore cai. Não depende do horário nem da ordem das outras árvores.
  function sample(seed,id,cycle){
    let n=(seed^Math.imul(cycle,0x9e3779b1))>>>0;
    for(const ch of id)n=Math.imul(n^ch.charCodeAt(0),0x01000193);
    n=Math.imul(n^(n>>>16),0x7feb352d);
    n=Math.imul(n^(n>>>15),0x846ca68b);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  function reward(s,id,kind,toChest=false,quantity=WOOD){
    if(kind!=='apple'&&kind!=='pine')return '';
    const v=s.village,counts=v.treeHarvest,pine=kind==='pine';
    const first=pine&&!Object.keys(counts).some(k=>k.startsWith('pinheiro-')||k.startsWith('muda-'));
    const cycle=counts[id]=(counts[id]||0)+1;
    if(!first&&sample(v.treeSeed,id,cycle)>=(pine ? .35 : .10))return '';
    const item=pine?cone:appleSeed;
    const fits=pack().fitsItems(s,toChest?{[item]:1}:{[wood]:quantity,[item]:1});
    const dest=fits?s.bag:(s.deliveries??={});
    dest[item]=(dest[item]||0)+1;origin().changed(dest,item);
    return ' Encontrou 1 '+(pine?'pinha':'semente de maçã')+(fits?' na mochila.':' em Entregas (mochila cheia).');
  }
  function consume(s,id){
    if(--s.bag[id]===0)delete s.bag[id];
    origin().changed(s.bag,id);
  }
  function index(s){
    const v=s.village,days=v.trees,prev=cache.get(v);
    if(prev&&prev.day===s.day&&prev.db===pieces.revisao&&prev.data===v.orchard&&
      prev.d0===days?.[0]&&prev.d1===days?.[1]&&prev.d2===days?.[2])return prev;
    const all=[],hidden=new Set(),groveTrees=[],bins=new Map();
    function insert(id,x,y,p,status){
      const slot=grove.indexOf(id);
      if(status?.removed){hidden.add(id);return;}
      const nativeStump=p?.tipo==='toco',ready=slot<0?status?.ready:days?.[slot];
      const age=s.day-status?.planted;
      const stage=nativeStump||ready>s.day?'stump':age<3?'sprout':age<DAYS&&age<nights(status.planted)?'young':'adult';
      const stump=stage==='stump';
      // Dimensionar pela base adulta desde a muda. O crescimento jamais prende o jogador.
      const rx=(stump?3:p?.rx||5)+8/2/scale,ry=(stump?1.5:p?.ry||3)+4/2/scale;
      const entry={id,x,y,stage,ready,age,slot,p,rx,ry,apple:id.startsWith('macieira-')};
      if(p&&!nativeStump&&stump)hidden.add(id);
      if(slot>=0)groveTrees[slot]=entry;
      all.push(entry);
      for(let j=Math.floor((y-ry)/32);j<=Math.floor((y+ry)/32);j++){
        for(let i=Math.floor((x-rx)/32);i<=Math.floor((x+rx)/32);i++){
          const k=i+j*48;
          if(!bins.has(k))bins.set(k,[]);
          bins.get(k).push(entry);
        }
      }
    }
    for(const p of native){
      if(!pieces.removida(p.id))insert(p.id,p.x+p.cx,p.pe,p,v.orchard?.[p.id]);
    }
    for(const [id,r] of Object.entries(v.orchard||{})){
      if(id.startsWith('muda-')&&Number.isInteger(r?.x)&&Number.isInteger(r.y))insert(id,r.x,r.y,null,r);
    }
    const data={day:s.day,db:pieces.revisao,data:v.orchard,d0:days?.[0],d1:days?.[1],d2:days?.[2],
      revision:String(++serial),all,hidden,groveTrees,bins};
    cache.set(v,data);return data;
  }
  function blocked(s,x,y){
    if(!s?.village)return false;
    const bin=index(s).bins.get(Math.floor(x/32)+Math.floor(y/32)*48);
    if(bin)for(const t of bin)if(((x-t.x)/t.rx)**2+((y-t.y)/t.ry)**2<1)return true;
    return false;
  }
  function occupied(s,x,y){
    return !!s?.village&&index(s).all.some(t=>Math.abs(t.x-x)<22&&Math.abs(t.y-y)<16);
  }
  function nearest(s,x,y,tool){
    let match=null,best=Infinity;
    for(const t of index(s).all){
      const dy=y-t.y,dx=x-t.x;
      if(dx===0&&dy===0)return t;
      // O alvo pode ser o pé ou um ponto visível da copa.
      if(Math.abs(dx)>22||dy>17||dy<-(t.stage==='adult'?65:t.stage==='young'?39:18))continue;
      const unsuitable=tool==='shovel'?t.stage!=='stump':tool==='axe'&&t.stage!=='adult';
      const score=dx*dx+dy*dy*.25+(unsuitable?600:0);
      if(score<best){match=t;best=score;}
    }
    return match;
  }
  function target(s,x,y,tool){
    const t=nearest(s,x,y,tool);
    return t?{id:t.id,x:t.x,y:t.y,stage:t.stage}:null;
  }
  function available(s){
    return index(s).groveTrees.findIndex(t=>t?.stage==='adult');
  }
  function cut(s,t,toChest,quantity){
    const v=s.village;
    const ready=s.day+nights(s.day);
    if(t.slot>=0)v.trees[t.slot]=ready;
    else (v.orchard[t.id]??={}).ready=ready;
    const apple=v.fruitTrees?.[t.id];
    if(apple)Object.assign(apple,{ready,fruit:0,progress:0});
    cache.delete(v);
    const dir=s.x*1500>t.x?-1:1;
    const start=performance.now()/1000;
    const active=(falls.get(v)||[]).filter(f=>start-f.start<fallDuration);
    active.push({t,dir,start,count:quantity??WOOD});
    falls.set(v,active);
    return reward(s,t.id,t.apple?'apple':/^pinheiro-|^muda-/.test(t.id)?'pine':'',toChest,quantity);
  }
  function chop(s,i,quantity=WOOD){
    init(s);
    const t=index(s).groveTrees[i];
    if(t?.stage!=='adult')return false;
    cut(s,t,false,quantity);return true;
  }
  function fellFromMenu(s,i,toChest,addWood){
    const t=index(s).groveTrees[i];
    return apply(s,'axe',t.x,t.y,addWood,{toChest});
  }
  function preview(s,tool,x,y,free,item=''){
    const plant=tool==='sapling',energy=plant?3:tool==='axe'?axeCost(s):4,gold=plant&&!item?PRICE:0;
    const result=(reason='',detail='')=>({reason,detail,energy,gold});
    if(plant){
      if(item&&item!==cone)return result('Selecione uma muda válida.');
      if(item&&!(s.bag[cone]>0))return result('Sem pinhas na mochila.');
      if(!(x>0&&x<1500&&y>0&&y<1000)||x%32||y%24)return result('Escolha uma célula da fazenda.');
      if(occupied(s,x,y))return result('Já há uma árvore ou um toco aqui.');
      if(index(s).all.some(t=>Math.abs(x-t.x)<48&&Math.abs(y-t.y)<36))return result('Reserve espaço para a copa adulta.');
      if(typeof free!=='function'||![[0,0],[-11,0],[11,0],[0,-7],[0,7]].every(([a,b])=>free(x+a,y+b)))
        return result('O pinheiro adulto precisa de chão livre.');
      if(Math.abs(s.x*1500-x)<10&&Math.abs(s.y*1000-y)<6)return result('Afaste-se um passo da muda.');
      return result('',(item?'Plantar pinheiro · 1 pinha':'Comprar e plantar pinheiro · '+PRICE+' ouro')+' · cresce em '+nights(s.day)+' dias');
    }
    const t=nearest(s,x,y,tool);
    if(!t)return result(tool==='axe'?'Selecione uma árvore próxima.':'Selecione um toco.');
    if(edge.has(t.id))return result('Árvore na borda da propriedade.');
    if(tool==='shovel'){
      if(t.stage!=='stump')return result('Derrube a árvore antes de remover o toco.');
      return result('',t.ready?'Arrancar toco · cancela a rebrota do dia '+t.ready:'Arrancar toco seco');
    }
    if(tool!=='axe')return result('Use o machado.');
    if(t.stage==='stump')return result(t.ready?'Toco · rebrotará no dia '+t.ready+'.':'Toco seco · use a pá.');
    if(t.stage!=='adult')return result('Pinheiro em crescimento · corte no dia '+(s.day+nights(s.day-t.age)-t.age)+'.');
    return result('','Cortar '+(t.apple?'macieira':'árvore')+' · '+WOOD+' madeiras · rebrota em '+nights(s.day)+' dias');
  }
  // O dispatcher valida alcance, saldo, mochila e energia e efetua a cobrança.
  function apply(s,tool,x,y,addWood,q={}){
    init(s);
    const v=s.village;
    if(tool==='sapling'){
      if(preview(s,tool,x,y,()=>true,q.item).reason)return 'Área ocupada.';
      if(q.item===cone)consume(s,cone);
      v.orchard['muda-'+x+'-'+y]={x,y,planted:s.day};
      cache.delete(v);return 'Pinheiro plantado. Corte no dia '+(s.day+nights(s.day))+'.';
    }
    const t=nearest(s,x,y,tool);
    if(!t||t.x!==x||t.y!==y||edge.has(t.id))return 'Alvo indisponível.';
    if(tool==='axe'&&t.stage==='adult'){
      const bonus=cut(s,t,q.toChest);
      if(q.toChest){v.chest[wood]=(v.chest[wood]||0)+WOOD;origin().changed(v.chest,wood);}
      else addWood(WOOD);
      return 'Árvore derrubada · '+WOOD+' madeiras'+(q.toChest?' no baú':'')+' · rebrota D'+(s.day+nights(s.day))+'.'+bonus;
    }
    if(tool==='shovel'&&t.stage==='stump'){
      if(t.p)v.orchard[t.id]={removed:true};
      else delete v.orchard[t.id];
      if(t.slot>=0)v.trees[t.slot]=0;
      cache.delete(v);return 'Toco arrancado. A árvore não voltará a crescer.';
    }
    return 'Nada a retirar.';
  }

  // As formas menores são desenhadas na malha da fazenda, antes do zoom da câmera.
  function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
  function stump(g,t,day){
    for(const side of [-1,1]){
      for(let i=0;i<5;i++){
        rect(g,'#392411',side*(5+i)-2,-4+i,5,4);
        rect(g,side===1?'#744422':'#ba7234',side*(5+i)-1,-4+i,3,2);
      }
    }
    rect(g,'#372010',-8,-10,16,11);rect(g,'#744123',-7,-9,14,9);
    for(const [x,w,c] of [[-7,3,'#b26c2c'],[-3,2,'#d9943d'],[1,1,'#4b2a19'],[4,3,'#57341d']])
      rect(g,c,x,-7,w,6);
    const ring=(y,w,c)=>rect(g,c,-w,y,2*w,1);
    for(const [i,w] of [4,7,9,9,9,7,4].entries()){
      ring(i-13,w,'#462718');
      if(i&&i<6)ring(i-13,w-1,i===1||i===5?'#c2853d':'#f9c76d');
    }
    ring(-11,4,'#b46928');ring(-9,4,'#bb7436');rect(g,'#9b5829',-1,-10,2,1);
    if(t.ready-day<=3){
      rect(g,'#50701d',4,-16,2,7);
      rect(g,'#638420',0,-18,5,3);rect(g,'#b5cc45',0,-18,4,1);
      rect(g,'#5a7f23',6,-17,5,3);rect(g,'#d8e669',8,-17,3,1);
    }
  }
  function pine(g,stage,age,t){
    const young=stage==='young',h=young?32+(age-3)*4:12+age*3;
    rect(g,'#3b2615',-2,-h+3,young?5:3,h);
    rect(g,'#c27936',-1,-h+4,young?2:1,h-3);
    const layers=young?5:3;
    for(let i=layers-1;i>=0;i--){
      const w=young?6+3*i:3+i*2,base=-h+i*(young?6:4),swing=Math.sin(t*2+i*.2)*(layers-i)/layers;
      for(let j=0;j<=w;j++){
        const dy=Math.floor(j*.6),tip=(j+i)%4===0?2:0;
        for(const side of [-1,1]){
          const x=side*j+swing,y=base+dy;
          rect(g,'#173929',x,y,1,6+tip);
          rect(g,side<0?'#387839':'#275936',x,y,1,4+tip);
          rect(g,(j+2*i)%5===0?'#c5d955':side<0?'#80ae3e':'#55933d',x,y,1,2);
        }
      }
    }
    rect(g,'#527929',-1,-h-3,2,5);rect(g,'#dce97c',0,-h-3,1,3);
  }
  function drawAdult(g,p,folhas){
    const copa=folhas(p);
    if(copa)g.drawImage(copa,-p.cx,p.y-p.pe,p.w,p.h);
  }
  const fallDuration=1.66;
  // A entrega já ocorreu na ação. Estas toras não são itens coletáveis.
  function timber(g,fall,age,px,py){
    for(let i=0;i<fall.count;i++){
      const t=age-i*.045;
      if(t<0||t>.65)continue;
      const bounce=Math.min(1,t/.29),fly=Math.max(0,(t-.32)/.33)**2;
      const x=fall.dir*(12+i*12+6*bounce),y=(i%2?4:-4)-13*4*bounce*(1-bounce);
      g.save();
      g.translate(Math.round(x+(px-x)*fly),Math.round(y+(py-y)*fly-9*4*fly*(1-fly)));
      g.rotate(fall.dir*(.6*(1-bounce)-.24));
      const size=1-fly*.75;g.scale(size,size);g.globalAlpha*=Math.min(1,(1-fly)*3);
      rect(g,'#341e1a',-7,-3,14,7);rect(g,'#341e1a',-6,-4,12,9);
      rect(g,'#824023',-6,-2,11,6);rect(g,'#bf6b32',-6,-3,11,4);
      rect(g,'#f4b654',-5,-3,7,1);rect(g,'#522a1a',-4,1,6,1);
      rect(g,'#442419',2,-3,5,7);rect(g,'#ffd583',3,-2,3,5);
      rect(g,'#aa5424',4,-1,1,3);rect(g,'#fff0ac',3,-2,2,1);
      g.restore();
    }
  }
  function falling(g,t,dir,folhas,dt,behind){
    const motion=dt-.41,u=Math.max(0,Math.min(1,motion/.43)),angle=u*u*1.52+Math.sin(Math.min(1,u*4)*Math.PI)*.05;
    if(dt<.94){
      g.save();g.globalAlpha*=Math.min(behind ? .18+u*1.25 : 1,(.94-dt)*10);g.rotate(dir*angle);
      drawAdult(g,t.p||pieces.porId.get('pinheiro-leste'),folhas);
      g.restore();
    }
    for(let i=0;i<17;i++){
      const leaf=i%3,age=motion-(i%5)*.026;
      if(age<0)continue;
      const x=(i%2?-1:1)*(3+age*(12+i%7*6))+dir*18*u;
      const y=-(leaf?39:4)-age*(18+i%4*8)+age*age*75;
      if(y>2)continue;
      rect(g,['#ffcb70','#a2bf39','#4b892b'][leaf],x,y,i%2+2,2);
    }
  }
  function actors(s,cam,get,t){
    if(!s?.village)return [];
    const list=[],active=falls.get(s.village);
    const season=globalThis.AtmosferaRural?.season?.(s.day||1)??0;
    const folhas=p=>typeof document==='undefined'?get(p.id):globalThis.ArvoredosVale.sprite(p,season);
    for(const a of index(s).all){
      if(a.p&&(a.p.tipo==='toco'||a.stage==='adult'))continue;
      const x=a.x*scale,y=a.y*scale;
      if(x+44<cam.left||x-44>cam.right||y+8<cam.top||y-132>cam.bottom)continue;
      const height=a.stage==='adult'?127:a.stage==='young'?47:21;
      list.push({x,y,height,canopy:a.stage==='adult'?36:a.stage==='young'?19:0,draw(g){
        g.save();g.translate(x,y);g.scale(scale,scale);g.imageSmoothingEnabled=false;
        if(a.stage!=='adult'){
          g.fillStyle='#1a201957';g.beginPath();g.ellipse(1,1,height>35?15:10,4,0,0,2*Math.PI);g.fill();
        }
        if(a.stage==='stump'){
          if(!active?.some(f=>f.t.id===a.id&&t-f.start<.41))stump(g,a,s.day);
        }
        else if(a.stage==='adult')drawAdult(g,pieces.porId.get('pinheiro-leste'),folhas);
        else {
          pine(g,a.stage,a.age,t+a.x);
          if(nights(s.day-a.age)<DAYS)spark(g,t,a.x,a.stage==='sprout'?-12:-30);
        }
        g.restore();
      }});
    }
    if(active&&t-active.at(-1).start>=fallDuration)falls.delete(s.village);
    else if(active)for(const fall of active){
      const dt=t-fall.start;
      if(dt>=0&&dt<fallDuration){
        const x=fall.t.x*scale,y=fall.t.y*scale;
        list.push({x,y,height:130,depthY:dt>.41?y+130:y,draw(g){
          g.save();g.translate(x,y);g.scale(scale,scale);g.imageSmoothingEnabled=false;
          falling(g,fall.t,fall.dir,folhas,dt,s.y*1000<fall.t.y&&Math.abs(s.x*1500-fall.t.x)<(fall.t.p?.w||72)/2);
          if(dt>.82)timber(g,fall,dt-.82,s.x*1500-fall.t.x,s.y*1000-fall.t.y-10);
          g.restore();
        }});
      }
    }
    return list;
  }
  const api={timber,fallDuration,nights,spark,init,preview,apply,available,chop,blocked,occupied,target,actors,cone,appleSeed,consume,reward,axeCost,destination,fellFromMenu,
    hidden:s=>s?.village?index(s).hidden:undefined,revision:s=>s?.village?index(s).revision:'0'};
  globalThis.ArvoresRurais=api;
  if(typeof module!=='undefined')module.exports=api;
})();
