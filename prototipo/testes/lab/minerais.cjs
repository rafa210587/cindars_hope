'use strict';
const A = require('../../aventura');
const {ores} = require('../../aventura-dados');
const E = require('../../estado');
const cobre='item_material_copper_ore', ferro='item_material_iron_ore';
const prata='item_material_silver_ore', cristal='item_material_arcane_crystal';

// A pedra negra vem dos abates no Núcleo e dos chefes. A luta recolhe o saque.
module.exports = function minerais(s,log,build) {
  const perfil=build?.comportamento;
  const a=s.adv, estoque=id=>s.bag[id]||0;
  // Na descoberta, guarde uma pequena reserva de cada material e leia o pedido atual.
  const itens=build?.descoberta?.materiais();
  const meta=id=>Math.max(8,itens.find(x=>x.item===id)?.goal||0);
  const precisaPrata=itens?estoque(prata)<meta(prata):!s.village.quests.mq_act2_01_records_of_silver?.done;
  const cristais=itens?meta(cristal):s.village.quests.mq_act2_03_song_below?.done?0:6;
  const faltaCristal=()=>estoque(cristal)<cristais;
  const objetivo=precisaPrata||faltaCristal();
  if (!objetivo && (!perfil||s.scene!=='cave')) return;
  function usar(area,id) {
    if (!A.actions(s,area).some(r=>r.id===id&&!r.disabled)) return false;
    const resultado=E.dispatch(s,id);
    log(id+' · '+resultado);
    return s.adv===a;
  }
  if (s.scene==='farm') {
    while (a.pick<4) {
      // Reserve uma amostra para entregar a Thalindra.
      if (a.pick===3 && (!faltaCristal() || estoque(prata)<3+Number(precisaPrata))) break;
      const grau=a.pick;
      if (!usar('workshop','av:pick') || s.adv.pick===grau) break;
    }
    return;
  }
  if (s.scene!=='cave'||a.dead) return;
  const f=a.visited[a.run+'-'+a.floor];
  if (perfil?.desviar(a.floor,'explorador')) {
    for (const [i,p] of (f.discoveries||[]).entries()) {
      if (!['altar','lake','camp','pack','garden','remains','spring','eggs','oil'].includes(p.type)) continue;
      s.x=p.x;s.y=p.y;
      const area='discovery:'+i;
      const opcao=A.actions(s,area).find(r=>!r.disabled);
      if (opcao && usar(area,opcao.id)) {
        perfil.registrar(a.floor,'descoberta',opcao.id);
        break;
      }
    }
  }
  const metas={
    [cobre]:a.pick<2?2:0,[ferro]:a.pick<3?3:0,
    [prata]:(itens?meta(prata):Number(precisaPrata))+(a.pick<4&&faltaCristal()?3:0),[cristal]:cristais
  };
  if (perfil?.desviar(a.floor,'colecionador')) {
    for (const n of f.nodes) {
      const ore=ores[n.type];
      if (n.remaining<=0||a.pick<ore.tier||estoque(ore.item)<(metas[ore.item]||0)) continue;
      s.x=n.x;s.y=n.y;
      const antes=n.remaining;
      if (usar('mine','av:mine:'+n.id)&&n.remaining<antes) {
        perfil.registrar(a.floor,'extracaoExtra',ore.item);
        break;
      }
    }
  }
  if (!objetivo) return;
  for (const [i,p] of (f.discoveries||[]).entries()) {
    const item=p.type==='crystal'?cristal:p.type==='cart'?ferro:
      p.type==='vein'&&f.depth<=55?(f.depth>25?prata:ferro):null;
    if (!item || estoque(item)>=metas[item]) continue;
    s.x=p.x;s.y=p.y;
    usar('discovery:'+i,'av:discover:'+i+(item===cristal?':pick':':mine'));
  }
  for (const n of f.nodes) {
    const ore=ores[n.type];
    if (a.pick<ore.tier || !(estoque(ore.item)<metas[ore.item])) continue;
    s.x=n.x;s.y=n.y;
    while (n.remaining>0) {
      const antes=n.remaining;
      if (!usar('mine','av:mine:'+n.id) || n.remaining===antes) break;
    }
  }
  // A rolagem quebra objetos do cenário e pode render cristais antes do grau 4.
  if (faltaCristal() && (itens||[2,6].includes(f.biomeBand))) {
    const p=f.sites.find(p=>p.kind==='breakable'&&p.hp>0);
    if (p) {
      s.x=p.x;s.y=p.y;
      usar('battle','av:dodge');
    }
  }
};
