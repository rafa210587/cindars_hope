'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const M=require('./manequim');
const ler=arquivo=>fs.readFileSync(path.join(__dirname,'..',arquivo+'.js'),'utf8');
const scripts=['aldeia-dados','rotinas-cidade','arcos-visuais','arsenal-visual','personagem-quadros',
  'piloto-catalogo','piloto-tecnicas','piloto-corpo','piloto-elementos','piloto-arte','elenco-articulado','habitantes-animados'];
const env=vm.createContext({});
for (const nome of scripts) vm.runInContext(ler(nome),env,{filename:nome});
const {Piloto:P,Oficina:O,Mostruario:catalogo}=vm.runInContext('({Piloto,Oficina,Mostruario})',env);
const H=env.HabitantesAnimados,E=env.ElencoArticulado,perfis=env.RotinasCidade.profiles;
function ator(key,i,d,moving=true) {
  const a=H.body(key,'npc',{x:20,y:30,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),
    distance:d,moving,sinceStop:d/6},H.porte(key,'town'),d/6);
  a.activity=moving?'walk':'idle';
  return a;
}
function bancada() {
  const imagens=[],area={};
  let raster=0;
  const pintar=new Proxy({
    drawImage:(...a)=>imagens.push(a),fillRect:()=>raster++,
    createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})
  },{get:(o,k)=>o[k]??(()=>{})});
  const tela={drawImage:(...args)=>imagens.push(args),save(){},restore(){}};
  const api=M.criar({Piloto:P,Oficina:O,HabitantesAnimados:H,ElencoArticulado:E,Manequim:env.Manequim,
    superficie:()=>({getContext:()=>pintar})});
  return {api,tela,imagens,raster:()=>raster};
}
function conferir(p) {
  assert.equal(p.limbs.length,2);
  const sockets=M.sockets(p);
  for (const [k,v] of Object.entries(sockets)) assert.ok(v.length>=2 && v.every(Number.isFinite),k);
  assert.equal(sockets.maoD,p.limbs[1].hand);
  assert.equal(sockets.maoE,p.limbs[0].hand);
  assert.equal(sockets.arma,p.limbs[p.bow?0:1].hand);
  const planos=M.camadas(p,{});
  assert.equal(new Set([...planos.distantes,...planos.proximos]).size,2);
  assert.equal(new Set(planos.pernas).size,2);
}

test('30 perfis preservam 8 rumos, caminhada de 20 quadros, repouso de 12 e ambas as rotinas de ofício',()=>{
  assert.equal(Object.keys(perfis).length,30);
  for(const [key,perfil] of Object.entries(perfis)) for(let i=0;i<8;i++){
    const apoio=new Set();
    for(let f=0;f<20;f++){
      const a=ator(key,i,f);
      const {opt,frame}=E.options(a,H.workPose(a),'folha',()=>null);
      const p=P.pose(opt,frame);
      conferir(p);
      assert.equal(a.stepFrame,H.gait(key,i,f).stepFrame);
      assert.equal(frame,f);
      assert.equal(i,p.i);
      apoio.add(JSON.stringify([p.limbs[0].foot,p.limbs[1].foot]));
    }
    assert.ok(apoio.size>=10,key+' '+i);
    const a=ator(key,i,0,false);
    const {opt}=E.options(a,null,'folha',()=>null);
    for(let f=0;f<12;f++) conferir(P.pose(opt,f));
    for(const [verbo] of [perfil.work,perfil.after]) for(let f=0;f<6;f++){
      const t=H.period(verbo)*(f+.15)/6;
      const b={...a,activity:verbo,clock:t,sinceStop:t};
      const work=H.workPose(b), {opt,frame}=E.options(b,work,'folha',s=>s);
      assert.equal(work.frame,f);
      assert.ok(Number.isFinite(work.contact));
      conferir(P.pose(opt,frame));
    }
    const {opt:aliado,native}=E.companion(key,P.dirs[i],'folha');
    assert.equal(aliado.costume.skin,native.skin);
    for(const costume of [native,aliado.costume]) {
      const opt={...aliado,costume,action:'walk',dir:P.dirs[i],id:'weapon_sword_iron',inHand:true};
      conferir(P.pose(opt,4));
    }
  }
});

