'use strict';
const Aldeia = require('../../aldeia');
const {story} = require('../../aldeia-dados');
const {plan} = require('../../rotinas-cidade');
const Estado = require('../../estado');

// O diário já inicia o próximo capítulo ao receber a recompensa.
// As audiências subterrâneas ficam a cargo do explorador.
module.exports = function historia(s, log, viradas, rota) {
  const {x,y} = s;
  const cenas=()=>module.exports.cenas(s,log,rota);
  function ir(scene) {
    s.scene=scene;
    s.house=null;
    s.x=x;
    s.y=y;
  }
  function executar(id) {
    const agir=q=>Estado.dispatch(q,'v:'+id);
    const resposta=viradas&&id.startsWith('quests:finish:')?viradas(id,agir):agir(s);
    log(id+' · '+resposta);
  }
  function tentar(id) {
    const opcao=Aldeia.actions(s,id.split(':')[0]).find(a=>a.id==='v:'+id);
    if(!opcao || opcao.disabled) return false;
    executar(id);
    return true;
  }
  function visitar(local) {
    if(local==='town' || local==='farm') {
      ir(local);
      return true;
    }
    ir('town');
    if(!local || !Aldeia.actions(s,'door:'+local).some(a=>!a.disabled)) return false;
    executar('enter:'+local);
    return s.house===local;
  }
  function conversar(npc,missao) {
    const agenda=plan(s,npc);
    if(!agenda || agenda.activity==='sleep' || !visitar(agenda.place)) return;
    if(s.village.chosen!==npc && !tentar('residents:choose:'+npc)) return;
    if(!missao?.spoken && tentar('residents:talk') && missao && !missao.spoken)
      tentar('residents:say:mission'); // Aniversário durante a chegada.
    cenas();
  }
  function suprir(item,quantidade) {
    const falta=()=>quantidade-(s.bag[item]||0);
    if(falta()<=0) return;
    ir('farm');
    for(let i=0;i<quantidade && falta()>0 && s.village.chest[item];i++)
      if(!tentar('chest:take:'+item)) break;
    if(falta()<=0 || item!=='item_material_stone' || !visitar('House_Archive')) return;
    if(s.village.marketTab==='sell') tentar('market:switch');
    for(let i=0;i<quantidade && falta()>0;i++)
      if(!tentar('market:buy:'+item)) break;
  }

  try {
    cenas();
    if(!s.village.daily.talknpc_dagna && (s.village.friend.npc_dagna||0)<10)
      conversar('npc_dagna');
    for(const {id,talk,cost} of story) {
      if(s.village.quests[id]?.done) continue;
      if(!s.village.quests[id]) tentar('quests:story:'+id);
      const atual=s.village.quests[id];
      if(!atual) return {id,pendencia:'Capítulo indisponível'};
      if(talk&&!atual.spoken)conversar(talk,atual);
      for(const [item,n] of Object.entries(cost||{})) suprir(item,n);
      if(id==='mq_act3_01_blackstone_ledger') {
        for(const casa of ['House_Archive','House_Registry','House_MarketHall'])
          if(!atual.found?.[casa] && visitar(casa)) tentar('interior:page');
      }
      if(id==='mq_act4_03_vel_karaum'){
        if(rota?.rapido)tentar('quests:vida:rush');
        if(!rota?.rapido&&!s.village.rescue?.plan)for(const [npc,key] of [['npc_hund','wheel'],['npc_sael','tide']]){
          if(s.village.rescue?.[key])continue;
          conversar(npc,{spoken:true});
          if(s.village.chosen===npc)tentar('residents:say:vida_'+key);
        }
        const r=s.village.rescue;
        if(r?.wheel&&r.tide&&!r.plan&&!r.partner)tentar('quests:vida:ready');
      }
      cenas();
      if(tentar('quests:council'))cenas();
      const fim='quests:finish:'+id;
      const opcao=Aldeia.actions(s,'quests').find(a=>a.id==='v:'+fim);
      if(!opcao || opcao.disabled) return {id,pendencia:opcao?.detail||'Entrega indisponível'};
      executar(fim);
      if(!s.village.quests[id]?.done) return {id,pendencia:'Entrega recusada'};
    }
    return {};
  } finally {
    ir('farm');
  }
};

module.exports.cenas=function(s,log,rota){
    for(let page; (page=Continuidade.current(s));){
      log('Cena · '+page.id);
      if(!Continuidade.answer(s,page.id,rota?.escolha(page)??page.options[0][0]))throw Error(page.id);
    }
};
