'use strict';
const G=require('../grimorio'),D=require('../aventura-dados'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../evidencia');
const num=n=>String(Math.round(n*1000)/1000).replace('.',',');
const cds=['# Recargas de combate','','Segundos de jogo ativo. Os números mostram o valor inicial antes das especializações, evoluções e outros modificadores. Selen multiplica a recarga por 0,8 e reduz o custo de mana em 15%. A cadência compartilhada de 0,48 s continua separada. A segunda etapa de uma técnica já lançada pertence à mesma ativação.','',
'Projéteis simples deixam espaço para intercalar ataques. Controle de grupo, cura e barreiras têm intervalos maiores. O acampamento, a revelação e os bônus de trabalho têm pausas após sua duração máxima normal. As técnicas finais de cada árvore mantêm a janela de 24 s.',''];
const entries=Object.values(G.actions);
assert.equal(entries.length,97);
for(const group of [...new Set(entries.map(d=>d.school)),'Magias preparadas','Técnicas de compatibilidade']){
 const catalog=group==='Magias preparadas'?D.spells:group==='Técnicas de compatibilidade'?D.skills:Object.fromEntries(entries.filter(d=>d.school===group).map(d=>[d.id,d]));
 cds.push('## '+(G.schools.find(t=>t.id===group)?.name||group),'','| Habilidade | Base (s) | Com Selen (s) |','|---|---:|---:|');
 for(const [id,d] of Object.entries(catalog)){
   assert.ok(d.cd>0,id);
   const values=id==='M16'?[d.cd,5,4]:[d.cd];
   cds.push('| '+d.name+' | '+values.map(num).join(' / ')+' | '+values.map(n=>num(n*.8)).join(' / ')+' |');
 }
 cds.push('');
}
fs.writeFileSync(path.join(dir,'recargas-descobertas.md'),cds.join('\n'));
function read(prefix){
 const data=JSON.parse(fs.readFileSync(path.join(dir,'campanha-27-final-'+prefix+'descobertas.json')));
 assert.equal(data.seed,713);assert.equal(data.out.length,27);
 return new Map(data.out.map(b=>[b.spec.id,b]));
}
const off=read('controle-'),on=read('');
const end=b=>b.rows.at(-1),median=v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)];
const result=['# Expedições com as descobertas da caverna','',
'Mundo 713. As 27 duplas começam no nível 50 com equipamento concedido, quatro técnicas na patente III e 90 segundos por andar. Mantêm inventário, desgaste, XP e recargas. A cada dez andares o piloto repõe até 20 poções, 15 kits e 600 flechas para arqueiros. Não retorna à Fonte para integrar fragmentos. Os números medem até onde o piloto chegou, incluindo o piso em que parou.','',
'No controle o piloto ignora os pontos de interação. No outro percurso usa o que encontra na rota e faz desvios breves em direção a altares e lagos visíveis. As ameaças ambientais continuam em ambos os modos. A diferença inclui o tempo e o risco de desviar da rota. Uma única semente não permite separar efeitos de classe e de posicionamento.',''];
for(const [name,m] of [['Controle',off],['Exploração',on]]){
 const all=[...m.values()],rows=all.flatMap(b=>b.rows);
 const counts={};
 for(const b of all){const key=end(b).result;counts[key]=(counts[key]||0)+1;}
 const spent=k=>rows.reduce((n,r)=>n+(r.usage.spent[k]||0),0);
 result.push('**'+name+'** · mediana '+median(all.map(b=>end(b).depth))+' · '+rows.length+' andares · '+Object.entries(counts).map(([k,n])=>n+' '+k).join(' · ')+' · '+spent('potions')+' poções · '+spent('kits')+' kits · '+rows.filter(r=>r.usage.broken).length+' andares com quebra','');
}
const diffs=[...on].map(([id,b])=>end(b).depth-end(off.get(id)).depth);
result.push('Com desvios, '+diffs.filter(n=>n>0).length+' duplas avançaram mais, '+diffs.filter(n=>n===0).length+' empataram e '+diffs.filter(n=>n<0).length+' pararam antes.','');
const picks=[...on.values()].flatMap(b=>b.rows.flatMap(r=>r.finds));
const count=id=>picks.filter(x=>x===id).length;
result.push('Interações registradas — '+[...new Set(picks)].sort().map(id=>(require('../descobertas').names[id]||id)+' × '+count(id)).join(', ')+'.','',
'| Especialização | Companhia | Controle | Exploração | Fim | Interações |','|---|---|---:|---:|---|---:|');
for(const [id,b] of on){
 const a=off.get(id);assert.equal(a.pair.name,b.pair.name);
 result.push('| '+b.spec.name+' | '+b.pair.name+' | '+end(a).depth+' | '+end(b).depth+' | '+end(b).result+' | '+b.rows.flatMap(r=>r.finds).length+' |');
}
fs.writeFileSync(path.join(dir,'expedicoes-descobertas.md'),result.join('\n')+'\n');
console.log(result.slice(6,13));
