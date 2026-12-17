(()=>{
  'use strict';
  const {Sistemas:S,Narrativa:N,Efeitos:E,VaalaraGrade:G}=typeof module==='undefined'?globalThis:{
    Sistemas:require('./sistemas'),Narrativa:require('./narrativa'),Efeitos:require('./efeitos'),VaalaraGrade:require('../grade')};
  const unicos=['@HPNnFG','@D','@P'];
  const comuns=['.T~*M','.BAC','.T~*MX'];
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  const distancia=(a,b)=>Math.abs(a%9-b%9)+Math.abs(Math.floor(a/9)-Math.floor(b/9));
  const texto=t=>typeof t==='string'&&t.trim().length>0&&t.length<=48;
  const livre=c=>'.@*M'.includes(c);
  function validar(p,jogar=true){
    if(p?.versao!==2||!texto(p.nome)||![0,2].includes(p.areia)||
      !Array.isArray(p.locais)||p.locais.length!==3||!p.locais.every(texto)||
      !Array.isArray(p.mapas)||p.mapas.length!==3)throw Error('Confira versão, título e regiões.');
    S.validar(p.sistemas); N.validar(p.narrativa); E.validar(p.efeitos);
    p.mapas.forEach((linhas,z)=>{
      if(!Array.isArray(linhas)||linhas.length!==9||!linhas.every(l=>typeof l==='string'&&l.length===9))
        throw Error('Mapa inválido em '+p.locais[z]);
      const m=linhas.join('');
      if([...m].some(c=>!(unicos[z]+comuns[z]).includes(c))||
        [...unicos[z]].some(c=>m.split(c).length!==2))throw Error('Confira as peças de '+p.locais[z]);
      if(!jogar)return;
      const a=m.indexOf('@'), cells=[...m].map(livre);
      const {list}=G.buscar(9,9,cells,a,null,dirs);
      for(let i=0;i<81;i++){
        if('HPNnFGDXBAC'.includes(m[i])&&!list.some(j=>distancia(i,j)===1)||
           '*M'.includes(m[i])&&!list.includes(i))
          throw Error(p.locais[z]+' · acesso bloqueado na coluna '+(i%9+1)+', linha '+(1+Math.floor(i/9)));
      }
      if(z===1&&(m.indexOf('D')<72||m.indexOf('D')!==a+9))throw Error('A saída da casa precisa ficar na frente do início.');
    });
    if(jogar){
      const m=p.mapas.flat().join('');
      for(const q of p.narrativa.missoes){
        if(q.campo==='vitorias'&&!m.includes('X')||['minerio','equipado'].includes(q.campo)&&!m.includes('M'))
          throw Error('Falta uma peça para a missão '+q.titulo);
      }
    }
    return p;
  }
  function pintar(p,z,i,c){
    if(!Number.isInteger(i)||i<0||i>80||c.length!==1||!(unicos[z]+comuns[z]).includes(c))throw Error('Peça inválida.');
    const m=[...p.mapas[z].join('')];
    if(m[i]===c)return p;
    if(unicos[z].includes(m[i]))throw Error('Mova esta peça pela paleta antes de substituir.');
    if(z===1&&'D@'.includes(c)){
      const porta=c==='D'?i:i+9;
      if(porta<72||porta>80)throw Error('Posicione a porta na última linha ou o início na penúltima.');
      m[m.indexOf('D')]='.';m[m.indexOf('@')]='.';
      m[porta]='D';m[porta-9]='@';
    }else{
      if(unicos[z].includes(c))m[m.indexOf(c)]='.';
      m[i]=c;
    }
    const mapas=p.mapas.slice();
    mapas[z]=m.join('').match(/.{9}/g);
    return {...p,mapas};
  }
  function iniciar(p){
    validar(p);
    return {...S.iniciar(p.sistemas),...N.iniciar(p.narrativa),zona:0,
      pos:p.mapas[0].join('').indexOf('@'),removidos:[],volta:null};
  }
  function mapa(p,s){
    const m=[...p.mapas[s.zona].join('')];
    for(const i of s.removidos)if(Math.floor(i/81)===s.zona)m[i%81]='.';
    if(!s.zona){
      const a=m.indexOf('N'),b=m.indexOf('n');
      m[a]=m[b]='.';
      m[N.posicao(s,p.narrativa)?b:a]='N';
    }
    return m;
  }
  function rota(p,s,i){
    if(!Number.isInteger(i)||i<0||i>80||s.combate||s.vida<=0)return null;
    const m=mapa(p,s),cells=m.map(livre);
    if('~T'.includes(m[i]))return null;
    const {list,prev}=G.buscar(9,9,cells,s.pos,null,dirs);
    let j=list.find(k=>distancia(i,k)===(cells[i]?0:1));
    if(j===undefined)return null;
    const caminho=[];
    for(;j!==s.pos;j=prev[j])caminho.unshift(j);
    return caminho;
  }
  function passo(p,s,i){
    if(!Number.isInteger(i)||i<0||i>=81||distancia(s.pos,i)!==1||s.combate||s.vida<=0)return false;
    const c=mapa(p,s)[i];
    if(!livre(c))return false;
    s.pos=i;
    if('*M'.includes(c)){
      s.removidos.push(s.zona*81+i);
      return S.acao(s,c==='*'?'fruta':'minerio',p.sistemas);
    }
    return true;
  }
  function perto(p,s,c){
    return mapa(p,s).some((v,i)=>v===c&&distancia(s.pos,i)===1);
  }
  function acao(p,s,tipo,indice){
    if(s.vida<=0&&tipo!=='dormir')return 'Descanse para recuperar a vida.';
    if(s.combate&&!['atacar','magia','fugir'].includes(tipo))return 'Termine o combate.';
    const alvo={plantar:'F',regar:'F',colher:'F',alimentar:'G',encontrar:'X',conversar:'N'};
    if(alvo[tipo]&&!perto(p,s,alvo[tipo]))return 'Aproxime-se para interagir.';
    if(tipo==='conversar')return N.interagir(s,p.narrativa);
    if(!['plantar','regar','colher','alimentar','encontrar','comprar','vender','forjar','equipar','dormir','atacar','magia','fugir'].includes(tipo))
      throw Error('Ação desconhecida.');
    if(tipo==='encontrar'){
      const alvo=mapa(p,s).findIndex((v,i)=>v==='X'&&distancia(i,s.pos)===1&&(indice==null||indice===i));
      if(alvo<0)return 'Criatura fora de alcance.';
      s.inimigo=s.zona*81+alvo;
    }
    const antes=s.vitorias;
    const msg=S.acao(s,tipo,p.sistemas);
    if(s.vitorias>antes&&s.inimigo!=null)s.removidos.push(s.inimigo);
    if(!s.combate)s.inimigo=null;
    if(tipo==='dormir'){
      s.removidos=[];
      if(mapa(p,s)[s.pos]==='N')s.pos=p.mapas[s.zona].join('').indexOf('@');
    }
    return msg;
  }
  function interagir(p,s,i){
    if(rota(p,s,i)?.length!==0)return '';
    const c=mapa(p,s)[i];
    if(c==='H'||c==='P'||c==='D'){
      if(s.zona===0){
        s.volta=s.pos;
        s.zona=c==='H'?1:2;
        s.pos=p.mapas[s.zona].join('').indexOf('@');
      }else{
        s.zona=0;s.pos=s.volta;s.volta=null;
        if(mapa(p,s)[s.pos]==='N')s.pos=p.mapas[0].join('').indexOf('@');
      }
      return p.locais[s.zona];
    }
    if(c==='X')return acao(p,s,'encontrar',i);
    if(c==='N')return acao(p,s,'conversar');
    if(c==='B')return acao(p,s,'dormir');
    return ({F:'Use os controles da horta.',G:'Use a ação de alimentar.',A:'Uma poltrona confortável.',C:'Louça guardada para o jantar.'})[c]||'';
  }
  const api={iniciar,validar,pintar,mapa,rota,passo,interagir,acao,perto,unicos,comuns};
  if(typeof module!=='undefined')module.exports=api;
  else globalThis.MundoLab=api;
})();

