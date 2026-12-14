'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js'),piso=require('../piso-caverna.js');
const depths=[1,11,26,41,56,71,86,100,101];
function player(){return {scene:'cave',day:1,hour:9,gold:0,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};}
test('cada destino abre no marco do bioma com vestígios, objetos quebráveis e um baú',()=>{
  assert.equal(av.biomeJourneys.length,depths.length);
  for(const [i,[id,label]] of av.biomeJourneys.entries()){
    const s=player();assert.ok(av.preset(s,id));
    const v=av.view(s);assert.deepEqual([v.floor,v.band,v.biome],[depths[i],i,label]);
    const [vista,...props]=v.sites;
    assert.deepEqual(props.slice(0,3).map(p=>p.kind),['breakable','breakable','treasure']);
    const traces=props.filter(p=>p.kind==='trace');
    assert.ok(traces.length>=1&&traces.length<=3);
    assert.equal(new Set(traces.map(p=>p.variant)).size,traces.length);
    assert.equal(vista.kind,'vista');av.act(s,'av:inspect:'+vista.id);
    assert.equal(av.view(s).sites[0].seen,true);
    assert.equal(av.act(s,'av:smash:'+vista.id),'Ponto indisponível.');
    s.x=traces[0].x;s.y=traces[0].y+.022;
    av.act(s,'av:inspect:'+traces[0].id);
    assert.ok(av.view(s).sites.find(p=>p.id===traces[0].id).seen);
  }
});
test('um objeto rachado sobrevive ao save e à revisita. Quebrá-lo libera o chão e concede um material uma vez',()=>{
  let s=player();av.preset(s,'av-bioma-0');
  const p=av.view(s).sites[1],strike='av:smash:'+p.id;
  s.x=0;s.y=0;assert.match(av.act(s,strike),/Aproxime/);assert.equal(s.energy,100);
  s.x=p.x;s.y=p.y+.025;assert.match(av.act(s,strike),/rachou/);
  s=JSON.parse(JSON.stringify(s));s.adv.floor=2;av.view(s);s.adv.floor=1;
  const v=av.view(s),f=s.adv.visited['1-1'];
  assert.equal(v.sites[1].hp,1);assert.equal(piso.clear(p.x,p.y,f.nodes),false);
  av.act(s,strike);assert.equal(av.view(s).sites[1].broken,true);
  assert.ok(piso.clear(p.x,p.y,f.nodes));assert.equal(s.adv.effect.kind,'shatter');
  assert.match(av.act(s,strike),/fragmentos/);assert.equal(s.bag.item_material_wood,1);assert.equal(s.energy,96);
});
test('adicionar marcos ao snapshot antigo preserva minério, criaturas, baú e layout',()=>{
  const s=player();av.preset(s,'av-bioma-5');const f=s.adv.visited['1-71'];
  delete f.sites;delete f.terrain;f.chest=true;f.enemies[0].hp=3;f.nodes[0].remaining=0;
  const a=JSON.parse(JSON.stringify(s)),b=JSON.parse(JSON.stringify(s)),before=JSON.stringify(f);
  const va=av.view(a);assert.deepEqual(va.sites,av.view(b).sites);assert.ok(va.sites[3].opened);
  delete a.adv.visited['1-71'].sites;assert.equal(JSON.stringify(a.adv.visited['1-71']),before);
});
function floor(world,depth,run=1){
  const s=player();av.init(s);Object.assign(s.adv,{world,floor:depth,run});av.view(s);return s;
}
test('composição reserva clareira, agrupa vestígios em piso real e varia o perigo por semente',()=>{
  let armed=0,unarmed=0;
  for(const depth of depths)for(const seed of [1,45,46,49,713]){
    const v=av.view(floor(seed,depth)),mine=v.terrain.mine,enc=mine.encounter;
    const quiet=enc.zones.find(z=>z.role==='quiet');
    const distance=(a,b)=>Math.hypot((a.x-b.x)*1536,(a.y-b.y)*1024);
    assert.equal(new Set(enc.zones.map(z=>z.x+','+z.y)).size,enc.zones.length);
    for(const p of [...v.nodes,...v.enemies,...v.sites])assert.ok(distance(p,quiet)>=68);
    assert.ok(enc.details.length>0);
    for(const d of enc.details)assert.equal(mine.rows[Math.floor(d.y*1024/mine.cell)][Math.floor(d.x*1536/mine.cell)],'.');
    if(enc.trap){
      armed++;assert.ok(v.trap.armed);
      for(const p of [...v.nodes,...v.enemies,...v.sites])assert.ok(distance(p,enc.trap)>=45);
    }else{unarmed++;assert.equal(v.trap,null);}
  }
  assert.ok(armed&&unarmed);
});
test('os nove destinos variam o piso com a semente e preservam a exploração após salvar e voltar',()=>{
  const themes=[undefined,'fungal','ice','fire','ruins','abyss','core','gate','archive'];
  for(const [i,depth] of depths.entries()){
    const rows=new Set();
    for(const seed of [3,45,46,713,9871]){
      const s=floor(seed,depth),key='1-'+depth,f=s.adv.visited[key];
      assert.equal(f.terrain.mine.theme,themes[i]);
      rows.add(f.terrain.mine.rows.join('\n'));
      const same=floor(seed,depth).adv.visited[key];
      assert.deepEqual(f,same);
      f.enemies[0].hp=0;f.nodes[0].remaining=0;f.sites[1].hp=1;f.chest=true;
      const saved=JSON.stringify(f),loaded=JSON.parse(JSON.stringify(s));
      loaded.adv.floor=depth===101?100:depth+1;av.view(loaded);loaded.adv.floor=depth;av.view(loaded);
      assert.equal(JSON.stringify(loaded.adv.visited[key]),saved);
    }
    assert.equal(rows.size,5,'plantas distintas no andar '+depth);
  }
});
test('o maciço impede acertar e ser visto por um inimigo próximo em outra galeria',()=>{
  const s=floor(713,1),f=s.adv.visited['1-1'],mine=f.terrain.mine;
  const open=(i,j)=>mine.rows[j]?.[i]==='.';
  const point=(i,j)=>({x:(i+.5)*mine.cell/1536,y:(j+.5)*mine.cell/1024});
  let pair;
  for(let j=1;j<mine.rows.length&&!pair;j++)for(let i=1;i<mine.rows[j].length&&!pair;i++){
    if(!open(i,j))continue;
    for(const [dx,dy] of [[1,0],[0,1]])for(let k=2;k<=7;k++){
      if(open(i+dx,j+dy)||!open(i+dx*k,j+dy*k))continue;
      pair=[point(i,j),point(i+dx*k,j+dy*k)];break;
    }
  }
  assert.ok(pair);Object.assign(s,pair[0]);const foe=f.enemies[0];
  Object.assign(foe,pair[1]);f.enemies=[foe];s.adv.target=foe.id;
  const hp=foe.hp;assert.match(av.act(s,'av:light'),/Golpe no ar/);
  assert.match(av.act(s,'av:magic'),/sem contato/);
  av.tick(s,.2);assert.ok(!foe.pending);assert.equal(foe.hp,hp);assert.ok(s.mana<100);
});
test('a mesma semente reproduz o relevo. Nova expedição ou andar mudam a geometria e a revisita restaura o snapshot',()=>{
  const layout=(world,depth,run)=>av.view(floor(world,depth,run)).terrain;
  const t=layout(45,41,1);
  assert.deepEqual(t,layout(45,41,1));
  for(const other of [layout(46,41,1),layout(45,42,1),layout(45,41,2)])assert.notDeepEqual(other,t);
  const s=floor(45,41);s.adv.floor=42;av.view(s);s.adv.floor=41;
  assert.deepEqual(av.view(JSON.parse(JSON.stringify(s))).terrain,t);
});
test('a mina nasce em torno do trilho, com lampiões na face da parede e veios acessíveis pela frente',()=>{
  for(const depth of [1,6,10])for(const seed of [45,46,713]){
    const s=floor(seed,depth),v=av.view(s),m=v.terrain.mine;
    const tile=(x,y)=>m.rows[Math.floor(y/m.cell)]?.[Math.floor(x/m.cell)];
    for(let i=1;i<m.rail.length;i++){
      const [ax,ay]=m.rail[i-1],[bx,by]=m.rail[i],n=Math.ceil(Math.hypot(ax-bx,ay-by)/8);
      for(let k=0;k<=n;k++)assert.equal(tile(ax+(bx-ax)*k/n,ay+(by-ay)*k/n),'.');
    }
    for(const [x,y] of m.lamps){assert.equal(tile(x,y),'.');assert.equal(tile(x,y-m.cell),'#');}
    for(const p of v.nodes){assert.equal(tile(p.x*1536,p.y*1024-22),'#');assert.equal(tile(p.x*1536,p.y*1024+20),'.');}
    assert.deepEqual(av.view(JSON.parse(JSON.stringify(s))).terrain,v.terrain);
  }
  const old=floor(45,1),snap=old.adv.visited['1-1'];snap.terrain={version:1,formations:[]};
  assert.equal(av.view(old).terrain.mine,undefined);
});
test('as câmaras fúngicas e glaciais têm topologias distintas e estáveis na mesma expedição',()=>{
  for(const world of [3,45,46,713]){
    const fungal=av.view(floor(world,11)).terrain.mine,ice=av.view(floor(world,26)).terrain.mine;
    assert.equal(fungal.theme,'fungal');assert.equal(ice.theme,'ice');
    assert.ok(fungal.chambers.length>ice.chambers.length);
    assert.notDeepEqual(fungal.rows,ice.rows);
    assert.deepEqual(ice,av.view(floor(world,26)).terrain.mine);
    assert.notDeepEqual(fungal.rows,av.view(floor(world,11,2)).terrain.mine.rows);
    for(const g of [fungal,ice]){
      assert.equal(g.rows[Math.floor(.8*1024/16)][Math.floor(.17*1536/16)],'.');
      assert.equal(g.rows[Math.floor(.23*1024/16)][Math.floor(.84*1536/16)],'.');
    }
  }
});
test('paredes e formações bloqueiam movimento e deixam caminhos até saídas, veios e pontos de interesse',()=>{
  const step=12,W=1536,H=1024,nx=W/step,ny=Math.floor(H/step);
  for(const depth of depths)for(const seed of [13,163,271,419,504]){
    const s=floor(seed,depth),v=av.view(s),nodes=s.adv.visited['1-'+depth].nodes;
    if(v.terrain.mine){
      assert.ok(v.terrain.mine.rows.some(row=>row.includes('.')&&row.includes('#')));
      for(const [j,row] of v.terrain.mine.rows.entries())for(const [i,tile] of [...row].entries())
        if(tile==='#')assert.equal(piso.clear((i+.5)*16/W,(j+.5)*16/H,nodes),false);
    }else assert.ok(v.terrain.formations.length>=2);
    for(const p of v.terrain.formations)assert.equal(piso.clear(p.x/W,p.y/H,nodes),false);
    for(const [x,y] of v.terrain.banks?.left||[])assert.equal(piso.clear((x-1)/W,y/H,nodes),false);
    const grid=new Uint8Array(nx*ny),idx=(x,y)=>Math.round(y*H/step)*nx+Math.round(x*W/step);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)grid[j*nx+i]=Number(piso.clear(i*step/W,j*step/H,nodes));
    const seen=new Set(),queue=[idx(.5,.60)];
    for(let k=0;k<queue.length;k++)for(const d of [1,-1,nx,-nx]){
      const n=queue[k]+d;if(grid[n]&&!seen.has(n)){seen.add(n);queue.push(n);}
    }
    for(const dest of [{x:.84,y:.23},{x:.17,y:.8},{x:.12,y:.86},...v.sites,...v.nodes]){
      const at=idx(dest.x,dest.y+.022);
      assert.ok([0,1,-1,nx,-nx,nx+1,nx-1].some(d=>seen.has(at+d)),depth+'/'+seed+' '+(dest.id||'escada'));
    }
  }
});
