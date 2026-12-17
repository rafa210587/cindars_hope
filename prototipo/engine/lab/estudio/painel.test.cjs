const test=require('node:test');
const assert=require('node:assert/strict');
const Painel=require('./painel');

test('formato 3 não cria tema nem sobreposição e os padrões são independentes', () => {
  Painel.validar({});
  Painel.aplicar({},{});
  Painel.desenhar(null,{},{},0);
  const c=Painel.padrao();
  c.widgets[0].x=250;
  assert.notEqual(Painel.padrao().widgets[0].x,250);
  Painel.validar({interface:c});
});
test('recusa posições fora do quadro, injeção de CSS e listas incompletas ou duplicadas', () => {
  for (const alterar of [
    c => c.widgets[0].x=-1,
    c => c.widgets[1].y=589,
    c => c.widgets[4].tamanho=80,
    c => c.widgets[4].x=461,
    c => c.widgets[0].id='mana',
    c => c.janelas.pop(),
    c => c.janelas[0].cor='#ffffff;display:none',
    c => c.janelas[1].fundo='url(test)',
    c => c.janelas[2].visivel=1,
    c => c.janelas[3].estilo='position:fixed',
    c => c.janelas[0].tamanho=11
  ]) {
    const c=Painel.padrao();
    alterar(c);
    assert.throws(() => Painel.validar({interface:c}));
  }
});
function contexto() {
  const textos=[];
  return {
    textos,save(){},restore(){},beginPath(){},roundRect(){},fill(){},stroke(){},fillRect(){},
    measureText(t){return {width:t.length*10};},
    fillText(t,x,y){textos.push({t,x,y});}
  };
}
test('indicadores acompanham o relógio, a ordem das camadas e a visibilidade', () => {
  const p={interface:Painel.padrao()},s={vida:12,vidaMax:25,mana:6,manaMax:10,ouro:49,minuto:485};
  p.interface.widgets[0].visivel=false;
  p.interface.widgets.reverse();
  const ctx=contexto();
  Painel.desenhar(ctx,p,s,0);
  assert.deepEqual(ctx.textos.map(t => t.t),['Exploração livre','08:05','49 ouro','Mana 6/10']);
});
function dom(t) {
  const ctx=contexto();
  function criar(tag) {
    return {
      tag,style:{},dataset:{},filhos:[],
      append(v){v.pai=this;this.filhos.push(v);},
      replaceChildren(){this.filhos=[];},
      setAttribute(k,v){this[k]=v;},
      remove(){this.pai.filhos=this.pai.filhos.filter(n => n!==this);},
      getContext(){return ctx;},setPointerCapture(){},
      getBoundingClientRect(){return {left:10,top:15,width:450,height:295};}
    };
  }
  const partida=criar('div'), head=criar('head');
  globalThis.document={head,createElement:criar,querySelector:()=>null,getElementById:k => k==='partida'?partida:null};
  t.after(() => {Painel.aplicar({},null);delete globalThis.document;});
  return {partida,head,criar};
}
test('arraste em miniatura aplica uma única edição proporcional sem alterar a origem', t => {
  const {criar}=dom(t);
  const raiz=criar('div'),p={interface:Painel.padrao(),historia:{missoes:[{titulo:'Feira'}]}};
  const mudancas=[];
  Painel.montar(raiz,p,v => mudancas.push(v));
  const canvas=raiz.filhos.find(n=>n.tag==='canvas');
  const evento={button:0,pointerId:42,clientX:34,clientY:30};
  canvas.onpointerdown(evento);
  canvas.onpointermove({...evento,clientX:84,clientY:60});
  assert.equal(mudancas.length,0);
  canvas.onpointerup({...evento,clientX:84,clientY:60});
  assert.equal(mudancas.length,1);
  const w=mudancas[0].interface.widgets[0];
  assert.deepEqual([w.x,w.y],[116,76]);
  assert.equal(p.interface.widgets[0].x,16);
});
test('ações recolhidas abrem durante combate e o editor recupera os controles originais', t => {
  const {partida,head,criar}=dom(t);
  const salvar=criar('button');
  partida.append(salvar);
  const p={interface:Painel.padrao()};
  p.interface.janelas[2].visivel=false;
  Painel.aplicar(p,{});
  const abrir=partida.filhos[1];
  assert.equal(abrir['aria-expanded'],'false');
  abrir.onclick();
  assert.equal(abrir['aria-expanded'],'true');
  abrir.onclick();
  Painel.aplicar(p,{combate:true});
  assert.equal(abrir.hidden,true);
  assert.equal(abrir['aria-expanded'],'true');
  assert.equal(head.filhos.length,1);
  Painel.aplicar(p,null);
  assert.deepEqual(partida.filhos,[salvar]);
  assert.equal(head.filhos.length,0);
});
