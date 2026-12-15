const test=require('node:test');
const assert=require('node:assert/strict');
const vento=require('../vento-cidade.js');

test('cada ciclo sustenta a pose e fecha depois dos seus 6 a 8 quadros',()=>{
  for(const [tipo,n] of Object.entries({arvore:8,arbusto:7,flores:6,bandeira:8,tecido:8})){
    const p={tipo,x:42,y:17,w:32,h:40,pe:56};
    const {passo}=vento.perfis[tipo],indices=new Set();
    for(let i=0;i<n;i++){
      const inicio=(i+.1)*passo,indice=vento.quadro(p,inicio);
      indices.add(indice);
      assert.equal(vento.quadro(p,(i+.9)*passo),indice);
      assert.equal(vento.quadro(p,inicio+n*passo),indice);
    }
    assert.equal(indices.size,n);
  }
});

test('faixas de copa e de tecido se encontram sem deslocar a raiz ou a corda',()=>{
  for(const tipo of Object.keys(vento.perfis)){
    const p={tipo,x:70,y:30,w:25,h:42,pe:71},perfil=vento.perfis[tipo];
    const pendente=tipo==='bandeira'||tipo==='tecido',ponta=pendente?72:30,pe=pendente?30:71;
    const apoio=pe+(ponta-pe)*perfil.apoio,junta=pe+(ponta-pe)*perfil.junta;
    for(let i=0;i<perfil.ponta.length;i++){
      const transforms=[],ctx={save(){},restore(){},beginPath(){},clip(){},rect(){},
        transform(a,b,c,d,e,f){transforms.push([c,e]);}};
      let draws=0;
      assert.ok(vento.desenhar(ctx,p,()=>draws++,(i+.5)*perfil.passo,1,1));
      assert.equal(draws,3);
      const dx=(faixa,y)=>transforms[faixa][0]*y+transforms[faixa][1];
      assert.equal(dx(0,pe),0);
      assert.ok(Math.abs(dx(1,apoio))<1e-8);
      assert.ok(Math.abs(dx(1,junta)-dx(2,junta))<1e-8);
      const camera={left:42,top:19,scale:2.35},k=camera.scale;
      const origin=[k,0,0,k,-camera.left*k,-camera.top*k];
      let matrix=origin;
      const bands=[];
      vento.desenhar({setTransform(...args){matrix=args;}},p,null,(i+.5)*perfil.passo,1,1,
        ()=>bands.push(matrix),camera);
      assert.equal(bands.length,3);
      for(const [j,m] of bands.entries()){
        assert.ok(Math.abs(m[2]-k*transforms[j][0])<1e-8);
        assert.ok(Math.abs(m[4]-k*(transforms[j][1]-camera.left))<1e-8);
      }
      assert.deepEqual(matrix,origin);
    }
  }
  assert.equal(vento.desenhar(null,{tipo:'rocha'},()=>assert.fail(),2,1,1),false);
});
