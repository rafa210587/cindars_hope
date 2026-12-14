'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');

function readLines(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
}

function percentile(rows, field, p) {
  if (!rows.length) return null;
  const values = rows.map(row => row[field]).sort((a, b) => a - b);
  return values[Math.ceil(values.length * p) - 1];
}

function times(rows) {
  return {samples: rows.length, singleSampleKills: rows.filter(r => r.hits === 1).length,
    medianGameMs: percentile(rows, 'gameMs', .5), p90GameMs: percentile(rows, 'gameMs', .9),
    medianWallMs: percentile(rows, 'wallMs', .5)};
}

function encounters(samples, knownIllusions, rivalDeaths=new Map()) {
  const lastById = new Map(samples.map(row => [row.id, row]));
  const unique = [...lastById.values()];
  const real = unique.filter(r => !r.illusion && !knownIllusions.has(r.id));
  const rivals = real.filter(r=>r.defeatedByRival||rivalDeaths.has(r.id));
  const genuine = real.filter(r=>!r.defeatedByRival&&!rivalDeaths.has(r.id));
  const complete = genuine.filter(r => r.gameMs != null && !r.interrupted && r.startHp === r.maxHp);
  const species = [...new Set(complete.map(r => r.species))].sort();
  const floors = [...new Set(complete.map(r => r.floor))].sort((a,b) => a-b);
  const roster=require('../aventura-dados.js').enemies;
  const roles={ordinary:[],elite:[],miniboss:[],guardian:[]};
  for(const sample of complete){
    const species=roster[sample.species];
    const role=sample.boss?'guardian':species?.mini?'miniboss':(species?.elite||sample.eliteAffix)?'elite':'ordinary';
    roles[role].push(sample);
  }
  return {method: 'Tempo do primeiro dano observado até a morte. Ilusões e mortes atribuídas a rivais ficam fora dos duelos. O relógio de jogo desconta pausas. A distribuição requer vida cheia na primeira redução observada e nenhum retorno de um outro andar ou cena. Uma leitura por tick pode agrupar efeitos simultâneos.',
    captured: genuine.length, observedDeaths: unique.length, illusions: unique.length - real.length,
    rivalDeaths:rivals.map(r=>({id:r.id,species:r.species,attacker:r.defeatedByRival||rivalDeaths.get(r.id)})),
    duplicates: samples.length - unique.length, interrupted: genuine.filter(r => r.interrupted).length,
    alreadyDamaged: genuine.filter(r => r.startHp !== r.maxHp).length, eligible: times(complete),
    perRole:Object.fromEntries(Object.entries(roles).map(([role,rows])=>[role,times(rows)])),
    eliteOrigins:{
      species:times(roles.elite.filter(r=>roster[r.species]?.elite)),
      affixed:times(roles.elite.filter(r=>r.eliteAffix)),
      both:times(roles.elite.filter(r=>r.eliteAffix&&roster[r.species]?.elite)),
      observationsWithAffixField:complete.filter(r=>Object.hasOwn(r,'eliteAffix')).length
    },
    multipleHits: times(complete.filter(r => r.hits > 1)), perSpecies: Object.fromEntries(species.map(id => [id, times(complete.filter(r => r.species === id))])),
    perFloor: Object.fromEntries(floors.map(floor => {
      const group=complete.filter(row => row.floor===floor);
      return [floor,{...times(group),multipleHits:times(group.filter(row => row.hits>1))}];
    })),
    bosses: unique.filter(r => r.boss)};
}

function wallet(events, transactions, opening, closing) {
  const labelled = transactions.filter(r => r.before && r.after);
  const turns = events.filter(r => r.action === 'Variação do saldo no turno').map(r => ({...r, turn: true}));
  const timeline = [...labelled, ...turns].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const entries = [], groups = {}, gaps = [];
  let gold = opening;
  for (const row of timeline) {
    const before = row.before?.gold ?? row.beforeGold, after = row.after?.gold ?? row.afterGold;
    // A single game update may group several purchases already persisted individually.
    if (row.turn && after === gold) continue;
    if (gold !== before) gaps.push({timestamp: row.timestamp, expected: gold, before});
    const loss = row.turn && after === 0 && events.some(r => r.dead && Math.abs(Date.parse(r.timestamp) - Date.parse(row.timestamp)) < 3600);
    const action = loss ? 'Derrota · ouro nos pertences' : row.turn ? row.reason : row.action === 'Dormir até amanhã' ? 'Remessa liquidada ao amanhecer' : row.action;
    const delta = after - before, g = groups[action] ||= {count: 0, net: 0};
    g.count++; g.net += delta;
    entries.push({timestamp: row.timestamp, activeMs: row.activeMs, action, before, after, delta,
      beforeXP: row.before?.xp ?? row.beforeXP, afterXP: row.after?.xp ?? row.afterXP, level: row.after?.level ?? row.level, source: row.turn ? 'turno' : 'comando'});
    gold = after;
  }
  return {opening, closing, accounted: gold, matches: gold === closing, continuous: !gaps.length, gaps, groups, entries};
}

