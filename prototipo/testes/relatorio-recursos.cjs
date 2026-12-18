'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const folder=path.join(__dirname,'../evidencia');
function load(label,total=27){
 const {seed,out}=JSON.parse(fs.readFileSync(path.join(folder,'campanha-27-'+label+'.json')));
 assert.equal(seed,713);assert.equal(out.length,total);
 const m=new Map(out.map(b=>[b.spec.id,b]));assert.equal(m.size,total);
 return m;
}
const beforeSolo=load('final-recursos'),beforeParty=load('final-dupla'),isolated=load('final-dupla-pisos');
function withReserve(base,mode){
 const replay=load('final-reserva-'+mode,3);
 for(const [id,b] of base)assert.equal(b.school==='crafting',replay.has(id));
 return new Map([...base,...replay]);
}
const solo=withReserve(beforeSolo,'solo'),party=withReserve(beforeParty,'dupla');
const previous=load('tatico-expedicao');
for(const [id,b] of load('vigor-expedicao',9))previous.set(id,b);
const sum=(r,f)=>r.reduce((t,row)=>t+f(row),0),all=m=>[...m.values()].flatMap(b=>b.rows);
const spent=(r,k)=>sum(r,q=>q.usage.spent[k]||0),metric=(r,k)=>sum(r,q=>Number(q.usage[k]));
const count=(r,k)=>r.filter(q=>q.result===k).length;
const median=m=>[...m.values()].map(b=>b.rows.at(-1).depth).sort((a,b)=>a-b)[13];
const depth=(m,id)=>m.get(id).rows.at(-1).depth;
const docs=['# Durabilidade, consumo e companheiros','','## Condições do ensaio','',
'Mundo 713, 27 fichas com nível inicial 50, arma e armadura concedidas, quatro técnicas III e limite de 90 segundos por andar. A coluna solo usa as mesmas regras de desgaste, defesas, movimentação e estoque que a dupla. Em dupla, entra um companheiro no nível inicial do herói, com arma do catálogo e IA de dupla. O piloto prioriza o finalizador equipado quando há uma abertura compatível. Não usa comandos do aliado para forçar um acerto.',
'','As expedições conservam os recursos entre andares. A cada dez pisos o teste completa o estoque até 20 poções, 15 kits padrão e 600 flechas para arqueiros. Bombas, cargas de irrigação, provisões e bandagens começam com 30 de cada e não recebem reposição programada. Não há compra ou fabricação livre. A rota não retorna à Fonte para integrar fragmentos. A semente única e o piloto automático limitam a generalização.',
'','Os números finais incluem a repetição das três especializações de Ofício nos dois modos com a mesma reserva de munição. Os ensaios isolados começam com dez unidades de cada material e não racionam para pisos posteriores.','',
'## Expedições contínuas','','| Configuração | Mediana do último piso | Máximo | KO | Tempo | Portão | Vitória final |','|---|---:|---:|---:|---:|---:|---:|'];
for(const [title,m] of [['Anterior solo',previous],['Atual solo',solo],['Atual em dupla',party]]){
 const last=[...m.values()].map(b=>b.rows.at(-1));
 docs.push('| '+[title,median(m),Math.max(...last.map(x=>x.depth)),...['KO','tempo','portão','fonte'].map(k=>count(last,k))].join(' | ')+' |');
}
const ordered=[...party].sort(([a],[b])=>depth(party,b)-depth(party,a));
const diffs=ordered.map(([id])=>depth(party,id)-depth(solo,id));
docs.push('','A dupla chegou mais longe em '+diffs.filter(x=>x>0).length+' fichas, empatou em '+diffs.filter(x=>x===0).length+' e parou antes em '+diffs.filter(x=>x<0).length+'. A comparação mede o efeito do parceiro e da resposta do piloto à abertura. O controle histórico também tinha regras de defesa e manutenção diferentes.',
'','| Especialização | Companheiro | Solo | Dupla | Diferença | Fim | Técnicas do aliado | Janelas usadas |','|---|---|---:|---:|---:|---|---:|---:|');
for(const [id,b] of ordered){
 const c=solo.get(id),r=b.rows,last=r.at(-1),delta=last.depth-depth(solo,id);
 assert(metric(r,'casts')>0,id);
 for(const list of [r,c.rows])assert(list.every((q,i)=>q.depth===i+1));
 docs.push('| '+[b.spec.name,b.pair.name,depth(solo,id),last.depth,(delta>0?'+':'')+delta,last.result,metric(r,'casts'),metric(r,'links')].join(' | ')+' |');
}
docs.push('','Técnicas do aliado são ativações observadas pela recarga da IA. Janelas usadas incluem combinações genéricas e finalizadores específicos. O contador observa o estado após cada passo de 0,2 s e pode perder janelas consumidas e substituídas no mesmo passo.',
'','## Repetição de Ofício','','Sem reserva, as três especializações esgotaram 30 bombas até o quinto andar. O piloto passou a liberar três bombas e três cargas de irrigação por faixa de dez andares, sem perder sobras. Ele protege as últimas duas de cada faixa para elites, minichefes e chefes. Contra inimigos comuns exige pelo menos três alvos próximos. A regra só afeta o piloto de expedições e não restringe o jogador.','','| Dupla | Piso solo antes e depois | Piso em dupla antes e depois | Bombas em dupla antes e depois |','|---|---:|---:|---:|');
for(const [id,b] of party)if(b.school==='crafting'){
 docs.push('| '+[b.spec.name,depth(beforeSolo,id)+' → '+depth(solo,id),depth(beforeParty,id)+' → '+depth(party,id),spent(beforeParty.get(id).rows,'bombs')+' → '+spent(b.rows,'bombs')].join(' | ')+' |');
}
docs.push('','## Recursos do herói e defesas dos inimigos','',
'O piloto passou a esperar 45% de desgaste antes de usar Reparo Incandescente. No começo do piso ele só usa o kit padrão abaixo de 44% de integridade da arma ou 35% da armadura. O reparo de emergência é feito até 15% de integridade da arma. O arco consome 0,8 de integridade por ataque básico e o cajado 0,75. O último ponto de integridade continua pagando um ataque completo. Técnicas de arma preservam o custo anterior. O aliado com técnica de reparo espera pelo menos 25% de desgaste.',
'','Gasto por 100 entradas em andar, incluindo o piso de derrota. Mede reduções líquidas na mochila do herói entre ações e atualizações, excluindo perda da mochila no KO. A duração dos percursos varia. A reserva própria do aliado não é descontada da mochila.',
'','| Indicador | Solo total | Dupla total | Solo por 100 | Dupla por 100 |','|---|---:|---:|---:|---:|');
const s=all(solo),p=all(party);
function stat(label,f){
 docs.push('| '+[label,f(s),f(p),...([s,p].map(r=>(100*f(r)/r.length).toFixed(1).replace('.',',')))].join(' | ')+' |');
}
stat('Entradas em andar',r=>r.length);
for(const [k,label] of Object.entries({kits:'Kits padrão',potions:'Poções',arrows:'Flechas',bombs:'Bombas',dressings:'Bandagens',camp:'Provisões',water:'Cargas de irrigação'}))stat(label,r=>spent(r,k));
for(const [k,label] of Object.entries({broken:'Pisos com arma a zero',dodges:'Esquivas inimigas',blocks:'Guardas inimigas'}))stat(label,r=>metric(r,k));
docs.push('','No controle histórico, a última leitura antes de atualizar cada andar registrou '+all(previous).filter(q=>q.beforeHit?.durability===0).length+' pisos com arma a zero em '+all(previous).length+' entradas. Os testes atuais verificam a arma a cada passo, inclusive antes do golpe fatal.',
'','A [esquiva](defesa-veilkin_skirmisher.webp) custa 72 de vigor e desloca 28 pixels, com 6 s de recarga. A [guarda](defesa-kobold_sentry.webp) custa 96, reduz em 65% o golpe frontal elegível e tem recarga de 8 s. As duas usam reservas ocultas. Ataques pesados, técnicas e retaguarda continuam como respostas possíveis.',
'','## Todas as duplas nos 101 andares independentes','',
'Cada piso começa com equipamento e recursos de teste restaurados. O companheiro começa no nível da ficha daquele piso. O piso 100 exige o Fragmento da Vida integrado para prosseguir. O 101 testa os três guardiões da Fonte, sem o duelo opcional. As vitórias isoladas não correspondem a uma expedição contínua.',
'','| Build | Descidas | KO | Tempo | Portão | Fonte | Sinergia planejada |','|---|---:|---:|---:|---:|---:|---|');
for(const [id,b] of ordered){
 const unit=isolated.get(id),r=unit.rows;
 assert.equal(unit.pair.key,b.pair.key);
 assert.equal(r.length,101);assert(r.every((q,i)=>q.depth===i+1));
 docs.push('| '+[b.spec.name,...['desceu','KO','tempo','portão','fonte'].map(k=>count(r,k)),b.pair.reason].join(' | ')+' |');
}
const ir=all(isolated);
docs.push('| **Total** | '+['desceu','KO','tempo','portão','fonte'].map(k=>count(ir,k)).join(' | ')+' | '+ir.length+' tentativas |','');
for(const d of [100,101]){
 const wins=[...isolated.values()].filter(b=>b.rows.some(q=>q.depth===d&&q.won>0&&q.won===q.bosses));
 docs.push('No piso '+d+', '+wins.length+' duplas venceram todos os chefes. '+wins.map(b=>b.spec.name+' com '+b.pair.name).join(', ')+'.','');
}
docs.push('## Reprodução','','Execute na raiz com Node e sem as variáveis de controle de testes antigos.','','```powershell','node prototipo/testes/campanha-27.cjs recursos','node prototipo/testes/campanha-27.cjs dupla','node prototipo/testes/campanha-27.cjs dupla-pisos','node prototipo/testes/campanha-27.cjs reserva-solo','node prototipo/testes/campanha-27.cjs reserva-dupla','node prototipo/testes/relatorio-recursos.cjs','```','');
fs.writeFileSync(path.join(folder,'recursos-duplas.md'),docs.join('\n'));
console.log(docs.join('\n'));
