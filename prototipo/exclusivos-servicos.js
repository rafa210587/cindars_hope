// Interiores de serviços. Recortes em pixels da folha, limites finais exclusivos.
// O ponto de apoio no piso é compartilhado com a geometria da casa.
(()=>{
  'use strict';
  const cuts={
    arquivo:[
      [10,78,304,313],[373,16,567,313],[685,16,885,313],[944,63,1249,312],
      [9,363,304,604],[370,376,569,596],[653,396,912,604],[946,355,1250,602],
      [19,655,295,901],[332,679,606,901],[629,665,938,903],[975,646,1218,906],
      [69,943,246,1246],[381,943,563,1246],[654,944,912,1242],[940,989,1253,1209]
    ],
    estalagem:[
      [19,36,307,309],[334,46,611,309],[665,34,904,309],[950,75,1242,305],
      [13,385,306,600],[333,351,608,605],[651,405,909,584],[947,353,1234,599],
      [12,635,309,924],[347,640,590,927],[670,628,895,934],[961,631,1224,934],
      [23,976,296,1229],[327,989,615,1227],[654,958,905,1229],[952,978,1234,1227]
    ],
    mercado:[
      [53,28,310,310],[350,28,605,310],[651,112,902,309],[948,90,1198,309],
      [35,391,320,610],[364,320,590,616],[635,355,906,611],[926,397,1217,610],
      [73,635,283,911],[357,645,594,901],[630,724,913,890],[944,633,1197,907],
      [51,997,303,1214],[340,936,609,1219],[646,912,895,1231],[929,954,1211,1225]
    ],
    templo:[
      [25,32,341,304],[362,76,605,298],[686,16,888,300],[995,12,1199,302],
      [14,395,308,606],[330,316,623,616],[706,322,862,620],[980,317,1211,620],
      [39,654,276,931],[301,684,638,919],[688,638,889,928],[956,715,1230,922],
      [8,967,301,1221],[343,957,602,1218],[626,976,950,1215],[986,962,1229,1215]
    ]
  };
  const images={};
  cuts.banco=[[28,80,2140,675]];
  for(const name of Object.keys(cuts)){
    if(typeof Image==='undefined')break;
    const image=images[name]=new Image();
    image.src=name==='banco'?'arte/banco-kanthor.png':'arte/exclusivos-servicos-'+name+'.png';
  }
  const ready=()=>Object.keys(cuts).every(key=>images[key]?.complete&&images[key].naturalWidth>0);
  // Folha, índice, largura, altura e resposta ao uso em unidades de cena.
  const catalog={
    Archive:{
      counter_npc_thalindra:['arquivo',0,76,49,'pagina'],book_shelf_w:['arquivo',1,46,70],
      book_shelf_e:['arquivo',2,46,70],research_table:['arquivo',3,65,47],
      analysis_bench:['arquivo',4,56,46],decor_scrolls:['arquivo',5,37,41],
      decor_specimens:['arquivo',6,44,36],service_thalindra_analysis:['arquivo',7,55,46,'cristal']
    },
    Chamber:{
      decor_notice_board:['arquivo',8,48,42],council_table:['arquivo',9,76,53],
      velorin_desk:['arquivo',10,60,45],decor_seal:['arquivo',11,37,37],
      archive_shelf_01:['arquivo',12,38,63],archive_shelf_02:['arquivo',13,38,63]
    },
    Inn:{
      counter_npc_orlan:['estalagem',0,76,56,'caneca'],counter_npc_gruta:['estalagem',1,74,55,'sino'],
      Station_CookingStation:['estalagem',2,45,53,'panela'],service_orlan_daily_dish:['estalagem',3,65,45,'prato'],
      bath_tub:['estalagem',4,85,55],privacy_screen:['estalagem',5,57,56],
      service_gruta_thermal_bath:['estalagem',6,39,28,'banho'],food_store:['estalagem',7,42,37],
      lareira:['estalagem',8,91,85],tonel:['estalagem',9,55,64],
      adega:['estalagem',10,50,67],despensa:['estalagem',11,57,66],
      malas:['estalagem',12,45,38],barris:['estalagem',13,62,54]
    },
    Manor:{
      pantry:['mercado',5,43,58],meal_table:['estalagem',3,59,43],
      decor_map:['arquivo',14,48,53],sofa:['arquivo',15,63,40],
      stove:['estalagem',14,46,49],linen_store:['estalagem',15,44,37],
      library_shelf:['templo',3,42,64],study_desk:['templo',12,55,45],
      visiting_table:['templo',13,50,51],dining_table:['templo',14,60,42]
    },
    MarketHall:{
      display_table_01:['mercado',0,73,76],display_table_02:['mercado',1,73,76],
      decor_goods_01:['mercado',2,40,31],decor_goods_02:['mercado',3,40,35],
      Station_Workbench:['mercado',4,65,48,'aparas'],stock_shelf:['mercado',5,61,76],
      decor_notice_board:['arquivo',8,48,42]
    },
    Prison:{
      register_table:['mercado',6,52,47],visitor_bench:['mercado',7,58,34],
      uniform_chest:['mercado',8,40,50],decor_weapon_rack:['mercado',9,36,39],
      cell_bench_01:['mercado',10,52,29],cell_bench_02:['mercado',10,52,29],
      decor_cell_wash_01:['mercado',11,41,44],decor_cell_wash_02:['mercado',11,41,44],
      service_store:['mercado',12,41,35],barred_gate_01:['mercado',13,44,53],barred_gate_02:['mercado',13,44,53]
    },
    Registry:{
      form_shelf:['mercado',14,49,66],authentication_table:['mercado',15,50,45],
      counter_npc_mara:['templo',0,76,49,'livro'],farm_registry:['templo',1,51,44,'selo'],
      closed_archive_shelf_01:['templo',2,45,65],closed_archive_shelf_02:['templo',2,45,65]
    },
    Temple:{
      ...Object.fromEntries(Array.from({length:8},(_,i)=>['bench_0'+(i+1),['banco',0,132,33]])),
      kanthor_altar:['templo',5,62,61],decor_niche_w:['templo',6,28,56],
      decor_niche_e:['templo',6,28,56],materials_cabinet:['templo',7,42,60],
      consultation_table:['templo',8,43,46],counter_npc_corvus:['templo',9,79,49,'calice'],
      archive_shelf:['templo',10,45,65],offerings_store:['templo',11,43,34]
    }
  };
  function response(g,kind,w,h,t){
    const cycle=t%1;
    const wave=Math.sin(t*13);
    const pixel=(x,y,width,height,color)=>{
      g.fillStyle=color;
      g.fillRect(Math.round(x),Math.round(y),width,height);
    };
    if(kind==='pagina'||kind==='livro'){
      const x=w*.5,y=h*(kind==='livro' ? .39 : .24);
      const edge=Math.round(11*Math.cos(2*Math.PI*cycle));
      const rise=Math.round(7*Math.abs(Math.sin(2*Math.PI*cycle)));
      for(let i=0;i<Math.abs(edge);i++){
        const top=y-rise*i/Math.abs(edge);
        pixel(x+i*Math.sign(edge),top,1,7,'#fff1c4');
        pixel(x+i*Math.sign(edge),top+7,1,1,'#a2713e');
      }
    }else if(kind==='selo'){
      const x=w*.58,y=h*.38;
      pixel(x-3,y,7,4,'#8e2822');
      pixel(x-2,y-1,5,4,'#d74122');
      pixel(x-1,y,2,2,'#ffb347');
      pixel(x-3,y-4-4*wave,7,3,'#e39d33');
      pixel(x-1,y-9-4*wave,3,5,'#692e19');
    }else if(kind==='aparas'){
      for(let i=0;i<6;i++){
        const a=(cycle*2+i/6)%1;
        pixel(w*.47+(i%2?1:-1)*a*19,h*.32-10*Math.sin(Math.PI*a),3,2,i%2?'#ffd684':'#cb8330');
      }
    }else if(kind==='sino'){
      for(const side of [-1,1]){
        const r=6+cycle*6;
        for(let i=-3;i<=3;i++)pixel(w*.26+side*(r-Math.abs(i)*.55),h*.46+i,1,1,'#ffe696');
      }
    }else if(kind==='cristal'||kind==='calice'){
      const violet=kind==='cristal';
      const x=w*(violet ? .5 : .46),y=h*(violet ? .29 : .19);
      const radius=11+wave*2;
      const light=g.createRadialGradient(x,y,0,x,y,radius);
      light.addColorStop(0,violet?'#edc4ff':'#fffccc');
      light.addColorStop(1,violet?'#ae5bff00':'#ffc24400');
      g.fillStyle=light;g.fillRect(x-radius,y-radius,radius*2,radius*2);
      for(let i=0;i<3;i++){
        const a=t*3+i*2.1;
        pixel(x+Math.cos(a)*9-2,y+Math.sin(a)*6,5,1,'#fff5dd');
        pixel(x+Math.cos(a)*9,y+Math.sin(a)*6-2,1,5,'#fff5dd');
      }
    }else{
      const beer=kind==='caneca',bath=kind==='banho';
      const x=w*(beer ? .28 : bath ? .35 : .5),y=h*(beer ? .42 : kind==='panela' ? .28 : .22);
      const alpha=g.globalAlpha;
      for(let i=0;i<8;i++){
        const a=(cycle*1.6+i/8)%1;
        g.globalAlpha=alpha*(1-a)*.85;
        pixel(x+(i%3-1)*4+2*Math.sin(a*7+i),y-a*(bath?21:15),beer?2:4,beer?2:3,
          beer?'#fff0ab':bath?'#c1f9ff':'#fff8dc');
      }
    }
  }
  function draw(g,house,p,t=0,activity=0){
    const entry=catalog[house]?.[p.name];
    if(!entry)return false;
    const [sheet,index,w,h,effect]=entry;
    const image=images[sheet];
    if(!image?.complete||!image.naturalWidth)return false;
    const [l,top,r,b]=cuts[sheet][index];
    g.save();
    g.imageSmoothingEnabled=false;
    g.translate(Math.round(p.x-w/2),Math.round(p.y-h));
    g.drawImage(image,l,top,r-l,b-top,0,0,w,h);
    if(effect&&activity>0){
      g.globalAlpha*=activity;
      response(g,effect,w,h,t);
    }
    g.restore();
    return true;
  }
  globalThis.ExclusivosServicos={draw,catalog,ready,response};
})();