function domain(s) {
  const a = s.adv;
  return {world: a.world, run: a.run, floor: a.floor, scene: s.scene, day: s.day, level: s.level, xp: s.xp, points: a.points,
    kills: Object.values(a.kills).reduce((n, v) => n + v, 0), gold: s.gold, mana: s.mana, hp: s.hp, energy: s.energy,
    checkpoints: a.checkpoints, ranks: a.ranks, equipment: {right: a.right, left: a.left, worn: a.worn, durability: a.durability},
    bag: s.bag, egg: !!s.village.flags.coldEgg, eggDay: s.village.eggDay || null, hatched: !!s.village.flags.dragon_egg_hatched};
}

function progress(src, checkpoint, events) {
  const end = JSON.parse(checkpoint.save), defeats = new Map(), floors = {}, spells = {}, potionUses = [], training = [], nests = [];
  let run = src.adv.run, dead = !!src.adv.dead;
  let previousPosition = {scene:src.scene, floor:src.adv.floor, run:src.adv.run};
  const adjacentDescents = [];
  for (const r of events) {
    if (r.run != null) run = r.run;
    if (typeof r.dead === 'boolean') {
      if (r.dead && !dead && !defeats.has(run)) defeats.set(run, {run, floor: r.floor, activeMs: r.activeMs, kills: r.kills, goldOnBody: r.corpseGold, history: r.defeat});
      if (!r.dead && dead && r.run == null) run++;
      dead = r.dead;
    }
    if (r.scene === 'cave' && !floors[r.floor]) floors[r.floor] = {activeMs: r.activeMs, level: r.level, run};
    if (r.scene && Number.isInteger(r.floor) && Number.isInteger(r.run)) {
      if (previousPosition.scene === 'cave' && r.scene === 'cave' && previousPosition.run === r.run && r.floor === previousPosition.floor + 1) {
        adjacentDescents.push({run:r.run, from:previousPosition.floor, to:r.floor, activeMs:r.activeMs});
      }
      previousPosition = r;
    }
    if (r.action === 'Uso de poção na mochila' || r.action === 'Uso de poção pelo atalho') potionUses.push(r);
    if (r.action === 'Ficha antes e depois do treino') training.push(r.id);
    if (['Ninho disponível no mapa', 'Ovo no ninho físico', 'Ovo levado à oficina', 'Incubação na oficina física'].includes(r.action)) nests.push(r);
    const id = r.action.startsWith('Conjuração de ') ? r.action.slice(14) : r.action === 'Cura menor pelo grimório' ? 'spell_minor_heal' : null;
    if (id) {const spell = spells[id] ||= {attempts: 0, spentManaObserved: 0}; spell.attempts++; if (r.previousMana - r.mana > 1) spell.spentManaObserved++;}
  }
  const penalties=new Map();
  for(const row of events)if(row.action==='Perda de XP exibida na derrota'&&Number.isFinite(row.lost))penalties.set(row.run,row.lost);
  const xpLost=[...penalties.values()].reduce((sum,lost)=>sum+lost,0);
  // A incursão muda no resgate. Uma queda ainda sem resgate também pertence à sessão.
  const defeatsCount=end.adv.run-src.adv.run+Number(!!end.adv.dead)-Number(!!src.adv.dead);
  return {start: domain(src), end: domain(end), activeMs: checkpoint.activeMs, wallMinutes: (Date.parse(checkpoint.updatedAt) - Date.parse(checkpoint.startedAt)) / 60000,
    xpLossObserved:{defeatsWithReceipt:penalties.size,total:xpLost,allDefeatsCovered:penalties.size===defeatsCount},
    floors, adjacentDescents, spells, training, nests, defeatsCount, defeatsByRun: [...defeats.values()],
    potions: {attempts: potionUses.length, correctCountAndHp: potionUses.filter(r => r.applied && r.afterHP > r.beforeHP).length, hpRestored: potionUses.reduce((sum, r) => sum + r.afterHP - r.beforeHP, 0)},
    timeCorrections: events.filter(r => r.excludedMs).map(r => ({action: r.action, ms: r.excludedMs})),
    restored: events.at(-1)?.action === 'Checkpoint reaberto, conferência integral', sha256: createHash('sha256').update(checkpoint.save).digest('hex')};
}

