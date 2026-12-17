// Peças de ambientação. Medidas no piso local, com o mesmo pivô para a arte e o apoio.
(()=>{
  'use strict';
  const sheets=['acervo-lojas','acervo-salas','caverna-minerios-unity'].map(id=>{
    if(typeof Image==='undefined')return;
    const img=new Image();img.src='arte/'+id+'.png';return img;
  });
  // Recorte no atlas, largura e altura na câmera frontal.
  const models={
    // Largura e altura do conjunto de pedras apoiado no piso.
    copperPile:[0,0,66,64,52,28,2],stonePile:[0,0,66,64,42,22,2],coalPile:[0,0,66,64,38,21,2],
    books:[7,92,300,206,68,46],library:[339,5,261,304,55,64],
    papers:[626,46,314,263,67,56],records:[958,25,278,284,56,57],
    loaves:[0,360,313,241,65,50],baskets:[316,341,304,263,64,54],
    fish:[629,375,308,226,73,53],salmon:[940,361,314,242,70,54],
    arms:[5,646,300,274,60,55],armor:[364,626,207,308,43,64],
    shieldcase:[629,627,305,294,62,60],coats:[941,653,313,267,67,57],
    produce:[0,990,312,254,71,58],cheese:[314,969,314,277,72,63],
    boots:[641,944,281,301,53,57],hides:[944,958,310,285,67,62],
    council:[0,47,313,231,160,86,1],sofa:[314,36,313,251,82,61,1],
    couch:[628,54,313,232,83,61,1],hearth:[943,0,311,308,70,70,1],
    kanthor:[58,294,202,337,47,79,1],shield:[344,320,247,295,31,37,1],
    font:[630,327,308,292,52,49,1],oak:[943,316,311,298,41,39,1],
    lumber:[4,678,307,241,61,48,1],tools:[315,635,310,286,58,53,1],
    carpentry:[627,628,312,288,58,53,1],stump:[944,639,310,278,43,39,1],
    cot:[24,950,263,297,49,70,1],locker:[315,944,302,303,60,60,1],
    saddles:[627,961,312,280,67,60,1],hay:[943,948,311,296,44,42,1]
  };
  // As peças que substituem as originais conservam o nome do catálogo.
  const rooms={
    Archive:{
      reception:[['library',43,20],['books',215,20],['records',281,20],['library',696,20],['papers',128,100]],
      research:[['books',659,108],['library',39,106],['library',710,20]]
    },
    Bakery:{shop:[['loaves',111,96],['baskets',530,38]],bakery:[['baskets',45,70]]},
    Blacksmith:{reception:[['armor',52,20],['arms',230,20],['shieldcase',627,20],['armor',243,91]],
      forge:[['copperPile',634,88],['stonePile',52,28],['coalPile',501,49]],
      reserve:[['arms',143,20]]},
    Fishery:{workfront:[['fish',108,128],['salmon',416,128]]},
    AnimalYard:{support:[['saddles',354,24],['hay',431,25]]},
    GateKeeper:{bedroom:[['cot',227,65],['cot',302,65]],visiting:[['locker',464,22],['arms',381,20]]},
    Registry:{reception:[['papers',104,112],['books',275,20]],archive:[['records',120,20],['papers',124,158]]},
    Tannery:{reception:[['coats',219,22],['boots',571,21],['hides',46,20]],tannery:[['hides',51,17],['coats',332,22]]},
    Workshop:{reception:[['tools',183,20],['carpentry',504,26],['stump',47,39]],workshop:[['lumber',200,19],['tools',291,19]]},
    MarketHall:{display:[['produce',118,102,'display_table_01'],['cheese',238,102,'display_table_02']],
      entrance:[['baskets',60,24],['hay',313,20]],workbench:[['lumber',149,123]]},
    CarvalhoTorto:{visiting:[['couch',445,25],['hearth',655,23],['stump',678,60],['oak',320,-3]],equipment:[['lumber',253,20]]},
    Chamber:{reception:[['sofa',434,22],['library',338,20]],council:[['council',248,144,'council_table']],archive:[['records',62,20],['books',641,20]]},
    Temple:{vestibule:[['kanthor',133,24],['font',529,30],['shield',66,-3],['shield',202,-3],['shield',458,-3],['shield',600,-3]]}
  };
  function arrange(house,rectangles,furniture){
    const layout=rooms[house.slice(6)];if(!layout)return;
    for(const room of rectangles){
      const list=layout[room.id];if(!list)continue;
      for(const [key,x,y,id] of list){
        const [, , , ,w,h]=models[key];
        const p=id?furniture.find(p=>p.room===room.id&&p.name===id):
          {name:'acervo_'+key+'_'+x,room:room.id,sprite:'crate',supplemental:true};
        if(!id)furniture.push(p);
        Object.assign(p,{x:room.l+x,y:room.t+(y<0?1:y),height:h,acervo:key,
          support:y<0?null:{width:Math.round(w*1.03),depth:key==='cot'?56:key==='council'?48:Math.min(18,y)}});
      }
      if(room.id==='council'){
        const places=[[158,132,3],[382,132,1],[270,65,0],[270,181,2],[211,65,0],[329,65,0],[211,181,2],[329,181,2]];
        places.forEach(([x,y,facing],i)=>{
          const name='council_chair_0'+(i+1);
          let p=furniture.find(p=>p.name===name);
          if(!p){p={name,sprite:'chair',height:32,room:room.id,supplemental:true,support:{width:18,depth:10}};furniture.push(p);}
          Object.assign(p,{x:room.l+x-22,y:room.t+y,facing});
        });
      }
    }
  }
  // Blocos maiores ao fundo e lascas na frente, da mesma jazida da caverna.
  const chunks={
    copperPile:[[0,-13,-5,21],[2,3,-4,25],[3,17,0,15],[2,-5,0,12],[0,-22,0,7]],
    stonePile:[[0,-6,-2,21],[0,9,-1,15],[0,-16,0,10],[0,18,0,6]],
    coalPile:[[1,0,-3,19],[1,11,0,12],[1,-11,0,14],[0,-3,0,7]]
  };
  function draw(g,p){
    const [x,y,w,h,width,height,i=0]=models[p.acervo],image=sheets[i];
    if(!image?.naturalWidth)return;
    g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(p.x),Math.round(p.y)-(p.support?0:4));
    if(p.support){
      g.fillStyle='#32190e50';g.beginPath();g.ellipse(0,-2,width*.48,4,0,0,Math.PI*2);g.fill();
    }
    if(i===2){
      for(const [frame,cx,base,size] of chunks[p.acervo])
        g.drawImage(image,frame*66,0,w,h,cx-Math.floor(size/2),base-size,size,size);
    }else g.drawImage(image,x,y,w,h,-Math.round(width/2),-height,width,height);g.restore();
  }
  globalThis.AcervoCidade={arrange,draw};
})();
