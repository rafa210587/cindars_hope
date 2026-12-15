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
    return special[p.name]||fixtures[p.fixture?.type]||furniture[p.sprite]||p.kind;
  }

  function kit({g,box,line,wood,stone,shade,ellipse,books,lantern,glow,on,t,profile}){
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
      box(a,x-17,y-13,34,26);
      icon(motif,x,y+9);
    }
    function banner(x,y){
      wood(x-24,y,48,6);
      for(let i=-19;i<=19;i++){
        const h=40-Math.abs(i)*.48;
        box(ink,x+i,y+5,1,h+2);box(Math.abs(i)>16?b:a,x+i,y+5,1,h);
        box(gold,x+i,y+h+1,1,2);
      }
      icon(motif,x,y+31);
    }
    function shelf(x,y,i){
      if(i%3===0){books(x-23,y,5);lantern(x+20,y);}
      else if(i%3===1){icon(motif,x-10,y);lantern(x+20,y);}
      else if(key==='Temple')icon('Velas',x,y);
      else{oval(x-14,y-6,8,7,b);oval(x+2,y-8,8,9,a);box(c,x-4,y-17,12,3);oval(x+17,y-5,6,6,b);}
    }
    function mat(room,rug,things){
      const x=(room.l+room.r)/2,y=(room.b+room.t)/2;
      if(key==='Prison')return;
      if(room.id==='nave'){rug(x,room.b-105,92,191);return;}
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
      if(hide){g.save();g.translate(0,-13);g.scale(1.6,1.8);icon('Couro',0,0);g.restore();}
      else for(const u of [-16,0,16]){
        wood(u,-52,5,40);box(ink,u-5,-51,15,10);box('#888984',u-4,-50,13,7);box('#ebdec2',u-4,-50,12,2);
      }
    }
    function custom(p){
      const {name:n,sprite:k}=p;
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
        if(f.type==='counter')icon(motif,22,-f.height+5);
        if(f.type==='board'&&/Mapa|Licenças|Brasão/.test(motif))icon(motif,0,-12);
        if(f.type==='altar')for(const u of [-22,22])icon(motif,u,-f.height+4);
        return;
      }
      if(k==='cupboard'&&!/storage|pantry/.test(n)){
        box('#351c14',-23,-65,46,20);icon(motif,0,-46);
      }
      if(k==='crate'){
        const cargo=/flour|feed/.test(n)?'Feno':/food|goods_01/.test(n)?'Frutas':/goods_02/.test(n)?'Pães':/specimens|ore|stone_samples/.test(n)?'Cristais':motif;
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
      }else if(p.name==='Station_Alchemy'){
        oval(0,-33,19,12,'#454345');oval(0,-39,18,7,'#68d6ac');
        for(let i=0;i<5;i++)ellipse('#a2efc1',Math.sin(i*17)*10,-39-(i*6+t*9)%25,2,2);
        if(on('Luzes'))glow(0,-41,43,.22);
      }else if(p.name==='council_table'||p.name==='family_table'){
        for(const u of [-19,19])icon('Canecas',u,-28);
        icon(motif,0,-37);
      }else if(p.name==='Station_Workbench')icon('Tábuas',0,-30);
      else if(p.name==='service_ozzra_relic_identification')icon('Cristais',0,-30);
      else if(/research|desk|order|register/.test(p.name)){page(-11,-26,true);icon('Pergaminhos',12,-33);}
      else icon(motif,0,-30);
    }
    return {surface,banner,shelf,emblem,mat,custom,stock,tabletop,icon};
  }
  globalThis.OficinaBairros={catalog,kit,label};
  if(typeof module!=='undefined')module.exports=catalog;
})();
