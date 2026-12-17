'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('./midia.js');
const png = fs.readFileSync(path.join(__dirname, '../arte/bed.png'), 'base64');
const wav = 'data:audio/wav;base64,' + Buffer.from('RIFF....WAVEfmt ').toString('base64');
const projeto = () => ({
  mapas: [{ nome: 'Casa', objetos: [] }],
  midia: [{ id: 'cama', nome: 'Cama', colunas: 1, altura: 60, src: 'data:image/png;base64,' + png }],
  sons: { passo: wav }, efeitos: { volume: 30 }
});

test('aceita PNG do projeto e confere divisibilidade, limites e assinatura', () => {
  const p = projeto();
  M.validar(p);
  const a = p.midia[0];
  const largura = Buffer.from(png, 'base64').readUInt32BE(16);
  const invalido = Array.from({ length: 63 }, (_, i) => i + 2).find(n => largura % n);
  for (const valor of [{ colunas: invalido }, { colunas: 0 }, { colunas: 65 }, { altura: 7 },
    { altura: 201 }, { altura: '16' }, { id: 'verde' }, { id: 'constructor' },
    { src: a.src.slice(0, -4) }, { src: 'data:image/png;base64,AAAA' }, { src: 'https://example.org/a.png' }])
    assert.throws(() => M.validar({ ...p, midia: [{ ...a, ...valor }] }));
  assert.throws(() => M.validar({ ...p, midia: [a, a] }));
  const largo = Buffer.from(png, 'base64');
  largo.writeUInt32BE(100000, 16);
  assert.throws(() => M.validar({ ...p, midia: [{ ...a, src: 'data:image/png;base64,' + largo.toString('base64') }] }), /pixels/);
});

test('bloqueia evento inválido, áudio disfarçado e excesso de tamanho', () => {
  const p = projeto();
  for (const sons of [{ script: wav }, { musica: wav.replace('wav', 'ogg') }, { musica: 'javascript:alert(1)' },
    { passo: p.midia[0].src }, { passo: wav + 'A'.repeat(7 * 1024 * 1024) }, []])
    assert.throws(() => M.validar({ ...p, sons }));
  const grande = 'data:audio/wav;base64,' + Buffer.from('RIFF....WAVE' + 'a'.repeat(3 * 1024 * 1024)).toString('base64');
  assert.throws(() => M.validar({ ...p, sons: { musica: grande, passo: grande, viagem: grande, coleta: grande } }), /15 MiB/);
});

test('protege imagem em qualquer mapa e remove com cópia', () => {
  const p = projeto();
  p.mapas.push({ nome: 'Vila', objetos: [{ arte: 'cama' }] });
  assert.throws(() => M.remover(p, 'cama'), /Vila/);
  p.mapas.pop();
  assert.deepEqual(M.remover(p, 'cama').midia, []);
  assert.equal(p.midia.length, 1);
});

test('reprodução personalizada mantém partículas, fallback e uma única música', async () => {
  const efeitos = [], audios = [];
  class Audio {
    constructor(src) { this.src = src; this.paused = true; audios.push(this); }
    async play() { this.paused = false; if (this.src === 'erro') throw Error('indisponível'); }
    pause() { this.paused = true; }
  }
  const ambiente = { Audio, Efeitos: { tocar(c, tipo) { efeitos.push([c.volume, tipo]); } } };
  vm.runInNewContext(fs.readFileSync(require.resolve('./midia.js'), 'utf8'), ambiente);
  const { tocar, musica } = ambiente.Midia;
  const p = projeto();
  tocar(p, 'passo');
  assert.equal(audios[0].volume, 0.3);
  tocar(p, 'coleta');
  p.sons.passo = 'erro';
  tocar(p, 'passo');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(audios[0].paused, true);
  assert.deepEqual(efeitos, [[0, 'passo'], [30, 'coleta'], [0, 'passo'], [30, 'passo']]);
  p.sons.musica = wav;
  musica(p, true);
  musica(p, true);
  assert.equal(audios.length, 3);
  assert.equal(audios[2].loop, true);
  assert.equal(audios[2].paused, false);
  musica(p, false);
  assert.equal(audios[2].paused, true);
});
