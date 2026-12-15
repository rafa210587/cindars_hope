/* Ferramentas de campo. A barra não guarda progresso na partida. */
(()=>{
  'use strict';
  const palette=['hoe','seed','water','fert','harvest','axe','shovel','sapling','fence','grass'];
  const sizes=['1 célula','Linha · 3','Linha · 5','Bloco 3×3','Bloco 3×5'];
  const metals=['','Cobre','Ferro','Aço','Cristal'];
  const tier=(s,id)=>s.village.tools?.[id]||0;
  const capacity=s=>globalThis.FerramentasRurais?.capacity(s.village)??5;
  function create(canvas,api,stop,face){
    const root=document.createElement('div');
    root.className='rural';root.hidden=true;
    root.innerHTML='<button type="button" class="rural-switch" aria-expanded="false"><canvas width="32" height="32"></canvas> Ferramentas <kbd>T</kbd></button>'+
      '<div class="rural-box" hidden><div role="group" aria-label="Ferramentas de campo"></div>'+
      '<div class="rural-tip"><strong></strong><select aria-label="Insumo" hidden></select><select aria-label="Tamanho da ação" class="rural-size" hidden></select><span></span></div>'+
      '<div class="rural-charge" hidden><small></small><meter min="0" max="1" value="0"></meter></div></div>';
    canvas.parentElement.append(root);
    const toggle=root.firstChild,box=root.lastChild,row=box.firstChild,
      label=box.querySelector('strong'),hint=box.querySelector('span'),select=box.querySelector('select');
    GestosRurais.icon(toggle.firstChild.getContext('2d'),'hoe');
    let tool='hoe',pointed=null,current=null,anim=null,options='',prev='',player=null,cacheKey='';
    const size=root.querySelector('.rural-size'),gauge=root.querySelector('.rural-charge'),
      meter=gauge.querySelector('meter'),caption=gauge.querySelector('small');
    let held=null,lastDir='down',icons='',pointer=null;
    const charged=s=>tool==='hoe'||tool==='water'?tier(s,tool):0;
    const charging=()=>!!held;
    function cancel(){held=null;current=null;cacheKey='';meter.value=0;}
    function sizeOptions(s){
      const n=charged(s);
      size.hidden=gauge.hidden=!n;
      if(!n)return;
      size.replaceChildren(...sizes.slice(0,n+1).map((text,i)=>new Option(text,i)));
      size.value='0';
    }
    function refreshIcons(s){
      const stamp=['water','hoe','axe'].map(id=>tier(s,id)).join('/');
      if(stamp===icons)return;
      icons=stamp;
      for(const b of row.children){
        const id=b.dataset.tool,level=tier(s,id);
        GestosRurais.icon(b.firstChild.getContext('2d'),id,level);
        b.title=[TerrenoLivre.tools[id],metals[level]].filter(Boolean).join(' · ');
        b.setAttribute('aria-label',b.title);
      }
      GestosRurais.icon(toggle.firstChild.getContext('2d'),'hoe',tier(s,'hoe'));
      sizeOptions(s);
    }
    const can=s=>s?.scene==='farm'&&!s.village?.anexo&&FazendaVisual.room(s)!=='farmhouse'&&!s.adv?.dead;
    const active=s=>can(s)&&!box.hidden;
    const busy=()=>!!anim&&performance.now()-anim.start<850;
    function inputs(s){
      const ids=Object.keys(s.bag).filter(k=>s.bag[k]>0&&(tool==='seed'?k.startsWith('item_seed_'):k.startsWith('fertilizer_')));
      const key=tool+ids.map(k=>k+s.bag[k]).join();
      if(key===options)return;
      options=key;
      const last=select.value;
      select.replaceChildren(...ids.map(id=>new Option(Aldeia.label(id)+' ×'+s.bag[id],id)));
      if(ids.includes(last))select.value=last;
      select.hidden=!ids.length;
    }
    function choose(next){
      cancel();
      tool=next;cacheKey='';pointed=null;current=null;
      sizeOptions(api.state());
      label.textContent=TerrenoLivre.tools[tool];
      for(const b of row.children)b.setAttribute('aria-pressed',String(b.dataset.tool===tool));
      select.hidden=true;
      if(tool==='sapling'){
        select.replaceChildren(new Option('Pinheiro · 12',''),...Object.entries(PomarRural.catalog).map(([id,f])=>new Option(f.name+' · '+f.price,id)));
        select.hidden=false;
      }
      if(tool==='seed'||tool==='fert'){options='';inputs(api.state());}
      canvas.focus({preventScroll:true});
    }
    function show(open){
      cancel();
      box.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
      root.classList.toggle('is-open',open);
      if(open){stop();choose(tool);}
      else {current=null;pointed=null;cacheKey='';}
    }
    toggle.onclick=()=>show(box.hidden);
    palette.forEach((id,i)=>{
      const b=document.createElement('button'),title=TerrenoLivre.tools[id];
      b.type='button';b.dataset.tool=id;b.title=title;b.setAttribute('aria-label',title);
      b.innerHTML='<canvas width="32" height="32"></canvas><kbd>'+((i+1)%10)+'</kbd>';
      GestosRurais.icon(b.firstChild.getContext('2d'),id);
      b.onclick=()=>choose(id);row.append(b);
    });
    select.onchange=()=>{cacheKey='';canvas.focus({preventScroll:true});};
    size.onchange=()=>{cancel();canvas.focus({preventScroll:true});};
    function key(ev){
      const k=ev.key.toLowerCase(),s=api.state();
      if(!can(s))return false;
      if(held&&k==='escape'){cancel();ev.preventDefault();ev.stopImmediatePropagation();return true;}
      if(k==='t'||!box.hidden&&k==='escape'){if(!ev.repeat)show(box.hidden);}
      else if(active(s)&&/^[0-9]$/.test(k))choose(palette[(Number(k)+9)%10]);
      else return false;
      ev.preventDefault();ev.stopImmediatePropagation();return true;
    }
    function point(s,p){
      if(!active(s)||!p)return false;
      if(held)return true;
      pointed={x:p.x*1500,y:p.y*1000};return true;
    }
    function shape(s,now=performance.now()){
      const level=charged(s);
      if(!level)return 0;
      const elapsed=held?now-held.start:0;
      return Math.min(level,Math.max(Number(size.value),elapsed<350?0:1+Math.floor((elapsed-350)/220)));
    }
    function inspect(s,dir,force=false){
      const dx=dir.includes('left')?-1:dir.includes('right')?1:0,dy=dir.includes('up')?-1:dir.includes('down')?1:0;
      const {x,y}=held||pointed||{x:s.x*1500+dx*28,y:s.y*1000+dy*23};
      const item=select.hidden?'':select.value;
      const level=shape(s);
      const stamp=[tool,item,Math.round(x),Math.round(y),s.day,s.village.water,s.energy|0,s.gold,level].join('/');
      if(!force&&stamp===cacheKey&&current)return current;
      cacheKey=stamp;
      const south=s.village.farmArea==='south';
      const target=TerrenoLivre.cursor(s,tool,x,y);
      if(tool==='water'&&Aldeia.atWell(s)){
        const glass=s.village.inGreenhouse;
        const wx=glass?612:south?336:620,wy=glass?600:south?320:254;
        const over=glass||south?Math.hypot(x-wx,y-wy)<28:GestosRurais.overWell(x,y);
        // Com o teclado, um canteiro regável à frente tem prioridade sobre a proximidade do poço.
        if(pointed?over:!s.village.water||TerrenoLivre.preview(s,tool,target.x,target.y).reason)
          return current={well:true,x:wx,y:wy,detail:glass?'Encher no reservatório':'Encher no poço',reason:s.village.water>=capacity(s)?'Regador cheio.':''};
      }
      if(level){
        const u=target.x-s.x*1500,v=target.y-s.y*1000;
        const direction=Math.abs(u)>Math.abs(v)?(u<0?'left':'right'):(v<0?'up':'down');
        return current=FerramentasRurais.quoteStroke(s,{tool,...target,dir:direction,shape:level});
      }
      return current=TerrenoLivre.preview(s,tool,target.x,target.y,item);
    }
    function begin(s,dir,source){
      if(!active(s))return false;
      if(held||busy())return true;
      if(!charged(s))return use(s,dir);
      const q=inspect(s,dir,true);
      if(q.well)return use(s,dir);
      stop();
      held={source,start:performance.now(),s,x:q.x,y:q.y,dir,area:s.village.farmArea};
      return true;
    }
    function release(s,source){
      if(held?.source!==source)return false;
      if(held.s!==s||!active(s)||api.blocked()||s.village.farmArea!==held.area){cancel();return true;}
      const q=inspect(s,held.dir,true);
      cancel();
      return commit(s,q);
    }
    // O clique sintetizado depois de soltar o botão não deve repetir o gesto.
    const interact=document.getElementById('interact'),events=new AbortController();
    let consumed=false;
    if(interact){
      interact.addEventListener('pointerdown',ev=>{
        consumed=false;
        if(ev.button!==0||!ev.isPrimary||api.blocked()||!active(api.state()))return;
        consumed=begin(api.state(),lastDir,'touch');
        if(consumed){pointer=ev.pointerId;interact.setPointerCapture(pointer);}
      },{signal:events.signal});
      interact.addEventListener('pointerup',ev=>{
        if(ev.pointerId!==pointer)return;
        pointer=null;release(api.state(),'touch');
      },{signal:events.signal});
      interact.addEventListener('click',ev=>{
        if(consumed&&ev.detail>0){ev.preventDefault();ev.stopImmediatePropagation();}
        consumed=false;
      },{signal:events.signal,capture:true});
      window.addEventListener('pointerdown',ev=>{if(!ev.isPrimary)cancel();},{signal:events.signal,capture:true});
      window.addEventListener('pointercancel',cancel,{signal:events.signal});
      window.addEventListener('blur',cancel,{signal:events.signal});
    }
    function use(s,dir){
      if(!active(s))return false;
      if(busy()||held)return true;
      return commit(s,inspect(s,dir,true));
    }
    function commit(s,q){
      if(q.reason){api.notice(q.reason);return true;}
      stop();face(q.x-s.x*1500,q.y-s.y*1000);
      if(q.well){show(false);api.action('v:well:fill');return true;}
      const before=s.energy;
      api.action(q.id||['v','land',tool,q.x,q.y,q.item].join(':'));
      if(before>s.energy)anim={...q,start:performance.now(),tier:tier(s,tool)};
      cacheKey='';return true;
    }
    function status(s,dir,blocked,dx,dy){
      lastDir=dir;
      if(player!==s||!can(s)){if(!box.hidden)show(false);player=s;anim=null;}
      if(held&&(blocked||held.s!==s||s.village.farmArea!==held.area||dx||dy))cancel();
      root.hidden=!can(s)||blocked;
      if(!root.hidden)refreshIcons(s);
      if(root.hidden||box.hidden)return '';
      if(dx||dy)pointed=null;
      if(tool==='seed'||tool==='fert')inputs(s);
      const q=busy()?anim:inspect(s,dir);
      const extra=tool==='water'?' · '+s.village.water+'/'+capacity(s):tool==='fence'?' · estoque '+(s.bag.item_material_wood||0):'';
      if(!gauge.hidden){
        meter.value=held?Math.min(1,(performance.now()-held.start)/(350+220*(charged(s)-1))):0;
        const message=held?sizes[shape(s)]+' · solte para usar · Esc cancela':'Segure para ampliar ou escolha o tamanho';
        if(caption.textContent!==message)caption.textContent=message;
      }
      const text=(q.reason||q.detail+(q.wood?' · '+q.wood+' madeira':'')+(q.energy?' · '+q.energy+' vigor':''))+extra;
      if(prev!==text){hint.textContent=prev=text;hint.classList.toggle('invalid',!!q.reason);}
      return TerrenoLivre.tools[tool];
    }
    function draw(ctx,s,now){
      if(root.hidden||!active(s))return;
      const hit=anim&&(now-anim.start)/850;
      const q=anim&&hit<1?anim:current;
      if(!q)return;
      ctx.save();ctx.scale(1536/1500,1024/1000);
      const color=q.reason?'#ff9678':'#bcfa90';
      if(tool==='grass'||tool==='fence'){
        const sites=tool==='grass'?[[224,624],[352,624],...(s.village.paddock?.cells||[]).map(p=>[p.x,p.y])]:[[256,528],[288,528]];
        for(const [x,y] of sites){ctx.strokeStyle='#fbe69c';ctx.lineWidth=.85;ctx.strokeRect(x-14,y-10,28,20);}
        if(tool==='fence')Pastagem.outline(ctx,s,q.x,q.y,color);
      }
      if(q.cells?.length)for(const cell of q.cells){
        const served=/regado|úmid|madur|preparad/i.test(cell.reason||'');
        ctx.save();ctx.translate(cell.x,cell.y);
        ctx.strokeStyle=cell.reason?(served?'#87cffe':'#ffc278'):color;
        ctx.fillStyle=ctx.strokeStyle+'33';ctx.fillRect(-14,-10,28,20);
        ctx.lineWidth=1;ctx.setLineDash(cell.reason?(served?[1,2]:[4,2]):[]);
        ctx.strokeRect(-14,-10,28,20);
        if(cell.reason){
          ctx.setLineDash([]);ctx.beginPath();
          ctx.moveTo(-3,0);ctx.lineTo(3,0);
          if(!served){ctx.moveTo(0,-3);ctx.lineTo(0,3);}
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.translate(q.x,q.y);ctx.fillStyle=color+'33';ctx.fillRect(-15,-11,30,22);
      ctx.fillStyle='#34271d';ctx.strokeStyle=color;ctx.lineWidth=1.5;
      for(const i of [-1,1])for(const j of [-1,1]){
        ctx.fillRect(i*15-1,j*11-1,3,3);ctx.beginPath();ctx.moveTo(i*8,j*11);
        ctx.lineTo(i*15,j*11);ctx.lineTo(i*15,j*5);ctx.stroke();
      }
      ctx.restore();
      if(anim&&hit>=0&&hit<1)GestosRurais.draw(ctx,q.tool,s.x*1536,s.y*1024,q.x*1.024,q.y*1.024,hit,q.tier,q.targets,s.village.lunar?.active);
    }
    function lean(ctx,x,y,t){
      if(!anim)return false;
      const p=(t*1000-anim.start)/850;
      if(p<0||p>1)return false;
      const weight=Math.sin(p*Math.PI),side=anim.x*1.024<x?-1:1;
      ctx.save();ctx.translate(x,y);ctx.transform(1,0,-side*weight*.15,1-.085*weight,0,0);ctx.translate(-x,-y);
      return true;
    }
    return {key,status,draw,use,point,busy,lean,begin,release,cancel,charging,equipped:()=>!root.hidden&&!box.hidden,dispose:()=>{events.abort();root.remove();}};
  }
  globalThis.BarraRural={create};
})();
