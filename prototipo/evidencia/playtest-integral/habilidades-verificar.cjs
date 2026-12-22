'use strict';
const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'../..'),req=name=>require(path.join(root,name));
const D=req('aventura-dados'),V=req('aldeia-dados'),v=req('aldeia'),a=req('aventura'),m=req('mochila'),E=req('estado');
const ent=Object.entries,keys=Object.keys,vals=Object.values,save=(name,rows)=>fs.writeFileSync(path.join(__dirname,name),'\ufeff'+rows.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\r\n')+'\r\n');
const supplies=['repair_kit_basic','repair_kit_standard','irrigator_charge','bomb_fire','improvised_lure','field_dressing','camp_supply'];
const gaps={
 'crafting_pack_order':'Aceita ponto; mochila permanece com 40 espaços e não expõe reserva ou preset.',
 'crafting.mecanismo_campo':'ID de ação ausente em D.skills; nenhum botão de encaixe.',
 'survival_emergency_roll':'ID de ação ausente em D.skills; nenhum botão de encaixe.',
 'ranged_projectile_tuning':'Sem leitura do rank no ataque ou movimento do projétil; pré-requisito de Foco da Águia.',
 'survival_low_rations':'Texto promete 10% menos fome/rank; rank reduz fadiga noturna em 5%/rank. Dreno de fome permanece fixo.',
 'melee_guarded_stance':'Durante a guarda reduz dano mesmo sem escudo ou com arco; descrição exige melee e escudo.',
 'ranged_kiting_steps':'Bônus também ao se aproximar do inimigo; ausência de verificação de afastamento.',
 'melee_dual_wield_flow':'Cadência depende de arma secundária íntegra, sem testar duas armas melee leves.',
 'crafting_shop_sense':'Oferece Afinidade buy/sell e Foco Compra/Venda; só o Foco altera o preço.',
 'magic_capstone_elemental_confluence':'Grau admite três compras; valores da afinidade fixos após a primeira.',
 'melee_capstone_battle_rhythm':'Grau admite três compras; valores da afinidade fixos após a primeira.',
 'ranged_capstone_eagle_focus':'Grau admite três compras; valores da afinidade fixos após a primeira.',
 'survival.sinal_retirada':'Promete +12% velocidade e −30% gasto de esquiva ao se afastar. Entrega +30% velocidade em qualquer rumo, 1 s de proteção e custo de esquiva igual.',
 'survival.kit_emergencia':'Promete vigor/fadiga fora de combate. Cura HP, permite combate e exige curativo sem fonte regular identificada.',
 'survival_last_breath':'Cura em vida crítica e limita a uma vez na incursão; descrição menciona escudo, sem barreira concedida.',
 'crafting.marca_eficiencia':'Promete reduzir vigor de cultivo/craft. A condição é lida ao minerar, permitindo dois pontos de quebra em vez de um.',
 'crafting.irrigador_portatil':'Rega os primeiros canteiros secos por índice, ignorando proximidade e canteiro selecionado.',
 'ranged_charged_shot':'Aumentar a carga altera dano; alcance não cresce com a duração. As habilidades de arco podem disparar com espada.',
 'ranged_marked_prey':'Bônus de 25% entra em hit genérico; vale também para golpe de espada e magia.',
 'melee_battle_dash':'Sem contato gasta vigor e entra em recarga sem deslocar; avançar exige alvo encontrado.',
 'melee.grito_desafio':'Causa dano e adia próximo golpe do alvo em 1,5 s. Sem provocação em área nem estabilidade adicional do jogador.',
 'melee.investida_quebra_guarda':'Fere e interrompe a pendência do alvo mesmo sem guarda; sem barra de postura nem distinção de alvo bloqueando.',
 'magic.chama_breve':'Ao atingir, burn é sempre aplicado. Descrição anuncia chance.',
 'magic_slowing_sigils':'Aplica slow em torno do jogador; exige inimigo selecionado para conjurar.',
 'survival.instinto_sobrevivencia':'Marca inimigos conhecidos e revela armadilha; não localizei indicador pelo talento para recursos e demais interagíveis.',
 'crafting_quick_repair':'Catálogo define duração de reparo por patente; ativação aplica reparo imediatamente.',
 'survival.isca_improvisada':'Distrai criaturas próximas ao jogador; limite de cinco alvos não aplicado e isca sem fonte regular identificada.',
 'survival.campo_seguro':'Promete zona fora de combate e ganho menor de fome/fadiga. Concede cura imediata com base 100, +50 vigor e graça temporal na caverna; insumo sem fonte regular identificada.'
};
const refs=Object.fromEntries(['aventura.js','aldeia.js','estado.js','mochila.js','mundo.js'].map(file=>[file,fs.readFileSync(path.join(root,file),'utf8').split('\n')]));
function refsOf(id){return ent(refs).flatMap(([f,lines])=>lines.flatMap((line,i)=>line.includes(id)?[f+':'+(i+1)]:[])).join(', ');}
function exercise(id,rank,nid){
 const s=E.novo();a.preview(s,'enemies','enemy_goblin_scrounger');const a0=s.adv;
 const f=a0.visited[a0.run+'-'+a0.floor],t=f.enemies[0];f.enemies=[t];s.x=t.x-.02;s.y=t.y;s.hp=20;s.mana=s.energy=100;t.hp=t.maxHp=200;a0.clock=5;
 a0.left='weapon_dagger_copper';a0.durability[a0.left]=50;a0.durability[a0.right]=1;
 for(const key of supplies)s.bag['item_consumable_'+key]=2;
 if(id.includes('irrigador')){s.scene='farm';s.village.plots=Array.from({length:6},()=>({tilled:true,watered:false}));}
 if(id.startsWith('skill_ranged_')){a0.right='weapon_bow_basic';a0.left=null;a0.durability[a0.right]=80;s.bag.item_ammo_arrow_wood=6;}
 if(id.includes('kit_emergencia')||id.includes('campo_seguro')){f.enemies=[];s.fatigue=35;}
 const spell=!!D.spells[id];if(spell){a0.grimoire.push(id);a0.spell=id;}else {a0.slots[0]=id;a0.ranks[nid]=rank;}
 const use=()=>a.act(s,spell?'av:magic':'av:slot:0');
 if(id.includes('charged_shot')){use();a0.clock+=1.2;}
 const result=use();
 if(a0.repairJob){for(let step=0;step<6;step++)a.tick(s,.25);}
 const ev=a.effects(s).find(x=>x.kind==='magic'&&x.art===id);
 return {event:!!ev,feedback:result,changes:[t.hp<200?'dano '+(200-t.hp):'',s.hp>20?'vida +'+(s.hp-20):'',s.mana!==100?'mana '+(s.mana-100):'',s.energy!==100?'vigor '+(s.energy-100):'',a0.barrier?'barreira '+a0.barrier:'',a0.durability[a0.right]>1?'integridade '+a0.durability[a0.right]:'',a0.retreatUntil?'retirada até '+a0.retreatUntil:'',a0.efficiency?'eficiência '+a0.efficiency:'',a0.wardHits?'proteção '+a0.wardHits+' impactos':'',a0.revealUntil?'detecção até '+a0.revealUntil:'',t.markedUntil?'marca até '+t.markedUntil:'',t.distracted?'isca até '+t.distracted:'',t.slow?'lento até '+t.slow:'',s.scene==='farm'?'regou '+s.village.plots.filter(x=>x.watered).length:''].filter(Boolean).join(', ')};
}
function purchaseTest(id,n){
 const s=E.novo();s.level=100;s.adv.points=0;s.adv.awarded=0;
 a.act(s,'av:tree:'+n.tree);const list=ent(D.nodes).filter(([,v])=>v.tree===n.tree);
 a.act(s,'av:node:'+id);
 const locked=a.actions(s,'skills').find(r=>r.id==='av:buy:'+id)?.disabled;
 if(locked?.includes('Treino indisponível'))return 'treino suspenso sem cobrança';
 const prereq=new Set();function visit(k){for(const r of (D.nodes[k]?.pre||[]))if(!prereq.has(r)){prereq.add(r);visit(r);}}visit(id);
 for(let i=0;i<50;i++){
  const options=[[id,n],...list.filter(([k])=>prereq.has(k)),...list];
  let done=false;
  for(const [k] of options){
   a.act(s,'av:node:'+k);const row=a.actions(s,'skills').find(r=>r.id==='av:buy:'+k);if(!row||row.disabled)continue;
   a.act(s,row.id);if(k===id)return 'comprado; '+(50-s.adv.points)+' pontos investidos nesta rota';done=true;break;
  }
  if(!done)break;
 }
 return 'sem compra neste percurso';
}
const rows=[['ID','Nome','Árvore/canal','Tipo','Grau','Nível mínimo','Custo por patente','Patente máxima em dados','Pré-requisitos','Ação','Mana base','Vigor base','Recarga (s)','Descrição do jogo','Compra com progressão de árvore em estado de nível 100','Evidência de execução ou fonte','Patente 1','Patente máxima','Observação do levantamento anterior (antes da correção)']];
for(const [id,n] of ent(D.nodes).sort()){
 const d=D.skills[n.action],lo=d?exercise(n.action,1,id):null,hi=d?exercise(n.action,n.rank||5,id):null;
 rows.push([id,n.name,n.tree,d?'ativa':n.action?'ativa sem definição':n.variants?'escolha':'passiva',n.tier,n.level||1,1,n.rank||5,(n.pre||[]).join(' | '),n.action,d?.mana,d?.energy,d?.cd,n.description,purchaseTest(id,n),lo?(lo.event?'ação executada':'sem evento')+' · '+lo.feedback:n.variants?'Afinidades '+n.variants.join('/')+'; escolha por árvore.':refsOf(id)||'Sem leitura localizada nos módulos auditados',lo?.changes,hi?.changes,gaps[id]||'']);
}
for(const [id,d] of ent(D.spells).sort()){
 const r=exercise(id,1);rows.push([id,d.name,'grimório','magia preparada','','','','','',id,d.mana,0,d.cd,'dano '+(d.damage||0)+'; cura '+(d.heal||0)+'; barreira '+(d.shield||0),'preparada em cenário isolado',(r.event?'ação executada':'sem evento')+' · '+r.feedback,r.changes,'','']);
}
save('habilidades-reteste.csv',rows);
console.log(JSON.stringify({habilidades:rows.length-1,acionadas:rows.filter(r=>r[15].startsWith('ação executada')).length,semEvento:rows.filter(r=>r[15].startsWith('sem evento')).map(r=>r[0]),semCompra:rows.filter(r=>r[14].startsWith('sem compra')).map(r=>r[0])}));
