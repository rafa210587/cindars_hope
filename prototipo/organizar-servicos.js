// Distâncias no piso em pixels locais. Um móvel encostado mede a partir do fundo
// do seu apoio. O mesmo ponto ancora desenho, bloqueio e interação.
(()=>{
  'use strict';
  const plantas={
    House_Archive:{
      research:{book_shelf_e:[650,20],research_table:[132,108],decor_scrolls:363,analysis_bench:470,service_thalindra_analysis:53},
      reception:{consultation_seat_01:101,consultation_seat_02:146}
    },
    House_Chamber:{
      reception:{decor_notice_board:48,waiting_seat_01:118,waiting_seat_02:166},
      council:{council_chair_01:[209,140],council_chair_02:[321,140],
        council_chair_03:[265,102],council_chair_04:[265,178]},
      office:{velorin_desk:[45,65],decor_seal:161}
    },
    House_Inn:{
      guest_01:{guest_lamp_01:[130,30]},guest_02:{guest_lamp_02:[130,30]},
      gruta_bedroom:{gruta_lamp:[123,30]},orlan_bedroom:{orlan_lamp:[123,30]},
      kitchen:{Station_CookingStation:[40,20],service_orlan_daily_dish:265},
      pantry:{food_store:117},
      bath:{bath_tub:[79,115],privacy_screen:[180,164],service_gruta_thermal_bath:215}
    },
    House_Manor:{
      washroom:{linen_store:192},
      visiting:{sofa:[65,23],chair_01:[69,92],chair_02:[156,92],visiting_table:[112,92]},
      domestic:{meal_table:[123,99],stove:277,pantry:[36,20],domestic_pantry:[94,20]}
    },
    House_MarketHall:{
      display:{decor_goods_01:54,decor_goods_02:269},
      workbench:{Station_Workbench:48},
      stock:{decor_notice_board:441}
    },
    House_Prison:{
      equipment:{uniform_chest:28,decor_weapon_rack:141},
      cell_01:{cell_bench_01:45,decor_cell_wash_01:130},
      cell_02:{cell_bench_02:45,decor_cell_wash_02:130},
      service:{service_store:90,barred_gate_01:405,barred_gate_02:575},
      reception:{visitor_bench:358,register_table:[186,76]}
    },
    House_Registry:{
      reception:{form_shelf:[204,20],waiting_seat_01:26,waiting_seat_02:[26,77],authentication_table:416,farm_registry:642}
    },
    House_Temple:{
      nave:{decor_niche_w:42,decor_niche_e:520,kanthor_altar:324},
      sacristy:{offerings_store:139}
    }
  };
  globalThis.organizarServicos=(sala,pecas,portas,vaos)=>{
    const plano=plantas[sala.house]?.[sala.id];
    if(!plano)return;
    for(const p of pecas){
      const ponto=plano[p.name];
      if(!p.support||ponto===undefined)continue;
      const [x,y]=Array.isArray(ponto)?ponto:[ponto,p.support.depth+6];
      const centro=sala.l+x,raio=p.support.width/2+6;
      if(y<50&&(portas.some(d=>Math.abs(sala.t-d.y)<1&&Math.abs(d.x-centro)<raio+24)||
        vaos.some(v=>!v.vertical&&Math.abs(sala.t-v.line)<1&&centro+raio>v.a&&centro-raio<v.b)))continue;
      p.x=centro;p.y=sala.t+y;
      // O encosto toca a parede de fundo da área de espera.
      if(/^(waiting|consultation)_seat_/.test(p.name))p.facing=0;
    }
  };
})();
