'use strict';
// Rodada file:// com a página do próprio protótipo em um perfil temporário.
// Toda semeadura ocorre em uma cópia descartável da página, sem perfis existentes.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const browser = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium'
].find(fs.existsSync);
assert.ok(browser, 'Defina CHROME_PATH.');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'saves-nativos-'));
try {
  const origem = path.resolve(__dirname, '../..');
  const modelo = fs.readFileSync(path.join(origem, 'index.html'), 'utf8');
  const arquivo = path.join(temp, 'index.html');
  const teste = `
    <base href="${pathToFileURL(origem + path.sep)}">
    <script>const discoDescartavel = localStorage;</script>
    <script defer src="engine/nativo/saves.js"></script>
    <script defer src="${pathToFileURL(path.join(temp, 'instalar.js'))}"></script>
    <script>
      addEventListener('load', async () => {
        const checar = (ok, nome) => { if (!ok) throw Error(nome); };
        try {
          const k = 'cindars-hope.web.v1.campanha';
          const raiz = document.querySelector('dialog[open] > div')?.shadowRoot;
          checar(raiz, 'Abertura do gerenciador');
          const botao = nome => Array.from(raiz.querySelectorAll('button')).find(n => n.textContent === nome).click();
          const real = Estado.novo();
          real.day = 17;
          checar(Estado.salvar(real, 'campanha', discoDescartavel), 'Preparação da origem de teste');
          const bytes = discoDescartavel.getItem(k);
          checar(localStorage.getItem(k) === null, 'Isolamento inicial');
          checar(Estado.salvar(Estado.novo()), 'Persistência no projeto');
          botao('Atualizar');
          window.confirm = () => true;
          botao('Ler original');
          checar(Estado.carregar().day === 17, 'Leitura do original');
          checar(localStorage.getItem(k) === bytes, 'Partida fiel');
          botao('Restaurar reserva');
          checar(Estado.carregar().day === 1, 'Restauração');
          const input = raiz.querySelector('input[type=file]');
          const transfer = new DataTransfer();
          transfer.items.add(new File([bytes], 'teste.json', { type: 'application/json' }));
          input.files = transfer.files;
          await input.onchange();
          checar(Estado.carregar().day === 17, 'Importação de arquivo');
          checar(discoDescartavel.getItem(k) === bytes, 'Origem preservada');
          botao('Fechar');
          dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS', ctrlKey: true, shiftKey: true }));
          checar(document.querySelector('dialog[open] > div')?.shadowRoot, 'Atalho');
          document.body.dataset.saves = 'passou';
        } catch (e) { document.body.dataset.saves = e.message; }
      });
    </script>`;
  fs.writeFileSync(path.join(temp, 'instalar.js'), "SavesNativos.instalar('controle');");
  fs.writeFileSync(arquivo, modelo.replace('<head>', () => '<head>' + teste));
  const r = spawnSync(browser, [
    '--headless', '--disable-gpu', '--disable-extensions', '--no-first-run', '--disable-sync',
    '--disable-background-networking', '--mute-audio', '--user-data-dir=' + path.join(temp, 'perfil'),
    '--virtual-time-budget=2500', '--dump-dom', pathToFileURL(arquivo).href + '#gravacoes'
  ], { encoding: 'utf8', windowsHide: true, timeout: 60000, maxBuffer: 12 * 1024 * 1024 });
  if (r.error) throw r.error;
  assert.equal(r.status, 0, r.stderr.slice(-800));
  assert.equal(r.stdout.match(/<body[^>]*data-saves="([^"]+)"/)?.[1], 'passou', r.stderr.slice(-600));
  console.log('PASS file:// · isolamento, reserva, restauração, JSON, origem preservada e atalho.');
} finally {
  fs.rmSync(temp, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 });
}
