'use strict';

const {performance} = require('node:perf_hooks');

// Percurso da R14 pelos controles da campanha. Os registros reconstituem o
// objetivo atual quando o Chromium precisa ser fechado e reaberto.
function createVineyard(history) {
  const plots = [1, 2];
  const grape = 'item_seed_brigandini_grape';
  let harvested = history.filter(row => row.action === 'Colheita do vinhedo');
  let production = history.some(row => row.action === 'Vinho recolhido na vinícola');
  let received = history.some(row => row.action === 'Venda da safra de vinho liquidada');
  let walkingAt = -Infinity;
  const walking = () => performance.now() - walkingAt < 20000;

  async function step(s, {read, buttons, nav, map, label, close, event, capture, name}) {
    const options = await buttons();
    const yearDay = (s.day - 1) % 112 + 1;
    const action = async (op, detail = {}) => {
      if (!op || !options.includes(op)) return false;
      await label(op);
      const after = await read();
      event('Ação do vinhedo', {op, day:s.day, scene:s.scene, panel:s.panel, ...detail,
        coinsBefore:s.gold, coinsAfter:after.gold, seedBefore:s.grapeSeed, seedAfter:after.grapeSeed,
        grapesBefore:s.grapes, grapesAfter:after.grapes, wineBefore:s.wine, wineAfter:after.wine,
        waterBefore:s.waterStock, waterAfter:after.waterStock, feedback:after.feedback});
      return after;
    };
    const at = async (area, route) => {
      if (s.panel === area) return true;
      if (area !== 'plots' || !walking()) await nav(route);
      return false;
    };
    const toFarm = () => map(s.scene === 'interior' ? 'Cindar’s Hope' : 'Fazenda');
    if (yearDay === 77 && !s.festivalMission?.done) {
      if (s.scene !== 'town') { await map(s.scene === 'cave' ? 'Fazenda' : 'Cindar’s Hope'); return false; }
      if (s.festivalMission && !s.veilBought && s.hour < 20) {
        if (!await at('market', 'Mercado')) return false;
        return !!await action('Aguardar 1 hora');
      }
      if (!await at('festival', 'Festival dos Véus')) return false;
      const op = !s.festivalMission ? 'Participar · Festival dos Véus' :
        !s.veilBought ? 'Adquirir o véu dos ausentes' : 'Entregar · Festival dos Véus';
      const after = await action(op);
      if (after) {
        event('Missão do Festival dos Véus', {op, day:s.day, hour:s.hour,
          acquired:after.veilBought, done:after.festivalMission?.done, gold:after.gold, xp:after.xp, feedback:after.feedback});
        if (after.festivalMission?.done) await capture('pos-correcoes/'+name+'/festival-dos-veus');
        await close();
      }
      return !!after;
    }
    const hasVines = plots.some(index => s.plotList[index]?.seed === grape);
    const needsSeeds = !hasVines && !harvested.length && s.grapeSeed < plots.length;
    const makeRoom = s.freeSlots === 0 && (
      needsSeeds && !s.grapeSeed ||
      !production && hasVines && !s.grapes && plots.some(i => s.plotList[i]?.age >= 7) ||
      s.wineJob && !s.wine);
    if (makeRoom) {
      if (s.scene !== 'farm') { await toFarm(); return false; }
      if (s.annex) { await nav('Sair da construção'); return false; }
      if (!await at('shipping', 'Caixa de remessas')) return false;
      const surplus = s.wineJob && s.grapes > 0 && s.grapes < 5 ? options.find(n => n === 'Despachar · Uva Brigandini') : null;
      const spareSeed = options.find(n => /^Despachar · Semente de trigo$/i.test(n));
      const after = await action(surplus || spareSeed || s.smallCargo.find(n => options.includes(n)));
      if(after) await close();
      return !!after;
    }
    if (needsSeeds) {
      if (s.scene !== 'town') { await map(s.scene === 'cave' ? 'Fazenda' : 'Cindar’s Hope'); return false; }
      if (!await at('market','Mercado')) return false;
      const seed = options.find(n => /^Semente especial · .*Uva Brigandini$/i.test(n));
      const op = seed || options.find(n => n === 'Banca de sementes e utensílios') ||
        (s.shop === 'shop_seeds_tools' && options.includes('Aguardar 1 hora') ? 'Aguardar 1 hora' : 'Escolher comerciante');
      const after = await action(op);
      if (after && after.grapeSeed >= plots.length) await close();
      return !!after;
    }
    if (s.scene !== 'farm') { await toFarm(); return false; }
    const regrown = plots.some(i => harvested.filter(r => r.index === i).length >= 2);
    let area, route, op;
    if (!s.homes.includes('wine')) {
      if (s.construction || s.energy<6) { area='bed';route='Descanso';op='Dormir até amanhã'; }
      else if (s.wood<40) { area='forest';route='Bosque';op=options.includes('Derrubar árvore')?'Derrubar árvore':'Cortar lenha'; }
      else { area='buildings';route='Construções';op='Construir · Vinícola'; }
    }
    else if (production && s.wine) { area='shipping';route='Caixa de remessas';op='Despachar · Vinho do vale'; }
    else if (production && s.wineShipment) { area='bed';route='Descanso';op='Dormir até amanhã'; }
    else if (s.wineJob && s.wineJob.ready > s.day) { area='bed';route='Descanso';op='Dormir até amanhã'; }
    else if (s.wineJob || s.grapes >= 5 && regrown) {
      if (s.annex !== 'wine') { await nav('Vinícola'); return false; }
      area='workshop';route='Oficina';
      op=options.find(n => s.wineJob ? /^Recolher · .*vinho/i.test(n) : /^Barril de vinho · /i.test(n));
    } else {
      const target = plots.find(i => !s.plotList[i]?.seed || s.plotList[i].age >= 7 || !s.plotList[i].watered);
      if (target == null) { area='bed';route='Descanso';op='Dormir até amanhã'; }
      else {
        const soil = s.plotList[target];
        if (soil.seed && soil.age < 7 && !soil.watered && s.waterStock === 0) {
          area='water';route='Pesca';op='Encher o regador';
        } else {
          area='plots';route='Canteiros';
          if (s.annex) { await nav('Sair da construção'); return false; }
          if (!await at(area,route)) return false;
          if (s.plotIndex !== target) {
            const length=s.plotList.length, delta=(target-s.plotIndex+length)%length;
            await label(delta<=length-delta?'Próximo canteiro':'Canteiro anterior');
            walkingAt=performance.now();return false;
          }
          op = !soil.tilled ? 'Preparar a terra' : !soil.seed ? options.find(n => /^Plantar .*Uva Brigandini$/i.test(n)) :
            soil.age >= 7 ? options.find(n => /^Colher Uva Brigandini$/i.test(n)) : 'Regar';
          const after=await action(op,{index:target,soilBefore:soil});
          if(after && after.grapes>s.grapes){
            const row={index:target, day:s.day, before:s.grapes, after:after.grapes, soilAfter:after.plotList[target]};
            harvested.push(row);event('Colheita do vinhedo',row);
          }
          return !!after;
        }
      }
    }
    if (area !== 'workshop' && s.annex) { await nav('Sair da construção'); return false; }
    if (!await at(area,route)) return false;
    if (area === 'shipping') op=options.find(n=>/^Despachar · .*vinho/i.test(n));
    const after=await action(op);
    if(after){
      if(after.wine>s.wine){production=true;event('Vinho recolhido na vinícola',{day:s.day,grapes:s.grapes,before:s.wine,after:after.wine});await capture('pos-correcoes/'+name+'/vinho-da-safra');}
      if(production&&s.wineShipment&&op==='Dormir até amanhã'){received=true;event('Venda da safra de vinho liquidada',{day:after.day,quantity:s.wineShipment,receipt:after.receipt,before:s.gold,after:after.gold});}
      await close();
    }
    return !!after;
  }
  return {done:()=>received,walking,step};
}

module.exports={createVineyard};
