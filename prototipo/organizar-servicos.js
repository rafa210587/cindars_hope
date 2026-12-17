// Distâncias no piso em pixels locais. Um móvel encostado mede a partir do fundo
// do seu apoio. O mesmo ponto ancora desenho, bloqueio e interação.
(()=>{
  'use strict';
  const plantas={
    House_Archive:{
      research:{decor_scrolls:413,analysis_bench:526,service_thalindra_analysis:53},
      reception:{consultation_seat_01:101,consultation_seat_02:158}
    },
    House_Chamber:{
      reception:{decor_notice_board:48,waiting_seat_01:118,waiting_seat_02:166},
      office:{velorin_desk:[45,65],decor_seal:183}
    },
    House_Inn:{
      kitchen:{service_orlan_daily_dish:265},
      pantry:{food_store:117},
      bath:{service_gruta_thermal_bath:216}
    },
    House_Manor:{washroom:{linen_store:246}},
    House_MarketHall:{
      display:{decor_goods_01:54,decor_goods_02:436},
      workbench:{Station_Workbench:50},
      stock:{decor_notice_board:619}
    },
    House_Prison:{
      equipment:{uniform_chest:[42,70],decor_weapon_rack:179},
      cell_01:{cell_bench_01:45,decor_cell_wash_01:148},
      cell_02:{cell_bench_02:45,decor_cell_wash_02:148},
      service:{service_store:90,barred_gate_01:473,barred_gate_02:662},
      reception:{visitor_bench:397,register_table:[186,76]}
    },
    House_Registry:{
      reception:{waiting_seat_01:[73,117],waiting_seat_02:[129,117],authentication_table:507,farm_registry:803}
    },
    House_Temple:{
      nave:{decor_niche_w:45,decor_niche_e:515,kanthor_altar:324},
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
    }
  };
})();
