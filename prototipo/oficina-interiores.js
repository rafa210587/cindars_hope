// Componentes dos interiores. A planta e a circulação pertencem ao mundo.
(() => {
  const themes=[
    ['#42706b','#7ab59a','#e4c18c'],['#526d36','#a5b65d','#e4c78f'],
    ['#813e2b','#c47542','#edc17a'],['#713c5d','#be7690','#e6bb9d'],['#365765','#79acaa','#e5b975']
  ];
  const boards=['#a96432','#b3723b','#ad6630','#b67035','#995629','#bf7740'];
  const dark='#311a16',deep='#4e2616',oak='#925022',gold='#db9143',cream='#ffdc96';
  const rooms=['lar','sylveth','loja','mirela','savra'];
  const categories=['Assoalho','Paredes e vigas','Janelas','Tapetes','Camas','Armários','Mesas e cadeiras','Cozinha','Decoração','Luzes'];
  function scenes(){
    const {catalog}=OficinaBairros;
    return Object.fromEntries([...rooms,...catalog.map(p=>p.id)].map((id,index)=>{
      const profile=catalog[index-rooms.length];
      const house=profile?'House_'+profile.key:'House_Residential_'+index;
      const geometry=index?Mundo.interiorGeo({house}):farm();
      const things=geometry.furniture.map(p=>({...p,kind:profile&&/forge|bench|rack|barrel/.test(p.sprite)?'Equipamentos':kind(p)}));
      const names=categories.filter((name,i)=>i<4||i>=8||things.some(p=>p.kind===name));
      for(const p of things)if(!names.includes(p.kind))names.push(p.kind);
      if(profile)names.push(profile.motif);
      if(profile){
        const counts=new Map();
        for(const p of things){
          const n=(counts.get(p.kind)||0)+1;counts.set(p.kind,n);
          p.part=p.kind+' · '+n;
        }
        things.sort((a,b)=>a.y-b.y);
      }
      return [id,{room:true,profile,index,geometry,things,address:house,parts:names.map(name=>({name,children:things.filter(p=>p.part&&p.kind===name)})),
        returnTo:profile?'rua-'+id:['casa','cidade','renko','atelier','solar'][index]}];
    }));
  }
  function farm(){
    const frame={l:0,t:0,r:657,b:411};
    const items=[['bed',907,212],['cupboard',950,184],['fireplace',989,191],
      ['kitchen_counter',1040,187],['cupboard',1078,184],['cupboard',898,277],
      ['table',1041,231],['chair',1079,231],['chest_closed',1072,278]];
    return {frame,rectangles:[{...frame,id:'farm'}],walls:[],windows:[{x:164},{x:408}],
      furniture:items.map(([sprite,x,y])=>({sprite,x:(x-875)*3,y:(y-165)*3,name:sprite,room:'farm'}))};
  }
  function kind(p){
    if(p.fixture)return 'Mostruários';
    if(p.sprite==='bed')return 'Camas';
    if(p.sprite==='cupboard'||p.sprite==='chest_closed')return 'Armários';
    if(p.sprite==='fireplace')return 'Lareira';
    if(p.sprite==='kitchen_counter')return 'Cozinha';
    if(/table|chair|workbench/.test(p.sprite))return 'Mesas e cadeiras';
    return 'Decoração';
  }
  const sheets=new Map();
  function originalItem(g,p){
    if(p.fixture)return InterioresUrbanos.drawFixture(g,p.fixture,p.x,p.y);
    const fr=QuadrosMundo[p.sprite]?.[0];if(!fr)return;
    const [page,x,y,w,h]=fr;
    if(!sheets.has(page)){const img=new Image();img.src='arte/sprites-'+page+'.png';sheets.set(page,img);}
    const img=sheets.get(page);
    if(img.naturalWidth)g.drawImage(img,x,y,w,h,p.x-p.height*w/h/2,p.y-p.height,p.height*w/h,p.height);
  }
  // Ferramentas comuns ao jogo e à oficina. A câmera e a ordem dos atores ficam com o chamador.
  function artist(g,s,t,mode='montagem',disabled=new Set()){
    const {geometry:geo,index}=s,{frame:{l,r,t:top,b},windows}=geo;
    const [accent,bright,warm]=s.profile?.theme||themes[index],mid=(l+r)/2,entry=index?mid:393;
    const on=name=>mode==='montagem'&&!disabled.has(name);
    const {box,line,wood,stone,grain,shade}=ModulosCenario.brush(g);
    const moveis=globalThis.MoveisCidade?.estilo(s);
    const local=s.profile&&OficinaBairros.kit({g,box,line,wood,stone,shade,ellipse,books,lantern,glow,on,t,profile:s.profile,geo});
    function ellipse(c,x,y,w,h){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();}
    function glow(x,y,r,a){
      const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'rgba(255,188,62,'+a+')');f.addColorStop(1,'#ffad3200');box(f,x-r,y-r,2*r,2*r);
    }
    function rug(x,y,w,h,emblem=false){
      // Reserva o piso diante da soleira sem deslocar tapetes dos demais cômodos.
      if(index&&Math.abs(x-entry)<w/2+geo.threshold/2)y=Math.min(y,b-36-h/2);
      if(!emblem&&globalThis.MoveisVale?.sheet.naturalWidth){MoveisVale.sprite(g,'rug',x,y+h/2,h,w);return;}
      for(const d of [0,3,6,9])box([dark,bright,warm,accent][d/3],x-w/2+d,y-h/2+d,w-2*d,h-2*d);
      for(const side of [-1,1])for(let i=-h/2+4;i<h/2;i+=5)box(warm,x+side*w/2-3,y+i,6,2);
      for(let k=-1;k<=1;k++)for(let j=-11;j<=11;j++){
        const d=13-Math.abs(j);box(k?bright:warm,x+k*w*.25-d,y+j,2*d,1);
        if(d>5)box(accent,x+k*w*.25-d+5,y+j,2*d-10,1);
      }
      if(emblem)local?.emblem(x,y,w,h);
    }
    function pot(x,y,v=0){
      box(deep,x-7,y-13,14,14);box('#b55c2d',x-5,y-11,10,9);box(gold,x-4,y-10,3,7);
      box('#793717',x-9,y-15,18,5);box('#f5ac59',x-8,y-14,16,2);
      for(let j=0;j<12;j++){
        const a=x+Math.sin(j*2.7)*9,c=y-19-Math.cos(j*3.5)*6;
        ellipse('#263b21',a,c,6,5);ellipse(j%2?'#527232':'#64823b',a,c-2,5,3);
        if(j%3===1){ellipse(v?'#e18881':'#ffe6ab',a-1,c-4,3,3);box('#ffb62c',a-2,c-5,2,2);}
      }
    }
    function lantern(x,y){
      box(dark,x-7,y-18,14,18);box(gold,x-5,y-16,10,12);box('#fff0a5',x-3,y-14,6,9);
      box(deep,x-9,y-19,18,4);box(oak,x-4,y-23,8,4);box(deep,x-9,y-3,18,4);
      if(on('Luzes'))glow(x,y-10,55+Math.sin(t*4+x)*3,.48);
    }
    function wall(x,y,w,h){
      box(dark,x,y-h,w,h+2);box(warm,x+3,y-h+4,w-6,h-8);
      for(let i=6;i<w-7;i+=13){
        box('#6f361631',x+i,y-h+5,1,h-8);
        if(i%3===0)box('#fff7cb47',x+i+1,y-h+8,2,h-17);
      }
      if(moveis&&h>=50){
        box(moveis.painel[0],x+3,y-26,w-6,17);
        box('#fbd188',x+3,y-26,w-6,2);
        for(let i=7;i<w-6;i+=9)box('#28141955',x+i,y-24,2,10);
      }
      if(moveis?.acabamento[3]){
        g.save();g.beginPath();g.rect(x+2,y-h+4,w-4,h-9);g.clip();
        for(let j=0;j*12<h;j++)for(let k=-1;k*27<w;k++){
          const u=x+k*27+13*(j%2),v=y-h+j*12;
          box('#665049',u,v,27,12);box((j+k)%3?'#99816b':'#ae9379',u+1,v+1,26,11);
          box('#e7cca88a',u+1,v+1,25,2);box('#482e2845',u+2,v+10,24,2);
        }
        g.restore();
      }
      if(moveis&&moveis.acabamento[3]&&h>=50){
        box(moveis.painel[0],x+3,y-22,w-6,9);
        box('#f1b86e',x+3,y-22,w-6,1);
      }
      for(let j=0;j<2;j++)wood(x,y-8-j*7,w,8,j);
      wood(x-1,y-h,w+2,9);
      for(const a of [x,x+w-9])wood(a,y-h,9,h+2);
      if(moveis&&w>58){
        const n=Math.max(1,Math.round(w/112)),u=(w-9)/n;
        for(let i=0;i<=n;i++){
          const a=x+i*u;
          if(i>0&&i<n)wood(a,y-h+4,9,h-4,i);
          for(const side of [-1,1]){
            if(side===-1&&!i||side===1&&i===n)continue;
            const m=Math.min(20,h-20,u*.35),px=a+(side===1?8:1);
            line('#4c2819',px,y-h+9+m,px+m*side,y-h+8,6);
            line('#93552b',px,y-h+8+m,px+m*side,y-h+7,3);
          }
          box('#401e13',a-1,y-h,11,10);box('#ab642d',a,y-h+1,9,7);
          box('#693516',a+2,y-h+2,5,5);box('#fad483',a+3,y-h+2,3,3);
        }
        for(let j=0;j<5;j++)box('#30160526',x+2,y-h+8+j,w-4,1);
        box('#ffcd7f77',x,y-h,w,1);
        if(h>=54)for(const a of [x+5,x+w-5])
          MoveisCidade.desenhar(g,'paredes',moveis.acabamento[3]?8:9,a,y+1,21,h+2);
      }
      if(moveis){
        box('#231514',x-2,y-h-4,w+4,5);
        box('#c17a42',x,y-h-3,w,2);
        box('#f1c27a',x,y-h-3,w,1);
      }
      box('#3b1a124b',x+2,y+2,w-4,5);
    }
    function windowAt(x){
      const win=moveis?.[2]??moveis?.acabamento[0];
      if(win!=null&&MoveisCidade.desenhar(g,moveis[2]!=null?moveis[0]:'paredes',win,x,top-6,59,60)){
        if(on('Luzes')&&!s.night){
          glow(x,top-10,75,.34);
          const luz=g.createLinearGradient(0,top,0,top+72);
          luz.addColorStop(0,'#ffda8140');luz.addColorStop(1,'#ffffc500');
          g.fillStyle=luz;
          for(const d of [-16,7]){
            g.beginPath();g.moveTo(x+d,top);g.lineTo(x+d+15,top);
            g.lineTo(x+d+41,top+72);g.lineTo(x+d+21,top+72);g.fill();
          }
        }
        return;
      }
      const y=top-60;
      wood(x-34,y,68,45);box('#352419',x-30,y+3,60,39);
      for(const u of [-27,2])for(const v of [6,23]){
        box(s.night?'#283b58':'#86b8b2',x+u,y+v,25,14);box(s.night?'#46627b':'#cce2c0',x+u,y+v+7,25,7);
        line('#ffffff94',x+u+6,y+v+8,x+u+12,y+v+2,2);
      }
      for(const d of [-1,1])for(let i=0;i<39;i++){
        const a=10+Math.round(4*Math.cos(i*.13)),left=d<0?x-35:x+35-a;
        box(accent,left,y+i,a,1);box(bright,left+2,y+i,3,1);if(i===23)box(cream,left,y+i,a,3);
      }
      if(s.profile?.key==='Prison'){
        box('#162735',x-30,y+4,60,37);
        for(let u=-24;u<30;u+=10){box(dark,x+u,y+3,6,40);box('#948677',x+u,y+3,2,40);}
        stone(x-37,y+40,74,8,1);return;
      }
      if(s.profile?.key==='Temple'){
        for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
          const left=x+i*9-4,v=y+6+j*11;
          box(dark,left,v,10,12);box([bright,'#c35d38',warm][(Math.abs(i)+j)%3],left+1,v+1,8,10);
        }
      }
      wood(x-38,y+40,76,7);pot(x+19,y+40,index%2);
      if(on('Luzes')){
        g.fillStyle=s.night?'#80aff410':'#ffdf7e26';g.beginPath();g.moveTo(x-25,top);g.lineTo(x+23,top);
        g.lineTo(x+67,top+95);g.lineTo(x+8,top+95);g.fill();
      }
    }
    function floor(){
      for(const room of geo.rectangles){
        const {l:x,r:u,t:y,b:v}=room;
        g.save();g.beginPath();g.rect(x,y,u-x,v-y);g.clip();
        box(deep,x,y,u-x,v-y);
        let j=0;
        for(let a=y;a<v;a+=14,j++)for(let q=x-(j*37)%89;q<u;q+=89){
          const n=Math.abs(Math.floor(q*3+j*11))%6;
          box(boards[n],q,a,88,13);box('#ffd39866',q+1,a,86,1);box('#4e260e66',q,a+11,88,2);
          for(let k=0;k<4;k++)box(k%2?'#fcb75c50':'#59290d35',q+3+(k*19+n*5)%52,a+3+k*2,16+(k*n)%15,1);
          box(deep,q+3,a+6,1,2);
        }
        local?.surface(room);
        if(moveis){
          const light=g.createRadialGradient((x+u)/2,y+(v-y)*.6,0,(x+u)/2,y+(v-y)*.6,(u-x)*.57);
          light.addColorStop(0,'#ffe39214');light.addColorStop(1,'#31191149');
          box(light,x,y,u-x,v-y);
          for(const a of [x+5,u-9])for(let j=y+9;j<v-6;j+=11){
            box('#28110e5c',a,j,4,4);box('#fac07888',a+1,j,2,2);
          }
          for(let j=0;j<14;j++){
            box('#28120e0c',x+j,y,1,v-y);box('#28120e0c',u-j-1,y,1,v-y);
            box('#2b180d10',x,v-j-1,u-x,1);
          }
        }
        const shadow=g.createLinearGradient(0,y,0,y+32);shadow.addColorStop(0,'#28140ec4');shadow.addColorStop(1,'#3a1c1000');
        box(shadow,x,y,u-x,32);g.restore();
        if(on('Tapetes')&&index){
          if(local)local.mat(room,(x,y,w,h)=>rug(x,y,w,h,true),s.things);
          if(/bedroom|guest_/.test(room.id)){
            // Em quartos rasos, o tapete fica entre os apoios e acima da divisória.
            const alta=v-y>=200,base=alta?Math.min(116,v-y-99):51;
            const camas=geo.furniture.filter(p=>p.room===room.id&&(p.sprite==='bed'||p.acervo==='cot')).sort((a,b)=>a.x-b.x);
            const left=!alta&&camas.length?camas[0].x+72:x+15;
            const right=!alta&&camas.length>1?camas[1].x-40:u-15;
            const w=Math.floor(Math.min(126,(u-x)*.34,right-left)),h=Math.round(Math.min(alta?58:44,w*.57));
            const cx=Math.max(left+w/2,Math.min(right-w/2,(x+u)/2));
            if(w>=48&&globalThis.MoveisVale?.decor?.naturalWidth){
              g.save();g.translate(Math.round(cx),Math.round(y+base+h/2));
              MoveisVale.tapete(g,w,h);g.restore();
            }else if(w>=48)rug(cx,y+base,w,h);
          }
          if(!local&&/visiting|shop/.test(room.id))rug((x+u)/2,v-63,150,76);
        }
      }
    }
    function books(x,y,n){
      for(let i=0;i<n;i++){
        const h=12+i*7%8;
        box(dark,x+i*6,y-h,6,h);box([accent,'#923e22','#537279','#b87626'][i%4],x+i*6+1,y-h+1,4,h-2);
        box(cream,x+i*6+1,y-5,4,1);
      }
    }
    function fabric(x,y,n){
      for(let i=0;i<n;i++){
        const c=[accent,'#9d4329','#578c85','#c99542','#685288'][i%5],u=x+i*9,v=y-16-i*7%10;
        box(dark,u,v,10,y-v);box(c,u+1,v+1,8,y-v-2);
        box('#fff4d144',u+2,v+1,2,y-v-3);box(cream,u+1,y-7,8,3);
        ellipse(dark,u+5,v,5,3);ellipse('#ebcb88',u+5,v,4,2);ellipse(deep,u+5,v,2,1);
      }
    }
    function display(f){
      if(f.type==='dress'){
        wood(-18,-6,36,7);wood(-3,-63,7,59);ellipse(gold,0,-63,5,5);
        for(let i=0;i<47;i++){
          const w=i<17?14-Math.round(i*.39):8+Math.round((i-17)*.48);
          box(dark,-w-1,i-58,w*2+2,1);box(accent,-w,i-58,2*w,1);
          for(const x of [-.75,-.32,.23,.7])box(bright,x*w,i-58,2,1);
          if([17,18,42,45].includes(i))box(cream,-w,i-58,w*2,1);
        }
        line(warm,-9,-58,0,-50,2);line(warm,0,-50,8,-58,2);box(gold,-2,-43,5,6);
        return;
      }
      InterioresUrbanos.drawFixture(g,f,0,0);
      const x=-f.width/2,y=-f.height;
      if(f.type==='counter'){
        wood(x,-9,f.width,8);lantern(x+13,y+4);
        box(deep,-14,y-7,32,14);box('#ffe4ab',-12,y-6,28,10);box(oak,0,y-6,1,10);
        for(let j=0;j<3;j++)box('#be8352',-10,y-5+3*j,8,1);
        if(index===3)fabric(-x-28,y+3,3);
      }else if(f.type==='stall'){
        wood(x,-6,f.width,7);
        if(index===2&&f.stock!==1){
          for(let j=0;j<4;j++){
            const u=x+9+j*14;
            if(f.stock===2){
              ellipse(dark,u,y,8,7);ellipse(j%2?'#a73923':'#d98a23',u,y-1,7,6);
              box('#70933a',u,y-9,6,3);box(cream,u-4,y-4,3,2);
            }else{wood(u-6,y-11,13,16,j);box(cream,u-1,y-11,3,16);box(gold,u-6,y-6,13,3);}
          }
          return;
        }
        for(let i=0;i<5;i++){
          const u=x+6+i*(f.width-12)/4;
          box(deep,u-4,y-7,9,10);box(i%2?'#398573':'#bb6432',u-3,y-6,7,8);
          box('#fad28a',u-2,y-9,5,4);box(cream,u-2,y-3,4,3);
        }
      }else if(index===2&&f.type==='stores'){
        for(const x of [-27,0]){
          wood(x,-83,26,20);box(deep,x+3,-81,20,15);
          line(gold,x+3,-81,x+22,-66,3);line(gold,x+3,-66,x+22,-81,3);
          box(cream,x+9,-78,8,5);
        }
        fabric(-20,-81,3);
      }
    }
    function embroidery(x,y){
      wood(x-24,y-34,48,6);
      for(let j=-18;j<=18;j++){
        const h=34-Math.floor(Math.abs(j)*.6);
        box(dark,x+j,y-28,1,h+2);box(Math.abs(j)>15?warm:accent,x+j,y-28,1,h);
      }
      for(let j=-8;j<=8;j++){
        const w=9-Math.abs(j);
        box(cream,x-w,y-14+j,w*2,1);
        if(w>3)box(bright,x-w+3,y-14+j,w*2-6,1);
      }
      box(gold,x-2,y+5,4,5);
    }
    function details(){
      if(index){
        if(local){
          const candidates=[mid,mid-70,mid+70,l+110,r-110];
          const x=candidates.find(x=>windows.every(w=>Math.abs(w.x-x)>65));
          g.save();moveis?.projecao?.parede(g,top);
          if(x&&on(s.profile.motif))local.banner(x,top-65);
          g.restore();
        }else embroidery(mid-26,top-28);
      }else{
        wood(24,-60,94,46);box('#4b3120',29,-55,84,35);
        for(let j=0;j<3;j++){
          const x=35+25*j,y=-50+j%2*4;
          box('#ce954e',x,y,21,25);box('#fae5ad',x+1,y+1,19,22);
          for(let k=0;k<3;k++)box('#b4814f',x+4,y+7+k*4,12-k,2);
          box('#97361b',x+8,y,4,4);
        }
        embroidery(491,-30);pot(62,302);
        wood(15,377,79,10);books(21,377,7);pot(82,377,1);
      }
    }
    function furnishing(p){
      if(globalThis.PecasInteriores?.draw(g,s.address,p,t))return;
      if(globalThis.MoveisVale?.interior(g,moveis?MoveisCidade.sentido(geo,p):p,on('Luzes')))return;
      if(moveis&&MoveisCidade.item(g,moveis,p,t,on('Luzes')))return;
      let {x,y,sprite:key,name}=p;
      // O fogão do Solar fica sob o acesso ao quarto. Seguir o gabarito do
      // próprio móvel mantém a folha da porta e o indicador acima da chaminé.
      const scale=name==='stove'?p.height/80:index?1:1.42;
      g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
      const shadow=(w,h=10)=>shade(0,-h/2,w,h);
      if(local?.custom(p)){g.restore();return;}
      if(p.fixture){
        shadow(p.fixture.width);display(p.fixture);
      }else if(key==='bed'){
        shadow(82,14);wood(-35,-80,70,82);wood(-37,-87,74,24);wood(-39,-88,78,7);
        box('#f8d692',-31,-69,62,60);box('#fff0c8',-29,-67,58,24);
        for(const a of [-25,2]){box('#c78c58',a,-65,24,15);box('#fff5d7',a+1,-65,22,12);}
        box(accent,-33,-48,66,39);
        for(let j=0;j<3;j++)for(let i=0;i<5;i++){
          const u=-30+i*12,v=-45+j*11;
          box((j+i)%2?bright:accent,u,v,11,10);
          for(let k=-3;k<=3;k++)box(warm,u+2+Math.abs(k),v+5+k,7-2*Math.abs(k),1);
        }
        box('#fff0c9',-33,-49,66,5);wood(-35,-12,70,11);
        for(const a of [-37,30]){wood(a,-22,8,24);wood(a-1,-22,10,7);}
      }else if(key==='cupboard'){
        shadow(66);wood(-29,-72,58,73);wood(-32,-75,64,9);
        box('#351c14',-24,-65,48,43);books(-21,-45,7);
        wood(-26,-45,52,6);books(-21,-23,4);box('#bb693c',8,-35,11,12);box(cream,9,-37,9,4);
        for(const a of [-26,1]){wood(a,-22,25,20);box(cream,a+10,-14,5,4);}
        if(name.includes('pantry'))pot(-9,-74);
      }else if(key==='kitchen_counter'){
        shadow(107);wood(-49,-43,98,42);wood(-52,-50,104,14);
        for(let i=-46;i<44;i+=31){wood(i,-35,30,32);box(cream,i+12,-30,6,3);}
        ellipse(dark,-15,-44,17,6);ellipse('#9da799',-15,-45,14,4);ellipse('#447e83',-15,-45,11,3);
        pot(34,-46);box(dark,-18,-61,4,14);box('#c39954',-16,-62,8,4);
      }else if(key==='fireplace'){
        shadow(88);
        for(let j=0;j<8;j++)for(let i=0;i<5;i++)stone(-39+i*16,-80+j*10,17,11,i+j);
        wood(-44,-74,88,9);ellipse(dark,0,-32,25,20);box(dark,-25,-32,50,29);
        for(let x=-18;x<=18;x++){
          const h=(1-Math.abs(x)/19)*(31+9*Math.sin(t*8+x*.52));
          for(const [f,c] of [[1,'#e94413'],[.73,'#ff9b22'],[.4,'#fff3a4']])box(c,x,-8-h*f,1,h*f+1);
        }
        stone(-40,-7,81,9,1);if(on('Luzes'))glow(0,-25,99,.56);
      }else if(key==='chair'){
        shadow(28);for(const a of [-11,6])wood(a,-37,6,37);
        wood(-13,-36,26,9);wood(-14,-21,28,13);box(accent,-11,-19,22,7);
      }else if(key==='room_lamp'){wood(-12,-22,24,22);lantern(0,-23);}
      else if(key==='table'||key==='workbench'){
        const a=name.startsWith('meal')?27:33;
        shadow(a*2+10);for(const x of [-a+2,a-10])wood(x,-23,8,24);
        for(let j=0;j<4;j++)wood(-a,-48+j*8,a*2,10,j);
        box(accent,-11,-47,22,34);box(warm,-11,-18,22,2);
        if(local&&name!=='meal_table')local.tabletop(p);
        else if(name==='visiting_table'&&index===4){
          ellipse(dark,0,-31,14,7);ellipse('#a5a297',0,-33,12,6);ellipse('#678636',0,-34,9,4);
          line(cream,3,-34,14,-47,4);pot(-18,-33,1);
        }
        else if(name.includes('seed')){
          wood(-29,-43,36,17);box(deep,-26,-40,30,10);
          for(const u of [-21,-12,-3]){
            line('#71943b',u,-33,u,-45,2);ellipse('#a5be65',u-3,-43,5,3);ellipse('#63862f',u+4,-46,5,3);
          }
          pot(19,-32,1);
        }
        else if(key==='workbench'){
          box('#312a28',-19,-34,38,5);box('#30312e',6,-57,10,24);
          box('#262423',-13,-59,27,9);box('#382924',-15,-56,6,12);
          box('#f3c88b',-13,-45,2,10);ellipse(dark,16,-50,7,8);ellipse(gold,16,-50,5,6);
          box('#9d4f3b',-22,-35,22,10);
        }else if(name.includes('cutting')){fabric(-24,-27,3);box('#f1cd87',8,-40,18,14);}
        else{ellipse(cream,-8,-30,12,6);ellipse('#ad5228',-8,-31,8,4);box('#efe0b2',12,-41,8,10);}
      }else if(name==='decor_dried_herbs'){
        for(const u of [-23,16])wood(u,-53,7,54);
        wood(-27,-58,54,8);
        for(const u of [-15,0,15]){
          box(gold,u-1,-53,3,10);
          for(let j=-2;j<=2;j++){
            const d=-23+Math.abs(j)*4;
            line('#40592c',u,-44,u+j*3,d,3);line('#9fb04d',u,-40,u+j*3,d,1);
            ellipse(u?'#bd86a8':'#e0ac53',u+j*3,d,2,4);
          }
        }
      }else if(name==='decor_seed_labels'){
        wood(-24,-17,48,17);box(deep,-21,-16,42,9);
        for(const u of [-14,0,14]){
          box(gold,u,-28,2,17);box(cream,u-5,-33,12,9);box('#67934b',u-3,-30,7,3);
        }
      }else if(name.includes('herb')||name.includes('seed')){pot(-9,-1);pot(9,-4,1);}
      else{
        shadow(52);wood(-24,-31,48,32);wood(-26,-35,52,14);
        for(const u of [-17,13])box('#3d3431',u,-34,4,33);
        box(cream,-4,-24,8,8);box(deep,-1,-21,3,4);
        if(name.includes('fabric')){
          fabric(-18,-34,4);
          for(let j=0;j<3;j++){box([accent,bright,cream][j],-13,-19+j*4,25,3);}
        }
      }
      local?.stock(p);
      g.restore();
    }
    // Vista frontal elevada. O coroamento contínuo indica a espessura da
    // divisória. Os objetos da casa ficam nas paredes do fundo ou nos móveis.
    function divisoria(w){
      const x=Math.round(w.x1),y=Math.round(w.y),largura=Math.round(w.x2)-x;
      const h=w.privateWall?54:40,topo=y-h;
      const alvenaria=moveis?.acabamento[3]||w.stone;
      const cor=moveis?.painel[0]||accent;
      box('#2918214f',x,y+1,largura,4);
      box('#301c1b',x,topo,largura,h+1);
      if(largura<8)return;
      const fim=x+largura-2;
      // Argamassa e pedra em juntas desencontradas, ou reboco com textura fina.
      box(alvenaria?'#65534a':warm,x+2,topo+6,largura-4,h-10);
      if(alvenaria){
        for(let k=0;topo+7+k*11<y-6;k++){
          const v=topo+7+k*11;
          for(let a=x+2-(k%2)*12;a<fim;a+=25){
            const u=Math.max(a,x+2),span=Math.min(a+24,fim)-u;
            if(span<2)continue;
            box((a+k)%3?'#9d8672':'#b0997d',u,v,span,10);
            box('#dfcda28c',u,v,span,1);
            box('#3e272a66',u,v+8,span,2);
          }
        }
      }else{
        for(let a=x+4;a<fim-4;a+=7){
          const v=topo+11+((a*67+y*23)%10);
          box('#8c4b292a',a,v,2+(a%3),1);
          box('#ffefb747',a+1,v+1,2,1);
        }
        const lambril=y-(w.privateWall?20:15);
        box('#4b271a',x+1,lambril,largura-2,y-lambril-2);
        box(cor,x+2,lambril+2,largura-4,y-lambril-5);
        for(let a=x+5;a<fim-1;a+=12){
          box('#28131c66',a,lambril+2,1,y-lambril-6);
          box('#ffdfa13d',a+1,lambril+2,1,y-lambril-6);
        }
        box('#bc7845',x+2,lambril,largura-4,1);
      }
      box('#4c28194d',x+2,topo+7,largura-4,4);
      box('#42271c',x+1,y-5,largura-2,5);
      box('#a66236',x+2,y-5,largura-4,2);
      const n=Math.max(1,Math.round(largura/144));
      for(let j=0;j<=n;j++){
        const a=x+Math.round((largura-8)*j/n);
        box('#3b231d',a,topo+6,8,h-5);
        box('#89502d',a+1,topo+7,5,h-8);
        box('#c68044',a+1,topo+7,1,h-8);
        box('#593321',a+4,topo+12,1,9);
        box('#ce9458',a+2,y-6,2,2);
      }
      box('#241818',x,topo,largura,8);
      box('#88502e',x+1,topo+1,largura-2,5);
      box('#c38951',x+1,topo+1,largura-2,3);
      box('#efbb7b',x+2,topo+1,largura-4,1);
      for(let a=x+15;a<fim-12;a+=23)box('#75402366',a,topo+3,10,1);
    }
    function divider(w){
      if(w.top!=null){
        const x=w.x1-2,y=w.top-13,h=w.y-w.top;
        const pedra=moveis?.acabamento[3]||w.stone;
        box('#271815',x-1,y,15,h+2);
        box(pedra?'#706055':'#7e4325',x+1,y,11,h);
        box(pedra?'#baab8b':'#c78243',x+2,y+1,8,h-1);
        box(pedra?'#e1d1ae':'#eaae62',x+2,y+1,2,h-1);
        box('#381c1766',x+14,y+13,4,h);
        if(!geo.walls.some(q=>q.x1===w.x1&&q.top===w.y)){
          wood(x-1,y+h,15,14);box('#ffce7b',x+2,y+h+1,8,2);
        }
      }
      else divisoria(w);
      if(local&&on(s.profile.motif))local.partition(w);
    }
    function backdrop(split){
      if(on('Assoalho'))floor();
      if(on('Tapetes')&&!index){rug(99,163,133,60);rug(502,188,178,85);rug(393,351,104,58);rug(315,227,150,95);}
      if(on('Paredes e vigas')){
        g.save();moveis?.projecao?.parede(g,top);
        wall(l-9,top,r-l+18,moveis?82:70);
        g.restore();
        for(const x of [l-12,r]){
          wood(x,moveis?top:top-71,13,b-top+(moveis?13:84));
          if(moveis){
            box('#261518',x-2,top,3,b-top+13);
            box('#dfa25c',x+3,top,2,b-top+9);
            for(let y=top;y<b;y+=86)wood(x-2,y,17,8);
          }
        }
        const half=split&&index?geo.threshold/2:38;
        wood(l,b,entry-l-half,13);wood(entry+half,b,r-entry-half,13);
        if(split&&index){
          // Tapete rente ao piso, dentro do alcance de Voltar à rua.
          const w=Math.round(half)+6;
          box('#24151077',entry-w-2,b-26,2*w+4,29);
          box(dark,entry-w,b-27,w*2,26);
          box(bright,entry-w+1,b-26,w*2-2,23);
          box(accent,entry-w+3,b-25,w*2-6,21);
          for(let i=-w+5;i<w-4;i+=5)box(warm,entry+i,b-23,2,1);
          for(let i=-5;i<=5;i++)box(bright,entry+i,b-12-Math.abs(i),1,3);
          for(let j=0;j<3;j++){
            const span=half+2+j*2;
            box('#37241b',entry-span,b+j*5,span*2,6);
            box('#94704a',entry-span+1,b+j*5,span*2-2,4);
            box('#e5c18b',entry-span+1,b+j*5,span*2-2,1);
          }
          for(const u of [-half-6,half])wood(entry+u,b-9,6,22);
        }else if(local){
          for(let i=0;i<3;i++)wood(entry-half-1,b-10+8*i,half*2+2,9,i);
          for(const u of [-half-6,half])wood(entry+u,b-11,6,24);
        }
        g.save();moveis?.projecao?.parede(g,top);
        for(const x of [l+18,r-18]){
        if(moveis&&MoveisCidade.desenhar(g,'domestico',8,x,top-14,27,39)){
          if(on('Luzes'))glow(x,top-38,56,.46);
        }else lantern(x,top-23);
      }
        g.restore();
        if(!split)for(const w of geo.walls)divider(w);
      }
      g.save();moveis?.projecao?.parede(g,top);
      if(on('Janelas'))for(const win of windows)windowAt(win.x);
      if(moveis&&on('Decoração')){
        for(const side of [-1,1]){
          const icon=moveis.painel[side<0?1:2];
          if(icon==null)continue;
          const center=mid+side*(r-l)*.25;
          const pos=[0,48,-48,88,-88].map(d=>center+d).find(x=>
            x>l+66&&x<r-66&&Math.abs(x-mid)>119&&windows.every(win=>Math.abs(win.x-x)>64)
            &&geo.furniture.every(p=>p.y>top+51||Math.abs(p.x-x)>53));
          if(pos!=null)MoveisCidade.desenhar(g,'paredes',icon,pos,top-18,57,48);
        }
      }
      g.restore();
      if(on('Decoração')){
        if(!index)for(const x of [l+20,r-20])pot(x,b-15,index%2);
        details();
      }
    }
    function finish(){
      if(on('Luzes')){
        if(s.night)box('#16163347',l-12,top-70,r-l+25,b-top+84);
        const v=g.createRadialGradient(mid,(top+b)/2,80,mid,(top+b)/2,(r-l)*.65);
        v.addColorStop(0,'#eac15b03');v.addColorStop(1,'#1e0e1544');box(v,l-12,top-70,r-l+25,b-top+84);
      }
    }
    return {backdrop,finish,furnishing,partition:divider};
  }
  function paint(g,map,state,s,mode,disabled,hero,t){
    const {geometry:geo,index}=s,{frame:{l,r,t:top,b},windows}=geo;
    const [accent,bright,warm]=s.profile?.theme||themes[index],mid=(l+r)/2,entry=index?mid:393;
    const on=name=>mode==='montagem'&&!disabled.has(name);
    g.save();g.resetTransform();g.imageSmoothingEnabled=false;
    g.fillStyle='#141b1b';g.fillRect(0,0,1200,534);
    const iso=mode==='original'?null:globalThis.ProjecaoInteriores?.planta(geo);
    const z=iso?Math.min(1120/iso.largura,500/(iso.altura+92)):Math.min(1.13,500/(b-top+84));
    g.translate(600,267);g.scale(z,z);g.translate(-mid,-(top+b-57)/2);
    const {shade}=ModulosCenario.brush(g);
    if(mode==='original'){
      const ref={...state,scene:index?'interior':'farm',house:s.address,x:1006/1500,y:275/1000,
        village:{...state.village,homesBuilt:['kitchen','pantry'],farmHouseDoor:true}};
      if(map.width!==1536){map.width=1536;map.height=1024;}
      if(index){
        Mundo.localMap(map,ref);g.drawImage(map,0,0);
        for(const w of geo.walls)InterioresUrbanos.wall(g,w);
        for(const p of s.things)originalItem(g,p);
      }else{
        Mundo.farmMap(map,ref,new Set());
        g.drawImage(map,875*1.024,143*1.024,219*1.024,160*1.024,0,-66,657,480);
      }
    }else{
      const art=artist(g,s,t,mode,disabled);
      iso?.piso(g);
      art.backdrop(!!iso);
      const parts=iso?[...s.things,...geo.walls].sort((a,b)=>a.y-b.y):s.things;
      for(const p of parts){
        g.save();
        if(p.x1!=null){
          if(p.top==null)iso.parede(g,p.y);
          if(on('Paredes e vigas'))art.partition(p);
        }else if(on(p.kind)&&on(p.part)){
          iso?.emPe(g,p.x,p.y);art.furnishing(p);
        }
        g.restore();
      }
      art.finish();
    }
    if(mode!=='base'){
      iso?.emPe(g,entry,b-35);
      shade(entry,b-39,30,8);PersonagemAnimado.draw(g,hero,entry,b-35,index?52:74,{key:'idle/down',dir:'down',frame:0,lean:0,lift:0,bend:0,turn:0});
    }
    g.restore();
  }
  function runtime(address,geometry){
    if(address==='farmhouse')return {index:0,geometry:farm()};
    const profile=OficinaBairros.catalog.find(p=>'House_'+p.key===address);
    const index=profile?rooms.length+OficinaBairros.catalog.indexOf(profile):Number(address.slice('House_Residential_'.length));
    return {index,profile,address,geometry,things:geometry.furniture};
  }
  globalThis.OficinaInteriores={scenes,paint,artist,runtime};
})();
