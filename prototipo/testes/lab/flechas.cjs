'use strict';
const assert=require('node:assert/strict');
const id='item_ammo_arrow_wood';
// Cada campanha roda em processo próprio. O preço de revenda fica intacto.
module.exports=function experimento(variante,rel){
  const precos={controle:20,preco15:15,preco10:10,recuperar:20,soltura:20,'soltura-preco15':15,'soltura-recuperar':20};
  assert.ok(Object.hasOwn(precos,variante),'Variante de flechas inválida');
  const lote=precos[variante];
  if(lote!==20)AldeiaDados.shops.shop_blacksmith.stock[id]=[12,1,lote,''];
  const m=rel.municao={variante,lote,compradas:0,ouroGasto:0,disparadas:0,nativas:0,recolhidas:0};
  return {
    compra(q,ouro){
      assert.ok(q===10&&ouro>0&&ouro<=lote,'Oferta inesperada');
      m.compradas+=q;
      m.ouroGasto+=ouro;
    },
    medir(s,combate){
      // Contar retornos mesmo se uma flecha for gasta de novo na mesma luta.
      const bag=s.bag,antes=bag[id]||0;
      let ganhos=0;
      s.bag=new Proxy(bag,{set(obj,k,v){
        if(k===id)ganhos+=Math.max(0,v-(obj[k]||0));
        return Reflect.set(obj,k,v);
      }});
      let ganhou;
      try{ganhou=combate();}finally{s.bag=bag;}
      const resto=(s.adv.dead?s.adv.corpse.items:bag)[id]||0;
      const gasto=antes-resto;
      assert.ok(gasto+ganhos>=0);
      m.nativas+=ganhos;
      m.disparadas+=gasto+ganhos;
      if((variante==='recuperar'||variante==='soltura-recuperar')&&ganhou&&!s.adv.dead&&gasto>=2){
        const volta=Math.floor(gasto/2);
        bag[id]=resto+volta;
        m.recolhidas+=volta;
      }
      return ganhou;
    }
  };
};
