(()=>{
  'use strict';
  const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
  const imgs={},custom=new Map(),hit=[];
  const cam={x:0,y:0,k:1,zoom:1,dx:0,dy:0};
  const sombra=document.createElement('canvas');sombra.width=900;sombra.height=590;
  const mask=sombra.getContext('2d');
  const assets={
    '../../../arte':['cama-direcoes','sala-direcoes','decoracao-direcoes','bau-direcoes'],
    '../../arte':['tree_pine','ground_grass_a','ground_water','ground_sand','bush_berry','rock_ore_2'],
    '../arte':['ground_deck','ground_soil','bed','chair','table','town_house_red_gable_keyart','npc_alaric','chicken','gen_slime_blue','barrel_keyart_v4'],
    arte:['ground_path_dirt','ground_cobble','ground_cliff_rock','npc_mara','cow','bench','tree_oak','clockwork_guard','gen_dark_hound','town_house_green_gable_keyart','crate','fireplace','kitchen_counter','cave_entrance']
  };
  function imagem(src){const img=new Image();img.src=src;return img;}
  for(const [dir,ids] of Object.entries(assets))for(const key of ids)imgs[key]=imagem(globalThis.ArtePortatil?.[key]||dir+'/'+key+'.png');
  imgs.heroi=imagem(globalThis.ArtePortatil?.heroi||'../../../arte/personagem.png');
  const pronto=Promise.all(Object.values(imgs).map(a=>a.decode()));
  const fixa={arvore:['tree_pine',102],poltrona:['table',48],armario:['chair',64],cama:['bed',57],banco:['bench',38],
    caixa:['crate',39],barril:['barrel_keyart_v4',51],balcao:['kitchen_counter',56],lareira:['fireplace',66],
    forja:['fireplace',59],decoracao:['tree_oak',93]};
  function pos(m,i){
    const a=i%m.w,b=Math.floor(i/m.w);
    return m.tema==='sala'?[a*72,b*48]:[(a-b)*46,(a+b)*24];
  }
  function coords(e,m,jogando){
    const r=canvas.getBoundingClientRect();
    const x=((e.clientX-r.left)*900/r.width-cam.x)/cam.k,y=((e.clientY-r.top)*590/r.height-cam.y)/cam.k;
    if(jogando){
      const obj=hit.findLast(([a,b,w,h])=>Math.abs(x-a)<w/2&&y>b-h&&y<b+6);
      if(obj)return obj[4];
    }
    const a=Math.round(m.tema==='sala'?x/72:y/48+x/92);
    const b=Math.round(m.tema==='sala'?y/48:y/48-x/92);
    return a>=0&&b>=0&&a<m.w&&b<m.h?a+b*m.w:-1;
  }
  function ajustar(m,hx,hy,seguir){
    const sala=m.tema==='sala',w=sala?m.w*72:(m.w+m.h)*46,h=sala?m.h*48:(m.w+m.h)*24;
    const base=Math.min(860/w,468/h,1.35);
    cam.k=Math.min(3,Math.max(base,seguir?1:base*cam.zoom));
    const [cx,cy]=pos(m,m.w*m.h-1).map(v=>v/2);
    const limite=(v,n)=>Math.max(-n,Math.min(n,v));
    cam.x=450-cx*cam.k+limite(seguir?(cx-hx)*cam.k:cam.dx,Math.max(0,(w*cam.k-800)/2));
    cam.y=335-cy*cam.k+limite(seguir?(cy-hy)*cam.k:cam.dy,Math.max(0,(h*cam.k-430)/2));
  }
  function texto(t,x,y,cor='#ffdfa0'){
    ctx.save();ctx.font='bold 14px system-ui';ctx.textAlign='center';
    const label=t.length>23?t.slice(0,22)+'…':t,w=ctx.measureText(label).width+18;
    ctx.fillStyle='#0e2125ed';ctx.beginPath();ctx.roundRect(x-w/2,y-17,w,24,6);ctx.fill();
    ctx.fillStyle=cor;ctx.fillText(label,x,y);ctx.restore();
  }
  function piso(m,i,x,y,realce,grade,plantio){
    const sala=m.tema==='sala',w=sala?36:46;
    const chave=plantio?'ground_soil':({p:'ground_path_dirt',g:'ground_cobble','~':'ground_water'})[m.piso[i]]||
      ({bosque:'ground_grass_a',areia:'ground_sand',pedra:'ground_cliff_rock',sala:'ground_deck'})[m.tema];
    ctx.save();ctx.translate(x,y);ctx.beginPath();
    if(sala)ctx.rect(-36,-24,72,48);
    else{ctx.moveTo(0,-24);ctx.lineTo(46,0);ctx.lineTo(0,24);ctx.lineTo(-46,0);ctx.closePath();}
    ctx.save();ctx.clip();
    ctx.drawImage(imgs[chave],-w-1,-25,2*w+2,50);
    if(m.nivel&&m.piso[i]==='~'){
      ctx.drawImage(imgs.ground_cliff_rock,-w-1,-25,2*w+2,50);ctx.fillStyle='#101324a0';ctx.fillRect(-w,-24,2*w,48);
    }
    const marca=m.marca?.[i];
    if(marca==='r')ctx.drawImage(imgs['decoracao-direcoes'],40,776,362,245,-31,-21,62,42);
    if(marca==='b')ctx.drawImage(imgs.ground_deck,-w,-24,w*2,48);
    if(marca==='f')for(let a=0;a<11;a++){
      ctx.fillStyle=a%3?'#ffd871':'#fff3ed';ctx.fillRect((i*71+a*97)%48-24,(i*31+a*37)%24-12,3,3);
    }
    if(realce){ctx.fillStyle='#fff4a355';ctx.fill();}
    ctx.restore();ctx.lineWidth=realce?3:1;
    ctx.strokeStyle=realce?'#fff8c8':grade?'#ebffdf55':'#141e1a22';ctx.stroke();ctx.restore();
  }
  function desenhar(p,m,s,mov,foco,grade,ms){
    const sala=m.tema==='sala',inicio=s?s.pos:p.inicio.mapa===m.id?p.inicio.i:null;
    const obs=s?Mundo.objetos(p,s):m.objetos;
    let [hx,hy]=pos(m,inicio??Math.floor(m.w*m.h/2));
    let pose='idle/down';
    if(mov){
      const [x,y]=pos(m,mov.i);
      pose='walk/'+(y===hy?'':y<hy?'up':'down')+(x===hx?'':x<hx?'left':'right');
      hx+=(x-hx)*mov.t;hy+=(y-hy)*mov.t;
    }
    ajustar(m,hx,hy,!!s);
    ctx.clearRect(0,0,900,590);ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(cam.x,cam.y);ctx.scale(cam.k,cam.k);hit.length=0;
    if(sala){
      ctx.fillStyle='#372622';ctx.fillRect(-45,-110,72*m.w+18,48*m.h+86);
      for(let a=0;a<m.w;a++)ctx.drawImage(imgs.ground_deck,a*72-36,-100,72,66);
    }
    const visivel=(x,y)=>x*cam.k+cam.x>=-150&&x*cam.k+cam.x<=1050&&y*cam.k+cam.y>=-55&&y*cam.k+cam.y<=1050;
    const min=s?s.minuto:cam.minuto??720;
    const sol=Math.max(-1,Math.min(1,(min-720)/390));
    const hortas=new Set(obs.filter(o=>o.tipo==='horta').map(o=>o.i));
    const selecao=cam.selecao;
    for(let i=0;i<m.piso.length;i++){
      const [x,y]=pos(m,i);
      if(visivel(x,y))piso(m,i,x,y,i===foco||(!s&&selecao?.has(i)),grade,hortas.has(i));
    }
    const desenhos=obs.map(o=>[...pos(m,o.i),o]),legendas=[];
    if(inicio!=null)desenhos.push([hx,hy,{tipo:'heroi'}]);
    if(!sala&&m.tema!=='pedra'&&min>340&&min<1100){
      for(const [x,y,o] of desenhos){
        if(!visivel(x,y)||!['arvore','porta','heroi','npc','inimigo','animal','parede'].includes(o.tipo))continue;
        const grande=o.tipo==='arvore'||o.tipo==='porta';
        ctx.save();ctx.translate(x,y+3);ctx.fillStyle='#10242846';ctx.beginPath();
        const comprimento=(grande?53:24)*sol;
        ctx.ellipse(comprimento*.73,4,Math.abs(comprimento)*.82+(grande?20:11),grande?10:5,0,0,Math.PI*2);ctx.fill();ctx.restore();
      }
    }
    for(const [x,y,o] of desenhos.sort((a,b)=>a[1]-b[1])){
      if(!visivel(x,y))continue;
      ctx.save();ctx.translate(x,y);
      const t=o.tipo;
      if(['porta','arvore','armario','decoracao','lareira'].includes(t)&&inicio!=null&&y>hy&&y-hy<119&&Math.abs(x-hx)<49)ctx.globalAlpha=.45;
      const sprite=(img,w,h,sx=0,sy=0,sw=img.width,sh=img.height,dx=-w/2,dy=-h+4)=>{
        if(!img.naturalWidth)return;
        if(sala||m.tema==='pedra'||min<=340||min>=1100||!['arvore','porta','heroi','npc','inimigo','animal','parede'].includes(t)){ctx.fillStyle='#19170d70';ctx.beginPath();ctx.ellipse(0,2,Math.min(39,w*.38),7,0,0,Math.PI*2);ctx.fill();}
        ctx.drawImage(img,sx,sy,sw,sh,dx,dy,w,h);
        if(t!=='heroi')hit.push([x,y,Math.min(w,87),h*.85,o.i]);
      };
      let padrao=fixa[t];
      if(t==='parede'){
        ctx.drawImage(imgs.ground_deck,-36,-67,72,72);
        ctx.fillStyle='#502f24';ctx.fillRect(-36,-69,72,9);ctx.fillRect(-36,-2,72,7);
        ctx.fillStyle='#bb8553';ctx.fillRect(-36,-70,72,3);
      }
      const chave=t==='heroi'?(mov?p.andar||p.heroi:p.heroi):o.arte;
      const a=chave&&p.midia.find(a=>a.id===chave);
      if(t==='porta'&&o.escada){
        for(let a=0;a<5;a++){
          ctx.fillStyle='#463633';ctx.fillRect(-23,-30+a*7,46,7);
          ctx.fillStyle='#d8b58e';ctx.fillRect(-23,-30+a*7,46,3);
        }
      }
      if(t==='porta'){
        const dest=Mundo.par(p,o).m;
        if(!sala&&dest.tema==='sala')padrao=[o.arte==='verde'?'town_house_green_gable_keyart':'town_house_red_gable_keyart',163];
        else if(dest.tema==='pedra'&&!o.escada)padrao=['cave_entrance',80];
        legendas.push(['↗ '+dest.nome,x,y+12,'#b2f5d6',o.i]);
        hit.push([x,y+18,Math.min(160,dest.nome.length*8+36),32,o.i]);
      }else if(t==='npc'){
        const n=p.historia.npcs.findIndex(v=>v.id===o.ref);
        if(!a)sprite(n%2?imgs.npc_mara:imgs.npc_alaric,68,68,Math.floor(ms/350)%5*96,0,96,96);
        legendas.push([p.historia.npcs[n].nome,x,y-(a?.altura||68)-6,undefined,o.i]);
        if(!s&&o.b!=null)legendas.push(['Ⅱ',...pos(m,o.b),'#b7cfeb']);
      }else if(t==='animal'&&!a){
        const vaca=o.ref==='vaca',d=vaca?48:32;
        sprite(vaca?imgs.cow:imgs.chicken,vaca?74:51,vaca?74:51,Math.floor(ms/365)%3*d,0,d,d);
      }else if(t==='heroi'&&!a&&!Acao.heroi(ctx,p,s,ms,pose)){
        const fs=QuadrosPersonagem[pose].frames,[sx,sy,w,h,px,py]=fs[Efeitos.quadro(p.efeitos,ms,fs.length)],k=61/h;
        sprite(imgs.heroi,w*k,61,sx,sy,w,h,-px*k,-py*k);
      }else if(t==='inimigo')padrao=o.ref==='lobo'?['gen_dark_hound',52]:o.ref==='sentinela'?['clockwork_guard',71]:['gen_slime_blue',43];
      else if(t==='recurso')padrao=o.ref==='fruta'?['bush_berry',36]:o.ref==='minerio'?['rock_ore_2',38]:['crate',35];
      else if(t==='horta'){
        const h=s?.hortas[o.id];
        if(h)padrao=['bush_berry',h.pronto?33:19];
        if(h?.regado||h?.pronto)legendas.push([h.pronto?'Colher':'Regado',x,y-25]);
      }else if(t==='pesca')legendas.push(['Pesca',x,y,undefined,o.i]);
      if(a){
        if(!custom.has(a.src))custom.set(a.src,imagem(a.src));
        const img=custom.get(a.src),w=img.width/a.colunas;
        if(img.height)sprite(img,w*a.altura/img.height,a.altura,Efeitos.quadro(a.animacao||p.efeitos,ms,a.colunas)*w,0,w,img.height);
      }else if(Atlas.direcoes[t]){
        const [id,quadros,h]=Atlas.direcoes[t],q=quadros[o.giro||0];
        sprite(imgs[id],h*q[2]/q[3],h,...q);
      }else if(padrao){
        const [key,h]=padrao,img=imgs[key],w=h*img.width/img.height;
        if(key.startsWith('town_house'))sprite(img,w,h,0,0,img.width,img.height,-w/2-6,-h+24);
        else sprite(img,w,h);
      }
      ctx.restore();
    }
    ctx.restore();
    const noite=Math.max(0,Math.min(1,(Math.abs(720-min)-270)/160));
    const escuridao=Math.min(.91,(m.luz??p.efeitos.escurecer)/100+noite*(sala?.18:.54));
    const luzes=desenhos.filter(v=>['lampada','lareira','forja','heroi'].includes(v[2].tipo));
    mask.globalCompositeOperation='source-over';mask.clearRect(0,0,900,590);
    mask.fillStyle='rgba(13,19,47,'+escuridao+')';mask.fillRect(0,0,900,590);
    mask.globalCompositeOperation='destination-out';
    for(const [x,y,o] of luzes){
      const a=x*cam.k+cam.x,b=(y-24)*cam.k+cam.y,r=(o.tipo==='heroi'?p.efeitos.raio:(o.facho||145)+Math.sin(ms/200)*4)*cam.k;
      const g=mask.createRadialGradient(a,b,0,a,b,r);
      g.addColorStop(0,'#000');g.addColorStop(1,'transparent');mask.fillStyle=g;mask.fillRect(a-r,b-r,2*r,2*r);
    }
    ctx.drawImage(sombra,0,0);
    for(const [x,y,o] of luzes){
      if(o.tipo==='heroi')continue;
      const a=x*cam.k+cam.x,b=(y-25)*cam.k+cam.y,r=(o.facho||145)*cam.k*.72,g=ctx.createRadialGradient(a,b,0,a,b,r);
      g.addColorStop(0,(o.cor||'#ffb454')+'68');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(a-r,b-r,r*2,r*2);
    }
    Efeitos.desenhar(ctx,{...p.efeitos,escurecer:0},ms,hx*cam.k+cam.x,hy*cam.k+cam.y,sala||m.tema==='pedra'?'':s?.clima);
    const placas=[];
    if(cam.k>.44)for(const [t,x,y,c,tag] of legendas){
      const largura=Math.min(213,25+t.length*8.4),a=x*cam.k+cam.x,b=y*cam.k+cam.y;
      if(a<0||a>900||b<0||b>590)continue;
      const cx=Math.max(largura/2,Math.min(900-largura/2,a));
      const cy=[b,b-27,b-54,b+27,b+54,b-81].find(v=>v>16&&v<580&&
        !desenhos.some(([px,py,o])=>['npc','heroi'].includes(o.tipo)&&Math.abs(cx-(px*cam.k+cam.x))<largura/2+15&&
          v>py*cam.k+cam.y-65*cam.k-4&&v<py*cam.k+cam.y+16)&&
        !placas.some(r=>Math.abs(v-r.y)<26&&Math.abs(cx-r.x)<(largura+r.w)/2));
      if(cy==null)continue;
      placas.push({x:cx,y:cy,w:largura});texto(t,cx,cy,c);
      const i=tag;
      if(i!=null)hit.push([(cx-cam.x)/cam.k,(cy+5-cam.y)/cam.k,largura/cam.k,22/cam.k,i]);
    }
  }
  globalThis.Cena={pos,pronto,desenhar,coords,imgs,cam,fixa};
})();
