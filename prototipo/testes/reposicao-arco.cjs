'use strict';
// Bancada isolada. A economia e os comandos usam o domínio carregado pelo jogo.
module.exports=function exercise(E,A){
  const wood='item_ammo_arrow_wood',bow='weapon_bow_basic';
  let s=E.novo();const rows=[];
  function record(action){
    rows.push({action,gold:s.gold,bag:s.bag[wood]||0,quiver:s.adv.worn?.ammo||null,weapon:s.adv.right,dead:s.adv.dead,
      corpse:s.adv.corpse?{coins:s.adv.corpse.gold,arrows:s.adv.corpse.items[wood]||0}:null});
  }
  function shop(){s.scene='town';E.dispatch(s,'v:market:choose');E.dispatch(s,'v:market:shop:shop_weapons_armor');}
  shop();E.tempo(s,2);shop();E.dispatch(s,'av:purchase:'+bow);E.dispatch(s,'v:market:buy:'+wood);
  E.dispatch(s,'av:equipMode');E.dispatch(s,'av:right:'+bow);E.dispatch(s,'av:wear:'+wood);record('Compra e equipamento');
  s.scene='cave';A.view(s);A.act(s,'av:light');record('Primeiro disparo');
  const f=s.adv.visited['1-1'];f.trap=true;f.terrain.mine.encounter.trap={x:s.x,y:s.y};s.hp=1;s.adv.grace=0;
  A.stepTrap(s);record('KO controlado');
  E.salvar(s,'teste');s=E.carregar('teste');A.act(s,'av:respawn');record('Restaurar e despertar');
  A.act(s,'av:recoverPaid');record('Resgate sem saldo');
  s.scene='cave';A.view(s);Object.assign(s,{x:s.adv.corpse.x,y:s.adv.corpse.y});
  A.act(s,'av:recover');A.act(s,'av:recover');record('Recolher corpo e tentar novamente');
  shop();E.dispatch(s,'v:market:buy:'+wood);record('Repor dez flechas');
  E.salvar(s,'teste');s=E.carregar('teste');record('Reabrir estoque');
  return rows;
};
