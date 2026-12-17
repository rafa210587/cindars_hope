// Peças exclusivas de oito interiores. Pivô no centro da base real da peça.
// A unidade da planta mede o personagem em 52 px, em pé.
(()=>{
  'use strict';
  const sheets=['a','b'].map(id=>{
    if(typeof Image!=='function')return null;
    const sheet=new Image();
    sheet.src='arte/exclusivos-moradias-'+id+'.png';
    return sheet;
  });
  const ready=()=>sheets.every(img=>img?.naturalWidth>0);
  // Retângulos de recorte no atlas. Duas folhas transparentes de 1122 × 1402.
  const frames=[
    [37,10,236,280],[311,69,220,198],[567,54,260,227],[861,70,218,195],
    [28,344,250,202],[300,304,252,246],[585,346,215,189],[846,326,252,210],
    [22,628,258,217],[302,571,219,286],[539,634,310,220],[870,545,211,346],
    [8,890,331,223],[358,870,136,250],[519,911,309,204],[828,918,286,185],
    [56,1140,173,255],[298,1152,160,242],[508,1138,270,257],[838,1107,245,294],
    [11,30,270,252],[302,35,231,246],[584,20,238,261],[856,68,246,212],
    [7,298,286,278],[312,299,223,279],[556,349,270,224],[842,301,258,272],
    [23,604,244,264],[298,589,239,286],[548,601,302,274],[853,644,252,228],
    [34,900,201,235],[258,903,254,229],[523,892,307,240],[831,910,275,221],
    [12,1197,251,185],[292,1147,206,238],[524,1180,298,207]
  ];
  // Índice de sprite, largura e altura na escala do cômodo.
  const catalog={
    Pip:{letter_sorting_table:[0,65,67],decor_route_bags:[1,46,41],visitor_bench:[2,67,43],personal_chest:[3,43,37]},
    Residential_1:{visiting_table:[4,56,44],seed_table:[5,57,54],seed_store:[6,38,34],decor_seed_labels:[7,48,39]},
    Residential_2:{display_01:[8,60,47],display_02:[9,49,60],display_03:[10,63,44],stock_shelf:[11,53,77],counter_npc_renko:[12,140,62]},
    Residential_3:{decor_mannequin:[13,30,54],counter_npc_mirela:[14,82,51],cutting_table:[15,70,46],fabric_roll_01:[16,32,46],fabric_roll_02:[17,30,44],Station_Sewing:[18,62,56]},
    Residential_4:{herb_niche:[19,43,54],visiting_table:[20,54,46],decor_dried_herbs:[21,38,41]},
    Tannery:{leather_display:[22,47,50],decor_barrels:[23,39,34],counter_npc_hess:[24,81,64],hide_rack:[25,39,50],work_table:[26,63,51],vat_01:[27,37,39],vat_02:[28,38,41]},
    Tovin:{decor_license_board:[29,46,54],counter_npc_tovin:[30,82,53],market_license:[31,54,46],personal_archive:[32,39,45]},
    Workshop:{order_desk:[33,51,44],counter_npc_nimble:[34,81,55],bench:[35,63,49],wood_store:[36,47,35],decor_saws:[37,41,47],Station_Carpentry:[38,63,45]}
  };
  // Coordenadas locais em pixels da peça. Só as partes móveis saem do lugar.
  function animate(g,id,t,pulse){
    const pixel=(x,y,w,h,color)=>{
      g.fillStyle=color;
      g.fillRect(Math.round(x),Math.round(y),w,h);
    };
    const wave=Math.sin(t*12),step=(t*2)%1;
    g.globalAlpha*=pulse;
    switch(id){
      case 12:{ // Renko conta as moedas da pilha.
        const x=106+step*7,y=15-11*Math.sin(step*Math.PI);
        pixel(x,y,8,4,'#67310c');pixel(x+1,y,6,3,'#e79e21');pixel(x+2,y,4,1,'#fff3a4');
        break;
      }
      case 14: // Mirela passa um alfinete pelo tecido violeta.
      case 24:{ // Hess rebate a costura curva do couro.
        const silk=id===14,end=silk?20:16;
        const x=silk?30:40,y=silk?15:40;
        for(let i=0;i<=step*end;i+=3)
          pixel(x+i,y+Math.sin(i/end*Math.PI)*2,2,1,silk?'#ffeec5':'#ffb56e');
        g.translate(Math.round(x+step*end),Math.round(y+Math.sin(step*Math.PI)*2));
        g.rotate(.4+.18*wave);
        pixel(-1,-9,2,10,'#5a3324');pixel(-1,-8,1,8,'#fff6e9');
        pixel(-2,-11,4,3,silk?'#ffc439':'#914527');
        break;
      }
      case 18: // Volante e agulha da máquina.
        pixel(22,19+wave*2,1,5,'#fff3c5');
        pixel(50+Math.cos(20*t),11+Math.sin(20*t)*5,2,2,'#ffe097');
        for(let i=0;i<4;i++)pixel(20,25+i*3+(t*12)%3,1,2,'#ae6d37');
        break;
      case 30:{ // Virada de página sobre a lombada, sem duplicar a pena.
        const dx=Math.round(Math.cos(step*Math.PI)*14),dy=Math.round(Math.sin(step*Math.PI)*5);
        g.transform(1,-dy/(dx||1),0,1,41,13);
        pixel(0,0,dx,10,'#996434');pixel(0,-1,dx,10,dx<0?'#ffefcb':'#e5b37d');
        for(let i=1;i<9;i+=2)pixel(0,i,Math.round(dx*.75),1,'#c6925d');
        break;
      }
      case 31:{ // Lacre e fitas no documento, abaixo da assinatura.
        pixel(30,19,2,Math.ceil(step*6),'#ac3031');pixel(33,19,2,Math.ceil(step*5),'#771c1a');
        pixel(29,16,7,5,'#721413');pixel(30,15,5,7,'#8e1718');
        pixel(30,16,5,3,'#bf3430');pixel(32,16,1,3,'#f6b452');
        pixel(30+Math.round(step*4),16,2,1,'#ffda78');
        break;
      }
      case 34: // Acende a janela da maquete e sai fumaça do telhado.
        pixel(15,17,3,3,'#ffcf63');
        for(let i=0;i<3;i++){
          const f=(step*.5+i/3+t*.5)%1;
          pixel(20+Math.sin(f*5)*2,5-f*13,2,2,'#eee2c7bb');
        }
        break;
      case 38: // Plaina acompanha a passada e solta aparas na bancada.
        g.translate(Math.round(22+wave*8),9);
        pixel(-8,-3,16,5,'#633016');pixel(-7,-3,14,3,'#c58037');
        pixel(-5,-6,3,3,'#372218');pixel(2,-7,3,5,'#80451e');
        for(let i=0;i<3;i++){
          const f=(t*3+i/3)%1;
          pixel(-8-f*6,-Math.sin(f*Math.PI)*6,2,2,'#ffd98b');
        }
        break;
    }
  }
  function draw(g,house,p,t=0,activity=0){
    const spec=catalog[house]?.[p.name];
    if(!spec||!ready())return false;
    const [id,w,h]=spec,[u,v,a,b]=frames[id],sheet=sheets[Number(id>=20)];
    g.save();g.imageSmoothingEnabled=false;
    g.translate(Math.round(p.x),Math.round(p.y));
    g.fillStyle='#30170d50';g.beginPath();g.ellipse(0,-2,w*.48,Math.min(5,h*.09),0,0,Math.PI*2);g.fill();
    g.translate(-Math.round(w/2),-h);
    g.drawImage(sheet,u,v,a,b,0,0,w,h);
    if(activity>0)animate(g,id,t,activity);
    g.restore();
    return true;
  }
  globalThis.ExclusivosMoradias={catalog,draw,ready,animate};
})();
