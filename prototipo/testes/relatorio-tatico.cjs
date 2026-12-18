'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia');
const load=(name,n=27)=>{
 const data=JSON.parse(fs.readFileSync(path.join(dir,'campanha-27-'+name+'.json')));
 assert.equal(data.seed,713);assert.equal(data.out.length,n);
 const result=new Map(data.out.map(b=>[b.spec.id,b]));
 assert.equal(result.size,n);
 return result;
};
const old=load('hostil'),initial=load('tatico'),previous=load('hostil-logistica'),first=load('tatico-logistica'),field=load('tatico-expedicao'),control=load('piloto-ajuste');
// Repetição de árvores inteiras, sem selecionar o melhor resultado de cada ficha.
function combine(original,replay){
 const result=new Map(original);
 for(const [id,b] of original){
   const repeated=['light','survival','crafting'].includes(b.school);
   assert.equal(repeated,replay.has(id),id);
   if(repeated)result.set(id,replay.get(id));
 }
 return result;
}
const now=combine(initial,load('vigor',9)),exp=combine(field,load('vigor-expedicao',9));
const flat=m=>[...m.values()].flatMap(b=>b.rows),rows=flat(now),base=flat(old);
const count=(list,result)=>list.filter(r=>r.result===result).length;
const sum=(list,k)=>list.reduce((total,r)=>total+r.tactics[k],0);
const last=(m,id)=>m.get(id).rows.at(-1),med=m=>[...m.keys()].map(id=>last(m,id).depth).sort((x,y)=>x-y)[13];
const data=['# Piloto tático e encontros finais','','Mundo 713, 27 especializações, sem companheiro. A ficha começa no nível 50 com quatro técnicas III e equipamento concedido. O piloto tem 90 segundos de simulação por piso. Os resultados medem esse piloto e essa semente. Não estimam a taxa de vitória de jogadores.','',
'## O que mudou','',
'- O Alquimista pode combinar Orvalho com eletricidade. Reações preparadas causam 45% de dano adicional e recuperam 4% dos PV máximos uma vez por lançamento. O Ferreiro recupera 5% dos PV ao reparar a arma com uma técnica. Seus engenhos ganham 20% por oito segundos e o próximo ataque básico ganha 55%.',
'- A metade central do raio de cerco concede 35% ao Engenheiro. O Espadachim transfere 55% do poder da arma para Conjuração e consome o encanto ao atacar para ganhar dano e quatro pontos de mana. O Duelista ganha 20% contra inimigos em preparação e 35% ao consumir a riposta.',
'- O Druida ganha potência com invocação ativa. O Médico recebe bônus ofensivo acima de 60% de vida. A Sentinela explora lentidão e distração.',
'- O Ancião mantém seus PV, três fases e a névoa que impede autocura. A amplificação por profundidade de seus especiais passa de 180% para 68%. O mergulho expõe o núcleo por 1,65 segundo após o pouso.',
'- Guardiões novos do 101 recebem 20% menos PV. A amplificação de profundidade nos golpes diretos cai de 40% para 20%. A recuperação de ataques tem mínimo de 1,05 segundo. Ao liberar o guardião seguinte, há uma pausa de 2,5 segundos e reposição de 20% de cada recurso máximo, respeitando modificadores de cura e limites. Os PV dos andares salvos são preservados.','',
'## Ensaio por piso','','Cada tentativa reinicia na entrada. Os andares 15, 30, 45, 60, 75, 85, 90, 95, 100 e 101 permitem comparar o piloto novo antes e depois do ajuste de jogo. O controle do piloto foi capturado antes da edição das regras. As tabelas completas também incluem as outras 91 profundidades.','','| Execução | Ensaios | Descidas | Derrotas | Tempo | Portão | Fonte |','|---|---:|---:|---:|---:|---:|---:|'];
const sample=new Set(flat(control).map(r=>r.depth));
assert.equal(sample.size,10);
const summarize=(title,list)=>data.push('| '+[title,list.length,...['desceu','KO','tempo','portão','fonte'].map(k=>count(list,k))].join(' | ')+' |');
summarize('Anterior, dez pisos',base.filter(r=>sample.has(r.depth)));
summarize('Só piloto, dez pisos',flat(control));
summarize('Piloto e ajustes, dez pisos',flat(initial).filter(r=>sample.has(r.depth)));
summarize('Anterior, todos',base);summarize('Piloto e ajustes, todos',flat(initial));summarize('Com reserva de vigor, todos',rows);
data.push('','A última rodada substitui as tentativas das nove especializações de Combate Leve, Sobrevivência e Ofício por repetições nos mesmos 101 pisos. O piloto preserva 44 de vigor antes de esquivar, ou 20 em emergência, evita curas acima de 70% de vida e limita desvios para alcançar conjuradores. As demais 18 fichas conservam o piloto anterior. Nenhum resultado foi escolhido pela melhor pontuação.');
for(const d of [100,101]){
 const r=rows.filter(r=>r.depth===d);
 assert.equal(r.length,27);
 data.push('','### Piso '+d,'');
 summarizeBoss(r,d);
}
function summarizeBoss(r,d){
 const names=r[0].bossHp.map(([name])=>name);
 for(const name of names){
   const defeated=r.filter(x=>x.bossHp.some(([n,h])=>n===name&&h<=0)).length;
   const label=({enemy_draconic_elder:'Ancião Dracônico',boss_vel_karaum:'Vel-Karaum',boss_cindrathel:'Cindrathel',boss_archivist_of_silence:'Arquivista do Silêncio'})[name]||name;
   data.push('- '+label+' caiu em '+defeated+' de 27 tentativas.');
 }
 data.push('- '+count(r,'KO')+' derrotas, '+count(r,'tempo')+(count(r,'tempo')===1?' limite de tempo e ':' limites de tempo e ' )+count(r,'portão')+' bloqueios de progressão.');
 const victors=[...now.values()].filter(b=>b.rows.some(x=>x.depth===d&&x.won===x.bosses&&x.won)).map(b=>b.spec.name);
 if(victors.length)data.push('- Venceram todos os guardiões deste piso em isolamento — '+victors.join(', ')+'.');
}
data.push('','A passagem do piso 100 exige também a progressão do Fragmento da Vida. Um chefe derrotado com a passagem bloqueada entra em Portão. A vitória na Fonte exige os três guardiões e Esperança. O duelo opcional de Ithryndor fica fora desse teste.','',
'## Expedições e especializações','','Na expedição contínua os recursos persistem, com reparo e reposição programados a cada dez andares. Mediana do último piso de '+med(previous)+' antes e '+med(exp)+' agora. Descidas e KO na tabela vêm das tentativas independentes.','',
'O primeiro teste usa o piloto tático com manutenção só na entrada. Na segunda passagem o piloto também usa kits disponíveis durante o caminho, poupa vigor em combate próximo e segue para a saída após o chefe. A lista de suprimentos é a mesma. A coluna Agora inclui a repetição das nove fichas com reserva de vigor. Nos ensaios isolados, os recursos reiniciam a cada piso e não há kits extras durante a travessia.','',
'| Especialização | Último piso antes | Primeiro teste | Agora | Fim da expedição | Descidas antes | Agora | KO antes | Agora |',
'|---|---:|---:|---:|---|---:|---:|---:|---:|');
for(const [id,b] of [...now].sort(([x],[y])=>last(exp,y).depth-last(exp,x).depth)){
 assert.equal(b.rows.length,101);assert.equal(new Set(b.rows.map(r=>r.depth)).size,101);
 const prior=old.get(id).rows,after=b.rows,end=last(exp,id);
 data.push('| '+[b.spec.name,last(previous,id).depth,last(first,id).depth,end.depth,end.result,count(prior,'desceu'),count(after,'desceu'),count(prior,'KO'),count(after,'KO')].join(' | ')+' |');
}
data.push('','A primeira passagem teve mediana de '+med(first)+' e a segunda, antes da reserva de vigor, de '+med(field)+'. Em '+flat(exp).reduce((n,r)=>n+(r.repairs||[]).filter(t=>t.step!==undefined).length,0)+' ocasiões o piloto reparou a arma durante o andar na segunda passagem.','',
'A melhor marca contínua nesta configuração foi o piso '+Math.max(...[...exp.keys()].map(id=>last(exp,id).depth))+'. No controle histórico três builds alcançaram o 100. Um limite de tempo pode ocorrer depois que o chefe cai, durante o trajeto até a saída.','',
'## Comportamento do piloto','','| Amostra | Decisões de focar curandeiro | Tentativas de interromper | Preparações encerradas antes do prazo | Esquivas reativas |','|---|---:|---:|---:|---:|');
for(const [title,list] of [['Isolado',rows],['Contínuo',flat(exp)]]){
 data.push('| '+[title,...['healer','attempt','interrupt','dodge'].map(k=>sum(list,k))].join(' | ')+' |');
}
data.push('','A prioridade depende de distância e visão. Tentativas usam técnicas de controle equipadas ou ataques de arma. A contagem de preparações encerradas observa um alvo ainda vivo sem a preparação antes do prazo. Não atribui a causa ao ataque do piloto. Uma morte não entra nessa contagem. As esquivas reativas excluem as tentativas de sair de um bloqueio de movimento.','',
'## Reprodução','','No PowerShell, execute os comandos na raiz. Os arquivos hostil e piloto-ajuste são controles históricos, preservados separadamente.','','```powershell',"$env:RUN_HOSTIL='1'","$env:PILOTO_VIGOR='0'",'node prototipo/testes/campanha-27.cjs logistica','node prototipo/testes/campanha-27.cjs expedicao','node prototipo/testes/campanha-27.cjs',"$env:PILOTO_VIGOR='1'",'node prototipo/testes/campanha-27.cjs','node prototipo/testes/campanha-27.cjs expedicao','node prototipo/testes/relatorio-tatico.cjs','```','');
fs.writeFileSync(path.join(dir,'balanco-tatico.md'),data.join('\n'));
console.log(data.join('\n'));
