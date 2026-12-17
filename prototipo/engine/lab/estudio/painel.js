(() => {
  'use strict';
  const nomes = {vida:'Vida',mana:'Mana',ouro:'Ouro',relogio:'Relógio',objetivo:'Objetivo',
    bolsa:'Inventário',acoes:'Ações',destinos:'Destinos'};
  const largura = {vida:178,mana:178,ouro:148,relogio:136,objetivo:440};
  const larguraTela = 900, alturaTela = 590;
  const limitar = (v,max) => Math.min(max,Math.max(0,Math.round(v)));
  const tamanho = w => ({w:Math.ceil(largura[w.id]*w.tamanho/18),h:Math.ceil(42*w.tamanho/18)});
  function padrao() {
    const widget = (id,x,y,cor) => ({id,x,y,tamanho:18,cor,visivel:true});
    const janela = (id,tamanho,fundo,cor) => ({id,tamanho,fundo,cor,visivel:true});
    return {
      widgets:[
        widget('vida',16,16,'#fb907b'),widget('mana',204,16,'#79c7f5'),
        widget('ouro',590,16,'#ffdc83'),widget('relogio',748,16,'#f2eedd'),
        widget('objetivo',16,532,'#a5efcd')
      ],
      janelas:[
        janela('objetivo',18,'#183137','#ffe4ae'),janela('bolsa',14,'#0d1c20','#eef1e9'),
        janela('acoes',14,'#1a3032','#d0f0dc'),janela('destinos',14,'#182a30','#e6d9b8')
      ]
    };
  }
  function formato(obj,chaves) {
    return obj && typeof obj==='object' && !Array.isArray(obj) && Object.keys(obj).length===chaves.length &&
      chaves.every(k => Object.hasOwn(obj,k));
  }
  const inteiro = (v,min,max) => Number.isInteger(v) && v>=min && v<=max;
  const cor = v => typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
  function validar(p) {
    if (!Object.hasOwn(p,'interface')) return;
    const c=p.interface;
    if (!formato(c,['widgets','janelas'])) throw Error('Interface inválida.');
    const modelo=padrao();
    for (const chave of Object.keys(modelo)) {
      const ids = new Set(modelo[chave].map(v => v.id));
      const lista = c[chave];
      if (!Array.isArray(lista) || lista.length!==ids.size) throw Error('Confira a lista de elementos da interface.');
      for (const v of lista) {
        if (!formato(v,Object.keys(modelo[chave][0])) || !ids.delete(v.id) ||
            typeof v.visivel!=='boolean' || !cor(v.cor)) throw Error('Identificador, cor ou visibilidade da interface inválida.');
        if (chave==='janelas') {
          if (!cor(v.fundo) || !inteiro(v.tamanho,12,22)) throw Error('Use cores hexadecimais e fonte de 12 a 22 nas janelas.');
        } else {
          if (!inteiro(v.tamanho,14,28)) throw Error('Use fonte de 14 a 28 no cenário.');
          const {w,h}=tamanho(v);
          if (!inteiro(v.x,0,larguraTela-w) || !inteiro(v.y,0,alturaTela-h))
            throw Error('Mantenha '+nomes[v.id]+' dentro da tela.');
        }
      }
    }
  }
  function conteudo(s,id,objetivo) {
    if (id==='relogio') {
      const minuto=s.minuto ?? 480;
      return [Math.floor(minuto/60),minuto%60].map(x => String(x).padStart(2,'0')).join(':');
    }
    if (id==='objetivo') return objetivo;
    if (id==='ouro') return s.ouro+' ouro';
    return nomes[id]+' '+s[id]+'/'+s[id+'Max'];
  }
  function pintar(ctx,widgets,s,objetivo,selecao) {
    ctx.save();
    ctx.textAlign='left';
    ctx.textBaseline='middle';
    for (const v of widgets) {
      if (!v.visivel) continue;
      const {x,y,id,cor}=v, {w,h}=tamanho(v);
      ctx.fillStyle='#0b1b21e8';
      ctx.beginPath();
      ctx.roundRect(x,y,w,h,9);
      ctx.fill();
      ctx.strokeStyle=selecao===id?'#ffffff':cor+'77';
      ctx.lineWidth=selecao===id?4:1;
      ctx.stroke();
      const barra=id==='vida' || id==='mana';
      ctx.fillStyle=cor;
      if (barra) {
        const max=s[id+'Max'] || 1;
        const razao=Math.min(1,Math.max(0,s[id]/max));
        ctx.fillRect(x+12,y+h-9,(w-24)*razao,4);
      }
      ctx.font='600 '+v.tamanho+'px system-ui';
      let texto=conteudo(s,id,objetivo);
      if (ctx.measureText(texto).width>w-24) {
        let a=0,b=texto.length;
        while (a<b) {
          const meio=Math.ceil((a+b)/2);
          if (ctx.measureText(texto.slice(0,meio)+'…').width<=w-24) a=meio;
          else b=meio-1;
        }
        texto=texto.slice(0,a)+'…';
      }
      ctx.fillText(texto,x+12,y+h/2-(barra?3:0));
    }
    ctx.restore();
  }
  function desenhar(ctx,p,s,ms) {
    if (!s || !p.interface) return;
    const objetivo=globalThis.document?.getElementById('objetivo')?.textContent ||
      (s.venceu?'Aventura concluída':p.historia?.missoes[s.missoesFeitas?.length || 0]?.titulo || 'Exploração livre');
    pintar(ctx,p.interface.widgets,s,objetivo);
  }

  // O tema dura apenas durante a partida. Os controles originais preservam seus eventos e atributos.
  let tema;
  function aplicar(p,s) {
    if (typeof document==='undefined') return;
    const partida=document.getElementById('partida');
    if (tema && (tema.partida!==partida || tema.config!==p.interface || !s)) {
      tema.folha.remove();
      for (const b of tema.botoes.values()) b.remove();
      tema=null;
    }
    if (!partida || !s || !p.interface) return;
    if (!tema) {
      validar(p);
      const folha=document.createElement('style');
      document.head.append(folha);
      tema={partida,folha,config:p.interface,botoes:new Map(),abertas:new Set()};
      for (const j of p.interface.janelas) {
        if (j.visivel) continue;
        const botao=document.createElement('button');
        botao.type='button';
        botao.dataset.janela=j.id;
        botao.setAttribute('aria-controls',j.id);
        botao.onclick=() => {
          if (tema.abertas.has(j.id)) tema.abertas.delete(j.id);
          else tema.abertas.add(j.id);
          atualizar(tema);
        };
        partida.append(botao);
        tema.botoes.set(j.id,botao);
      }
    }
    if (tema.combate!==!!s.combate) {
      tema.combate=!!s.combate;
      atualizar(tema);
    }
  }
  function atualizar(t) {
    let css='#partida:not([hidden]){display:flex;flex-direction:column;gap:8px}'+
      '#partida>*{min-width:0;max-width:100%;overflow-wrap:anywhere}'+
      '#partida>.linha{flex-wrap:wrap}#partida hr{width:100%}'+
      '#partida button{white-space:normal;overflow-wrap:anywhere;min-width:0}'+
      '#partida #destinos{grid-template-columns:repeat(auto-fit,minmax(min(108px,100%),1fr))}';
    t.config.janelas.forEach((j,i) => {
      const botao=t.botoes.get(j.id);
      const ordem=(i-4)*3;
      const visivel=j.visivel || t.abertas.has(j.id) || (j.id==='acoes' && t.combate);
      if (botao) {
        botao.style.order=ordem;
        botao.hidden=j.id==='acoes' && t.combate;
        botao.textContent=(visivel?'Recolher ':'Abrir ')+nomes[j.id];
        botao.setAttribute('aria-expanded',String(visivel));
      }
      const alvo='#partida #'+j.id;
      const titulo=j.id==='objetivo'?'#partida #meta':j.id==='destinos'?'#partida>h3':'';
      const esconder=visivel?'':'display:none;';
      const cores='background:'+j.fundo+';color:'+j.cor+';';
      if (titulo) css+=titulo+'{order:'+(ordem+1)+';'+esconder+cores+'padding:6px 10px;margin:0;border-radius:8px}';
      css+=alvo+'{order:'+(ordem+2)+';'+esconder+cores+'font-size:'+j.tamanho+'px;padding:10px;margin:0;border-radius:9px}';
      css+=alvo+' button,'+alvo+' summary{font-size:'+j.tamanho+'px;color:'+j.cor+';background:'+j.fundo+'}';
      css+=alvo+' button:hover{border-color:'+j.cor+'}';
    });
    t.folha.textContent=css;
  }
  function montar(el,projeto,onChange) {
    let p=projeto, foco='vida', janela='objetivo';
    function criar(pai,tag,texto='') {
      const item=document.createElement(tag);
      item.textContent=texto;
      pai.append(item);
      return item;
    }
    function botao(pai,titulo,fn) {
      const b=criar(pai,'button',titulo);
      b.type='button';
      b.onclick=fn;
      return b;
    }
    function alterar(fn) {
      const novo={...p,interface:structuredClone(p.interface)};
      fn(novo);
      validar(novo);
      onChange(novo);
      p=novo;
      render();
    }
    function seletor(pai,titulo,lista,id,escolher) {
      const label=criar(pai,'label',titulo);
      const select=criar(label,'select');
      for (const v of lista) criar(select,'option',nomes[v.id]).value=v.id;
      select.value=id;
      select.onchange=() => {escolher(select.value);render();};
    }
    function editar(pai,titulo,tipo,valor,gravar,min,max) {
      const label=criar(pai,'label',titulo);
      const input=criar(label,'input');
      input.type=tipo;
      if (tipo==='checkbox') input.checked=valor;
      else input.value=valor;
      if (tipo==='number') {
        input.required=true;
        input.min=min;
        input.max=max;
      }
      input.onchange=() => {
        if (input.reportValidity()) gravar(tipo==='checkbox'?input.checked:tipo==='number'?input.valueAsNumber:input.value);
      };
    }
    function ordem(pai,chave,indice) {
      const linha=criar(pai,'div');
      linha.className='linha';
      const mover=delta => alterar(novo => {
        const lista=novo.interface[chave];
        lista.splice(indice+delta,0,lista.splice(indice,1)[0]);
      });
      const hud=chave==='widgets';
      botao(linha,hud?'Para trás':'Subir',() => mover(-1)).disabled=indice===0;
      botao(linha,hud?'Para frente':'Descer',() => mover(1)).disabled=indice===p.interface[chave].length-1;
    }
    function ajustar(w) {
      const caixa=tamanho(w);
      w.x=limitar(w.x,larguraTela-caixa.w);
      w.y=limitar(w.y,alturaTela-caixa.h);
    }
    function previa() {
      const canvas=criar(el,'canvas');
      canvas.width=larguraTela;
      canvas.height=alturaTela;
      canvas.setAttribute('aria-label','Prévia dos indicadores de jogo. Ajuste as coordenadas abaixo ou arraste.');
      canvas.style.cssText='width:100%;touch-action:none;cursor:grab;outline:1px solid #55746b;border-radius:8px';
      const ctx=canvas.getContext('2d'), fundo=document.querySelector('.cena canvas');
      const lista=structuredClone(p.interface.widgets);
      const exemplo={vida:18,vidaMax:24,mana:8,manaMax:12,ouro:34,minuto:530};
      function pintarPrevia() {
        ctx.fillStyle='#162b30';
        ctx.fillRect(0,0,larguraTela,alturaTela);
        if (fundo) ctx.drawImage(fundo,0,0,larguraTela,alturaTela);
        pintar(ctx,lista,exemplo,p.historia.missoes[0].titulo,foco);
      }
      pintarPrevia();
      if (fundo) requestAnimationFrame(() => {if (el.contains(canvas)) pintarPrevia();});
      const ponto=e => {
        const r=canvas.getBoundingClientRect();
        return {x:(e.clientX-r.left)*larguraTela/r.width,y:(e.clientY-r.top)*alturaTela/r.height};
      };
      let arrasto=null;
      canvas.onpointerdown=e => {
        if (arrasto || e.button!==0) return;
        const {x,y}=ponto(e);
        const w=lista.findLast(a => a.visivel && x>=a.x && x<a.x+tamanho(a).w && y>=a.y && y<a.y+tamanho(a).h);
        if (!w) return;
        canvas.setPointerCapture(e.pointerId);
        arrasto={id:e.pointerId,w,dx:x-w.x,dy:y-w.y};
        foco=w.id;
        canvas.style.cursor='grabbing';
        pintarPrevia();
      };
      canvas.onpointermove=e => {
        if (arrasto?.id!==e.pointerId) return;
        const {x,y}=ponto(e), {w,dx,dy}=arrasto;
        w.x=x-dx; w.y=y-dy;
        ajustar(w);
        pintarPrevia();
      };
      canvas.onpointerup=e => {
        if (arrasto?.id!==e.pointerId) return;
        canvas.onpointermove(e);
        const {w}=arrasto;
        arrasto=null;
        const original=p.interface.widgets.find(v => v.id===w.id);
        if (original.x===w.x && original.y===w.y) render();
        else alterar(n => n.interface.widgets=lista);
      };
      canvas.onpointercancel=canvas.onlostpointercapture=e => {
        if (arrasto?.id===e.pointerId) {arrasto=null; render();}
      };
    }
    function render() {
      el.replaceChildren();
      criar(el,'h3','Interface da partida');
      if (!p.interface) {
        criar(el,'p','Posicione os indicadores na tela e ajuste os menus sem alterar o cenário.');
        botao(el,'Personalizar interface',() => alterar(n => n.interface=padrao()));
        return;
      }
      criar(el,'p','Arraste um indicador na prévia ou ajuste X e Y. O cenário usa 900 × 590 pixels.');
      previa();
      const {widgets,janelas}=p.interface;
      const id=widgets.findIndex(w => w.id===foco), w=widgets[id];
      const hud=criar(el,'fieldset');
      criar(hud,'legend','Indicadores');
      seletor(hud,'Elemento',widgets,foco,k => foco=k);
      const gravar=k => v => alterar(n => {
        const atual=n.interface.widgets[id];
        atual[k]=v;
        ajustar(atual);
      });
      editar(hud,'Mostrar no cenário','checkbox',w.visivel,gravar('visivel'));
      const linha=criar(hud,'div');
      linha.className='linha';
      editar(linha,'X','number',w.x,gravar('x'),0,larguraTela-tamanho(w).w);
      editar(linha,'Y','number',w.y,gravar('y'),0,alturaTela-tamanho(w).h);
      editar(linha,'Fonte','number',w.tamanho,gravar('tamanho'),14,28);
      editar(hud,'Texto e barra','color',w.cor,gravar('cor'));
      ordem(hud,'widgets',id);

      const painel=criar(el,'fieldset');
      criar(painel,'legend','Janelas e menus');
      seletor(painel,'Janela',janelas,janela,k => janela=k);
      const pos=janelas.findIndex(j => j.id===janela), j=janelas[pos];
      const definir=k => v => alterar(n => n.interface.janelas[pos][k]=v);
      editar(painel,'Começar aberta','checkbox',j.visivel,definir('visivel'));
      editar(painel,'Fonte','number',j.tamanho,definir('tamanho'),12,22);
      const cores=criar(painel,'div');
      cores.className='linha';
      editar(cores,'Texto','color',j.cor,definir('cor'));
      editar(cores,'Fundo','color',j.fundo,definir('fundo'));
      ordem(painel,'janelas',pos);
      for (const v of janelas) {
        const amostra=criar(painel,'div',(v.visivel?'':'▸ ')+nomes[v.id]);
        amostra.style.cssText='padding:8px;margin-top:4px;border-radius:6px';
        amostra.style.background=v.fundo;
        amostra.style.color=v.cor;
        amostra.style.fontSize=v.tamanho+'px';
        if (v===j) amostra.style.outline='1px solid currentColor';
      }
      criar(painel,'p','Menus recolhidos podem ser abertos durante a partida. As ações aparecem automaticamente no combate.');
      botao(el,'Restaurar padrão',() => alterar(n => n.interface=padrao()));
      botao(el,'Usar interface clássica',() => alterar(n => {delete n.interface;}));
    }
    render();
  }
  const api={padrao,validar,aplicar,desenhar,montar};
  if (typeof module!=='undefined') module.exports=api;
  else globalThis.Painel=api;
})();
