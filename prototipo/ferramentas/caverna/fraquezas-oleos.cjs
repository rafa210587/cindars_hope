'use strict';
// Extrai apenas as fraquezas que os quatro óleos do protótipo podem explorar.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),enemies=path.join(root,'Assets/_Game/Data/Enemies');
const types={1:'fire',2:'frost',3:'poison',4:'shock'};

// Exceções declaradas em Notes das fichas. Uma fraqueza que exige fase ou
// reação específica permanece com a mecânica do encontro em aventura.js.
const additions={
  fire:['abyssal_lurker','bandit_scavenger','cave_mite_queen','cave_stalker_cat','corrupted_vine_horror','frost_wisp','frostbound_revenant','frostshard_wisp','fungal_patriarch','fungal_spreader','fungal_tyrant_sprout','glacier_tick','glimmer_centipede','gloom_moth','grimfang_packleader','hoardmaw','mushroom_puffball','mycelial_warden','rime_stalker','rimelock_colossus','rotcap_cluster','spore_amalgam','spore_crawler','undead_lich_acolyte','undead_shambler','veilkin_iceblade','veilkin_skirmisher','verdant_mite'],
  frost:['bandit_scavenger','cindershard_wyrm','draconic_wyrmling','ember_hound','ember_scorpion','magma_slug','orc_berserker','orc_grunt','sulfur_wyrmling','veilkin_pyromancer'],
  shock:['bandit_scavenger','boss_vel_karaum','construct_sentry','cracked_golem_shard','earth_elemental_greater','earth_elemental_minor','forge_tyrant_vask','gnome_tinkerer','gravedelver_artificer_lord','gravedelver_crossbowman','rune_sentry_mk2','runic_warbeast','silence_warden','steam_golem_proto'],
  poison:['bandit_scavenger','burrow_matron','rot_beetle']
};
const exclusive=['sealed_observer','reality_render','dread_chorister','veilkin_voidknight'];
const exclusions={
  fire:['ember_hound','cindershard_wyrm'],
  frost:['frost_wisp','rime_stalker','rimelock_colossus','draconic_elder'],
  shock:[],poison:[]
};
function elementProfiles(){
  const folder=path.join(enemies,'VulnerabilityProfiles'),out=new Map();
  for(const name of fs.readdirSync(folder).filter(name=>/^vulnmatrix_.+\.asset$/.test(name))){
    const yaml=fs.readFileSync(path.join(folder,name),'utf8');
    const entries=yaml.split('  ElementMultipliers:')[1].split('  MaterialMultipliers:')[0];
    const tags=[];
    for(const match of entries.matchAll(/DamageType: (\d+)\s+Multiplier: ([\d.]+)/g)){
      const element=types[Number(match[1])];if(element&&Number(match[2])>1)tags.push(element);
    }
    out.set(path.basename(name,'.asset'),tags);
  }
  return out;
}
function collect(ids){
  const profiles=elementProfiles(),byOil=new Map(Object.values(types).map(tag=>[tag,new Set()])),known=new Set(ids);
  for(const id of ids){
    const asset=[enemies,path.join(enemies,'Canonical'),path.join(enemies,'Roster')].map(dir=>path.join(dir,id+'.asset')).find(fs.existsSync);
    if(!asset)throw Error('Ficha ausente para '+id);
    const matrix=/^  VulnerabilityMatrixProfileId: *([^\r\n]*)/m.exec(fs.readFileSync(asset,'utf8'))?.[1].trim();
    if(matrix&&!profiles.has(matrix))throw Error('Perfil desconhecido '+matrix);
    for(const oil of profiles.get(matrix)||[])byOil.get(oil).add(id);
  }
  const stableId=name=>name.startsWith('boss_')?name:'enemy_'+name;
  for(const [oil,members] of byOil){
    for(const name of additions[oil]){
      const id=stableId(name);if(!known.has(id))throw Error('Exceção sem ficha '+id);members.add(id);
    }
    for(const name of [...exclusive,...exclusions[oil]])members.delete(stableId(name));
  }
  return Object.fromEntries([...byOil].map(([oil,members])=>[oil,[...members].sort()]));
}
if(require.main===module){
  const p=path.join(root,'prototipo/aventura-dados.js'),D=require(p),expected=collect(Object.keys(D.enemies));
  if(process.argv.includes('--gravar')){
    const s=fs.readFileSync(p,'utf8'),start='    // BEGIN oilVulnerabilities',end='    // END oilVulnerabilities';
    const lines=[start,'    oilVulnerabilities: {'];
    for(const [oil,ids] of Object.entries(expected))lines.push('      '+oil+': '+JSON.stringify(ids)+',');
    lines.push('    },',end);
    const before=s.indexOf(start),after=s.indexOf(end);
    if(before<0||after<before)throw Error('Marcadores ausentes no catálogo.');
    fs.writeFileSync(p,s.slice(0,before)+lines.join('\n')+s.slice(after+end.length));
  }else require('node:assert/strict').deepEqual(D.oilVulnerabilities,expected);
  console.log(Object.fromEntries(Object.entries(expected).map(([k,v])=>[k,v.length])));
}
module.exports={collect};
