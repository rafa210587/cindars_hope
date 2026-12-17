'use strict';
// node saves-regressao.cjs <pasta de distribuição gerada localmente>
// Cada suíte roda em seu próprio processo Node, sem permissão de escrita.
// Os testes abaixo exercitam dados e regras JS. Não carregam a interface de navegador.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');

const selecao = `
afloramentos aldeia aventura bau-persistencia bau-pilhas-atomica bau-quantidade
baus-e-gelo biomas-caverna cabana-progressao cultivos-gelo-v20 cultivos-paisagismo
equipamentos-mochila estado feira-rural forja-combate grupo-campanha
habilidades-oficina-persistencia integridade-campanha irrigacao-rural mercador-caverna
mercadorias-feira mochila-descarte oficina-lote-persistencia oficina-receita-lote
picareta-progressao planta-cabana populacao-caverna procedencia progressao-fazenda
progressao-inimigos reserva-feno ritmo-e-viagem transicao-caverna
`.trim().split(/\s+/).map(s => s + '.test.cjs');

function executar(pasta) {
  const raiz = fs.realpathSync(pasta);
  const manifesto = JSON.parse(fs.readFileSync(path.join(raiz, 'manifesto.json'), 'utf8'));
  assert.equal(manifesto.versao, 10);
  const pastaTestes = path.resolve(__dirname, '../../testes');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'campanha-v10-'));
  let testes = 0, aprovados = 0, scripts = 0;
  const falhas = [];
  try {
    for (const [nome, hash] of Object.entries(manifesto.arquivos)) {
      if (!/^(?:(?:engine|interiores-fazenda|arte-hd)\/)?[\w.-]+\.js$/.test(nome)) continue;
      const arquivo = path.join(raiz, nome);
      assert.equal(fs.realpathSync(arquivo), arquivo, 'Referência indireta no pacote: ' + nome);
      const dados = fs.readFileSync(arquivo);
      assert.equal(crypto.createHash('sha256').update(dados).digest('hex'), hash, 'Arquivo alterado: ' + nome);
      const alvo = path.join(temp, nome);
      fs.mkdirSync(path.dirname(alvo), { recursive: true });
      fs.writeFileSync(alvo, dados, { flag: 'wx' });
      scripts++;
    }
    fs.mkdirSync(path.join(temp, 'testes'));
    for (const amostra of ['campanha-45-r13/base-bau.json', 'campanha-45-r9/partida-final.json']) {
      const nome = 'evidencia/pos-correcoes/' + amostra;
      const arquivo = path.join(temp, nome);
      fs.mkdirSync(path.dirname(arquivo), { recursive: true });
      fs.copyFileSync(path.resolve(pastaTestes, '..', nome), arquivo, fs.constants.COPYFILE_EXCL);
    }
    for (const nome of ['ate-impacto.cjs', ...selecao]) {
      const origem = path.join(pastaTestes, nome);
      const texto = fs.readFileSync(origem, 'utf8');
      assert.doesNotMatch(texto, /(?:\.\.\/\.\.\/|node:child_process|node:net|writeFile|mkdirSync|unlinkSync|UnityEditor)/);
      fs.writeFileSync(path.join(temp, 'testes', nome), texto, { flag: 'wx' });
    }
    for (const nome of selecao) {
      const r = spawnSync(process.execPath, [
        '--permission', '--allow-fs-read=.', '--test', '--test-isolation=none',
        '--test-reporter=tap', 'testes/' + nome
      ], { cwd: temp, timeout: 60000, windowsHide: true, encoding: 'utf8',
        env: { ...process.env, NODE_PATH: '', NODE_OPTIONS: '' } });
      if (r.error) throw r.error;
      const total = Number(r.stdout.match(/^# tests (\d+)/m)?.[1] || 0);
      const passou = Number(r.stdout.match(/^# pass (\d+)/m)?.[1] || 0);
      testes += total;
      aprovados += passou;
      if (r.status !== 0 || !total || passou !== total) {
        falhas.push(nome);
        console.error(nome, r.stderr.slice(0, 1200), r.stdout.match(/not ok [\s\S]{0,1200}/)?.[0] || r.stdout.slice(-1000));
      }
      console.log(nome, passou + '/' + total);
    }
    console.log(JSON.stringify({ scripts, arquivos: selecao.length, testes, aprovados, falhas }));
    if (falhas.length) process.exitCode = 1;
  } finally {
    fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
}

if (!process.argv[2]) throw Error('Informe a pasta da distribuição local.');
executar(process.argv[2]);