test('o protagonista conserva contatos de mãos, pés e escudo no repertório completo do piloto',()=>{
  const {api}=bancada();
  let quadros=0;
  for(const [id,arma] of Object.entries(catalogo.slots.weapons)) for(const dir of P.dirs) {
    for(const acao of Object.keys(P.actions)) {
      if ((['bow','crossbow'].includes(arma.family)?['guard','light','heavy']:['aim','shot']).includes(acao)) continue;
      for(let f=0;f<P.frames(acao,id);f++) {
        const m=api.pose({dir,acao,quadro:f,opcoes:{id,carry:'hand',empty:false,shield:true}});
        conferir(m.pose);
        assert.equal(!!m.pose.buckler,!arma.two);
        assert.ok(m.passo.every(Number.isFinite));
        quadros++;
      }
    }
  }
  assert.ok(quadros>50000);
});

test('civil preserva folha, adorno, contato e pose da apresentação nativa de cada morador',()=>{
  const {api,tela,imagens}=bancada();
  let objetos=0;
  for(const [key,perfil] of Object.entries(perfis)) {
    const a=ator(key,2,0,false);
    a.activity=perfil.work[0];
    a.clock=a.sinceStop=H.period(a.activity)/3;
    const antes=JSON.stringify(a);
    imagens.length=0;
    const out=api.civil(tela,a,'folha-'+key,url=>url);
    assert.equal(out.contato,H.workPose(a).contact);
    assert.equal(JSON.stringify(a),antes);
    assert.ok(imagens.some(([img])=>img==='folha-'+key),key);
    if (imagens.some(([img])=>img==='arte/habitantes/oficios.png')) objetos++;
    assert.ok(out.pontos.maoD.every(Number.isFinite));
    const n=imagens.length;
    api.civil(tela,{...a,x:a.x+80},'folha-'+key,url=>url);
    assert.equal(imagens.length,n+1,'reutiliza a superfície de '+key);
  }
  assert.ok(objetos>0);
});

test('o ajudante desenha volumes e sete camadas sem repetir a rasterização por deslocamento',()=>{
  const {api,tela,imagens,raster}=bancada(),ordem=[];
  const paleta={pele:'#dda05e',tecido:'#498',manga:'#d4a273'};
  const op={x:1,y:12,dir:'left',acao:'walk',fase:.2,roupa:'avental',paleta,altura:66,arma:true,
    desenharCamada:(ctx,slot)=>ordem.push(slot),
    texturas:{cabeca:{imagem:'rosto',socket:'cabeca',recorte:[0,0,22,24,11,12]}}};
  const a=api.desenhar(tela,op),total=raster();
  assert.ok(total>100);
  assert.deepEqual(ordem,M.ordem);
  assert.equal(imagens.filter(t=>t[0]==='rosto').length,1);
  const b=api.desenhar(tela,{...op,x:101});
  assert.equal(b.pontos.maoE[0]-a.pontos.maoE[0],100);
  assert.equal(total,raster());
  api.desenhar(tela,{...op,paleta:{tecido:'#157c97'}});
  assert.ok(raster()>total);
  api.limpar(tela);
  api.desenhar(tela,op);
  assert.equal(ordem.length,21);
  api.desenhar(tela,{...op,semCache:true});
  api.desenhar(tela,{...op,semCache:true});
  assert.equal(ordem.length,35);
  api.desenhar(tela,op);
  assert.equal(ordem.length,35);
  api.desenhar(tela,{...op,revisao:1});
  assert.equal(ordem.length,42);
  assert.throws(()=>api.pose({acao:'desconhecida'}));
  assert.throws(()=>api.pose({quadro:99}));
});

