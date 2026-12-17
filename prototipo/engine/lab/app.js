(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const canvas=document.querySelector('canvas'),M=MundoLab,N=Narrativa,E=Efeitos,S=Sistemas,C=CenaLab;
  const publicado=$('dados-jogo'),molde=globalThis.ArtePortatil&&!publicado?document.documentElement.outerHTML:null;
  const chave='vaalara.lab.2',hist=[];
  let p=ModelosLab[0],z=0,aba='Mapa',pincel='*',grade=true,foco=-1,s=null;
  let caminho=[],mov=null,alvo=null,registro=[],pronto=false,pintando=false;
  const aviso=msg=>$('aviso').textContent=msg;
  const nomes={'.':'Chão','*':'Frutas','~':'Água',M:'Minério',H:'Casa',G:'Galinha',F:'Horta',T:'Pinheiro',
    N:'Morador',n:'Rotina 2',P:'Passagem',D:'Saída',X:'Criatura',A:'Poltrona',B:'Cama',C:'Armário','@':'Início'};
  function criar(pai,tag,t=''){
    const el=document.createElement(tag);el.textContent=t;pai.append(el);return el;
  }
  function botao(pai,t,fn,ativo=false){
    const b=criar(pai,'button',t);
    b.onclick=fn;
    if(ativo)b.setAttribute('aria-pressed','true');
    return b;
  }
  function titulo(){
    $('status').textContent=p.nome;
    $('regiao').textContent=p.locais[s?s.zona:z];
    $('dia').textContent=s?'Dia '+s.dia+' · '+s.clima:'';
    $('dia').hidden=!s;
    $('voltar').disabled=!hist.length;
    $('grade').setAttribute('aria-pressed',grade);
  }
  function guardar(){
    try{localStorage.setItem(chave,JSON.stringify(p));}
    catch{aviso('Armazenamento indisponível. Salve o JSON antes de fechar.');}
  }
  function aplicar(novo,desenhar=false){
    if(p===novo)return;
    M.validar(novo,false);
    hist.push(p);
    if(hist.length>100)hist.shift();
    p=novo;
    guardar();titulo();
    if(desenhar)painel();
  }
  function painel(){
    const el=$('painel');
    el.replaceChildren();$('abas').replaceChildren();
    for(const a of ['Mapa','História','Regras','Efeitos']){
      botao($('abas'),a,()=>{aba=a;painel();},a===aba);
    }
    const mod={'História':[N,'narrativa'],'Regras':[S,'sistemas'],'Efeitos':[E,'efeitos']}[aba];
    if(mod){
      criar(el,'h3',{'História':'Personagem e missões','Regras':'Economia, cultivo e combate','Efeitos':'Animação, luz e áudio'}[aba]);
      const bloco=criar(el,'div');
      if(aba==='Regras')bloco.className='valores';
      mod[0].montar(bloco,p[mod[1]],v=>aplicar({...p,[mod[1]]:v}));
      return;
    }
    function campo(t,valor,fn){
      const input=criar(criar(el,'label',t),'input');
      input.value=valor;input.maxLength=48;
      input.onchange=()=>{
        try{fn(input.value.trim());}
        catch(e){input.value=valor;aviso(e.message);}
      };
    }
    campo('Título do jogo',p.nome,v=>aplicar({...p,nome:v}));
    const sel=criar(criar(el,'label','Região'),'select');
    p.locais.forEach((l,i)=>criar(sel,'option',l).value=i);
    sel.value=z;
    sel.onchange=()=>{z=Number(sel.value);pincel='.';painel();titulo();};
    campo('Nome da região',p.locais[z],v=>{
      const locais=p.locais.slice();locais[z]=v;aplicar({...p,locais});sel.options[z].textContent=v;
    });
    if(z!==1)botao(el,p.areia===z?'Trocar areia por grama':'Trocar grama por areia',()=>aplicar({...p,areia:2-p.areia},true));
    criar(el,'h3','Pintar mapa');
    const pal=criar(el,'div');pal.id='pecas';
    for(const c of M.comuns[z]+M.unicos[z]){
      const b=botao(pal,'',()=>{pincel=c;painel();aviso('Pinte no piso · '+nomes[c]);},pincel===c);
      const icon=C.objetos[c]?.[0]||({'.':z===1?'ground_deck':z===p.areia?'ground_sand':'ground_grass_a','~':'ground_water',F:'ground_soil'})[c];
      if(icon){const img=criar(b,'img');img.alt='';img.src=C.artes[icon].src;}
      else criar(b,'span',({G:'♧',N:'♟',n:'②',P:'↗',D:'↓','@':'⚑'})[c]);
      b.append(nomes[c]);
    }
    criar(el,'h3','Abrir modelo');
    for(const m of ModelosLab)botao(el,m.nome,()=>abrir(m));
  }
  function abrir(novo){
    M.validar(novo,false);
    z=0;aba='Mapa';pincel='*';aplicar(novo);titulo();painel();aviso('Projeto aberto. Selecione uma peça e pinte no piso.');
  }
  $('novo').onclick=()=>{
    const novo=structuredClone(ModelosLab[0]);
    novo.nome='Minha aventura';
    novo.mapas=novo.mapas.map(m=>m.map(l=>l.replace(/[T~BAC]/g,'.')));
    abrir(novo);
  };
  $('voltar').onclick=()=>{if(hist.length){p=hist.pop();guardar();titulo();painel();aviso('Alteração desfeita.');}};
  $('grade').onclick=()=>{grade=!grade;titulo();};
  $('importar').onclick=()=>$('arquivo').click();
  $('arquivo').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    try{
      if(file.size>65536)throw Error('Use um JSON de até 64 KB.');
      const dados=JSON.parse(await file.text());
      M.validar(dados,false);
      if(!s)abrir(dados);
    }catch(erro){aviso('Projeto recusado. '+erro.message);}
  };
  function baixar(html){
    try{M.validar(p,html);}catch(e){return aviso(e.message);}
    const dados=JSON.stringify(p).replaceAll('<','\\u003c');
    const tag='<script type="application/json" id="dados-jogo">'+dados+'<\/script>';
    const arquivo=html?'<!doctype html>'+molde.replace('<body>',()=>'<body>'+tag):dados;
    const a=document.createElement('a');
    a.download=p.nome+(html?'.html':'.json');
    a.href=URL.createObjectURL(new Blob([arquivo],{type:html?'text/html':'application/json'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  $('exportar').onclick=()=>baixar(false);
  $('publicar').hidden=!molde;$('publicar').onclick=()=>baixar(true);

  function jogar(ativo){
    try{s=ativo?M.iniciar(p):null;}catch(e){return aviso(e.message);}
    canvas.setAttribute('aria-busy','false');
    caminho=[];mov=null;alvo=null;registro=[];foco=-1;
    $('arquivos').hidden=$('edicao').hidden=$('ferramentas').hidden=ativo;
    $('partida').hidden=!ativo;
    $('jogar').textContent=ativo?'■　Editar':'▶　Jogar';
    if(s){
      hud();
      aviso('Clique em um destino ou use os atalhos à direita. Fale com '+p.narrativa.nome+' para entregar missões.');
    }else{titulo();painel();aviso('Edição retomada.');}
  }
  $('jogar').onclick=()=>{E.ativar();jogar(!s);};
  $('reiniciar').onclick=()=>jogar(true);
  function hud(){
    titulo();
    $('meta').textContent=s.venceu?'Aventura concluída':'Missão · Afinidade '+s.afinidade;
    $('objetivo').textContent=N.resumo(s,p.narrativa);
    $('bolsa').textContent=S.resumo(s);
    const a=$('acoes'),g=$('guia');a.replaceChildren();g.replaceChildren();
    const ac=(nome,t)=>botao(a,nome,()=>executar(t));
    if(s.combate){
      criar(a,'h3','Combate');
      ac('Atacar','atacar');ac('Magia','magia');ac('Fugir','fugir');return;
    }
    if(s.vida>0){
      const m=M.mapa(p,s);
      for(const c of ['N','H','P','D','F','G','X','M','*','B']){
        if(!m.includes(c))continue;
        const nome=({N:p.narrativa.nome,H:p.locais[1],P:p.locais[s.zona===0?2:0],D:'Sair'})[c]||nomes[c];
        botao(g,'↗ '+nome,()=>ir(m.indexOf(c)));
      }
      if(M.perto(p,s,'F')){
        criar(a,'h3','Horta');
        ac('Plantar','plantar');ac('Regar','regar');ac('Colher','colher');
      }
      if(M.perto(p,s,'G'))ac('Alimentar','alimentar');
      criar(a,'h3','Comércio e oficina');
      ac('Semente −'+p.sistemas.precoSemente,'comprar');ac('Fruta +'+p.sistemas.precoFruta,'vender');
      ac('Forjar espada','forjar');ac('Equipar','equipar');
    }
    ac('Dormir','dormir');
  }
  function comando(estado,[op,arg]){
    let msg;
    if(op==='andar'){
      msg=M.passo(p,estado,arg);
      if(!msg)throw Error('Passo inválido.');
    }else if(op==='usar')msg=M.interagir(p,estado,arg);
    else if(op==='agir')msg=M.acao(p,estado,arg);
    else throw Error('Registro inválido.');
    return [typeof msg==='string'?msg:'',N.avaliar(estado,p.narrativa)].filter(Boolean).join(' · ');
  }
  function registrar(op,arg){
    const venceu=s.venceu,zona=s.zona,cmd=[op,arg];
    const msg=comando(s,cmd);
    registro.push(cmd);
    if(msg){
      aviso(msg);
      E.tocar(p.efeitos,!venceu&&s.venceu?'vitoria':zona!==s.zona?'viagem':s.combate||['magia','atacar'].includes(arg)?'combate':op==='andar'?'coleta':'conversa');
    }
    return msg;
  }
  function executar(t){
    if(alvo!==null)return;
    E.ativar();registrar('agir',t);hud();
  }
  function chaveSave(){return chave+'.partida.'+JSON.stringify(p);}
  $('gravar').onclick=()=>{
    if(alvo!==null)return aviso('Aguarde o fim do percurso.');
    try{localStorage.setItem(chaveSave(),JSON.stringify(registro));aviso('Partida salva neste navegador.');}
    catch{aviso('Não foi possível salvar neste navegador.');}
  };
  $('continuar').onclick=()=>{
    if(alvo!==null)return;
    try{
      const log=JSON.parse(localStorage.getItem(chaveSave()));
      if(!Array.isArray(log))return aviso('Sem partida salva para esta versão do projeto.');
      const rec=M.iniciar(p);
      for(const cmd of log)comando(rec,cmd);
      s=rec;registro=log;hud();aviso('Partida recuperada.');
    }catch{aviso('Não foi possível abrir a partida.');}
  };
  function chegar(){
    foco=-1;const i=alvo;alvo=null;mov=null;canvas.setAttribute('aria-busy','false');
    registrar('usar',i);hud();
  }
  function ir(i){
    if(alvo!==null)return;
    E.ativar();
    const rota=M.rota(p,s,i);
    if(!rota)return aviso('Destino indisponível. Confira o caminho, sua vida e o combate.');
    canvas.setAttribute('aria-busy','true');alvo=i;caminho=rota;
    if(!rota.length)chegar();
    else aviso('Seguindo para '+(nomes[M.mapa(p,s)[i]]||'o destino')+'…');
  }
  function animar(ms){
    if(s&&alvo!==null){
      if(!mov)mov={i:caminho.shift(),inicio:ms,t:0};
      mov.t=Math.min(1,(ms-mov.inicio)/165);
      if(mov.t===1){
        const msg=registrar('andar',mov.i);
        mov=null;
        if(!msg)E.tocar(p.efeitos,'passo');
        if(!caminho.length){
          if(!msg)aviso('Destino alcançado.');
          chegar();
        }
      }
    }
    if(pronto)C.desenhar(p,s?s.zona:z,s,mov,foco,!s&&grade,ms);
    requestAnimationFrame(animar);
  }
  function pintar(){
    try{aplicar(M.pintar(p,z,foco,pincel));aviso(nomes[pincel]+' · mapa editado');}
    catch(e){aviso(e.message);}
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    foco=C.localizar(e,s?s.zona:z,!!s);
    if(foco<0)return;
    if(s)ir(foco);
    else{pintando=M.comuns[z].includes(pincel);canvas.setPointerCapture(e.pointerId);pintar();}
  };
  canvas.onlostpointercapture=()=>{pintando=false;};
  canvas.onpointermove=e=>{
    const i=C.localizar(e,s?s.zona:z,!!s);
    if(i===foco)return;
    foco=i;
    $('coordenada').textContent=i<0?'':(i%9+1)+' × '+(Math.floor(i/9)+1);
    if(!s&&pintando&&e.buttons&&i>=0)pintar();
  };
  canvas.onpointerleave=()=>{foco=-1;$('coordenada').textContent='';};
  if(publicado){
    p=M.validar(JSON.parse(publicado.textContent));
    document.title=p.nome;
    $('jogar').hidden=true;$('selo').textContent='RPG';jogar(true);
  }else{
    aviso('Escolha uma peça e pinte no piso. Abra História para editar as missões.');
    try{const r=localStorage.getItem(chave);if(r)p=M.validar(JSON.parse(r),false);}
    catch{aviso('Rascunho indisponível. Modelo aberto.');}
    painel();titulo();
  }
  C.pronto.then(()=>{pronto=true;requestAnimationFrame(animar);}).catch(()=>aviso('Falha ao abrir as imagens do projeto.'));
})();
