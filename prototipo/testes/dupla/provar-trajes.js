(()=>{
 const el=id=>document.getElementById(id),change=(id,value)=>{el(id).value=value;el(id).onchange()};
 const check=(ok,id)=>{if(!ok)throw Error('Ficha '+id)};
 Companhia.pause();
 check(el('resident').value==='npc_sael','inicial');
 const paint=Oficina.paint;
 let drawn,count=0;
 Oficina.paint=function(c,b,o,...args){drawn=o;return paint.call(this,c,b,o,...args)};
 try{
   for(const kit of GrimorioDados.kits){
     const key='npc_'+kit.key;
     change('resident',key);
     check(drawn.rigKey===key&&drawn.id===kit.weapon,key);
     for(const mode of ['walk','idle']){
       change('mode',mode);
       el('time').value='13';el('time').oninput();
       change('id','weapon_sword_steel');change('shield','item_shield_round_iron');
       check(drawn.shield,key+' escudo');
       change('armor','item_armor_heavy_blackstone');
       check(drawn.suit===Mostruario.slots.armor.item_armor_heavy_blackstone.style,key+' traje');
       change('id','weapon_sword_blackstone');
       check(el('shield').disabled&&!drawn.shield&&el('time').value==='13',key+' espadão');
       el('reset').click();check(drawn.id===kit.weapon&&el('time').value==='13',key+' reset');
       count++;
     }
   }
 }finally{Oficina.paint=paint}
 return count;
})()