function summarize(directory, initialFile, write) {
  const manifestFile = path.join(directory, 'segmentos.json');
  const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile)) : null;
  const originalRaw = fs.readFileSync(path.join(directory, 'sessao.json'));
  const original = JSON.parse(originalRaw);
  const lastDirectory = manifest ? path.join(directory, manifest.segment) : directory;
  const checkpoint = manifest ? JSON.parse(fs.readFileSync(path.join(lastDirectory, 'sessao.json'))) : original;
  if (manifest) {
    assert.equal(createHash('sha256').update(originalRaw).digest('hex'), manifest.firstCheckpointSha256);
    assert.equal(original.activeMs - manifest.creditedBeforeResumeMs, manifest.excludedMs);
    checkpoint.activeMs += manifest.creditedBeforeResumeMs - (manifest.additionalExcludedMs || 0);
    checkpoint.startedAt = original.startedAt;
  }
  const trace = (name, timeField = 'timestamp') => {
    const earlier = readLines(path.join(directory, name));
    if (!manifest) return earlier;
    const excluded = manifest.exclusions || [];
    const retained = readLines(path.join(lastDirectory, name)).filter(row => !excluded.some(x => row[timeField] >= x.start && row[timeField] <= x.end));
    return [...earlier.filter(row => row[timeField] <= manifest.lastAcceptedTimestamp), ...retained.map(row => ({...row, activeMs: Math.round(row.activeMs + manifest.creditedBeforeResumeMs - excluded.filter(x => x.end < row[timeField]).reduce((sum,x)=>sum+x.ms,0))}))];
  };
  const initial = JSON.parse(fs.readFileSync(initialFile));
  const transactions = trace('transacoes.jsonl');
  const rollbacks = transactions.filter(r => r.kind === 'rollback');
  const accepted = r => !rollbacks.some(rb => r.timestamp > rb.sourceCheckpoint && r.timestamp < rb.timestamp);
  const events = trace('eventos.jsonl').filter(accepted);
  const progression = progress(initial, checkpoint, events);
  const activityFile = path.join(directory, 'exclusoes-de-atividade.json');
  if (fs.existsSync(activityFile)) {
    for (const cut of JSON.parse(fs.readFileSync(activityFile, 'utf8'))) {
      const ms = Math.max(0, Math.min(checkpoint.activeMs, cut.endActiveMs) - cut.startActiveMs);
      progression.activeMs -= ms;
      progression.timeCorrections.push({action: cut.reason, ms});
    }
  }
  if (manifest) {
    progression.timeCorrections.push({action: manifest.reason, ms: manifest.excludedMs});
    for (const x of manifest.exclusions || []) progression.timeCorrections.push({action:x.reason,ms:x.ms});
  }
  const receiptFile=path.join(directory,'recibos-no-checkpoint.json');
  const retainedTransactions=transactions.filter(accepted);
  if(fs.existsSync(receiptFile)){
    for(const audit of JSON.parse(fs.readFileSync(receiptFile,'utf8'))){
      const receipt=transactions.find(r=>r.timestamp===audit.transaction);
      assert.ok(receipt?.before&&receipt?.after&&!accepted(receipt),'Recibo deve identificar uma transação excluída pelo rollback');
      const rollback=rollbacks.find(r=>receipt.timestamp>r.sourceCheckpoint&&receipt.timestamp<r.timestamp);
      const owner=events.find(e=>e.timestamp>rollback.timestamp&&e.action==='Início ou retomada');
      assert.equal(owner?.timestamp,audit.return,'A prova requer a primeira retomada do checkpoint');
      assert.equal(owner.activeMs,receipt.activeMs,'O relógio ativo não avançou entre o recibo e a retomada');
      for(const field of ['gold','xp','level','day','scene'])assert.equal(owner[field],receipt.after[field],'A retomada deve confirmar '+field);
      assert.ok(!retainedTransactions.includes(receipt),'Recibo contado duas vezes');
      retainedTransactions.push(receipt);
    }
  }
  const accounts = wallet(events, retainedTransactions, initial.gold, progression.end.gold);
  require('../aldeia.js');require('../aventura.js');require('../mochila.js');
  const restoredSave = require('../estado.js').carregar('campanha', {getItem: () => checkpoint.save});
  assert.ok(restoredSave, 'O leitor de campanha não restaurou o checkpoint');
  const knownIllusions = new Set(Object.entries(restoredSave.adv.visited).flatMap(([key, floor]) => floor.enemies.filter(e => e.illusion).map(e => key + '/' + e.id)));
  const rivals=new Map(Object.entries(restoredSave.adv.visited).flatMap(([key,floor])=>floor.enemies.filter(e=>e.defeatedByRival).map(e=>[key+'/'+e.id,e.defeatedByRival])));
  const measured = encounters(trace('confrontos.jsonl', 'time').filter(r => accepted({timestamp: r.time})), knownIllusions,rivals);
  if (write) {
    assert.ok(progression.restored, 'A partida ainda não foi reaberta');
    assert.equal(checkpoint.save, fs.readFileSync(path.join(lastDirectory, 'partida-final.json'), 'utf8'));
    assert.equal(progression.defeatsCount, progression.defeatsByRun.length);
    assert.ok(accounts.matches && accounts.continuous, 'O livro-caixa não fecha');
    if (manifest) {
      const exportFile = path.join(directory, 'partida-final.json');
      if (!fs.existsSync(exportFile)) fs.writeFileSync(exportFile, checkpoint.save, {flag: 'wx'});
      assert.equal(fs.readFileSync(exportFile, 'utf8'), checkpoint.save);
    }
    for (const [filename, data] of [['resumo-jogabilidade', progression], ['resumo-financeiro', accounts], ['resumo-confrontos', measured]]) {
      fs.writeFileSync(path.join(directory, filename + '.json'), JSON.stringify(data, null, 2) + '\n');
    }
    if (events.some(r => r.action === 'Receitas na forja física')) {
      const labels = new Set(['Receitas na forja física', 'Minério de mithril extraído', 'Fabricação de espada de mithril', 'Espada de mithril recolhida', 'Arsenal recebeu espada de mithril', 'Espada de mithril equipada']);
      const strikes = events.filter(r => r.weapon === 'weapon_sword_mithril' && r.action === 'Ataque' && /−\d+ PV|derrotado/.test(r.feedback)).slice(0, 8);
      const forge = {events: events.filter(r => labels.has(r.action)), guardianTransitions: trace('guardioes.jsonl'),
        physicalAttacks: strikes.map(r => ({timestamp:r.timestamp, activeMs:r.activeMs, floor:r.floor, run:r.run, weapon:r.weapon, durability:r.integrity, feedback:r.feedback})),
        forgeUnlockedInFinalSave: !!JSON.parse(checkpoint.save).village.unlocks.recipe_unlock_mithril_work};
      fs.writeFileSync(path.join(directory, 'forja-e-mineracao.json'), JSON.stringify(forge, null, 2) + '\n');
    }
    const shots = events.filter(r => r.action === 'Flecha disparada');
    if (shots.length) {
      const save = JSON.parse(checkpoint.save);
      const arrowsByFloor = {};
      for (const shot of shots) {
        assert.ok(shot.before > shot.after);
        arrowsByFloor[shot.floor] = (arrowsByFloor[shot.floor] || 0) + shot.before - shot.after;
      }
      const returns = events.filter(r => r.action === 'Retorno ao mesmo andar');
      const observations = {
        arrowsByFloor,
        arrowsConsumedInCombat: Object.values(arrowsByFloor).reduce((sum, count) => sum + count, 0),
        returns,
        stableReturns: returns.filter(r => r.stable).length,
        forgeStages: events.filter(r => r.action === 'Receitas na forja física').map(r => r.stage),
        bromecianForgeUnlocked: !!save.village.unlocks.recipe_unlock_bromecian_work,
        bankedFragments: save.adv.fragments,
        carriedFragments: save.adv.carried
      };
      fs.writeFileSync(path.join(directory, 'armas-e-retornos.json'), JSON.stringify(observations, null, 2) + '\n');
    }
  }
  return {progression, accounts, measured};
}

if (require.main === module) {
  const [, , directory, initialFile, option] = process.argv;
  const {progression: p, accounts: a, measured: m} = summarize(directory, initialFile, option === '--gravar');
  console.log(JSON.stringify({activeMs: p.activeMs, highestObservedFloor: Object.keys(p.floors).length ? Math.max(...Object.keys(p.floors).map(Number)) : null,
    highestAdjacentDescent: p.adjacentDescents.length ? Math.max(...p.adjacentDescents.map(r=>r.to)) : null, current: p.end.floor, level: p.end.level,
    kills: p.end.kills - p.start.kills, defeats: p.defeatsCount, balance: a.accounted, entries: a.entries.length, reconciled: a.matches && a.continuous,
    captured: m.captured, ttk: m.eligible, restored: p.restored}));
}
module.exports = {summarize,encounters};
