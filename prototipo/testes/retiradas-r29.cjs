'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const folder = path.join(__dirname, '../evidencia/pos-correcoes/campanha-45-r29');
const rows = name => fs.readFileSync(path.join(folder, name + '.jsonl'), 'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const events = rows('eventos');
const pressure = rows('pressao');
assert.ok(!rows('transacoes').some(e => e.kind === 'rollback'), 'Reconciliar os intervalos de rollback antes de contar.');
const finishes = events.filter(e => e.action === 'Desfecho da retirada R29');
const first = events.filter(e => e.action === 'Retirada antecipada R29');
const route = first.map(e => {
  const end = finishes.find(v => v.start === e.start && v.run === e.run);
  return {phase:e.phase, run:e.run, floor:e.floor, start:e.start, reason:e.reason, nearby:e.pressure,
    hp:e.hp, stamina:e.vigor, stock:e.potions, result:!end?'em aberto':end.ko?'KO':'superfície',
    arrival:end?.arrival, endHP:end?.hp, durationMs:end?.durationMs};
});
assert.equal(route.filter(e => e.result !== 'em aberto').length, finishes.length);
const fallen = new Map();
for (const e of events) if (e.dead && e.scene && !fallen.has(e.run)) fallen.set(e.run,e);
const falls = Array.from(fallen.values(), e => {
  const at = pressure.find(v => v.dead && v.run === e.run && v.floor === e.floor);
  const hits = at ? pressure.filter(v => v.kind === 'impact' && v.run === e.run && v.floor === e.floor && v.clock <= at.clock + .15 && v.clock >= at.clock - 2) : [];
  const before = events.findLast(v => v.scene && !v.dead && v.run === e.run && v.activeMs < e.activeMs && Number.isFinite(v.xp));
  const receipt = events.find(v => v.action === 'Perda de XP exibida na derrota' && v.run === e.run);
  return {run:e.run, floor:e.floor, activeMs:e.activeMs, lastObservedXP:before?.xp, afterXP:e.xp, xpReceipt:receipt?.lost ?? null,
    impacts:hits.map(v => ({art:v.art, creature:v.creature, damage:v.damage, guarded:v.guarded, hp:v.hp, clock:v.clock}))};
});
const compact = (e, fields) => Object.fromEntries(fields.filter(k => k in e).map(k => [k,e[k]]));
const front = phase => {
  const picks = route.filter(r => r.phase === phase);
  return {phase, requested:picks.length, escapes:picks.filter(r => r.result === 'superfície').length, KO:picks.filter(r => r.result === 'KO').length, open:picks.filter(r => r.result === 'em aberto').length};
};
const pauses = events.filter(e => ['Pausa solicitada','Início ou retomada'].includes(e.action)).map(e => compact(e,['action','timestamp','activeMs','run','floor','scene']));
const equipment = events.filter(e => e.action === 'Equipamento conferido na superfície R29');
const bath = events.filter(e => ['Visita à estalagem via cidade R29','Banho da estalagem pago na campanha','Visita ao banho encerrada'].includes(e.action));
const observedArts = [...new Set(pressure.filter(e => e.art && /lich|hatchling|ninhada/i.test(e.creature || '')).map(e => e.creature + ' / ' + e.art))].sort();
const output = {scope:'Campanha sequencial, comandos públicos e encontros da incursão em curso.', policy:{targetPotions:16, healingBelowFraction:.76,
  fleeLowStock:{stockAtMost:3,hpBelow:.88}, fleePressure:{visibleWithinPixels:160,hostilesAtLeast:2,hpBelow:.73,orStaminaBelow:32},rangedStaminaReserve:30},
  phases:[0,1,2].map(front), pauses, equipment, bath, route, falls, observedArts};
const target = path.join(folder,'retiradas-e-impactos.json');
fs.writeFileSync(target,JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({phases:output.phases, falls:falls.length, baths:bath.length, observedArts}));
