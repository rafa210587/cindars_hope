'use strict';
const fs=require('node:fs'),path=require('node:path'),A=require('../aventura'),D=require('../aventura-dados');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r23/duelos');
const base=JSON.parse(fs.readFileSync(path.join(dir,'maga-fogo-preparada.json'),'utf8'));
const rows=[];
for(const level of [1,64])for(const gear of ['weapon_staff_apprentice','weapon_staff_meteoric','weapon_bow_meteoric','weapon_sword_steel']){
  const s=JSON.parse(JSON.stringify(base));s.level=level;s.adv.right=gear;s.adv.durability[gear]=70;
  const stats=A.stats(s),values=Object.fromEntries(stats.map(r=>[r.id,r.value]));
  rows.push({level,gear,catalogDamage:D.weapons[gear].damage,lightDamage:values.lightDamage,heavyDamage:values.heavyDamage,spell:s.adv.spell,spellDamage:values.spellDamage,spellMana:values.spellMana});
}
fs.writeFileSync(path.join(dir,'ficha-magia-e-nivel.json'),JSON.stringify(rows,null,2));console.table(rows);
