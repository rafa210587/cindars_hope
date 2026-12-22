'use strict';
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
require('../arsenal-visual');
module.exports=function palco({grupo=false}={}){
  const draws=[];
  const canvas={};
  const paint=new Proxy({canvas,drawImage:(...args)=>draws.push(args)},{
    get:(o,k)=>k in o?o[k]:()=>{}
  });
  canvas.getContext=()=>paint;
  const env=vm.createContext({ArsenalVisual:globalThis.ArsenalVisual,document:{createElement:()=>canvas}});
  for(const id of ['aldeia-dados','relacoes-moradores','encontros-falas','vestigios-oficios','vestigios-bairros','repercussoes-cidade','bairros-brasa','praca-brasa','memoria-moradores','acordos-agua','vida-moradores','encontros-moradores','rotinas-cidade','piloto-catalogo','equipamento-jogo','gestos-equipados','heroi-equipado','piloto-tecnicas','piloto-corpo','piloto-elementos','manequim','piloto-arte','elenco-articulado','habitantes-animados']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..',id+'.js'),'utf8'),env);
  }
  if(grupo){
    env.Grimorio=require('../grimorio');
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../grupo-campanha.js'),'utf8'),env);
  }
  return {...env,draws,Piloto:vm.runInContext('Piloto',env),Oficina:vm.runInContext('Oficina',env),paint};
};
