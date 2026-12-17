// Distâncias em pixels da planta. O par é o centro do apoio no chão,
// medido da esquerda e do fundo. Sem profundidade explícita, encosta no rodapé.
(()=>{
  'use strict';
  const plantas={
    House_Pip:{
      sorting:{letter_sorting_table:[75,26],decor_route_bags:[149,24],visitor_bench:[361]},
      domestic:{personal_chest:[306,18],domestic_pantry:[58],meal_table:[108,54]}
    },
    House_Residential_1:{
      seedwork:{seed_table:[76,19],decor_seed_labels:[218,19],seed_store:[154,19]}
    },
    House_Residential_2:{
      // O caixa de Renko mantém o retorno por trás da meia-parede.
      shop:{display_01:[289,24],display_02:[504,24],display_03:[504,109]},
      domestic:{domestic_pantry:[37],meal_table:[116,54]}
    },
    House_Residential_3:{
      shop:{decor_mannequin:[110,23]},
      atelier:{cutting_table:[109,68],fabric_roll_01:[46,20],fabric_roll_02:[493,20],Station_Sewing:[449,92]}
    },
    House_Residential_4:{
      domestic:{herb_niche:[327,19],decor_dried_herbs:[379,19]}
    },
    House_Tannery:{
      reception:{leather_display:[107,20],decor_barrels:[157,20]},
      // Cavalete entre a porta privada e o corredor central, ao alcance de Hess no turno.
      tannery:{hide_rack:[216],work_table:[114,74],vat_01:[508,21],vat_02:[569,21]}
    },
    House_Tovin:{
      office:{visitor_seat_01:[124,77,0],visitor_seat_02:[164,77,0],
        decor_license_board:[144,23],market_license:[455]},
      domestic:{personal_archive:[319]}
    },
    House_Workshop:{
      reception:{order_desk:[124,22]},
      workshop:{bench:[110,70],wood_store:[45,18],decor_saws:[474,18],Station_Carpentry:[474,91]}
    }
  };
  globalThis.organizarMoradias=(sala,pecas)=>{
    const planta=plantas[sala.house]?.[sala.id];
    if(!planta)return;
    for(const p of pecas){
      if(!Object.hasOwn(planta,p.name))continue;
      const [x,y=p.support.depth,facing]=planta[p.name];
      p.x=sala.l+x;p.y=sala.t+y;
      if(facing!=null)p.facing=facing;
    }
  };
})();
