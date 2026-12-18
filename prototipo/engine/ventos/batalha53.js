'use strict';
// O relógio usa milissegundos inteiros. O histórico guarda o tempo jogado, sem ler a hora local no replay.
(()=>{
 const campos=[
   ['leve','Golpe leve',10],['pesado','Golpe pesado',18],['intervalo','Intervalo leve (ms)',320],['carga','Intervalo pesado (ms)',750],
   ['vigor','Vigor máximo',100],['custo','Custo leve',8],['extra','Custo adicional do pesado',3],['recuperacao','Vigor por segundo',5],
   ['defesa','Redução na guarda (%)',50],['janela','Janela de aparo (ms)',250],['tempo','Intervalo do oponente (ms)',1800],
   ['esquiva','Custo da esquiva',16],['folego','Recarga de esquiva (ms)',1200],['distancia','Passos da esquiva',2],
   ['critico','Chance crítica (%)',5],['bonus','Dano crítico (%)',150],['alcance','Alcance em células',2],
   ['magia','Dano de projétil',12],['mana','Mana por projétil',8],['regenera','Mana por segundo',2]
 ];
 function validar(p){
   const a=p.profundezas50.batalha53;
   if(a===undefined)return;
   for(const [k,t] of campos)if(!Number.isFinite(a?.[k])||a[k]<0||a[k]>10000)throw Error('Combate · confira '+t);
   if(!p.rpg50||!p.vida50||a.vigor<1||a.custo+a.extra>a.vigor||a.esquiva>a.vigor||a.janela>=a.tempo||a.tempo<250||a.defesa>100||a.critico>100||a.bonus<100||a.intervalo<100||a.carga<100||a.alcance<1||a.distancia<1||a.recuperacao<1)throw Error('Combate · confira RPG, Vida, tempos, custos e percentuais.');
 }
 function editar({p,raiz,el,btn,mudar,campo}){
   if(!p.rpg50||!p.vida50)return;
   const a=p.profundezas50;
   if(!a.batalha53){btn(raiz,'Ativar combate em movimento',()=>mudar(()=>a.batalha53=Object.fromEntries(campos.map(([k,,v])=>[k,v])))).id='ativar-batalha53';return}
   const d=el(raiz,'details','');el(d,'summary','Golpes, guarda, magia e ritmo');
   for(const [k,t] of campos){const c=campo(d,t,a.batalha53,k);c.id='golpe53-'+k;c.step='any'}
   btn(d,'Retirar combate em movimento',()=>mudar(()=>delete a.batalha53));
 }
 const exigir=(v,t)=>{if(!v)throw Error(t)};
 const distancia=(q,i,j)=>Math.abs(i%q.w-j%q.w)+Math.abs(Math.floor(i/q.w)-Math.floor(j/q.w));
 const passos=(q,i)=>[i-q.w,i+1,i+q.w,i-1].filter(j=>q.piso[j]==='.'&&distancia(q,i,j)===1);
 function estado(p,s){
   const r=s.profundezas50,a=p.profundezas50.batalha53;
   return r.luta??={agora:0,vigor:a.vigor,mana:s.rpg50.mana,pronto:0,esquiva:0,serie:0};
 }
 function limpar(s){delete s.profundezas50.luta}
 function movimento(p,s,q,cmd,caminhos){
   const b=estado(p,s),a=p.profundezas50.batalha53,r=s.profundezas50;
   const e=q.inimigos.find(i=>i.id===b.alvo&&i.hp&&!i.selado);
   if(cmd.acao==='guarda'){
     exigir(e,'Sem ameaça.');b.guarda=b.agora+a.janela;return 'Guarda levantada.';
   }
   if(cmd.acao==='esquiva'){
     exigir(e&&b.esquiva<=b.agora&&b.vigor>=a.esquiva,'Esquiva indisponível.');
     b.esquiva=b.agora+a.folego;b.vigor-=a.esquiva;b.imune=b.agora+Math.max(250,a.janela);
     for(let n=0;n<a.distancia;n++){
       const i=passos(q,q.pos).sort((i,j)=>distancia(q,j,e.i)-distancia(q,i,e.i))[0];
       if(i==null||distancia(q,i,e.i)<=distancia(q,q.pos,e.i))break;
       q.pos=i;
     }
     return 'Esquiva!';
   }
   exigir(cmd.acao==='ritmo'&&Number.isInteger(cmd.i)&&cmd.i>0&&cmd.i<=1000,'Intervalo inválido.');
   const ate=b.agora+cmd.i;
   let texto='';
   while(e&&b.proximo<=ate){
     if(distancia(q,e.i,q.pos)>a.alcance){
       const d=caminhos(q.piso,q.pos,q.w);
       const i=passos(q,e.i).find(j=>d.get(j)<d.get(e.i));
       if(i!=null){
         e.i=i;e.x=(i%q.w+.5)/q.w;e.y=(Math.floor(i/q.w)+.5)/q.h;
         const origem=q.original?.enemies.find(o=>o.id===e.id);if(origem)Object.assign(origem,{x:e.x,y:e.y});
       }
       b.proximo+=Math.max(150,Math.floor(a.tempo/5));continue;
     }
     const f=p.vida50.inimigos.find(i=>i.id===e.tipo),aparo=b.guarda>=b.proximo;
     const dano=aparo||b.imune>=b.proximo?0:Math.ceil(f.dano*(b.guarda?1-a.defesa/100:1));
     r.vida=Math.max(0,r.vida-dano);b.proximo+=a.tempo;b.guarda=0;
     texto=aparo?'Aparo perfeito!':dano?f.nome+' · −'+dano+' PV.':'Desviou!';
     if(!r.vida)break;
   }
   const c=p.rpg50.classes[s.rpg50.classe-1];
   b.agora=ate;b.vigor=Math.min(a.vigor,b.vigor+a.recuperacao*cmd.i/1000);
   b.mana=Math.min(c.mana+2*(s.rpg50.nivel-1),b.mana+a.regenera*cmd.i/1000);s.rpg50.mana=Math.floor(b.mana);
   return texto;
 }
 function ataque(p,s,q,e,f,cmd,dist){
   const r=s.profundezas50,b=estado(p,s),a=p.profundezas50.batalha53;
   const magia=cmd.acao==='projetil',pesado=cmd.acao==='atacar',custo=magia?0:a.custo+(pesado?a.extra:0);
   exigir(b.agora>=b.pronto,'Golpe em recuperação.');exigir(b.vigor>=custo,'Recupere vigor.');
   exigir(!magia||b.mana>=a.mana,'Mana insuficiente.');
   const alcance=magia?a.alcance*4:a.alcance;
   if(dist.get(e.i)>alcance){
     const rota=[];let i=e.i;
     while(i!==q.pos){rota.push(i);i=passos(q,i).find(j=>dist.get(j)<dist.get(i));exigir(i!==undefined,'Sem passagem.')}
     q.pos=rota[Math.max(0,Math.ceil(alcance)-1)];
   }
   if(!b.alvo)b.proximo=b.agora+a.tempo;
   b.alvo=e.id;b.pronto=b.agora+(pesado?a.carga:a.intervalo);
   b.vigor-=custo;if(magia){b.mana-=a.mana;s.rpg50.mana=Math.floor(b.mana)}
   const sorte=(Math.imul(++b.serie,2654435761)^r.semente^Math.imul(r.nivel,12345))>>>0;
   const critico=sorte/4294967296<a.critico/100;
   const dano=Math.max(1,Math.round((magia?a.magia:pesado?a.pesado:a.leve)*(critico?a.bonus/100:1))-(magia?0:f.defesa));
   return dano;
 }
 const api={campos,validar,editar,estado,limpar,movimento,ataque};
 if(typeof module==='undefined')globalThis.Batalha53=api;else module.exports=api;
})();
