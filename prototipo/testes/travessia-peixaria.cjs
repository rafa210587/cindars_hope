'use strict';

const medirSilhueta=require('./medir-silhueta.cjs');

async function testarCais({c,viewport,load,evaluate,click,label,until,record,assert,errors}){
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set:value=>{
      mundo=value;const mount=value.mount;value.mount=(canvas,api)=>{
        window.estadoCais=api.state;return mount(canvas,api);
      };
    }});`});
  await viewport(412,780);await load();
  const selecao=await evaluate('[[210,465],[188,522],[300,605],[302,577],[231,581]].map(([x,y])=>CidadeComponentes.pecaNoMapa(x,y).id)');
  assert.deepEqual(selecao,['passarela-da-peixaria','passarela-da-peixaria','agua-lago-do-moinho','roda-peixaria','cais-do-moinho']);
  await evaluate(`window.travessia={quadros:0,pior:1,ponte:1};(${medirSilhueta})(()=>window.medindoCais,(taxa,topo)=>{
      const m=window.travessia;m.quadros++;
      if(window.estadoCais().y*833<545&&window.estadoCais().y*833>500&&taxa<m.ponte){
        m.ponte=taxa;m.trecho=[window.estadoCais().x*1250,window.estadoCais().y*833];
      }
      if(m.topo===undefined||topo<m.topo)m.topo=topo;
      if(taxa<m.pior){m.pior=taxa;m.local=[window.estadoCais().x*1250,window.estadoCais().y*833];m.topoNoPior=topo;}
    })`);
  await evaluate(`(()=>{const s=Estado.novo(),[x,y]=EnderecosCidade.fishBridge.access[0];
    Object.assign(s,{scene:'town',x:x/1250,y:y/833,hour:12,intro:-1,tutorial:false});Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('estadoCais()?.scene==="town" && document.querySelector("#shade").hidden');
  const box=await evaluate('(()=>{const {x,y,width,height}=document.querySelector("#world").getBoundingClientRect();return {x,y,width,height}})()');
  // A caminhada começa na feira. A volta só começa depois de cruzar a soleira e sair.
  async function caminhar(volta){
    const pontos=[...EnderecosCidade.fishBridge.access],rota=[];
    if(volta){
      pontos.reverse();
      // Saída pelo centro do salão de madeira: vira, cruza a frente da porta e retorna à escada.
      pontos.splice(1,4,[241,576],[238,583],[220,583],[211,576],[204,566]);
    }
    for(let i=1;i<pontos.length;i++){
      const [x,y]=pontos[i-1],[a,b]=pontos[i],n=Math.ceil(Math.hypot(a-x,b-y)/3);
      for(let k=1;k<=n;k++)rota.push([x+(a-x)*k/n,y+(b-y)*k/n]);
    }
    const teclas=new Set();
    function segurar(novas){
      for(const tecla of teclas)if(!novas.includes(tecla)){window.dispatchEvent(new KeyboardEvent('keyup',{key:tecla}));teclas.delete(tecla);}
      for(const tecla of novas)if(!teclas.has(tecla)){window.dispatchEvent(new KeyboardEvent('keydown',{key:tecla}));teclas.add(tecla);}
    }
    window.medindoCais=true;
    await new Promise((resolve,reject)=>{
      let i=0;const inicio=performance.now();
      function andar(){
        if(i===rota.length){segurar([]);resolve();return;}
        const s=estadoCais(),dx=(rota[i][0]/1250-s.x)*AvenidasCidade.width,dy=(rota[i][1]/833-s.y)*AvenidasCidade.height;
        if(performance.now()-inicio>30000){segurar([]);reject(Error('Travou em '+rota[i]));return;}
        if(Math.abs(dx)<4&&Math.abs(dy)<4)i++;
        else segurar([...(Math.abs(dx)<3?[]:[dx<0?'a':'d']),...(Math.abs(dy)<3?[]:[dy<0?'w':'s'])]);
        requestAnimationFrame(andar);
      }
      andar();
    });
    window.medindoCais=false;
  }
  const tecla=(type,k)=>c('Input.dispatchKeyEvent',{type,key:k,code:'Key'+k.toUpperCase()});
  const apertar=async k=>{await tecla('keyDown',k);await tecla('keyUp',k);};
  await record('fachadas/peixaria-percurso-completo',async()=>{
    await evaluate('('+caminhar.toString()+')(false)');
    await until('Math.hypot(estadoCais().x*1250-236.5,estadoCais().y*833-568)<5 && !estadoCais().village.door');
    await apertar('e');await until('estadoCais().village.door==="House_Fishery" && estadoCais().scene==="town"');
    await apertar('e');await until('estadoCais().scene==="interior" && estadoCais().house==="House_Fishery"');
    await new Promise(resolve=>setTimeout(resolve,650));
    await tecla('keyDown','s');await new Promise(resolve=>setTimeout(resolve,500));await tecla('keyUp','s');
    await apertar('e');await until('estadoCais().scene==="town"');
    await new Promise(resolve=>setTimeout(resolve,560));
    await evaluate('('+caminhar.toString()+')(true)');
  },Infinity,box);
  const resultado=await evaluate('window.travessia');
  console.log('Peixaria ·',resultado);
  // Os dois braços do cais têm moradores e guarda-corpos. O vão curto deve ficar livre.
  assert.ok(resultado.quadros>100 && resultado.topo>.70 && resultado.pior>.50 && resultado.ponte>.85,'silhueta durante a ida e a volta '+JSON.stringify(resultado));
  assert.deepEqual(errors,[]);
}
module.exports=testarCais;
