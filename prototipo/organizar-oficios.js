// Cotas a partir da parede esquerda e do rodapé da sala, no piso de jogo.
// O segundo valor só existe para ilhas de trabalho com acesso pelos lados.
(()=>{
  'use strict';
  const planos={
    House_AlchemyLab:{
      // Bancada entre os frascos, à direita da passagem de Ozzra.
      lab:{decor_vials_01:[265],workbench:[323],decor_vials_02:[381],
        Station_Alchemy:[473],service_ozzra_relic_identification:[681,106]}
    },
    House_AnimalYard:{
      // Equipamento e ração ficam no lado oposto à despensa da família.
      domestic:{clean_equipment_store:[69],feed_store:[131]}
    },
    House_Bakery:{
      // A farinha fica antes da porta do quarto. A bancada é uma ilha
      // entre a porta e a circulação central, sem tocar a frente do forno.
      bakery:{flour_store:[101],preparation_table:[279,75],oven:[475]}
    },
    House_Blacksmith:{
      reception:{tool_display:[134],decor_tools:[194]},
      // A bigorna fica na frente da forja. O eixo central leva à cozinha.
      forge:{Station_Forge:[596],ore_store:[820],anvil:[590,109],
        decor_heat_zone:[648,72],service_brumdar_repair_discount:[287,81]},
      reserve:{tool_reserve:[58]}
    },
    House_CarvalhoTorto:{
      equipment:{guard_rack:[100],work_tool_store:[167]}
    },
    House_Dagna:{
      // As amostras e a bolsa saem da divisória baixa para a bancada leste.
      domestic:{mining_gear_niche:[368],decor_stone_samples:[425]}
    },
    House_Fishery:{
      // O moinho é aberto para a peixaria. Os suportes de pesca ladeiam
      // a bancada de limpeza, mantendo os dois acessos aos fundos.
      millwork:{basket_store:[68],decor_mill_mechanism:[540]},
      workfront:{net_rack:[110,63],rod_rack:[478,63]}
    },
    House_GateKeeper:{
      domestic:{decor_gate_map:[181],equipment_rack:[388]}
    }
  };
  globalThis.organizarOficios=(sala,pecas,portas,vaos)=>{
    const plano=planos[sala.house]?.[sala.id];
    if(!plano)return;
    for(const p of pecas){
      const pos=plano[p.name];
      if(!pos)continue;
      const x=sala.l+pos[0],m=(p.fixture?.width||p.support.width)/2+13;
      // Preservar portas e vãos caso o programa mude de tamanho.
      if(x-m<sala.l||x+m>sala.r)continue;
      if(portas.some(d=>Math.abs(d.y-sala.t)<1&&Math.abs(d.x-x)<m+28))continue;
      if(vaos.some(v=>!v.vertical&&Math.abs(v.line-sala.t)<1&&x+m>v.a&&x-m<v.b))continue;
      p.x=x;
      p.y=sala.t+(pos[1]??p.support.depth);
    }
  };
})();
