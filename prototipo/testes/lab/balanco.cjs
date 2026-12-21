'use strict';

const classes = [
  {id:'guerreiro', nome:'Guerreiro', cor:'#76e3c3', traco:'none'},
  {id:'arqueiro', nome:'Arqueiro', cor:'#ffcd83', traco:'10 5'},
  {id:'mago', nome:'Mago', cor:'#ceacff', traco:'3 4'}
];
const medidas = [
  ['Combate simulado (min)', c => c.segundosCombate / 60],
  ['Dia final', c => c.dia], ['Recuos', c => c.recuos], ['Mortes', c => c.derrotas],
  ['Abates', c => c.abates], ['Ouro', c => c.ouro], ['Nível', c => c.nivel],
  ['Dias de cultivo', c => c.diasCultivo], ['Flechas', c => c.flechas], ['Poções iniciadas', c => c.pocoes]
];

const formato = new Intl.NumberFormat('pt-BR', {maximumFractionDigits:2});
const numero = n => Number.isFinite(n) ? formato.format(n) : '—';
function mediana(valores) {
  if (!valores.length || !valores.every(Number.isFinite)) return null;
  valores.sort((a,b) => a-b);
  const i = Math.floor(valores.length / 2);
  return valores.length % 2 ? valores[i] : (valores[i-1] + valores[i]) / 2;
}

