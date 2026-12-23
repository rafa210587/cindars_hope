'use strict';
// Uma campanha por comportamento. As três decisões partem do mesmo checkpoint.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const [raiz,...seeds]=process.argv.slice(2);
if(!raiz||!seeds.length||seeds.some(x=>!/^\d+$/.test(x)))throw Error('Informe pasta nova e sementes');
const sociais=process.env.PROTO_ROTAS==='1';
const finais={altruista:'protect',oportunista:'use',misto:'seal'};
function rodar(rota,script,...args){
  const result=spawnSync(process.execPath,[path.join(__dirname,script+'.cjs'),...args],
    {env:{...process.env,PROTO_INTEGRAL:'1',PROTO_SOCIAL:rota},stdio:'inherit'});
  if(result.status!==0)process.exitCode=1;
}
for(const seed of seeds){
  for(const perfil of sociais?Object.keys(finais):['padrao','iniciante','explorador','colecionador','improvisador']){
    const dir=path.join(raiz,seed,perfil);
    if(fs.existsSync(dir))throw Error('Preserve a execução anterior em '+dir);
    const rota=sociais?perfil:'';
    rodar(rota,'campanha',seed,finais[rota]||'protect',dir,'','guerreiro','equilibrado','',sociais||perfil==='padrao'?'':perfil);
    if(fs.existsSync(path.join(dir,'decisao.json')))rodar(rota,'pos-campanha',dir);
  }
}
