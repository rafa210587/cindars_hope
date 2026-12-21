'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async({load,evaluate,assert})=>{
  await load();
  const dir=process.argv[process.argv.indexOf('--saves-longos')+1]||'Library/maturidade-web/192';
  const {bruto}=JSON.parse(fs.readFileSync(path.join(dir,'final.json'),'utf8'));
  // Só o perfil descartável do runner, sem sobrescrever partidas preexistentes.
  await evaluate('globalThis.origemLonga='+JSON.stringify(bruto)+';true');
  const result=await evaluate(`(()=>{
    const E=Estado,d=localStorage,slots=E.campanhas;
    if(slots.some(id=>d.getItem('cindars-hope.web.v1.'+id)!==null))throw Error('Perfil ocupado');
    const s=E.carregar('teste',{getItem:()=>origemLonga});
    const floors=JSON.stringify(s.adv.visited);
    if(Object.keys(s.adv.visited).length<101)throw Error('Campanha incompleta');
    const sizes=slots.map((id,i)=>{
      s.gold=9000+i;
      if(!E.salvar(s,id))throw Error('Falha ao salvar '+id);
      return d.getItem('cindars-hope.web.v1.'+id).length;
    });
    const a=E.carregar(slots[0]);
    try{d.setItem('encher','x'.repeat(5242880-sizes.reduce((x,y)=>x+y,0)-50000));}
    catch(e){throw Error('Perfil fora da cota esperada '+e);}
    a.gold=9999;a.padding='x'.repeat(100000);
    if(E.salvar(a,slots[0])||E.carregar(slots[0]).gold!==9000)throw Error('Falha de atomicidade');
    d.removeItem('encher');
    if(!E.salvar(a,slots[0]))throw Error('Falha ao retentar');
    return {sizes,day:s.day,valid:slots.map((id,i)=>{
      const b=E.carregar(id);
      return b.day===s.day&&b.gold===(i?9000+i:9999)&&JSON.stringify(b.adv.visited)===floors;
    })};
  })()`);
  console.log(result);
  assert.deepEqual(result.valid,[true,true,true,true,true]);
};