function tabela(titulos, linhas) {
  return `<div class="rolagem"><table><thead><tr>${titulos.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead>
    <tbody>${linhas.map(([nome,...dados]) => `<tr><th scope="row">${nome}</th>${dados.map(d => `<td>${d}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function comparar(grupos, titulo = 'Diferenças por semente') {
  const linhas = [];
  for (const [i,a] of grupos.entries()) {
    for (const b of grupos.slice(i + 1)) {
      const pares = [];
      const mundos = new Set([...a.todas,...b.todas].map(c => c.mundo));
      for (const mundo of mundos) {
        const origem = a.todas.filter(c => c.mundo === mundo);
        const alvo = b.todas.filter(c => c.mundo === mundo);
        if (origem.length !== 1 || alvo.length !== 1 || !Number.isInteger(mundo)) continue;
        const [x] = origem, [y] = alvo;
        if (x.vitoria && y.vitoria && x.final === y.final) pares.push([x,y]);
      }
      linhas.push([`${b.nome} − ${a.nome}`, `${pares.length} / ${mundos.size}`, ...medidas.map(([,ler]) => {
        const d = mediana(pares.map(([x,y]) => ler(y) - ler(x)));
        return (d > 0 ? '+' : '') + numero(d);
      })]);
    }
  }
  if (!linhas.length) return '';
  return `<h3 style="margin-top:24px">${titulo}</h3>
    ${tabela(['Comparação','Pares',...medidas.map(([nome]) => nome)], linhas)}`;
}

// Cada campanha contribui só uma vez por andar, mesmo com recuo ou nova visita.
function progresso(campanhas) {
  const dias = new Map();
  for (const c of campanhas) {
    const vistos = new Set();
    for (const {andar,dia} of c.marcos ?? []) {
      if (vistos.has(andar) || !Number.isFinite(andar) || !Number.isFinite(dia)) continue;
      vistos.add(andar);
      if (!dias.has(andar)) dias.set(andar, []);
      dias.get(andar).push(dia);
    }
  }
  return new Map([...dias].sort(([a],[b]) => a-b).map(([andar,lista]) =>
    [andar,{dia:mediana(lista), n:lista.length}]));
}

function curva(grupos) {
  const andares = [...new Set(grupos.flatMap(g => [...g.pontos.keys()]))].sort((a,b) => a-b);
  if (!andares.length) return '<p>Sem marcos de progressão.</p>';
  const teto = Math.max(1,Math.ceil(Math.max(...grupos.flatMap(g => [...g.pontos.values()].map(p => p.dia))) / 4));
  const fim = Math.max(101,andares.at(-1));
  const x = andar => 58 + 800 * andar / fim;
  const y = dia => 246 - 52 * dia / teto;
  const grade = [0,1,2,3,4].map(i => {
    const andar = Math.round(fim * i / 4);
    return `<line x1="58" x2="858" y1="${y(i*teto)}" y2="${y(i*teto)}" stroke="#415256"/>
      <text x="48" y="${y(i*teto)+5}" text-anchor="end">${numero(i*teto)}</text>
      <text x="${x(andar)}" y="268" text-anchor="middle">${andar}</text>`;
  }).join('');
  const series = grupos.map(({pontos,cor,traco,nome}) => {
    const coords = Array.from(pontos, ([andar,p]) => x(andar) + ',' + y(p.dia));
    if (!coords.length) return '';
    return `<polyline fill="none" stroke="${cor}" stroke-width="3" stroke-dasharray="${traco}" points="${coords.join(' ')}"/>
      ${Array.from(pontos, ([andar,p]) => `<circle cx="${x(andar)}" cy="${y(p.dia)}" r="2.5" fill="${cor}"><title>${nome} · andar ${andar} · dia ${numero(p.dia)} · n = ${p.n}</title></circle>`).join('')}`;
  }).join('');
  return `<h2>Ritmo de progressão</h2>
    <p>Dia mediano do primeiro registro em cada andar. As linhas ligam os marcos disponíveis. A amostra pode variar por andar.</p>
    <article><div style="display:flex;flex-wrap:wrap;gap:24px">${grupos.map(g => `<b style="color:${g.cor}">${g.nome}</b>`).join('')}</div>
    <svg viewBox="0 0 900 300" style="background:none;min-width:600px" role="img" aria-label="Dia mediano por andar e classe">
      <g fill="#bccdcf" font-size="15"><text x="58" y="20">Dia</text><text x="458" y="292" text-anchor="middle">Andar</text>${grade}</g>
      ${series}</svg>
    <details><summary>Ver dias e tamanho da amostra por andar</summary>
    ${tabela(['Andar',...grupos.map(g => g.nome + ' · dia (n)')], andares.map(andar => [andar,...grupos.map(g => {
      const p = g.pontos.get(andar);
      return p ? `${numero(p.dia)} (${p.n})` : '—';
    })]))}</details></article>`;
}

const escapar = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const personalidade = c => [c.perfil,c.comportamento?.nome].filter(Boolean).join(' · ');

module.exports = function balanco(campanhas) {
  const dados = campanhas.filter(c => classes.some(g => g.id === c.classe));
  if (!dados.length) return '';
  let html = `<details><summary>Como interpretar os resultados</summary>
    <p>O tempo de combate soma o relógio do jogo durante os encontros, inclusive recuos. O dia final inclui plantio, descanso e esperas. Dias de cultivo somam as jornadas de financiamento. As flechas representam a redução do estoque durante as lutas.</p>
    <p>Vitórias sobre o total de tentativas. As medianas e curvas usam apenas vitórias. Uma falha precoce poderia reduzir artificialmente o tempo de conclusão. O traço indica dados insuficientes.</p>
    <p>Cada classe combina arma, talentos e tática. Os resultados descrevem essas combinações nas sementes testadas. Poucos pares ou falhas frequentes limitam a comparação e não permitem atribuir as diferenças à classe isolada.</p>`;
  html += '<p>Cada par compara duas vitórias com a mesma semente e final, sem duplicatas. As tabelas mostram a mediana das diferenças por semente. Valores positivos significam que a primeira estratégia registrou mais. A coluna Pares indica quantas sementes entraram no cálculo.</p>';
  html += '</details>';
  if(dados[0].municao)html+='<p>Experimento de flechas · '+escapar(dados[0].municao.variante)+' · '+numero(dados[0].municao.lote)+' moedas por dez antes de descontos.</p>';
  for (const fim of new Set(dados.map(c => c.final))) {
    const rotuloFinal = new Map([['protect','Proteger a Fonte'],['seal','Selar a Fonte'],['use','Usar a Fonte']]).get(fim) ?? escapar(fim);
    const lote = dados.filter(c => c.final === fim);
    const perfis = [...new Set(lote.map(personalidade))];
    for (const perfil of perfis) {
      const grupos = classes.map(g => {
        const todas = lote.filter(c => c.classe === g.id && personalidade(c) === perfil);
        const vitorias = todas.filter(c => c.vitoria);
        return {...g, todas, vitorias, pontos:progresso(vitorias)};
      }).filter(g => g.todas.length);
      html += `<h2>Perfil ${escapar(perfil)} · ${rotuloFinal}</h2>
        <p>Medianas das vitórias nos mundos ${[...new Set(lote.filter(c=>personalidade(c)===perfil).map(c=>c.mundo))].map(escapar).join(', ')}. Cada classe usa uma estratégia própria.</p>` +
        tabela(['Classe','Vitórias',...medidas.map(([nome]) => nome)], grupos.map(g => [
          g.nome, `${g.vitorias.length} / ${g.todas.length}`, ...medidas.map(([,ler]) => numero(mediana(g.vitorias.map(ler))))
        ])) + curva(grupos) + comparar(grupos);
    }
    if (perfis.length > 1) {
      html += '<h2>Personalidades por classe · Final ' + rotuloFinal + '</h2>';
      for (const g of classes) {
        html += comparar(perfis.map(p => ({
          nome:escapar(p), todas:lote.filter(c => c.classe === g.id && personalidade(c) === p)
        })).filter(p => p.todas.length), g.nome);
      }
    }
  }
  return html;
};

module.exports.resumir = function resumir(c,diario){
  c.jornada=require('./jornada.cjs').analisar(c);
  const dias=[...diario.matchAll(/Cultivo e remessas · (\d+) dias/g)];
  c.diasCultivo=dias.reduce((n,m)=>n+Number(m[1]),0);
  c.ciclosCultivo=dias.length;
  return c;
};
