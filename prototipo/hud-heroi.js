// Projeção de leitura da ficha. Mesma ordem e limites de PlayerClassInference (Fable 39).
(function(){
'use strict';
const trees=['melee','ranged','magic','survival','crafting'];
const keys=['warrior','hunter','mystic','farmer','bond'];
const titles={
 "colono": ["Colono","Settler"],
 "warrior": ["Lâmina de Cindar","Blade of Cindar"],
 "hunter": ["Olho da Mata","Eye of the Woods"],
 "mystic": ["Tecelão","Weaver"],
 "farmer": ["Mão da Terra","Hand of the Earth"],
 "bond": ["Voz do Vale","Voice of the Valley"],
 "warrior_hunter": ["Lâmina Montesa","Mountain Blade"],
 "warrior_mystic": ["Lâmina Tecelã","Weaver’s Blade"],
 "warrior_farmer": ["Lâmina da Terra","Earthblade"],
 "warrior_bond": ["Lâmina do Vale","Valley Blade"],
 "hunter_warrior": ["Olho de Lâmina","Bladeeye"],
 "hunter_mystic": ["Olho Tecelão","Weaver’s Eye"],
 "hunter_farmer": ["Olho da Terra","Eye of the Earth"],
 "hunter_bond": ["Olho do Vale","Valley Eye"],
 "mystic_warrior": ["Tecelão de Lâmina","Blade Weaver"],
 "mystic_hunter": ["Tecelão Montês","Mountain Weaver"],
 "mystic_farmer": ["Tecelão da Terra","Earth Weaver"],
 "mystic_bond": ["Tecelão do Vale","Valley Weaver"],
 "farmer_warrior": ["Mão de Lâmina","Bladehand"],
 "farmer_hunter": ["Mão Montesa","Mountain Hand"],
 "farmer_mystic": ["Mão Tecelã","Weaver’s Hand"],
 "farmer_bond": ["Mão do Vale","Valley Hand"],
 "bond_warrior": ["Voz de Lâmina","Voice of Blades"],
 "bond_hunter": ["Voz Montesa","Mountain Voice"],
 "bond_mystic": ["Voz Tecelã","Weaver’s Voice"],
 "bond_farmer": ["Voz da Terra","Voice of the Earth"]
};
const treeNames=[['Corpo a corpo','Melee'],['À distância','Ranged'],['Magia','Magic'],['Sobrevivência','Survival'],['Ofício','Crafting']];
const skillData=globalThis.AventuraDados||require('./aventura-dados.js');
const book=globalThis.Grimorio||require('./grimorio.js');
const treeById=new Map(Object.entries(skillData.nodes).map(([id,d])=>[id,trees.indexOf(d.tree)]));
// Uma patente legada e a sua entrada no grimório usam a mesma chave persistida.
for(const d of Object.values(book.catalog))treeById.set(d.storage,d.k);
function infer(ranks){
  const spent=[0,0,0,0,0];
  for(const id in ranks){
    const i=treeById.get(id);
    if(i>=0&&Number.isInteger(ranks[id])&&ranks[id]>0)spent[i]+=ranks[id];
  }
  const total=spent.reduce((a,b)=>a+b,0);
  const [first,second]=[0,1,2,3,4].sort((a,b)=>spent[b]-spent[a]);
  const lead=spent[first],runner=spent[second];
  if(lead<6||lead*5<total*2||lead===runner)return {key:'colono',spent,total};
  const hybrid=runner*10>=lead*7;
  return {key:keys[first]+(hybrid?'_'+keys[second]:''),spent,total,first,second:hybrid?second:null};
}
function xp(s,cap){
  const full=s.level>=100,current=Math.max(0,Math.floor(s.xp));
  return {current,full,remaining:full?0:Math.max(0,cap-current),percent:full?100:Math.min(100,current*100/cap)};
}
function description(profile,tr){
  if(profile.key==='colono')return tr('Uma árvore precisa liderar sozinha com ao menos 6 pontos e 40% do investimento.','One tree must lead outright with at least 6 points and 40% of all points spent.');
  return [profile.first,profile.second].filter(i=>i!=null).map(i=>tr(...treeNames[i])+' · '+profile.spent[i]).join('  /  ');
}
const name=(profile,tr)=>tr(...titles[profile.key]);
const resources=['hp','mana','energy'];
const resourceValue=(s,id)=>Math.max(0,id==='energy'?Math.floor(s[id]):Math.ceil(s[id]));
const paths={
  hp:'M1 3h2V1h4v2h2V1h4v2h2v6h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1z',
  mana:'M7 0h2v3h2v3h2v3h1v4h-2v2H4v-2H2V9h1V6h2V3h2z',
  energy:'M7 0h7l-5 6h5L4 16l2-7H2z',
  rest:'M6 1h4v2H7v5h2v2h5v-1h1v3h-2v2H5v-1H3v-2H1V5h2V3h3z'
};
function glyph(id){
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 16 16');icon.setAttribute('aria-hidden','true');
  icon.innerHTML='<path fill="currentColor" d="'+paths[id]+'"/><path fill="#fff5d1" d="'+({hp:'M3 4h3v2H3z',mana:'M4 9h2v3H4z',energy:'M8 1h3L6 7z',rest:'M12 2h1v2h2v1h-2v2h-1V5h-2V4h2z'})[id]+'"/>';
  return icon;
}
function set(el,value){if(el.textContent!==String(value))el.textContent=value}
function update(s,max,test,tr){
  const get=id=>document.getElementById(id),meters=get('meters'),profile=infer(s.adv.ranks);
  set(get('rank'),tr('Nv. ','Lv. ')+s.level);
  set(get('hero-class'),name(profile,tr));
  const points=s.adv.points;
  set(get('hero-points'),points?'✦ '+points:'');
  const pointsLabel=tr('Pontos de talento ','Talent points ')+points;
  if(get('hero-points').getAttribute('aria-label')!==pointsLabel)get('hero-points').setAttribute('aria-label',pointsLabel);
  get('hero-test').hidden=!test;
  meters.parentElement.classList.toggle('under-fear',s.scene==='cave'&&s.adv.fearUntil>s.adv.clock);
  const rest=Aventura.sleepStatus(s);
  for(const id of [...resources,'rest']){
    let el=get('meter-'+id);
    if(!el){
      el=document.createElement('div');el.className='meter';el.id='meter-'+id;
      const label=document.createElement('span');label.append(glyph(id),document.createElement('span'));
      el.append(label,document.createElement('b'),document.createElement('i'),document.createElement('em'));meters.append(el);
    }
    if(id==='rest'){
      const mins=Math.round(rest.remaining*60);
      const time=Math.floor(mins/60)+'h'+String(mins%60).padStart(2,'0');
      set(el.children[0].lastChild,tr('Energia','Energy'));
      set(el.children[1],mins?time:rest.extra?'−'+rest.reduction+'%':tr('Dormir','Sleep'));
      set(el.children[3],mins?'/ '+rest.limit+'h':rest.extra?tr('recup.','regen'):'');
      el.style.setProperty('--amount',mins/(rest.limit*60)*100+'%');
      el.classList.toggle('low',mins<=120);
      el.title=tr('Tempo até precisar dormir.','Time until bedtime.')+' '+tr('Vigor máximo','Max stamina')+' −'+rest.lost+' · '+tr('Recuperação de vida e mana','Health and mana recovery')+' −'+rest.reduction+'%';
      continue;
    }
    const v=resourceValue(s,id);
    set(el.children[0].lastChild,id==='hp'?tr('Vida','HP'):id==='mana'?'Mana':tr('Vigor','Stamina'));
    if(el.children[1].textContent!==String(v)||el.dataset.max!==String(max[id])){
      set(el.children[1],v);set(el.children[3],'/ '+max[id]);el.dataset.max=max[id];
      el.style.setProperty('--amount',Math.min(100,v*100/max[id])+'%');
      el.classList.toggle('low',v*4<=max[id]);
    }
  }
  const cap=Aventura.nextXp(s.level),p=xp(s,cap),bar=get('hero-xp');
  set(get('xp-now'),p.full?'XP':p.current+' / '+cap+' XP');
  set(get('xp-left'),p.full?tr('Nível máximo','Max level'):tr(p.remaining===1?'Falta ':'Faltam ','')+p.remaining+tr(' XP',' XP to go'));
  if(bar.value!==p.percent)bar.value=p.percent;
}
const api={infer,xp,name,description,update,glyph,resources,resourceValue};
globalThis.HudHeroi=api;if(typeof module!=='undefined')module.exports=api;
})();
