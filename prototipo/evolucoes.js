// A evolução é copiada para o perfil da ativação. Trocas posteriores não alteram golpes em voo.
(function(){
'use strict';
const effects=Object.create(null),options=Object.create(null);
function effect(key,desc,phase,run){effects[key]={desc,[phase]:run}}
const stat=(key,desc,run)=>effect(key,desc,'profile',run);
const castEffect=(key,desc,run)=>effect(key,desc,'cast',run);
const hitEffect=(key,desc,run)=>effect(key,desc,'contact',run);
const scale=(p,k,n)=>p[k]=Math.round(p[k]*n);
stat('power','+12% de potência.',p=>scale(p,'power',1.12));
function enlarge(p,n){
 scale(p,'radius',n);
 scale(p,'normalRadius',n);
}
stat('area','+18% de raio.',p=>enlarge(p,1.18));
stat('fast','Recarga 15% mais curta.',p=>p.cd=Math.round(p.cd*8.5)/10);
stat('thrift','Custo de mana ou vigor 25% menor, mínimo de um quando houver custo.',p=>{
 for(const k of ['energy','mana'])if(p[k]>0)p[k]=Math.max(1,Math.floor(.75*p[k]));
});
stat('ward','+15% de barreira.',p=>scale(p,'heal',1.15));
stat('heal','+15% de cura.',p=>scale(p,'heal',1.15));
stat('repair','Repara 25% mais durabilidade.',p=>scale(p,'repair',1.25));
stat('lasting','Prolonga o benefício em 2 s.',p=>p.seconds+=2);
stat('vow','+4 pontos percentuais de dano durante o juramento.',p=>p.vow+=4);
stat('scout','Revela por mais 8 s.',p=>p.revealSeconds=8);
stat('work','O selo dura mais 20 s.',p=>p.workSeconds=20);
stat('save','O selo economiza mais 10 pontos percentuais de energia.',p=>p.workBonus=.1);
stat('nova','+12% de potência e +10% de raio na explosão.',p=>{scale(p,'power',1.12);enlarge(p,1.1)});
function zoneOf(s,q){return s.adv.rites.zones.find(z=>z.serial===q.serial&&z.id===q.id&&!z.ally)}
castEffect('zone','O campo permanece mais 1,5 s.',(s,q)=>{const z=zoneOf(s,q);if(z)z.until+=1.5});
castEffect('block','O campo intercepta mais um projétil comum.',(s,q)=>{const z=zoneOf(s,q);if(z)z.hits++});
castEffect('summon','A invocação permanece mais 1 s.',s=>s.adv.rites.summons.hero.until++);
castEffect('watch','Intercepta um terceiro projétil comum.',s=>s.adv.rites.summons.hero.hits++);
castEffect('steadfast','Ganha firmeza contra imobilização e atordoamento por 1,5 s na caverna.',s=>s.adv.stableUntil=Math.max(s.adv.stableUntil||0,s.adv.clock+1.5));
castEffect('cleanse','Remove lentidão e enraizamento na caverna.',s=>{s.adv.rootUntil=0;s.adv.chillUntil=0});
castEffect('veil','Prolonga a janela de proteção em 1 s.',(s,q)=>s.adv.rites.buffs[q.id].until++);
castEffect('parry','Amplia a janela de resposta em 0,12 s.',(s,q)=>s.adv.rites.buffs[q.id].until+=.12);
castEffect('escape','Permite voltar à origem por mais 0,7 s.',s=>s.adv.rites.buffs.M16.until+=.7);
castEffect('dodge','Garante ao menos 0,85 s de invulnerabilidade na caverna.',s=>s.adv.grace=Math.max(s.adv.grace||0,s.adv.clock+.85));
hitEffect('posture','O primeiro contato pressiona a postura em mais 45% da potência.',(s,q,api,rites,e)=>api.hitPosture(s.adv,e,q.p.power*.45));
hitEffect('repel','Empurra a primeira presa leve em 1 m.',(s,q,api,rites,e)=>rites.move(s,api,e,q.from,20));
hitEffect('drag','Puxa a primeira presa leve em 1 m.',(s,q,api,rites,e)=>rites.move(s,api,e,q.from,-20));
hitEffect('catch','O primeiro contato retarda a presa por pelo menos 2 s, se ela não resistir.',(s,q,api,rites,e)=>{
 if(!api.resistStatus(s,e))e.slow=Math.max(e.slow||0,s.adv.clock+2);
});
hitEffect('pin','Distrai a primeira presa comum por 0,8 s se ela não resistir.',(s,q,api,rites,e)=>{
 if(!e.boss&&!api.resistStatus(s,e))e.distracted=Math.max(e.distracted||0,s.adv.clock+.8);
});
hitEffect('wet','Molha a primeira presa por 4 s.',(s,q,api,rites,e)=>e.wetUntil=Math.max(e.wetUntil||0,s.adv.clock+4));
hitEffect('tar','Cobre a primeira presa com breu por 4 s para acender com fogo.',(s,q,api,rites,e)=>e.pitchUntil=Math.max(e.pitchUntil||0,s.adv.clock+4));
hitEffect('recover','Ao atingir, recupera 3 de vigor uma vez.',(s,q,api)=>s.energy=Math.min(api.limits(s).energy,s.energy+3));
hitEffect('leech','O primeiro contato cura 2% dos PV máximos.',(s,q,api)=>api.healPlayer(s,Math.ceil(api.limits(s).hp*.02),'drain'));
function arc(status,factor){
 return (s,q,api,rites,e,index,units)=>{
   const other=units.find(o=>o!==e&&o.hp>0&&api.distance(o,e)<64&&api.sight(s,e,o));
   if(other)rites.damage(s,api,q,other,q.p.power*factor,status,e);
 };
}
hitEffect('bleed','Um vizinho da primeira presa sofre sangramento e 20% da potência.',arc('bleed',.2));
hitEffect('toxin','Envenena um vizinho da primeira presa com 20% da potência.',arc('poison',.2));
hitEffect('fork','Salta uma vez a um vizinho da primeira presa com 30% da potência.',arc(null,.3));
hitEffect('inferno','Brasas duram mais 0,8 s. Da primeira presa, espalha fogo a um vizinho.',arc('burn',.1));
effects.inferno.cast=(s,q)=>{const z=zoneOf(s,q);if(z)z.until+=.8};
function pair(id,a,x,b,y){
 options[id]=[[a,x],[b,y]].map(([name,key],i)=>({id:i?'b':'a',name,desc:effects[key].desc,key}));
}
pair('C01','Ponta de lança','posture','Avanço leve','recover');
pair('C03','Travessia de ferro','ward','Pés de granito','steadfast');
pair('C05','Lua de aço','area','Círculo serrilhado','bleed');
pair('C06','Cruz de sangue','bleed','Cruz de guerra','power');
pair('C08','Voz da montanha','area','Provocação inabalável','steadfast');
pair('C10','Bigorna partida','posture','Terremoto','area');
pair('C11','Corrida de ferro','steadfast','Segundo arranque','fast');
pair('C13','Abismo aberto','area','Terra rachada','zone');
pair('C15','Veredito final','power','Golpe de concussão','posture');
pair('C16','Aríete','repel','Desarme','posture');
pair('C18','Fôlego de aço','recover','Duplo gume','power');
pair('C20','Ruptura sísmica','area','Fratura profunda','posture');
pair('C21','Olho do vendaval','drag','Vendaval cortante','power');
pair('C23','Muralha espessa','ward','Muralha móvel','cleanse');
pair('C24','Juramento de conquista','vow','Vigília eterna','lasting');
pair('P1','Fenda continental','area','Basalto partido','posture');
pair('L1','Reflexo de prata','parry','Luar vingador','power');
pair('L2','Brisa ascendente','block','Brisa afiada','power');
pair('L3','Agulha tóxica','toxin','Fio da noite','leech');
pair('L4','Baile sangrento','bleed','Encore de Selen','fast');
pair('D01','Olhar de inverno','catch','Presa encharcada','wet');
pair('D03','Ponta de cerco','posture','Flecha de aço','power');
pair('D05','Penas farpadas','bleed','Tiro econômico','thrift');
pair('D06','Sangue contaminado','toxin','Ponta cruel','power');
pair('D08','Linha de ruptura','posture','Linha de recuo','repel');
pair('D10','Eclipse sangrento','bleed','Lua recorrente','fast');
pair('D11','Laço duradouro','zone','Retirada segura','cleanse');
pair('D13','Grampo de chumbo','posture','Pino incendiável','tar');
pair('D15','Badalada distante','area','Sino de guerra','posture');
pair('D16','Reflexo errante','fork','Flecha da maré','wet');
pair('D18','Sombra faminta','leech','Eclipse denso','catch');
pair('D20','Estrelas gêmeas','fork','Céu aberto','thrift');
pair('D21','Luz perfurante','power','Raio de impacto','repel');
pair('D23','Órbita dupla','block','Lua distante','area');
pair('D24','Lua rubra','bleed','Lua cheia','power');
pair('M01','Fagulha bifurcada','fork','Carvão vivo','power');
pair('M03','Grilhão de gelo','posture','Geada repentina','fast');
pair('M05','Supernova','nova','Inferno Persistente','inferno');
pair('M06','Casca de cristal','ward','Armadura de degelo','cleanse');
pair('M08','Frente polar','repel','Granizo','power');
pair('M10','Arco secundário','fork','Condutor perfeito','thrift');
pair('M11','Lago de peçonha','area','Pântano viscoso','catch');
pair('M13','Círculo de inverno','area','Glifo persistente','zone');
pair('M15','Bênção da nascente','heal','Águas libertadoras','cleanse');
pair('M16','Regresso tardio','escape','Cinzas protetoras','dodge');
pair('M18','Trovão partido','fork','Nuvem de Senya','area');
pair('M20','Poço gravitacional','area','Horizonte imóvel','pin');
pair('M21','Mísseis espelhados','fork','Salva eficiente','thrift');
pair('M23','Bastião de gelo','block','Muralha perene','zone');
pair('M24','Céu em chamas','power','Órbita veloz','fast');
pair('E1','Onda de choque','posture','Maré alta','area');
pair('J1','Mandíbulas de jade','power','Vínculo silvestre','summon');
pair('J2','Vigia incansável','watch','Corrente protetora','summon');
pair('J3','Punhos de pedra','power','Sentinela ancestral','summon');
pair('J4','Caçada prolongada','summon','Presas da penumbra','power');
pair('N1','Toque vampírico','leech','Toque paralisante','catch');
pair('N2','Dentes de osso','posture','Ossos malditos','toxin');
pair('N3','Contágio precoce','toxin','Delírio','pin');
pair('N4','Cinzas compactas','power','Servo fiel','summon');
pair('N5','Dízimo rubro','leech','Dívida maldita','catch');
pair('N6','Névoa rasteira','area','Bruma eterna','zone');
pair('N7','Ocaso prolongado','zone','Sombra frugal','thrift');
pair('A1','Sentença luminosa','power','Selo perpétuo','veil');
pair('A2','Bruma fria','cleanse','Véu duradouro','veil');
pair('A3','Espelho lunar','power','Prisma suspenso','veil');
pair('A4','Trégua extensa','area','Refúgio duradouro','zone');
pair('A5','Aurora radiante','heal','Nascer antecipado','fast');
pair('S01','Olhar de águia','scout','Instinto de fuga','cleanse');
pair('S03','Pólen dormente','zone','Esporos tóxicos','toxin');
pair('S05','Cataplasma de mel','heal','Bandagem reforçada','steadfast');
pair('S06','Retirada longa','lasting','Marcha livre','cleanse');
pair('S08','Espinhos venenosos','toxin','Raízes de breu','tar');
pair('S10','Acampamento fortificado','ward','Acampamento leve','thrift');
pair('S11','Noite prolongada','lasting','Miragem estável','zone');
pair('S13','Seiva medicinal','heal','Unguento de menta','cleanse');
pair('S15','Farol distante','scout','Sinal de resiliência','steadfast');
pair('S16','Cordão dourado','heal','Laço resistente','lasting');
pair('S18','Pulso de vida','heal','Fuga da morte','dodge');
pair('S20','Bosque fechado','area','Espinhos perenes','zone');
pair('S21','Primeira luz','fast','Luz restauradora','heal');
pair('S23','Vendaval protetor','block','Horizonte amplo','area');
pair('S24','Asas do resgate','lasting','Abrigo das asas','ward');
pair('O01','Rebite duplo','repair','Chapa protetora','ward');
pair('O03','Pavio curto','fast','Carga ampliada','area');
pair('O05','Chuva de orvalho','area','Poça persistente','zone');
pair('O06','Têmpera precisa','repair','Estouro de forja','power');
pair('O08','Cabo farpado','bleed','Grampo esmagador','posture');
pair('O10','Ferro dobrado','repair','Aço defensivo','ward');
pair('O11','Breu abundante','area','Piche tóxico','toxin');
pair('O13','Estaca de cobre','area','Estaca pluvial','wet');
pair('O15','Marca duradoura','work','Método preciso','save');
pair('O16','Malha dupla','ward','Tela aterrada','steadfast');
pair('O18','Contrapeso','posture','Engrenagem veloz','fast');
pair('O20','Salva pesada','power','Gatilho sincronizado','fast');
pair('O21','Minas corrosivas','toxin','Minas adesivas','catch');
pair('O23','Bobina bifurcada','fork','Contato úmido','wet');
pair('O24','Forja incansável','lasting','Aço solar','vow');

function apply(s,d,p){
 if(p.rank!==3)return p;
 const id=s.adv.evolutions?.[d.id];
 const choice=options[d.id]?.find(row=>row.id===id);
 if(choice){
   p.evolution=id;
   effects[choice.key].profile?.(p);
 }
 return p;
}
function selected(q){
 if(q.ally||q.rank!==3||!q.p.evolution)return;
 const row=options[q.id]?.find(o=>o.id===q.p.evolution);
 return row&&effects[row.key];
}
function cast(s,q,api,rites){
 selected(q)?.cast?.(s,q,api,rites);
}
function contact(s,q,api,rites,e,index,units,point){
 if(q.evolutionTriggered)return;
 const fn=selected(q)?.contact;
 if(!fn)return;
 q.evolutionTriggered=true;
 fn(s,q,api,rites,e,index,units,point);
}
const runtime={options,apply,cast,contact};
globalThis.Evolucoes=runtime;
if(typeof module!=='undefined')module.exports=runtime;
})();
