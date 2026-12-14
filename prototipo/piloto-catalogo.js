// Fichas de estudo. Não registram novos IDs no inventário nem alteram o save.
const Mostruario=(()=>{
  const weapons={},armor={},cape={},neck={},shield={};
  const metals={iron:'Ferro',steel:'Aço',silver:'Prata',mithril:'Mithril',blackstone:'Pedra negra',meteoric:'Meteorito',bromecian:'Bromécia',wood:'Madeira',oak:'Carvalho',copper:'Cobre',basic:'Simples',apprentice:'Aprendiz',fire:'Fogo',frost:'Gelo',simple:'Simples'};
  function group(family,name,materials,proposed=false){
    for(const mat of materials.split(' ')){
      const id='weapon_'+family+'_'+mat;
      const great=id==='weapon_sword_blackstone',dual=family==='dagger';
      const two=great||dual||['bow','crossbow','axe','hammer'].includes(family)||(['staff','spear'].includes(family)&&!['oak','wood'].includes(mat));
      const title=great?'Espada grande':dual?'Adagas duplas':family==='axe'?'Machado grande':name;
      weapons[id]={name:title+' · '+metals[mat],family,mat,proposed,two,great,dual};
    }
  }
  group('sword','Espada','iron steel silver mithril blackstone meteoric');
  group('dagger','Adaga','copper steel mithril');
  group('axe','Machado','iron steel blackstone');
  group('bow','Arco','wood basic steel meteoric');
  group('spear','Lança','wood iron steel bromecian');
  group('hammer','Martelo','iron steel bromecian');
  group('staff','Cajado','apprentice oak meteoric');
  group('wand','Varinha','simple fire frost');
  group('crossbow','Besta','wood steel mithril meteoric',true);
  group('flail','Mangual','iron steel blackstone',true);
  group('mace','Maça','copper steel bromecian meteoric',true);
  function suit(family,styles,names){
    names.forEach((label,i)=>{
      const [key,name]=label.split('|');
      armor['item_armor_'+family+'_'+key]={name,style:styles,variant:i,proposed:key.startsWith('study')};
    });
  }
  suit('light','leather',['leather|Couro','studded|Couro cravejado','mithril|Malha de mithril','study1|Couro de patrulha','study2|Gibão do bosque']);
  suit('medium','mail',['iron|Cota de ferro','steel|Cota de aço','bromecian|Cota bromeciana','study1|Brigandina do cais','study2|Escamas do vale']);
  suit('heavy','steel',['steel|Placas de aço','blackstone|Placas de pedra negra','study1|Guarda solar','study2|Bastião glacial']);
  suit('robe','robe',['arcane|Túnica arcana','meteoric|Túnica meteórica','study1|Manto da alvorada','study2|Veste do eclipse']);
  const cloaks=[
    ['Brasa','Resistência ao fogo','#bd3931'],['Geada','Resistência ao gelo','#4cbcc7'],
    ['Tempestade','Recuperação de esquiva','#7654b6'],['Hera','Resistência a veneno','#4b9960'],
    ['Viajante','Velocidade fora de combate','#bc8236'],['Vigília','Regeneração de vigor','#2d66ae'],
    ['Lua nova','Regeneração de mana','#ab5891'],['Sentinela','Defesa ao bloquear','#a9b5c1']
  ];
  cloaks.forEach(([name,effect,color],i)=>cape['cape_'+i]={name:'Capa · '+name,effect,color,proposed:true});
  ['Anya','Kanthor','Nyx','Senya','Maré','Aurora'].forEach((name,i)=>{
    neck['item_acc_amulet_'+name.toLowerCase()]={name:'Amuleto · '+name,proposed:i>=4,color:cloaks[i][2],effect:['Cura recebida','Dano crítico','Mana máxima','Vida máxima','Vigor máximo','Resistência elemental'][i]};
  });
  shield.item_shield_round_iron={name:'Escudo redondo'};
  shield.item_shield_tower_steel={name:'Escudo de torre'};
  const slots={weapons,armor,shield,cape,neck};
  const upgrades=new Map();
  // A afinidade ocupa um encaixe. As outras propriedades podem coexistir.
  const elementCost={none:0,fire:2,frost:3,storm:4,venom:2};
  const mods={
    focus:[1,'Precisão','+3% de crítico','+3% de resistência a críticos'],
    swift:[2,'Agilidade','+12% de velocidade de ataque','+5% de recuperação de vigor'],
    leech:[3,'Sifão','Recupera 3% do dano em vida','+6% de cura recebida'],
    echo:[4,'Eco','Rastro espectral e réplica a 25%','+10% de absorção ao bloquear']
  };
  function read(id){return upgrades.get(id)||{rank:0,element:'none'}}
  const cost=({rank,element,runes=[]})=>rank+elementCost[element]+runes.reduce((n,k)=>n+mods[k][0],0);
  function set(id,rank,element,runes=[]){
    if(!Object.values(slots).some(items=>Object.hasOwn(items,id))||
      !Number.isInteger(rank)||rank<0||!Object.hasOwn(elementCost,element)||
      !Array.isArray(runes)||new Set(runes).size!==runes.length||
      !runes.every(k=>typeof k==='string'&&Object.hasOwn(mods,k)))return false;
    const next={rank,element};
    if(runes.length)next.runes=Object.freeze([...runes]);
    if(cost(next)>10)return false;
    upgrades.set(id,Object.freeze(next));return true;
  }
  return {slots,read,cost,set,mods,elementCost};
})();
if(typeof module!=='undefined')module.exports=Mostruario;
