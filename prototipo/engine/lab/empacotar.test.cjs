'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const empacotar = require('./empacotar.cjs');

test('exige arquivo HTML como destino', () => {
  assert.throws(() => empacotar(), /destino/);
  assert.throws(() => empacotar('projeto.json'), /destino/);
});

test('CLI incorpora scripts em ordem, estilos e arte das três pastas sem sobrescrever', t => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vaalara-lab-'));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  const lab = path.join(raiz, 'engine', 'lab');
  for (const pasta of ['arte', 'engine/arte', 'engine/lab/arte'])
    fs.mkdirSync(path.join(raiz, pasta), { recursive: true });
  const gravar = (nome, texto) => fs.writeFileSync(path.join(lab, nome), texto);
  const cli = path.join(lab, 'empacotar.cjs');
  fs.copyFileSync(require.resolve('./empacotar.cjs'), cli);
  gravar('index.html', '<link rel="stylesheet" href="estilo.css">' +
    '<script src="../../personagem-quadros.js"></script><script src="../grade.js"></script><script src="app.js"></script>');
  gravar('estilo.css', 'canvas{display:block}');
  gravar('../../personagem-quadros.js', 'const quadros = 1;');
  gravar('../grade.js', 'const grade = 2;');
  gravar('app.js', 'const app = "</script>";');
  gravar('../../arte/personagem.png', 'a');
  gravar('../arte/tree.png', 'b');
  gravar('arte/bed.png', 'c');
  const destino = path.join(raiz, 'meu jogo.html');
  execFileSync(process.execPath, [cli, destino]);
  const html = fs.readFileSync(destino, 'utf8');
  assert.doesNotMatch(html, /<link|<script src=/);
  assert.ok(html.includes('<style>canvas{display:block}</style>'));
  const scripts = Array.from(html.matchAll(/<script>(.*?)<\/script>/gs), m => m[1].trim());
  assert.deepEqual(scripts.slice(1), ['const quadros = 1;', 'const grade = 2;', 'const app = "<\\/script>";']);
  assert.deepEqual(JSON.parse(scripts[0].slice('globalThis.ArtePortatil='.length, -1)), {
    heroi: 'data:image/png;base64,YQ==', tree: 'data:image/png;base64,Yg==', bed: 'data:image/png;base64,Yw=='
  });
  gravar('app.js', 'const app = 0;');
  assert.throws(() => require(cli)(destino), { code: 'EEXIST' });
  assert.equal(fs.readFileSync(destino, 'utf8'), html);
});
