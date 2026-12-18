'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.join(__dirname,'../evidencia/');
const {seed,W,H,out:runs}=JSON.parse(fs.readFileSync(out+'campanha-27.json','utf8'));
const table=['| Especialização | Desceu | KO | Limite | Porta | Chefes | Abates | Técnicas | Tempo mediano (s) | Guardiões no 101 |','|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|'];
const histogram=new Map();
for(const {spec,rows} of runs){
 assert.equal(rows.length,101);
 const count=k=>rows.filter(r=>r.result===k).length;
 const sum=k=>rows.reduce((n,r)=>n+r[k],0);
 const wins=rows.filter(r=>r.result==='desceu').map(r=>r.time).sort((a,b)=>a-b);
 const med=wins.length?Math.round(5*(wins[Math.floor(wins.length/2)]+wins[Math.floor((wins.length-1)/2)]))/10:'—';
 const row=[spec.name,count('desceu'),count('KO'),count('tempo'),count('portão'),sum('won')+'/'+sum('bosses'),sum('kills'),sum('casts'),med,rows.at(-1).won+'/3'];
 table.push('| '+row.join(' | ')+' |');
 rows.forEach((r,i)=>{
   assert.equal(r.depth,i+1);
   if(!histogram.has(i+1))histogram.set(i+1,{depth:i+1,KO:0,tempo:0,desceu:0,fonte:0,portão:0,boss:0});
   const group=histogram.get(i+1);group[r.result]++;group.boss+=r.won;
 });
}
console.log(table.join('\n'));
console.log(Array.from(histogram.values()).sort((a,b)=>b.KO-a.KO).slice(0,15));
if(runs.length!==27)return;
const all=runs.flatMap(r=>r.rows);
const count=k=>all.filter(r=>r.result===k).length;
const frequency=Array.from(histogram.values()).sort((a,b)=>b.KO-a.KO).slice(0,10).map(r=>'| '+[r.depth,r.desceu,r.KO,r.tempo,r.portão,r.boss].join(' | ')+' |');
const load=file=>JSON.parse(fs.readFileSync(out+'campanha-27-'+file+'.json','utf8'));
const before=load('revisao'),continuous=load('continua');
for(const snapshot of [before,continuous]){
 assert.equal(snapshot.out.length,27);assert.equal(snapshot.seed,seed);assert.equal(snapshot.W,W);assert.equal(snapshot.H,H);
}
const comparison=['| Especialização | Descidas | KO | Chefes derrotados | Abates |','|---|---:|---:|---:|---:|'];
const continuation=['| Especialização | Último piso | Motivo | Nível ao entrar | Abates | Durabilidade ao fim |','|---|---:|---|---:|---:|---:|'];
const aggregate=rows=>[rows.filter(r=>r.result==='desceu').length,rows.filter(r=>r.result==='KO').length,rows.reduce((n,r)=>n+r.won,0),rows.reduce((n,r)=>n+r.kills,0)];
const selected=[],initial=[],lastFloors=[];
for(const {spec,rows} of runs){
 const prev=before.out.find(x=>x.spec.id===spec.id).rows;
 const cont=continuous.out.find(x=>x.spec.id===spec.id).rows;
 const current=prev.map(r=>rows[r.depth-1]);assert.equal(prev.length,10);
 for(const [i,r] of prev.entries()){
   const q=current[i];assert.equal(r.n,q.n);assert.equal(r.w,q.w);assert.equal(r.level,q.level);
 }
 selected.push(...current);initial.push(...prev);
 const a=aggregate(prev),b=aggregate(current);
 comparison.push('| '+[spec.name,...a.map((v,i)=>v+' → '+b[i])].join(' | ')+' |');
 const last=cont.at(-1);lastFloors.push(last);
 assert(cont.every((r,i)=>r.depth===i+1&&(i===cont.length-1||r.result==='desceu')));
 continuation.push('| '+[spec.name,last.depth,last.result==='tempo'?'90 s':last.result,last.level,aggregate(cont)[3],last.durability??'—'].join(' | ')+' |');
}
const a=aggregate(initial),b=aggregate(selected);
comparison.push('| **Total** | '+a.map((v,i)=>v+' → '+b[i]).join(' | ')+' |');
const medianLevel=lastFloors.map(r=>r.depth).sort((x,y)=>x-y)[13];
const logistics=[];
if(fs.existsSync(out+'campanha-27-logistica.json')){
 const expedition=load('logistica');
 assert.equal(expedition.seed,seed);assert.equal(expedition.W,W);assert.equal(expedition.H,H);
 const arms=require('../aventura-dados').items;
 require('../aldeia-dados');
 const prices={item_ammo_arrow_wood:arms.item_ammo_arrow_wood.value,item_consumable_potion_hp_medium:arms.item_consumable_potion_hp_medium.value,item_consumable_repair_kit_standard:globalThis.AldeiaDados.items.item_consumable_repair_kit_standard.value};
 const list=expedition.out;
 if(list.length===27){
   const data=list.flatMap(x=>x.rows),repairs=data.flatMap(x=>x.repairs);
   const ends=list.map(x=>x.rows.at(-1));
   const estimate=rows=>rows.reduce((n,r)=>n+Object.entries(r.delivery).reduce((sum,[id,qty])=>sum+prices[id]*qty,0),0);
   const cost=estimate(data);
   assert(Number.isFinite(cost));
   logistics.push('## Expedição contínua com reabastecimento após os ajustes','',
   'Em uma segunda expedição por ficha, o piloto preservou o personagem, o desgaste, a experiência e os recursos entre os pisos. A cada dez descidas, o teste completou as reservas até 15 kits padrão, 20 poções médias e, para arqueiros, 600 flechas. Na entrada de cada novo piso, o piloto tentou reparar arma e armadura abaixo de 65% até atingir esse patamar ou esgotar kits. A cura continuou a depender das ações normais do jogo. O estoque foi concedido pelo teste sem compra nem débito de ouro. Como também mudaram os ajustes das builds e a manutenção, a comparação não isola o efeito da reposição.','',
   'As '+data.length+' tentativas terminaram em '+ends.filter(x=>x.result==='KO').length+' derrotas e '+ends.filter(x=>x.result==='tempo').length+' limites de tempo. A mediana do último piso foi '+ends.map(r=>r.depth).sort((x,y)=>x-y)[13]+'. Foram confirmados '+repairs.filter(x=>x.success).length+' reparos em '+repairs.length+' comandos de reparo. Cada confirmação exigiu aumento da durabilidade e consumo de exatamente um kit.','',
   'O valor de catálogo das reposições foi de '+cost+' moedas no conjunto, excluindo o estoque inicial. O cálculo usa 2 por flecha, 90 por poção e 50 por kit. Não estima os preços de compra do mercador. A durabilidade indicada é a da arma imediatamente antes da última atualização. [Registros de reparo e estoque](campanha-27-logistica.json).','',
   '| Especialização | Último piso sem → com reposição | Parada | Reparos | Valor reposto | Durabilidade |','|---|---:|---|---:|---:|---:|');
   for(const {spec,rows} of list){
     const prev=continuous.out.find(x=>x.spec.id===spec.id).rows.at(-1),last=rows.at(-1);
     assert(rows.every((r,i)=>r.depth===i+1&&(i===rows.length-1||r.result==='desceu')));
     logistics.push('| '+[spec.name,prev.depth+' → '+last.depth,last.result==='tempo'?'90 s':last.result,rows.flatMap(r=>r.repairs).filter(r=>r.success).length,estimate(rows),last.beforeHit?.durability??'—'].join(' | ')+' |');
   }
   logistics.push('','Para testar outra vez, executar `node prototipo/testes/campanha-27.cjs logistica` e gerar novamente o relatório.','');
 }
}
const summary=['# Travessias controladas das 27 especializações','',
'Foram executados '+all.length+' ensaios no mundo '+seed+', com '+W.toFixed(1)+' × '+H.toFixed(1)+' pixels por piso e '+(all.reduce((n,r)=>n+r.n,0)/all.length).toFixed(1)+' criaturas em média. Houve '+count('desceu')+' descidas, '+count('KO')+' derrotas, '+count('tempo')+' limites de tempo, '+count('portão')+' bloqueios de saída e '+count('fonte')+(count('fonte')===1?' vitória final registrada.':' vitórias finais registradas.')+'','',
'Cada ficha percorreu os pisos 1 a 101 com o gerador, movimentação, colisões, armadilhas e IA do protótipo. Cada piso foi iniciado de forma independente na entrada, com recursos restaurados, para medir também os andares posteriores a uma derrota. Esta simulação não comprova acesso contínuo à Fonte nem representa uma partida sem mortes. A sequência de missões, a economia, a coleta dos fragmentos e a evolução orgânica não foram executadas.','',
'As fichas de balanco-especializacoes.cjs começam no nível 50 para poder usar a especialização e as quatro técnicas III desde o primeiro combate. Depois do piso 50 o nível segue a profundidade até 100, com 60% dos pontos extras no atributo primário e o restante em Constituição. Evoluções A nos ímpares e B nos pares. Armas e armadura média concedidas, com troca no 75. Três poções médias por tentativa, sem aliado.','',
'O piloto escolhe a rota por células livres, procura o chefe ativo e avança até a saída. Enfrenta os inimigos próximos que consegue ver e tenta as técnicas na ordem dos atalhos a cada 0,4 s. Movimento via PisoCaverna.move a 121 px/s antes dos modificadores, com atualização de 0,2 s. A rota verifica passagens entre células, evita quinas obstruídas e tenta esquiva em caso de travamento. O piloto automatizado pode cometer erros de movimento e mira. Limite de 90 s por piso. Um limite pode indicar dificuldade de navegação ou combate prolongado. A duração mediana considera apenas descidas. Derrotas são contabilizadas mesmo quando o chefe já caiu. No 100, chegar à saída com o guardião morto ainda pode produzir bloqueio de porta por falta do Fragmento da Vida, ausente na ficha isolada. O piso 101 é avaliado também pelo número de guardiões derrotados.','',
...table,'','## Andares com mais derrotas','','| Andar | Descidas | KO | Limite | Porta | Chefes derrotados |','|---|---:|---:|---:|---:|---:|',...frequency,'',
'## Comparação antes e depois dos ajustes','',
'Os valores à esquerda foram medidos com o piloto corrigido antes dos ajustes das especializações. Os da direita vêm da nova bateria integral, com o mesmo piloto, nas mesmas condições e nos mesmos andares 15, 30, 45, 60, 75, 85, 90, 95, 100 e 101. Cada coluna compara totais de dez tentativas por ficha. A amostra é de uma semente e não permite generalizar taxas de vitória. No piso 95, '+histogram.get(95).desceu+' fichas chegaram ao próximo andar. O bloqueio observado no primeiro ensaio era de navegação do piloto. [Controle anterior](campanha-27-revisao.json).','',
...comparison,'',
'## Expedição contínua anterior aos ajustes','',
'Em um ensaio separado, o piloto desceu com a mesma ficha até derrota ou limite de tempo. A simulação preservou PV, XP, recursos, inventário e desgaste entre andares. Investiu pontos de atributo ao descer e tentou reparar arma e proteção abaixo de 25% de integridade. Cada personagem iniciou no nível 50 com equipamento intermediário, evoluções A, 20 poções médias, 15 kits padrão e, no caso dos arqueiros, 600 flechas. Não houve retorno à cidade, reposição externa ou troca de arma. Os testes começaram com inventário concedido.','',
'A mediana da última tentativa foi o andar '+medianLevel+'. Houve '+lastFloors.filter(r=>r.result==='KO').length+' derrotas e '+lastFloors.filter(r=>r.result==='tempo').length+' limites de 90 s. Em '+lastFloors.filter(r=>r.result==='tempo'&&r.durability===0).length+' desses limites, a arma terminou sem durabilidade. O travessão indica que o equipamento já não constava na ficha após o KO. [Dados por andar](campanha-27-continua.json).','',
...continuation,'',...logistics,
'Executar `node prototipo/testes/campanha-27.cjs` e depois `node prototipo/testes/relatorio-campanha-27.cjs`. O argumento `continua` do primeiro comando executa as expedições contínuas na versão instalada. O argumento `revisao` repete apenas os dez andares críticos e grava campanha-27-ajuste.json. Os resultados por ficha e andar constam no [arquivo de dados](campanha-27.json).',''];
fs.writeFileSync(out+'campanha-27.md',summary.join('\n'));
