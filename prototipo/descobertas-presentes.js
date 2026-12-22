// A reação acompanha a entrega. Os gostos vêm do catálogo, inclusive os que o morador demonstra em público.
(()=>{
  'use strict';
  const gifts={
    npc_pip:['Pra MIM? Vou mostrar pra todo mundo!','For ME? I’m showing everybody!','Ih. Isso eu deixava no fundo da mochila.','Oof. I’d leave that at the bottom of my bag.'],
    npc_velorin:['Ah, que gosto bom o seu. Sente aqui um instante.','Ah, excellent taste. Sit with me a moment.','Já vivi bastante pra saber que disso não gosto.','I’ve lived long enough to know I don’t like that.'],
    npc_sylveth:['Que lindo! Já sei o cantinho pra isso.','Lovely! I know just the spot for it.','Ai, perto dos canteiros não. Prefiro outras coisas.','Oh, nowhere near the beds. I prefer other things.'],
    npc_eiran:['Gostei. Esse fica comigo, longe dos dentes das cabras.','I like it. This one stays with me, away from the goats’ teeth.','Isso me deixa mais arisco que as cabras.','That makes me jumpier than the goats.'],
    npc_mirela:['Um presente sob medida! Como adivinhou?','A perfect fit! How did you guess?','Se fosse uma saia, eu desmanchava e começava de novo.','If it were a skirt, I’d unpick it and start again.'],
    npc_liora:['Gostei tanto que perdi a entrada do refrão.','I liked it so much I missed my cue for the chorus.','Ai. Essa nota me dá um arrepio ruim.','Oh. That note sends the wrong kind of shiver down my back.'],
    npc_savra:['Que boa escolha! Deixa eu ver de perto.','Excellent choice! Let me take a closer look.','Prefiro manter distância disso, se puder.','I’d rather keep my distance from that if I can.'],
    npc_brumdar:['Boa peça. Fica comigo.','Fine piece. I’ll keep it.','Isso? Não é do meu gosto.','That? Not to my taste.'],
    npc_sael:['Hoje a sorte veio antes de eu lançar a rede.','Luck found me before I even cast my net today.','Se viesse na rede, eu devolvia.','If my net caught that, I’d throw it back.'],
    npc_renko:['Essa eu não vendo nem pelo dobro!','I wouldn’t sell this for double!','Com essa mercadoria eu nunca me dei bem.','I’ve never got along with those goods.'],
    npc_zrix:['Gostei! Nem que eu refaça a mala, isso vai junto.','I like it! It’s coming along even if I have to repack.','Isso eu deixaria pra trás na primeira parada.','I’d leave that behind at the first stop.'],
    npc_yael:['Acertou em cheio. Melhor guardar antes que peçam.','Just right. Better put it away before someone asks.','Gosto de surpresas. Dessa, não.','I like surprises. Not that kind.'],
    npc_dagna:['Ô, achado bom! Deixa eu sentir o peso.','What a find! Let me feel the weight.','Não gostei. E olha que carrego até cascalho.','Don’t like it. And I’ll carry gravel.'],
    npc_thalindra:['Quero lembrar desse instante. Obrigada.','I want to remember this moment. Thank you.','Eu pularia esse trecho. Pode ser?','I’d skip this passage. May I?'],
    npc_mella:['Ah! Vou guardar só pra mim desta vez.','Oh! I’ll keep this all to myself for once.','Agradeço a intenção. Disso eu não gosto muito.','I appreciate the thought. I’m not fond of that.'],
    npc_nimble:['Gostei! Até arrisco uns passos pra comemorar.','I like it! I might dance a step or two to celebrate.','Isso e eu não encaixamos bem.','That and I are a poor fit.'],
    npc_corvus:['Que alegria. Veio em boa hora.','What a joy. Just when I needed it.','Peço que não me traga mais disso.','Please don’t bring me any more of that.'],
    npc_mara:['Faço questão de deixar registrado. Adorei.','Let the record show I loved it.','Vou ser clara. Prefiro não receber isso de novo.','Let me be clear. I’d rather not receive that again.'],
    npc_tibbet:['Gostei. Vou guardar com cuidado.','I like it. I’ll keep it safe.','Aqui, à vista de todos? Por favor, isso não.','Here, in plain sight? Please, not that.'],
    npc_gurd:['Gostei! Bate aqui. Devagar, prometo.','I like it! High five. Gently, I promise.','Isso me dá mais trabalho que alegria.','That brings me more trouble than joy.'],
    npc_ozzra:['Ah! Espera, deixa eu tirar as luvas. Quero ver!','Oh! Wait, let me get my gloves off. I want to see!','Resultado do teste? Não gostei.','Test result? I didn’t like it.'],
    npc_hess:['Boa escolha. Dá gosto de pegar.','Good choice. Feels right in the hand.','Minha mão até recua. Não gosto disso.','My hand pulls back on its own. Don’t like that.'],
    npc_hund:['Gostei. Já valeu o turno.','I like it. Made my whole shift.','Isso eu prefiro ver de longe.','I prefer to see that from a distance.'],
    npc_gruta:['HÁ! Acertou! Vem cá que eu quero te apertar.','HA! Exactly right! Come here and give me a squeeze.','Ô, meu bem. Isso me embrulha o estômago.','Oh, sweetheart. That turns my stomach.'],
    npc_alaric:['Excelente escolha. Aceite minha continência.','Excellent choice. I salute you.','Dispenso. Da próxima vez, só o cumprimento.','I’ll pass. A salute will do next time.'],
    npc_orlan:['Ah, esse presente merece uma história!','Ah, now that gift deserves a story!','Isso eu passaria adiante na primeira caravana.','I’d send that away on the first caravan.'],
    npc_tovin:['Gostei. Posso assinar embaixo.','I like it. You can put my name to that.','Vou poupar a segunda via. Não gostei.','I’ll spare you the second copy. I didn’t like it.'],
    npc_maelor:['Bons ventos te trouxeram. Gostei muito.','Fair winds brought you here. I like it very much.','Isso me dá saudade de terra firme. Não gosto.','That makes me long for dry land. I don’t like it.']
  };
  globalThis.DescobertasPresentes=gifts;
  if(typeof module!=='undefined')module.exports=gifts;
})();
