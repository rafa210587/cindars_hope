/* Retratos com feições e fundos por local, espelhando NpcPortraitLookup e
   NpcPortraitBackgroundCatalog do Unity (Assets/_Game/Resources/NpcPortraits*). */
(() => {
  'use strict';
  const pastas = {
    npc_brumdar:'brumdar_ferro_quieto', npc_dagna:'dagna_rocha_morna', npc_nimble:'nimble_galhobaixo',
    npc_pip:'pip_semente_solta', npc_ozzra:'ozzra_fumacazul', npc_renko:'renko_tres_sorrisos',
    npc_gruta:'gruta_panela_funda', npc_mara:'mara_vellum', npc_yael:'yael_noite_mansa',
    npc_thalindra:'thalindra_veu_de_lua',
    npc_gurd:'gurd_carvalho_torto', npc_hund:'hund_carvalho_torto',
    npc_savra:'savra_escama_verde', npc_alaric:'ser_alaric_veyr', npc_mirela:'mirela_dos_lacos',
    npc_orlan:'orlan_pouso_curto', npc_mella:'mella_forno_quente', npc_eiran:'eiran_valeclaro',
    npc_liora:'liora_canta_rio', npc_sael:'sael_mare_quieta', npc_hess:'hess_couro_fundo',
    npc_tibbet:'tibbet_vela_torta', npc_tovin:'tovin_maos_de_selo'
  };
  const fundos = {
    praca:['npc_mara','npc_alaric','npc_velorin','npc_tovin','npc_thalindra','npc_hund'],
    mercado:['npc_renko','npc_pip','npc_mirela','npc_sylveth'],
    taverna:['npc_gruta','npc_orlan','npc_mella','npc_liora'],
    oficina:['npc_brumdar','npc_dagna','npc_nimble','npc_gurd','npc_ozzra','npc_hess'],
    beira:['npc_eiran','npc_savra','npc_sael','npc_zrix','npc_yael','npc_maelor','npc_tibbet']
  };
  // Os novos recortes usam o próprio ID. A imagem neutra também serve aos painéis.
  const articulados = new Set(['npc_corvus','npc_vaalara_wanderer_01','npc_nymiriano',
    'npc_zrix','npc_velorin','npc_maelor','npc_sylveth']);
  const fundoDe = {};
  for (const [nome, ids] of Object.entries(fundos)) for (const id of ids) fundoDe[id] = nome;
  const perfil=Object.freeze({limiteClaro:90,limiteEscuro:65,busca:4,limiteTonalidade:16});
  const api = {
    perfil,
    rosto(id, feicao = 'neutral') {
      const novo=articulados.has(id);
      const p=novo?id.slice(4):pastas[id];
      if(!p)return null;
      const dir=novo&&feicao==='neutral'?'retratos/':'retratos/feicoes/';
      return dir+p+'_'+feicao+(novo?'.png':'.webp');
    },
    fundo(id) { return 'retratos/fundos/bg_' + (fundoDe[id] || 'praca') + '.webp'; },
    tem(id) { return articulados.has(id)||Boolean(pastas[id]); },
    aplicar
  };
  globalThis.RetratosFeicoes = api;
  const cache=new Map(),limiteCache=64;
  function guardar(path,url){
    cache.set(path,url);
    if(cache.size>limiteCache){const [antigo,anterior]=cache.entries().next().value;cache.delete(antigo);URL.revokeObjectURL(anterior);}
  }
  function aplicar(img,path){
    if(!img||!path||typeof document==='undefined'||path.endsWith('.png'))return;
    if(cache.has(path)){const url=cache.get(path);cache.delete(path);cache.set(path,url);img.src=url;return;}
    if(img.dataset.franjaPendente)return;
    const processar=()=>{
      if(!img.naturalWidth)return;
      const limpar=globalThis.CriaturasAnimadas?.limparImagem;
      if(typeof limpar!=='function')return;
      const canvas=limpar(img,path.includes('renko_')?{...perfil,tecidoEscuro:true,busca:9,limiteTonalidade:30}:perfil);img.dataset.franjaPendente='';
      if(canvas===img)return;
      canvas.toBlob(blob=>{
        if(!blob||img.src!==path)return;
        if(cache.has(path)){img.src=cache.get(path);return;}
        const url=URL.createObjectURL(blob);guardar(path,url);img.src=url;
      },'image/png');
    };
    img.dataset.franjaPendente='1';
    if(img.complete&&img.naturalWidth)processar();else img.addEventListener('load',processar,{once:true});
  }
  if (typeof module !== 'undefined') module.exports = api;
})();
