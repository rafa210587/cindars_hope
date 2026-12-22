'use strict';
const fs=require('node:fs'),path=require('node:path'),E=require('../../estado'),A=require('../../aventura'),P=require('../../piso-caverna');
const rows=[];
for(const ending of ['use','seal','protect']){
 for(let seed=1;seed<=100;seed++){
  const s=E.novo();A.preset(s,'av-end');s.adv.world=seed;
  A.act(s,'av:ending:'+ending);A.act(s,'av:confirmEnding');const msg=A.act(s,'av:ithryndor');
  const a=s.adv,f=a.visited['1-101'],e=f?.enemies.find(v=>v.type==='boss_ithryndor');
  const open=e?A.sight(s,e,e):null,clear=e?P.clear(e.x,e.y,f.nodes):null;
  const row={semente:seed,escolha:ending,mensagem:msg,nasceu:!!e,celulaAberta:open,peLivre:clear,branchDone:!!a.branchDone};
  if(seed===1&&e){
    const points=[];
    for(let y=0;y<f.terrain.mine.rows.length;y++)for(let x=0;x<f.terrain.mine.rows[y].length;x++){
      if(f.terrain.mine.rows[y][x]!=='.')continue;
      const p={x:(x+.5)*f.terrain.mine.cell/1536,y:(y+.5)*f.terrain.mine.cell/1024};
      if(P.clear(p.x,p.y,f.nodes))points.push(p);
    }
    const distance=p=>Math.hypot((p.x-e.x)*1536*P.escala,(p.y-e.y)*1024*P.escala);
    points.sort((p,q)=>distance(p)-distance(q));const near=points[0];
    const cellsWithSight=points.filter(p=>A.sight(s,p,e)).length;
    Object.assign(s,near);a.grace=300;let before=e.hp;
    for(let i=0;i<240;i++){if(i%8===0)A.act(s,'av:magic');if(i%4===0)A.act(s,'av:light');A.tick(s,.125);}
    row.teste={celulasLivres:points.length,celulasComVisao:cellsWithSight,distanciaMaisProximaPx:distance(near),pvAntes:before,pvDepois:e.hp,usos:e.uses||0,x:e.x,y:e.y};
    const ret=JSON.parse(JSON.stringify(s));A.init(ret);A.view(ret);const re=ret.adv.visited['1-101'].enemies.find(v=>v.type==='boss_ithryndor');
    row.teste.visaoAoRecarregar=A.sight(ret,re,re);
  }
  rows.push(row);
 }
}
fs.writeFileSync(path.join(__dirname,'chefes-ithryndor-sementes.json'),JSON.stringify(rows,null,2)+'\n');
for(const end of ['use','seal','protect']){const set=rows.filter(x=>x.escolha===end);console.log(end,'nascem',set.filter(x=>x.nasceu).length,'sólida',set.filter(x=>x.celulaAberta===false).length,'colisão',set.filter(x=>x.peLivre===false).length,set[0].teste);}
