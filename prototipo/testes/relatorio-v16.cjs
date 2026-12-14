'use strict';
const path=require('node:path'),fs=require('node:fs'),D=require('../aventura-dados');
const a=require('../evidencia/encontros-v16-antes.json'),b=require('../evidencia/encontros-v16-depois.json');
const pair=(u,v)=>u+' → '+v;
const table=(title,headers,rows)=>'<h2>'+title+'</h2><div><table><thead><tr>'+headers.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const header='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Combate · Cindar’s Hope</title><style>body{background:#101f20;color:#ecf5ef;font:16px/1.45 system-ui;margin:4% auto;padding:0 4%;max-width:940px}h1,h2{font-family:Georgia;color:#ffd79e}div{overflow:auto}table{width:100%;border-collapse:collapse;text-align:right}th,td{padding:9px;border-bottom:1px solid #365354}tr:nth-child(odd){background:#192e2e}td:first-child,th:first-child{text-align:left;position:sticky;left:0;background:#213938}td:nth-child(2){color:#a3ebd1;white-space:nowrap}p{max-width:76ch}</style>';

const modes=['fixo','recuo','ativo'];
const wins=rows=>rows.filter(r=>r.result==='win').length;
const counts=(prev,next)=>modes.map(m=>pair(...[prev,next].map(rows=>wins(rows.filter(r=>r.style===m)))));
const headings=['Ataca','Recua','Reage'];
const battle=b.scenarios.map(({depth,label},i)=>{
 const cut=x=>x.rows.slice(i*120,(i+1)*120);
 return [depth+' · '+label,...counts(cut(a),cut(b))];
});
const items=Object.keys(b.byWeapon).map(id=>{
 const cut=x=>x.rows.filter(r=>r.weapon===id);
 return [D.weapons['weapon_'+id].name,...counts(cut(a),cut(b)),pair(wins(cut(a)),wins(cut(b)))];
});
const early=x=>x.rows.filter(r=>r.depth<=50);
console.log(counts(early(a),early(b)),items.length);
const gifs=[20,30,45,50].map(d=>'<h2>Andar '+d+'</h2><div style="display:flex">'+[15,16].map(v=>'<section style="width:50%">'+(v===15?'Antes':'Depois')+'<img loading="lazy" style="width:100%" src="batalha-v'+v+'-'+d+'.gif"></section>').join('')+'</div>').join('');
fs.writeFileSync(path.join(__dirname,'../evidencia/combate-v16.html'),header+
'<h1>Combate · Antes → depois</h1><p>2.400 lutas por versão. Semente 713, 40 armas, 20 encontros em arena aberta e 3 estratégias por arma. Ataques pesados e leves alternados por até 30 s, sem poções ou habilidades. O herói sobe de nível conforme o andar até o nível 45. O equipamento é de laboratório e inclui itens de fim de jogo nos primeiros andares.</p><p>Ataca aproxima-se e mantém posição. Recua tenta manter alcance. Reage usa guarda ou esquiva nos últimos 115 ms de preparação, com acesso ao relógio do ataque. Os números representam vitórias. O limite de tempo conta como luta sem vitória.</p>'+
table('Até o andar 50 · 560 por estratégia',['Andares',...headings],[['1 a 50 · amostra',...counts(early(a),early(b))]])+
table('Encontros · 40 por estratégia',['Cenário',...headings],battle)+
table('Armas · 20 por estratégia',['Arma',...headings,'Total / 60'],items)+
'<h1>Gravações no mapa</h1><p>O mesmo cenário com o comportamento anterior e com uso de guarda ou esquiva na versão nova. Os trechos podem terminar antes do fim da luta.</p>'+gifs+'</html>');