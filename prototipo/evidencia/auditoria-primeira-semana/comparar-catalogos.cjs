// Executar com Node a partir da raiz. Compara declarações literais, sem carregar a Unity.
const fs = require('node:fs');
const web = require(process.cwd()+'/prototipo/aldeia-dados.js');
const read = name => fs.readFileSync('Assets/_Game/Scripts/'+name+'.cs','utf8');
const day = (season,d) => ['Primavera','Verao','Outono','Inverno'].indexOf(season)*28+Number(d);
const birthdays = Object.fromEntries([...read('NPC/Social/NpcBirthdayTable').matchAll(/new Birthday\("(\w+)",\s*Season\.(\w+),\s*(\d+)/g)].map(([,id,s,d])=>[id,day(s,d)]));
const festivals = Object.fromEntries([...read('World/Events/WorldEventDefinitions').matchAll(/new FestivalDefinition \{ FestivalId = "(\w+)",\s*Season = Season\.(\w+),\s*DayInSeason = (\d+),.*?SpecialDishId = "(\w+)",\s*GiftItemId = "(\w+)"/g)].map(([,id,s,d,dish,gift])=>[id,[day(s,d),dish,gift]]));
const quests = Object.fromEntries([...read('Quests/NpcChains/NpcQuestChainCatalog').matchAll(/(?:Step2Extra|Step|FinalExtra|Final)\(\s*"(\w+)",\s*"(\w+)",\s*(\d+),\s*(\d+),\s*NpcChainObjectiveKind\.(\w+),\s*"(\w+)",\s*(\d+),\s*(\d+),\s*(\d+)/g)].map(([,npc,id,step,level,kind,target,qty,gold,xp])=>[id,[npc,+step,+level,kind,target,+qty,+gold,+xp]]));
function compare(a,b) {
  if (!Object.keys(a).length || !Object.keys(b).length) throw new Error('Catálogo vazio ou formato não reconhecido');
  const ids = [...new Set([...Object.keys(a),...Object.keys(b)])];
  const differences = ids.filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).map(id=>({id,web:a[id],unity:b[id]}));
  return {web:Object.keys(a).length,unity:Object.keys(b).length,equal:ids.length-differences.length,differences};
}
const webFestivals = Object.fromEntries(Object.entries(web.festivals).map(([d,f])=>[f.id,[+d,f.dish,f.gift]]));
const webQuests = Object.fromEntries(web.chains.map(q=>[q.id,[q.npc,q.step,q.level,q.kind,q.target,q.qty,q.gold,q.xp]]));
console.log(JSON.stringify({
  birthdays:compare(web.birthdays,birthdays),
  festivals:compare(webFestivals,festivals),
  quests:compare(webQuests,quests),
  firstWeek:Object.entries(web.birthdays).filter(([,d])=>d<=7)
}, null, 2));
