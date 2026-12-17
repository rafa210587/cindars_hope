// Cotas a partir da parede esquerda e do rodapé da sala, no piso de jogo.
// O segundo valor só existe para ilhas de trabalho com acesso pelos lados.
(()=>{
  'use strict';
  const planos={
    House_AlchemyLab:{
      // Bancada entre os frascos, à direita da passagem de Ozzra.
      lab:{decor_vials_01:[214,17],workbench:[272],decor_vials_02:[329,17],
        Station_Alchemy:[415],service_ozzra_relic_identification:[580,106]}
    },
    House_AnimalYard:{
      // Equipamento e ração ficam no lado oposto à despensa da família.
      domestic:{clean_equipment_store:[69],feed_store:[131],meal_table:[129,89]}
    },
    House_Bakery:{
      // Fornos no trecho maciço entre a porta e o vão. A masseira fica junto ao expositor.
      domestic:{meal_table:[96,78]},
      shop:{customer_seat_01:[66,22],customer_seat_02:[105,22],bread_display:[176,24]},
      bakery:{flour_store:[101],preparation_table:[486,84],oven:[298],oven_02:[214]}
    },
    House_Blacksmith:{
      domestic:{meal_table:[72,85]},
      reception:{tool_display:[118],decor_tools:[172]},
      // A bigorna fica na frente da forja. O eixo central leva à cozinha.
      forge:{Station_Forge:[451],ore_store:[642],anvil:[452,109],
        decor_heat_zone:[424,72],service_brumdar_repair_discount:[220,33]},
      reserve:{tool_reserve:[58]}
    },
    House_CarvalhoTorto:{
      domestic:{washstand:[298,20]},
      equipment:{guard_rack:[40],work_tool_store:[89]}
    },
    House_Dagna:{
      // As amostras e a bolsa saem da divisória baixa para a bancada leste.
      domestic:{domestic_pantry:[49],mining_gear_niche:[315],decor_stone_samples:[370],meal_table:[147,53]}
    },
    House_Fishery:{
      // O moinho é aberto para a peixaria. Os suportes de pesca ladeiam
      // a bancada de limpeza, mantendo os dois acessos aos fundos.
      millwork:{basket_store:[68],decor_mill_mechanism:[471]},
      domestic:{meal_table:[85,78]},
      workfront:{net_rack:[110,36],rod_rack:[416,36]}
    },
    House_GateKeeper:{
      domestic:{domestic_pantry:[49],decor_gate_map:[321],equipment_rack:[371],meal_table:[147,53]}
    }
  };
  // Largura dos pés e profundidade real das peças frontais. A largura de
  // um expositor de rede inclui os dois postes, não apenas o eixo do suporte.
  const bases={
    net_rack:[59,14],rod_rack:[44,14],guard_rack:[28,13],work_tool_store:[34,13],
    equipment_rack:[38,13],decor_gate_map:[41,11],mining_gear_niche:[37,13],
    decor_stone_samples:[44,14],feed_store:[40,15],clean_equipment_store:[36,15],
    tool_reserve:[29,13],decor_tools:[31,13],decor_heat_zone:[32,15],
    ore_store:[40,16],Station_Forge:[56,21],service_brumdar_repair_discount:[55,19],
    flour_store:[39,13],workbench:[53,19],tool_display:[43,14]
  };
  globalThis.organizarOficios=(sala,pecas,portas,vaos)=>{
    const plano=planos[sala.house]?.[sala.id];
    if(!plano)return;
    for(const p of pecas){
      const pos=plano[p.name];
      if(!pos)continue;
      if(bases[p.name])[p.support.width,p.support.depth]=bases[p.name];
      if(/^customer_seat_/.test(p.name))p.facing=0;
      const x=sala.l+pos[0],m=(p.fixture?.width||p.support.width)/2+(p.name==='ore_store'?3:13);
      // Preservar portas e vãos caso o programa mude de tamanho.
      if(x-m<sala.l||x+m>sala.r)continue;
      if(portas.some(d=>Math.abs(d.y-sala.t)<1&&Math.abs(d.x-x)<m+28))continue;
      if(p.name!=='preparation_table'&&vaos.some(v=>!v.vertical&&Math.abs(v.line-sala.t)<1&&x+m>v.a&&x-m<v.b))continue;
      p.x=x;
      p.y=sala.t+(pos[1]??p.support.depth);
    }
  };
})();
