// Distâncias em pixels da planta. O par é o centro do apoio no chão,
// medido da esquerda e do fundo. Sem profundidade explícita, encosta no rodapé.
(()=>{
  'use strict';
  const plantas={
    House_Pip:{
      sorting:{letter_sorting_table:[113],decor_route_bags:[193],visitor_bench:[466]},
      domestic:{personal_chest:[397]}
    },
    House_Residential_1:{
      seedwork:{seed_table:[74],decor_seed_labels:[270,86],seed_store:[270]}
    },
    House_Residential_2:{
      // O caixa de Renko mantém o retorno por trás da meia-parede.
      shop:{display_01:[485,44],display_02:[682,44],display_03:[682,116]}
    },
    House_Residential_3:{
      shop:{decor_mannequin:[119]},
      atelier:{cutting_table:[95,92],fabric_roll_01:[95],fabric_roll_02:[692],Station_Sewing:[691,92]}
    },
    House_Residential_4:{
      domestic:{herb_niche:[430],decor_dried_herbs:[497]}
    },
    House_Tannery:{
      reception:{leather_display:[149,46],decor_barrels:[224]},
      // Cavalete entre a porta privada e o corredor central, ao alcance de Hess no turno.
      tannery:{hide_rack:[330],work_table:[107,105],vat_01:[765,45],vat_02:[822,45]}
    },
    House_Tovin:{
      office:{visitor_seat_01:[116,84,3],visitor_seat_02:[175,84,3],
        decor_license_board:[142],market_license:[616]},
      domestic:{personal_archive:[422]}
    },
    House_Workshop:{
      reception:{order_desk:[124]},
      workshop:{bench:[93,91],wood_store:[93],decor_saws:[696],Station_Carpentry:[696,91]}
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
