'use strict';
(()=>{
 const $=id=>document.getElementById(id),M=MotorRotas,V=VistaRotas,P=Paisagem,B=MusicaRotas;
 const p=Rotas.validar(JSON.parse($('projeto').textContent)),canvas=$('jogo'),ctx=canvas.getContext('2d');
 const ui=p.painel20;
 V.aplicar(p,k=>B.efeito(k));
 Painel20.aplicar(ui);B.configurar(ui);Mundo20.aplicar(p);Poses20.aplicar(p);
 const totalCartas=p.mapas.flatMap(m=>m.objetos).filter(o=>o.tipo==="pessoa").length,total=p.mapas.length,mapa=()=>M.mapa(p,s);
 let s,partida,emJogo=false,falhaInicial=null,trilha=[],destino=null,at=0,ultimo=0,dir='downright',cam,hits=[],hover=-1,sobre,alvo;
 let interior=false,voo=false,zoom=1,som=false,w,h,anterior=null,cerrar=null,tempoAviso,tempoEstado,diaInicial=false;
 const selos=()=>Object.values(s.selos).reduce((a,b)=>a+b,0)+' / '+(total*(p.voo20?.eventos.filter(e=>e.tipo==='selo').length??3))+' selos de voo';
 const retrato=()=>w<760&&h>w,modal=()=>interior||!!$('pista30')||!$('fundo').hidden;
 const criar=(pai,tag,t,classe)=>{const el=document.createElement(tag);el.textContent=t;if(classe)el.className=classe;pai.append(el);return el;};
 const texto=(t,c)=>criar($('conteudo'),'p',t,c);
 const gravar=()=>p.gravacao50?.modo==='manual'?Promise.resolve():partida.salvar();
 function aviso(t){clearTimeout(tempoAviso);$('aviso').textContent=t;$('aviso').hidden=false;tempoAviso=setTimeout(()=>$('aviso').hidden=true,4100);}
 function estado(ok,erro){
   clearTimeout(tempoEstado);$('estado').textContent=ok?'✓ Salvo':'Não salvou. '+erro;
   if(ok){$('continuar').hidden=false;tempoEstado=setTimeout(()=>$('estado').textContent='',1700);}
 }
 function somAtivo(on){
   som=B.ligar(on);$('audio').textContent=som?'♫':'♪';$('audio').setAttribute('aria-pressed',String(som));
   $('audio').title=som?'Silenciar':'Ativar som';$('audio').style.opacity=som?'1':'.84';
 }
 function fechar(){
   $('fundo').hidden=true;const voltar=cerrar;cerrar=null;
   if(voltar)voltar();else if(anterior?.isConnected)anterior.focus({preventScroll:true});
 }
 function painel(tipo,linha,titulo,voltar){
   if(!modal())anterior=document.activeElement;
   cerrar=voltar;$('rotulo').hidden=true;$('aviso').hidden=true;
   $('fundo').hidden=false;$('janela').dataset.tipo=tipo;$('linha').textContent=linha;$('titulo').textContent=titulo;
   $('conteudo').replaceChildren();$('opcoes').replaceChildren();$('janela').scrollTop=0;
   $('fechar').focus({preventScroll:true});
 }
 function botao(nome,fn,classe,detalhe){
   const b=criar($('opcoes'),'button',nome,classe);if(detalhe)criar(b,'span',detalhe);
   b.onclick=fn;return b;
 }
 function ajuda(){
   painel('ajuda','Guia de voo',ui?.instrucoes||'Como jogar');
   if(ui?.ajudaTexto){texto(ui.ajudaTexto);botao('Entendi',fechar);return}
   texto('Clique ou toque em um destino. '+p.protagonista+' caminha até lá. O envelope dourado indica o próximo objetivo.');
   texto('Gire as velas dos moinhos seguindo as pistas. Colha linho e cristais para abrir as rotas no cais. Se faltar material, visite o mercado.');
   texto('Setas ou WASD para andar pelos eixos do chão. Espaço para interagir, J para o diário e Esc para voltar. A partida é salva neste navegador.');
   botao('Entendi',fechar);
 }
 function diario(){
   painel('diario',p.protagonista+' · Dia '+s.dia+(p.modo30?'':'   ·   '+s.cartas.length+' de '+totalCartas+' cartas'),ui?.tituloDiario||'Diário de bordo');
   const inventario=Regras20.resumo(p,s);if(inventario)texto(inventario);
   texto(M.objetivo(p,s)+(p.modo30?'':' · '+selos()),'retorno');
   if(p.blocos30)texto(Blocos30.resumo(p,s));
   if(p.vida50)texto(Vida50.resumo(p,s));
   for(const m of p.mapas){
     if(p.modo30)continue;
     const livre=s.rotas.includes(m.id),details=criar($('conteudo'),'details','');
     criar(details,'summary',(livre?'✓ ':'◇ ')+m.nome);
     details.open=m.id===s.mapa;
     if(!livre){criar(details,'p','Rota ainda fechada.');continue;}
     for(const o of m.objetos){
       if(o.tipo==='correio'&&s.mala)criar(details,'p',o.texto);
       if(o.tipo==='pessoa'){
          const r=o.respostas.find(a=>a.id===s.respostas[o.id]);
          criar(details,'p',r?o.nome+'\n'+o.carta+'\n'+r.texto:'Carta para '+o.nome);
       }
       if(o.tipo==='moinho')criar(details,'p',o.nome+' · '+M.direcoes[s.ventos[o.id]]+'\n'+o.dica);
     }
   }
   if(s.final)botao('Reler o final',fim);
   botao('Voltar',fechar,'simples');
 }
 function importar(){
   const arquivo=document.createElement('input');arquivo.type='file';arquivo.accept='.json';
   arquivo.onchange=async()=>{
     const f=arquivo.files[0];if(!f)return;
     try{
       if(f.size>12*1024*1024)throw Error('Arquivo maior que 12 MiB.');
       const dados=JSON.parse(await f.text());
         if(dados?.version===2&&p.gravacao50?.legado51){
           const pacote=await partida.converter(dados);
           painel('importar','Gravação web v2','Importação parcial',pausa);
           texto('Dia '+dados.day+' · '+dados.gold+' moedas · nível '+dados.level+' · '+Object.keys(dados.bag).length+' tipos de item.');
           texto('A posição será aproximada. Vida e mana respeitam os limites da classe inicial. XP entra no total de Vida. Confira a retomada antes de continuar. Algumas regras e terrenos diferem do original. Guarde o arquivo original.');
           const visitas=dados.adv?.visited;
           if(visitas)texto('Andares a recuperar · '+Object.keys(visitas.floors||visitas).length);
           for(const aviso of pacote.comandos[0].dados.avisosVida52||[])texto('Sem correspondência · '+aviso);
           botao('Cancelar',pausa);
           botao('Substituir este espaço',async()=>{try{await partida.importar(pacote);s=partida.atual;mostrarJogo();aviso('Dados transferidos.')}catch(e){texto(e.message,'retorno')}});
           return;
         }
         await partida.importar(dados);
       s=partida.atual;mostrarJogo();aviso('Viagem recuperada.');
     }catch(e){texto(e.message,'retorno');}
   };
   arquivo.click();
 }
 async function exportar(){
   const v=await partida.exportar();
   const a=document.createElement('a');
   a.download=p.id+'-dia-'+s.dia+'.json';
   a.href=URL.createObjectURL(new Blob([JSON.stringify(v)],{type:'application/json'}));a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }
 function pausa(){
   painel('menu',p.identidade?.serie||'Correio aéreo',p.titulo);
   texto('Dia '+s.dia+' · '+mapa().nome);
   botao('Continuar',fechar);botao(ui?.tituloDiario||'Diário de bordo',diario);botao('Como jogar',ajuda);
   botao('Salvar e voltar ao título',async()=>{await partida.salvar();capa();},'simples');
   botao('Exportar partida',exportar,'simples');botao('Importar partida',importar,'simples');
   botao('Recuperar gravação anterior',async()=>{
     try{await partida.abrir(true);s=partida.atual;mostrarJogo();aviso('Gravação anterior recuperada.');}
     catch{texto('Nenhuma reserva válida encontrada.','retorno');}
   },'simples');
 }
 function fim(){
   painel('fim','Fim da viagem   ·   '+s.dia+(s.dia===1?' dia':' dias'),s.final);
   texto(s.desfecho);if(!p.modo30)texto(selos(),'retorno');
   botao(ui?.tituloDiario||'Diário de bordo',diario);
   botao('Voltar ao título',capa,'simples');
 }
 function capa(){
   if($('destinos50'))$('destinos50').hidden=true;
   cerrar=null;fechar();emJogo=false;trilha=[];destino=null;at=0;hits=[];sobre=null;
   $('hud').hidden=true;$('menu').hidden=true;$('capa').hidden=false;
   $('recuperado').textContent=s?.final?'Final alcançado · '+s.final:'';
   $('novo').textContent=$('continuar').hidden?(ui?.novo||'Iniciar viagem'):(p.modo30?'Nova partida':'Nova viagem');
   canvas.style.cursor='default';
 }
 function mostrarJogo(inicio=true){
   if(inicio&&p.efeitos50)Efeitos50.sinal(p,s,{tipo:'inicio'});
   cerrar=null;fechar();emJogo=true;$('capa').hidden=true;$('hud').hidden=false;$('menu').hidden=false;
   sobre=null;hover=-1;dir=mapa().planta53?'down':'downright';zoom=ui?.zoom??1;destino=null;trilha=[];at=0;hits=[];hud();
   if(p.telas30)Telas30.exibir(p,s,atalho,true);
   if(s.final)fim();
   else if(s.profundezas50?.nivel){
     const porta=mapa().objetos.find(o=>o.id===p.profundezas50.portal);
     if(porta)executar(porta,'profundezas50');
   }
 }
 function nova(){
   s=partida.iniciar();mostrarJogo();gravar();B.efeito('carta');
   if(s.final)return;
   painel('abertura','Dia 1   ·   '+mapa().nome,p.identidade?.prologo||'Prólogo');
   texto(p.abertura);if(p.blocos30&&s.mensagem!==p.abertura)texto(s.mensagem);botao(p.identidade?.chamada||'Começar',()=>{fechar();irAlvo();});
   if(!p.modo30)botao('Explorar a ilha',fechar,'simples');
 }
 function confirmar(){
   if(!diaInicial){somAtivo(true);diaInicial=true;}
   if($('continuar').hidden)return nova();
   painel('confirmar','Nova viagem','Recomeçar?');
   texto('A nova viagem substituirá a partida salva neste navegador.');
   botao('Recomeçar',nova,'destaque');botao('Cancelar',fechar,'simples');
 }
 function hud(){
   const m=mapa();
   if(p.regioes50){
     let nav=$('destinos50');
     if(!nav){
       nav=criar(document.body,'select','');nav.id='destinos50';nav.setAttribute('aria-label','Caminhar até');
       nav.style.cssText='position:fixed;right:14px;top:72px;width:min(44vw,226px);z-index:2;background:#102f40ed;color:#fff4d2;border:1px solid #a59572;border-radius:9px;padding:9px;font:600 14px system-ui';
       nav.onchange=()=>{const id=nav.value;nav.selectedIndex=0;if(id)atalho('ir',id)};
     }
     nav.hidden=!emJogo;
     if(nav.dataset.mapa!==m.id){
       nav.dataset.mapa=m.id;nav.replaceChildren(new Option('Caminhar até…',''));
       for(const o of m.objetos.filter(o=>o.tipo!=='arvore').sort((a,b)=>a.nome.localeCompare(b.nome)))nav.add(new Option(o.nome,o.id));
     }
   }
   alvo=s.final?null:M.alvo(p,s);
   $('dia').textContent='Dia '+s.dia+'   ·   Ilha '+(p.mapas.indexOf(m)+1)+' / '+total;
   $('ilha').textContent=m.nome;$('rota').textContent=s.final?'Viagem concluída':'Correio  ·  '+s.cartas.length+' / '+totalCartas+' cartas';
   $('meta').textContent=s.final||M.objetivo(p,s);$('ir').hidden=!alvo;
   if(p.modo30){
     $('dia').textContent='Dia '+s.dia;$('rota').textContent=p.protagonista;
     $('meta').textContent=M.objetivo(p,s);
   }
   if(p.telas30)Telas30.exibir(p,s,atalho);
   $('mochila').replaceChildren();
   if(p.modo30){$('mochila').textContent=Blocos30.resumo(p,s)||p.titulo;return}
   const itens=[
    ['fibra','Fibras','<path fill="#b9df92" d="M4 19Q0 9 15 2L12 12l7-4Q18 17 4 19"/><path stroke="#316f68" stroke-width="2" d="M2 21L13 7"/>'],
    ['cristal','Cristais','<path fill="#9bedff" d="M4 13L9 1l9 5 1 11-9 5Z"/><path fill="#4aaccb" d="M9 1l5 7-4 14-3-9Z"/><path fill="#e2fffa" d="M9 1l5 7 4-2Z"/>'],
    ['moedas','Moedas','<circle fill="#ffc558" stroke="#fff1a6" stroke-width="2" cx="11" cy="11" r="9"/><path fill="#ae5f32" d="M11 5l4 6-4 6-4-6Z"/>']];
   for(const [k,t,icon] of itens){
     const el=criar($('mochila'),'span','');el.title=t;el.setAttribute('aria-label',s[k]+' '+t);
     if(ui?.[k])el.append(ui[k]+' ');else el.innerHTML='<svg viewBox="0 0 22 23" aria-hidden="true">'+icon+'</svg>';el.append(String(s[k]));
   }
 }
 function atalho(acao,id){
   if(modal())return;
   if(acao==='aguardar53'){avancarTempo(60);return}
   if(acao==='mochila53'&&p.mochila53){
     interior=true;
     try{Mochila53.abrir(p,s,cmd=>{const msg=partida.agir(cmd);gravar();sinais();hud();return msg},()=>{interior=false;hud()})}
     catch(e){interior=false;aviso(e.message)}
     return;
   }
   if(acao==='ir'){
     const o=mapa().objetos.find(o=>o.id===id);
     if(o)andar(o.i);else aviso('Peça em outra região.');
   }else if(acao==='interagir'){
     const o=mapa().objetos.find(o=>o.tipo!=='arvore'&&M.caminho(p,s,o.i)?.length===0);
     if(o)andar(o.i);else aviso('Aproxime-se de uma peça.');
   }else ({diario,menu:pausa,objetivo:irAlvo,som:()=>somAtivo(!som),ajuda})[acao]?.();
 }
 function sinais(){
   for(const e of s.sinais30||[]){
     if(e.tipo==='som')B.efeito(e.valor);
     if(e.tipo==='gesto')Poses20.acionar(String(e.valor));
   }
 }
 function casa(o){
   fechar();interior=true;
   function emitir(evento){
     if(s.final)return;
     const msg=partida.agir({tipo:'interior',objeto:o.id,evento});
     gravar();sinais();hud();return msg;
   }
   emitir('entrar');
   if(s.final){interior=false;fim();return}
   Casas30.entrar(p,o.id,()=>{interior=false;emitir('sair');if(s.final)fim();else aviso(s.mensagem||o.nome)},nome=>{
     const evento={Cama:'cama','Fogão':'fogao'}[nome];if(evento)return emitir(evento);
   });
 }
 function opcoes(o,retorno){
   painel('objeto',mapa().nome,o.nome);$('janela').dataset.objeto=o.id;
   if(o.tipo==='moinho')texto(['↑','→','↓','←'][s.ventos[o.id]]+'  '+M.direcoes[s.ventos[o.id]],'bussola');
   texto(M.descricao(p,s,o.id));
   if(retorno)texto(retorno,'retorno');
   if(p.casas30?.[o.id])botao('Entrar',()=>casa(o)).id='entrar30';
   const pista=p.fisica30?.[s.mapa];
   if(pista?.alvo===o.id)botao('Lançar projétil',()=>{
     fechar();Fisica30.desafio(pista,(angulo,forca)=>{
       const msg=partida.agir({tipo:'fisica',objeto:o.id,angulo,forca});
       gravar();hud();sinais();if(s.final)fim();else opcoes(o,msg);
     },()=>opcoes(o));
   }).id='jogar-pista30';
   for(const a of M.opcoes(p,s,o.id)){
     const b=botao(a.nome,()=>executar(o,a.id),null,a.bloqueio||a.detalhe);
     b.dataset.acao=a.id;b.disabled=!!a.bloqueio;
   }
   botao(ui?.retorno||'Voltar à ilha',fechar,'simples');
 }
 function executar(o,id,pontos){
   const api={vida50:Vida50,rpg50:Rpg50,profundezas50:Profundezas50}[id];
   if(['vida50','rpg50','profundezas50'].includes(id)){
     fechar();interior=true;
     try{api.abrir(p,s,o,cmd=>{
       const msg=partida.agir(cmd);if(cmd.acao==='ritmo'&&!msg)return msg;gravar();sinais();hud();return msg;
     },()=>{interior=false;gravar();hud();if(s.final)fim()})}
     catch(e){interior=false;aviso(e.message)}
     return;
   }
   if(id.startsWith('voar_')&&pontos===undefined){
     fechar();voo=true;
     VooPostal.iniciar({config:p.voo20,origem:mapa(),destino:p.mapas.find(m=>m.id===id.slice(5)),terminar:n=>{
       if(!voo)return;voo=false;executar(o,id,n);
     }});
     return;
   }
   const origem=s.mapa;
   let msg;
   try{msg=partida.agir({tipo:'acao',objeto:o.id,id,...(pontos===undefined?{}:{selos:pontos})})||s.mensagem;}
   catch(e){texto(e.message,'retorno');return;}
   gravar();hud();fechar();sinais();V.gesto(o.id);
   if(s.final){B.efeito('fim');fim();return;}
   if(origem!==s.mapa){
     mostrarJogo(false);B.efeito('viagem');$('cortina').hidden=false;setTimeout(()=>$('cortina').hidden=true,700);aviso(msg+(pontos?' · '+pontos+' selos':''));return;
   }
   B.efeito(o.tipo==='moinho'?'giro':['fibra','cristal'].includes(o.tipo)?'coleta':'carta');
   if(id.startsWith('!')||id.startsWith('@')||o.tipo==='mercado'||o.tipo==='moinho'||o.tipo==='porto')opcoes(o,msg);
   else if(o.tipo==='pessoa'||msg.length>115){
     painel('resposta',mapa().nome,o.nome);texto(msg);botao('Continuar',fechar);
   }else aviso(msg);
 }
 function interagir(o){
   dir=V.direcao(P.pos(mapa(),s.pos),P.pos(mapa(),o.i),mapa());
   opcoes(o);
 }
 function andar(i){
   if(s.final)return fim();
   const m=mapa(),o=m.objetos.find(q=>q.i===i&&(q.tipo!=='arvore'||p.blocos30?.fluxos.some(f=>f.objeto===q.id)));
   const passos=M.caminho(p,s,i);
   if(!passos){aviso('Escolha um trecho livre do mapa.');return;}
   trilha=passos;destino=o;at=0;
   if(!trilha.length&&o){destino=null;interagir(o);}
 }
 function irAlvo(){
   const obj=mapa().objetos.find(o=>o.id===alvo);
   if(obj)andar(obj.i);
 }
 function passo(dt){
   if(modal()||!trilha.length)return;
   at+=dt*1000/(mapa().planta53?Math.max(36,mapa().planta53.passo*4):p.fisica30?.[s.mapa]?.passo||145);
   if(at<1)return;
   const i=trilha.shift();
   const msg=partida.agir({tipo:'passo',i});B.efeito('passo');at=0;
   if(p.blocos30){sinais();hud();if(msg)aviso(msg);if(s.final){trilha=[];destino=null;gravar();fim();return}}
   if(!trilha.length){gravar();const o=destino;destino=null;if(o){const atual=mapa().objetos.find(x=>x.id===o.id);if(atual.i!==o.i)andar(atual.i);else interagir(atual)}}
 }
 function posicao(m){
   const a=s.apoio53?[s.apoio53.x,s.apoio53.y]:P.pos(m,s.pos);if(!trilha.length)return a;
   const b=P.pos(m,trilha[0]);dir=V.direcao(a,b,m);
   return a.map((v,i)=>v+(b[i]-v)*at);
 }
 function redimensionar(){
   w=innerWidth;h=innerHeight;canvas.width=w;canvas.height=h;
 }
 let decorrido=0,relogioAtual;
 function avancarTempo(minutos){
   const msg=partida.agir({tipo:'tempo53',minutos});
   hud();if(msg){aviso(msg);sinais()}
   if(msg||minutos===60||s.passos50%12===0)gravar();
   if(s.final)fim();
 }
 function relogio(dt){
   if(!emJogo||!p.moldura53||s.final||document.hidden||modal()&&!document.querySelector('#profundezas50[open]'))return;
   const limite=Moldura53.intervalo(p,s);if(!limite)return;
   if(s!==relogioAtual){relogioAtual=s;decorrido=0}
   decorrido+=dt/limite;
   if(decorrido>=1){decorrido--;avancarTempo(5)}
 }
 function quadro(ms){
   if(voo){requestAnimationFrame(quadro);return;}
   relogio(Math.min(.5,Math.max(0,ms/1000-ultimo)));
   const t=ms/1000,dt=Math.min(.065,Math.max(0,t-ultimo));ultimo=t;
   const m=emJogo?mapa():p.mapas[0];P.ceu(ctx,w,h,t,m);
   if(!emJogo&&!p.modo30&&!p.artes30){
     const vertical=retrato(),k=vertical?Math.min(w/540,h/1030):Math.min(w/888,h/528);
     P.vinheta(ctx,vertical?w*.5:w*.725,vertical?h*.554:h*.536,k,t);
   }else{
     if(emJogo)passo(dt);
     const heroi=emJogo?posicao(m):P.pos(m,p.inicio.i);
     cam=V.camera(m,w,h,zoom,ui?.seguir==='nao'?null:heroi,ui);
     hits=V.desenhar(ctx,m,cam,t,{heroi,s:emJogo?s:null,dir,mov:!!trilha.length&&!modal(),trilha,alvo,hover,foco:sobre?.o.id,elenco:p.elenco,medidas:p.medidas,cor:p.identidade?.cor,perfil:p.mapas.indexOf(m)});
     if(emJogo&&(!modal()||s.final)){if(!modal()&&p.telas30)Telas30.controle();if(p.efeitos50)Efeitos50.renderizar(ctx,p,s,t,w,h)}
     const alvoTexto=hits.find(a=>a.o.id===sobre?.o.id);
     $('rotulo').hidden=modal()||!alvoTexto;
     if(alvoTexto&&!modal()){
       $('rotulo').textContent=alvoTexto.o.nome;
       const borda=$('rotulo').offsetWidth/2+6;
       $('rotulo').style.left=Math.max(borda,Math.min(w-borda,alvoTexto.x))+'px';$('rotulo').style.top=Math.max(45,alvoTexto.y-alvoTexto.h-12)+'px';
     }
   }
   requestAnimationFrame(quadro);
 }
 function ponteiro(e){
   const {clientX:x,clientY:y}=e;sobre=V.hit(hits,x,y,alvo);hover=sobre?.o.i??V.celula(mapa(),cam,x,y);
   canvas.style.cursor=sobre?'pointer':'default';
 }
 canvas.onpointermove=e=>{if(emJogo&&cam&&!modal())ponteiro(e);};
 canvas.onpointerleave=()=>{hover=-1;sobre=null;};
 canvas.onpointerup=e=>{
   if(!emJogo||!cam||modal()||e.button!==0)return;
   ponteiro(e);if(hover>=0)andar(hover);
   if(e.pointerType==='touch'){hover=-1;sobre=null;}
 };
 function escala(delta){zoom=Math.max(.8,Math.min(2.1,zoom+delta));}
 canvas.onwheel=e=>{if(emJogo&&!modal())escala(e.deltaY>0?-.12:.12);};
 $('aproximar').onclick=()=>escala(.22);$('afastar').onclick=()=>escala(-.22);
 $('instrucoes').onclick=$('ajuda').onclick=ajuda;$('ir').onclick=irAlvo;
 $('diario').onclick=diario;$('menu').onclick=pausa;$('fechar').onclick=fechar;
 $('fundo').onclick=e=>{if(e.target===$('fundo'))fechar();};
 $('audio').onclick=()=>{diaInicial=true;somAtivo(!som);B.efeito('giro');};
 $('novo').onclick=confirmar;
 $('continuar').onclick=()=>{if(!diaInicial){somAtivo(true);diaInicial=true;}s=partida.atual;mostrarJogo();};
 document.onkeydown=e=>{
   if(voo||interior||$('pista30'))return;
   if(e.key==='Tab'&&modal()){const botoes=[...$('janela').querySelectorAll('button:not(:disabled),summary')];const i=botoes.indexOf(document.activeElement);e.preventDefault();botoes[(i+(e.shiftKey?-1:1)+botoes.length)%botoes.length].focus();return;}
   if(e.key==='Escape'){if(modal())fechar();else if(emJogo)pausa();return;}
   if(modal()||!emJogo||e.altKey||e.ctrlKey||e.metaKey)return;
   if(p.moldura53&&Moldura53.tecla(e))return;
   if(p.telas30&&Telas30.tecla(e))return;
   if(!e.repeat&&/^[1-9]$/.test(e.key))Poses20.acionar(e.key);
   const k=e.key.toLowerCase();
   if(k==='j')return diario();
   if(k===' '||k==='e'){
     e.preventDefault();const vizinhos=mapa().objetos.filter(o=>o.tipo!=='arvore'&&M.caminho(p,s,o.i)?.length===0);
     const o=vizinhos.find(o=>o.id===alvo)||vizinhos[0];if(o)andar(o.i);else irAlvo();return;
   }
   const m=mapa(),dx={a:-1,d:1,arrowleft:-1,arrowright:1}[k]||0,dy={w:-1,s:1,arrowup:-1,arrowdown:1}[k]||0;
   if(!dx&&!dy)return;
   e.preventDefault();if(trilha.length||s.final)return;
   const i=s.pos+dx+dy*m.w;
   if(Math.abs(i%m.w-s.pos%m.w)>1)return;
   const l=M.caminho(p,s,i);
   if(l&&l.length<=1)andar(i);
 };
 async function abrir(){
   const palavras=p.titulo.trim().split(/\s+/);if(p.titulo.length>18)$('capa').classList.add('longo');$('nome2').textContent=palavras.pop();$('nome1').textContent=palavras.join(' ');
   document.title=p.titulo;$('serie').textContent=p.identidade?.serie||'Correio aéreo';$('lema').textContent=p.identidade?.lema||p.protagonista;
   $('novo').disabled=true;
   const teste=location.href==='about:srcdoc',dados=new Map();
   const armazenamento=teste?{getItem:k=>dados.get(k),setItem:(k,v)=>dados.set(k,v)}:localStorageSeguro();
   function localStorageSeguro(){return {getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};}
   const seletor=document.createElement('select');
   if(p.gravacao50?.espacos>1){
     seletor.id='espaco50';seletor.style.cssText='background:#102f40;color:#ffe9bd;border:1px solid #a69167;padding:10px;border-radius:8px';
     for(let i=1;i<=p.gravacao50.espacos;i++)seletor.add(new Option('Partida '+i,i));
     $('partidas').prepend(seletor);
     seletor.onchange=()=>carregar(+seletor.value);
   }
   await carregar(1);
   async function carregar(espaco){
   seletor.disabled=true;$('novo').disabled=true;$('continuar').hidden=true;s=null;falhaInicial=null;
   partida=Rotas.partida(p,armazenamento,(ok,erro)=>{estado(ok,erro);if(teste&&ok)$('estado').textContent='Prévia temporária';},espaco);
   let rec=false;
   if(p.efeitos50){
     const agir=partida.agir;
     partida.agir=cmd=>{const r=agir(cmd);Efeitos50.sinal(p,s,cmd);return r};
   }
   try{rec=await partida.abrir();s=partida.atual;$('continuar').hidden=false;}
   catch(e){if(!e.message.includes('Não há gravação'))falhaInicial=e.message;}
   $('novo').disabled=false;seletor.disabled=false;capa();
   if(rec||falhaInicial)$('recuperado').textContent=rec?'Reserva recuperada':falhaInicial;
   }
 }
 addEventListener('resize',redimensionar);redimensionar();abrir();requestAnimationFrame(quadro);
})();
