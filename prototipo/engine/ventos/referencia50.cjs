'use strict';
// Dados de referência lidos pelo ensaio externo. Nenhum módulo desta lista acompanha os jogos.
const A=require('../../aldeia-dados'),D=require('../../aventura-dados'),E=require('../../enderecos-cidade');
const R=require('../../rotinas-cidade').profiles;
require('../../mundo-dados');
const entries=Object.entries;
const npc=k=>k==='npc_wanderer'?'npc_vaalara_wanderer_01':k;
const col=t=>t.map(r=>r.map(x=>String(x??'').replace(/[\t\r\n]+/g,' ')).join('\t')).join('\n');
const pares=o=>entries(o||{}).map(([k,v])=>k+':'+v).join(',');
const pessoas={...A.people,npc_vaelrion:{name:'Vaelrion',hello:'Lembro o que a cidade esqueceu.'},npc_nymirian:{name:'Nymirian',hello:'O silêncio guarda a memória da Fonte.'}};
function catalogos(){
 const r={
   pessoas:entries(pessoas).map(([i,x])=>[i,R[i]?.work?.[1]||x.hello,R[i]?.after?.[1]||x.bye||'Em repouso',6,22,A.birthdays[i]||0,+A.romanceable.includes(i)]),
   falas:entries(A.dialogues).flatMap(([i,t])=>entries(t).map(([id,v])=>[npc(i),id,v.text])),
   escolhas:entries(A.dialogues).flatMap(([i,t])=>entries(t).flatMap(([id,v])=>(v.choices||[]).map(([texto,destino])=>[npc(i),id,texto,destino]))),
   itens:entries(A.items).map(([i,x])=>[i,x.name,x.value,x.stack,x.food,x.energy]),
   lojas:entries(A.shops).map(([i,x])=>[i,x.npc,x.name,x.buy,x.sell]),
   estoque:entries(A.shops).flatMap(([i,x])=>entries(x.stock).map(([k,y])=>[i,k,y[0]])),
   receitas:entries(A.recipes).map(([i,x])=>[i,x.name,x.output,x.qty,x.cost,pares(x.ingredients)]),
   festas:entries(A.festivals).map(([dia,x])=>[dia,x.name,x.gift,x.dish]),
   historia:A.story.map(x=>[x.id,x.name,x.desc,x.talk,x.gold,x.depth||0,x.kills||0,pares(x.cost)]),
   tarefas:A.chains.map(x=>[x.id,x.npc,x.kind,x.target,x.qty,x.gold,x.xp,x.friend]),
   inimigos:entries(D.enemies).map(([i,x])=>[i,x.name,x.hp,x.damage,x.defense,x.xp,x.band,x.boss]),
   habilidades:entries({...D.skills,...D.spells}).map(([i,x])=>[i,x.name,x.damage||0,x.mana||0,x.cd||0,x.range||0,...require('./poderes50.cjs')(i,x)]),
   locais:[['bancada','oficina'],['curral','curral'],['canteiro','horta'],['carta','diario'],['lago','pesca'],['entrada','mina']],
   animais:entries(A.animals).map(([i,x])=>[i,x.name,x.product,x.feed,x.interval,x.qty]),
   cultivos:entries(A.items).filter(([i])=>i.startsWith('item_seed_')&&A.items[i.replace('seed','crop')]).map(([i,x])=>[i,x.name,i.replace('seed','crop'),2]),
   preferencias:entries(A.preferences).flatMap(([i,x])=>x.flatMap((g,k)=>g.flatMap(y=>(A.items[y]?[y]:Object.keys(A.giftItems).filter(z=>A.giftItems[z].includes(y))).map(j=>[i,j,[5,3,1,-2][k]])))),
   cenas:[['carta','Uma carta junto à cama',A.story[0].desc],['entrada','Galerias de Dornecia','Os caminhos mudam quando uma expedição termina.']],
   finais:[['npc_corvus','Proteger','A Fonte fica sob guarda. A memória da cidade é preservada. Ithryndor desperta como aliado.'],['npc_corvus','Selar','O selo contém a corrupção. A cidade perde parte da memória. Ithryndor exige um duelo cerimonial.'],['npc_corvus','Usar','A tecnologia bromeciana permite explorar novas áreas. A corrupção pode retornar. Ithryndor desafia você em quatro fases.']],
   peixes:entries(A.fish).flatMap(([k,l])=>l.map(x=>[k.includes('farm')?'lago':k.includes('cave')?'poco':'lua',x.id,x.weight,+x.night,x.seasons.join(','),...(k.includes('26')?[26,40]:k.includes('cave')?[1,10]:[0,0])])),
   recursos:[['pinheiro','item_material_wood',8,1,0,0],['pedreira','item_material_stone',8,1,0,0]],desafios:[]
 };
 // Adaptador externo dos predicados de aldeia.js para linhas editáveis.
 const inimigos=alvo=>{
   const grupo=alvo.replace(/^(boss|band)_/,'');
   const ids=entries(D.enemies).filter(([id,e])=>{
     if(grupo==='2_miniboss')return e.mini&&e.band===2;
     if(grupo==='low_road_creature')return e.band===1&&!e.boss&&!e.mini;
     if(grupo==='night_pest')return /roost_cave_bat|verdant_mite|cave_mite$/.test(id);
     return id.includes(grupo);
   }).map(([id])=>id);
   if(!ids.length)throw Error('Sem adversário correspondente a '+alvo);
   return ids.join(',');
 };
 const lugares={
   ruin_shallow_anvil:['entrada',1,10],cave_entrance_hen:['entrada',1,1],
   cave_singing_vein_15:['pedreira',15,15],cave_mark_levels:['entrada',1,101],
   lost_patrol_kit:['entrada',1,101],cave_rescue_level_40:['entrada',40,40],
   cave_band_2_dream_echo:['poco',11,25],footprints_investigation:['trilha'],
   temple_litany_fragment:['House_Temple'],old_wall_investigation:['House_GateKeeper'],
   statue_garden_night:['estrada',0,0,20,6],shadowless_guest_investigation:['House_Inn']
 };
 const itens={stone:'item_material_stone',wood:'item_material_wood',grape:'item_crop_brigandini_grape',
   alihana_tear:'item_crop_alihana_tear',shadowroot:'item_seed_shadowroot',premium_feed:'item_animal_feed',
   fiber:'item_material_fiber',festival_feast:A.festivals[63].dish,any:'any'};
 const nomes={library_book_set:'Livros da biblioteca',creature_sample:'Amostra de criatura',glacier_hide:'Pele glacial',
   veil_cloth:'Tecido do Véu',midnight_dress_order:'Encomenda do vestido da meia-noite',stamped_forms:'Formulário carimbado',
   first_build_license_form:'Formulário da primeira licença',torn_registry_page:'Página rasgada do registro',
   self_repairing_wood_sample:'Amostra de madeira regenerativa',dark_stone_buyer_lead:'Pista do comprador de pedra negra',
   pip_seed_shop_parcel:'Encomenda de sementes do Pip',wrong_sealed_letter:'Carta selada trocada',
   renko_late_order:'Pedido atrasado do Renko',traveler_supplies:'Suprimentos do viajante',
   trail_herb:'Erva da trilha',cave_underfungus:'Fungo subterrâneo',erased_record:'Registro apagado',festival_feast:'Banquete da colheita'};
 const postos={
   iron_ore:['pedreira',2,1,1,10],glowcap:['entrada',1,1,1,25],essence_ice:['poco',1,2,26,40],
   nymirian_engraving:['House_Archive',1,3],glacier_hide:['poco',1,3,26,40],fiber:['trilha',2,1],
   library_book_set:['House_Archive'],midnight_dress_order:['House_Tannery'],stamped_forms:['House_Registry'],
   first_build_license_form:['House_Registry'],torn_registry_page:['House_Registry'],
   dark_stone_buyer_lead:['House_MarketHall'],pip_seed_shop_parcel:['House_Pip'],wrong_sealed_letter:['carta'],
   renko_late_order:['House_MarketHall'],traveler_supplies:['House_Inn'],cave_underfungus:['entrada',1,1,11,25],
   erased_record:['House_Archive'],self_repairing_wood_sample:['pinheiro']
 };
 // Estações e diárias do catálogo não deixam cair a própria colheita nem um peixe pronto.
 for(const [semente] of r.cultivos)if(!r.estoque.some(z=>z[1]===semente))
   r.recursos.push(['trilha',semente,1,1,0,0]);
 for(const x of A.chains){
   const k=x.target;
   const linha=(objeto,origem,inicio=0,fim=24,min=0,max=0)=>r.desafios.push([objeto,x.id,origem,inicio,fim,min,max]);
   if(x.kind==='Defeat'){linha('entrada',inimigos(k));continue}
   if(x.kind==='Reach'){
     const [alvo,min=0,max=0,inicio=0,fim=24]=lugares[k];linha(alvo,'',inicio,fim,min,max);continue;
   }
   if(x.kind==='Talk'){
     if(k==='npc_charter_signatures'){
       for(const id of Object.keys(A.people))if(!id.startsWith('npc_shop_'))linha(id,'pessoa');
     }else{
       const alvo=Object.keys(A.people).find(i=>k===i||k.startsWith(i+'_'));
       if(!alvo)throw Error('Conversa sem personagem · '+k);
       if(k.endsWith('_after_midnight'))linha(alvo,'dia',0,3);
       else if(k.endsWith('_night_round'))linha(alvo,'dia',20,6);
       else linha(alvo,'dia');
     }
     continue;
   }
   if(x.kind==='Craft'){linha('bancada',itens.wood);continue}
   const item=x.itemId||itens[k]||Object.keys(A.items).find(i=>i.endsWith('_'+k))||'item_quest_'+k;
   if(['Harvest','Plant'].includes(x.kind)){linha('canteiro',item);continue}
   if(!r.itens.some(z=>z[0]===item))r.itens.push([item,nomes[k]||k.replaceAll('_',' '),0,99,0,0]);
   const [posto,quantidade=1,dias=1,min=0,max=0]=postos[k]||['trilha'];
   if(!r.recursos.some(z=>z[1]===item)&&!r.cultivos.some(z=>z[2]===item)&&!r.peixes.some(z=>z[1]===item)&&
      (postos[k]||!r.estoque.some(z=>z[1]===item))&&item!==A.festivals[63].dish)
     r.recursos.push([posto,item,quantidade,dias,min,max]);
   linha(x.npc,item);
 }
 return r;
}
function planta(id){
 const d=InterioresMundo[id],w=Math.max(6,Math.min(20,Math.ceil(d.size[0]))),h=Math.max(5,Math.min(16,Math.ceil(d.size[1])));
 const m=Array.from({length:h},()=>Array(w).fill('.'));
 for(const [,x,y,l,a] of d.rooms){
   const xx=Math.round(x+w/2),yy=Math.round(y+h/2);
   if(xx>0&&xx<w)for(let j=yy;j<yy+a&&j<h-1;j++)if(j>=0&&j!==yy+Math.floor(a/2))m[j][xx]='#';
   if(yy>0&&yy<h-1)for(let i=xx;i<xx+l&&i<w;i++)if(i>=0&&i!==xx+Math.floor(l/2))m[yy][i]='#';
 }
 const ok=()=>{try{require('./casas30').validarSala(m.map(v=>v.join('')));return true}catch{return false}};
 if(!ok())for(const row of m)row.fill('.');
 for(const [nome,x,y] of d.props){
    const i=Math.round(x+w/2),j=Math.round(y+h/2);
    if(m[j]?.[i]!=='.')continue;
    m[j][i]=/bed/.test(nome)?'C':/fire/.test(nome)?'L':/oven|stove/.test(nome)?'F':/shelf|cabinet/.test(nome)?'A':/table|bench/.test(nome)?'M':/chair/.test(nome)?'S':/storage|chest/.test(nome)?'B':'V';
    if(!ok())m[j][i]='.';
 }
 return m.map(v=>v.join('')).join('/');
}
function cidade(){return require('./bairros50.cjs')(planta,pessoas)}
module.exports={catalogos,cidade,col,pessoas};