test('a oficina recebe a roupa de cada aliado e devolve a pose que pintou nas oito direções',()=>{
  const {api,tela}=bancada();
  for(const key of Object.keys(perfis)) for(const dir of P.dirs) {
    const {opt,native}=E.companion(key,dir,'folha');
    for (const costume of [native,opt.costume]) {
      let pose;
      const op={...opt,dir,id:'weapon_sword_iron',costume,empty:false,inHand:true,carry:'hand',shield:true,action:'walk',
        insignia:(ctx,p)=>{pose=p;}};
      const saida=api.nativo(tela,'folha',op,4,{apoio:0});
      assert.ok(pose,key);
      const [x,y]=P.rootStep(op,4);
      for (const [id,[px,py]] of Object.entries(M.sockets(pose))) {
        assert.equal(saida.pontos[id][0],px+x);
        assert.equal(saida.pontos[id][1],py+y);
      }
    }
  }
});

test('o núcleo instalado separadamente não sobrescreve o manequim do jogo',()=>{
  vm.runInContext(ler('manequim'),env);
  const anterior=env.Manequim;
  vm.runInContext(ler('engine/manequim'),env);
  assert.equal(env.Manequim,anterior);
  assert.ok(env.ManequimEngine.pose({dir:'left'}).pose.dx<0);
});

test('o JSON de medidas valida todos os IDs, completa chaves e não compartilha valores',()=>{
  const base={legs:1,chest:1,waist:1,hem:1,arms:1};
  const tabela={npc_brumdar:{legs:1.27,waist:1.06,hem:1.16,arms:1.16},outro:{arms:.8,chest:1.4}};
  const a=M.medidas(tabela,'npc_brumdar');
  assert.deepEqual(a,{...base,...tabela.npc_brumdar});
  a.legs=1;
  assert.equal(tabela.npc_brumdar.legs,1.27);
  assert.deepEqual(M.medidas(tabela,'ausente'),base);
  assert.deepEqual(M.medidas(tabela,'outro'),{...base,...tabela.outro});
  for (const valor of [null,[],1,'1',{arm:1},{legs:.79},{chest:1.401},{waist:NaN},{hem:Infinity},
    {arms:'1'},{chest:undefined},JSON.parse('{"__proto__":1}')]) {
    assert.throws(()=>M.medidas({...tabela,outro:valor},'npc_brumdar'));
  }
  for(const invalida of [null,'',[],{'':{}},JSON.parse('{"__proto__":{}}')]) {
    assert.throws(()=>M.medidas(invalida,'ausente'));
  }
});

test('cada medida muda o desenho, preserva o relógio e não desloca os encaixes',()=>{
  const {api,tela,raster}=bancada();
  for(const roupa of ['tunica','manto','avental']) {
    const op={roupa,acao:'walk',quadro:4,dir:'downright',contato:.8};
    const inicio=raster(),base=api.desenhar(tela,op),peso=raster()-inicio;
    api.desenhar(tela,{...op,medidas:api.medidas({},'padrao')});
    assert.equal(raster()-inicio,peso);
    for (const nome of ['legs','chest','waist','hem','arms']) {
      let anterior=raster();
      const medidas={[nome]:1.4};
      assert.deepEqual(api.desenhar(tela,{...op,medidas}),base);
      assert.ok(raster()-anterior>peso,roupa+' '+nome);
      anterior=raster();
      api.desenhar(tela,{...op,medidas:{...medidas}});
      assert.equal(raster(),anterior);
      medidas[nome]=.8;
      assert.deepEqual(api.desenhar(tela,{...op,medidas}),base);
      assert.ok(raster()-anterior<peso && raster()>anterior);
    }
  }
  assert.throws(()=>api.desenhar(tela,{medidas:{hem:1.5}}));
});

test('o ateliê nativo recebe a prévia sem mutar o ator e o cache respeita troca de medida',()=>{
  if (!env.Manequim) vm.runInContext(ler('manequim'),env);
  const {api,tela,raster,imagens}=bancada();
  for(const key of ['npc_mara','npc_brumdar']) {
    const a=ator(key,1,4),antes=JSON.stringify(a);
    const medir=()=>raster()+imagens.length;
    const pintar=hem=>api.civil(tela,a,'folha',url=>url,{medidas:{hem}});
    const normal=pintar(1);
    const n=medir();
    assert.deepEqual(pintar(1),normal);
    assert.equal(medir(),n+1);
    assert.deepEqual(pintar(1.4),normal);
    assert.ok(medir()>n+2,key);
    assert.equal(JSON.stringify(a),antes);
  }
});
