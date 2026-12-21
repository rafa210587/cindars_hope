'use strict';

const formato = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2});
const numero = n => Number.isFinite(n) ? formato.format(n) : '—';
const delta = n => (n > 0 ? '+' : '') + numero(n);
const escapar = valor => String(valor ?? '—').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const soma = (lista, campo) => lista.reduce((n, item) => n + item[campo], 0);
const media = (lista, campo) => soma(lista, campo) / lista.length;
const desfecho = c => c.vitoria && c.marcos ? ({protect:'Proteger a Fonte',seal:'Selar a Fonte',use:'Usar a Fonte'})[c.final] : c.fim;

function agrupar(lista, campos) {
  const grupos = new Map();
  for (const item of lista) {
    const chave = JSON.stringify(campos.map(c => item[c]));
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(item);
  }
  return [...grupos.values()];
}

function tabela(colunas, linhas) {
  if (!linhas.length) return '<p>Sem registros nesta execução.</p>';
  return `<div class="rolagem"><table><thead><tr>${colunas.map(c => `<th scope="col">${escapar(c)}</th>`).join('')}</tr></thead>
    <tbody>${linhas.map(l => `<tr><th scope="row">${l[0]}</th>${l.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function comparar(partidas) {
  const variantes = new Set(partidas.map(p => p.variante));
  if (variantes.size < 2) return '<p>São necessárias duas variantes para calcular diferenças.</p>';
  const base = variantes.has('base') ? 'base' : partidas[0].variante;
  const linhas = [];
  let ausentes = 0;
  for (const grupo of agrupar(partidas, ['perfil', 'mundo', 'objetivo'])) {
    const originais = grupo.filter(p => p.variante === base);
    for (const nome of variantes) {
      if (nome === base) continue;
      const alvos = grupo.filter(p => p.variante === nome);
      if (originais.length !== 1 || alvos.length !== 1) {
        ausentes++;
        continue;
      }
      const [a] = originais, [b] = alvos;
      linhas.push([escapar(b.perfil), numero(b.mundo), escapar(b.objetivo), escapar(nome),
        a.sucesso === b.sucesso ? 'Igual' : b.sucesso ? 'Passou a cumprir' : 'Deixou de cumprir',
        delta(b.dias - a.dias), delta(b.ouro - a.ouro), delta(b.acoes - a.acoes)]);
    }
  }
  return `<p>Variante menos <b>${escapar(base)}</b> para o mesmo perfil, mundo e objetivo. Ouro e ações no fim de cada partida. Pares incompletos ou ambíguos excluídos · ${numero(ausentes)}.</p>` +
    tabela(['Perfil', 'Mundo', 'Objetivo', 'Variante', 'Meta', 'Δ dias', 'Δ ouro', 'Δ ações'], linhas);
}

function calor(grupos) {
  const locais = new Set();
  let maximo = 0;
  const totais = grupos.map(grupo => {
    const contagem = new Map();
    for (const partida of grupo) {
      for (const [local, n] of Object.entries(partida.visitas ?? {})) {
        locais.add(local);
        const total = (contagem.get(local) ?? 0) + n;
        contagem.set(local, total);
        maximo = Math.max(maximo, total);
      }
    }
    return contagem;
  });
  if (!locais.size) return '<p>Sem visitas registradas.</p>';
  const nomes = {plots:'Canteiros', forest:'Floresta', water:'Píer', market:'Loja', buildings:'Obras', shipping:'Remessa', bed:'Cama'};
  return `<p>Ações acumuladas por local lógico. O tom mais intenso indica ${numero(maximo)} ações. Os dados não medem coordenadas nem tempo de permanência.</p>` +
    tabela(['Perfil', 'Variante', 'Partidas', ...Array.from(locais,k=>nomes[k]||k)], grupos.map(([p, ...outras], i) =>
      [escapar(p.perfil), escapar(p.variante), numero(1 + outras.length), ...Array.from(locais, local => {
        const n = totais[i].get(local) ?? 0;
        return `<span style="background:rgba(44,189,157,${0.55 * n / (maximo || 1)})">${numero(n)}</span>`;
      })]));
}

function evolucao(grupo) {
  const dias = agrupar(grupo.flatMap(p => p.diario ?? []), ['dia']).sort((a,b) => a[0].dia - b[0].dia);
  if (!dias.length) return '';
  const valores = dias.map(d => media(d, 'ouro'));
  const min = Math.min(...valores), max = Math.max(...valores);
  const inicio = dias[0][0].dia, fim = dias.at(-1)[0].dia;
  const pontos = dias.map(([d], i) => {
    const x = fim === inicio ? 150 : 4 + 292 * (d.dia - inicio) / (fim - inicio);
    const y = max === min ? 36 : 68 - 64 * (valores[i] - min) / (max - min);
    return x.toFixed(1) + ',' + y.toFixed(1);
  });
  const p = grupo[0];
  return `<article><h3>${escapar(p.perfil)} · ${escapar(p.variante)}</h3>
    <b>${numero(valores.at(-1))} ouro</b> no dia ${numero(fim)}
    <svg viewBox="0 0 300 72" role="img" aria-label="Ouro médio do dia ${numero(inicio)} ao dia ${numero(fim)}">
      <polyline fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" points="${pontos.join(' ')} ${pontos.at(-1)}"/></svg>
    <small>Mín. ${numero(min)} · Máx. ${numero(max)}</small>
    <details><summary>Ver médias diárias</summary>${tabela(['Dia','Partidas','Ouro','Energia','Receita','Gasto'],
      dias.map(d => [numero(d[0].dia), numero(d.length), ...['ouro','energia','receita','gasto'].map(c => numero(media(d,c)))]))}</details></article>`;
}

module.exports = function painel({partidas = [], campanhas = [], alertas = [], replays, visual, longevidade}) {
  const grupos = agrupar(partidas, ['perfil', 'variante']);
  const series = grupos.map(evolucao).join('');
  const indicadores = [
    ...(partidas.length ? [['Metas atingidas', partidas.filter(p => p.sucesso).length, partidas.length],
    ['Replays conferidos', replays, partidas.length]] : []),
    ...(campanhas.length ? [['Vitórias na campanha', campanhas.filter(c => c.vitoria).length, campanhas.length]] : []),
    ['Alertas', alertas.length]
  ];
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vaalara Game Lab · Relatório</title>
<style>
*{box-sizing:border-box}
body{margin:auto;max-width:1240px;padding:4vw 3vw 8vw;background:#10191d;color:#edf6f4;font:16px/1.55 system-ui,sans-serif;font-variant-numeric:tabular-nums}
h1{font:normal clamp(36px,6vw,72px) Georgia,serif;margin:8px 0 24px}
h2{font-size:22px;margin:40px 0 10px;border-top:1px solid #35454a;padding-top:20px}
h3{font-size:16px;margin:0 0 8px}
details{margin-top:10px}
header,summary,b,svg{color:#76e3c3}
header{font-size:13px;letter-spacing:.16em;text-transform:uppercase}
p,small,th{color:#bccdcf}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,248px),1fr));gap:14px}
article,.rolagem{background:#19272d;border-radius:10px;overflow:auto;min-width:0}
article{padding:18px}
strong{display:block;font-size:30px}
svg{display:block;width:100%;margin:14px 0;background:repeating-linear-gradient(0deg,#334349 0 1px,transparent 1px 33%)}
summary{cursor:pointer;padding:12px 0}
li{color:#ffcd83;overflow-wrap:anywhere}
table{border-collapse:collapse;width:100%;font-size:14px;white-space:nowrap;text-align:right}
th,td{padding:10px 12px;border-bottom:1px solid #324248}
th:first-child{text-align:left}
thead th{position:sticky;top:0;background:#22363c}
tbody tr:hover{background:#24383e}
span{display:block;padding:6px 12px;border-radius:4px}
details .rolagem{max-height:350px}
</style></head><body>
<header>Cindar’s Hope · Simulações do protótipo</header>
<h1>Vaalara Game Lab</h1>
<p>${partidas.length?'Preço da semente de trigo · '+grupos.filter(g=>g[0].perfil===partidas[0].perfil).map(([p])=>escapar(p.variante)+' '+numero(p.preco)+' ouro').join(' / '):'Campanha autônoma · das primeiras cartas à Fonte'}</p>
<section>${indicadores.map(([rotulo,n,total]) => `<article>${rotulo}<strong>${numero(n)}${total == null ? '' : ' / ' + numero(total)}</strong></article>`).join('')}</section>
${alertas.length ? '<ul>' + alertas.map(a => '<li>' + escapar(a) + '</li>').join('') + '</ul>' : ''}
${require('./balanco.cjs')(campanhas)}
${campanhas.filter(c=>c.marcos).map(c=>`
<details><summary>Mundo ${numero(c.mundo)} · ${escapar(c.classe||'guerreiro')} · ${escapar([c.perfil,c.comportamento?.nome].filter(Boolean).join(' · '))} · ${escapar(desfecho(c))}</summary>
<section><article>Missões principais<strong>${numero(c.missoes)} / 21</strong></article>
<article>Andar<strong>${numero(c.andar)} / 101</strong></article>
<article>Dias de jogo<strong>${numero(c.dia)}</strong></article>
<article>Recuos · Derrotas<strong>${numero(c.recuos)} · ${numero(c.derrotas)}</strong></article></section>
<p>Nível ${numero(c.nivel)} · ${numero(c.abates)} abates · ${numero(c.ouro)} de ouro</p>
${c.classe?`<p>${escapar(c.arma)} · ${numero(c.encontros)} encontros · ${numero(c.segundosCombate/60)} min de combate · ${numero(c.flechas)} flechas</p>
${require('./jornada.cjs').html(c,escapar,tabela)}
<details><summary>Habilidades usadas</summary>${tabela(['Código','Ativações'],Object.entries(c.habilidades).map(([id,n])=>[escapar(id),numero(n)]))}</details>`:''}
${c.persistencia?`<p>Save recarregado · ${numero(c.persistencia.andares)} andares visitados · ${numero(c.persistencia.servos)} servos libertados · ${numero(c.persistencia.guardioes.length)} guardiões finais derrotados</p>
<details><summary>Missões entregues</summary>${tabela(['Missão principal','Dia'],c.persistencia.entregas.map(q=>[escapar(q.nome),numero(q.dia)]))}</details>`:''}
<details><summary>Amizades</summary>${tabela(['Morador','Afinidade'],Object.entries(c.amizades).filter(([,v])=>v>0).map(([k,v])=>[escapar(k[4].toUpperCase()+k.slice(5)),numero(v)]))}</details>
<details><summary>Trajeto e missões</summary>${tabela(['Andar','Dia','Nível','Ouro','Próxima missão'],c.marcos.map(m=>[numero(m.andar),numero(m.dia),numero(m.nivel),numero(m.ouro),escapar(m.proxima||'Concluídas')]))}</details></details>`).join('')}
${partidas.length?`<h2>Comparação pareada</h2>${comparar(partidas)}
<h2>Economia diária</h2>
${series ? '<p>Ouro médio por perfil e variante. Cada curva usa sua própria escala e considera apenas partidas com registro no dia indicado.</p><section>' + series + '</section>' : '<p>Sem diário nesta execução.</p>'}
<h2>Mapa de calor de ações</h2>${calor(grupos)}
<h2>Metas e caixa por partida</h2>
<p>Receita e gasto somam os registros diários. Tempo e memória referem-se ao processo Node do simulador. O desempenho gráfico exige medição no navegador ou na Unity.</p>
${tabela(['Perfil','Mundo','Variante','Objetivo','Meta','Dias','Ações','Receita','Gasto','Ouro final','Tempo (ms)','Heap (MB)'],
  partidas.map(p => [escapar(p.perfil),numero(p.mundo),escapar(p.variante),escapar(p.objetivo),p.sucesso ? 'Atingida' : 'Pendente',
    numero(p.dias),numero(p.acoes),...['receita','gasto'].map(c => p.diario?.length ? numero(soma(p.diario,c)) : '—'),
    numero(p.ouro),numero(p.ms),numero(p.heapMB)]))}
` : ''}
${visual ? '<h2>Cenas no navegador</h2>'+tabela(['Cena','Resultado','Pixels diferentes','Mediana (ms)','P95 (ms)'],visual.cenas.map(c=>[escapar(c.cena),escapar(c.status),numero(c.diferenca*100)+'%',numero(c.medianaMs),numero(c.p95Ms)])) : ''}
${longevidade ? '<h2>Dez anos com recarga diária</h2>'+tabela(['Variante','Dias','Ações','Ouro','Tempo (ms)','Heap (MB)'],longevidade.map(c=>[escapar(c.variante),numero(c.dias),numero(c.acoes),numero(c.ouro),numero(c.ms),numero(c.heapMB)])) : ''}
<h2>Progressão das campanhas</h2>
${campanhas.some(c=>!c.marcos) ? '<p>Os roteiros exclusivos de combate não resolvem missões. Confira o motivo da parada antes de interpretar a taxa de vitória.</p>' : ''}
${tabela(['Perfil','Mundo','Arma','Andar','Nível','Abates','Ouro','Vitória','Desfecho'],
  campanhas.map(c => [escapar([c.classe,c.perfil].filter(Boolean).join(' · ')),numero(c.mundo),escapar(c.arma),numero(c.andar),numero(c.nivel),numero(c.abates),numero(c.ouro),c.vitoria ? 'Sim' : 'Não',escapar(desfecho(c))]))}
</body></html>`;
};
