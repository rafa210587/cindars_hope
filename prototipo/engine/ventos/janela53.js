'use strict';
(()=>{
 function validar(p){
   const v=p.profundezas50.janela53;
   if(!v)return;
   if(!v.nomes?.length||v.nomes.length>128||!Array.isArray(v.nomes)||!v.nomes.every(n=>typeof n==='string'&&n.trim()&&n.length<=70&&!/[<>]/.test(n)))throw Error('Insira um nome por bioma.');
   for(const k of ['subida','descida'])if(v[k]&&!Object.hasOwn(p.atlas50?.paginas||{},v[k]))throw Error('Página de escada ausente.');
 }
 function editar({p,raiz,btn,el,mudar}){
   const a=p.profundezas50,v=a.janela53;
   const d=el(raiz,'details','');el(d,'summary','Exploração em tela cheia');
   const nomes=el(el(d,'label','Biomas por índice, um por linha'),'textarea','');
   nomes.id='biomas53';nomes.value=(v?.nomes||['Galeria']).join('\n');
   const seletores=['subida','descida'].map(k=>{
     const campo=el(el(d,'label','Imagem de '+k),'select','');campo.id=k+'53';
     for(const nome of ['',...Object.keys(p.atlas50?.paginas||{})])campo.add(new Option(nome||'Escada simples',nome));
     campo.value=v?.[k]||'';return campo;
   });
   btn(d,'Usar tela cheia',()=>mudar(()=>{a.janela53={nomes:nomes.value.trim().split(/\r?\n/),subida:seletores[0].value,descida:seletores[1].value};validar(p)})).id='janela53';
   if(v)btn(d,'Voltar à janela compacta',()=>mudar(()=>delete a.janela53));
 }
 function montar(d,cv,titulo,info,texto,linha,estado){
   d.className='mina53';cv.dataset.imersao='sim';
   const css=document.createElement('style');css.textContent=`
   dialog.mina53{inset:62px 0 54px!important;position:fixed;width:100vw!important;max-width:100vw!important;height:calc(100dvh - 116px)!important;max-height:none!important;padding:0!important;border:none!important;border-radius:0!important;background:#131517!important;margin:0!important;overflow:hidden!important}
   .mina53::backdrop{background:transparent}
   .mina53 canvas{position:absolute;inset:0;width:100%;height:100%;max-height:none!important;image-rendering:pixelated}
   .mina53 strong,.mina53 div,.mina53 p{position:absolute;z-index:1;background:#121f1bea;border:1px solid #d8bd785e;padding:9px 15px;border-radius:6px;font:13px system-ui;color:#f5e8c8}
   .mina53 strong{top:16px;left:20px;font:bold 23px Georgia}
   .mina53 .resumo{top:16px;right:18px;max-width:43vw}
   .mina53 .recursos{bottom:76px;left:20px;color:#f5d690}
   .mina53 p{top:65px;left:20px;pointer-events:none}
   .mina53 p:empty,.mina53 .recursos:empty{display:none}
   .mina53 .barra{bottom:8px;left:12px;right:12px;justify-content:center;padding:5px;overflow:auto;max-height:28%}
   .mina53 .barra button{padding:7px 11px;background:#22342a;border-color:#cba95466;font-size:13px}
   @media(max-width:760px){.mina53 .resumo{font-size:10px;right:4px;padding:4px}.mina53 strong{left:4px;font-size:15px;max-width:48vw}.mina53 .recursos{bottom:29%;left:4px;font-size:11px}.mina53 .barra{left:2px;right:2px}.mina53 .barra button{padding:5px;font-size:11px;min-height:32px}}
   `;d.append(css);
   info.className='resumo';estado.className='recursos';linha.className='barra';
   function tamanho(){
     const w=innerWidth,h=Math.max(120,innerHeight-116),escala=Math.max(1,Math.min(w/960,h/560)*2)/1.1875;
     cv.width=Math.max(250,Math.round(w/escala));cv.height=Math.max(150,Math.round(h/escala));
   }
   tamanho();window.addEventListener('resize',tamanho);
   return ()=>window.removeEventListener('resize',tamanho);
 }
 const api={montar,validar,editar};
 if(typeof module==='undefined')globalThis.Janela53=api;else module.exports=api;
})();
