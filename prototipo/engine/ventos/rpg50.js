'use strict';
(()=>{
 const legado=()=>typeof module==='undefined'?globalThis.LegadoRpg52:require('./legadorpg52');
 const locais={combate:'Arena',escola:'Escola',loja:'Mercado',oficina:'Oficina',fazenda:'Fazenda',tudo:'Todos os serviços'};
 const grupos={itens:'Itens',classes:'Classes',talentos:'Árvore de talentos',inimigos:'Inimigos',receitas:'Receitas',cultivos:'Culturas',animais:'Rebanhos'};
 const tipos={material:'Material',arma:'Arma',armadura:'Armadura',pocao:'Poção'};
 const efeitos={dano:'Dano',cura:'Cura',veneno:'Veneno',gelo:'Congelamento',escudo:'Escudo'};
 const ia={caca:'Perseguir',tiro:'Manter distância',furia:'Fúria com pouca vida'};
 const rotulos={nome:'Nome',tipo:'Categoria',valor:'Preço de compra',forca:'Potência',duracao:'Durabilidade',inicio:'Quantidade inicial',vida:'Vida',mana:'Mana',ataque:'Ataque',defesa:'Defesa',classe:'Classe',anterior:'Talento necessário',nivel:'Nível',efeito:'Efeito',custo:'Custo em mana',recarga:'Recarga em pulsos',alcance:'Alcance',cerebro:'Comportamento',velocidade:'Velocidade',intervalo:'Pulsos entre ataques',xp:'Experiência',moedas:'Moedas',produto:'Produto',insumo:'Ingrediente',quantidade:'Quantidade necessária',unidades:'Produção',dias:'Dias',semente:'Semente',racao:'Ração',inimigo:'Inimigo local',limite:'Capacidade inicial',expansao:'Custo de expansão',pontos:'XP por nível',ritmo:'Milissegundos por pulso',irrigacao:'Custo de irrigação',reparo:'Custo do reparo'};
 const item=(nome,tipo,valor,forca,duracao,inicio)=>({nome,tipo,valor,forca,duracao,inicio});
 function criar(){
   return {limite:3,expansao:6,pontos:10,ritmo:150,irrigacao:4,reparo:2,postos:[],
    itens:[item('Madeira','material',2,0,1,5),item('Sabre','arma',12,4,15,1),item('Gibão','armadura',9,2,12,1),item('Tônico','pocao',4,8,1,2),item('Sementes','material',1,0,1,5),item('Trigo','material',6,0,1,3),item('Leite','material',8,0,1,0)],
    classes:[{nome:'Guardião',vida:42,mana:18,ataque:6,defesa:2},{nome:'Oráculo',vida:28,mana:38,ataque:4,defesa:1}],
    talentos:[{nome:'Brasa',classe:0,anterior:0,nivel:1,efeito:'dano',forca:9,custo:3,recarga:5,alcance:310},
      {nome:'Raízes',classe:0,anterior:1,nivel:2,efeito:'veneno',forca:4,custo:4,recarga:10,alcance:290},
      {nome:'Fôlego',classe:0,anterior:0,nivel:1,efeito:'cura',forca:12,custo:3,recarga:12,alcance:0}],
    inimigos:[{nome:'Lobo',vida:18,ataque:6,defesa:0,cerebro:'caca',velocidade:8,intervalo:10,alcance:44,xp:12,moedas:5,produto:1}],
    receitas:[{nome:'Talhar sabre',insumo:1,quantidade:3,produto:2,unidades:1}],
    cultivos:[{nome:'Trigo',semente:5,produto:6,dias:1,unidades:3}],
    animais:[{nome:'Vaca',racao:6,produto:7,dias:1,unidades:1,inicio:2}]};
 }
 const ok=(v,t)=>{if(!v)throw Error('RPG · '+t)};
 const int=(x,min=0,max=9999)=>Number.isInteger(x)&&x>=min&&x<=max;
 const alternativas={tipo:tipos,efeito:efeitos,cerebro:ia};
 const refs={classe:'classes',anterior:'talentos',inimigo:'inimigos',produto:'itens',insumo:'itens',racao:'itens',semente:'itens'};
 const fixos=['limite','expansao','pontos','ritmo','irrigacao','reparo'];
 const iguais=(v,d)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===Object.keys(d).length&&Object.keys(d).every(k=>Object.hasOwn(v,k));
 const poderes={dano:'Dano direto',cura:'Recuperar vida',escudo:'Absorver dano',gelo:'Imobilizar',veneno:'Dano por segundo',marca:'Bônus por golpe',dreno:'Roubar vida',esquiva:'Evitar golpes',agilidade:'Acelerar movimento e golpes',reparo:'Restaurar durabilidade',rega:'Regar lotes',mana:'Restaurar mana'};
 const ofensiva=h=>h.dano>0||['gelo','veneno','marca','dreno'].includes(h.efeito);
 const raio=h=>h.alcance*48;
 const pulsos=(r,segundos)=>Math.ceil(segundos*1000/r.ritmo);
 function validar(p){
   const r=p.rpg50;if(r===undefined)return;
   for(const h of p.vida50?.habilidades||[]){
     ok([h.dano,h.mana,h.alcance,h.recarga,h.duracao??0].every(n=>Number.isFinite(n)&&n>=0&&n<=9999)&&
       int(h.potencia??0)&&typeof (h.efeito??'dano')==='string'&&Object.hasOwn(poderes,h.efeito??'dano'),'Confira o grimório · '+h.nome);
   }
   const d=criar();if(Object.hasOwn(r,'arsenal52'))d.arsenal52=legado().validar(r.arsenal52);ok(iguais(r,d),'Configuração incompleta.');
   for(const k of fixos)ok(int(r[k],1),rotulos[k]);
   ok(int(r.ritmo,80,1200)&&int(r.limite,1,60),'Pulso de 80 a 1200 ms e 1 a 60 lotes.');
   for(const k in grupos)ok(Array.isArray(r[k])&&int(r[k].length,1,256),grupos[k]);
   const vinculados=new Set();
   for(const k in grupos)r[k].forEach((o,i)=>{
     const ligado=k==='itens'&&o&&Object.hasOwn(o,'vidaId');
     ok(iguais(o,ligado?{...d[k][0],vidaId:''}:d[k][0]),grupos[k]);
     if(ligado){
       ok(typeof o.vidaId==='string'&&o.vidaId&&!(o.vidaId in Object.prototype)&&o.vidaId!=='prototype'&&p.vida50?.itens?.some(a=>a.id===o.vidaId),'Item sem correspondente em Vida · '+o.nome);
       ok(!vinculados.has(o.vidaId),'Esse item de Vida já está vinculado · '+o.vidaId);
       vinculados.add(o.vidaId);
     }
     for(const [a,v] of Object.entries(o)){
       if(ligado&&a==='vidaId')continue;
       const rot=grupos[k]+' '+(i+1)+' · '+rotulos[a];
       if(a==='nome')ok(typeof v==='string'&&v.trim()&&v.length<=64&&!/[<>]/.test(v),rot);
       else if(alternativas[a])ok(typeof v==='string'&&Object.hasOwn(alternativas[a],v),rot);
       else if(refs[a])ok(int(v,['classe','anterior'].includes(a)?0:1,a==='anterior'?i:r[refs[a]].length),rot);
       else if(k==='animais'&&a==='inicio')ok(int(v,0,100),rot);
       else ok(int(v,['forca','defesa','mana','custo','inicio','moedas','xp','alcance'].includes(a)?0:1),rot);
     }
     if(o.anterior){const t=r.talentos[o.anterior-1];ok(!t.classe||o.classe===t.classe,'O talento anterior exige outra classe.')}
   });
   const ids=new Set(p.mapas.flatMap(m=>m.objetos.filter(o=>o.tipo!=='arvore').map(o=>o.id)));
   ok(Array.isArray(r.postos)&&r.postos.length<=ids.size,'Confira os locais.');
   for(const a of r.postos)ok(iguais(a,{objeto:0,servico:0,inimigo:0})&&ids.delete(a.objeto)&&typeof a.servico==='string'&&Object.hasOwn(locais,a.servico)&&int(a.inimigo,1,r.inimigos.length),'Local ou inimigo ausente.');
 }
 function editar({p,raiz,el,btn,campo,mudar}){
   el(raiz,'h2','RPG · profissões e combate');
   const r=p.rpg50;
   if(!r){btn(raiz,'Criar catálogos',()=>mudar(()=>p.rpg50=criar())).id='ativar-rpg50';return}
   if(p.vida50?.habilidades?.length)el(raiz,'p','Grimório da arena · edite em Vida e campanha. Alcance em unidades de 48 pixels. Recarga e duração em segundos. Efeitos disponíveis · '+Object.keys(poderes).join(', ')+'.');
   legado()?.editar(r,raiz,el,btn,mudar);
   const objetos=p.mapas.flatMap(m=>m.objetos.filter(o=>o.tipo!=='arvore'));
   const escolher=(id,titulo,itens)=>{
     const s=el(el(raiz,'label',titulo),'select','');s.id=id;
     for(const [k,n] of Object.entries(itens))s.add(new Option(n,k));
     return s;
   };
   if(p.vida50?.itens.length){
     const d=el(raiz,'details','');el(d,'summary','Mochila compartilhada · '+r.itens.filter(a=>a.vidaId).length+' vínculos');
     el(d,'p','Associe cada item a um código de Vida. O saldo inicial vem do RPG e entra uma vez na mochila. Preços e efeitos continuam próprios de cada loja e atividade.');
     btn(d,'Vincular nomes iguais e únicos',()=>mudar(()=>vincularNomes(p))).id='estoque51-nomes';
     const opcoes=[['','Estoque separado'],...p.vida50.itens.map(a=>[a.id,a.nome+' · '+a.id])];
     r.itens.forEach((o,i)=>{
       const s=el(el(d,'label',(i+1)+' · '+o.nome),'select','');s.id='estoque51-'+(i+1);
       for(const [id,n] of opcoes)s.add(new Option(n,id));
       s.value=o.vidaId||'';
       s.onchange=()=>mudar(()=>{if(s.value)o.vidaId=s.value;else delete o.vidaId});
     });
   }
   const alvo=escolher('objeto-rpg50','Peça',Object.fromEntries(objetos.map(o=>[o.id,o.nome+' · '+o.id])));
   const tipo=escolher('tipo-rpg50','Serviço',locais);
   btn(raiz,'Vincular ou substituir serviço',()=>mudar(()=>{
     ok(alvo.value,'Insira uma peça no mapa.');
     const anterior=r.postos.find(a=>a.objeto===alvo.value);
     if(anterior)anterior.servico=tipo.value;else r.postos.push({objeto:alvo.value,servico:tipo.value,inimigo:1});
   })).id='ligar-rpg50';
   function campos(pai,o,ks,i){
     for(const k of ks){
       let op=alternativas[k];
       if(refs[k]){
         op=k==='classe'?{0:'Todas'}:k==='anterior'?{0:'Nenhum'}:{};
         r[refs[k]].forEach((a,j)=>{if(k!=='anterior'||j<i)op[j+1]=(j+1)+' · '+a.nome});
       }
       campo(pai,rotulos[k],o,k,op);
     }
   }
   for(const a of r.postos){
     const d=el(raiz,'details','');el(d,'summary',a.objeto+' · '+locais[a.servico]);
     campos(d,a,['inimigo']);btn(d,'Desvincular',()=>mudar(()=>r.postos.splice(r.postos.indexOf(a),1)));
   }
   el(raiz,'p','Cada pulso avança a arena. Use 80 a 1200 ms. Equipamentos gastam durabilidade nos golpes. As culturas precisam de água a cada dia.');
   const geral=el(raiz,'details','');el(geral,'summary','Ritmo e custos');campos(geral,r,fixos);
   for(const k in grupos){
     const pasta=el(raiz,'details','');pasta.id='rpg50-'+k;el(pasta,'summary',grupos[k]+' · '+r[k].length);
     btn(pasta,'Adicionar',()=>mudar(()=>r[k].push({...criar()[k][0],nome:'Novo '+(r[k].length+1)}))).id='novo-rpg50-'+k;
     r[k].forEach((o,i)=>{
       const d=el(pasta,'details','');d.dataset.registro=i+1;el(d,'summary',(i+1)+' · '+o.nome);
       campos(d,o,Object.keys(o).filter(k=>k!=='vidaId'),i);
       btn(d,'Duplicar',()=>mudar(()=>{const copia={...o,nome:o.nome.slice(0,55)+' · cópia'};delete copia.vidaId;r[k].push(copia)}));
       if(i&&i===r[k].length-1)btn(d,'Excluir último',()=>mudar(()=>r[k].pop()));
     });
   }
 }
 function vincularNomes(p){
   const nome=o=>o.nome.trim().normalize('NFC').toLowerCase();
   const r=p.rpg50.itens,ocupados=new Set(r.map(o=>o.vidaId));
   for(const o of r){
     if(o.vidaId||!nome(o)||r.filter(a=>nome(a)===nome(o)).length!==1)continue;
     const op=p.vida50.itens.filter(a=>nome(a)===nome(o));
     if(op.length===1&&!ocupados.has(op[0].id)){o.vidaId=op[0].id;ocupados.add(o.vidaId)}
   }
 }
 // O saldo vinculado só existe na bolsa de Vida. Uma cópia serve à transação ou ao painel.
 function consultar(r,s){
   const z=structuredClone(s.rpg50);
   r.itens.forEach((o,i)=>{
     if(!o.vidaId)return;
     ok(s.vida50?.bolsa&&z.itens[i+1]===0,'Mochila compartilhada inconsistente.');
     z.itens[i+1]=s.vida50.bolsa[o.vidaId]??0;
     ok(Number.isSafeInteger(z.itens[i+1])&&z.itens[i+1]>=0,'Quantidade inválida · '+o.nome);
   });
   return z;
 }
 function iniciar(p,s){
   const r=p.rpg50;if(!r)return;
   const z=s.rpg50={classe:1,nivel:1,xp:0,pontos:1,aprendidos:[],arma:0,armadura:0,uso:[0],itens:[0],qualidade:[0],
     vida:r.classes[0].vida,mana:r.classes[0].mana,arena:null,vitorias:0,lotes:r.limite,irrigado:false,plantas:[],animais:[]};
   for(const a of r.itens){z.itens.push(a.vidaId?0:a.inicio);z.uso.push(a.duracao);z.qualidade.push(1)}
   for(const a of r.animais)z.animais.push({total:a.inicio,pronto:0});
 }
 function opcoes(p,s,o,lista){
   const a=p.rpg50?.postos.find(x=>x.objeto===o.id);
   if(a&&!s.final)lista.push({id:'rpg50',nome:locais[a.servico],detalhe:'',bloqueio:''});
 }
 const acoes={combate:['lutar'],escola:['classe','aprender'],loja:['comprar','vender'],oficina:['fabricar','reparar'],fazenda:['plantar','regar','colher','irrigar','expandir','alimentar','produzir','cruzar','adotar','dormir']};
 const universais=['equipar','usar','retirar'];
 const movimentos={esquerda:[-1,0],direita:[1,0],cima:[0,-1],baixo:[0,1]};
 const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
 const maxVida=(r,z)=>r.classes[z.classe-1].vida+4*(z.nivel-1);
 const maxMana=(r,z)=>r.classes[z.classe-1].mana+2*(z.nivel-1);
 function resolver(r,z,a,cmd,dia,saldo,livro){
   const {acao:k,id:i}=cmd,cl=r.classes[z.classe-1],b=z.arena;
   let moedas=saldo,novoDia=dia;
   const pagar=n=>{ok(moedas>=n,'Moedas insuficientes.');moedas-=n};
   const receber=n=>{moedas=Math.min(999999,moedas+n)};
   const moverItem=(id,n)=>{
     ok(int(z.itens[id]+n,0,r.itens[id-1].vidaId?Number.MAX_SAFE_INTEGER:999999),'Falta espaço ou '+r.itens[id-1].nome+'.');
     z.itens[id]+=n;
     if(!z.itens[id]){
       if(z.arma===id)z.arma=0;if(z.armadura===id)z.armadura=0;
       z.uso[id]=r.itens[id-1].duracao;z.qualidade[id]=1;
     }
   };
   function poder(slot){
     const id=z[slot];if(!id)return 0;
     const forca=r.itens[id-1].forca+z.qualidade[id]-1;
     if(!--z.uso[id])z[slot]=0;
     return forca;
   }
   const pegar=grupo=>{const o=r[grupo][i-1];ok(o,'Escolha um registro.');return o};
   function combater(){
     ok(a.objeto===b.objeto,'A luta começou em outro local.');
     const e=r.inimigos[a.inimigo-1],dist=()=>Math.hypot(b.ex-b.x,b.ey-b.y);
     const deslocar=(x,y)=>{b.x=limitar(b.x+x,14,466);b.y=limitar(b.y+y,16,204)};
     const bonus=b.t<b.marca?b.bonus:0,veloz=b.t<b.agilidade?b.fator:1;
     let msg='';
     if(Object.hasOwn(movimentos,k)){
       const [dx,dy]=movimentos[k];deslocar(dx*18*veloz,dy*18*veloz);
     }else if(k==='fugir'){z.arena=null;return 'Você recuou.'}
     else if(k==='atacar'){
       ok(b.golpe<=b.t,'Aguarde o próximo golpe.');
       const direita=legado().arma(r,z),esquerda=legado().arma(r,z,'esquerda');
       b.golpe=b.t+Math.max(1,Math.ceil((direita?pulsos(r,direita[5]):3)/veloz));
       if(dist()<=(direita?Math.max(48,direita[4]*62):62)){
         let extra=0;
         for(const arma of [direita,esquerda])if(arma&&dist()<=Math.max(48,arma[4]*62)){
           extra+=arma[2];z.heranca.uso[arma[0]]=Math.max(0,z.heranca.uso[arma[0]]-1);
         }
         const dano=Math.max(1,cl.ataque+extra+bonus+z.nivel-1+poder('arma')-e.defesa);
         b.vida-=dano;msg='Acertou · '+dano;
       }else msg='Fora de alcance.';
     }else if(k==='esquivar'){
       ok(b.esquiva<=b.t,'Recuperando fôlego.');
       b.esquiva=b.t+9;b.imune=b.t+3;
       const d=dist()||1;deslocar((b.x-b.ex)*42/d,(b.y-b.ey)*42/d);
     }else if(k==='defender'){
       b.guarda=b.t+4;
     }else if(k==='magia'){
       const h=pegar('talentos');
       ok(z.aprendidos.includes(i)&&z.mana>=h.custo&&(b.recargas[i]||0)<=b.t,'Confira talento, mana e recarga.');
       ok(['cura','escudo'].includes(h.efeito)||dist()<=h.alcance,'Alvo distante.');
       z.mana-=h.custo;b.recargas[i]=b.t+h.recarga;
       if(h.efeito==='cura')z.vida=Math.min(maxVida(r,z),z.vida+h.forca);
       if(h.efeito==='dano')b.vida-=h.forca+z.nivel;
       if(h.efeito==='gelo')b.gelo=b.t+h.forca;
       if(h.efeito==='veneno'){b.veneno=b.t+5;b.toxico=h.forca}
       if(h.efeito==='escudo'){b.escudo=h.forca;b.expiraEscudo=0}
       msg=h.nome;
     }else if(k==='conjurar'){
       const h=livro[i-1],chave='livro'+i;
       ok(h&&legado().conhece(r,z,h),'Habilidade indisponível no grimório.');
       ok((b.recargas[chave]||0)<=b.t,'Poder em recarga.');
       ok(z.mana>=h.mana,'Mana insuficiente.');
       ok(!ofensiva(h)||dist()<=raio(h),'Fora do alcance.');
       const fim=b.t+pulsos(r,h.duracao||0),pot=h.potencia||0;
       const dano=h.dano>0?h.dano+bonus+legado().bonus(r,z,h):0;
       z.mana-=h.mana;b.recargas[chave]=b.t+pulsos(r,h.recarga);
       if(h.efeito==='dreno')z.vida=Math.min(maxVida(r,z),z.vida+Math.min(dano,b.vida,pot));
       if(h.efeito==='cura')z.vida=Math.min(maxVida(r,z),z.vida+pot);
       if(h.efeito==='mana')z.mana=Math.min(maxMana(r,z),z.mana+pot);
       if(h.efeito==='gelo')b.gelo=Math.max(b.gelo,fim);
       if(h.efeito==='esquiva')b.imune=Math.max(b.imune,fim);
       if(h.efeito==='agilidade'){b.agilidade=fim;b.fator=limitar(pot,1,4)}
       if(h.efeito==='marca'){b.marca=fim;b.bonus=pot}
       if(h.efeito==='escudo'){b.escudo=pot;b.expiraEscudo=h.duracao?fim:0}
       if(h.efeito==='veneno'){b.aflicao={inicio:b.t,duracao:h.duracao,pot}}
       if(h.efeito==='reparo'){
         const ids=r.itens.map((_,j)=>j+1).filter(id=>z.itens[id]&&z.uso[id]<r.itens[id-1].duracao);
         ok(ids.length,'Nenhum equipamento desgastado.');
         for(const id of ids)z.uso[id]=Math.min(r.itens[id-1].duracao,z.uso[id]+pot);
       }
       if(h.efeito==='rega'){
         ok(z.plantas.length,'Plante primeiro na fazenda do RPG.');
         for(const planta of z.plantas)planta.agua=1;
       }
       b.vida-=dano;msg=h.nome+' · '+poderes[h.efeito??'dano'];
     }else if(k==='pulso'){
       b.t++;
       if(b.expiraEscudo&&b.t>b.expiraEscudo)b.escudo=0;
       if(b.aflicao){
         const f=b.aflicao,tempo=(b.t-f.inicio)*r.ritmo;
         const acumulo=ms=>Math.floor(Math.min(ms/1000,f.duracao)*f.pot);
         b.vida-=acumulo(tempo)-acumulo(tempo-r.ritmo);
         if(tempo>=f.duracao*1000)delete b.aflicao;
       }
       if(b.t<=b.veneno)b.vida-=b.toxico;
       if(b.t%15===0)z.mana=Math.min(maxMana(r,z),z.mana+1);
       if(b.vida>0&&b.t>b.gelo){
         const d=dist(),furia=e.cerebro==='furia'&&b.vida*2<=e.vida;
         const dir=d>e.alcance?1:e.cerebro==='tiro'&&d<e.alcance*.6?-1:0;
         const f=dir*Math.min(d,e.velocidade*(furia?2:1))/(d||1);
         b.ex=limitar(b.ex+(b.x-b.ex)*f,14,466);b.ey=limitar(b.ey+(b.y-b.ey)*f,16,204);
         if(dist()<=e.alcance&&b.t>=b.proximo){
           b.proximo=b.t+Math.max(1,Math.round(e.intervalo/(furia?2:1)));
           if(b.t<=b.imune)msg='Esquiva!';
           else{
             let dano=Math.max(1,e.ataque-cl.defesa-poder('armadura'));
             if(b.t<=b.guarda)dano=Math.floor(dano/3);
             const absorvido=Math.min(dano,b.escudo);b.escudo-=absorvido;dano-=absorvido;
             z.vida-=dano;msg=dano?'Sofreu '+dano+' de dano.':'Bloqueio!';
           }
         }
       }
     }else throw Error('Ação indisponível na arena.');
     if(z.vida<=0){
       z.arena=null;z.vida=maxVida(r,z);z.mana=maxMana(r,z);
       moedas-=Math.floor(moedas/4);novoDia++;return 'Derrota. Você despertou no dia '+novoDia+'.';
     }
     if(b.vida<=0){
       z.arena=null;z.vitorias++;z.xp+=e.xp;receber(e.moedas);
       if(r.itens[e.produto-1].vidaId||z.itens[e.produto]<999999)moverItem(e.produto,1);
       const n=Math.min(Math.floor(z.xp/r.pontos),9999-z.nivel);
       z.nivel+=n;z.pontos+=n;z.xp%=r.pontos;
       if(n){z.vida=maxVida(r,z);z.mana=maxMana(r,z)}
       return 'Vitória! +'+e.xp+' XP · '+e.moedas+' moedas · '+r.itens[e.produto-1].nome;
     }
     return msg;
   }
   function realizar(){
     if(b&&k!=='usar')return combater();
     if(['direita52','esquerda52','guardar52','restaurar52'].includes(k)){
       ok(k!=='restaurar52'||['oficina','tudo'].includes(a.servico),'Repare na oficina.');
       return legado().gerir(r,z,k,i,pagar);
     }
     const servico=Object.keys(acoes).find(x=>acoes[x].includes(k));
     ok(universais.includes(k)||servico&&(a.servico==='tudo'||a.servico===servico),'Serviço indisponível.');
     switch(k){
       case 'lutar':{
         const e=r.inimigos[a.inimigo-1];
         z.arena={objeto:a.objeto,t:0,x:120,y:110,ex:360,ey:110,vida:e.vida,proximo:e.intervalo,escudo:0,golpe:0,esquiva:0,imune:0,guarda:0,gelo:0,veneno:0,toxico:0,recargas:{}};
         return 'Aproxime-se para atacar.';
       }
       case 'classe':{
         const c=pegar('classes');ok(!z.aprendidos.length&&z.nivel===1,'A classe já está definida.');
         z.classe=i;z.vida=c.vida;z.mana=c.mana;return c.nome;
       }
       case 'aprender':{
         const t=pegar('talentos');
         ok(z.pontos>0&&t.nivel<=z.nivel&&(!t.classe||t.classe===z.classe)&&(!t.anterior||z.aprendidos.includes(t.anterior))&&!z.aprendidos.includes(i),'Confira nível, classe, pontos e talento anterior.');
         z.pontos--;z.aprendidos.push(i);return 'Aprendeu '+t.nome+'.';
       }
       case 'comprar':case 'vender':case 'equipar':case 'reparar':case 'usar':case 'retirar':{
         const t=pegar('itens');
         if(k==='comprar'){pagar(t.valor);moverItem(i,1);return 'Comprou '+t.nome+'.'}
         ok(z.itens[i]>0,'Item ausente.');
         if(k==='vender'){receber(Math.floor(t.valor/2));moverItem(i,-1);return 'Vendeu '+t.nome+'.'}
         if(k==='usar'){
           ok(t.tipo==='pocao'&&z.vida<maxVida(r,z),'Não é possível usar agora.');
           z.vida=Math.min(maxVida(r,z),z.vida+t.forca);moverItem(i,-1);return 'Recuperação · '+z.vida;
         }
         ok(['arma','armadura'].includes(t.tipo),'Use equipamento.');
         if(k==='reparar'){
           ok(z.uso[i]<t.duracao,'Sem desgaste.');pagar(r.reparo);z.uso[i]=t.duracao;return 'Reparo concluído.';
         }
         if(k==='retirar'){ok(z[t.tipo]===i,'Item não equipado.');z[t.tipo]=0;return 'Guardado.'}
         ok(z.uso[i]>0,'Repare antes de equipar.');if(t.tipo==='arma'&&z.heranca)z.heranca.direita=null;z[t.tipo]=i;return 'Equipou '+t.nome+'.';
       }
       case 'fabricar':{
         const t=pegar('receitas');moverItem(t.insumo,-t.quantidade);moverItem(t.produto,t.unidades);
         z.qualidade[t.produto]=Math.max(z.qualidade[t.produto],Math.min(5,1+Math.floor(z.nivel/2)));return t.nome+' · qualidade '+z.qualidade[t.produto];
       }
       case 'expandir':ok(z.lotes<60,'Limite de 60 lotes.');pagar(r.expansao);z.lotes++;return 'Novo lote disponível.';
       case 'irrigar':ok(!z.irrigado,'Já instalado.');pagar(r.irrigacao);z.irrigado=true;return 'Irrigação automática instalada.';
       case 'plantar':{
         const t=pegar('cultivos');ok(z.plantas.length<z.lotes,'Expanda a fazenda.');
         moverItem(t.semente,-1);z.plantas.push({id:i,progresso:0,dia,agua:0});return t.nome+' plantado.';
       }
       case 'regar':ok(z.plantas.length,'Plante primeiro.');for(const v of z.plantas)v.agua=1;return 'Canteiros regados.';
       case 'colher':{
         const t=pegar('cultivos'),j=z.plantas.findIndex(v=>v.id===i&&v.progresso>=t.dias);
         ok(j>=0,'Ainda não amadureceu.');z.plantas.splice(j,1);moverItem(t.produto,t.unidades);return 'Colheita · '+t.unidades+' '+r.itens[t.produto-1].nome;
       }
       case 'dormir':novoDia++;z.vida=maxVida(r,z);z.mana=maxMana(r,z);return 'Dia '+novoDia+'.';
       case 'cruzar':case 'produzir':case 'adotar':case 'alimentar':{
         const t=pegar('animais'),animal=z.animais[i-1];
         if(k==='adotar'){ok(animal.total<100,'Rebanho cheio.');pagar(r.expansao);animal.total++;return 'Adoção concluída.'}
         if(k==='cruzar'){ok(animal.total>=2&&animal.total<100,'São necessários dois animais e espaço.');moverItem(t.racao,-2);animal.total++;return 'Nasceu um filhote.'}
         if(k==='alimentar'){
           ok(animal.total&&!animal.pronto,'Confira o rebanho e recolha a produção.');moverItem(t.racao,-animal.total);
           animal.pronto=dia+t.dias;animal.lote=animal.total;return 'Produção no dia '+animal.pronto+'.';
         }
         ok(animal.pronto&&dia>=animal.pronto,'Produção indisponível.');
         moverItem(t.produto,animal.lote*t.unidades);animal.pronto=0;return 'Produção recolhida.';
       }
     }
   }
   atualizar(z,dia);
   const texto=realizar();atualizar(z,novoDia);
   return {texto,moedas,dia:novoDia};
 }
 function atualizar(z,dia){
   for(const v of z.plantas)if(dia>v.dia){
     v.progresso+=z.irrigado?dia-v.dia:v.agua;v.agua=0;v.dia=dia;
   }
 }
 function agir(p,s,cmd){
   const r=p.rpg50;
   ok(r&&s.rpg50&&!s.final&&iguais(cmd,{tipo:0,objeto:0,acao:0,id:0})&&cmd.tipo==='rpg50'&&typeof cmd.acao==='string'&&int(cmd.id,0,cmd.acao==='conjurar'?10000:256),'Comando inválido.');
   const a=r.postos.find(x=>x.objeto===cmd.objeto);
   ok(a&&p.mapas.some(m=>m.id===s.mapa&&m.objetos.some(o=>o.id===cmd.objeto)),'Local indisponível.');
   return transacao(p,s,a,cmd);
 }
 function bolsa(p,s,cmd){
   ok(!s.final&&!s.rpg50.arena&&['direita52','esquerda52','guardar52','usar','equipar','retirar'].includes(cmd.acao)&&int(cmd.id,1,256),'Ação indisponível.');
   return transacao(p,s,{servico:'bolsa'},cmd);
 }
 function transacao(p,s,a,cmd){
   const r=p.rpg50,z=consultar(r,s);
   const res=resolver(r,z,a,cmd,s.dia,s.moedas,p.vida50?.habilidades||[]);
   if(res.dia!==s.dia&&(res.dia-1)%(p.regras20?.renovar||1)===0)s.colhidos=[];
   r.itens.forEach((o,i)=>{
     if(!o.vidaId)return;
     s.vida50.bolsa[o.vidaId]=z.itens[i+1];z.itens[i+1]=0;
   });
   s.rpg50=z;s.moedas=res.moedas;s.dia=res.dia;
   return res.texto;
 }
 function abrir(p,s,o,enviar,fechar){
   const r=p.rpg50,a=r.postos.find(x=>x.objeto===o.id);
   if(!a||document.querySelector('#painel-rpg50'))return;
   const d=document.createElement('dialog');d.id='painel-rpg50';document.body.append(d);
   d.style.cssText='width:min(700px,96vw);height:fit-content;max-height:94dvh;margin:auto;padding:18px;background:#112936;color:#ffe6b6;border:1px solid #71888d;overflow:auto;border-radius:16px;font:15px/1.5 system-ui';
   const el=(pai,tag,t='')=>{const node=document.createElement(tag);node.textContent=t;pai.append(node);return node};
   const botao=(pai,t,fn,id)=>{
     const b=el(pai,'button',t);b.type='button';b.id='rpg50-'+id;b.onclick=fn;
     b.style.cssText='margin:2px;padding:8px 10px;border-radius:8px;touch-action:manipulation;font-size:14px;background:#204453;color:#ffedce;border:1px solid #54747d;cursor:pointer';return b;
   };
   const cab=el(d,'div');cab.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:10px';
   el(cab,'strong',o.nome+' · '+locais[a.servico]);botao(cab,'Voltar',sair,'fechar');
   const hud=el(d,'div'),aviso=el(d,'div','Escolha uma ação.');aviso.setAttribute('role','status');aviso.style.cssText='min-height:28px;color:#8fe4c8';
   const conteudo=el(d,'div');
   let timer=0,aberto=true,arena=null,estat=null,livro=null,descricao=null;
   const escolhas={};
   function sair(){
     if(!aberto)return;
     if(s.rpg50.arena&&!s.final){executar('fugir',0);if(s.rpg50.arena)return}
     aberto=false;clearInterval(timer);document.removeEventListener('keydown',tecla,true);
     d.close();d.remove();fechar();
   }
   function executar(acao,id=0){
     if(!aberto)return;
     const emLuta=!!s.rpg50.arena;
     try{
       const t=enviar({tipo:'rpg50',objeto:o.id,acao,id});if(t)aviso.textContent=t;
       if(s.final){sair();return}
       if(!emLuta||!s.rpg50.arena)montar();
       else mostrar();
     }catch(e){aviso.textContent=e.message;if(acao==='pulso')clearInterval(timer)}
   }
   function tecla(e){
     if(!aberto)return;
     e.stopPropagation();
     if(e.key==='Escape'){e.preventDefault();sair();return}
     if(!s.rpg50.arena||e.target.tagName==='SELECT')return;
     const acao={ArrowLeft:'esquerda',ArrowRight:'direita',ArrowUp:'cima',ArrowDown:'baixo',' ':'atacar',a:'esquerda',d:'direita',w:'cima',s:'baixo',e:'esquivar',q:'defender'}[e.key];
     if(typeof acao==='string'){e.preventDefault();executar(acao)}
   }
   function mostrar(){
     const z=s.rpg50,b=z.arena;
     hud.textContent=r.classes[z.classe-1].nome+' · nível '+z.nivel+' · XP '+z.xp+'/'+r.pontos+' · vida '+z.vida+'/'+maxVida(r,z)+' · mana '+z.mana+'/'+maxMana(r,z)+' · '+s.moedas+' moedas · dia '+s.dia;
     if(!b)return;
     const e=r.inimigos[a.inimigo-1],g=arena.getContext('2d');
     estat.textContent=e.nome+' · vida '+b.vida+'/'+e.vida+' · '+ia[e.cerebro]+' · escudo '+b.escudo;
     g.fillStyle='#081f2c';g.fillRect(0,0,480,220);
     for(let y=0;y<220;y+=20)for(let x=0;x<480;x+=20){
       g.fillStyle=(x+y)%40?'#15323d':'#12303a';g.fillRect(x+1,y+1,19,19);
     }
     const anel=(x,y,n,cor)=>{g.strokeStyle=cor;g.beginPath();g.arc(x,y,n,0,Math.PI*2);g.stroke()};
     anel(b.ex,b.ey,e.alcance,b.t+3>=b.proximo?'#ff8569':'#ad6148');
     anel(b.x,b.y,Math.max(48,(legado().arma(r,z)?.[4]??1)*62),b.t<b.golpe?'#ffdd77':'#6cabba');
     if(livro){
       const h=p.vida50.habilidades[Number(livro.value)-1],falta=Math.max(0,(b.recargas['livro'+livro.value]||0)-b.t)*r.ritmo;
       const distante=ofensiva(h)&&Math.hypot(b.ex-b.x,b.ey-b.y)>raio(h);
       descricao.textContent=[(h.dano+legado().bonus(r,z,h))+' dano',h.mana+' MP',ofensiva(h)?'alcance '+h.alcance:'pessoal',poderes[h.efeito??'dano']+(h.potencia?' '+h.potencia:'')+(h.duracao?' por '+h.duracao+'s':''),'recarga '+h.recarga+'s',falta?'aguarde '+(falta/1000).toFixed(1)+'s':distante?'longe':z.mana<h.mana?'sem mana':'pronto'].join(' · ');
       if(ofensiva(h))anel(b.x,b.y,raio(h),distante?'#db8542':'#c0ec91');
     }
     const corpo=(x,y,cor,vida,max,monstro)=>{
       g.fillStyle='#091820';g.beginPath();g.ellipse(x,y+12,14,5,0,0,Math.PI*2);g.fill();
       g.fillStyle=cor;g.fillRect(x-10,y-10,20,19);g.fillRect(x-7,y-14,14,4);
       g.fillRect(x-9,y+9,6,4);g.fillRect(x+3,y+9,6,4);
       if(monstro){g.fillRect(x-10,y-17,4,8);g.fillRect(x+6,y-17,4,8)}
       g.fillStyle='#fff1c7';g.fillRect(x-8,y-7,16,7);
       g.fillStyle='#17222c';g.fillRect(x-5,y-6,3,4);g.fillRect(x+2,y-6,3,4);
       g.fillStyle='#052032';g.fillRect(x-15,y-23,30,4);g.fillStyle=cor;g.fillRect(x-15,y-23,30*vida/max,4);
     };
     corpo(b.ex,b.ey,b.t<b.gelo?'#a0e1ff':b.t<b.veneno?'#baba5e':'#f5775d',b.vida,e.vida,true);
     corpo(b.x,b.y,b.t<b.imune?'#eeeeee':'#61e3ce',z.vida,maxVida(r,z),false);
     if(b.t<b.guarda||b.escudo)anel(b.x,b.y,19,'#ffdc69');
   }
   function montar(){
     clearInterval(timer);conteudo.replaceChildren();
     const z=consultar(r,s);
     const bot=(pai,k,n,id=0)=>botao(pai,n,()=>executar(k,typeof id==='function'?id():id),k);
     if(z.arena){
       d.scrollTop=0;
       estat=el(conteudo,'div');arena=el(conteudo,'canvas');arena.width=480;arena.height=220;
       arena.style.cssText='width:100%;margin:6px auto;display:block;image-rendering:pixelated;max-height:40dvh;object-fit:contain';
       const move=el(conteudo,'div');
       for(const [k,n] of Object.entries({esquerda:'←',cima:'↑',baixo:'↓',direita:'→',atacar:'Atacar · espaço',defender:'Defender · Q',esquivar:'Esquivar · E'}))bot(move,k,n);
       livro=null;
       if(p.vida50?.habilidades?.some(h=>legado().conhece(r,z,h))){
         const caixa=el(conteudo,'div');
         livro=el(caixa,'select');livro.id='rpg50-habilidade';livro.setAttribute('aria-label','Grimório da campanha');
         livro.style.cssText='max-width:64%;background:#183a41;color:#fff1c6;padding:8px;border-radius:6px';
         p.vida50.habilidades.forEach((h,j)=>{if(legado().conhece(r,z,h))livro.add(new Option(h.nome,j+1))});
         livro.value=escolhas.livro||p.vida50.habilidades.findIndex(h=>h.id===z.heranca?.magia)+1;
         if(livro.selectedIndex<0)livro.selectedIndex=0;livro.onchange=()=>{escolhas.livro=livro.value;mostrar()};
         bot(caixa,'conjurar','Conjurar',()=>Number(livro.value));
         for(const [j,id] of (z.heranca?.atalhos||[]).entries()){
           const idx=p.vida50.habilidades.findIndex(h=>h.id===id&&legado().conhece(r,z,h));
           if(idx>=0)botao(caixa,(j+1)+' · '+p.vida50.habilidades[idx].nome,()=>executar('conjurar',idx+1),'atalho52-'+j);
         }
         descricao=el(caixa,'small');descricao.style.display='block';descricao.id='rpg50-descricao';
       }
       for(const id of z.aprendidos){
         const t=r.talentos[id-1];
         botao(conteudo,t.nome+' · '+t.custo+' MP',()=>executar('magia',id),'magia-'+id);
       }
       r.itens.forEach((v,j)=>{if(v.tipo==='pocao'&&z.itens[j+1])botao(conteudo,v.nome,()=>executar('usar',j+1),'usar-'+(j+1))});
       bot(conteudo,'fugir','Recuar');
       el(conteudo,'small','Você é o personagem turquesa. Use as setas para ficar ao alcance. O anel vermelho indica o golpe inimigo.').style.display='block';
       timer=setInterval(()=>{if(!d.isConnected){sair();return}if(!document.hidden)executar('pulso')},r.ritmo);
       mostrar();return;
     }
     mostrar();
     const tem=k=>a.servico==='tudo'||a.servico===k;
     const secao=t=>{const caixa=el(conteudo,'section');caixa.style.cssText='margin-top:10px;padding:10px;border:1px solid #355764;border-radius:10px';el(caixa,'strong',t).style.display='block';return caixa};
     const selecionar=(pai,k,rotulo)=>{
       const a=el(pai,'select');a.id='rpg50-'+k;a.setAttribute('aria-label',grupos[k]);a.style.cssText='display:block;width:100%;padding:8px;margin:6px 0;color:#f4ead3;background:#1d3947;border-radius:6px';
       r[k].forEach((v,j)=>a.add(new Option(v.nome+' · '+rotulo(v,j+1),j+1)));
       a.value=escolhas[k]||1;a.onchange=()=>escolhas[k]=Number(a.value);return ()=>Number(a.value);
     };
     if(tem('combate')){
       const caixa=secao('Arena · '+r.inimigos[a.inimigo-1].nome+' · '+z.vitorias+' vitórias');
       bot(caixa,'lutar','Iniciar luta');
     }
     if(z.heranca){
       const h=z.heranca,armas=secao('Arsenal · '+(legado().arma(r,z)?.[1]||'mão livre')+' / '+(legado().arma(r,z,'esquerda')?.[1]||'mão livre'));
       const x=el(armas,'select');x.id='armas-heroi52';
       r.arsenal52.armas.forEach(([id,n,d,m],i)=>{if(Object.hasOwn(h.uso,id))x.add(new Option(n+' · dano '+d+' · uso '+h.uso[id]+'/'+h.maximo[id],i+1))});
       if(x.options.length){
         if(escolhas.arma52)x.value=escolhas.arma52;x.onchange=()=>escolhas.arma52=x.value;
         for(const [k,n] of Object.entries({direita52:'Mão direita',esquerda52:'Mão esquerda',guardar52:'Guardar',...(tem('oficina')?{restaurar52:'Reparar · '+r.reparo}:{})}))bot(armas,k,n,()=>Number(x.value));
       }
       for(const [id,n] of r.arsenal52.talentos)if(h.graus[id])el(armas,'p',n+' · grau '+h.graus[id]);
     }
     const bolsa=secao('Bolsa · '+(r.itens[z.arma-1]?.nome||'sem arma')+' · '+(r.itens[z.armadura-1]?.nome||'sem armadura'));
     const item=selecionar(bolsa,'itens',(t,i)=>z.itens[i]+' un. · '+tipos[t.tipo]+(t.tipo==='arma'||t.tipo==='armadura'?' · qualidade '+z.qualidade[i]+' · uso '+z.uso[i]+'/'+t.duracao:'')+(tem('loja')?' · compra '+t.valor+' / venda '+Math.floor(t.valor/2):''));
     for(const [k,n] of Object.entries({equipar:'Equipar',retirar:'Retirar',usar:'Usar'}))bot(bolsa,k,n,item);
     if(tem('loja')){bot(bolsa,'comprar','Comprar',item);bot(bolsa,'vender','Vender',item)}
     if(tem('oficina')){
       bot(bolsa,'reparar','Reparar · '+r.reparo,item);
       const caixa=secao('Oficina'),receita=selecionar(caixa,'receitas',t=>t.quantidade+' '+r.itens[t.insumo-1].nome+' → '+t.unidades+' '+r.itens[t.produto-1].nome);
       bot(caixa,'fabricar','Fabricar',receita);
     }
     if(tem('fazenda')){
       const caixa=secao('Canteiros · '+z.plantas.length+'/'+z.lotes+(z.irrigado?' · irrigação ativa':''));
       const cultura=selecionar(caixa,'cultivos',t=>t.dias+' dia(s) · requer '+r.itens[t.semente-1].nome);
       const previa=structuredClone(z);atualizar(previa,s.dia);
       el(caixa,'div',previa.plantas.map(v=>{const t=r.cultivos[v.id-1];return t.nome+' '+(v.progresso>=t.dias?'pronto':v.progresso+'/'+t.dias+(v.agua?' regado':''))}).join(' · '));
       bot(caixa,'plantar','Plantar',cultura);bot(caixa,'regar','Regar');bot(caixa,'colher','Colher',cultura);bot(caixa,'dormir','Dormir');
       if(!z.irrigado)bot(caixa,'irrigar','Irrigar · '+r.irrigacao);
       bot(caixa,'expandir','Expandir · '+r.expansao);
       const curral=secao('Criação'),animal=selecionar(curral,'animais',(t,i)=>z.animais[i-1].total+' cabeças · '+r.itens[t.racao-1].nome+' → '+r.itens[t.produto-1].nome+(z.animais[i-1].pronto?' · dia '+z.animais[i-1].pronto:''));
       for(const [k,n] of Object.entries({adotar:'Adotar · '+r.expansao,alimentar:'Alimentar',cruzar:'Cruzar',produzir:'Recolher'}))bot(curral,k,n,animal);
     }
     if(tem('escola')){
       const caixa=secao('Escola · '+z.pontos+' ponto(s)');
       const classe=selecionar(caixa,'classes',t=>'vida '+t.vida+' · mana '+t.mana+' · ataque '+t.ataque+' · defesa '+t.defesa);
       bot(caixa,'classe','Escolher classe',classe);
       const talento=selecionar(caixa,'talentos',(t,i)=>efeitos[t.efeito]+' · nível '+t.nivel+' · '+(r.classes[t.classe-1]?.nome||'todas')+(t.anterior?' · após '+r.talentos[t.anterior-1].nome:'')+(z.aprendidos.includes(i)?' ✓':''));
       bot(caixa,'aprender','Aprender',talento);
     }
   }
   document.addEventListener('keydown',tecla,true);d.oncancel=e=>{e.preventDefault();sair()};d.onclose=sair;
   montar();d.showModal();
 }
 const api={bolsa,validar,criar,consultar,vincularNomes,iniciar,editar,opcoes,agir,abrir};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Rpg50=api;
})();

