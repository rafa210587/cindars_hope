'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/vistoria-caverna');
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8'));
const {cases}=require('./vistoria-caverna.cjs');
const names=require('../aventura-dados.js').enemies;
const ids=[...cases,'2p','9p','53p','97p','38g','101ar','101br','101cr','101ct'];
const alerts=['varredura','depois/varredura'].map(read);
assert.deepEqual(...alerts.map(rows=>rows.map(r=>[r.floor,r.world,r.count,r.type])));
const totals=alerts.map(r=>r.filter(v=>v.overlap>=.6).length);
const fmt=t=>t.toFixed(2).replace('.',',');
const cards={};
for(const id of ids){
 const pair=[read(id),read('depois/'+id)];
 const [before,after]=pair;
 for(const key of ['world','run','start','target','type','level'])assert.deepEqual(after[key],before[key],id+' '+key);
 assert.equal(after.errors.length,0);
 for(const prefix of ['','depois/'])for(let n=1;n<=4;n++)assert.ok(fs.statSync(path.join(dir,prefix+id+'-'+n+'.jpg')).size>1000);
 const release=q=>q.events.filter(e=>e[1]===(id==='38g'?'122-38-e4':q.target)&&e[2]==='release');
 if(cases.includes(id)&&after.boss)assert.ok(release(after).length&&after.foe<after.actors[after.target].hp,id);
 if(id==='38g')assert.ok(release(after).length>0);
 if(['2p','53p','30','75'].includes(id))assert.ok(after.overlap<.6,id);
 const title=parseInt(id)+' · '+names[after.type].name;
 cards[id]='<article id="a'+id+'"><h3>'+title+'</h3><small>Semente '+after.world+' · Expedição '+after.run+' · Nível '+after.level+'</small>'+
 '<div class="pair">'+pair.map((q,i)=>{
  const folder=i?'depois/':'',actions=release(q);
  return '<section><b>'+(i?'DEPOIS':'ANTES')+'</b> <span>'+fmt(q.time)+' s'+(q.hero<=0?' · derrota':'')+'</span>'+
  '<a class="zoom" href="'+folder+id+'-2.jpg"><img loading="lazy" alt="'+title+'" src="'+folder+id+'-2.jpg"></a>'+
  '<p>Proximidade máxima contínua <strong>'+fmt(q.overlap)+' s</strong><br>Golpes lançados '+actions.length+(actions.length?' · primeiro em '+fmt(actions[0][0])+' s':'')+'</p>'+
  '<a href="'+folder+id+'.json">Registro</a></section>';
 }).join('')+'</div><footer>'+[1,2,3,4].map(n=>'<button aria-pressed="'+(n===2)+'" data-n="'+n+'">Quadro '+n+'</button>').join('')+'</footer></article>';
}
const featured=['101br','53p','38g','26','2p','30','75','40','101ar','101cr','101d'];
const html=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caverna · Antes e depois</title>
<style>
body{max-width:1160px;margin:auto;padding:4vw;background:#0f191e;color:#e2e6df;font:16px/1.5 system-ui}
small,a,section+section b{color:#79dfcb}h1,h2,h3,b{color:#f6d094;line-height:1.15}h1{font-size:clamp(32px,5vw,60px);margin:14px 0}h3{font-size:24px;margin:4px 0}
article{border-top:1px solid #40515a;margin:30px 0;padding:18px 0}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:16px}
.zoom{display:block;overflow:hidden;aspect-ratio:1.68;background:#17262b;margin:10px 0}img{width:100%;height:100%;object-fit:cover;transform:scale(2.02)}p{max-width:88ch}section p,span{font-size:14px;color:#c1cfd1}span{float:right}nav,footer{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}button,nav a{font:inherit;border:1px solid #47606a;border-radius:6px;padding:7px 12px;color:#d5e5e2;background:#16272e;cursor:pointer}button[aria-pressed=true]{color:#0d2524;background:#79dfcb}summary{cursor:pointer;color:#f6d094;font-size:22px}@media(max-width:640px){.pair{grid-template-columns:1fr}button{font-size:13px;padding:6px}}
</style>
<small>VAALARA　 /　 PROTÓTIPO WEB　 /　 CAVERNA</small>
<h1>Antes e depois</h1>
<p>Em 303 simulações, os alertas de sobreposição prolongada caíram de <strong>${totals[0]} para ${totals[1]}</strong>. O teste mede pés a menos de 18 unidades por pelo menos 0,6 s. As bordas dos desenhos ainda podem se cruzar.</p>
<nav><a href="#a101br">Estante</a><a href="#a53p">Grupos</a><a href="#a38g">Pregador</a><a href="#a26">Cristais</a><a href="#metodo">Método</a></nav>
<p>Escolha um quadro para mudar as duas imagens juntas. Abra uma imagem para ver a tela inteira. Os tempos variam entre as partidas.</p>
${featured.map(id=>cards[id]).join('')}
<details><summary>Outros ${ids.length-featured.length} encontros comparados</summary>${ids.filter(id=>!featured.includes(id)).map(id=>cards[id]).join('')}</details>
<h2 id="metodo">Como ler o resultado</h2>
<p>32 pares de sessões no Chromium em 1280 × 720, 9 regiões e 15 chefes distintos. As cópias começaram nos mesmos pontos e usaram os mesmos controles. São trechos de combate, incluindo derrotas. No andar 38 a vida foi reposta nos dois testes para observar o pregador 122-38-e4. A contagem mostra os ataques dele. Nos outros casos, mostra os do alvo inicial. A proximidade considera o par mais próximo por mais tempo a até 320 unidades do jogador.</p>
<p>O desenho translúcido no Arquivo indica cobertura parcial. A parede continua bloqueando a mira. No gelo, os obstáculos perdem opacidade diante dos inimigos. Nos andares 69 e 76 há registros adicionais do revezamento da IA após a correção.</p>
<p><a href="depois/69.json">Andar 69</a>　<a href="depois/76p.json">Andar 76</a>　<a href="varredura.json">Simulação anterior</a>　<a href="depois/varredura.json">Simulação atual</a></p>
<p>Na simulação, cada um dos 101 andares foi testado com três sementes por até 8 segundos ou até a derrota, com o personagem parado. O indicador serve para comparar os mesmos cenários e não cobre todas as partidas possíveis.</p>
<script>document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 const card=button.closest('article'),n=button.dataset.n;
 card.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===button));
 card.querySelectorAll('.zoom').forEach(a=>{const file=a.getAttribute('href').slice(0,-5)+n+'.jpg';a.href=file;a.firstElementChild.src=file;});
});</script></html>`;
fs.writeFileSync(path.join(dir,'comparativo.html'),html);
console.log(ids.length,'pares',totals);
