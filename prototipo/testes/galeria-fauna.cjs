'use strict';
// Gera uma página local navegável mesmo sem servidor HTTP.
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../evidencia/atlas-fauna');
const rows=JSON.parse(fs.readFileSync(path.join(dir,'catalogo.json'),'utf8'));
const {enemies}=require('../aventura-dados');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const cards=rows.map(({number,id,depth,kind,width,filter})=>{
  const title=escape(enemies[id].name);
  const changes=[];
  if(width===320)changes.push('nitidez na ampliação');
  if(filter?.startsWith('brightness'))changes.push('luz nas sombras');
  if(filter?.startsWith('contrast'))changes.push('contraste');
  if(require('../escala-criaturas').altura(id)>=68||['enemy_nyx_shade_elemental','enemy_corrupted_lich_shard'].includes(id))changes.push('barra elevada');
  const previous=fs.existsSync(path.join(dir,'antes',number+'.png'));
  return `<article id="n${number}" data-kind="${kind}" data-adjust="${changes.length>0}">
    <header><a href="#n${number}">#${number}</a> · ${kind} · Andar ${depth}</header>
    <h2>${title}</h2><small>${id}</small>
    <div class="pair">${previous?'<a href="antes/'+number+'.png"><img loading="lazy" alt="Antes" src="antes/'+number+'.png"></a>':''}
    <a href="${number}.png"><img loading="lazy" alt="Depois" src="${number}.png"></a></div>
    <footer>${changes.join(' · ')||'Tratamento original mantido'}</footer></article>`;
});
fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="pt-BR"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Vaalara · Criaturas da caverna</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:2rem 4%;max-width:1600px;background:#10191d;color:#f6edd9;font:16px/1.45 system-ui}
h1,h2{font-family:Georgia,serif;font-weight:500;margin:.2em 0}h1{font-size:2.2rem}p{max-width:80ch;color:#c8d4d1}
nav{background:#10191df7;padding:1em 0;position:sticky;top:0;display:flex;gap:.5em;flex-wrap:wrap;align-items:center}
input,select,article{background:#19262b;color:inherit;border:1px solid #435052;border-radius:10px;padding:.7em;font:inherit}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,550px),1fr));gap:1em}
article{padding:1.1em;scroll-margin-top:10em}article:target{border-color:#ffcd81}a,header,output{color:#ffcd81}small{color:#9fb5b7}
.pair{display:flex;justify-content:center;gap:6px;margin:12px 0}.pair a{flex:1;min-width:0;background:#10191d;display:grid;place-items:center}
img{display:block;max-width:100%}footer{color:#a0dac4}footer:first-letter{text-transform:uppercase}
</style><h1>Criaturas da caverna</h1><p>${new Set(rows.map(r=>r.id)).size} criaturas em ${rows.length} encontros de teste. A coluna esquerda mostra a primeira captura e a direita mostra o resultado. Clique para abrir em tamanho real.</p>
<p>O herói serve de referência de escala. Os quadros de repouso podem variar. A Mandíbula Glacial e o Rei do Lodo aparecem em dois andares cada. O pescador das profundezas aparece revelado.</p>
<nav><input type="search" placeholder="Nome ou identificação" aria-label="Pesquisar criatura"><select aria-label="Categoria"><option value="">Todas as categorias</option><option>Chefe</option><option>Minichefe</option><option>Regular</option></select><label><input type="checkbox"> Só ajustes</label><output></output></nav>
<main>${cards.join('')}</main>
<script>
const [query,changed]=document.querySelectorAll('input'),kind=document.querySelector('select');
function update(){
  let count=0;
  for(const card of document.querySelectorAll('article')){
    card.hidden=!!((kind.value&&kind.value!==card.dataset.kind)||(changed.checked&&card.dataset.adjust!=='true')||!card.textContent.toLowerCase().includes(query.value.trim().toLowerCase()));
    if(!card.hidden)count++;
  }
  document.querySelector('output').textContent=count+' resultados';
}
document.querySelector('nav').addEventListener('input',update);update();
</script></html>`);
