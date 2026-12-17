/* Plantas em projeção de três quartos. As posições abaixo são relativas ao cômodo,
   da parede norte até a frente; mantêm os IDs e as ações do catálogo de interiores. */
(() => {
  const dense=new Set(['House_Inn','House_Manor','House_CarvalhoTorto','House_Registry','House_Archive','House_Prison','House_Temple','House_Chamber']);
  // Medidas no piso, sem beiral. As alas de uma mesma fachada têm plantas
  // próprias. Cada divisão interna indica o eixo antigo e a distância nova
  // à esquerda, em pixels. As salas vizinhas usam a mesma parede.
  const floorSizes={
    // Equipamentos públicos. Preservar a nave, o salão e o eixo das celas.
    Temple:[890,{3:648,'-3':320,1:536}],Chamber:[696,{3:496}],
    Prison:[660,{'-3':180,0:320,3.5:490}],Registry:[696,{'-3':226,2:452}],
    Archive:[744,{0:392}],GateKeeper:[516],
    // A estalagem precisa de quatro dormitórios e do corredor para os banhos.
    Inn:[1080],CarvalhoTorto:[712,{1:410}],Manor:[710,{0:352,2:352}],
    // Lojas e anexos. O moinho fica atrás da peixaria e a reserva junto à forja.
    Blacksmith:[678],Workshop:[548,{0:250}],MarketHall:[512,{2:316}],
    Bakery:[576,{0:254}],Tannery:[620,{0:282}],AlchemyLab:[664,{0:300}],
    Fishery:[512,{0:236}],AnimalYard:[496],
    // Moradias. Preservar as alas da estufa, do estoque e do ateliê.
    Dagna:[508],Pip:[458],Tovin:[504],Residential_1:[538,{0:260}],
    Residential_2:[560,{0:264}],Residential_3:[540,{0:242}],Residential_4:[516]
  };
  const measure=house=>dense.has(house)?{unit:54,depth:41}:{unit:49,depth:36};
  function floorPlan(house,source){
    const plan=floorSizes[house.slice(6)];
    if(!plan)return source;
    const [span,walls={}]=plan,{unit}=measure(house);
    const width=span/unit,scale=width/source.size[0];
    const axis=x=>Object.hasOwn(walls,x)?(walls[x]-span/2)/unit:x*scale;
    const rooms=source.rooms.map(([id,x,y,w,h])=>[id,axis(x),y,axis(x+w)-axis(x),h]);
    // Preservar a posição relativa de cada peça no cômodo de origem.
    const props=source.props.map(([id,x,y])=>{
      const i=source.rooms.findIndex(([,l,b,w,h])=>x>=l&&x<l+w&&y>=b&&y<b+h);
      const [,l,,w]=source.rooms[i];
      return [id,rooms[i][1]+(x-l)/w*rooms[i][3],y];
    });
    return {...source,size:[width,source.size[1]],rooms,props};
  }
  const craft=new Set(['forge','workshop','lab','tannery','kitchen','bakery','equipment','reserve','washroom','bath','millwork','cell_01','cell_02']);
  const civic=new Set(['detention','temple_residence','civic_office','archive_residence']);
  const palettes={
    cottage:{wood:'#a58054',plaster:'#b5a17f',beam:'#5a432d',cap:'#c6a476',tile:'#928d75',rug:'#5f765a'},
    inn:{wood:'#ac8153',plaster:'#cfab78',beam:'#65432f',cap:'#d3a874',tile:'#96917e',rug:'#913f34'},
    manor:{wood:'#946e48',plaster:'#bdad8e',beam:'#4c3b32',cap:'#ceac7c',tile:'#918e81',rug:'#456b70'},
    guild:{wood:'#987b58',plaster:'#ae977a',beam:'#5c4334',cap:'#c4a07d',tile:'#8c8980',rug:'#816444'},
    public:{wood:'#a68b65',plaster:'#c1bca3',beam:'#524d42',cap:'#b0ab90',tile:'#959487',rug:'#5c677f'},
    prison:{wood:'#86765f',plaster:'#8a8d87',beam:'#494a42',cap:'#a5a697',tile:'#7b827e',rug:'#59635e'}
  };
  const houseThemes={
    House_AlchemyLab:{plaster:'#b3ae91',tile:'#83998f',rug:'#4e7682'},
    House_Archive:{plaster:'#c3b69c',rug:'#667e70'},
    House_Bakery:{wood:'#aa7950',plaster:'#d0b997',rug:'#ae6b48'},
    House_CarvalhoTorto:{wood:'#946f4c',plaster:'#af9676',beam:'#544533',rug:'#737f60'},
    House_Chamber:{tile:'#a3a296',plaster:'#c7c5a9',rug:'#676989'},
    House_Dagna:{wood:'#9c8262',plaster:'#b7ab92',rug:'#82745e'},
    House_Fishery:{wood:'#a87549',tile:'#8b8570',rug:'#336e70',plaster:'#c99d65',beam:'#593627'},
    House_GateKeeper:{plaster:'#b5afa0',rug:'#596e67'},
    House_Residential_1:{rug:'#698457'},House_Residential_2:{rug:'#9b6243'},
    House_Residential_3:{plaster:'#c9aa92',rug:'#816781'},House_Residential_4:{rug:'#6d835e'},
    House_Temple:{tile:'#b5ad98',plaster:'#cec3a8',rug:'#3d7780'},
    House_Tannery:{wood:'#9c7853',rug:'#955b46'},House_Tovin:{rug:'#586a78'}
  };
  function palette(template,house){
    const base=palettes[template==='detention'?'prison':template==='inn_tavern'?'inn':template==='manor'?'manor':
      civic.has(template)?'public':template==='industrial_residence'?'guild':'cottage'];
    return {...base,...houseThemes[house]};
  }
  // Vista curta do piso a partir da rua. A luz perde alcance depois da soleira.
  function threshold(ctx,house,x,y,w,h){
    const template=globalThis.ProgramaInteriores?.[house]?.template;
    const theme=palette(template,house),stone=civic.has(template);
    const depth=Math.max(5,Math.round(h*.34)),foot=y+h;
    const oficina=house==='House_Workshop'||house==='House_Blacksmith';
    ctx.fillStyle=oficina?'#190f12':'#302824';ctx.fillRect(x,y,w,h);
    if(oficina){
      const luz=ctx.createLinearGradient(0,y+h*.32,0,foot-depth);
      luz.addColorStop(0,'#1a1012');luz.addColorStop(1,house==='House_Blacksmith'?'#b04b16':'#81421b');
      ctx.fillStyle=luz;ctx.fillRect(x,y+h*.32,w,h*.68-depth);
      ctx.fillStyle='#291818';ctx.fillRect(x,foot-depth-4,w*.45,5);
      ctx.fillStyle='#ffc15b';ctx.fillRect(x+w*.68,foot-depth-7,1,3);
    }
    // Faces internas do vão: a espessura da parede é visível dos dois lados.
    const jamb=Math.max(2,Math.round(w*.18));
    for(let i=0;i<jamb;i++){
      const inset=Math.round((i+1)*depth/(jamb+1));
      ctx.fillStyle=i===0?theme.beam:'#46382e';
      ctx.fillRect(x+i,y,1,h-inset);
      ctx.fillStyle=i===0?'#493a30':'#382f2c';
      ctx.fillRect(x+w-i-1,y,1,h-inset);
    }
    ctx.fillStyle=stone?theme.tile:theme.wood;ctx.fillRect(x,foot-depth,w,depth);
    ctx.fillStyle='#201b18';ctx.fillRect(x,foot-3,w,1);
    ctx.fillRect(x+Math.round(w*.37),foot-depth,1,depth-3);
    ctx.fillRect(x+Math.round(w*.72),foot-2,1,2);
    ctx.fillStyle='#201b187f';ctx.fillRect(x,foot-depth,w,depth-2);
    ctx.fillStyle='#201b1850';ctx.fillRect(x,foot-depth,w,2);
    ctx.fillStyle=theme.rug;ctx.fillRect(x+jamb+2,foot-depth+1,Math.max(2,w-2*jamb-4),2);
    ctx.fillStyle='#241d1a88';ctx.fillRect(x+jamb+2,foot-depth+1,Math.max(2,w-2*jamb-4),2);
    if(oficina){
      for(let j=0;j<depth-2;j+=2){
        ctx.fillStyle=j%4?'#663b28':'#97562e';ctx.fillRect(x,foot-depth+j,w,2);
        ctx.fillStyle='#3c211c';ctx.fillRect(x+w*.5-j*.22,foot-depth+j,1,2);
        ctx.fillStyle='#ffaf4c88';ctx.fillRect(x+w*.58,foot-depth+j,w*.22,1);
      }
    }
    ctx.fillStyle=theme.cap;ctx.fillRect(x,foot-1,w,1);
  }
  // Conjuntos de assentos têm contato com as bordas da mesa e a circulação passa por fora.
  const plans={
    'House_Bakery/shop':[[.15,.44],[.26,.44],[.36,.45],[.75,.42]],
    'House_AlchemyLab/lab':[[.22,.59],[.88,.4],[.12,.34],[.34,.34],[.62,.42],[.79,.73]],
    'House_Workshop/workshop':[[.24,.64],[.12,.32],[.86,.31],[.69,.59]],
    'House_Tannery/tannery':[[.28,.38],[.13,.61],[.7,.42],[.83,.42]],
    'House_Residential_3/atelier':[[.26,.59],[.13,.32],[.84,.32],[.69,.56]],
    'House_MarketHall/display':[[.24,.47],[.77,.47],[.12,.73],[.88,.73]],
    'House_AnimalYard/domestic':[[.11,.34],[.27,.34],[.7,.34],[.27,.71],[.88,.34]],
    'House_Blacksmith/forge':[[.2,.42],[.88,.37],[.23,.79],[.74,.78],[.50,.38]],
    'House_Fishery/workfront':[[.11,.36],[.89,.36],[.50,.36]],
    'House_Fishery/millwork':[[.14,.63],[.86,.63]],
    'House_Inn/salon':[[.24,.41],[.73,.39],[.62,.78],[.21,.44],[.27,.44],[.70,.42],[.76,.42],[.59,.81],[.65,.81],[.36,.78],[.86,.54]],
    'House_CarvalhoTorto/visiting':[[.14,.53],[.095,.53],[.185,.53],[.14,.34],[.14,.73]],
    'House_Chamber/council':[[.49,.57],[.36,.57],[.62,.57],[.49,.35],[.49,.76]],
    'House_Manor/visiting':[[.13,.40],[.08,.65],[.18,.65],[.13,.65]],
    'House_Residential_1/visiting':[[.14,.54]],
    'House_Inn/bath':[[.35,.52],[.79,.41],[.69,.72]],
    'House_Manor/domestic':[[.80,.67],[.69,.67],[.91,.67],[.13,.27],[.29,.29],[.42,.25],[.26,.72],[.90,.27]],
    'House_Residential_2/shop':[[.65,.32],[.83,.32],[.74,.69],[.25,.45]],
    'House_Temple/nave':[[.32,.52],[.68,.52],[.32,.78],[.68,.78],[.5,.26],[.15,.24],[.85,.24]],
    'House_Bakery/bakery':[[.29,.68],[.62,.48],[.15,.32],[.91,.66]],
    'House_Registry/reception':[[.15,.60],[.24,.60],[.26,.27],[.80,.73],[.69,.36],[.86,.36]]
  };
  const slots=[[.20,.33],[.79,.38],[.23,.76],[.76,.77],[.50,.29],[.50,.69],[.12,.54],[.88,.55]];
  function place(house,room,names,index){
    const name=names[index],plan=plans[house+'/'+room];
    if(house==='House_Temple'&&room==='nave'&&/^bench_0[1-8]$/.test(name)){
      const i=Number(name.slice(-1))-1;
      return [i%2?.715:.285,.33+Math.floor(i/2)*.159];
    }
    if(house==='House_Manor'&&room==='study'){
      // Mesa e mapa no rodapé oeste da parede de fundo, estante a leste do acesso ao quarto.
      if(name==='study_desk')return [.30,0];
      if(name==='decor_map')return [.11,0];
      if(name==='library_shelf')return [.80,0];
    }
    if(plan?.[index])return plan[index];
    if(name==='book_shelf_w')return [.15,0];
    if(name==='book_shelf_e')return [.85,0];
    if(name==='decor_specimens')return [.38,0];
    if(/bedroom|guest_/.test(room)){
      if(/^(bed_|GuestBed)/.test(name))return [.24,.53];
      if(name.includes('lamp'))return [.24+52/(house==='House_Inn'?324:486),.21];
      if(house==='House_Inn'&&room.endsWith('_bedroom'))return [.55,0];
      return [.79,.39];
    }
    if(room==='domestic'||room==='pantry'){
      if(name==='domestic_pantry')return [.15,.32];
      if(name==='washstand')return [.83,.31];
      if(name==='meal_table')return [house==='House_Inn'?.81:house==='House_Temple'?.30:.245,.64];
      return [[.09,.77],[.73,.79]][index%2];
    }
    if(names.length===1)return [.27,.54];
    if(name.startsWith('counter_'))return [.75,.42];
    if(names.some(n=>n.startsWith('counter_')))return [[.17,.34],[.29,.44],[.20,.75],[.77,.76],[.90,.65]][index%5];
    return slots[index%slots.length];
  }
  // Mesa e assentos partilham o mesmo eixo. As laterais livres acomodam as
  // cadeiras sem ocupar o vão central entre a entrada e o quarto.
  function agruparMesa(room,contents,furniture){
    if(contents.some(p=>p.sprite==='chair'||p.sprite==='armchair'))return;
    const table=contents.find(p=>/^(meal_table|visiting_table)$/.test(p.name));
    if(!table)return;
    const offset=Math.round(table.support.width/2+21);
    table.x=Math.max(room.l+offset+18,Math.min(room.r-offset-18,table.x));
    for(const side of [-1,1]){
      furniture.push({room:room.id,name:'assento_'+table.name+'_'+side,sprite:'chair',
        x:table.x+side*offset,y:table.y,facing:side<0?3:1,height:32,
        support:{width:18,depth:10},supplemental:true});
    }
  }
  const floorPatterns=new Map();
  function surface(ctx,stone,theme){
    const key=stone?theme.tile:theme.wood;
    if(floorPatterns.has(key))return floorPatterns.get(key);
    if(typeof document==='undefined')return stone?theme.tile:theme.wood;
    const tile=document.createElement('canvas');tile.width=128;tile.height=64;
    const c=tile.getContext('2d');c.fillStyle=stone?theme.tile:theme.wood;c.fillRect(0,0,128,64);
    for(let row=0;row<(stone?4:8);row++){
      const h=stone?16:8,y=row*h,step=stone?32:64,start=-(row%2)*step/2;
      for(let i=0,x=start;x<128;x+=step,i++){
        const value=(i+row*7)%5;c.fillStyle=['#fff4dc0b','#080e0a05','#fff4dc14','#1f100b10','#fff5dc08'][value];c.fillRect(x,y,step,h);
        c.fillStyle=stone?'#383e3a69':'#503d2c75';c.fillRect(x,y,step,1);c.fillRect(x,y,1,h);
        c.fillStyle='#ffedcb44';c.fillRect(x+1,y+1,step-2,1);
        c.fillStyle=stone?'#50514c34':'#6c4b343d';c.fillRect(x+4+value*2,y+h-3,stone?4:19,1);
        if(!stone){
          c.fillRect(x+25,y+3,9+value,1);c.fillRect(x+step-3,y+2,1,1);
          if(value===1){c.fillStyle='#7053385e';c.fillRect(x+28,y+4,5,1);c.fillRect(x+29,y+3,3,1);}
        }else{
          c.fillStyle='#d2c8a852';c.fillRect(x+3,y+2,6,1);c.fillRect(x+step-5,y+h-3,2,1);
          if(value===2){c.fillStyle='#585d5749';c.fillRect(x+20,y+9,4,1);c.fillRect(x+23,y+8,3,1);}
        }
      }
    }
    const pattern=ctx.createPattern(tile,'repeat');floorPatterns.set(key,pattern);return pattern;
  }
  function box(ctx,color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function rug(ctx,x,y,w,h,theme){
    box(ctx,'#3b3029',x,y,w,h);box(ctx,theme.rug,x+2,y+2,w-4,h-4);
    ctx.strokeStyle='#d8ba83';ctx.lineWidth=2;ctx.strokeRect(Math.round(x+5),Math.round(y+4),Math.round(w-10),Math.round(h-8));
    for(let i=10;i<w-7;i+=12){box(ctx,'#b69a6f',x+i,y+6,3,2);box(ctx,'#b69a6f',x+i,y+h-8,3,2);}
    const cx=Math.round(x+w*.5),cy=Math.round(y+h*.5);
    for(let j=-6;j<=6;j++){const span=(6-Math.abs(j))*2;box(ctx,'#d4b781',cx-span,cy+j,span*2+1,1);}
    for(let j=-3;j<=3;j++){const span=(3-Math.abs(j))*2;box(ctx,theme.rug,cx-span,cy+j,span*2+1,1);}
    for(let i=4;i<h-2;i+=4){box(ctx,'#d2b58e',x-3,y+i,3,2);box(ctx,'#d2b58e',x+w,y+i,3,2);}
  }
  // Acabamentos planos passam sob os pés. Cada ofício usa um tecido ou piso local.
  const mat={
    alchemy:'#365672',poultry:'#976526',archive:'#576744',bakery:'#b85932',forge:'#603b38',
    shared_home:'#647441',council:'#63416d',herbal_home:'#49684e',fishery:'#236567',gatehouse:'#45576e',
    inn:'#983930',manor:'#30615f',market_hall:'#8b3b35',posthome:'#994d30',prison:'#615745',
    registry:'#625384',green_home:'#527b49',general_store:'#92482d',tailor:'#884866',
    hearth_home:'#ad632d',tannery:'#985533',temple:'#385b81',cartographer:'#366469',carpentry:'#a16835'
  };
  function acabamento(ctx,room,g){
    const id=g.program.identity,paint=mat[id]||g.theme.rug;
    const w=room.r-room.l,h=room.b-room.t,x=(room.l+room.r)/2;
    for(const [depth,shade] of [[13,'#27131b16'],[7,'#27131b24'],[3,'#27131b32']]){
      box(ctx,shade,room.l,room.t,depth,h);box(ctx,shade,room.r-depth,room.t,depth,h);
      box(ctx,shade,room.l,room.b-depth,w,depth);
    }
    if(room.b===g.frame.b&&w>150&&h>68&&id!=='prison'){
      const width=Math.min(114,Math.floor(w*.34)),height=Math.min(46,Math.floor(h*.29));
      if(!['visiting','shop','salon','office'].includes(room.id)){
        rug(ctx,x-width/2,room.b-height-9,width,height,{rug:paint});
      }
    }
    if(id==='fishery'&&room.id==='workfront'){
      for(const s of [-1,1]){
        const xx=x+s*w*.39;
        for(let i=0;i<4;i++)box(ctx,'#53351e44',xx-38,room.t+35+i*11,76,9);
      }
    }
    if(room.id==='bedroom'||room.id.endsWith('_bedroom')){
      const bed=g.furniture.find(f=>f.room===room.id&&f.sprite==='bed');
      if(bed&&h>99)rug(ctx,bed.x-43,Math.min(room.b-35,bed.y-8),86,30,{rug:paint});
    }
  }
  function wallFace(ctx,l,y,r,h,theme,stone){
    const w=Math.max(0,r-l);if(w<=0)return;
    box(ctx,theme.beam,l,y-h,w,h);box(ctx,theme.plaster,l+2,y-h+7,w-4,h-14);
    ctx.save();ctx.beginPath();ctx.rect(l+2,y-h+8,w-4,h-16);ctx.clip();
    if(stone){
      for(let row=0;row<h/12;row++){
        const yy=y-9-row*12;box(ctx,'#4d504849',l,yy,w,2);
        for(let xx=l+(row%2)*16;xx<r;xx+=32)box(ctx,'#54584c50',xx,yy-11,2,12);
      }
    }else{
      for(let xx=l+12;xx<r;xx+=19){const yy=y-h+13+(Math.round(xx)*7)%Math.max(8,h-24);box(ctx,'#f6e6c630',xx,yy,7,1);}
      for(let xx=l+1;xx<r;xx+=84){
        box(ctx,theme.beam,xx,y-h,7,h);box(ctx,'#e2bf862f',xx+1,y-h,2,h);box(ctx,'#3c342e',xx+2,y-12,2,2);
      }
    }
    ctx.restore();
    box(ctx,'#362e27',l,y-h-2,w,3);box(ctx,theme.cap,l,y-h+1,w,5);
    if(!stone){
      const skirting=h>40?18:11;
      box(ctx,'#75604b',l,y-skirting,w,skirting-1);
      for(let xx=l+3;xx<r-4;xx+=13){box(ctx,'#8e7656',xx,y-skirting+3,9,skirting-6);box(ctx,'#644e3b',xx+9,y-skirting+3,1,skirting-6);}
      box(ctx,'#a98c66',l,y-skirting,w,2);
      if(h>48)for(let xx=l+2;xx<r-16;xx+=84){
        for(let k=0;k<14;k++){box(ctx,theme.beam,xx+5+k,y-h+7+k,4,3);box(ctx,'#8c7151',xx+6+k,y-h+7+k,2,1);}
      }
    }
    box(ctx,'#58483a',l,y-5,w,4);box(ctx,'#ae9167',l,y-5,w,1);
  }
  function wall(ctx,w){
    if(w.top!=null){
      box(ctx,'#342d27',w.x1-1,w.top-21,10,w.y-w.top+21);box(ctx,w.theme.cap,w.x1,w.top-21,6,w.y-w.top+19);box(ctx,'#795d42',w.x1+4,w.top-20,3,w.y-w.top+20);
    }else{
      box(ctx,'#27231f38',w.x1+4,w.y,w.x2-w.x1,7);
      wallFace(ctx,w.x1,w.y,w.x2,w.privateWall?63:38,w.theme,w.stone);
    }
  }
  function architecture(ctx,g,draw,cam){
    const {frame:f,theme,program}=g,l=f.l,r=f.r,t=f.t,b=f.b;
    box(ctx,'#100f0c70',l-18,t-67,r-l+42,b-t+95);
    for(const room of g.rectangles){
      if(room.r<cam.left||room.l>cam.right||room.b<cam.top||room.t>cam.bottom)continue;
      const stone=craft.has(room.id)||(civic.has(program.template)&&!/bedroom|domestic|pantry/.test(room.id));
      box(ctx,surface(ctx,stone,theme),room.l,room.t,room.r-room.l,room.b-room.t);
      box(ctx,'#332b202e',room.l,room.t,room.r-room.l,6);
      acabamento(ctx,room,g);
      if(room.id==='vestibule'){
        const x=(room.l+room.r)/2,y=(room.t+room.b)/2;
        for(let j=-22;j<=22;j++){const n=22-Math.abs(j);box(ctx,'#847b64',x-n,y+j,2*n+1,1);}
        for(let j=-19;j<=19;j++){const n=19-Math.abs(j);box(ctx,'#c9bda0',x-n,y+j,2*n+1,1);}
        box(ctx,theme.rug,x-3,y-13,6,26);box(ctx,theme.rug,x-11,y-4,22,6);
      }
      if(!/^(shop|salon|visiting|nave|office|study)$/.test(room.id))continue;
      const w=room.r-room.l,h=room.b-room.t;
      const rw=room.id==='nave'?Math.min(84,w*.14):Math.min(174,w*.38),rh=room.id==='nave'?h*.66:Math.min(86,h*.49);
      const cx=room.l+w*(room.id==='shop'?.72:room.id==='visiting'?.28:.50);
      rug(ctx,cx-rw/2,room.t+h*(room.id==='nave'?.62:.55)-rh/2,rw,rh,theme);
    }
    wallFace(ctx,l-8,t,r+8,67,theme,program.template==='detention');
    // Símbolos nas paredes traseiras diferenciam função e morador sem depender do nome na HUD.
    const identity=program.identity||({
      industrial_residence:'workshop',shop_residence:'trade',archive_residence:'records',
      covered_market:'market',home_single:'home',home_shared:'home',annex_home:'farm',
      civic_office:'civic',temple_residence:'temple',detention:'civic',inn_tavern:'inn'
    }[program.template]||'home');
    const center=(l+r)/2,signCandidates=[l+44,center,r-44];
    const nearWindow=g.windows.some(w=>Math.abs(w.x-center)<44);
    const signX=nearWindow?signCandidates.sort((a,b)=>{
      const da=Math.min(...g.windows.map(w=>Math.abs(w.x-a)),Infinity);
      const db=Math.min(...g.windows.map(w=>Math.abs(w.x-b)),Infinity);
      return db-da;
    })[0]:center,signY=t-48;
    box(ctx,'#382c23',signX-19,signY-2,38,27);box(ctx,theme.wood,signX-17,signY,34,21);
    box(ctx,theme.cap,signX-15,signY+1,30,2);box(ctx,'#4b3c2d',signX-13,signY+4,26,13);
    if(identity==='fishery'){
      box(ctx,'#b3cbc0',signX-8,signY+8,12,4);box(ctx,'#b3cbc0',signX+3,signY+7,4,6);box(ctx,'#7caa9c',signX-4,signY+5,2,2);box(ctx,'#efe4c3',signX+5,signY+9,1,1);
    }else if(identity==='inn'){
      box(ctx,'#b44634',signX-9,signY+5,18,9);box(ctx,'#d7bd8d',signX-7,signY+7,14,5);box(ctx,'#8f5c39',signX-1,signY+9,3,3);box(ctx,'#d5b979',signX-2,signY+2,4,3);
    }else if(identity==='posthome'){
      box(ctx,'#d9cfac',signX-9,signY+5,18,12);box(ctx,'#69867a',signX-6,signY+7,12,2);box(ctx,'#a45f45',signX-6,signY+11,8,2);box(ctx,'#dfc38a',signX+5,signY+5,2,4);
    }else if(identity==='workshop'){
      box(ctx,'#c7a46d',signX-2,signY+5,4,11);box(ctx,'#d7c296',signX-8,signY+10,16,3);box(ctx,'#72533a',signX-7,signY+8,2,8);box(ctx,'#72533a',signX+5,signY+8,2,8);
    }else if(identity==='trade'||identity==='market'){
      box(ctx,'#b4543a',signX-10,signY+6,20,5);box(ctx,'#d6c196',signX-10,signY+11,20,2);box(ctx,'#b4543a',signX-8,signY+13,3,4);box(ctx,'#b4543a',signX+5,signY+13,3,4);
    }else if(identity==='records'||identity==='civic'){
      box(ctx,'#d0c49c',signX-8,signY+5,16,12);box(ctx,'#778d7d',signX-5,signY+7,3,8);box(ctx,'#9d7650',signX+1,signY+7,3,8);box(ctx,'#ded3ac',signX+5,signY+7,2,8);
    }else if(identity==='temple'){
      box(ctx,'#cabb93',signX-8,signY+12,16,3);box(ctx,'#cabb93',signX-6,signY+9,12,3);box(ctx,'#cabb93',signX-4,signY+6,8,3);box(ctx,'#cabb93',signX-1,signY+3,2,3);box(ctx,'#678b88',signX-1,signY+7,2,6);
    }else if(identity==='farm'){
      box(ctx,'#82916a',signX-8,signY+12,16,4);box(ctx,'#9ea775',signX-6,signY+8,12,4);box(ctx,'#667d57',signX-3,signY+5,6,3);box(ctx,'#d3c08d',signX-1,signY+3,2,3);
    }else if(identity==='alchemy'){
      box(ctx,'#7c9990',signX-8,signY+7,6,8);box(ctx,'#c1d0b5',signX-7,signY+5,4,3);box(ctx,'#9bb5a6',signX-9,signY+6,8,2);box(ctx,'#d5bc72',signX+2,signY+5,7,3);box(ctx,'#8f7950',signX+4,signY+8,3,7);box(ctx,'#d4bb73',signX+2,signY+14,7,2);
    }else if(identity==='forge'){
      box(ctx,'#9b7950',signX-9,signY+12,18,3);box(ctx,'#c6a267',signX-7,signY+9,14,3);box(ctx,'#d0ba83',signX-5,signY+6,10,3);box(ctx,'#e19a4c',signX-2,signY+3,4,3);box(ctx,'#f1c06c',signX-1,signY+1,2,2);
    }else if(identity==='bakery'){
      box(ctx,'#956b44',signX-10,signY+7,20,9);box(ctx,'#d2ad72',signX-8,signY+8,16,6);box(ctx,'#f0d39a',signX-5,signY+7,10,5);box(ctx,'#a66c3e',signX-2,signY+11,5,4);box(ctx,'#efe0b8',signX-1,signY+10,3,1);
    }else if(identity==='tannery'){
      box(ctx,'#9c6949',signX-9,signY+6,18,10);box(ctx,'#d0a16b',signX-7,signY+7,14,7);box(ctx,'#704b3b',signX-5,signY+8,10,5);box(ctx,'#b88057',signX-3,signY+7,7,2);box(ctx,'#e2c38d',signX-1,signY+9,3,1);
    }else if(identity==='tailor'){
      box(ctx,'#5b6d75',signX-2,signY+5,4,12);box(ctx,'#92704e',signX-8,signY+6,16,2);box(ctx,'#c5aa79',signX-7,signY+8,14,7);box(ctx,'#856e78',signX-6,signY+9,12,5);box(ctx,'#e3cfaa',signX-1,signY+8,2,7);
    }else if(identity==='cartographer'){
      box(ctx,'#d4c69d',signX-10,signY+6,20,10);box(ctx,'#718776',signX-8,signY+8,16,6);box(ctx,'#c2a36c',signX-6,signY+9,3,3);box(ctx,'#a85f49',signX+3,signY+8,3,4);box(ctx,'#e8d5a8',signX-1,signY+7,2,8);
    }else if(identity==='poultry'){
      box(ctx,'#8b6040',signX-9,signY+12,18,3);box(ctx,'#e0c88e',signX-7,signY+7,8,7);box(ctx,'#c99b61',signX+1,signY+8,7,6);box(ctx,'#f0d9a5',signX-5,signY+6,4,2);box(ctx,'#bd7045',signX+6,signY+9,3,2);
    }else if(identity==='gatehouse'){
      box(ctx,'#c2b99b',signX-9,signY+5,18,12);box(ctx,'#626c61',signX-6,signY+7,12,9);box(ctx,'#c2b99b',signX-4,signY+9,8,7);box(ctx,'#796444',signX-2,signY+12,4,4);box(ctx,'#d6c797',signX-1,signY+4,2,4);
    }else if(identity==='council'){
      box(ctx,'#c8c2a5',signX-10,signY+6,20,10);box(ctx,'#777d72',signX-8,signY+8,16,6);box(ctx,'#c9b67f',signX-6,signY+9,3,4);box(ctx,'#d8d0ae',signX-1,signY+8,2,6);box(ctx,'#9d7550',signX+4,signY+9,3,4);
    }else if(identity==='registry'||identity==='archive'){
      box(ctx,'#d0c49c',signX-9,signY+5,18,12);box(ctx,'#778d7d',signX-6,signY+7,4,8);box(ctx,'#9d7650',signX,signY+7,3,8);box(ctx,'#ded3ac',signX+5,signY+7,2,8);box(ctx,'#d0c49c',signX-10,signY+4,20,2);
    }else if(identity==='market_hall'||identity==='general_store'){
      box(ctx,'#b4543a',signX-10,signY+6,20,5);box(ctx,'#d6c196',signX-10,signY+11,20,2);box(ctx,'#b4543a',signX-8,signY+13,3,4);box(ctx,'#b4543a',signX+5,signY+13,3,4);box(ctx,'#d2b783',signX-7,signY+4,14,2);
    }else if(identity==='prison'){
      box(ctx,'#777e76',signX-9,signY+5,18,12);for(let i=-6;i<=6;i+=4)box(ctx,'#343b38',signX+i,signY+6,2,10);box(ctx,'#b4b8aa',signX-9,signY+10,18,2);
    }else if(identity==='green_home'||identity==='herbal_home'||identity==='hearth_home'||identity==='shared_home'||identity==='manor'){
      const leaf=identity==='herbal_home'?'#81956d':identity==='hearth_home'?'#b66b45':identity==='manor'?'#748b94':'#82916a';
      box(ctx,'#d9cfac',signX-9,signY+5,18,12);box(ctx,leaf,signX-6,signY+7,12,2);box(ctx,leaf,signX-4,signY+9,8,2);box(ctx,'#a45f45',signX-5,signY+12,7,3);box(ctx,'#dfc38a',signX+5,signY+5,2,5);
    }else{
      box(ctx,'#89937b',signX-8,signY+6,16,10);box(ctx,'#c3b58d',signX-6,signY+8,12,1);box(ctx,'#c3b58d',signX-6,signY+12,9,1);box(ctx,'#c3b58d',signX+4,signY+10,2,2);
    }
    for(const {x,y} of g.windows){
      box(ctx,'#3b302a5c',x-27,y-22,55,40);draw(ctx,'window_wood',x,y+16,40);
    }
    for(const room of g.rectangles.filter(room=>Math.abs(room.t-t)<1)){
      if(room.r-room.l<160)continue;
      const xx=room.l+(room.r-room.l)*.13,yy=t-47;
      if(g.windows.some(win=>Math.abs(win.x-xx)<55))continue;
      // Bandeirolas nos quartos e salões ocupam o plano vertical, acima da mobília.
      const ink=program.template==='detention'?'#55615a':theme.rug;
      box(ctx,'#493927',xx-13,yy,27,3);box(ctx,'#d0b180',xx-14,yy,3,3);
      box(ctx,ink,xx-10,yy+3,21,22);box(ctx,ink,xx-7,yy+25,15,3);box(ctx,ink,xx-3,yy+28,7,2);
      box(ctx,'#d8bc88',xx-8,yy+4,1,17);box(ctx,'#d8bc88',xx+8,yy+4,1,17);
      box(ctx,'#d8bc88',xx-2,yy+8,5,10);box(ctx,'#d8bc88',xx-5,yy+11,11,3);
    }
    for(const gap of g.gaps){
      if(gap.vertical){
        box(ctx,'#423c311f',gap.line-5,gap.a,9,gap.b-gap.a);
      }else{
        box(ctx,'#4a3b2d42',gap.a,gap.line-1,gap.b-gap.a,4);
        box(ctx,'#d2b28570',gap.a,gap.line+2,gap.b-gap.a,1);
      }
    }
    for(const x of [l-12,r]){
      box(ctx,'#372e29',x,t-68,12,b-t+80);box(ctx,theme.cap,x+2,t-66,7,b-t+74);box(ctx,'#715842',x+7,t-64,4,b-t+72);
      for(let y=t+18;y<b;y+=70)box(ctx,'#604536',x+1,y,9,3);
    }
    const door=(l+r)/2,half=g.threshold/2;
    for(const [a,z] of [[l,door-half],[door+half,r]]){
      box(ctx,'#332e26',a,b,z-a,13);box(ctx,theme.cap,a,b-3,z-a,5);box(ctx,theme.beam,a,b+3,z-a,7);
    }
    // O vão visto de dentro segue o mesmo endereço e a mesma escala da folha na rua.
    for(const x of [door-half-6,door+half]){
      box(ctx,theme.beam,x,b-16,6,28);box(ctx,theme.cap,x+1,b-16,3,26);
    }
    for(let j=0;j<3;j++){const spread=2+j*2;
      box(ctx,'#4c4337',door-half-spread,b+j*4,g.threshold+2*spread,5);
      box(ctx,'#c5ac86',door-half-spread+1,b+j*4,g.threshold+2*spread-2,2);
    }
  }
  // Peças cujo volume e perspectiva não correspondem a um caixote da arte genérica.
  function fixture(name,house){
    if(house==='House_Fishery'){
      if(name==='cleaning_table')return {type:'fishBench',width:178,height:56,depth:30};
      if(name==='basket_store')return {type:'fishCrates',width:66,height:52,depth:18};
      if(name==='net_rack'||name==='rod_rack')return {type:'fishRack',variant:name==='net_rack'?0:1,width:62,height:60,depth:12};
      if(name==='decor_mill_mechanism')return {type:'fishScale',width:42,height:49,depth:14};
    }
    if(house==='House_Pip'){
      if(name==='letter_sorting_table')return {type:'letterTable',width:76,height:39,depth:19};
      if(name==='decor_route_bags')return {type:'travelBags',width:54,height:51,depth:16};
      if(name==='visitor_bench')return {type:'pipBench',width:72,height:31,depth:17};
    }
    if(house==='House_Inn'&&/^table_0[123]$/.test(name))return {type:'innTable',width:64,height:32,depth:18};
    if(house==='House_Temple'&&/^bench_0[1-8]$/.test(name))return {type:'pew',width:154,height:33,depth:17};
    if(house==='House_Temple'&&/^decor_niche_/.test(name))return {type:'shrine',width:32,height:53,depth:12};
    if(house==='House_Bakery'){
      if(name==='oven'||name==='oven_02')return {type:'oven',width:86,height:74,depth:29};
      if(name==='bread_shelf')return {type:'breadShelf',width:64,height:63,depth:15};
      if(name==='bread_display')return {type:'breadShelf',width:68,height:36,depth:18};
      if(name==='preparation_table')return {type:'dough',width:77,height:38,depth:18};
    }
    if(/^display_0[123]$/.test(name))return {type:'stall',stock:Number(name.slice(-1)),width:60,height:38,depth:17};
    if(name==='stock_shelf')return {type:'stores',width:66,height:67,depth:13};
    if(/^(?:book_shelf|closed_archive_shelf|form_shelf)/.test(name))return {type:'documents',width:55,height:65,depth:13};
    if(name==='bath_tub')return {type:'tub',width:88,height:49,depth:26};
    if(name==='privacy_screen')return {type:'screen',width:49,height:51,depth:8};
    if(name==='kanthor_altar')return {type:'altar',width:70,height:51,depth:22};
    if(/(?:decor_.*(?:map|board)|decor_route_bags)/.test(name))return {type:'board',width:45,height:44,depth:9};
    if(/decor_mannequin/.test(name))return {type:'dress',width:30,height:48,depth:8};
    if(/barred_gate_/.test(name))return {type:'bars',width:43,height:55,depth:7};
    if(name==='service_gruta_thermal_bath')return {type:'towels',width:34,height:25,depth:13};
    if(name.startsWith('counter_'))return {type:'counter',width:name==='counter_npc_renko'?140:81,height:42,depth:17};
    return null;
  }
  function drawFixture(ctx,f,x,y){
    const w=f.width,h=f.height;
    ctx.save();ctx.translate(Math.round(x-w/2),Math.round(y-h));
    const b=(color,l,t,r,k)=>box(ctx,color,l,t,r,k);
    const fish=(fx,fy,color,light)=>{
      b('#273b3a',fx+2,fy+4,18,7);b(color,fx+2,fy+2,15,7);b(light,fx+5,fy+3,9,2);
      b(color,fx+17,fy+4,4,2);b(color,fx+20,fy+2,3,2);b(color,fx+20,fy+6,3,2);
      b(light,fx+8,fy+9,5,2);b('#e9dfbc',fx+11,fy+4,2,2);b('#262c29',fx+12,fy+4,1,1);
      b('#d8eee1',fx+4,fy+1,4,1);b('#78a99a',fx+6,fy+9,5,1);
    };
    if(f.type==='fishBench'){
      // Fachada de tábuas e rodapé com ferragens. O gelo repousa no tampo.
      b('#34211e',0,13,w,h-13);b('#764026',3,16,w-6,h-20);
      for(let xx=5;xx<w-10;xx+=13){
        b('#9f6032',xx,35,11,17);b('#bf8145',xx,35,2,15);
        b('#61331f',xx+6,40,1,6);b('#4b2923',xx+2,48,2,2);
      }
      b('#d69851',2,14,w-4,18);b('#efbd73',3,15,w-6,2);b('#5a3424',2,33,w-4,3);
      for(const xx of [4,w-13]){b('#4a2d23',xx,33,9,20);b('#d6a060',xx+2,36,4,4);}
      const inset=Math.max(3,Math.round(w*.045)),trayW=Math.round(w*.58),trayX=Math.round(w*.08);
      b('#3e3027',2,h-9,w-4,8);b('#664832',4,h-13,w-8,7);b('#b28754',5,h-13,w-10,2);
      b('#46615f',trayX,17,trayW,22);b('#a7beb0',trayX+2,17,trayW-4,4);b('#dae2c9',trayX+5,19,trayW-10,2);b('#73928a',trayX+2,36,trayW-4,2);
      for(let i=0;i<8;i++){const xx=trayX+8+i*(trayW-20)/7;b('#dce3d0',xx,24+(i%2),5,6);b('#eef0dc',xx+1,23+(i%2),3,2);b('#91b3ad',xx+2,30+(i%2),4,1);}
      fish(trayX+Math.round(trayW*.25),25,'#6d9590','#bfdbcc');fish(trayX+Math.round(trayW*.57),25,'#bd704a','#e4ab69');
      // Tábua e faca tornam a área de preparo distinta da exposição de gelo.
      b('#806243',Math.round(w*.72),h-28,Math.round(w*.2),9);b('#d3b27a',Math.round(w*.73),h-29,Math.round(w*.18),2);
      b('#d5d0b3',Math.round(w*.79),h-38,2,10);b('#5a5647',Math.round(w*.785),h-40,4,3);
      b('#48443a',w-inset-27,5,23,16);b('#9d936f',w-inset-25,4,19,14);b('#d6c69b',w-inset-23,6,15,10);b('#e0e5cf',w-inset-19,7,5,3);b('#c6d4c5',w-inset-7,6,2,9);
      b('#765d3c',w-inset-20,12,11,5);b('#e1c58a',w-inset-18,13,7,2);b('#352c25',w-inset-12,8,4,3);
      const shimmer=Math.floor(((typeof performance!=='undefined'?performance.now():Date.now())/190)%7);
      b('#f3f0d4bd',12+shimmer*7,20,3,1);b('#c8e6dbac',14+shimmer*7,22,2,1);
    }else if(f.type==='fishDisplay'){
      const inset=w>100?8:1,glassY=h>45?7:6,glassH=h>45?23:14;
      b('#3b2c23',inset,h-8,w-inset*2,7);b('#785539',inset+2,glassY+10,w-inset*2-4,h-glassY-18);b('#bd9360',inset+3,glassY+10,w-inset*2-6,3);b('#57402d',inset+4,glassY+14,w-inset*2-8,2);
      b('#49615d',inset+5,glassY,w-inset*2-10,glassH);b('#c5d1bd',inset+6,glassY,w-inset*2-12,4);b('#e1e4d1',inset+9,glassY+2,w-inset*2-18,2);b('#97b4aa',inset+7,glassY+glassH-3,w-inset*2-14,2);
      if(w>100){
        // Peixe de balcão grande sobre gelo; a silhueta não se repete em uma fileira de cópias.
        fish(Math.round(w*.27),glassY+7,'#6f9792','#c9e0d2');fish(Math.round(w*.58),glassY+6,'#c07b48','#e9b770');
        for(let i=0;i<9;i++){const xx=inset+11+i*13;b('#edf0dc',xx,glassY+3+(i%2),5,2);b('#9dbbb0',xx+2,glassY+5,3,2);}
        b('#61432d',w/2-2,h-23,4,14);b('#8c6540',w/2-18,h-12,36,4);b('#c1935a',w/2-16,h-9,32,2);
      }else{fish(9,glassY+2,'#6f9792','#c9e0d2');fish(38,glassY+2,'#c07b48','#e9b770');}
      const shimmer=Math.floor(((typeof performance!=='undefined'?performance.now():Date.now())/230)%3);
      b('#e5f1db9a',inset+14+shimmer*11,glassY+glassH+1,3,1);b('#bfded69a',inset+16+shimmer*11,glassY+glassH+3,2,1);
    }else if(f.type==='fishCrates'){
      b('#342c25',4,h-8,w-8,7);b('#704c30',3,15,29,29);b('#986d3f',5,17,25,23);b('#b98a50',6,18,23,3);
      b('#513a2b',8,24,20,2);b('#d6bf90',11,27,3,9);b('#596f67',17,26,9,10);b('#50392a',35,25,27,22);b('#9a6d3d',37,27,23,17);b('#be9257',38,27,21,2);
      for(let i=0;i<4;i++)b('#62452e',40+i*5,31,3,10);b('#d0c29b',45,23,11,2);b('#738c86',48,21,7,2);
    }else if(f.type==='fishRack'){
      b('#48372b',3,7,w-6,5);b('#9b754a',5,8,w-10,2);
      for(const xx of [6,w-11]){b('#4e392b',xx,9,5,h-13);b('#b08652',xx+1,10,2,h-16);}
      for(const yy of [20,37]){b('#523d2d',6,yy,w-12,4);b('#bb925e',7,yy,w-14,1);}
      if(f.variant===0){
        for(let yy=22;yy<48;yy+=5)for(let xx=9;xx<54;xx+=6){b('#b4ae8a',xx+((yy/5)%2),yy,1,4);b('#81775c',xx,yy+3,6,1);}
        for(const [xx,yy,c] of [[15,15,'#c28b54'],[31,15,'#7f9c8b'],[45,15,'#c28b54']]){b('#694730',xx,yy,7,8);b(c,xx+1,yy+1,5,5);b('#e4c68a',xx+2,yy-2,3,2);b('#d3bd88',xx+3,yy+8,1,5);}
      }else{
        for(let i=0;i<5;i++){const xx=9+i*9;b('#59402d',xx,20,2,22);b('#b88b54',xx+1,21,1,16);b('#7d8c7b',xx-2,39,6,3);}
        for(const [xx,yy] of [[13,15],[31,16],[49,15]]){b('#6c432e',xx,yy,6,8);b('#bb7845',xx+1,yy+1,4,5);b('#e2bd79',xx+2,yy-2,2,2);}
        b('#d7c18e',8,45,44,2);b('#d7c18e',9,47,2,5);b('#d7c18e',50,47,2,5);
      }
    }else if(f.type==='fishScale'){
      b('#503b2c',4,h-8,w-8,6);b('#8a6540',7,h-13,w-14,7);b('#c5a36b',8,h-14,w-16,2);b('#5c5546',w/2-2,13,4,25);b('#ad9360',w/2-13,17,26,3);b('#cbb57e',w/2-1,17,2,3);
      for(const xx of [w/2-12,w/2+9]){b('#78694e',xx,20,2,9);b('#a99a70',xx-5,29,12,2);b('#bbc8b1',xx-4,27,10,2);}
      b('#74684f',w/2-7,7,14,6);b('#d4c79d',w/2-5,8,10,3);b('#f0e2b3',w/2-1,9,3,1);
    }else if(f.type==='letterTable'){
      b('#483527',3,h-8,w-6,7);b('#8a623c',5,h-14,w-10,8);b('#c09a64',6,h-14,w-12,2);
      for(const [i,c] of ['#d4c39b','#c9d3bd','#b77f59','#e1d7b5'].entries()){const xx=10+i*14,yy=12+(i%2)*4;b('#563d2b',xx+2,yy+2,12,9);b(c,xx,yy,12,9);b('#eee2be',xx+2,yy+2,8,1);b('#9a7650',xx+3,yy+5,6,1);b('#e6dcc0',xx+8,yy+6,2,2);}
      b('#584332',w-20,7,10,11);b('#c7a56a',w-18,8,6,8);b('#e7d19b',w-17,10,4,2);
    }else if(f.type==='travelBags'){
      b('#392d27',5,h-7,w-10,6);b('#725037',6,24,23,20);b('#a47a49',8,26,19,16);b('#56402c',32,17,18,27);b('#8f6840',34,19,14,22);b('#b58b56',35,20,12,2);
      for(const xx of [11,37]){b('#61462f',xx,23,3,5);b('#d0aa6c',xx+1,24,1,2);}b('#806341',12,20,12,2);b('#9a7850',37,15,10,2);b('#d5bc8c',18,31,4,4);b('#d5bc8c',39,29,4,4);
    }else if(f.type==='pipBench'){
      b('#4a3528',3,16,w-6,13);b('#91663e',6,17,w-12,9);b('#c09658',5,16,w-10,2);b('#543b2a',8,27,6,3);b('#543b2a',w-14,27,6,3);b('#a87b48',10,28,2,3);b('#a87b48',w-12,28,2,3);b('#758478',w/2-5,12,10,4);b('#d3c69e',w/2-3,10,6,2);
    }else if(f.type==='innTable'){
      b('#493528',3,h-8,w-6,7);b('#775438',4,12,w-8,12);b('#be925b',6,12,w-12,3);b('#d2b077',8,15,w-16,1);b('#61432d',7,21,w-14,2);b('#b74733',w/2-8,5,16,7);b('#d8bd8b',w/2-6,6,12,4);b('#caa873',w/2-2,7,4,2);b('#eadcb5',w/2-1,3,2,3);
    }else if(f.type==='pew'){
      for(const x of [3,w-11]){
        b('#433424',x,16,8,17);b('#9a7145',x+2,19,3,13);b('#362c22',x-1,31,10,2);
      }
      b('#563c27',1,6,w-2,13);b('#9f7544',3,7,w-6,8);b('#bb915a',2,6,w-4,2);
      b('#6b482c',2,13,w-4,3);b('#b58c56',4,16,w-8,8);b('#d5ad70',3,21,w-6,2);
      b('#593e29',3,23,w-6,4);
      for(const x of [0,w-6]){b('#573d27',x,3,6,21);b('#b08a53',x+1,1,4,15);b('#dfbb7c',x+2,0,2,3);}
      for(const x of [10,34,58,82])b('#8a643f',x,9,1,5);
    }else if(f.type==='shrine'){
      b('#55594f',2,46,28,6);b('#898a77',5,40,22,7);b('#acaa8a',7,24,18,17);
      b('#5c665d',4,16,24,8);b('#b9b99e',5,15,22,4);b('#88714e',9,13,14,3);
      for(const [x,hh] of [[10,8],[16,12],[21,6]]){b('#dace9a',x,13-hh,3,hh);b('#ffe1a0',x+1,10-hh,1,3);}
    }else if(f.type==='oven'){
      b('#52443b',w-26,1,14,35);b('#9c7054',w-24,3,10,28);b('#594337',w-28,0,18,4);
      b('#514841',2,38,w-4,31);b('#76685a',4,48,w-8,19);b('#9d8973',5,60,w-10,5);
      for(let y=6;y<=46;y+=4){
        const half=Math.floor(Math.sqrt(Math.max(0,1-((45-y)/42)**2))*40);
        b('#624b40',43-half,y,2*half,4);b('#b48b66',44-half,y,2*half-2,3);
        for(let x=44-half+((y/4)%2)*6;x<42+half;x+=13)b('#886552',x,y,1,3);
      }
      for(let y=26;y<=48;y++){const half=Math.floor(Math.sqrt(Math.max(0,1-((48-y)/23)**2))*21);
        b('#705246',43-half,y,2*half,1);if(half>4)b('#392c29',47-half,y,2*half-8,1);}
      const ember=Math.floor(((typeof performance!=='undefined'?performance.now():Date.now())/230)%3);
      for(let x=30;x<59;x+=4){const h1=3+(x*5+ember*3)%8;b('#a34226',x,48-h1,5,h1);b('#ef9644',x+1,48-h1/2,3,h1/2);if((x/4+ember)%3===0)b('#ffd27a',x+2,47-h1,1,2);}
      b('#473d34',3,49,w-6,7);b('#bcab8c',2,48,w-4,3);
      b('#4e4034',17,59,15,6);b('#584837',49,59,18,6);b('#52483d',0,68,w,5);
    }else if(f.type==='breadShelf'||f.type==='dough'){
      const tall=f.type==='breadShelf'&&h>40;
      for(const x of [2,w-7]){b('#523c2b',x,tall?0:12,5,h-(tall?0:12));b('#b08557',x+1,tall?1:13,2,h-(tall?2:14));}
      const levels=tall?[14,34,54]:[23];
      for(const y of levels){
        b('#9a7249',3,y-5,w-6,6);b('#e0bc83',1,y,w-2,2);b('#60452e',1,y+2,w-2,4);
        if(f.type==='dough'){b('#b59770',8,y-7,31,6);b('#e2cc99',11,y-9,15,5);b('#e7d7ad',17,y-10,5,3);
          b('#724e33',w-30,y-5,22,2);b('#c69e65',w-27,y-7,15,4);}
        else for(let j=0;j<3;j++){const x=6+j*17;
          b('#714b2d',x,y-6,14,5);b('#c58a47',x+1,y-8,12,5);b('#dbac67',x+3,y-9,8,3);
          b('#f0cc89',x+4,y-8,2,3);b('#f0cc89',x+8,y-7,2,2);}
      }
    }else if(f.type==='stall'||f.type==='stores' ||f.type==='documents'){
      const low=f.type==='stall',shelfLevels=low?[h-10]:[h-7,h-25,h-44];
      b('#47382a',3,low?13:3,w-6,h-(low?13:3));b('#765437',5,low?15:5,w-10,h-(low?18:9));
      for(const x of [2,w-6]){b('#4d362a',x,low?15:0,5,h-(low?15:0));b('#c69c69',x+1,low?15:0,1,h-(low?15:0));}
      for(const [i,level] of shelfLevels.entries()){
        const stock=low?f.stock:i+1;
        if(f.type==='documents'){
          for(let j=0;j<8;j++){const hh=8+(j*3+i)%7,x=7+j*5;
            b(['#764b40','#5c7272','#786548','#4d5d44'][(i+j)%4],x,level-hh,4,hh);
            b('#d2ba83',x,level-hh+2,3,1);}
        }else if(stock===1){
          for(const [j,hh] of [12,14,9].entries()){
            const x=9+j*14;b('#513d2c',x,level-hh,11,hh);
            b(['#b98b56','#9d8350','#c29e65'][j],x+1,level-hh+2,9,hh-2);
            b('#e1c693',x+3,level-hh-1,5,3);b('#645135',x+3,level-hh+3,5,1);}
        }else if(stock===2){
          for(let j=0;j<4;j++){const x=7+j*11;
            b('#3a4740',x,level-9,9,9);b(['#578774','#987154','#768e96','#72865d'][j],x+1,level-8,7,7);
            b('#a6a985',x+3,level-13,3,5);b('#c5ac82',x+2,level-14,5,2);b('#dbe4c5',x+2,level-7,2,2);}
        }else{
          for(let j=0;j<3;j++){const x=7+j*15;b('#584735',x,level-9,14,9);b('#aa835b',x+1,level-8,12,7);
            b('#dfc18b',x+6,level-8,2,7);b('#c3a67a',x+1,level-4,12,1);}
        }
        b('#3e3126',1,level,w-2,4);b('#cead75',2,level,w-4,2);
      }
      if(low){b('#594435',4,h-6,w-8,5);b('#ac824f',7,h-5,w-14,2);}
    }else if(f.type==='counter'){
      b('#483323',0,9,w,29);b('#664a31',3,16,w-6,22);b('#8b603a',5,18,w-10,16);
      for(let i=7;i<w-9;i+=17){b('#704b30',i,19,14,13);b('#b8874b',i,18,14,2);b('#a77c4a',i,20,2,10);}
      b('#3c3126',0,7,w,3);b('#cbac77',2,3,w-4,9);b('#b5915c',2,10,w-4,4);b('#e0c48b',2,12,w-4,2);
      for(let i=3;i<w;i+=16)b('#a47d4f',i,5,1,5);
      b('#4c3423',3,h-4,w-6,3);b('#8d6644',5,h-2,5,2);b('#8d6644',w-10,h-2,5,2);
      b('#806043',w-21,3,13,5);b('#e8d9a9',w-20,2,11,4);b('#82715c',w-17,3,5,1);
    }else if(f.type==='tub'){
      for(const [t,l,k,color] of [[11,1,19,'#493b2b'],[8,7,27,'#806443'],[6,13,33,'#97764a'],[3,20,37,'#b49663']])b(color,l,t,w-2*l,k);
      b('#574c3b',9,30,w-18,8);b('#a68a5c',12,34,w-24,6);b('#776446',15,40,w-30,5);b('#705235',19,44,w-38,4);
      for(let i=17;i<w-13;i+=10)b('#806443',i,32,2,11);
      b('#e2c391',9,12,w-18,15);b('#c9ac7e',15,7,w-30,26);b('#7f9d8e',13,15,w-26,11);b('#658d89',18,10,w-36,18);b('#a6cbc0',21,12,w-42,3);b('#c4d7bc',26,20,20,2);
    }else if(f.type==='altar'){
      b('#57544c',2,33,w-4,14);b('#8b897b',6,30,w-12,12);b('#a9a492',8,36,w-16,6);
      b('#55534d',0,23,w,7);b('#cac5ad',2,17,w-4,8);b('#827654',w/2-10,17,20,17);b('#b6a05e',w/2-6,21,12,10);
      for(const xx of [8,w-13]){b('#968352',xx-2,13,8,4);b('#dfc997',xx,4,4,10);b('#f6cd76',xx+1,0,2,4);}
      b('#785237',27,13,16,4);b('#dacf9c',28,11,14,4);
    }else if(f.type==='towels'){
      b('#574333',2,13,29,10);b('#8c6a42',4,12,26,6);
      for(let i=0;i<3;i++){b(i===1?'#92afa6':'#d3ceb6',4+i,9-i*3,24-i*2,3);b('#e4dec5',6+i,8-i*3,20-i*2,1);}
    }else if(f.type==='dress'){
      b('#654833',13,3,4,42);b('#604731',4,44,22,3);b('#ab895d',11,1,8,6);b('#6f5952',5,7,20,7);
      b('#66787c',8,13,14,14);b('#53646f',6,25,18,13);b('#cba36c',8,21,14,3);
    }else if(f.type==='bars'){
      b('#42483f',1,1,w-2,4);b('#484b43',1,h-7,w-2,6);
      for(let i=3;i<w-2;i+=7){b('#373b39',i,3,4,h-6);b('#a0a49a',i+1,3,1,h-6);}
      b('#646c65',1,h*.55,w-2,3);
    }else{
      const board=f.type==='board';
      for(const xx of [4,w-8]){b('#513e2b',xx,4,4,h-4);b('#aa8655',xx,4,1,h-4);}
      b('#4b3828',0,2,w,h-11);b('#906f4b',2,4,w-4,h-16);b(board?'#c9b27d':'#889380',5,7,w-10,h-22);
      if(board){b('#658b7c',9,9,7,10);b('#658b7c',14,15,10,6);b('#987651',22,10,8,2);b('#9f614a',25,18,4,4);}
      else{for(const xx of [14,31])b('#5f5843',xx,3,3,h-13);b('#c5b895',6,15,5,2);b('#c5b895',23,23,5,2);}
    }
    ctx.restore();
  }
  // A cobertura recua antes de o jogador alcançar a passagem para os fundos.
  function shopFront(ctx,g,feet,draw,cam){
    const {l,r,b}=g.frame,y=g.rectangles.find(a=>a.id==='millwork').t;
    const cover=Math.max(0,Math.min(1,(feet-b+195)/92));
    if(!cover)return;
    ctx.save();ctx.globalAlpha*=cover;
    const fill=(c,x,t,w,h)=>box(ctx,c,l+x,y+t,w,h);
    const w=r-l,door=w*.75;
    fill('#211e19',-22,cam.top-y-4,w+44,Math.max(0,y-cam.top-65));
    fill('#38211b',-11,-94,w+22,93);
    for(let j=0;j<8;j++){
      fill(['#9e603a','#a86c42','#9d5c32'][j%3],0,-86+j*10,w,9);
      fill('#cc8951',0,-86+j*10,w,1);
    }
    for(const pos of [-7,111,216,371,480,w-4]){
      fill('#43271e',pos,-92,12,92);fill('#784224',pos+2,-89,7,86);fill('#ae7241',pos+2,-89,2,86);
      for(const dy of [-82,-13])fill('#d59955',pos+4,dy,3,3);
    }
    fill('#de9e57',-9,-93,w+18,3);fill('#54361f',0,-9,w,7);fill('#c48a50',0,-9,w,2);
    for(const xx of [57,w-50])draw(ctx,'window_wood',l+xx,y-19,48);
    draw(ctx,'door_wood',l+w*.25,y+1,60,35);
    // A abertura clara coincide com o vão transitável da cozinha.
    fill('#3e261c',door-47,-68,94,69);fill('#725237',door-40,-62,80,54);
    for(let j=0;j<5;j++)fill('#ab7547',door-40,-20+4*j,80,3);
    fill('#e0ae67',door-48,-70,96,4);
    for(let j=-4;j<=4;j++){
      const n=34-Math.abs(j)*3;fill('#194b50',door+j*9-4,-61,9,n);
      fill('#63a899',door+j*9-4,-61,2,n);fill('#f2c982',door+j*9-4,-64+n,9,2);
    }
    const cx=w/2;
    fill('#39271f',cx-60,-75,120,56);fill('#e2a45a',cx-58,-73,116,52);
    fill('#1e4949',cx-55,-70,110,46);fill('#143438',cx-52,-66,104,38);
    for(let j=-10;j<=10;j++){
      const span=Math.round(Math.sqrt(100-j*j)*2.8);
      fill(j<0?'#5ca7a8':'#c0dfc1',cx-7-span,-47+j,span*2,1);
      fill('#d8a157',cx+18+Math.abs(j),-47+j,17-Math.abs(j),1);
    }
    fill('#e1f6db',cx-25,-53,6,6);fill('#142c30',cx-24,-52,3,3);
    for(let j=0;j<8;j++){
      fill('#4e8c85',cx-11+j,-57-j,16-j,1);fill('#699b8d',cx-6+j,-45+j,11-j,1);
      fill('#275954',cx-15+Math.round(Math.sin(j*.46)*2),-52+j,2,1);
    }
    for(const xx of [-5,3,11])fill('#93bda3',cx+xx,-52,2,5);
    for(const xx of [cx-72,cx+72]){
      fill('#412618',xx-2,-87,4,30);fill('#3d2b20',xx-9,-63,18,27);
      fill('#f49d32',xx-6,-59,12,19);fill('#fff1a5',xx-4,-56,8,13);
      fill('#694424',xx-10,-63,20,4);fill('#ab7639',xx-10,-39,20,3);
    }
    ctx.restore();
  }
  function roomDoor(g,d,k,touch,draw){
    g.save();g.translate(Math.round(d.x),Math.round(d.y));
    const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
    // O vão revela as tábuas do outro lado, mantendo batentes e soleira fixos.
    rect('#2d1916',-23,-57,46,58);
    if(k>0){
      for(let j=0;j<6;j++){
        const y=-52+8*j;
        rect(j%2?'#895536':'#79462b',-17,y,34,7);
        rect('#ab7245',-17,y,34,1);
        rect('#44261b',j%2?-7:9,y,1,7);
      }
      const shade=g.createLinearGradient(0,-52,0,-4);
      shade.addColorStop(0,'#1d1110dc');shade.addColorStop(1,'#2815122b');
      rect(shade,-17,-52,34,48);
    }
    for(const x of [-22,17]){
      rect('#784122',x,-53,5,53);rect('#c78345',x,-53,1,51);
      rect('#482616',x,-8,5,8);rect('#ae6e36',x,-8,5,2);
    }
    rect('#3d2016',-24,-58,48,6);rect('#a56130',-23,-57,46,4);
    rect('#edb465',-23,-57,46,1);rect('#ad713f',-17,-4,34,4);
    rect('#d49856',-17,-4,34,1);
    g.translate(-17,-3);
    // A folha gira na dobradiça, sem recortar o topo ou reduzir a moldura.
    const angle=k*1.27;
    g.transform(Math.cos(angle)-Math.abs(touch)*.035,-.15*Math.sin(angle)+.026*touch,0,1,0,0);
    draw(g,'door_wood',17,0,50,0,34);
    if(k)rect('rgba(38,19,12,'+k*.32+')',0,-50,34,50);
    g.restore();
  }
  const api={roomDoor,floorPlan,measure,palette,threshold,place,agruparMesa,wall,architecture,fixture,drawFixture,shopFront};
  globalThis.InterioresUrbanos=api;if(typeof module!=='undefined')module.exports=api;
})();
