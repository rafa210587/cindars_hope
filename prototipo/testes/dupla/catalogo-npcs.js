// Compartilha gestos, encaixes e máscaras com a bancada do herói e Gurd.
globalThis.catalogoNpcs=(s,actors,skin)=>{
 const elenco=Object.fromEntries(actors.map(b=>[b.key,b]));
 for(const key of ['npc_sael','npc_brumdar']){
   const b=elenco[key],kit=Grimorio.kits.get(key);
   if(!kit||b?.views?.length!==8||b.defaults.id!==kit.weapon)throw Error('Vistas ou kit inválidos '+key);
 }
 if(actors.length!==2||!globalThis.casosHabilidades)throw Error('Bancada incompleta');
 return catalogoDupla(s,null,skin,elenco);
};
