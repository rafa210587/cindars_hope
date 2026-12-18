// Família de animação e endereço de compra são independentes. Não renumerar IDs antigos.
(function(){
'use strict';
const active=[
 ["P1","Falha de Kaand",12,8,"Golpe no chão abre uma linha de terra por 3 m|4 m e mais postura no centro|A ponta se divide em dois braços, um acerto por alvo"],
 ["L1","Riposta de Alihana",7,5,"Aparar em 0,25 s abre contra-ataque|Janela de 0,35 s|Aparar dispara um crescente de luz contra o agressor"],
 ["L2","Corte de Brisa",8,4,"Corte em arco de vento|Arco passa de 75° a 110°|A borda desvia um projétil comum"],
 ["L3","Agulha de Nyx",9,6,"Golpe sombrio de flanco marca a presa|Marca de 3 para 5 s|Golpe pelas costas consome a marca e interrompe um ataque comum"],
 ["L4","Baile de Selen",20,24,"Dois avanços entre alvos visíveis|Terceiro avanço|Uma máscara repete o trajeto por 1 s e distrai sobreviventes"],
 ["E1","Maré da Fonte",9,5,"Onda de água molha por 3 s e empurra|Leque de 70° a 100°|A onda recua e traz inimigos comuns até a borda da poça"],
 ["J1","Lobo de Thandra",10,10,"Lobo persegue a presa e ataca em sequência|Permanece mais tempo e ganha potência|Ordem de cercar conduz inimigos comuns para o lado oposto"],
 ["J2","Vigia da Maré",12,12,"Acompanha você, dispara água e intercepta um projétil|Intercepta dois|Ao se desfazer deixa uma poça que molha"],
 ["J3","Sentinela de Thoren",15,14,"Autômato de pedra acompanha você e golpeia inimigos próximos|O primeiro golpe também abala a postura|Ordem de bater no solo produz onda de terra"],
 ["J4","Caçada de Telisandra",30,24,"Uma pantera espectral persegue e morde a presa|Alterna golpes entre presas próximas|Duas sombras fecham a fuga por 1 s sem dano independente"],
 ["N1","Toque do Véu",6,3,"Dano sombrio, gera um eco ao acertar|Até 3 m em vez de 2 m|Se já tiver três ecos, cura 4% dos PV perdidos"],
 ["N2","Ossário",9,7,"Gasta um eco para prender uma presa por 1 s|Prende por 1,5 s|Fragmentos retêm um vizinho por 0,75 s"],
 ["N3","Febre Pálida",10,7,"Aplica veneno por 4 s|Cinco pulsos em 5 s|Ao abater com um pulso, envenena uma presa próxima, sem cascata"],
 ["N4","Servo de Cinzas",12,12,"Gasta um eco para erguer um servo que acompanha e ataca|Guarda o flanco por mais tempo|Ordem de sacrifício absorve um golpe no lugar do herói"],
 ["N5","Dívida de Sangue",12,10,"Marca por 4 s e devolve parte do dano como cura, teto de 6% dos PV máximos|Teto de 8%|Com um eco, metade da cura vira proteção do grupo (até 20 PV)"],
 ["N6","Névoa Fúnebre",14,12,"Zona de sombra enfraquece tiros inimigos por 3 s|Raio de 2 para 2,5 m|Com um eco, a borda envenena na primeira travessia"],
 ["N7","Silêncio Final de Nyx",28,24,"Um eco cria eclipse de 3 s que reduz dano inimigo|Dois ecos ampliam a área e a duração para 4 s|Três ecos cancelam uma preparação comum por inimigo. Chefes recebem postura"],
 ["A1","Selo de Kanthor",8,6,"Protege por 1 s e revida parte de um golpe|Proteção de 1,5 s|Bloqueio preciso projeta luz que abala postura"],
 ["A2","Véu da Fonte",10,8,"Reduz o próximo dano de fogo por até 5 s|Também apaga queimadura|O vapor molha inimigos adjacentes"],
 ["A3","Prisma de Alihana",12,10,"Desfaz um projétil comum em até 3 s|Janela de 4 s|Devolve um raio de luz com dano limitado pelo poder do herói"],
 ["A4","Círculo da Trégua",15,14,"Reduz dano recebido dentro do círculo por 4 s|Raio de 2 para 2,6 m|A primeira entrada de cada aliado remove lentidão"],
 ["A5","Alvorada de Anya",30,24,"Dois pulsos de cura em 4 s|Terceiro pulso em 6 s|O último pulso faz do excesso uma barreira por 4 s, até 12% dos PV máximos"]
];
const passive=[
 ['PP1','Base de Cerco','Após 1 s parado, +{8|16}% de dano de postura.'],
 ['LP1','Passo Circular','A primeira esquiva após flanquear custa {10|20}% menos.'],
 ['LP2','Pulso Firme','Aumente a janela da riposta em {0,04|0,08} s.'],
 ['JP1','Chamado Longo','Invocações duram mais {1|2} s.'],
 ['JP2','Voz do Guia','Aumente o alcance das ordens em {1|2} m.'],
 ['NP1','Memória Fria','Ao gastar ecos, recupere {1|2} de vigor.'],
 ['NP2','Costela Firme','Ossário retém a presa por mais {0,2|0,4} s.'],
 ['NP3','Vigília','Prolongue Dívida de Sangue por {1|2} s.'],
 ['NP4','Cinza Protetora','Cada eco gasto concede barreira de {1|2}% dos PV máximos.'],
 ['AP1','Guarda Serena','Prisma e Selo duram mais {0,4|0,8} s.']
];
const layout=[
 ['heavy','Combate pesado','Peso da balança','Rompa a postura e segure a linha de frente.','#f5a168','Armas','C03 P1/C07 C08 C09/C10 C13 C14/C15 C16 C19 PP1/C20 C22 C23/C24'],
 ['light','Combate leve','Dança das lâminas','Apare, flanqueie e escolha a saída.','#f3ce89','Armas','C01 L2/C02 C04 C05/C06 C11 C12/C17 C18 L1 LP1/C21 L3 LP2/L4'],
 ['ranged','À distância','Caçada lunar','Escolha uma presa e abra a linha de tiro.','#bcea85','Armas','D'],
 ['evocation','Evocação','Cólera dos elementos','Molhe, congele e descarregue a tempestade.','#cfa1ff','Magia','M01 E1/M05 M03/M08 M14/M10 M19/M09 M18 M22/M24'],
 ['conjuration','Conjuração','Chamado dos guardiões','Invoque, dê ordens e altere o terreno.','#77eddc','Magia','J1 M16/M02 J2/M20 M21 JP1/M12 J3/M23 JP2/J4'],
 ['necromancy','Necromancia','Vozes do Véu','Colha até três ecos e gaste-os em servos e maldições.','#ec98cf','Magia','N1 N3/N2 M11/NP2 N4/NP1 N5/N6 NP3 NP4/N7'],
 ['abjuration','Abjuração','Luz da Fonte','Antecipe golpes e proteja a dupla.','#93d5ff','Magia','M06 M15/A1 M04/M07 A2 M13/A3 M17/AP1 A4/A5'],
 ['survival','Sobrevivência','Caminhos do vale','Cure, controle a passagem e prepare a retirada.','#87edaa','Jornada','S'],
 ['crafting','Ofício','Fogo da forja','Combine ferramentas, cargas e máquinas.','#ffd576','Jornada','O']
];
const elements={P1:'earth',L1:'light',L2:'wind',L3:'shadow',E1:'water',J3:'earth',N1:'shadow',N3:'poison',A1:'light',A3:'light',
 C21:'wind',D18:'shadow',D21:'light',M20:'arcane',M21:'arcane'};
// Segundos por patente, intervalo entre golpes, alcance em pixels e fração da potência.
const familiars={
 J1:{seconds:[9,11,13],hp:[36,54,78],interval:.85,reach:34,ratio:.31},
 J2:{seconds:[10,12,14],hp:[44,66,94],interval:1.25,reach:160,ratio:.18},
 J3:{seconds:[10,12,14],hp:[56,84,120],interval:1,reach:72,ratio:.31},
 J4:{seconds:[8,10,12],hp:[32,48,70],interval:.85,reach:36,ratio:.49},
 N4:{seconds:[9,11,13],hp:[40,60,86],interval:.95,reach:34,ratio:.31}
};
const summons=new Set(Object.keys(familiars));
function install(data,D,catalog,actions,self,areas){
 const schools=layout.map(([id,name,title,desc,color,group,layout])=>{
   const legacy=layout.length===1,key=i=>layout+String(i).padStart(2,'0');
   const rows=legacy?data.rows.map(row=>row.map(key)):layout.split('/').map(s=>s.split(' '));
   const gates=legacy?data.gates:[0,1,3,5,7,9],needs={};
   rows.forEach((row,i)=>row.forEach((code,j)=>{
     if(legacy)needs[code]=data.needs[+code.slice(1)].map(key);
     else if(!i)needs[code]=[];
     else{
       const prev=rows[i-1],index=Math.floor(j*prev.length/row.length);
       needs[code]=row.length===1||i===1?prev:prev.slice(Math.max(0,index-1),index+2);
     }
   }));
   // Cada lista é uma alternativa. O total investido na escola continua independente.
   if(id==='evocation')Object.assign(needs,{
     M03:['E1'],M09:['M10'],M05:['M01'],M08:['M03'],M14:['M03'],
     M10:['M05','M08'],M19:['M05','M08'],M18:['M10'],M22:['M10','M19'],M24:['M05']
   });
   if(id==='conjuration')Object.assign(needs,{
     J2:['J1'],JP1:['J1','J2'],M20:['M02'],M21:['M02'],M12:['M20'],
     J3:['J2','JP1'],M23:['J2'],JP2:['J3'],J4:['J3','JP2']
   });
   if(id==='necromancy')Object.assign(needs,{
     N2:['N1'],M11:['N3'],NP1:['N2','N4'],NP2:['N2'],N4:['N1'],
     N5:['N4','N2'],NP3:['N5'],NP4:['NP1'],N6:['M11','N5'],N7:['N6','NP4']
   });
   if(id==='abjuration')Object.assign(needs,{
     A1:['M06'],M04:['M15'],A2:['M15','M04'],M13:['A1'],A3:['A1','A2','M07'],
     M17:['M07'],AP1:['A1','A3'],A4:['A3','M13'],A5:['A4','AP1']
   });
   return {id,name,title,desc,color,group,rows,gates,needs,legacy};
 });
 const numbers=[25,25,25];
 for(const [id,name,cost,cd,text] of [...active,...passive.map(([id,n,t])=>[id,n,0,0,t])]){
   const k=/^[PL]/.test(id)?0:2,action=cost?'skill_'+(k?'magic':'melee')+'_grim_'+id+'_'+(elements[id]||'art'):null;
   const damage=Number('P1 L2 L3 L4 E1 J1 J3 J4 N1 N3 N4'.split(' ').includes(id));
   const d=catalog[id]={id,name,label:name,k,i:numbers[k]++,storage:'grim_'+id,action,fx:!!cost,newSkill:true,damage,
     effect:cost?'{'+text+'}':text,mana:k?cost:0,energy:k?0:cost,cd,radius:2,maxRank:cost?3:2};
   if(action){actions[action]=d;Object.defineProperty(D.skills,action,{value:d,configurable:true});}
 }
 for(const code of 'L1 A1 A2 A3 A5'.split(' '))self.add(code);
 for(const code of 'P1 L2 E1 N6 N7 A4 A5'.split(' '))areas.add(code);
 for(const school of schools)school.rows.forEach((row,index)=>row.forEach(code=>{
   const d=catalog[code];d.school=school.id;d.row=index;d.ultimate=index===school.rows.length-1;
   if(d.newSkill)d.tier=d.ultimate?6:index;
   if(elements[code])d.offensiveElement=elements[code];
 }));
 return schools;
}
const capstones={
 C01:"Se encostar no alvo, permita esquiva lateral com metade do custo por 1 s",
 C03:"Absorver um golpe nos primeiros 0,5 s abala a postura do agressor",
 C05:"Uma onda externa empurra sem causar dano",
 C06:"Na interseção, aplique sangramento uma vez",
 C08:"Por 4 s, cada atacante provocado que acertar a guarda perde postura",
 C10:"Crie uma segunda onda de postura em anel",
 C11:"O primeiro impacto na arrancada provoca um contra-ataque",
 C13:"Deixe rachaduras que retardam a travessia por 2 s",
 C15:"Quebrar a postura fortalece o próximo ataque básico em 30% por 3 s",
 C16:"Impacto contra parede quebra mais postura, sem atravessá-la",
 C18:"Se ambos acertarem, o próximo básico atinge também um vizinho",
 C20:"O último abre uma fissura à frente que só atinge quem ficou fora do círculo",
 C21:"O giro final interrompe a preparação de inimigos comuns",
 C23:"Intercepte um golpe dirigido ao aliado próximo, usando a mesma reserva",
 C24:"O primeiro bloqueio preciso empurra e abala o agressor",
 D01:"16% e transfira o tempo restante ao vizinho na morte da presa",
 D03:"Acertar durante a abertura do inimigo restitui uma flecha comum",
 D05:"O leque alcança as laterais",
 D06:"Mover-se faz a presa sangrar antes, sem aumentar o total de pulsos",
 D08:"Após atravessar três presas ou mais, abala a postura da última",
 D10:"As quatro últimas quedas buscam presas distintas na área",
 D11:"Deixe uma armadilha de corda no ponto de partida",
 D13:"Prenda ao chão por 1 s se houver uma parede logo atrás do alvo",
 D15:"Uma segunda badalada atrai os inimigos comuns para o ponto de impacto",
 D16:"O último ricochete prioriza a presa marcada sem repetir alvos",
 D18:"Interrompe a preparação de uma presa comum",
 D20:"O leque busca até cinco presas na metade frontal",
 D21:"O último alvo em linha irradia luz que revela ameaças próximas",
 D23:"Intercepte um projétil comum que cruzar o anel",
 D24:"Se a presa morrer, redistribua os disparos restantes",
 M01:"A primeira vítima em chamas solta uma fagulha para uma quarta presa",
 M03:"Congele brevemente uma presa já molhada",
 M05:"Brasas continuam ferindo por até 2,4 s",
 M06:"Ao quebrar, causa dano em anel e pode devolver fogo ou gelo",
 M08:"Empurre inimigos molhados até a borda da rajada",
 M10:"Um salto adicional se a corrente passar por uma presa molhada",
 M11:"Deixe um rastro tóxico curto no primeiro inimigo que sair",
 M13:"Um projétil hostil comum também desacelera ao cruzar o círculo",
 M15:"Purifica queimadura ou veneno",
 M16:"Recarga de 4 s e uma janela de 1 s para voltar à origem livre",
 M18:"Último raio salta para até dois inimigos molhados fora do círculo",
 M20:"Três puxões sem triplicar o dano",
 M21:"Redirecione os restantes após o abate, sem elevar dano concentrado",
 M23:"Intercepte dois projéteis comuns e estilhace ao quebrar",
 M24:"Vinte meteoros em 8 s e uma cratera final",
 S01:"Mostre a direção da ameaça oculta mais próxima",
 S03:"Exploda em pólen quando a primeira criatura chegar",
 S05:"Imunidade breve a novo sangramento",
 S06:"Após uma esquiva em retirada, a próxima também recebe o desconto",
 S08:"Alastre para dois vizinhos se a primeira presa continuar viva",
 S10:"Na presença de um aliado, pulsos no campo concedem até 20 PV de proteção partilhada",
 S11:"Uma sombra distrai inimigos comuns por um instante",
 S13:"Converta o primeiro veneno evitado em vigor",
 S15:"Mostre o próximo desvio livre rumo à saída, inclusive em curvas",
 S16:"Com um aliado, 25% da próxima cura efetiva vira proteção do grupo, até 20 PV",
 S18:"Desfaça também imobilização no momento do uso",
 S20:"Espinhos persistem e ferem quem atravessa a borda uma vez",
 S21:"O pulso final purifica um efeito negativo",
 S23:"Desvia até dois projéteis comuns",
 S24:"Ao evitar a morte, afaste inimigos comuns e dê passagem por 1 s",
 O01:"O próximo golpe não consome durabilidade",
 O03:"Estilhaços atravessam a borda, sem segundo acerto no mesmo alvo",
 O05:"Oito canteiros ou 6 s molhado e uma poça condutora",
 O06:"A arma reparada incendeia o alvo no próximo ataque básico",
 O08:"Um cabo puxa a primeira presa pequena para perto do herói",
 O10:"Bloquear com precisão enquanto a barreira durar repara 5 pontos da armadura",
 O11:"Breu deixa uma trilha inflamável curta",
 O13:"Uma descarga acende um arco até outra presa na área",
 O15:"Economia de 35% e indicação do próximo canteiro seco",
 O16:"Ao absorver um raio, aumenta em 25% o próximo ataque básico em até 8 s",
 O18:"O último pulso vira um cone de pressão voltado para o alvo",
 O20:"Último disparo prioriza o alvo de maior postura na área",
 O21:"A última permanece armada por 3 s se não houver alvos",
 O23:"A bobina fica no solo e repete uma descarga de controle após 1 s",
 O24:"O primeiro bloqueio na caverna lança faíscas"
};
const api={install,summons,familiars,describe:(id,r)=>r===3&&capstones[id]?'III · '+capstones[id]:''};
globalThis.EscolasCatalogo=api;if(typeof module!=='undefined')module.exports=api;
})();
