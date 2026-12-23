/* Rede de relações entre moradores. Laços dirigidos (o que A sente por B), em camadas, com força de −3 a +3.
   As escolhas do jogador reverberam por esses laços. A fonte de lore é o ENREDO e seus documentos. */
(function(){
'use strict';
const camadas={familia:'Família',amizade:'Amizade',amor:'Amor',mentoria:'Mentoria',oficio:'Ofício',divida:'Dívida',rivalidade:'Rivalidade',segredo:'Segredo'};
// [de, para, camada, força, nota]
const lacos=[
 ['npc_brumdar','npc_corvus','oficio',1,'Ouve o sino de baixo para localizar a vibração.'],
 ['npc_corvus','npc_brumdar','oficio',1,'Confia a Brumdar a hora em que a torre pode ficar em silêncio.'],
 ['npc_brumdar','npc_mirela','oficio',1,'Pede a Mirela um jeito de proteger o cabo sem tapar a madeira.'],
 ['npc_mirela','npc_brumdar','oficio',1,'Deixa ao ferreiro a decisão de onde termina o forro.'],
 ['npc_eiran','npc_hess','oficio',1,'Leva a Hess as marcas que o arreio deixou.'],
 ['npc_hess','npc_eiran','oficio',1,'Aprende a tirar a medida pelo passo do animal.'],
 ['npc_eiran','npc_orlan','oficio',1,'Reconhece na hospedaria o desconforto dos animais junto à parede.'],
 ['npc_orlan','npc_eiran','oficio',1,'Aceita testar a sugestão do tratador antes de mudar todos os quartos.'],
 ['npc_eiran','npc_savra','oficio',1,'Confia a Savra o que sente depois de cuidar de um bicho ferido.'],
 ['npc_savra','npc_eiran','oficio',1,'Pergunta pelo tratador quando acaba o curativo.'],
 ['npc_hess','npc_liora','oficio',1,'Ajusta a correia ao modo como Liora canta.'],
 ['npc_liora','npc_hess','oficio',1,'Ensina Hess a ouvir a fivela entre dois versos.'],
 ['npc_tovin','npc_renko','oficio',1,'Confere com Renko as marcas da cera antes de arquivar os recibos.'],
 ['npc_renko','npc_tovin','oficio',1,'Faz Tovin distinguir uma dobra de papel de uma falha no selo.'],
 ['npc_tovin','npc_yael','oficio',1,'Respeita os limites do depoimento de Yael.'],
 ['npc_yael','npc_tovin','oficio',1,'Cobra de Tovin a proteção que ele prometeu.'],
 ['npc_hund','npc_gurd','familia',3,'Irmãos Carvalho-Torto. “Tem troco?”'],
 ['npc_gurd','npc_hund','familia',3,'Treina escondido para não ter de buscá-lo debaixo da terra outra vez.'],
 ['npc_gruta','npc_pip','familia',3,'Criou o menino depois de prometer a Nela que o buscaria.'],
 ['npc_pip','npc_gruta','familia',2,'A casa dele é a taverna. Ainda não sabe da última noite.'],
 ['npc_gruta','npc_pip','segredo',-1,'Esconde a assinatura no último envelope.'],
 ['npc_hund','npc_pip','divida',2,'Sobreviveu a Bento e não consegue explicar ao menino.'],
 ['npc_pip','npc_hund','amizade',2,'O guarda que sempre tem troco.'],
 ['npc_orlan','npc_pip','amizade',2,'Abre o escaninho vazio antes que ele precise pedir.'],
 ['npc_alaric','npc_pip','divida',2,'Assinou a patente de mensageiro sem autorização.'],
 ['npc_mirela','npc_pip','amizade',2,'Costurou vinte nomes no forro da manga dele.'],
 ['npc_nimble','npc_pip','amizade',2,'Serra a mesma tábua da casa dele todo inverno.'],
 ['npc_sylveth','npc_pip','amizade',2,'Monta envelopes de sementes mistas a pedido dele.'],
 ['npc_yael','npc_pip','amizade',2,'Deixa o prato atrás da cortina.'],
 ['npc_sael','npc_pip','oficio',1,'Entrega a ele os tubos de argila que a maré solta.'],
 ['npc_mara','npc_tovin','amor',3,'Dormem em casas separadas uma vez, e redigem juntos.'],
 ['npc_tovin','npc_mara','amor',3,'Põe o próprio nome para protegê-la.'],
 ['npc_liora','npc_gruta','amizade',3,'Seis jantares no fiado. Sete ingressos na primeira fila.'],
 ['npc_gruta','npc_liora','amizade',3,'Caldo pela terceira canção repetida.'],
 ['npc_liora','npc_thalindra','amizade',2,'Confiou a ela o compasso rasgado.'],
 ['npc_thalindra','npc_liora','segredo',2,'Recompôs a música que prometeu destruir.'],
 ['npc_orlan','npc_gruta','amizade',2,'Brigam por reservas; ela acaba cozinhando na hospedaria.'],
 ['npc_gruta','npc_orlan','amizade',2,'Sócio de balcão e de briga.'],
 ['npc_tibbet','npc_corvus','mentoria',3,'O padre que lhe deu chave e banquinho torto.'],
 ['npc_corvus','npc_tibbet','mentoria',2,'Viu a imagem de Nyx e trocou as telhas.'],
 ['npc_corvus','npc_tibbet','segredo',1,'Sabe da lua negra desde a goteira.'],
 ['npc_mara','npc_corvus','amizade',2,'Ajudou-a a procurar o nome da mãe.'],
 ['npc_savra','npc_corvus','rivalidade',-1,'Recebeu de volta o relatório com o diagnóstico alterado.'],
 ['npc_maelor','npc_corvus','amizade',1,'Duas xícaras na sacristia; tentam completar a oração.'],
 ['npc_yael','npc_maelor','amizade',2,'A primeira a perguntar o que ele pede a Nyx.'],
 ['npc_maelor','npc_yael','amizade',2,'Leva uma noite inteira para responder a ela.'],
 ['npc_sael','npc_maelor','divida',2,'Guarda as cartas que voltaram fechadas.'],
 ['npc_renko','npc_mella','amizade',3,'O “freguês miserável” que paga a fornada seguinte.'],
 ['npc_mella','npc_renko','rivalidade',-1,'Acha que ele cobra até o último cobre.'],
 ['npc_renko','npc_yael','oficio',1,'Jura não conhecer os caminhos das mercadorias dela.'],
 ['npc_mella','npc_yael','divida',-2,'A gravação do espirro tocou numa feira.'],
 ['npc_gurd','npc_yael','divida',-1,'A ponte de Hund virou teatro de bonecos.'],
 ['npc_dagna','npc_brumdar','oficio',2,'Contam juntos os martelos que racham na mesma galeria.'],
 ['npc_brumdar','npc_dagna','oficio',2,'Marca os martelos para descobrir onde racham.'],
 ['npc_mirela','npc_hess','oficio',2,'Ensina a ele que Liora canta em pé.'],
 ['npc_hess','npc_mirela','oficio',2,'Duas fivelas a pedido dela.'],
 ['npc_mirela','npc_liora','amizade',1,'Fitas para o palco.'],
 ['npc_nimble','npc_orlan','oficio',1,'Mede o quarto seis de novo.'],
 ['npc_eiran','npc_hund','amizade',1,'“Encosta a orelha aqui. Até a cabra ouviu.”'],
 ['npc_ozzra','npc_sael','oficio',1,'Recebeu a tábua de marés para olhar a hora, não a água.'],
 ['npc_zrix','npc_vaalara_wanderer_01','oficio',1,'Comparam a ponte do mapa com o leito seco.'],
 ['npc_thalindra','npc_yael','oficio',1,'Investiga a origem de uma cópia no mercado noturno.'],
 ['npc_ozzra','npc_corvus','segredo',-1,'Tirou um cristal do incensário sem licença.'],
 ['npc_zrix','npc_alaric','rivalidade',-1,'O mapa tem uma estrada apagada de propósito.'],
 ['npc_alaric','npc_hund','oficio',2,'Guarda e ronda.'],
 ['npc_hund','npc_zrix','oficio',1,'Escolta das caravanas.'],
 ['npc_savra','npc_alaric','amizade',1,'“Dá a ordem, Alaric.”'],
 ['npc_sylveth','npc_tibbet','rivalidade',-1,'O concurso de flores e o tamanho do vaso.'],
 ['npc_thalindra','npc_mara','oficio',1,'Arquivo e cartório.'],
 ['npc_velorin','npc_corvus','amizade',1,'Votaram juntos na Câmara.'],
 ['npc_tibbet','npc_velorin','amizade',1,'Discutem o que vai em cima da pedra.'],
 ['npc_dagna','npc_pip','divida',1,'Trocou de turno com Bento na semana do desabamento.']
];
// Temas aos quais cada morador reage quando uma escolha os carrega: +2 a −2.
const valores={
 npc_tibbet:{guardar_segredo:2,expor_segredo:-2,misericordia:1},
 npc_corvus:{expor_segredo:1,verdade_publica:-2,discricao:1},
 npc_mara:{verdade_publica:2,discricao:-1},
 npc_tovin:{verdade_publica:1,discricao:1},
 npc_savra:{verdade_publica:1,misericordia:1},
 npc_yael:{guardar_segredo:1,verdade_publica:-1},
 npc_gruta:{misericordia:2,cobranca:-1},
 npc_renko:{cobranca:1,misericordia:1},
 npc_alaric:{coragem:2,verdade_publica:1},
 npc_hund:{coragem:1,guardar_segredo:1},
 npc_mella:{misericordia:1,discricao:1},
 npc_liora:{coragem:1,expor_segredo:-1},
 npc_thalindra:{guardar_segredo:1,verdade_publica:-1},
 npc_maelor:{discricao:2},
 npc_pip:{coragem:1,verdade_publica:1},
 npc_velorin:{discricao:1,verdade_publica:-1},
 npc_sael:{discricao:1}
};
const limite=n=>Math.max(-3,Math.min(3,n));
const sente=(a,b)=>lacos.filter(l=>l[0]===a&&l[1]===b);
const quemSentePor=b=>lacos.filter(l=>l[1]===b);
// Ajustes extras de amizade causados por uma escolha. explicit: {npc:delta}; tags: temas da escolha.
// conhece(npc) diz se o morador já conhece o jogador (amizade > 0).
// O laço base fica intacto. Só há mudança na direção em que alguém viveu o fato.
function movimento(v,a,b){
  const f=v?.flags||{};
  switch(a+'>'+b){
    case 'npc_tovin>npc_renko':return f.renko_cera_testemunho?1:0;
    case 'npc_savra>npc_corvus':return v?.continuity?.custody&&f.relatorio_savra_mara?-1:0;
    case 'npc_velorin>npc_corvus':return v?.continuity?.custody&&v.continuity.book==='open'?-1:0;
    case 'npc_pip>npc_hund':return v?.rescue?.resolved&&v.rescue.pip&&v.rescue.wheel?1:0;
    case 'npc_pip>npc_gruta':return f.gruta_contou_pip?1:f.pip_cobrou_gruta?-1:f.pip_conversa_gruta?1:0;
    case 'npc_mella>npc_renko':return f.mella_sabe_renko?2:0;
    case 'npc_liora>npc_thalindra':return f.thalindra_contou_liora?-1:0;
    case 'npc_hund>npc_gurd':return f.gurd_briga?-1:f.gurd_treina_hund?1:0;
    case 'npc_zrix>npc_alaric':return f.rota_revelada?-1:0;
    case 'npc_sylveth>npc_tibbet':return f.sylveth_ajuda_tibbet?1:0;
    case 'npc_tibbet>npc_velorin':return f.velorin_pedra_camara?-1:f.velorin_pedra_escolha?1:0;
    case 'npc_mara>npc_corvus':return v?.continuity?.custody?-3:0;
    case 'npc_yael>npc_tovin':return f.silencio_publico&&v?.continuity?.book==='sealed'?1:0;
    default:return 0;
  }
}
function propagar(explicit,tags=[],conhece=()=>true,v){
  const extra={};
  const soma=(npc,n)=>{if(!n||Object.hasOwn(explicit,npc))return;extra[npc]=(extra[npc]||0)+n;};
  for(const [alvo,delta] of Object.entries(explicit)){
    if(Math.abs(delta)<3)continue;
    for(const [de,,camada,base] of quemSentePor(alvo)){
      if(camada==='segredo')continue;
      const forca=limite(base+movimento(v,de,alvo));
      if(Math.abs(forca)<2)continue;
      // Família e amor sentem mesmo sem conhecer o jogador; os demais laços pedem que já o conheçam.
      if(camada!=='familia'&&camada!=='amor'&&!conhece(de))continue;
      soma(de,Math.trunc(delta*forca/3*.5));
    }
  }
  for(const [npc,temas] of Object.entries(valores)){
    if(!conhece(npc))continue;
    for(const t of tags)if(temas[t])soma(npc,temas[t]);
  }
  for(const k of Object.keys(extra)){extra[k]=limite(extra[k]);if(!extra[k])delete extra[k];}
  return extra;
}
const api={camadas,lacos,valores,sente,quemSentePor,propagar,movimento};
globalThis.RelacoesMoradores=api;if(typeof module!=='undefined')module.exports=api;
})();
