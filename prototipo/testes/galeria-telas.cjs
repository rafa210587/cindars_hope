'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(__dirname,'../evidencia');
const json=name=>JSON.parse(fs.readFileSync(path.join(out,name,'indice.json')));
const uri=name=>'data:image/'+(name.endsWith('svg')?'svg+xml':path.extname(name).slice(1))+';base64,'+fs.readFileSync(path.join(out,name),'base64');
const panels=json('telas-vale'),maps=json('varredura');
const groups={
 'Mapa da fazenda':'jardim sem-vasos inverno sede solo fundo mina pomar oficinas abrigos cais sul',
 'Herói':'character atributos inventory bagDiscard skills treino atalhos troca barra companions training bestiary',
 'Fazenda':'plots well irrigation crops animals care hay orchard pond forest tools industry south water nyx lunar shrine',
 'Casa e obras':'farmhouse greenhouse reservatorio buildings projects home domestic decor move chest farmLetter bed workshop pocket ruralOrders shipping visitors',
 'Cidade':'market tavern residents conversa services registro licenca quests festival calendar doors interior travel',
 'Mina':'battle mine descent ascent wanderingMerchant caveChest corpse marks',
 'Jogo':'title intro menu controls system history reset',
 'Revisão':'jump notes reference animation powers catalog'
};
const extra={atributos:'Distribuição de atributos',treino:'Aprender um talento',atalhos:'Escolha do atalho',troca:'Troca de habilidade',barra:'Barra de habilidades'};
const names={farmhouse:'Casa da fazenda',greenhouse:'Estufa',conversa:'Conversa com Corvus',interior:'Planta do templo'};
const items=[],icons={};
for(const [i,[group,list]] of Object.entries(groups).entries()){
 const seal=['thandra','anya','tandra','thoren','kanthor','nyx','luas','finan'][i];
 icons[group]=uri('../arte/selo-'+seal+'.svg');
 for(const id of list.split(' ')){
  if(maps[id+'.webp'])items.push({id,group,name:maps[id+'.webp'],images:[uri('varredura/'+id+'.webp')]});
  else{
   const name=extra[id]||names[id]||panels.find(x=>x.id===id&&x.w===1280)?.title;
   assert.ok(name,id);
   items.push({id,group,name,images:[1280,360].map(w=>uri(extra[id]?'folio-'+id+'-'+w+'.png':'telas-vale/'+id+'-'+w+'.webp'))});
  }
 }
}
assert.equal(new Set(items.map(o=>o.id)).size,items.length);
assert.equal(items.reduce((n,o)=>n+o.images.length,0),panels.length+Object.keys(maps).length+2*Object.keys(extra).length);
for(const {id} of panels)assert.ok(items.some(x=>x.id===id),id);
const html=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cindar’s Hope · Caderno de Vaalara</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1640px;background:radial-gradient(ellipse at top,#39243a,#18141f 72%) fixed;color:#fff1ce;font:16px system-ui;padding:16px clamp(10px,3vw,50px)}
header,nav,.row,footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap}header{gap:14px;border-bottom:3px double #b08251;padding-bottom:14px}
header img,nav img{image-rendering:pixelated}header img{width:52px}h1,h2{font: bold clamp(21px,2.2vw,34px) Georgia;margin:0}small{color:#e7b866;font-weight:bold;letter-spacing:.14em;text-transform:uppercase;font-size:11px}
input,button,select{font:inherit;border:1px solid #906547;border-radius:5px;background:#332537;color:inherit;padding:9px 12px;cursor:pointer;max-width:100%}
header input{width:260px;margin-left:auto;cursor:text;background:#201a26}button:hover,:focus-visible{outline:2px solid #f2ba6e;outline-offset:1px}
nav{margin:14px 0}nav button{scroll-margin-inline:4px}nav button{display:flex;gap:7px;align-items:center;font-size:14px;padding:6px 10px}nav img{width:25px}nav button[aria-pressed=true]{background:#245251;border-color:#e5bc75;box-shadow:inset 0 -3px #143538}
.row{background:#edce94;color:#49261d;padding:8px;border:3px double #90532d;border-radius:6px;box-shadow:0 4px #130f17}
select{background:transparent;border:none;font:bold 21px Georgia;color:#482518;flex:1;min-width:0;padding:4px}
.row b{font: bold 16px Georgia;min-width:64px;text-align:center}.row button{color:#ffecbf;background:#582c30;padding:6px 16px;font-size:18px}
main{display:grid;grid-template-columns:minmax(0,128fr) minmax(0,36fr);gap:14px;margin:16px 0}
main:has(button:only-child){display:block}main button{padding:0;display:block;overflow:hidden;background:#130f17;border:2px solid #9f7140;cursor:zoom-in;box-shadow:0 4px #0e0b12;position:relative;width:100%}
main img{display:block;width:100%;height:auto}main button:only-child img{max-height:72vh;object-fit:contain}
footer{justify-content:space-between;font-size:14px;color:#e3cfb8;line-height:1.5}
dialog{padding:0;max-width:98vw;max-height:96vh;background:#15121b;border:1px solid #b89553;overflow:auto}dialog::backdrop{background:#0e0912ef}
dialog img{display:block;cursor:zoom-out;max-width:none}dialog button{position:fixed;right:22px;top:22px;color:white}
@media(max-width:730px){main{grid-template-columns:1fr}main button+button{max-width:360px;margin:auto}nav{flex-wrap:nowrap;overflow:auto;padding:4px}nav button{white-space:nowrap}header input{width:100%}.row b{display:none}select{font-size:16px}.row button{padding:6px 9px}header img{width:36px}}
</style>
<header><img alt="" src="${icons.Jogo}"><div><small>Cindar’s Hope · Dornécia</small><h1>Caderno de Vaalara</h1></div><input type="search" aria-label="Buscar em todas as telas" placeholder="Buscar em todas as telas"></header>
<nav aria-label="Capítulos"></nav>
<div class="row"><button id="prev" aria-label="Anterior">←</button><select aria-label="Escolher uma tela"></select><b aria-live="polite"></b><button id="next" aria-label="Próxima">→</button></div>
<main></main>
<footer><span></span><span>${items.length} vistas · Clique na imagem para ampliar · ← → para navegar</span></footer>
<dialog><button>Fechar ×</button><img alt=""></dialog>
<script>
const data=${JSON.stringify(items)},icons=${JSON.stringify(icons)};
const q=s=>document.querySelector(s),select=q('select'),input=q('input'),zoom=q('dialog');
const normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let rows=data,k=0;
for(const [group,icon] of Object.entries(icons)){
 const b=document.createElement('button'),img=new Image();img.alt='';img.src=icon;b.append(img,group);
 b.onclick=()=>{input.value='';filter(data.findIndex(x=>x.group===group))};q('nav').append(b);
}
function show(i){
 q('main').replaceChildren();
 q('#prev').disabled=q('#next').disabled=select.disabled=!rows.length;
 if(!rows.length){q('b').textContent='0 / 0';q('footer span').textContent='Nenhuma tela encontrada. Tente outro nome.';return}
 k=(i+rows.length)%rows.length;const o=rows[k];select.selectedIndex=k;q('b').textContent=(k+1)+' / '+rows.length;
 for(const b of q('nav').children){
   b.setAttribute('aria-pressed',b.textContent===o.group);
   if(b.textContent===o.group&&b.parentElement.scrollWidth>b.parentElement.clientWidth)b.parentElement.scrollLeft=b.offsetLeft-b.parentElement.offsetLeft-4;
 }
 q('footer span').textContent=o.images.length===1?'Varredura da fazenda · Camadas e recortes do mapa':'Cenários de teste isolados · Computador e celular · 1280 × 800 e 360 × 800';
 for(const [j,src] of o.images.entries()){
   const b=document.createElement('button'),img=new Image();img.alt=o.name+(j?' · celular':'');img.src=src;
   b.append(img);b.onclick=()=>{q('dialog img').src=src;q('dialog img').alt=img.alt;zoom.showModal();zoom.scrollTo(0,0)};q('main').append(b);
 }
 if(location.hash!=='#'+o.id)location.replace('#'+o.id);
}
function filter(i=0){
 rows=data.filter(x=>normalize(x.group+' '+x.name).includes(normalize(input.value.trim())));
 select.replaceChildren(...rows.map(o=>new Option(o.group+'  ·  '+o.name,o.id)));show(i);
}
input.oninput=()=>filter();select.onchange=()=>show(select.selectedIndex);
q('#prev').onclick=()=>show(k-1);q('#next').onclick=()=>show(k+1);zoom.onclick=()=>zoom.close();
document.addEventListener('keydown',e=>{if(zoom.open||e.target.matches('input,select'))return;if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();show(k+(e.key==='ArrowRight'?1:-1))}});
filter(Math.max(0,data.findIndex(o=>o.id===location.hash.slice(1))));
</script></html>`;
fs.writeFileSync(path.join(out,'todas-as-telas.html'),html);
console.log(items.length,'vistas',items.reduce((n,o)=>n+o.images.length,0),'imagens');
