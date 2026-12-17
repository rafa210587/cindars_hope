'use strict';
// A luz muda na cena, mas as cores da folhagem só mudam na virada de estação.
// O atlas de cultivos, itens, fachadas e personagens nunca passa pela troca de paleta.
(()=>{
  const season=day=>Math.floor((day-1)/28)%4;
  const clamp=v=>Math.min(1,Math.max(0,v));
  const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const outdoor=new Set(['referencias/vale.webp','arte/fazenda-solo.png',
    ...['chao-sob-pecas','pecas','terra-do-vale','terreiro-solo','solo-remessas',
      'caminho-da-horta','moradia-terreno','margem-do-cais'].map(id=>'arte/fazenda/'+id+'.png')]);
  const parks=/^arte\/cidade\/(?:terreno|solo-rua|bosque-editavel|natureza|canteiro-editavel)-/;
  const versions=new WeakMap();
  function foliage(pixels,period,trees=false){
    for(let i=0;i<pixels.length;i+=4){
      if(!pixels[i+3])continue;
      const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
      if(trees&&(period===3||period===0)&&r>g*1.6&&r>b*2&&r>65){
        pixels[i]=period===3?r*.74:r+18;
        pixels[i+1]=r*.72+g*.32;
        pixels[i+2]=r*.95+13;
        continue;
      }
      // A relva tem verdes amarelados, as árvores têm verdes mais azulados.
      if(g+9<r||g<=b+7||g<14)continue;
      const mix=clamp((g-r+9)/14)*clamp((g-b-7)/16),light=.7*g+.3*r;
      let red,green,blue;
      if(period===0){red=r*.92+light*.16;green=g*1.18;blue=b+light*.26;}
      else if(period===1){red=r*.79+g*.12;green=g*1.03;blue=b+light*.025;}
      else if(period===2){
        const evergreen=clamp((g-r-42)/45);
        red=light*1.63+11-evergreen*light;
        green=light*.78+(r-g)*.40+evergreen*light*.27;
        blue=b*.6+light*.10+evergreen*light*.23;
      }else{
        const snow=clamp((light-14)/78);
        red=light*.56+snow*149;green=light*.62+12+snow*145;blue=light*.61+31+snow*141;
      }
      pixels[i]+=mix*(red-r);pixels[i+1]+=mix*(green-g);pixels[i+2]+=mix*(blue-b);
    }
  }
  function tint(image,period,hd,trees=false){
    if(!image||typeof document==='undefined')return image;
    // O Atlas desenha duas estações no mesmo quadro. Reutilize ambas sem
    // guardar um atlas inteiro para cada uma das quatro estações visitadas.
    const cache=versions.get(image)||[];
    const key=period+(trees?4:0);
    const hit=cache.find(entry=>entry.key===key);
    if(hit){
      if(hit!==cache[0])cache.reverse();
      return hit.texture;
    }
    const texture=document.createElement('canvas');
    texture.width=image.naturalWidth||image.width;texture.height=image.naturalHeight||image.height;
    // A paleta precisa dos pixels na CPU uma vez, antes do primeiro desenho.
    const g=texture.getContext('2d',{willReadFrequently:true});
    g.drawImage(image,0,0,texture.width,texture.height);
    try{
      const data=g.getImageData(0,0,texture.width,texture.height);
      foliage(data.data,period,trees);g.putImageData(data,0,0);
    }catch(e){
      // Em file:// o Chrome pode impedir a leitura de pixels de um PNG local.
      if(e.name!=='SecurityError')throw e;
      g.filter=['hue-rotate(9deg)','sepia(23%)','sepia(65%) hue-rotate(-26deg)','saturate(28%) brightness(135%)'][period];
      g.clearRect(0,0,texture.width,texture.height);g.drawImage(image,0,0,texture.width,texture.height);
    }
    if(hd?.has(image))hd.set(texture,hd.get(image));
    if(cache.length===2)cache.pop();
    cache.unshift({key,texture});
    versions.set(image,cache);
    return texture;
  }
  function images(s,get,hd){
    if(!s?.day||s.scene==='farm'&&(s.village?.inGreenhouse||s.village?.anexo))return get;
    const period=season(s.day);
    return src=>outdoor.has(src)||parks.test(src)?tint(get(src),period,hd,/pecas\.png$|bosque-editavel-/.test(src)&&!src.includes('sob-')):get(src);
  }
  const terrain=(s,image)=>tint(image,season(s.day));
  const dot=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
  function aura(g,x,y,r,light){
    const a=g.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,light);a.addColorStop(1,light.slice(0,7)+'00');
    g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(g,x,y,c,size){
    dot(g,c,x-size,y,size*2+1,1);dot(g,c,x,y-size,1,size*2+1);dot(g,'#fffbe8',x,y);
  }
  const gems=[null,['#ffe25c','#a6600e'],['#ff6645','#8e2137'],['#a6ffff','#8845dd']];
  function fruit(g,p,x,y,time){
    const pair=gems[p.mutation];if(!pair)return;
    const t=reduce?.matches?0:time;
    aura(g,x,y-12,17,pair[0]+'66');
    // As faíscas e as gemas distinguem os três graus mesmo sem perceber a cor.
    for(let i=0;i<p.mutation;i++){
      const u=x+(i-(p.mutation-1)*.5)*6,v=y-10-(i%2)*3;
      dot(g,pair[1],u-2,v-1,5,4);dot(g,pair[0],u-1,v-2,3,4);dot(g,'#fffced',u-1,v-1);
      const a=i*2.1+t*1.8+x;
      star(g,x+Math.sin(a)*9,y-19+4*Math.cos(a),pair[0],2);
    }
  }
  const lamps=[[556,313],[848,316],[1006,297],[1170,332],[907,409],[688,759],[996,633],[412,534],[303,145],[388,145]];
  const garden=[[536,287],[560,359],[560,434],[611,553],[722,551],[846,473],[845,355],[892,306],[963,312],[1064,318],[1207,351],[243,419],[429,477],[460,424],[691,265],[285,150],[393,164]];
  function light(g,x,y,t){
    const intensity=Math.sin(x+4*t);
    aura(g,x,y,61+3*intensity,'#ffad325f');aura(g,x,y,17,'#ffca5da8');
    dot(g,'#341e25',x-3,y-5,7,10);dot(g,'#ff8f2a',x-2,y-3,5,6);
    dot(g,'#fff9a9',x-1,y-2,3,4);dot(g,'#ab6039',x-4,y-5,9,1);dot(g,'#f0bd62',x-1,y-7,3,2);
  }
  // Reflexos por faixas, em coordenadas da água. A largura da crista muda
  // com a estação e o desenho de cada lua continua legível sem movimento.
  const lunarWater={
    alihana:['#b5faffbf','#efffff','#75e1ff42'],
    senya:['#ff956da3','#ffd898','#ff6f4036'],
    nyx:['#b894ffaa','#e7cbff','#6830b04d'],
    convergencia:['#ffec9bbf','#fffced','#ffcf8142']
  };
  const crest=[1,2,3,0],widths=[5,9,11,12,13,13,12,10,7,4];
  function reflection(g,cam,x,y,t,moon,period){
    if(x+48<cam.left||x-48>cam.right||y+34<cam.top||y-34>cam.bottom)return;
    const [paint,rim,halo]=lunarWater[moon];
    aura(g,x,y,31,halo);
    const strength=crest[period],phase=Math.floor(t*5)*.24;
    for(let j=0;j<10;j++){
      const half=widths[j],u=x+Math.round(Math.sin(phase+j*2)*strength),v=y-10+j*2;
      const ink=j%3===0?rim:paint;
      if(moon==='nyx'){
        dot(g,'#160e35c4',u-half,v,half*2,2);
        dot(g,ink,u-half,v,j===0||j===9?half*2:2,1);
        dot(g,ink,u+half-1,v,1,2);
      }else if(moon==='senya'){
        dot(g,ink,u-half,v,j<2||j>7?half*2:5,2);
        dot(g,'#972f4844',u-half+5,v,half+2,1);
      }else dot(g,ink,u-half,v,half*2,j%3===0?1:2);
    }
    for(let j=0;j<10;j++){
      const dx=(j%2?-1:1)*(17+j*2),k=Math.sin(phase+j*3);
      const u=x+dx+k*strength,v=y-10+j*3;
      if(period===3)dot(g,'#c2eaff82',u-2,v+1,8,2);
      dot(g,paint,u-3,v,6+Math.round(k*2),1);
      if(j%4===0&&k>.45)star(g,u,v,rim,1);
    }
  }
  function landscape(g,s,cam,t,moon,period){
    const south=s.village.farmArea==='south',night=s.hour>=18||s.hour<6;
    const visible=(x,y,pad=55)=>x+pad>cam.left&&x-pad<cam.right&&y+pad>cam.top&&y-pad<cam.bottom;
    if(night){
      const phase=!moon&&globalThis.CicloLunar?.phase?.(s.day);
      if(phase){
        const color={alihana:'#a0efff',senya:'#ff9863',nyx:'#c58aff',convergencia:'#ffe898'}[phase.moon];
        for(const [i,p] of (s.village.plots||[]).entries()){
          if(!p.seed||!p.watered||p.zone==='greenhouse'||i%3>=phase.strength)continue;
          const a=globalThis.FazendaVisual?.location(i,s);if(!a)continue;
          const x=a.x*1536,y=a.y*1024;
          if(!visible(x,y,32))continue;
          const k=(i*.37+t*.4)%1;
          dot(g,color,x+10*Math.sin(i+k*5),y-6-k*19,2,k>.6?1:2);
        }
      }
      // Lanternas fixas na beira da trilha.
      for(const [a,b] of (south?[[320,335],[573,416],[967,416]]:lamps)){
        const x=a*1.024,y=b*1.024;if(!visible(x,y))continue;
        dot(g,'#37252c',x-1,y-15,3,15);dot(g,'#a16a37',x,y-14,1,13);
        light(g,x,y-18,t);
      }
    }
    if(!south){
      const silver=moon==='alihana'||moon==='convergencia';
      for(const [a,b] of garden){
        const x=a*1.024,y=b*1.024;if(!visible(x,y,25)||night&&!silver)continue;
        if(silver)aura(g,x,y,19,'#55f9ff85');
        for(let j=0;j<5;j++){
          const u=x+(j*7+a)%19-9,v=y+(b+j*j*11)%9-4;
          if(period===2&&!silver){
            dot(g,j%2?'#db632d':'#faba44',u,v,3,2);dot(g,'#823520',u+2,v-1,2,1);
          }else if(period===3&&!silver){
            dot(g,'#8ba7bd',u,v+1,5,1);dot(g,'#f6fcff',u,v,4,1);
          }else{
            dot(g,'#4a773a',u,v,1,3);
            star(g,u,v-1,silver?'#b1faff':period===1?'#ffc33e':j%2?'#fda4c2':'#fff8dd',1);
          }
        }
      }
      if(lunarWater[moon]){
        reflection(g,cam,1226,713,t,moon,period);
        // Fragmentos de luz no canal e no lago, limitados à superfície da água.
        for(let i=0;i<30;i++){
          const x=i<8?730:1123+i*5,y=i<8?499+i*8:709+(i*73)%66;
          if(visible(x,y))dot(g,lunarWater[moon][0],x+Math.sin(t+i)*2,y,(i<8?2:6)+Math.round(2*Math.sin(t*2+i)),1);
        }
      }
    }
  }
  // As andorinhas atravessam o quadro em voos curtos, com pausas para planar.
  function aves(g,cam,t){
    const ciclo=Math.floor(t/23),fase=(t%23)/5.8;
    if(fase>1)return;
    const dir=ciclo%2?-1:1;
    for(let i=0;i<3;i++){
      const u=fase*(cam.width+102)-20-i*28;
      const x=dir===1?cam.left+u:cam.right-u;
      const y=cam.top+cam.height*(.36-.12*fase)+Math.sin(t*2+i)*4+[0,16,-11][i];
      const asa=Math.sin(4*t+i)>.6?0:Math.round(4*Math.sin(21*t+i*2));
      dot(g,'#292333',x-4,y-1,9,4);dot(g,'#fff1cf',x-2,y+1,5,2);
      dot(g,'#382535',x+3*dir-1,y-2,3,3);dot(g,'#f5bc62',x+6*dir,y,2,1);
      for(const lado of [-1,1]){
        dot(g,'#262237',x-6*dir,y+2*lado,3,1);
        for(let j=0;j<4;j++){
          const v=y+lado*(1+j)-asa*j*.48;
          dot(g,'#262237',x-j*dir-1,v,4-Math.floor(j*.5),2);
          if(lado<0)dot(g,'#6591ad',x-j*dir,v,2,1);
        }
      }
    }
  }
  // A névoa e as faíscas se movem em coordenadas da câmera. Nada consome o RNG de jogo.
  function sky(g,cam,t,period,weather,moon){
    const rain=weather==='Tempestade'||weather==='Chuva',snow=weather==='Neve'||period===3&&!rain;
    const count=weather==='Tempestade'?119:rain?80:weather==='Neve'?216:snow?94:period===2?38:moon?44:16;
    const wind=rain?55:snow?12:period===2?16:8;
    // Partículas próximas acompanham o vento, com paralaxe em relação ao terreno.
    const drift=rain?.25:snow?.55:.78;
    const wrap=(v,n)=>v-Math.floor(v/n)*n;
    for(let i=0;i<count;i++){
      const drop=(i*.61803399%1),a=t+i;
      const folha=period===2&&!snow&&!rain;
      const x=cam.left+wrap(i*793.11+t*wind+Math.sin(a*(1+drop))*(folha?13:4)+10-cam.left*drift,cam.width);
      const y=cam.top+wrap(i*151.57+t*(rain?245:snow?31:folha?22:12)*(drop+.55)+(folha?3*Math.cos(a*3):0)-cam.top*drift,cam.height);
      if(rain){
        dot(g,'#c3e3f673',x,y,1,4);dot(g,'#e2f5fc82',x+1,y+4,1,4);
      }else if(snow){
        if(i%9){
          const size=drop<.25?1:drop>.86?3:2;
          dot(g,drop<.4?'#dceeffaf':'#f6fcffde',x,y,size,size);
        }else{
          const d=Math.sin(a*2)>.35?3:2;
          dot(g,'#84c9f8ae',x-1,y-1,3,3);
          dot(g,'#ecfbffef',x-d,y,d*2+1,1);
          dot(g,'#ecfbffef',x,y-d,1,d*2+1);
          if(d===3)for(const k of [-2,2])for(const j of [-2,2])dot(g,'#b3e9ffdf',x+k,y+j);
        }
      }else if(folha){
        const virada=Math.sin(a*3.1),lado=virada>0?1:-1;
        dot(g,'#88351edb',x-lado,y+1,3,1);
        dot(g,i%3?'#e66b24':'#c53f25',x,y-1,Math.abs(virada)>.45?4:2,2);
        dot(g,i%3?'#ffba42':'#ff8451',x+lado+1,y-2,2,2);
        dot(g,'#803719',x-lado,y+2);
      }else if(!moon){
        if(period===0){
          dot(g,'#fdaccca0',x,y,3,1);
          dot(g,'#fff4fc',x+(Math.sin(a)>0?0:2),y-1,2,1);
        }else dot(g,period===1?'#ffe78ca0':'#ecf7ffbc',x,y,1,2);
      }
      if(!moon||i>31)continue;
      const py=cam.bottom-wrap(i*137.32+t*(9+drop*14)+cam.top*drift,cam.height);
      if(moon==='senya'||moon==='convergencia'&&i%2){
        dot(g,'#fe622a8c',x,py,2,4);dot(g,'#ffc550',x,py,2,2);
      }else if(moon==='alihana'||moon==='convergencia'){
        star(g,x,py,'#bcfcffb9',Math.sin(a*2)>.55?2:1);
      }else dot(g,'#bd93f377',x,py,1,2);
    }
  }
  function mist(g,cam,t){
    for(let i=0;i<9;i++){
      const x=cam.left+((cam.width+290+i*431+t*(8+i%4))%(cam.width+290))-145;
      const y=cam.top+cam.height*(.11+(i*51%80)/100)+6*Math.sin(t*.41+i);
      g.save();g.translate(x,y);g.scale(1,.15);
      aura(g,0,0,144,'#c2bdff20');g.restore();
    }
  }
  function familiar(g,x,y,t,little,ward){
    const bob=Math.round(2*Math.sin(t*3+x));
    const hue=ward?'#73f4f0':little?'#a094ff':'#e8559e';
    aura(g,x,y-8,27,hue+'55');dot(g,'#15142a73',x-9,y-2,18,3);
    g.save();g.translate(Math.round(x),Math.round(y+bob-13));if(little)g.scale(.78,.78);
    // Silhueta original com orelhas e cauda de sombra em três segmentos.
    for(let i=0;i<4;i++)dot(g,'#382356',7+3*i,-4+i-Math.sin(t*4+i)*3,4,6-i);
    dot(g,'#211933',-7,-5,14,14);dot(g,'#211933',-9,-2,18,8);
    for(const j of [-1,1]){
      dot(g,'#211933',j*6-1,-10,3,8);dot(g,'#463465',j*5-1,-7,3,4);
      dot(g,'#211933',j*4-2,8,4,3);dot(g,hue,j*4-2,-1,4,3);
      dot(g,'#fff9ff',j*4,-1,1,2);
    }
    if(!little)star(g,0,-4,hue,2);
    g.restore();
  }
  // O anel acompanha o chão. A sombra mergulha e acelera ao fim da janela.
  function watchLight(g,s,t,cam,a,f){
    if(a?.pos){
      const x=a.pos.x*1536,y=a.pos.y*1024,r=1-a.progress;
      const ink=a.left<8?'#ff877f':a.near?'#90fff3':'#f1a0ff';
      const u=Math.max(cam.left+18,Math.min(x,cam.left+cam.width-18));
      const v=Math.max(cam.top+48,Math.min(y,cam.top+cam.height-38));
      if(u!==x||v!==y){
        const angle=Math.atan2(y-v,x-u);
        g.save();g.translate(u,v);g.rotate(angle);
        aura(g,0,0,16,'#c442fba8');
        for(let j=0;j<6;j++)dot(g,ink,6-2*j,-j,2,2*j+2);
        g.restore();
      }
      aura(g,x,y,32,'#ad40ed85');
      for(let j=0;j<28;j++){
        const b=j*Math.PI/14+t*1.8;
        dot(g,j%7?ink:'#ffffff',x+23*Math.cos(b),y+12*Math.sin(b),j%7?2:4,2);
      }
      const dx=x+10+26*r+3*Math.cos(t*3),dy=y-9-17*r+3*Math.sin(t*4);
      for(let j=1;j<6;j++)dot(g,'#d28cffab',dx+j*3,dy-6-j*2+Math.sin(t*6+j)*3,3,2);
      familiar(g,dx,dy,t,false,false);
      dot(g,'#170f29',x-19,y-42,38,5);
      dot(g,ink,x-18,y-41,Math.ceil(36*r),3);
      for(let j=0;j<2;j++)star(g,x-5+j*10,y-48,j<a.hits?'#fff097':'#cd8afa',2);
    }
    if(!f)return;
    const x=f.pos.x*1536,y=f.pos.y*1024,k=f.age,c=f.win?'#fff294':'#95fff5';
    const travel=Math.min(1,k*4),radius=reduce?.matches?22:8+Math.sqrt(k)*(f.win?46:26);
    g.save();g.globalAlpha=1-k*k;
    if(!reduce?.matches)for(let j=0;j<6;j++){
      const q=Math.max(0,travel-j*.06);
      star(g,s.x*1536*(1-q)+x*q,(s.y*1024-15)*(1-q)+y*q-18*Math.sin(q*Math.PI),c,2);
    }
    aura(g,x,y-10,radius,f.win?'#ffdb8185':'#44f8ff83');
    for(let j=0;j<24;j++){
      const b=j*Math.PI/12+t;
      star(g,x+radius*Math.cos(b),y-10+radius*.72*Math.sin(b),c,j%4?1:2);
    }
    g.restore();
  }
  function encounter(g,s,t,cam){
    const scene=globalThis.NoitesNyx?.scene(s);if(!scene?.active)return;
    const shields=scene.shields||[],protect=scene.stopped;
    const nyx=globalThis.NoitesNyx,watch=s.village.nyx?.watch;
    if(watch)watchLight(g,s,t,cam,nyx.threat(s),nyx.flash(s));
    let anchor;
    if(scene.kind!=='calm'){
      let shown=0;
      for(const i of scene.targets||[]){
        const p=globalThis.FazendaVisual?.location(i,s);if(!p||p.glassRoom!=null)continue;
        const x=p.x*1536,y=p.y*1024;
        anchor??=[x-26,y+25];
        if(watch){
          const j=watch.waves.findIndex(w=>w.index===i);
          if(scene.lost.includes(i)&&watch.elapsed>=(j+1)*nyx.duration){
            aura(g,x,y,20,'#24072dd9');
            for(const d of [-1,1])dot(g,'#ff7692',x+4*d,y-3,3,2);
          }
          continue;
        }
        familiar(g,x+17*Math.cos(t*.95+i),y+8+5*Math.sin(t+i),t,scene.kind==='patrol',protect);
        if(scene.kind==='rare'&&scene.targets.length===1){
          for(const j of [-1,1])familiar(g,x+j*19,y+19+j*3*Math.sin(t*2),t+j,true,protect);
        }
        if(++shown>2)break;
      }
      if(!shown&&scene.kind==='patrol')familiar(g,590,420,t,true,false);
    }
    const area=s.village.farmArea||'farm';
    const [x,y]=anchor||(area==='south'?[571,442]:[595,458]);
    for(const a of s.village.landscape||[]){
      if(a.area!==area||!shields.includes(a.kind))continue;
      if(a.kind==='lamp')aura(g,a.x*1.024,a.y*1.024-14,45,'#ffcd6c86');
      if(a.kind==='fence')star(g,a.x*1.024,a.y*1.024-10,'#74f8fa',2);
    }
    if(shields.includes('scarecrow')){
      for(const a of s.village.scarecrows||[])if(a.area===area){
        aura(g,a.x*1.024,a.y*1.024-22,32,'#88ddff80');
        star(g,a.x*1.024,a.y*1.024-26+Math.sin(t*2)*2,'#b4e5ff',3);
      }
    }
    if(shields.includes('bell')){
      dot(g,'#754322',x-4,y-7,9,7);dot(g,'#eead42',x-3,y-8,7,7);
      dot(g,'#ffe570',x-5,y-2,11,2);dot(g,'#fcd458',x-1,y,3,2);
      for(const j of [-1,1])star(g,x+j*10,y-7+Math.sin(t*4)*2,'#ffe588',1);
    }
    if(shields.includes('dog')){
      const u=x+9+Math.round(9*Math.sin(t)),v=y+15;
      dot(g,'#38273a',u-10,v-10,20,10);dot(g,'#d99255',u-9,v-9,18,7);
      for(const j of [-8,5])dot(g,'#7a4626',u+j,v-3,3,5);
      dot(g,'#543127',u+3,v-17,12,12);dot(g,'#ffc57d',u+4,v-15,10,9);
      dot(g,'#432431',u+3,v-19,3,8);dot(g,'#261c24',u+11,v-13,2,2);
      dot(g,'#ffefd1',u+10,v-10,7,4);dot(g,'#241829',u+15,v-11,3,3);
      dot(g,'#ffcc87',u-12,v-12+Math.sin(t*6),4,6);
    }
    if(shields.includes('crystal')||shields.includes('blessing')){
      aura(g,x,y,38,'#60cefa75');star(g,x,y-3,'#8cffff',5);
    }
  }
  // Cada tela mantém apenas a vinheta atual, na resolução física da câmera.
  // A névoa, as partículas e os personagens continuam sendo desenhados a cada quadro.
  const edges=new WeakMap();
  const moonlight=new WeakMap();
  function glow(g,cam,moon){
    const paint=(ctx,x,y,w,h)=>{
      if(moon==='alihana')aura(ctx,x+w*.35,y,w*.75,'#cfedff24');
      else if(moon==='senya')aura(ctx,x+w*.68,y,w*.85,'#ff794817');
      else for(const [i,c] of ['#6df5ff48','#ff484948','#ae68f459'].entries())
        aura(ctx,x+w*(i*.4+.1),y+h*.18,w*.49,c);
    };
    if(!cam.scale||!g.canvas||typeof document==='undefined'){
      paint(g,cam.left,cam.top,cam.width,cam.height);return;
    }
    const {width,height}=g.canvas;
    let entry=moonlight.get(g);
    if(!entry||entry.moon!==moon||entry.layer.width!==width||entry.layer.height!==height){
      const layer=entry?.layer||document.createElement('canvas');
      layer.width=width;layer.height=height;
      paint(layer.getContext('2d'),0,0,width,height);
      entry={moon,layer};moonlight.set(g,entry);
    }
    g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(entry.layer,0,0);g.restore();
  }
  function nightEdge(g,x,y,cam){
    const gradient=(ctx,cx,cy,scale)=>{
      const a=ctx.createRadialGradient(cx,cy,28*scale,cx,cy,cam.width*.68*scale);
      a.addColorStop(0,'#b59bf407');a.addColorStop(.48,'#19083400');a.addColorStop(1,'#07031779');
      return a;
    };
    const k=cam.scale;
    if(!k||!g.canvas||typeof document==='undefined'){
      g.fillStyle=gradient(g,x,y,1);g.fillRect(cam.left,cam.top,cam.width,cam.height);return;
    }
    const {width:w,height:h}=g.canvas;
    const cx=(x-cam.left)*k,cy=(y-cam.top)*k;
    let entry=edges.get(g);
    if(!entry||entry.w!==w||entry.h!==h||entry.k!==k||Math.abs(cx-entry.x)>63||Math.abs(cy-entry.y)>63){
      const layer=entry?.layer||document.createElement('canvas');
      layer.width=w+128;layer.height=h+128;
      const ctx=layer.getContext('2d');
      ctx.fillStyle=gradient(ctx,cx+64,cy+64,k);
      ctx.fillRect(0,0,layer.width,layer.height);
      entry={layer,w,h,k,x:cx,y:cy};edges.set(g,entry);
    }
    g.save();
    g.setTransform(1,0,0,1,0,0);
    g.imageSmoothingEnabled=true;
    g.drawImage(entry.layer,cx-entry.x-64,cy-entry.y-64);
    g.restore();
  }
  function draw(g,s,cam,time){
    const period=season(s.day),weather=s.village?.weather,t=reduce?.matches?0:time;
    const night=s.hour>=18||s.hour<6,moon=night?globalThis.CicloLunar?.event(s.day):'';
    g.save();
    const wash=c=>{g.fillStyle=c;g.fillRect(cam.left,cam.top,cam.width,cam.height);};
    function shade(color){
      const x=s.x*1536,y=s.y*1024-12;
      const mask=g.createRadialGradient(x,y,10,x,y,58);
      mask.addColorStop(0,color.slice(0,7)+'14');mask.addColorStop(1,color);
      if(!cam.scale||!g.canvas){wash(mask);return;}
      // Fora do halo o gradiente já chegou à última cor. Limites inteiros
      // no buffer evitam sobreposição ou frestas nas quatro faixas externas.
      const k=cam.scale,cx=(x-cam.left)*k,cy=(y-cam.top)*k;
      const {width:w,height:h}=g.canvas;
      const l=Math.max(0,Math.floor(cx-58*k)),r=Math.min(w,Math.ceil(cx+58*k));
      const u=Math.max(0,Math.floor(cy-58*k)),b=Math.min(h,Math.ceil(cy+58*k));
      if(r<=l||b<=u){wash(color);return;}
      g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=color;
      g.fillRect(0,0,w,u);g.fillRect(0,b,w,h-b);
      g.fillRect(0,u,l,b-u);g.fillRect(r,u,w-r,b-u);
      g.restore();g.fillStyle=mask;g.fillRect(cam.left+l/k,cam.top+u/k,(r-l)/k,(b-u)/k);
    }
    if(!night){
      // A luz suave conserva os contornos escuros. A segunda passagem
      // acrescenta luz no verão e esfria as sombras da neve.
      g.globalCompositeOperation='soft-light';
      wash(['#94ecab40','#ffd3434a','#ff482254','#448aff54'][period]);
      g.globalCompositeOperation=period===1?'screen':'source-over';
      wash(['#c8ffdb0e','#ffda551b','#fb542417','#719ff61b'][period]);
      g.globalCompositeOperation='source-over';
      if(weather==='Tempestade'||weather==='Nublado'||weather==='Chuva')wash(weather==='Tempestade'?'#15244452':'#35496a24');
    }else if(moon==='alihana'){
      g.globalCompositeOperation='multiply';shade('#7499fca0');
      g.globalCompositeOperation='screen';shade('#59c9ff4a');g.globalCompositeOperation='source-over';
      glow(g,cam,moon);
    }else if(moon==='senya'){
      g.globalCompositeOperation='multiply';shade('#cb637c94');
      g.globalCompositeOperation='screen';shade('#ed594514');g.globalCompositeOperation='source-over';
      glow(g,cam,moon);
    }else if(moon==='nyx'){
      shade('#090625a0');mist(g,cam,t);
      nightEdge(g,s.x*1536,s.y*1024,cam);
      if(s.scene==='farm'&&s.village.farmArea!=='south'){
        for(const [x,y] of [[499,352],[562,507],[884,288],[823,635],[529,303],[372,484],[1078,538]]){
          if(!reduce?.matches&&Math.sin(t*2+x)>.93)continue;
          for(const u of [-3,3]){aura(g,x+u,y,7,'#c44bfa9a');dot(g,'#f7baff',x+u,y,2,1);}
        }
      }
    }else if(moon==='convergencia'){
      shade('#25174373');
      glow(g,cam,moon);
      mist(g,cam,t);
    }else shade(s.hour>=20||s.hour<5?'#15263e78':'#a2755640');
    if(s.scene==='farm'&&s.village){
      landscape(g,s,cam,t,moon,period);
      if(night&&(moon==='nyx'||moon==='convergencia'))encounter(g,s,t,cam);
    }
    if(s.scene==='town'&&night){
      globalThis.PocoLampioes?.iluminar?.(g,cam,t);
      const x=634*1536/1250,y=359*1024/833;
      if(lunarWater[moon]){
        reflection(g,cam,204,812,t,moon,period);
        // Reflexo fragmentado na água da bacia superior, entre as bicas.
        const [paint,rim]=lunarWater[moon];
        for(let j=-2;j<=2;j++){
          const u=x+j*6+Math.sin(j*3+t*2),v=y-16+2*Math.cos(j);
          dot(g,paint,u-2,v,5,2);dot(g,rim,u,v,2,1);
        }
      }
      if(moon==='alihana'||moon==='convergencia'){
        aura(g,x,y-12,81,'#a1f2ff83');
        for(let j=0;j<12;j++)star(g,x+32*Math.cos(j*.55+t*.19),y-6+14*Math.sin(j*.55+t*.19),'#bdffff',1);
      }
    }
    if(period===0&&!night&&!reduce?.matches&&!['Tempestade','Chuva','Neve'].includes(weather))aves(g,cam,t);
    sky(g,cam,t,period,weather,moon);
    g.restore();
  }
  const api={draw,fruit,images,terrain,season,foliage};
  globalThis.AtmosferaRural=api;
  if(typeof module!=='undefined')module.exports=api;
})();
