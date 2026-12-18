'use strict';
// Cenários pareados com grupos imóveis e pressão de projéteis. Não imita navegação.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio');
const setup=require('./grimorio-arena.cjs')(av,g);
const median=values=>{const a=values.slice().sort((a,b)=>a-b),i=a.length>>1;return (a[i]+a[(a.length-1)>>1])/2};
const seeds=Array.from({length:20},(_,i)=>713+i*17);
const modes=['pair','protect','attack'];
function simulate(key,mode,seed,level){
 const {s,p,e}=setup('C01',1,seed%8,level);
 const f=p.visited['1-1'];
 p.world=seed;p.allyMode=mode;p.grace=0;
 const kit=g.kits.get(key);
 if(kit){
   s.village.party=[key];s.village.companionXp={[key]:12*(level-1)**2};
   p.slots[1]=g.catalog[kit.finish].action;p.ranks[g.catalog[kit.finish].storage]=1;
 }
 // Herói não ataca. Deixe opções de resposta para medir se a IA prepara a dupla.
 const targetCount=seed%2?3:1;
 e.level=level;e.maxHp=e.hp=100000;e.postureStun=100;
 for(let j=1;j<targetCount;j++)f.enemies.push({...e,id:'bat'+j,x:e.x+(j===1?19:-19)/3072,y:e.y+10/2048});
 const loss=()=>f.enemies.reduce((sum,e)=>sum+100000-e.hp,0)/targetCount;
 let first,used=new Set(),casts=0,windows=0,last=0,prior;
 for(let i=0;i<600;i++){
   if(i%50===0)f.shots=[{id:'bat',x:s.x,y:s.y,dx:1,dy:0,left:100,speed:250,damage:6,element:'physical',statuses:[]}];
   av.tick(s,.1);
   const record=p.allyTactics?.[key];
   if(p.grimPair&&p.grimPair!==prior&&p.grimPair.id===kit?.start)windows++;
   prior=p.grimPair;
   if(record?.ready>last){
     last=record.ready;casts++;
     const id=Object.keys(record.last).find(id=>Math.abs(record.last[id]+3.6-last)<.0001);
     assert.ok(id,key);
     used.add(id);
   }
   if(i===99)first=loss();
   assert.ok(!p.dead,key+' caiu na pressão simulada');
 }
 assert.ok(Number.isFinite(loss()));
 return {first,total:loss(),hp:s.hp,windows,used:[...used],casts};
}
const checks=[],perMode=[];
for(const level of [10,25,50,75,100]){
 const solo=seeds.map(seed=>simulate('', 'pair',seed,level));
 for(const mode of modes){
   const summary=[];
   for(const [key,kit] of g.kits){
     const results=seeds.map(seed=>simulate(key,mode,seed,level));
     const med=k=>median(results.map(r=>r[k]));
     const hp=median(results.map((r,i)=>r.hp-solo[i].hp));
     const row={key,level,mode,name:kit.name,hp,first:med('first'),total:med('total'),casts:med('casts'),windows:med('windows'),used:new Set(results.flatMap(r=>r.used)).size};
     assert(row.total>0,key);checks.push(row);summary.push(row);
   }
   const med=k=>median(summary.map(x=>x[k]));
   perMode.push({level,mode,hp:med('hp'),first:med('first'),total:med('total'),casts:med('casts'),windows:med('windows')});
 }
 console.log('Nível',level,perMode.slice(-3).map(r=>[r.mode,r.total,r.hp]));
}
assert.equal(checks.length,450);
const fmt=n=>n.toFixed(1).replace('.',',');
const label={pair:'Preparar dupla',attack:'Pressionar',protect:'Proteger'};
let out='# Companheiros de Vaalara • comparação da IA\n\n';
out+='Executado com `node prototipo/testes/balanco-aliados.cjs`. Foram 9.000 lutas com parceiro e 100 controles solo. Os níveis 10, 25, 50, 75 e 100 usam 20 sementes de 713 até 1036, passo 17, nos três modos. Equipamento padrão do parceiro, herói de espada com a técnica de resposta disponível, sem atacar. A cada 5 segundos chega um projétil físico de 6 de dano. Um ou três morcegos com PV ampliados e postura interrompida, em oito direções.\n\n';
out+='Os números agregados são medianas das medianas de cada parceiro por nível e modo. Dano por alvo após 10 e 60 s. PV é a diferença de vida final em relação ao controle sem parceiro, incluindo cura e prevenção. Janelas contam a técnica de abertura preferida, mesmo se o herói não responder. A coluna de ações distintas é a união das técnicas usadas espontaneamente nas 20 sementes. As doze ações de cada parceiro são verificadas também em isolamento por `testes/escolas-aliados.test.cjs`.\n\n';
out+='A arena mede contribuição sob pressão fixa. Não estima chance de vencer chefes, consumo em uma campanha contínua ou qualidade de movimentação em corredores. Baixo dano de um suporte precisa ser lido junto da vida preservada e das aberturas.\n\n';
out+='| Nível | Modo | Dano 10 s | Dano 60 s | PV | Ações | Janelas |\n|---|---|---:|---:|---:|---:|---:|\n';
for(const r of perMode)out+='| '+[r.level,label[r.mode],...[r.first,r.total,r.hp,r.casts,r.windows].map(fmt)].join(' | ')+' |\n';
for(const level of [10,25,50,75,100]){
 out+='\n## Nível '+level+'\n\n| Parceiro | Dupla 10 s | Dupla 60 s | Pressão 60 s | PV ao proteger | Ações distintas nos 3 modos¹ | Janelas em dupla |\n|---|---:|---:|---:|---:|---|---:|\n';
 for(const [key,k] of g.kits){
   const [a,b,c]=checks.filter(x=>x.key===key&&x.level===level);
   out+='| '+[k.name,...[a.first,a.total,c.total,b.hp].map(fmt),[a.used,b.used,c.used].join(' / '),fmt(a.windows)].join(' | ')+' |\n';
 }
}
out+='\n¹ Ordem dos modos na coluna de ações distintas — preparar dupla, proteger, pressionar.\n';
out+='\n## Leitura de equilíbrio no nível 100\n\n';
out+='No ensaio inicial, Nimble e Tovin passavam de 610 de dano por alvo em Pressionar, enquanto Maelor ficava em 224. Ele tentava abrir distância e se aproximar para o toque no mesmo espaço. A revisão ajusta a posição de Maelor e Yael e cobra duas das seis cargas de campo para as técnicas de cerco. Sylveth agora alterna a abertura quando não recebe resposta.\n\n';
out+='Na rodada anterior, Gruta preservava todos os 72 PV da pressão fixa. Ela passa a reservar curas para quem está abaixo de 85% da vida ou precisa de purificação. Sylveth (532,8 de dano) e Zrix (484,2) passam a intercalar raízes e marca respectivamente em Pressionar, mesmo sem resposta do herói.\n\n';
out+='As listas abaixo sinalizam resultados acima de 115% da mediana do papel no nível 100. Para proteção usamos PV preservados em Proteger. Para ataque, dano aos 60 segundos em Pressionar. São alertas para testar em campo, sem corrigir diferenças de especialidade automaticamente.\n\n';
const roles={
 'Proteção e cura':'alaric corvus eiran gruta hess hund liora mella mirela orlan savra tibbet vaalara_wanderer_01 nymiriano velorin',
 'Arco e flanco':'mara pip renko sael sylveth yael zrix',
 'Ruptura e cerco':'brumdar dagna gurd nimble tovin',
 'Arcanistas':'maelor ozzra thalindra'
};
for(const [role,ids] of Object.entries(roles)){
 const protect=role.startsWith('Proteção'),field=protect?'hp':'total';
 const party=checks.filter(x=>x.level===100&&x.mode===(protect?'protect':'attack')&&ids.split(' ').includes(x.key.slice(4)));
 const center=median(party.map(x=>x[field]));
 const alerts=party.filter(x=>x[field]>1.15*center).map(x=>x.name+' ('+fmt(x[field])+')');
 out+='- **'+role+'** — mediana de '+fmt(center)+(protect?' PV':' de dano')+'. '+(alerts.length?'Acima da faixa — '+alerts.join(', '):'Sem valor acima da faixa')+'.\n';
}
fs.writeFileSync(path.join(__dirname,'../evidencia/balanco-aliados.md'),out);
