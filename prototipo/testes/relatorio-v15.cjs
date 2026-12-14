'use strict';
const path=require('node:path'),fs=require('node:fs'),D=require('../aventura-dados');
const a=require('../evidencia/encontros-v15-antes.json'),b=require('../evidencia/encontros-v15-depois.json');
const pair=(u,v)=>u+' → '+v;
const table=(title,headers,rows)=>'<h2>'+title+'</h2><div><table><thead><tr>'+headers.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const rows=Object.entries(b.byWeapon).map(([id,v])=>{
  const u=a.byWeapon[id],name=D.weapons['weapon_'+id].name||id;
  const wins=style=>b.rows.filter(r=>r.weapon===id&&r.style===style&&r.result==='win').length;
  return [name,pair(u.win,v.win),wins('fixo'),wins('recuo'),v.KO,v.timeout,v.meanWinSeconds];
});
const header='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Combate · Cindar’s Hope</title><style>body{background:#101f20;color:#ecf5ef;font:16px/1.45 system-ui;margin:4% auto;padding:0 4%;max-width:940px}h1,h2{font-family:Georgia;color:#ffd79e}div{overflow:auto}table{width:100%;border-collapse:collapse;text-align:right}th,td{padding:9px;border-bottom:1px solid #365354}tr:nth-child(odd){background:#192e2e}td:first-child,th:first-child{text-align:left;position:sticky;left:0;background:#213938}td:nth-child(2){color:#a3ebd1;white-space:nowrap}p{max-width:76ch}</style>';
fs.writeFileSync(path.join(__dirname,'../evidencia/combate-v15.html'),header+
'<h1>Cindar’s Hope · Combate</h1><p>960 lutas por versão · 40 armas · 12 encontros · semente 713 · limite de 30 segundos por luta. As setas indicam antes → depois. As demais colunas mostram a versão atual.</p><p>'+b.conditions+' Os resultados comparam estratégias automáticas e não estimam a chance de vitória de uma pessoa.</p>'+
table('Encontros',['Andar e adversário','Vitórias / 80','PV perdidos em média','Derrotas','Tempo esgotado'],b.scenarios.map(({depth:d,label})=>{
 const u=a.byDepth[d],v=b.byDepth[d];return [d+' · '+label,pair(u.win,v.win),pair(u.meanHPLost,v.meanHPLost),v.KO,v.timeout]}))+
table('Armas',['Modelo','Vitórias / 24','Fixo / 12','Recuo / 12','Derrotas','Tempo esgotado','Vitória média (s)'],rows)+'</html>');
