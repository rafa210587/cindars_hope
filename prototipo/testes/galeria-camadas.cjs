'use strict';
const fs=require('node:fs'),path=require('node:path');
const folder=path.join(__dirname,'../evidencia/camadas');
const read=f=>fs.readFileSync(path.join(folder,f));
const img=f=>'data:image/png;base64,'+read(f+'.png').toString('base64');
const a=JSON.parse(read('antes.json')),b=JSON.parse(read('depois.json'));
const map=JSON.parse(read('../varredura/componentes.json'));
const views={jardim:'Varanda e estufa',pasto:'Pomar',rio:'Cais e lago'};
const pair=(id,label,first,second)=>`<section id="${id}"><h2>${label}</h2>
<div class="pair"><img src="${img(first)}" alt="Antes"><img class="new" src="${img(second)}" alt="Depois"></div>
<label>Antes<input type="range" aria-label="Comparação de ${label}" min="0" max="100" value="100" oninput="this.closest('section').style.setProperty('--p',this.value+'%')">Depois</label></section>`;
const html=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>O jardim de Dornécia · Cindar’s Hope</title>
<style>
*{box-sizing:border-box}body{max-width:1120px;padding:12px 4vw;margin:auto;background:#17151b;color:#ffeacd;font:16px/1.5 system-ui}
h1,h2{font-family:Georgia;color:#ffda8b}h1{margin:8px 0;font-size:clamp(26px,5vw,52px)}h2{margin:28px 0 10px;border-top:3px double #9c7045;padding-top:16px}
img{width:100%;display:block;border:2px solid #805638}.pair{position:relative}.new{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--p,100%)) 0 0)}
label,nav{display:flex;align-items:center;gap:12px;padding:12px 0}input{flex:1;min-width:0;accent-color:#68c9b2}nav{flex-wrap:wrap}
a{background:#283936;border:1px solid #679588;color:#ffedc8;padding:6px 10px;text-decoration:none;border-radius:4px}a:hover{color:white;background:#315750}
table{width:100%;border-collapse:collapse;background:#30232c;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:9px;border-bottom:1px solid #694b41}
small{color:#98dbc6;letter-spacing:2px}p{color:#e1cfb6}figure{margin:0}article{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:700px){article{grid-template-columns:1fr}th,td{font-size:13px;padding:6px}}
</style>
<small>CINDAR’S HOPE · DORNÉCIA</small><h1>O jardim da fazenda</h1>
<p>${map.drawn.length} peças na sede · ${map.props.filter(p=>!p.fixed).length} com posição editável · ${map.south.length} lotes no Vale Sul</p>
<nav><a href="#vasos">Vasos</a><a href="#jardim">Estufa</a><a href="#pasto">Pomar</a><a href="#rio">Cais</a><a href="#sede">Mapa</a><a href="#fps">Desempenho</a></nav>
<article id="vasos">${['inicio','impacto','quebrado','volta'].map((k,i)=>`<figure><img src="${img('vasos-'+k)}" alt=""><figcaption>${['1 · Aproximação','2 · Impacto e fragmentos','3 · Passagem liberada','4 · Retorno da estufa'][i]}</figcaption></figure>`).join('')}</article>
<p>Arraste o controle sob cada imagem para comparar as capturas do jogo.</p>
${Object.entries(views).map(([k,v])=>pair(k,v,'antes-'+k,'depois-'+k)).join('')}
${pair('sede','Sede completa · do terreno às peças','fundo','sede')}
${pair('solo','Terreno sem os objetos do catálogo','antes-solo','fundo')}
<h2 id="fps">Desempenho no Chrome</h2><table><tr><th>Trecho</th><th>FPS antes → depois</th><th>p95 em ms</th><th>Acima de 25 ms</th></tr>
${Object.entries(views).map(([k,v])=>`<tr><td>${v}</td>${['fps','p95','longos'].map(key=>'<td>'+a[k][key]+' → '+b[k][key]+'</td>').join('')}</tr>`).join('')}</table>
<p>Chrome sem janela, GPU desativada, 1280 × 800. Cada amostra mede 180 intervalos de requestAnimationFrame após 1,7 s de aquecimento, com a câmera parada. O p95 indica o tempo em que 95% dos intervalos terminaram. Este teste não mede o carregamento inicial ou uma campanha contínua.</p></html>`;
fs.writeFileSync(path.join(folder,'jardim.html'),html);
