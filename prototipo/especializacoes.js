// Efeitos do herói. O perfil congela a escola escolhida no início da ação.
(()=>{
'use strict';
const specialties={};
function school(key,...items){
 specialties[key]=items.map(([id,name,desc])=>({id,name,desc}));
}
school('heavy',
 ['paladin','Paladino de Kanthor','+15% de barreira pesada. Bloquear prepara por 4 s um golpe pesado com +25% de dano.'],
 ['blood','Cavaleiro de Sangue','Acima de 40% dos PV, técnicas pesadas ofensivas gastam 2% dos PV máximos por +20% de dano. Nunca mata.'],
 ['rage','Berserker de Kaand','Até +30% de dano pesado conforme perde vida. Abaixo de metade dos PV, gasta 15% menos vigor nas técnicas pesadas.']);
school('light',
 ['duelist','Duelista','Riposta e Arrancada revidam com +30% de potência e gastam 20% menos vigor. Aparar ou bloquear com precisão fortalece em 35% a próxima técnica leve por 4 s. Golpes leves contra um alvo em preparação causam +20% de dano nas técnicas ofensivas.'],
 ['assassin','Assassino de Nyx','+15% de dano leve contra presas marcadas pela sombra, distraídas ou sangrando. +30% em vez disso abaixo de 30% dos PV.'],
 ['dancer','Dançarino de Lâminas','Alterne técnicas leves ofensivas em até 3 s para acumular até três passos de +6% de dano e +5% de alcance em área por passo.']);
school('ranged',
 ['hunter','Caçador de Tandra','Técnicas de arco causam +22% de dano contra a presa marcada.'],
 ['sniper','Atirador Solar','+25% de dano nas técnicas de arco a partir de 5 m. Abaixo disso, +10% contra alvos isolados.'],
 ['moon','Arqueiro Lunar','+12% de área nas chuvas de flechas e +22% de dano a partir do segundo alvo distinto de cada técnica de arco.']);
school('evocation',
 ['pyro','Piromante','Fogo causa +18% contra presas em chamas. Uma vez por conjuração, espalha uma fagulha para um vizinho.'],
 ['ice','Mago Glacial','Gelo marca por 5 s. Novo acerto de gelo ou água estilhaça a marca com +35% de dano e abalo de postura.'],
 ['storm','Senhor das Tempestades','Eletricidade causa +18% contra molhados. A primeira descarga válida recupera até 2 de mana.']);
school('conjuration',
 ['pack','Mestre das Feras','Invocações de Conjuração duram mais 2 s. Uma ordem aumenta o dano da criatura em 20%.'],
 ['blade','Espadachim Arcano','Armas corpo a corpo transferem 55% da força da arma para Conjuração. O encanto dura 5 s. O próximo ataque básico corpo a corpo causa dano adicional igual a 65% da potência da técnica e recupera 4 de mana.'],
 ['rift','Tecelão de Fendas','Vórtice e Muralha têm +15% de área. Após Passagem de Cinza ou Vórtice, a próxima Conjuração ofensiva em 4 s tem +20% de potência.']);
school('necromancy',
 ['legion','Mestre dos Mortos','Ao gastar ecos, até três sombras repetem um ataque após 0,6 s com 35% de potência cada. O servo dura mais 2 s.'],
 ['reaper','Ceifador do Véu','Ao gastar ecos, recupera 3% dos PV perdidos por eco. Toque do Véu causa +20% contra envenenados.'],
 ['plague','Arauto da Peste','Poça e Névoa têm +15% de área. Necromancia causa +15% contra envenenados.']);
school('abjuration',
 ['priest','Sacerdote de Anya','Sopro e Alvorada ganham 12% de cura. Metade da cura excedente vira barreira, até 15% dos PV máximos.'],
 ['monk','Monge de Selen','Após esquiva perfeita, a próxima Abjuração em 5 s custa metade da mana. Selo e Prisma ganham 25% de potência.'],
 ['bastion','Bastião da Fonte','+18% na Guarda Elemental e +20% de área no Círculo. Dentro do círculo, reduz dano em 35% em vez de 25%.']);
school('survival',
 ['druid','Druida de Thandra','Bosque e Raízes ganham 15% de área. Com invocação ativa, ambas ganham +25% de potência. Ao atingir uma presa, a invocação ativa do herói a persegue e ganha 15% de potência por 4 s.'],
 ['medic','Médico de Campo','+15% de cura nas técnicas de Sobrevivência e +30% em vez disso abaixo de 40% dos PV. Acima de 60% dos PV, Bosque de Espinhos ganha +35% de potência.'],
 ['warden','Sentinela do Bosque','Campo Seguro concede +20% de barreira. Espinhos e Vendaval causam +40% contra alvos lentos ou distraídos.']);
school('crafting',
 ['siege','Engenheiro de Cerco','Bombas, bateria e minas ganham +12% de raio e +35% de dano na metade central do raio.'],
 ['alchemist','Alquimista','Orvalho, Breu e Estaca ganham +20% de área e custam 20% menos vigor. Reações preparadas com Breu, Orvalho ou Estaca causam +45% de dano e recuperam 4% dos PV máximos uma vez por lançamento.'],
 ['smith','Ferreiro de Thoren','+25% de reparo. Ao reparar a arma em combate, recupera 5% dos PV máximos. Por 8 s, engenhos causam +20% de dano e o próximo ataque básico ganha +55% de dano.']);
const affinities={
 hammer:{strength:1},axe:{strength:.85,constitution:.15},great:{strength:.65,dexterity:.35},
 sword:{dexterity:.65,strength:.35},dagger:{dexterity:1},bow:{dexterity:.9,strength:.1},
 staff:{intelligence:.8,willpower:.2},wand:{intelligence:1}
};
function affinity(id){
 return affinities[id==='weapon_sword_blackstone'?'great':id?.split('_')[1]];
}
const weighted=(a,weights)=>Object.entries(weights).reduce((n,[key,v])=>n+(a.attributes?.[key]||0)*v,0);
function scale(p,key,mul){p[key]=Math.max(1,Math.round(p[key]*mul))}
function adjust(s,d,p,spec,api){
 if(!spec)return;
 p.spec=spec;
 const a=s.adv,id=d.id,t=a.rites||{},life=api.limits?Math.min(1,s.hp/api.limits(s).hp):1;
 const area=f=>{p.radius*=f;p.normalRadius*=f};
 switch(spec){
 case 'paladin':
   scale(p,'heal',1.15);
   if(d.damage&&t.holy>a.clock){scale(p,'power',1.25);p.consume='holy'}break;
 case 'blood':
   if(d.damage&&life>.4&&api.limits){p.bloodCost=Math.min(s.hp-1,Math.ceil(api.limits(s).hp*.02));if(p.bloodCost>0)scale(p,'power',1.2)}break;
 case 'rage':scale(p,'power',1+.30*(1-life));if(life<.5)scale(p,'energy',.85);break;
 case 'duelist':
   if(['L1','C11'].includes(id)){scale(p,'power',1.3);scale(p,'energy',.8)}
   else if(d.damage&&t.riposte>a.clock){scale(p,'power',1.35);p.consume='riposte'}break;
 case 'dancer':
   if(d.damage){
     p.steps=t.dance?.until>a.clock&&t.dance.id!==id?Math.min(3,t.dance.steps+1):0;
     area(1+.05*p.steps);scale(p,'power',1+.06*p.steps);
   }break;
 case 'moon':if(id==='D10')area(1.12);break;
 case 'rift':
   if(['M20','M23'].includes(id))area(1.15);
   if(d.damage&&t.rift>a.clock){scale(p,'power',1.2);p.consume='rift'}break;
 case 'plague':if(['M11','N6'].includes(id))area(1.15);break;
 case 'priest':if(['M15','A5'].includes(id))scale(p,'heal',1.12);break;
 case 'monk':
   if(t.moonstep>a.clock){scale(p,'mana',.5);p.consume='moonstep'}
   if(['A1','A3'].includes(id))scale(p,'power',1.25);break;
 case 'bastion':if(id==='M06')scale(p,'heal',1.18);if(id==='A4')area(1.2);break;
 case 'druid':if(['S20','S08'].includes(id)){area(1.15);if(t.summons?.hero)scale(p,'power',1.25)}break;
 case 'medic':if(id==='S20'&&life>.6)scale(p,'power',1.35);if(['S05','S13','S16','S18','S21'].includes(id))scale(p,'heal',life<.4?1.3:1.15);break;
 case 'warden':if(id==='S10')scale(p,'heal',1.2);break;
 case 'siege':if(['O03','O20','O21'].includes(id))area(1.12);break;
 case 'alchemist':if(['O05','O11','O13'].includes(id)){area(1.2);scale(p,'energy',.8)}break;
 case 'smith':
   scale(p,'repair',1.25);
   if(t.forgedUntil>a.clock&&['O18','O20','O21'].includes(id))scale(p,'power',1.2);
   break;
 }
}
function cast(s,q,api){
 const a=s.adv,t=a.rites,{p,id}=q;
 if(p.consume)delete t[p.consume];
 if(p.bloodCost>0)s.hp=Math.max(1,s.hp-p.bloodCost);
 if(p.steps!=null)t.dance={id,steps:p.steps,until:a.clock+3};
 switch(p.spec){
 case 'pack':if(t.summons.hero?.id===id)t.summons.hero.until+=2;break;
 case 'blade':t.blade={until:a.clock+5,power:p.power};break;
 case 'rift':if(['M16','M20'].includes(id))t.rift=a.clock+4;break;
 case 'legion':
   if(id==='N4'&&t.summons.hero?.id===id)t.summons.hero.until+=2;
   if(q.ecos)t.shades={at:a.clock+.6,x:q.x,y:q.y,power:p.power,n:q.ecos,id,rank:q.rank,serial:q.serial};break;
 case 'reaper':if(q.ecos)api.healPlayer(s,Math.ceil((api.limits(s).hp-s.hp)*.03*q.ecos),'drain');break;
 }
}
function contact(s,q,api,rites,e,units,point,reaction){
 const {p,id}=q,a=s.adv,t=a.rites;
 if(reaction&&((e.brew>a.clock&&['M01','M05','M24','O03'].includes(id))||
    (e.infused>a.clock&&['M10','M18','O23'].includes(id)))){
   if(e.brew>a.clock&&['M01','M05','M24','O03'].includes(id))delete e.brew;
   else delete e.infused;
   if(!q.distilled){
     q.distilled=true;
     api.healPlayer(s,Math.ceil(api.limits(s).hp*.04),'alchemy');
   }
   return 1.45;
 }
 switch(p.spec){
 case 'duelist':return e.pending?1.2:1;
 case 'assassin':return e.hp<e.maxHp*.3?1.3:e.shadowUntil>a.clock||e.distracted>a.clock||e.periodic?.status_bleed?1.15:1;
 case 'hunter':return e.markedUntil>a.clock?1.22:1;
 case 'sniper':return api.distance(q.from,e)>=100?1.25:units.some(o=>o!==e&&api.distance(o,e)<65)?1:1.1;
 case 'moon':q.firstPrey??=e.id;return q.firstPrey===e.id?1:1.22;
 case 'pyro':
   if(['M01','M05','M24'].includes(id)&&e.periodic?.status_burn){
     const other=!q.flare&&units.find(o=>o.hp>0&&o!==e&&api.distance(o,e)<85&&api.sight(s,e,o));
     if(other){q.flare=true;rites.damage(s,api,q,other,p.power*.25,'burn',e)}
     return 1.18;
   }break;
 case 'ice':
   if(['M03','M08','E1'].includes(id)){
     if(e.iceMark>a.clock){delete e.iceMark;api.hitPosture(a,e,p.power*.65);return 1.35}
     if(id!=='E1')e.iceMark=a.clock+5;
   }break;
 case 'storm':if(['M10','M18'].includes(id)&&e.wetUntil>a.clock)return 1.18;break;
 case 'reaper':if(id==='N1'&&e.periodic?.status_poison)return 1.2;break;
 case 'plague':if(e.periodic?.status_poison)return 1.15;break;
 case 'druid':
   if(['S08','S20'].includes(id)&&t.summons.hero&&!q.guided){
     q.guided=true;t.summons.hero.target=e.id;t.summons.hero.hunt=a.clock+4;
   }break;
 case 'warden':if(['S20','S23'].includes(id)&&(e.slow>a.clock||e.distracted>a.clock))return 1.40;break;
 case 'siege':if(['O03','O20','O21'].includes(id)&&api.distance(point,e)<=p.radius*.5)return 1.35;break;
 case 'alchemist':
   if(id==='O11')e.brew=a.clock+[0,6,8,10][q.rank];
   if(id==='O13'||id==='O05')e.infused=a.clock+(id==='O05'?3+q.rank:[0,8,10,13][q.rank]);break;
 }
 return 1;
}
const api={specialties,affinity,weighted,adjust,cast,contact};
globalThis.Especializacoes=api;
if(typeof module!=='undefined')module.exports=api;
})();
