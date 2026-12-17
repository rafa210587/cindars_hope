// Um endereço por planta. As cores são de tecido, fio de contraste e reboco.
(()=>{
  const catalog=[
    ['AlchemyLab','alquimia','Laboratório de alquimia','533866 a487bf e0bd91','lab','Frascos'],
    ['AnimalYard','curral-interno','Curral da cidade','63632f adad54 e6b579','support','Feno'],
    ['Archive','arquivo','Arquivo de Thalindra','355567 79a69f dcbf96','research','Pergaminhos'],
    ['Bakery','padaria','Padaria','993e2a e48549 f5cd87','bakery','Pães'],
    ['Blacksmith','ferraria','Ferraria','663329 d07839 b3977c','forge','Minério'],
    ['CarvalhoTorto','carvalho','Carvalho Torto','365031 93a64b dcb06d','visiting','Carvalho'],
    ['Chamber','camara','Câmara do conselho','662638 d19b45 eac88a','council','Brasão'],
    ['Dagna','dagna','Casa de Dagna','42546c 72bfc5 cba47a','visiting','Cristais'],
    ['Fishery','peixaria','Peixaria','205861 62aca9 cbb792','workfront','Peixes'],
    ['GateKeeper','guarda','Posto da guarda','313f5b 769cb1 c8aa86','visiting','Mapa'],
    ['Inn','estalagem','Estalagem Panela-Funda','863832 dd924d edbc7a','salon','Canecas'],
    ['Manor','mansao','Solar','533359 b98199 edd1a1','study','Livros'],
    ['MarketHall','mercado','Mercado coberto','206454 c9a23e e6b575','display','Frutas'],
    ['Pip','pip','Casa de Pip','3d5978 d98850 eac192','sorting','Cartas'],
    ['Prison','prisao','Prisão','454952 8c9a9b a7a195','corridor','Chaves'],
    ['Registry','cartorio','Cartório','593931 c49c5d dfc08f','reception','Selos'],
    ['Tannery','curtume','Curtume','793d28 c48c58 dbac75','tannery','Couro'],
    ['Temple','templo','Templo da Fonte','234d69 6ebdc2 f0d69c','nave','Velas'],
    ['Tovin','tovin','Casa de Tovin','3f6046 aabc74 eace92','office','Licenças'],
    ['Workshop','oficina','Oficina','714325 d7a345 e1af72','workshop','Tábuas']
  ].map(([key,id,label,colors,room,motif])=>({key,id,label,room,motif,theme:colors.split(' ').map(c=>'#'+c)}));

  const fixtures={fishBench:'Bancada de peixes',fishCrates:'Cestos',fishRack:'Suporte de pesca',fishScale:'Balança',
    letterTable:'Mesa de triagem',travelBags:'Malas',pipBench:'Banco',innTable:'Mesa da estalagem',pew:'Banco da nave',
    shrine:'Nicho',oven:'Forno',breadShelf:'Expositor de pães',dough:'Masseira',stores:'Estoque',documents:'Estante de documentos',
    tub:'Banheira',screen:'Biombo',altar:'Altar',board:'Quadro',bars:'Grade',towels:'Toalhas',counter:'Balcão'};
  const furniture={bed:'Cama',cupboard:'Armário',chest_closed:'Baú',chair:'Cadeira',armchair:'Sofá',table:'Mesa',
    kitchen_counter:'Pia',room_lamp:'Luminária',fireplace:'Lareira',workbench:'Bancada',barrel_keyart_v4:'Cuba',
    tool_rack_keyart_v4:'Suporte',crate:'Caixa',bench:'Banco',forge:'Forja'};
  const special={Station_Alchemy:'Caldeirão',anvil:'Bigorna',hide_rack:'Cavalete de couro',Station_Carpentry:'Bancada de carpintaria',
    meal_table:'Mesa de refeições',decor_saws:'Serras',reagent_cabinet:'Reagentes',council_table:'Mesa do conselho',Station_CookingStation:'Fogão'};
  function label(p){
    if(p.name==='meal_table'&&p.room!=='domestic')return 'Mesa de trabalho';
    return special[p.name]||fixtures[p.fixture?.type]||furniture[p.sprite]||p.kind;
  }

  // Pivô da fechadura no batente direito. A folha permanece travada.
  function trinco(g,x,y,toque=0){
    g.save();g.translate(Math.round(x)+10,Math.round(y)-25);
    const rect=(c,u,v,w,h)=>{g.fillStyle=c;g.fillRect(u,v,w,h)};
    rect('#191a20',-8,-6,17,13);rect('#796753',-7,-5,15,11);
    rect('#ccaa6d',-7,-5,15,1);rect('#443829',-6,-3,13,8);
    g.translate(Math.round(2*toque),0);
    rect('#251a14',-5,-4,10,10);rect('#b37b34',-4,-3,8,8);
    rect('#ffda81',-4,-3,8,2);rect('#e8ad4a',-3,-1,6,5);
    rect('#281e1a',-2,-1,4,3);rect('#281e1a',-1,2,2,2);
    g.restore();
  }
  function kit({g,box,line,wood,stone,shade,ellipse,books,lantern,glow,on,t,profile,geo}){
    const {motif,theme:[a,b,c],key}=profile;
    const ink='#301c18',gold='#efaf48',paper='#ffe5a7',iron='#514b49';
    const oval=(x,y,w,h,color)=>{ellipse(ink,x,y,w,h);ellipse(color,x,y-1,w-1,h-1);ellipse('#ffefb260',x-w*.25,y-h*.5,w*.4,h*.23);};
    function page(x,y,seal=false){
      box(ink,x-9,y-14,19,15);box(paper,x-8,y-13,17,13);
      for(let i=0;i<3;i++)box('#ad8052',x-6,y-11+i*3,11-i*2,1);
      if(seal)oval(x+5,y-3,4,4,'#ab3324');
    }
    function icon(type,x,y){
      g.save();g.translate(x,y);
      switch(type){
        case 'Frascos':
          for(const i of [-1,0,1]){
            const u=i*10,v=i?-5:-10;
            box(ink,u-3,v-11,7,12);box('#bcdfba',u-2,v-9,4,8);box(gold,u-2,v-12,5,3);
            oval(u,v,6,6,['#51beac','#b67ac8','#f17b56'][i+1]);box(paper,u-3,v-3,2,3);
          }break;
        case 'Feno':case 'Tábuas':
          for(let j=0;j<3;j++){
            if(type==='Tábuas')wood(-17+j*2,-6-j*5,30,6,j);
            else for(let i=0;i<9;i++)line(['#9c541d','#e3a63c','#faca5b'][j],-15,-j*5-i,15,-j*5-i+(i%4),2);
          }
          for(const u of [-10,8])box('#563824',u,-17,3,17);break;
        case 'Pergaminhos':case 'Licenças':case 'Selos':case 'Cartas':
          if(type==='Pergaminhos'){
            for(let i=0;i<3;i++){let v=-4-i*5;box(ink,-13,v-4,26,8);box(paper,-12,v-3,24,6);box('#a34226',-2,v-3,4,6);oval(12,v,4,4,c);}
          }else if(type==='Cartas'){
            box(ink,-13,-17,27,18);box(paper,-12,-16,25,16);
            for(const d of [-1,1])line('#ad7540',d*12,-15,0,-6,2);oval(0,-7,4,4,'#ae3620');
          }else{page(-6,0,true);if(type==='Selos'){wood(6,-5,11,5);oval(11,-10,5,7,'#b53b1e');}else page(6,-4,true);}
          break;
        case 'Pães':for(let i=-1;i<=1;i++){oval(i*10,-5-(i?0:7),9,6,'#d37a26');for(let j=-3;j<=3;j+=3)line(paper,i*10+j-1,i?-8:-15,i*10+j,i?-5:-12,1);}break;
        case 'Minério':case 'Cristais':
          for(const i of [-1,1,0]){
            let h=i?12:20,u=i*10;
            for(let j=0;j<h;j++){let w=Math.min(6,j+1);box(ink,u-w-1,j-h+1,2*w+2,1);box(type==='Minério'?'#787473':'#3496ac',u-w,j-h+1,2*w,1);box(type==='Minério'?'#aaa8a0':'#a0f0dd',u-w,j-h+1,w*.7,1);}
          }break;
        case 'Carvalho':
          wood(-3,-18,7,19);for(let i=-1;i<=1;i++)oval(9*i,i?-12:-19,9,8,i?'#597738':'#8ca839');break;
        case 'Brasão':
          for(let j=0;j<24;j++){let w=Math.min(13,24-j);box(gold,-w,j-24,w*2,1);if(w>2)box(a,2-w,j-24,2*w-4,1);}
          for(let i=-1;i<=1;i++)box(paper,i*5-2,-17+(i?3:0),4,8);break;
        case 'Peixes':
          for(let j=-5;j<=5;j++)box('#83aca7',-17,-6+j,7-Math.abs(j),1);
          oval(2,-6,13,6,'#699da6');box(ink,9,-9,2,2);line(paper,-5,-5,7,-5,1);break;
        case 'Mapa':page(-7,0);page(7,0);line('#658763',-12,-3,8,-12,3);box('#ab3121',5,-10,4,4);break;
        case 'Canecas':for(const u of [-9,7]){oval(u+6,-7,5,5,gold);wood(u-5,-13,11,14);box(gold,u-4,-5,9,2);oval(u,-13,6,3,paper);}break;
        case 'Livros':books(-14,0,5);break;
        case 'Frutas':for(let i=0;i<6;i++){const u=i%3*9-9,v=i<3?-11:-4;oval(u,v,6,6,['#c6341d','#f39c20','#8fa52a'][i%3]);box('#537026',u,v-7,4,3);}break;
        case 'Chaves':for(const u of [-8,4]){oval(u,-16,5,5,gold);ellipse(ink,u,-16,2,2);box(gold,u-1,-12,3,12);box(gold,u,-5,6,3);}break;
        case 'Couro':for(let i=0;i<20;i++){const w=Math.round(13-4*Math.sin(i*.18));box(ink,-w-1,i-20,2*w+2,1);box('#bc6936',-w,i-20,w*2,1);box('#e49c5a',1-w,i-20,2,1);}break;
        case 'Velas':for(const u of [-10,0,10]){const h=u?10:16;box(gold,u-3,-h,6,h);box(paper,u-2,-h,3,h);ellipse('#ff9929',u,-h-3,3,4);ellipse('#ffffb7',u,-h-3,2,2);if(on('Luzes'))glow(u,-h,28,.32);}break;
      }
      g.restore();
    }
    // Marchetaria ou mosaico na borda da sala de trabalho, deixando livres os vãos.
    function trim(room){
      if(room.id!==profile.room||key==='Prison')return;
      const {l,r,t,b:bottom}=room;
      g.save();g.globalAlpha*=.53;
      for(const x of [l+10,r-19]){
        box(ink,x,t+10,9,bottom-t-21);box(a,x+1,t+11,7,bottom-t-23);
        for(let y=t+16;y<bottom-17;y+=17){
          box(b,x+3,y-3,3,7);box(c,x+2,y-1,5,3);
        }
      }
      g.restore();
    }
    function surface(room){
      const masonry=/^(Archive|Chamber|Registry|Tovin)$/.test(key)&&/^(reception|office|archive|research|council)$/.test(room.id);
      if(!masonry&&!/^(washroom|forge|bath|cell_\d+|workfront|millwork|lab|tannery|nave|vestibule|kitchen|bakery)$/.test(room.id)&&key!=='Prison'){
        box(['#63291b29','#ffb13212','#42233724','#5a1d0730'][key.length%4],room.l,room.t,room.r-room.l,room.b-room.t);
        trim(room);return;
      }
      const colors=masonry?['#a18c76','#b09a81']:key==='Temple'?['#b19270','#c7aa82']:key==='Fishery'||room.id==='bath'?['#658581','#77948b']:['#79655a','#897368'];
      for(let y=room.t,j=0;y<room.b;y+=21,j++)for(let x=room.l-j%2*18,i=0;x<room.r;x+=36,i++){
        box('#514036',x,y,36,21);box(colors[(i*3+j*7)%5<2?1:0],x+1,y+1,35,20);
        box('#ffe3b638',x+2,y+1,33,2);box('#46292433',x+3,y+18,33,3);
        box('#38232329',x+5+(i+j)%8,y+6,7,2);
      }
      trim(room);
    }
    // Bordado central e filetes dos tapetes. As camas conservam o padrão da colcha.
    function emblem(x,y,w,h){
      if(!on(motif))return;
      for(const v of [y-h/2+10,y+h/2-12]){
        for(let u=x-w/2+13;u<x+w/2-13;u+=8)box(b,u,v,4,2);
      }
    }
    function banner(x,y){
      if(key==='Chamber'){
        wood(x-45,y,90,48);box(ink,x-40,y+4,80,40);box(paper,x-39,y+5,78,38);
        for(const [u,v,w] of [[-14,20,17],[3,21,14],[15,28,13],[-10,32,11]])ellipse('#92a06a',x+u,y+v,w,8);
        line('#599b9f',x-2,y+6,x-8,y+26,3);line('#599b9f',x-8,y+26,x-25,y+42,3);
        for(const [u,v] of [[-19,14],[13,29],[5,16]])oval(x+u,y+v,3,3,'#9d3322');
        return;
      }
      wood(x-24,y,48,6);
      for(let i=-19;i<=19;i++){
        const h=40-Math.abs(i)*.48;
        box(ink,x+i,y+5,1,h+2);box(Math.abs(i)>16?b:a,x+i,y+5,1,h);
        box(gold,x+i,y+h+1,1,2);
      }
      icon(motif,x,y+31);
    }
    function shelf(x,y,i){
      if(key==='Prison')return;
      if(key==='AnimalYard'){if(i%2)icon('Feno',x,y);else bridle(x,y);return;}
      if(i%3===0){books(x-23,y,5);lantern(x+20,y);}
      else if(i%3===1){icon(motif,x-10,y);lantern(x+20,y);}
      else if(key==='Temple')icon('Velas',x,y);
      else{oval(x-14,y-6,8,7,b);oval(x+2,y-8,8,9,a);box(c,x-4,y-17,12,3);oval(x+17,y-5,6,6,b);}
    }
    function mat(room,rug,things){
      const x=(room.l+room.r)/2,y=(room.b+room.t)/2;
      if(key==='Prison'||key==='AnimalYard')return;
      if(key==='MarketHall'){
        if(room.id==='entrance')rug(x-73,y+5,258,57);
        return;
      }
      if(room.id==='nave'){rug(x,room.b-119,92,218);return;}
      if(/^(bakery|lab|forge|workshop|tannery|workfront|display)$/.test(profile.room)){
        if(/^(reception|shop|entrance|workfront)$/.test(room.id))rug(x,room.b-40,129,52);
        return;
      }
      if(room.id==='visiting'){
        const table=things.find(p=>p.room===room.id&&p.sprite==='table');
        if(table){rug(table.x,table.y-12,179,93);return;}
      }
      if(room.id!==profile.room)return;
      const w=Math.min(210,(room.r-room.l)*.47),h=Math.min(96,(room.b-room.t)*.47);
      rug((room.l+room.r)/2,(room.b+room.t)/2,w,h);
    }
    function barrel(){
      for(let i=-24;i<=24;i+=8)wood(i,-36,9,35);
      for(const v of [-29,-9]){box(ink,-25,v,58,6);box(iron,-24,v+1,56,3);box(c,-14,v+1,3,2);}
      oval(4,-36,30,11,'#b77e41');oval(4,-36,25,8,'#543227');ellipse('#e1ac6d',-4,-38,9,1);
    }
    function rack(hide){
      for(const u of [-27,20])wood(u,-58,8,58);
      for(const y of [-56,-17])wood(-31,y,62,8);
      if(hide){
        for(let j=0;j<46;j++){
          const w=15+Math.round(Math.cos(j/7)*5)+Math.abs(j-23)/6;
          box(ink,-w-1,j-54,2*w+2,1);box('#ae552b',-w+1,j-54,2*w-2,1);
          box('#e7904c',-w+2,j-54,3,1);box('#75381c',w-4,j-54,3,1);
        }
        for(const u of [-1,1])for(let i=0;i<5;i++)line(paper,25*u,-48+i*8,18*u,-47+i*8);
      }
      else for(const u of [-16,0,16]){
        wood(u,-52,5,40);box(ink,u-5,-51,15,10);box('#888984',u-4,-50,13,7);box('#ebdec2',u-4,-50,12,2);
      }
    }
    function bridle(x,y){
      for(const u of [-13,13]){
        ellipse(ink,x+u,y-10,9,13);ellipse('#b3692e',x+u,y-10,7,11);ellipse('#432417',x+u,y-10,5,9);
        box(gold,x+u-4,y-22,8,4);box(paper,x+u-2,y-21,3,2);box(gold,x+u-3,y-3,6,4);
      }
      line('#d89b53',x-14,y-11,x+14,y-11,3);
    }
    function sack(x,y){
      oval(x,y-12,13,14,'#d9ad65');oval(x,y-23,11,5,'#8a5534');
      for(let i=-7;i<8;i+=3)box(paper,x+i,y-25+i%3,2,2);
      box('#a77542',x-11,y-16,22,4);box(c,x-8,y-15,15,2);
    }
    function survey(x,y){
      box(ink,x-27,y-14,54,29);box(paper,x-26,y-13,52,26);
      for(const u of [-27,24]){box('#a15b2b',x+u,y-16,5,33);box('#ffde99',x+u+1,y-16,3,29);}
      line('#648d93',x-19,y-11,x-5,y+10,3);
      for(const u of [-15,2,13])box('#657d43',x+u,y-7+u%4,6,4);
      for(let i=0;i<8;i++)box('#ad3822',x-15+i*4,y+6-Math.floor(i*i/5),2,2);
      oval(x+17,y+5,6,6,gold);box(iron,x+16,y+1,2,7);
    }
    function worktop(){
      shade(0,-3,68,10);
      for(const u of [-30,21])wood(u,-24,9,25);
      wood(-33,-23,66,12);box(ink,-30,-19,60,3);
      for(let i=0;i<3;i++)wood(-34,-48+i*9,68,11,i);
      if(key==='GateKeeper'){survey(-3,-36);lantern(24,-37);}
      if(key==='AnimalYard'){
        oval(-14,-34,14,7,'#948873');ellipse('#65a098',-14,-36,11,4);
        wood(5,-39,22,8);for(let x=7;x<=25;x+=3)box(paper,x,-32,2,5);
        oval(13,-46,6,8,'#749478');box(gold,10,-56,6,4);
      }
      if(key==='Dagna'){
        box('#443a36',-29,-43,56,18);icon('Cristais',-10,-28);
        line(ink,13,-42,24,-28,6);line('#ba783f',13,-42,24,-28,3);
        oval(10,-46,11,11,gold);ellipse('#50898b',10,-47,8,8);
        line('#bffff1',5,-46,10,-52,2);box(paper,11,-50,3,2);
      }
    }
    function balanca(){
      box(ink,-3,-79,7,42);box(gold,-2,-79,4,41);box(paper,-1,-79,1,39);
      box(ink,-22,-72,45,6);box(gold,-21,-71,43,4);box(paper,-20,-71,41,1);
      oval(0,-75,5,5,gold);oval(0,-74,3,3,'#459898');
      for(const u of [-17,17]){
        for(const d of [-1,1])line(gold,u,-67,u+d*8,-54,1);
        for(let i=0;i<5;i++)box(i===0?paper:i===4?ink:gold,u-9+i,-54+i,19-i*2,1);
      }
      box(ink,-10,-42,20,5);box(gold,-9,-41,18,3);
    }
    function grade(x,y,w,h){
      box('#282b31',x,y,w,h);box('#47403d',x+3,y+4,w-6,h-8);
      for(let u=x+4;u<x+w-4;u+=8){
        box('#1f2023',u-1,y+1,6,h-3);box('#686865',u,y+2,3,h-5);box('#c0bca5',u,y+2,1,h-5);
      }
      for(const v of [y+1,y+h-7]){
        box('#706b60',x+1,v,w-2,5);box('#c6c0a8',x+1,v,w-2,1);
        for(let i=x+5;i<x+w-4;i+=14)box(ink,i,v+2,2,2);
      }
    }
    function partition(w){
      if(key==='Prison'&&w.privateWall&&w.top==null){
        const mid=(w.x1+w.x2)/2;
        const door=geo.doors?.find(d=>d.y===w.y&&Math.abs(d.x-mid)<1);
        if(!door){grade(w.x1+9,w.y-49,w.x2-w.x1-18,43);return;}
        for(const x of [w.x1+9,mid+23])grade(x,w.y-49,mid-w.x1-32,43);
        grade(mid-23,w.y-56,46,56);
        for(const u of [mid-22,mid+17]){
          box('#201f20',u,w.y-55,6,54);
          box('#837c6d',u+1,w.y-54,3,52);
          box('#d4c7a5',u+1,w.y-54,1,52);
        }
        for(const v of [w.y-45,w.y-14]){
          box('#19191b',mid-24,v,10,6);box('#817562',mid-23,v+1,8,4);
          box('#d7c99e',mid-23,v+1,8,1);box('#1e1b1a',mid-18,v+2,2,2);
        }
        trinco(g,mid,w.y);
      }
      if(key==='MarketHall'&&w.top==null&&w.x2-w.x1>160&&geo.rectangles.some(r=>r.id==='entrance'&&r.t===w.y)){
        const x=w.x1+9,width=w.x2-w.x1-18;
        for(let i=0;i<11;i++){
          const u=x+i*width/11;
          box(i%2?paper:a,u,w.y-30,width/11+1,12);
          box(i%2?c:b,u+1,w.y-18,width/11-1,3);
        }
      }
    }
    function custom(p){
      const {name:n,sprite:k}=p;
      if(on(motif)&&p.room!=='domestic'&&['AnimalYard','GateKeeper','Dagna'].includes(key)){
        if(n==='meal_table'){worktop();return true;}
        if(n.startsWith('assento_meal_table_')){
          shade(0,-2,25,7);
          if(key==='AnimalYard'&&n.endsWith('_1'))sack(0,-2);
          else{wood(-10,-18,6,18);wood(5,-18,6,18);wood(-13,-22,26,10);box(a,-11,-21,22,6);}
          return true;
        }
      }
      if(n.startsWith('cell_bench_')){
        shade(0,-2,72,7);for(const x of [-33,26])wood(x,-24,7,24);
        wood(-36,-20,72,9);box(ink,-36,-34,72,18);box('#aea18a',-34,-32,68,14);
        box('#e5d3b2',-32,-31,16,10);box('#606e6d',-10,-32,42,17);
        for(const u of [-7,-4,26])box('#a9b1a4',u,-32,2,16);
        return true;
      }
      if(p.fixture?.type==='bars'){shade(0,-2,43,8);grade(-21,-54,42,53);box(gold,7,-26,9,9);box(ink,10,-24,3,5);return true;}
      if(n==='clean_equipment_store'||n==='feed_store'){
        shade(0,-2,52,9);
        if(n==='feed_store'){sack(-10,-18);sack(10,-16);icon('Feno',-8,-4);}
        else{for(const u of [-24,17])wood(u,-57,7,57);wood(-27,-56,54,8);bridle(0,-30);wood(-26,-22,52,20);}
        return true;
      }
      if(n==='decor_license_board'){
        shade(0,-2,57,9);for(const x of [-23,17])wood(x,-55,7,54);
        wood(-30,-62,60,53);box(ink,-26,-56,52,42);
        if(on(motif)){
          page(-12,-34,true);page(11,-34,true);page(-2,-18,true);
          for(const x of [-12,11])box(gold,x-2,-51,4,5);
          oval(15,-23,6,6,gold);box(paper,14,-26,3,5);
        }
        return true;
      }
      if(p.fixture?.type==='documents'&&key==='Archive'){
        shade(0,-2,63,8);wood(-31,-90,62,90);box(ink,-26,-84,52,78);
        for(const y of [-65,-44,-23]){
          if(y===-44&&n.endsWith('_w')){wood(-22,y-15,43,15);box(paper,-12,y-11,23,7);box('#9b5638',-9,y-9,17,2);}
          else books(-22,y,7);
          wood(-27,y,54,5);
        }
        wood(-33,-92,66,7);icon('Pergaminhos',0,-89);
        for(const x of [-23,2]){wood(x,-18,22,15);box(gold,x+7,-13,7,3);}
        return true;
      }
      if(p.fixture)return false;
      if(k.startsWith('barrel')){shade(0,-3,59,10);barrel();return true;}
      if(k.startsWith('tool_rack')){shade(0,-3,60,8);rack(n==='hide_rack');return true;}
      if(k==='forge'){
        shade(0,-3,90,12);for(let i=0;i<5;i++)for(let j=0;j<6;j++)stone(-40+i*16,-72+j*12,17,13,i+j);
        box(iron,-44,-74,88,8);box(ink,-28,-53,56,39);
        for(let i=-22;i<=22;i++){
          const h=(1-Math.abs(i)/25)*(28+6*Math.sin(t*9+i*.7));
          for(const [f,col] of [[1,'#e64516'],[.65,'#ffac26'],[.36,paper]])box(col,i,-14-h*f,1,h*f+1);
        }
        stone(-42,-14,84,14,2);if(on('Luzes'))glow(0,-30,83,.5);return true;
      }
      if(n==='anvil'){
        wood(-20,-26,40,26);box(iron,-21,-32,42,9);box(iron,-12,-46,24,17);
        for(let i=0;i<12;i++)box(iron,-34+i*1.7,-51+i,58-i*1.7,1);
        box('#e0c7a4',-34,-51,59,3);return true;
      }
      if(k==='bench'||k==='armchair'){
        const sofa=k==='armchair';
        shade(0,-3,75,9);for(const x of [-32,25])wood(x,-33,8,34);
        wood(-36,-36,72,14);wood(-36,-22,72,13);
        if(sofa){box(a,-32,-34,64,22);box(b,-29,-22,58,7);for(const x of [-36,26])wood(x,-26,10,16);}
        if(on(motif)&&n.includes('display'))icon(motif,0,-21);
        return true;
      }
      return false;
    }
    function stock(p){
      if(!on(motif))return;
      const {name:n,sprite:k,fixture:f}=p;
      if(f){
        if(f.type==='fishBench'){
          wood(33,-42,48,20);oval(63,-33,9,4,'#44676d');
          box(iron,38,-39,16,11);box('#a9caca',39,-37,14,3);
          icon('Peixes',56,-33);return;
        }
        if(f.type==='documents'&&key==='Registry'){page(0,-f.height+2,true);return;}
        if(f.type==='innTable'&&n==='table_02'){icon('Canecas',-9,-24);return;}
        if(f.type==='altar'){balanca();return;}
        if(f.type==='counter')icon(motif,22,-f.height+5);
        if(f.type==='board'&&/Mapa|Licenças|Brasão/.test(motif))icon(motif,0,-12);
        return;
      }
      if(k==='cupboard'&&!/storage|pantry/.test(n)){
        box('#351c14',-23,-65,46,20);icon(motif,0,-46);
      }
      if(k==='crate'){
        const cargo=/flour|feed/.test(n)?'Feno':/food|goods_01/.test(n)?'Frutas':/goods_02/.test(n)?'Pães':/specimens|ore|stone_samples/.test(n)?'Cristais':motif;
        if(n==='mining_gear_niche'||n==='ore_store'){icon('Minério',0,-31);return;}
        if(n==='decor_vials_02'){icon('Pergaminhos',0,-34);return;}
        if(n==='decor_specimens'){icon('Frascos',0,-34);return;}
        if(n==='service_store'||n==='offerings_store'){icon(n==='service_store'?'Chaves':'Velas',0,-34);return;}
        if(n==='flour_store'){
          oval(0,-42,14,15,'#dbc08e');box(ink,-6,-55,13,3);box(paper,-6,-60,12,5);
          line('#956136',0,-37,0,-50,2);
          for(const side of [-1,1])for(let i=0;i<3;i++)line('#956136',0,-41-3*i,side*4,-44-3*i,2);
        }else if(n==='decor_saws'){
          wood(-20,-53,7,24);wood(13,-53,7,24);
          box(ink,-16,-50,32,10);box('#aaa99c',-15,-49,30,7);
          for(let i=-15;i<15;i+=5)line('#bdbbb0',i,-43,i+2,-39,2);
        }else if(n==='decor_heat_zone'){
          oval(0,-34,18,7,'#544139');
          for(let j=-2;j<=2;j++)oval(6*j,-36+j%2*3,5,4,j%2?'#fe9f32':'#b54022');
          if(on('Luzes'))glow(0,-30,44,.32);
        }else if(/cell_wash/.test(n))oval(0,-31,15,6,'#7eacab');
        else if(n!=='linen_store')icon(cargo,0,-31);
      }

    }
    function tabletop(p){
      if(!on(motif))return;
      if(key==='MarketHall'&&p.name.startsWith('display_table')){
        for(const x of [-35,28])wood(x,-85,7,75);
        for(let i=0;i<7;i++){
          const x=-42+i*12;
          box(ink,x,-90,12,24);box(i%2?paper:a,x,-89,12,20);
          box(i%2?c:b,x,-75,12,7);box(i%2?c:b,x+2,-68,8,2);
        }
        for(const x of [-16,16])icon(p.name.endsWith('02')?'Pães':'Frutas',x,-28);
      }else if(p.name==='Station_Carpentry'){
        wood(-28,-45,56,15);for(let u=-22;u<24;u+=6)box('#572714',u,-45,1,5);
        box(iron,-19,-51,31,10);box('#e5ded2',-18,-51,29,3);
        for(let u=-19;u<10;u+=5)line('#d5ccb7',u,-41,u+2,-38,2);
        wood(10,-56,16,15);box(ink,14,-52,9,6);
        for(let i=0;i<3;i++)ellipse(paper,-13+i*9,-26,3,2);
      }else if(p.name==='study_desk'||p.name==='analysis_bench'){
        books(-26,-36,3);page(3,-27);oval(21,-35,6,5,'#43354a');line(paper,20,-38,26,-54,3);
      }else if(key==='Registry'){
        for(let i=0;i<3;i++)page(-12+i*2,-26-i*3);
        oval(16,-30,7,5,'#a83e28');box(gold,13,-42,6,10);oval(16,-43,5,4,'#874421');
      }else if(p.name==='Station_Alchemy'){
        oval(0,-33,19,12,'#454345');oval(0,-39,18,7,'#68d6ac');
        for(let i=0;i<5;i++)ellipse('#a2efc1',Math.sin(i*17)*10,-39-(i*6+t*9)%25,2,2);
        if(on('Luzes'))glow(0,-41,43,.22);
      }else if(p.name==='family_table'){
        icon('Canecas',-19,-29);icon('Pães',11,-33);lantern(24,-37);
      }else if(p.name==='council_table'){
        for(const u of [-19,19])icon('Canecas',u,-28);
        icon(motif,0,-37);
      }else if(p.name==='Station_Workbench')icon('Tábuas',0,-30);
      else if(p.name==='service_ozzra_relic_identification')icon('Cristais',0,-30);
      else if(/research|desk|order|register/.test(p.name)){page(-11,-26,true);icon('Pergaminhos',12,-33);}
      else icon(motif,0,-30);
    }
    return {surface,banner,shelf,emblem,mat,custom,stock,tabletop,icon,partition};
  }
  globalThis.OficinaBairros={catalog,kit,label,trinco};
  if(typeof module!=='undefined')module.exports=catalog;
})();
