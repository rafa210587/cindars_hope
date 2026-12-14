'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = path.join(__dirname, '../evidencia/pos-correcoes/campanha-45-r36/armas');
const main = ['espada', 'arco-atira', 'magia'].flatMap(weapon => [1, 2, 3].map(n => weapon + '-' + n));
const control = ['arco-1', 'arco-2'];
const distance = ['', '85px-'].flatMap(prefix => [1, 2, 3].map(n => 'arco-atira-distancia-' + prefix + n));
const runs = [...main, ...control, ...distance].map(id => JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8')));
const common = ['run', 'floor', 'ids', 'ranks', 'attrs', 'armor', 'level', 'hp', 'mana', 'energy', 'stock', 'gold', 'pos', 'clock', 'roster'];
for (const run of runs) {
  assert.equal(run.result.sourceSha, runs[0].result.sourceSha);
  for (const field of common) assert.deepEqual(run.cfg[field], runs[0].cfg[field], run.result.mode + ': ' + field);
}
const results = runs.map(run => run.result);
fs.writeFileSync(path.join(dir, 'comparacao.json'), JSON.stringify({ main, control, distance, verifiedIdentical: common, results }, null, 2));
function table(rows) {
  return ['| Ensaio | Resultado | Abates do grupo | PV finais | Segundos | Poções | Flechas | Mana gasta | Vigor gasto |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|',
    ...rows.map(r => '| ' + [r.mode, r.win ? 'Vitória' : r.died ? 'KO' : r.retreated ? 'Retirada' : 'Tempo limite',
      r.groupKills + '/5', r.finalHp, r.wall.toFixed(1).replace('.', ','), r.potions, r.arrows, r.mana, r.vigor].join(' | ') + ' |')].join('\n');
}
const report = ['# Três armas contra o mesmo bando no andar 85',
  'O personagem de nível 77 começou com 148/150 PV, 68 de mana, 104,57 de vigor, 11 poções e 60 flechas. O objetivo era derrotar cinco Abyssal Void Reavers que tinham 350 PV somados. As cópias preservaram a posição e a vida de cada criatura do andar. Dois inimigos já estavam envenenados e outros monstros próximos podiam entrar na luta.',
  table(results.slice(0, main.length)),
  'Cada tentativa começou em um perfil isolado do Chromium, equipado antes de iniciar o relógio. O piloto usou os controles de combate, com a mesma política de esquiva e guarda. Podia beber uma poção a 66% dos PV e tentar voltar à superfície a 35% depois de esgotar a bolsa. Os segundos medem o tempo real de cada tentativa. O vigor e a mana são gastos acumulados e incluem recursos recuperados durante o combate.',
  'A espada de aço aproximava para o golpe pesado. O arco meteórico usava Flecha Sangrante, Linha Perfurante e disparo simples, reposicionando durante a recuperação. O cajado meteórico alternava Corrente de Raios, Nuvem Tóxica, espinho de gelo e faísca. As três armas compartilharam a mesma armadura e acessórios, sem escudo. A formação orgânica tinha 4 patentes corporais, 17 de arco e 22 mágicas, com 12 pontos investidos em força, 10 em destreza e 26 em inteligência. A ficha inclui o ponto inicial de cada atributo e mostra respectivamente 13, 11 e 27. Esse encontro começou com parte do bando já ferida e relativamente próxima do personagem.',
  '## Controle adicional do arco',
  'Aqui o piloto sempre tentava abrir 68 pixels primeiro, mesmo com uma flecha pronta. Nas três tentativas acima ele podia aproveitar a janela de disparo antes de recuar.',
  table(results.filter(r => control.includes(r.mode))),
  'Os arquivos de cada tentativa guardam comandos, impactos, consumo, ações de cura e amostras de distância e de vida. A verificação automatizada compara o inventário completo, os atributos, as posições e os PV de todo o andar antes do primeiro comando.'];
report.push('## Controle de distância e especialização',
  'O nível 77 concedeu 76 pontos de atributo e todos foram investidos. A Fonte reembolsa as patentes das árvores. A distribuição dos seis atributos permanece fixa. Entre 230 arquivos candidatos de checkpoint e save, três preservavam o andar 85 da expedição 188 e todos tinham os mesmos investimentos. Assim, a comparação com Destreza alta segue em aberto.',
  'O arqueiro procurou primeiro uma linha de tiro com 120 pixels de folga até a criatura viva mais próxima, usando até oito segundos de caminhada e esquiva. Como o bando e os demais hostis não cederam esse espaço nos três ensaios, o segundo controle aproveitou a primeira abertura de 85 pixels. Todos os inimigos continuaram agindo. Ao terminar a busca o piloto passou à mesma rotação de disparar antes do recuo. O tempo total inclui o reposicionamento.',
  '| Ensaio | Distância do inimigo mais próximo antes → depois | Alvo do grupo na entrada de combate | Tempo de reposicionamento | PV | Vigor | PV do grupo |',
  '|---|---:|---:|---:|---:|---:|---:|');
const firstRows = report.splice(-2);
for (const run of runs.filter(r => distance.includes(r.result.mode))) {
  const {entry, atFirstAttack: after, reached} = run.approach;
  firstRows.push('| '+[run.result.mode, Math.round(entry.nearest)+' → '+Math.round(after.nearest)+' px',
    Math.round(after.group)+' px, '+(reached?'meta alcançada':'meta não alcançada'), (after.t-entry.t).toFixed(1)+' s',
    after.hp, Math.floor(after.vigor), after.goal.reduce((n,g)=>n+g[1],0)].join(' | ')+' |');
}
report.push(firstRows.join('\n'),table(results.filter(r => distance.includes(r.mode))));
const bowHits=runs.filter(run=>main.includes(run.result.mode)&&run.result.weapon==='arco')
  .flatMap(run=>run.hits.filter(h=>h.actor==='player').map(h=>({damage:h.n,group:run.cfg.ids.includes(h.target)})));
const amount=hits=>hits.reduce((sum,h)=>sum+h.damage,0);
const other=bowHits.filter(h=>!h.group);
report.push('Nas três tentativas principais com arco, '+other.length+' de '+bowHits.length+' impactos diretos do personagem atingiram criaturas que estavam fora do bando escolhido. Elas receberam '+amount(other)+' dos '+amount(bowHits)+' pontos de dano direto registrados. Assim, a contagem de abates do objetivo mede algo diferente do dano total causado pelo arqueiro na sala.');
fs.writeFileSync(path.join(dir, 'resultado.md'), report.join('\n\n') + '\n');
console.log(table(results));
