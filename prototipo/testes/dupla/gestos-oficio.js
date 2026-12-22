// Estudo da grade. Coordenadas locais (avanço, lateral, altura) antes da
// projeção e da solução dos cotovelos por Piloto.pose.
globalThis.refinarGestoOficio=function(opt,a,work){
  const id=a.key.slice(4),s=opt.stance;
  if(!work||a.moving||s.equipped||['gurd','brumdar','sael'].includes(id))return;
  const t=((a.sinceStop??a.clock)/HabitantesAnimados.period(a.activity))%1;
  const angle=2*Math.PI*t;
  // A ida e a volta passam pela mesma altura com o punho em lados
  // diferentes do arco. As pontas das curvas têm velocidade nula.
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)));
  const pulse=(start,peak,end)=>ease((t-start)/(peak-start))-ease((t-peak)/(end-peak));
  const prep=pulse(0,.14,.33),act=pulse(.16,.5,.94),settle=pulse(.55,.78,1);
  const arc=Math.sin(angle),sweep=Math.sin(2*angle);
  const near=[3,4,5].includes(a.sector)?0:1,side=near?1:-1;
  const hands=s.hands;
  // Manter os dois apoios da peça rígida no mesmo plano, inclusive de perfil.
  function carry(f,h,w,shift=0){
    hands[0]=[f,shift-w,h];
    hands[1]=[f,shift+w,h];
    s.turn=.09*arc+.025*shift;
  }
  function reach(f,r,h,weight=1){
    hands[near]=[f,side*r,h];
    hands[1-near]=[4+3*prep-3*act,-side*(s.span+3+2*act),20+3*act+2*settle];
    s.turn=side*weight*(.13*prep-.23*act+.07*settle);
  }
  switch(a.activity){
    case 'guard':
      // Alaric leva a mão ao peito. Hund cobre o flanco e volta à guarda.
      if(id==='alaric'){
        hands[0]=[5+3*arc,-12,23+3*settle];
        hands[1]=[9+5*arc,13-10*act,24+13*act-2*prep];
        s.turn=.23*arc;
      }else{
        reach(7+9*act,13+3*arc,24+8*act-2*prep);
        hands[1-near]=[10-3*arc,-side*8,29+4*settle];
      }
      break;
    case 'listen':
      // Não deslocar a mão esquerda que firma o cajado ou a bengala.
      if(id==='corvus'||id==='velorin'){
        const elder=id==='velorin';
        hands[1]=elder?[7+8*act,13-4*act,23+8*act+2*arc]:
          [6+4*arc,14+2*act,23+14*act-2*prep];
        s.turn=0;
      }else if(id==='nymiriano'){
        carry(8+7*act,22+9*act+2*arc,9+3*arc);
      }else if(id!=='liora'){
        reach(6+3*arc,14+3*act,22+17*act-2*prep,.7);
      }
      break;
    case 'play':
      carry(11+1.5*act,30+arc,6);
      hands[1][2]+=4*Math.sin(3*angle)-1;
      hands[1][1]+=2*Math.cos(3*angle);
      break;
    case 'read':
      if(id==='tovin'){
        hands[0]=[7+2*arc,-14,27+2*settle];
        hands[1]=[9+7*act,14-4*act,24+10*act+2*arc];
        s.turn=-.17*act;
      }else if(id==='mara')carry(10+5*act,26+7*act+2*arc,5,4*sweep);
      else if(id==='orlan')carry(11+6*act,25+5*act-2*prep,5,-4*arc);
      else carry(9+5*act,25+10*act-2*prep,5,3*arc);
      break;
    case 'deliver':
      carry(9+9*act-2*prep,24+5*act+3*arc,5);
      break;
    case 'cook':
      carry(10+7*act-2*prep,24+5*act+4*arc, id==='mella'?10:5,3*arc);
      break;
    case 'trade':
      if(id==='mella')carry(10+8*act,24+6*act+2*arc,10);
      else if(id==='renko')reach(7+8*act,13+3*sweep,23+10*act+3*arc);
      else reach(6+11*act-2*prep,13-5*act,21+5*act+2*arc,.8);
      break;
    case 'tend':
      if(id==='tibbet'){
        hands[1]=[8+6*act,15+2*arc,25+6*act];
        hands[0]=[6+10*act,-13+5*act,23-5*act+2*arc];
        s.turn=.16*act;
      }else if(id==='hess')carry(11+5*act,25+6*act,5,3*arc);
      else if(id==='eiran')reach(7+9*act,13+4*sweep,25-7*act+3*prep);
      else reach(8+7*act,13-6*act,25-6*act+4*settle);
      break;
    case 'examine':
      if(id==='dagna')carry(11+5*act,24+11*act-2*prep,5,4*arc);
      else if(id==='ozzra')reach(8+6*act,14+3*sweep,23+13*act+2*arc);
      else if(id==='savra')reach(8+7*act,15-5*act,22+12*act-3*prep);
      else if(id==='zrix')reach(7+11*act,13+4*arc,22+7*act+4*settle);
      else reach(9+6*act,13-3*act,24+10*act+3*arc,.7);
      break;
    case 'craft': {
      // O contato da folha acontece em 2/6. Depois dele a ferramenta
      // volta primeiro, seguida pelo ombro. Hess tensiona o couro em par.
      const workStroke=pulse(.14,2/6,.65);
      if(id==='hess')carry(10+7*workStroke,29-5*workStroke+3*arc,5,3*arc);
      else if(id==='mirela')reach(10+5*workStroke,11+5*sweep,26+6*arc-4*workStroke,.6);
      else reach(8+8*workStroke-3*prep,13-4*workStroke,29+9*prep-9*workStroke+3*settle);
      s.turn=side*(.16*prep-.21*workStroke+.07*settle);
      break;
    }
  }
};
