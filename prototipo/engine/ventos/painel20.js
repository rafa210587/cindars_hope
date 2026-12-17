'use strict';
(()=>{
 const ondas={sine:'Seno',triangle:'Triângulo',square:'Quadrada',sawtooth:'Serra'};
 const efeitos={viagem:'Viagem',giro:'Moinho',coleta:'Coleta',carta:'Carta',fim:'Final',passo:'Passos'};
 const cores={ouro:'Destaque',papel:'Painel',tinta:'Texto',fundo:'HUD'};
 const textos={novo:'Iniciar viagem',continuar:'Continuar',instrucoes:'Como jogar',diario:'Diário',ir:'Ir até lá ↗',tituloDiario:'Diário de bordo',retorno:'Voltar à ilha',fibra:'',cristal:'',moedas:'',simbolo:'',ajudaTexto:''};
 const limites={zoom:[.8,2.1],projecao:[.72,1.25],offsetX:[-180,180],offsetY:[-150,150],largura:[300,900],raio:[0,32],fonte:[12,22],volume:[0,100],ritmo:[100,900],tom:[-12,12]};
 const listas={onda:ondas,timbre:ondas,seguir:{sim:'Acompanhar',escala:'Acompanhar com escala constante',nao:'Fixa'},missao:{esquerda:'Esquerda',direita:'Direita'},capa:{esquerda:'Esquerda',centro:'Centro'},tema:{original:'Original',personalizado:'Personalizado'}};
 function criar(){
  return {...textos,ouro:'#ffd073',papel:'#fff2cd',tinta:'#103445',fundo:'#113944',tema:'original',
   zoom:1,projecao:1,seguir:'sim',offsetX:0,offsetY:0,largura:540,raio:8,fonte:16,missao:'esquerda',capa:'esquerda',
   volume:44,ritmo:320,tom:0,onda:'sine',timbre:'triangle',
   melodia:'12 - 16 19 21 - 19 16 14 12 - 9 7 - 9 12 16 - 19 23 21 19 16 - 14 11 12 - 9 7 - -',
   acordes:'0 4 7 11 5 9 12 16 9 12 16 19 7 11 14 16 2 5 9 12 7 11 14 19 0 4 7 12 -5 2 7 11',
   viagem:'0 7 12 16 19',giro:'4 9',coleta:'12 16',carta:'7 11 14',fim:'0 4 7 12 16 19 24',passo:'-14'};
 }
 function notas(v){
   if(typeof v!=='string'||!v.trim()||v.length>768)throw Error('Sequência de notas vazia ou longa demais.');
   return v.trim().split(/\s+/).map(n=>{
     if(n==='-')return null;
     if(!/^-?\d{1,2}$/.test(n)||+n< -36||+n>36)throw Error('Use semitons de -36 a 36 ou - para pausa.');
     return +n;
   });
 }
 function validar({painel20:a}){
   if(!a||Object.keys(a).length!==Object.keys(criar()).length)throw Error('Configuração de tela incompleta.');
   for(const [k,[min,max]] of Object.entries(limites))if(!Number.isFinite(a[k])||a[k]<min||a[k]>max)throw Error(k+' deve ficar entre '+min+' e '+max+'.');
   for(const [k,o] of Object.entries(listas))if(typeof a[k]!=='string'||!Object.hasOwn(o,a[k]))throw Error('Opção inválida em '+k);
   for(const k of Object.keys(cores))if(typeof a[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(a[k]))throw Error('Escolha uma cor.');
   for(const k of Object.keys(textos))if(typeof a[k]!=='string'||/[<>]/.test(a[k])||a[k].length>(k==='ajudaTexto'?1200:64)||textos[k]&&!a[k].trim())throw Error('Confira o texto de '+k);
   const acordes=notas(a.acordes);
   if(acordes.length%4||acordes.includes(null)||acordes.length>128||notas(a.melodia).length>128)throw Error('Use acordes de quatro notas e até 128 notas por sequência.');
   for(const k of Object.keys(efeitos))if(notas(a[k]).length>16)throw Error('Limite de 16 notas por efeito.');
 }
 function editar({p,raiz,el,btn,campo,mudar}){
   el(raiz,'h2','Direção de tela e som');
   const a=p.painel20;
   if(!a){btn(raiz,'Editar apresentação',()=>mudar(()=>p.painel20=criar())).id='ativar-painel';return;}
   function grupo(t,campos){
     const d=el(raiz,'details','');el(d,'summary',t);
     for(const [k,nome] of Object.entries(campos)){
       const f=campo(d,nome,a,k,listas[k]);
       if(cores[k]){f.type='color';f.value=a[k];f.onchange=()=>mudar(()=>{a[k]=f.value;a.tema='personalizado'});}
       if(limites[k]){const [min,max]=limites[k];Object.assign(f,{min,max,step:['zoom','projecao'].includes(k)?.01:1});}
     }
     return d;
   }
   grupo('Câmera',{zoom:'Zoom inicial · 0,8–2,1',projecao:'Escala vertical · 0,72–1,25',seguir:'Movimento',offsetX:'Deslocamento X · ±180',offsetY:'Deslocamento Y · ±150'}).open=true;
   grupo('Capa, botões e janelas',{tema:'Paleta',...cores,capa:'Alinhamento da capa',simbolo:'Emblema · vazio usa envelope',largura:'Largura da janela',raio:'Canto dos botões',fonte:'Tamanho do texto',novo:'Nova partida',continuar:'Continuar',instrucoes:'Ajuda',ajudaTexto:'Texto de ajuda alternativo',retorno:'Retorno'});
   grupo('HUD e diário',{missao:'Local do objetivo',ir:'Atalho',diario:'Botão do diário',tituloDiario:'Título do diário',fibra:'Ícone de fibra',cristal:'Ícone de cristal',moedas:'Ícone de moeda'});
   const d=grupo('Compositor',{onda:'Melodia',volume:'Volume geral · 0–100',ritmo:'Tempo por passo em ms · 100–900',tom:'Transposição · ±12',melodia:'Notas em semitons',acordes:'Harmonia em grupos de quatro'});
   el(d,'p','0 é dó central. Use espaços para separar notas e - para uma pausa. Clique nas teclas para acrescentar notas.');
   for(const [i,n] of ['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si','Dó⁺','Pausa'].entries()){
     btn(d,n,()=>{mudar(()=>a.melodia+=' '+(i===13?'-':i),false);d.querySelector('[data-campo=melodia]').value=a.melodia;});
   }
   btn(d,'Ouvir',()=>{MusicaRotas.configurar(a);MusicaRotas.ligar(true)});
   btn(d,'Parar',()=>MusicaRotas.ligar(false));
   const fx=grupo('Efeitos por evento',{timbre:'Timbre',...efeitos});
   for(const [k,t] of Object.entries(efeitos))btn(fx,'♪ '+t,()=>MusicaRotas.amostra(a,k));
 }
 function aplicar(a){
   if(!a)return;
   const $=k=>document.getElementById(k);
   for(const k of ['novo','continuar','instrucoes','diario','ir'])$(k).textContent=a[k];
   if(a.simbolo)document.querySelector('.chancela').textContent=a.simbolo;
   const estilo=document.createElement('style');
   estilo.textContent=(a.tema==='personalizado'?
    'body{--ouro:'+a.ouro+';--pano:'+a.papel+';--tinta:'+a.tinta+'}#lugar,#mochila,#missao,#rodape button{background:'+a.fundo+'}#janela{background:'+a.papel+';color:'+a.tinta+'}button.ouro,#ir,#opcoes button:not(.simples){background:'+a.ouro+';color:'+a.tinta+'}':'')+
    (a.capa==='centro'?'#capa{align-items:center;text-align:center;background:#0b213b99}#partidas{justify-content:center}':'')+
    (a.missao==='direita'?'#missao{left:auto;right:2vw}#rodape{right:auto;left:2vw}':'')+
    (a.raio!==8?'button{border-radius:'+a.raio+'px}':'')+
    (a.largura!==540?'#janela{width:min(94vw,'+a.largura+'px)}':'')+
    (a.fonte!==16?'#janela p,#meta,#hud button,#opcoes button{font-size:'+a.fonte+'px}':'');
   document.head.append(estilo);
 }
 const api={criar,validar,editar,aplicar,notas};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Painel20=api;
})();
