// Compila as referências de arte sem alterar sprites, fichas ou saves.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'prototipo/evidencia/refino-13/previas');
fs.mkdirSync(path.join(out,'originais'),{recursive:true});
require('../aventura-dados.js');require('../criaturas-fichas.js');
const scale=require('../escala-criaturas.js');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r','');
const docs={
  guia:'docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md',
  visual:'docs/design/art/CAVE_MONSTER_VISUAL_SPRITE_DIRECTION.md',
  livro:'docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md',
  expansao:'.specs/implementados/spec_fable_80_bestiary_expansion_40_creatures_vaalara.md',
  ataques:'docs/design/gameplay/enemies/ENEMY_ATTACK_CATALOG_DIRECTION_v1.0.md'
};
const lines=Object.fromEntries(Object.entries(docs).map(([k,v])=>[k,read(v).split('\n')]));
const code='Assets/_Game/Scripts/Combat/Bestiary/',notes={};
for(const file of fs.readdirSync(path.join(root,code)).filter(f=>/^CanonicalBestiaryCatalog\.Band.*cs$/.test(f))){
  let id;
  for(const line of read(code+file).split('\n')){
    id=line.match(/EnemyId = "([^"]+)"/)?.[1]||id;
    const note=line.match(/Notes = "(.+)"/);
    if(note&&id)notes[id]=note[1];
  }
}
const focus=['enemy_ninrorin_void_knight','enemy_veilkin_voidknight','enemy_cold_cult_acolyte','enemy_corrupted_orc_champion'];
function clean(t){return t.replace(/\*\*|`/g,'').trim();}
function extract(id){
  const e=AventuraDados.enemies[id],refs=[],token=new RegExp('\\b'+id+'\\b');
  let title=e.name,art='',lore='',attack='';
  for(const [k,a] of Object.entries(lines)){
    const i=a.findIndex(s=>token.test(s)&&(k==='ataques'?s.startsWith('| '):k==='guia'||k==='livro'?s.startsWith('### '):s.trim().startsWith(id+' ')));
    if(i<0)continue;
    refs.push(docs[k]+'#L'+(i+1));
    let j=i+1;
    if(k==='ataques'){
      attack=clean(a[i].split('|').slice(2,4).join(' · '));continue;
    }
    while(j<a.length&&!/^#|^---|^```|^\s*(enemy_|boss_)/.test(a[j])&&(k==='guia'||k==='livro'||a[j].trim()))j++;
    const text=clean(a.slice(i+1,j).join('\n'));
    if(k==='guia'){
      title=a[i].split(' (')[0].slice(4);
      art=text.replace(/^Descrição:\s*/,'').split('\n\nAnima')[0];
    }
    if(k==='visual'){
      title=a[i].split(' — ')[1]||title;
      if(!art)art=text;else if(text.includes('Leitura:'))art+='\n'+text.slice(text.indexOf('Leitura:'));
    }
    if(k==='livro')lore=text.replace(/\n(?!\w+:)/g,' ').split('Drops:')[0].trim();
    if(k==='expansao')lore=clean(a[i].split(' — ').slice(2).join(' — ')+' '+text).replace(/\s+/g,' ');
  }
  const png=e.sprite&&fs.readFileSync(path.resolve(__dirname,'..',e.sprite));
  const original=!!png&&png.toString('ascii',1,4)==='PNG';
  if(original)fs.writeFileSync(path.join(out,'originais',id+'.png'),png);
  return {id,title,art,lore,attack,note:notes[id]||'',refs,original,height:scale.altura(id),band:e.band,size:e.size?.replace('size_','')};
}
const cards=[...new Set([...focus,...Object.keys(FichasCriaturas).sort()])].map(extract);
for(const field of ['art','lore','attack','note','original'])console.log(field,cards.filter(x=>x[field]).length);
console.log('sem ficha',cards.filter(x=>!x.art&&!x.lore).map(x=>x.id));
for(const k of ['art','lore'])console.log(k,Math.max(...cards.map(x=>x[k].length)));
fs.writeFileSync(path.join(out,'dados.js'),'window.fichasVisuais='+JSON.stringify(cards,null,1)+';\n');
