'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia');
function read(suffix){
 const {seed,out}=JSON.parse(fs.readFileSync(path.join(dir,'campanha-27'+suffix+'.json')));
 assert.equal(seed,713);assert.equal(out.length,27);
 return new Map(out.map(b=>[b.spec.id,b]));
}
const a=read(''),b=read('-hostil'),prev=read('-logistica'),exp=read('-hostil-logistica');
const count=(rows,id)=>rows.filter(r=>r.result===id).length;
const rows=m=>[...m.values()].flatMap(x=>x.rows);
const median=m=>[...m.values()].map(x=>x.rows.at(-1).depth).sort((x,y)=>x-y)[13];
const attempts=rows(b),all=rows(exp);
const table=['# Cooperação hostil e 27 especializações','',
'Mundo 713, sem companheiro, nível inicial 50 com equipamento e quatro técnicas III concedidos. O piloto executa até 450 passos de 0,2 s por andar. A expedição mantém o estado até derrota ou limite de tempo e recebe reposição a cada dez andares. O segundo ensaio reinicia em cada piso. O controle é a execução anterior arquivada do mesmo piloto. Uma semente não mede a taxa de vitória de jogadores.','',
'| Ensaio por andar | Descidas | KO | Tempo | Fonte vencida | Outros |','|---|---:|---:|---:|---:|---:|'];
for(const [label,m] of [['Anterior',a],['Atual',b]]){
 const r=rows(m),counts=['desceu','KO','tempo','fonte'].map(id=>count(r,id));
 assert.equal(r.length,2727);
 table.push('| '+label+' | '+counts.join(' | ')+' | '+(r.length-counts.reduce((x,y)=>x+y))+' |');
}
table.push('','Nas expedições contínuas, a mediana do último andar foi '+median(exp)+' (controle anterior em '+median(prev)+'). Os valores de descidas abaixo excluem a vitória final.','',
'| Especialização | Último piso anterior | Último piso atual | Fim | Descidas isoladas antes | Agora | KO isolados |','|---|---:|---:|---|---:|---:|---:|');
for(const {spec,rows:r} of [...b.values()].sort((x,y)=>exp.get(y.spec.id).rows.length-exp.get(x.spec.id).rows.length)){
 const last=exp.get(spec.id).rows.at(-1);
 table.push('| '+[spec.name,prev.get(spec.id).rows.at(-1).depth,last.depth,last.result,count(a.get(spec.id).rows,'desceu'),count(r,'desceu'),count(r,'KO')].join(' | ')+' |');
}
table.push('','## Decisões dos inimigos','',
'O catálogo distribui 21 técnicas entre 178 espécies. As comuns recebem 1–2 técnicas I, veteranos 2–3 de I a II, elites 3–4 de II, lendários 4–5 de II a III e chefes 4–6 de III. A categoria considera a ficha, o nível, o afixo e o papel de chefe. A patente aumenta o dano em 8% por grau acima do primeiro e amplia a área de ataques compatíveis. A mira e a resolução usam a mesma área.',
'','Na primeira geração dos 101 andares da semente 713 foram observados 548 grupos mistos e 54 formações. O jogo mantém o elenco salvo na revisita. A IA escolhe apoio dentro do mesmo grupo, com alcance e visão. Guardas oferecem 28% de redução de dano direto enquanto estiverem à frente e aptos a proteger. Martelos e mangual atravessam essa proteção. A cura prioriza a menor proporção de vida abaixo de 68%. A inspiração aumenta o ritmo de combate usando o efeito de frenesi. Cada necromante pode reanimar uma única vez, até nove segundos depois da queda. O corpo volta com 25% a 35% da vida e não concede novo XP ou saque.',
'','A verificação no Chromium usou uma colônia controlada no piso 11. O defensor recebeu inspiração e passou de 32 para 48 PV enquanto protegia o curandeiro.');
table.push('','## Técnicas liberadas em combate','','Contagem de eventos de liberação, incluindo ataques que o herói evitou. As colunas I a III contam somente as técnicas compartilhadas.','','| Ensaio | I | II | III | Cura | Proteção | Inspiração | Ressurreição |','|---|---:|---:|---:|---:|---:|---:|---:|');
for(const [title,list] of [['Contínuo',all],['Isolado',attempts]]){
 const totals={};
 for(const r of list)for(const [k,v] of Object.entries(r.hostile)){
   const [kind,code,rank]=k.split('_'),id=kind==='aid'?code:rank;
   totals[id]=(totals[id]||0)+v;
 }
 table.push('| '+title+' | '+[1,2,3,'heal','guard','rally','raise'].map(k=>totals[k]||0).join(' | ')+' |');
}
table.push('','## Pisos mais difíceis no ensaio isolado','');
const failures=Array.from({length:101},(_,i)=>[i+1,attempts.filter(r=>r.depth===i+1&&!['desceu','fonte'].includes(r.result)).length]);
for(const [d,n] of failures.sort((x,y)=>y[1]-x[1]).slice(0,8))table.push('- Piso '+d+' teve '+n+' tentativas sem conclusão em 27.');
table.push('','| Piso | KO antes | KO agora | Tempo antes | Tempo agora |','|---|---:|---:|---:|---:|');
for(const d of [30,50,70,100,101]){
 const old=rows(a).filter(r=>r.depth===d),now=attempts.filter(r=>r.depth===d);
 table.push('| '+[d,count(old,'KO'),count(now,'KO'),count(old,'tempo'),count(now,'tempo')].join(' | ')+' |');
}
table.push('','O piloto mira o inimigo visível mais próximo. Não prioriza curandeiros nem interrompe rituais de propósito. Só Duelista e Paladino tentam bloquear por reação e só o Monge tenta esquivar por reação. O teste pode favorecer resistência passiva. Grupos e repertórios mudaram juntos, então o resultado não isola o efeito de cada mudança.',
'','Os dois ensaios incluem a rotação do Ancião em solo. A fase aérea conserva o padrão de mergulho.','',
'[Colônia em combate](colonia-apoio.webp) e [21 técnicas hostis](poderes-monstros.png).');
table.push('','Para reproduzir, defina `$env:RUN_HOSTIL="1"` no PowerShell. Execute `node prototipo/testes/campanha-27.cjs logistica`, depois `node prototipo/testes/campanha-27.cjs` e `node prototipo/testes/relatorio-hostil.cjs`.','');
fs.writeFileSync(path.join(dir,'cooperacao-hostil.md'),table.join('\n'));
console.log(table.join('\n'));
