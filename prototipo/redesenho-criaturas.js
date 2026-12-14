// Folhas originais em grade de 80 px. O pivô dos pés é (40,67) e o olhar aponta para a direita.
(()=>{
  'use strict';
  const ids=['gnome_tinkerer','corrupted_orc_champion','frostshard_wisp','abyssal_hound'].map(id=>'enemy_'+id);
  const reclass=new Map();
  for(const [family,names] of Object.entries({
    beast:'frost_gnawer hollow_stagling stone_rat draconic_guardian glacier_maw deep_angler lake_lurker hoardmaw corrupt_pseudowyrm',
    crawler:'void_tick',
    tendril:'blackroot_sprout cinder_spitter mossling mycobulwark spore_imp void_spitter corrupted_vine_horror fungal_patriarch fungal_tyrant_sprout mycelial_warden nyx_shade_elemental'
  }))for(const name of names.split(' '))reclass.set('enemy_'+name,family);
  const familyOf=type=>reclass.get(type)||globalThis.FichasCriaturas?.[type]?.[0];
  function artist(family){
    if(family==='biped')return globalThis.Bipedes13;
    if(['beast','wing','soft','crawler'].includes(family))return globalThis.Feras13;
    return globalThis.Misticos13;
  }
  function folha(type,rows,dir='right',single=null,facing=1){
    const id=ids.indexOf(type);
    const family=familyOf(type),render=artist(family);
    if((id<0&&!render)||typeof document==='undefined')return null;
    const sheet=document.createElement('canvas');sheet.width=single?80:1280;sheet.height=single?80:rows*80;
    const ctx=sheet.getContext('2d'),ink='#170f22',snow='#fffae3',gold='#ffce64',rust='#ac5424',steel='#91aec1',navy='#30314f';
    let ox=0,oy=0;
    function box(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(Math.round(ox+x),Math.round(oy+y),w,h);}
    // Fill integer scanlines without antialiasing at the silhouette.
    function poly(c,...p){
      const xs=[],ys=[];
      for(let i=0;i<p.length;i+=2){xs.push(Math.round(p[i]));ys.push(Math.round(p[i+1]));}
      const bottom=Math.max(...ys);
      for(let y=Math.min(...ys);y<bottom;y++){
        const cuts=[];
        for(let i=0,j=xs.length-1;i<xs.length;j=i++){
          if((ys[i]>y)!==(ys[j]>y))cuts.push(Math.round(xs[i]+(y-ys[i])*(xs[j]-xs[i])/(ys[j]-ys[i])));
        }
        cuts.sort((a,b)=>a-b);
        for(let i=0;i<cuts.length;i+=2)box(c,cuts[i],y,cuts[i+1]-cuts[i],1);
      }
    }
    function gem(c,x,y,w,h,d=2){poly(c,x+d,y,x+w-d,y,x+w,y+d,x+w,y+h-d,x+w-d,y+h,x+d,y+h,x,y+h-d,x,y+d);}
    function at(x,y,draw){ox+=x;oy+=y;draw();ox-=x;oy-=y;}
    function pose(r,k){
      if(id<0){
        const actions=globalThis.FichasCriaturas[type][2];
        const attack=Object.keys(actions).find(a=>actions[a]===r)||'';
        render({type,family,row:r,k,dir,facing,attack,box,poly,gem,at});
        return;
      }
      const back=dir.startsWith('up'),straight=dir==='up'||dir==='down';
      const a=k*Math.PI/8,walk=r===1,hit=r===2||r===3,act=r>=4;
      const wind=act&&k<8?k/7:0,strike=act&&k>=8?Math.cos((k-8)*Math.PI/14)**2:0;
      const recoil=hit?Math.sin(k*Math.PI/15):0,bob=Math.round(walk?-2*Math.abs(Math.sin(a)):Math.sin(a));
      const dx=straight?0:Math.round(4*strike-3*wind-4*recoil);
      const dy=Math.round(bob+3*wind-2*strike+2*recoil+(dir==='right'?0:(back?-1:1)*strike*3));
      const pulse=wind>.55||strike>.4,step=walk?Math.sin(a):0;
      function boots(w,s){
        for(const side of [-1,1]){
          const x=side*w+Math.round(step*side*(straight?1:4)),y=walk?Math.round(side*Math.cos(a)*(straight?4:2))-2:0;
          gem(ink,x-s,y-13,s*2+3,13);
          box('#44283b',x-s+2,y-10,s*2-1,8);box('#99513b',x-s+2,y-6,s*2-1,3);
          box('#d79256',x+1,y-5,s,2);
        }
      }
      if(id===0){
        boots(6,4);
        at(dx,dy,()=>{
          const orientation=back?-facing:facing;
          if(orientation<0){ctx.translate(ox*2,0);ctx.scale(-1,1);}
          // Caldeira de cobre, manômetro e ferramenta articulada.
          gem(ink,-17,-32,17,22,3);gem(rust,-15,-30,12,18);box(gold,-15,-27,5,8);
          box(ink,-16,-41,6,12);box(steel,-15,-40,4,8);box(ink,-18,-42,9,3);
          for(let q=0;q<3;q++){const t=(k+q*5)%16;gem('#aaa0a2',-16+Math.sin(t*.55)*2,-43-t,2+q,2+q,1);}
          gem(ink,-12,-28,26,21,5);gem('#27676c',-10,-26,22,17,4);
          box('#55bca0',-8,-18,6,7);box('#693220',-11,-14,24,5);box(gold,0,-14,6,5);box(ink,2,-13,3,3);
          const lift=Math.round(-10*wind+5*strike);
          const handX=6*(1-strike)+3*strike-(straight?7*strike:0),handY=lift+step*3+(back?-5:0);
          poly(ink,8,-27,handX+18,handY-22,handX+19,handY-13,10,-13);
          poly('#27676c',10,-24,handX+16,handY-20,handX+16,handY-16,11,-16);
          at(handX,handY,()=>{
            if(r===4&&strike>.25){
              const reach=Math.round(1*strike);
              box(ink,14,-20,10+reach,6);box(steel,16,-19,8+reach,3);
              gem(ink,21+reach,-23,8,11);box(steel,22+reach,-22,6,9);
              box(ink,26+reach,-20,3,5);
            }else{
            box(ink,15,-31,5,24);box('#c38752',16,-29,2,20);
            poly(ink,10,-41,15,-43,16,-36,20,-36,21,-43,25,-40,25,-33,20,-28,15,-28,10,-33);
            poly(steel,11,-40,14,-41,15,-34,21,-34,22,-41,24,-39,23,-33,18,-30,15,-30,11,-34);
            box(snow,11,-39,2,5);
            }
            gem(ink,11,-22,12,10);gem(rust,12,-21,10,7);box(gold,14,-21,6,2);
            if(r===5&&pulse){box(gold,16,-41,3,11);box(snow,12,-37,11,2);}
            if(r>=6&&pulse)for(let j=0;j<5;j++){
              const angle=a+j*2*Math.PI/5;
              gem(gold,16+Math.cos(angle)*8,-36+Math.sin(angle)*8,4,4,1);
            }
          });
          gem(ink,-16,-21,10,12);gem(rust,-15,-20,8,9);box(gold,-14,-19,5,3);
          at(straight?-1:orientation*(dir==='right'?3:1),Math.round(-2*recoil)+(dir==='downRight'?2:0),()=>{
            if(back){
              gem(ink,-13,-46,26,23,6);gem(rust,-11,-44,22,18,4);
              box(gold,-9,-41,17,3);box(ink,-12,-36,24,4);
              gem(ink,-13,-29,24,22,4);gem(rust,-11,-27,20,18);
              gem(gold,-8,-25,14,14,4);gem(navy,-6,-23,10,10);
              box(snow,-2,-21,2,5);box(steel,-4,-19,6,2);return;
            }
            poly(ink,-13,-34,-17,-34,-14,-27,-10,-24,-7,-18,-4,-19,1,-14,7,-19,10,-19,13,-25,16,-33,10,-33,8,-40,-9,-40);
            poly('#ce7651',-15,-32,-8,-31,-6,-36,11,-34,13,-29,8,-23,-9,-25);
            poly('#f3dec2',-10,-29,-5,-28,2,-25,9,-29,10,-23,6,-21,2,-17,-1,-21,-5,-20);
            poly(snow,-7,-27,1,-25,-3,-22);poly(snow,1,-25,9,-27,6,-23);
            gem(ink,-13,-46,26,16,6);gem('#bd5526',-11,-44,22,12,5);box('#f49b32',-7,-43,13,5);
            box(gold,-4,-45,4,8);box(ink,-14,-37,29,4);box('#e69a36',-13,-37,27,2);
            for(const x of [-9,-5,4,8])box('#ffde8f',x,-37,2,1);
            box('#85422e',4,-42,3,3);box(gold,4,-42,2,2);
            for(const x of [-10,2]){gem(ink,x,-35,12,9);gem(gold,x+1,-34,10,7);gem('#155069',x+2,-33,8,5,1);box(pulse?snow:'#73ece4',x+3,-32,6,k===13?1:3);box(snow,x+3,-33,2,2);}
            gem('#ffac6b',-1,-29,6,4,1);
          });
        });
      }else if(id===1){
        boots(10,6);
        at(dx,dy,()=>{
          // Braço esquerdo anatômico. Anular o espelho da câmera antes de girar o tronco.
          const orientation=back?-facing:facing;
          if(orientation<0){ctx.translate(ox*2,0);ctx.scale(-1,1);}
          const green='#78af51',light='#bfdb72',armor='#514363',rim='#9986ae';
          poly(ink,-19,-33,-7,-42,10,-42,20,-30,15,-12,11,-5,-14,-6,-18,-21);
          poly(armor,-16,-32,-5,-39,10,-39,17,-31,11,-11,-10,-10);
          for(const s of [-1,1]){
            const slam=r===4&&s===1;
            const reach=straight?-6:orientation<0?-11:3;
            at(s*(dir==='right'?16:19)+(s===1?Math.round(reach*strike):0),Math.round(s*step*3+(s===1?(slam?(back?-5:9):-7)*strike-9*wind:wind*3)),()=>{
              gem(ink,-7,-31,16,23,6);gem('#426338',-5,-26,12,15,4);
              gem(ink,-8,-20,18,14,4);gem(armor,-6,-18,14,10);box(rim,-5,-17,12,2);box('#916233',-5,-12,12,2);
              poly(ink,-12,-31,-9,-42,-3,-40,0,-50,4,-41,12,-44,10,-30,2,-25);
              poly('#d5c6a5',-1,-40,0,-47,3,-39,10,-42,7,-36);
              gem(armor,-9,-39,19,10,3);box(rim,-6,-39,12,2);box('#d3b679',-8,-32,15,2);
              box('#b28aff',-4,-36,3,3);
              for(const x of [-6,5]){box('#312238',x,-36,3,3);box(gold,x,-36,2,2);}
              for(const x of [-4,0,4]){box('#302039',x,-15,1,5);box('#b399ad',x+1,-14,2,1);}
              if(s===1){
                poly(ink,-8,-29,-4,-46,8,-55,6,-42,12,-45,8,-23,12,-12,6,-2,-8,-7);
                poly('#583184',-6,-29,-2,-45,6,-51,3,-36,9,-41,6,-25,10,-13,4,-6,-5,-9);
                poly(pulse?snow:'#e877ff',4,-48,-3,-29,4,-31,-2,-12,1,-26,-5,-23);
                for(const x of [-5,0,5])poly('#deb2fc',x,-12,x+4,-13,x+2,-4-2*strike);
              }
            });
          }
          gem(ink,-12,-17,26,8);box('#a15b36',-11,-15,24,4);box(gold,-3,-16,7,6);box(ink,-1,-15,3,3);
          for(const s of [-1,1])poly('#9479d7',s*12,-32,s*6,-25,s*10,-20,s*2,-25);
          poly(ink,-9,-26,0,-34,10,-26,0,-16);
          poly(pulse?snow:'#56dcfa',-6,-26,0,-31,7,-26,0,-19);poly('#2560af',0,-29,6,-26,0,-20);box(snow,-2,-28,3,5);
          for(const s of [-1,1]){box('#f2c982',s*9,-15,2,2);box('#846378',s*7,-10,3,4);}
          at(straight?0:orientation*((dir==='right'?6:2)+strike*3),-3*wind+(dir==='downRight'?2:0),()=>{
            poly(ink,-12,-45,-6,-52,6,-52,12,-46,19,-49,13,-39,11,-32,6,-29,-6,-29,-11,-38,-18,-46);
            poly('#396642',-10,-45,-4,-49,6,-49,11,-44,16,-46,10,-38,8,-32,-5,-32,-10,-40,-15,-44);
            gem(green,-8,-47,17,10);box(ink,-8,-43,18,5);box('#ffb542',-6,-41,5,2);box('#ffb542',5,-41,4,2);
            poly(ink,-7,-50,-3,-56,0,-54,6,-57,5,-50,8,-47);
            gem(green,-6,-37,16,6);box(ink,-5,-36,14,2);box(light,-4,-33,10,2);
            for(const x of [-6,7])poly(snow,x-1,-39,x+3,-34,x,-33);
            if(back){
              gem('#345038',-9,-47,19,16,4);box(ink,-3,-51,6,18);
              for(let y=-49;y<-31;y+=5)box('#8442aa',-2,y,4,3);
              return;
            }
            poly('#382345',2,-49,10,-45,9,-36,2,-32,5,-39,0,-42);
            poly('#bd75ec',5,-39,10,-43,7,-36,2,-34);
            box(pulse?snow:'#ff6fe7',3,-42,7,3);box(snow,6,-43,2,5);
          });
          if(back){
            gem(ink,-12,-30,24,14,4);gem(armor,-10,-29,20,11,3);
            poly(rim,-9,-28,0,-24,9,-28,0,-20);
          }
          poly(pulse?snow:'#df73ff',0,-26,7,-30,8,-27,17,-34,12,-25,7,-23,6,-26);
          if(r>4&&pulse)for(const x of [-14,12,25]){
            const y=-17-(k*3+x+18)%32;gem('#de82ff',x,y,3,7,1);
          }
        });
      }
      else if(id===2){
        const cyan='#7ce9ff',blue='#4790d2',ice='#cdfdff',edge='#182954';
        at(dx,dy+Math.sin(a)*2,()=>{
          // Coroa de gelo, com um núcleo escuro e dois olhos no mesmo plano.
          for(const s of [-1,1]){
            const spread=16+Math.round(5*wind-5*strike);
            at(s*spread,Math.sin(a+s)*3,()=>{
              poly(edge,-s*5,-24,s*7,-46,s*5,-25,-s*7,-14);
              poly(cyan,-s*3,-25,s*5,-41,s*3,-26,-s*5,-17);
              poly(snow,s*5,-41,s*1,-28,-s*3,-25);
              poly(blue,s*3,-30,s*3,-26,-s*4,-18);
            });
          }
          const tip=4*Math.sin(a)+(straight?0:dir==='right'?6:3)+Math.round(strike*5);
          poly(edge,-14,-29,-12,-41,-7,-45,-4,-39,tip,-58,7,-45,11,-48,15,-31,11,-20,0,-6,-11,-18);
          poly(blue,-12,-29,-10,-40,-6,-36,tip,-54,6,-41,10,-44,13,-30,8,-19,0,-9,-9,-21);
          poly(cyan,-10,-31,tip,-54,4,-36,11,-32,1,-27);
          poly(snow,tip,-54,0,-36,-6,-33);
          poly(ice,10,-44,11,-33,6,-33);
          poly('#193761',-11,-29,-3,-34,9,-32,12,-27,5,-20,-4,-20);
          if(back)poly(blue,-10,-27,0,-39,11,-27,0,-18);
          else for(const x of [-6,4]){
            gem(pulse?gold:cyan,x,-29,5,7,1);box(snow,x+1,-28,2,k===12?1:4);
          }
          poly(cyan,-9,-22,0,-18,9,-21,0,-10);poly(snow,-5,-20,0,-17,0,-12);
          if(r===6&&pulse)for(let j=0;j<6;j++){
            const angle=a+j*Math.PI/3,x=Math.cos(angle)*26,y=-26+Math.sin(angle)*21;
            poly(snow,x-3,y,x,y-7,x+3,y,x,y+5);
          }
          if(r===5&&pulse)for(const side of [-1,1]){
            const x=side*Math.round(14+strike*13);
            poly(snow,x-3,-28,x,-37,x+3,-28,x,-23);
          }
          for(let j=0;j<3;j++){
            const t=a+j*2.095,x=Math.cos(t)*20,y=-6-Math.sin(t)*3;
            box(ice,x-1,y,3,1);box(cyan,x,y-1,1,3);
          }
        });
      }else{
        const violet='#765da2',fur='#3e365f',shine='#b297dd',flame='#ff8c3e';
        const stride=walk?Math.round(step*6):0;
        if(straight){
          for(const s of [-1,1])for(const n of [-1,1]){
            const y=n*stride+(s<0?-11:0);
            gem(ink,n*(s<0?7:12)-4,y-20,9,20);box(violet,n*(s<0?7:12)-2,y-17,5,14);
            box(shine,n*(s<0?7:12)-2,y-5,5,2);
          }
          at(step*2,dy,()=>{
            gem(ink,-17,-41,34,32,8);gem(fur,-14,-39,28,27,6);
            for(const s of [-1,1]){
              poly(ink,0,-34,s*16,-52,s*13,-28,0,-19);
              poly(violet,s*6,-35,s*13,-45,s*10,-31);
              poly(shine,s*15,-28,s*9,-24,s*7,-16);
            }
            if(back){
              const x=Math.sin(a)*8;
              poly(ink,-5,-16,x-6,-34,x+5,-44,x+3,-26,6,-16,0,-9);
              poly(violet,-2,-15,x-3,-33,x+3,-39,x,-26,3,-15);return;
            }
            at(0,strike*6-wind*4,()=>{
              gem(ink,-13,-37,26,21,5);gem(fur,-11,-35,22,15,4);
              for(const s of [-1,1])poly(flame,s*10,-32,s*3,-30,s*3,-27,s*8,-28);
              gem(ink,-7,-25,14,11+strike*4);box(shine,-5,-25,10,3);
              for(const x of [-5,3])box(snow,x,-21,2,4);
              if(strike)box('#dc5264',-3,-17+strike*4,6,2);
            });
          });return;
        }
        // Dois pares independentes. A pata traseira fica flexionada no repouso.
        for(const s of [-1,1])for(const n of [-1,1]){
          const lean=n*s*stride,raise=walk?Math.max(0,Math.round(n*s*Math.cos(a)*5)):0;
          at(s*14+n*4,0,()=>{
            const bend=s===-1?-4:2;
            poly(ink,-6,-22,6,-22,bend+3,-12,lean+3,-6-raise,lean+6,-5-raise,lean+6,-raise,lean-4,-raise,bend-4,-11);
            poly(n===-1?navy:violet,-4,-21,4,-21,bend+1,-12,lean+1,-5-raise,lean-2,-4-raise,bend-2,-12);
            box(n===-1?'#655175':shine,lean-1,-5-raise,5,2);
            box(snow,lean+3,-3-raise,2,1);
          });
        }
        at(dx,dy,()=>{
          const tail=Math.round(4*Math.sin(a));
          poly(ink,-17,-20,-28,-24,-34,-32+tail,-35,-47+tail,-29,-38+tail,-28,-42+tail,-23,-31,-14,-29);
          poly(violet,-19,-24,-30,-30,-33,-42+tail,-28,-34+tail,-27,-37+tail,-24,-29);
          poly(shine,-33,-41+tail,-29,-33+tail,-30,-31+tail);
          poly(ink,-23,-26,-17,-32,-2,-32,1,-39,7,-38,4,-48,16,-43,20,-50,24,-40,23,-26,19,-14,11,-10,4,-16,-11,-18,-20,-12);
          poly(fur,-21,-25,-16,-30,1,-30,3,-37,10,-35,8,-44,16,-39,19,-42,21,-28,16,-16,11,-13,4,-19,-12,-20,-19,-16);
          poly(violet,-19,-26,-15,-30,2,-30,4,-35,13,-32,5,-24,-6,-27);
          poly(shine,-19,-26,-13,-30,-2,-30,-12,-28);
          poly('#28223f',-17,-24,-6,-23,-9,-20,-14,-18);
          for(const x of [-11,-6,-1])poly('#9883c3',x,-29,x+4,-29,x+1,-25);
          for(let j=0;j<3;j++)poly(j===0?shine:violet,2+j*4,-33,9+j*3,-29,3+j*4,-17);
          at(strike+2*wind,Math.round(3*strike-4*wind)+(back?-6:dir==='right'?0:5),()=>{
            poly(ink,11,-38,9,-51,20,-44,26,-50,28,-37,33,-33,32,-27,23,-24,16,-24,8,-30);
            poly(fur,13,-37,11,-47,20,-41,25,-46,26,-36,31,-32,29,-29,18,-27,11,-32);
            poly(shine,12,-46,17,-40,14,-38);poly(violet,25,-45,25,-36,22,-39);
            if(back){poly(violet,12,-37,24,-35,19,-26,12,-23);return;}
            poly(ink,14,-37,26,-36,24,-32,16,-32);
            poly(pulse?snow:flame,16,-36,24,-35,20,-32,17,-33);box(gold,20,-35,2,2);
            poly('#9282b1',20,-30,25,-33,31,-32,30,-29,22,-28);box(ink,29,-33,4,3);
            const jaw=Math.round(4*strike+2*wind);
            poly(ink,16,-29,25,-25+jaw,31,-26+jaw,29,-22+jaw,19,-22+jaw,15,-26);
            box('#eb5b62',22,-26+jaw,7,2);
            for(const x of [21,26])poly(snow,x,-28,x+3,-28,x+1,-24);
            poly(flame,10,-30,17,-25,14,-19,12,-23,7,-21);
          });
        });
      }
    }
    for(let r=single?single[0]:0;r<(single?single[0]+1:rows);r++)for(let k=single?single[1]:0;k<(single?single[1]+1:16);k++){
      ctx.save();if(!single)ctx.translate(k*80,r*80);ctx.beginPath();ctx.rect(0,0,80,80);ctx.clip();
      ox=40;oy=67;pose(r,k);ctx.restore();
    }
    // Os blocos de cor recebem luz superior e sombra no encontro das placas.
    // Preservar o contorno externo evita criar novos pixels no fundo.
    const frame=ctx.getImageData(0,0,sheet.width,sheet.height),pixels=frame.data,line=sheet.width*4;
    const dark=i=>!pixels[i+3]||pixels[i]+pixels[i+1]+pixels[i+2]<115;
    for(let i=line;i<pixels.length-line;i+=4){
      if(!pixels[i+3]||dark(i)||pixels[i]+pixels[i+1]+pixels[i+2]>640)continue;
      const light=dark(i-line)||dark(i-4),shadow=dark(i+line)||dark(i+4);
      const shift=light?24:shadow?-22:dark(i+line*2)?-11:0;
      pixels[i]+=shift;pixels[i+1]+=shift*.9;pixels[i+2]+=shift*.65;
    }
    ctx.putImageData(frame,0,0);return sheet;
  }
  // Um quadro por pose visível, compartilhado pelos integrantes do bando.
  const cache=new Map();
  function quadro(type,dir,frame,facing=1){
    const side=type===ids[0]||type===ids[1]||familyOf(type)==='mantle'?facing:1;
    const key=type+'/'+dir+'/'+side+'/'+frame.join('/');
    let tile=cache.get(key);
    if(tile)cache.delete(key);
    else tile=folha(type,0,dir,frame,side);
    if(!tile)return null;
    cache.set(key,tile);
    if(cache.size>384)cache.delete(cache.keys().next().value);
    return tile;
  }
  globalThis.RedesenhoCriaturas={folha,ids,quadro,familyOf};
})();
