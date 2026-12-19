# Refinamento · NPCs, lore e interações (v1, avaliação)

Avaliação feita em 2026-12-19 sobre o protótipo web e a lore em `docs/design/lore/`. Proposta para discussão; o jogo continua difícil e com grind.

## O que o jogo tem hoje (medido)
- 29 moradores usam a mesma árvore de 13 falas com as mesmas seis perguntas (quem é você, cidade, trabalho, conselho, rumor, adeus).
- Falas de contexto (`contextLines`): 4 por morador (festival, chegada, pós-ato 1, pós-ato 3). Mella, Sael, Tibbet, Hess e Velorin não têm nenhuma.
- A abertura da conversa é igual todo dia. Só a saudação do painel gira por dia.
- Não há conversa entre moradores.
- Núcleo da lore ausente no jogo: Dário, Lina, Bento, Nela, Iria, Sethra, a caneca, o feijão, as pancadas (0 ocorrências).
- As 21 missões da história seguem um tratamento anterior (Vel-Karaum, Carcereiro, Corvus como entregador dos fragmentos).
- Pedidos pessoais com nomes de cenas do ENREDO ("Aberto Depois da Meia-Noite", "Vi o Fantasma", "Passos Onde Não Há Luz", "Preço do Silêncio", "O Silêncio Também Protege") são "converse 1 vez", sem cena.
- Primeira missão: o Corvus fala genericamente e não menciona a carta.

## Frases prontas na lore para levar aos NPCs
Primeiros dias (sem spoiler, servem como saudação ou fala de contexto):
- Pip na beira da Fonte, depois do primeiro retorno: "Quando você tava lá, dava pra ver o fundo?" / "É que eu queria saber se tinha fila." (ENREDO, início)
- Sethra na primeira visita: vela para procurar ou para ficar; "Assim ninguém tem que decidir de uma vez quanto tempo precisa."
- Tibbet deitado no cemitério: "É. Daqui também dá pra ver."
- Liora e Gruta: caldo pela terceira canção repetida; Liora pede "uma coisa que aconteceu hoje. Vale mentira, desde que seja boa."
- Corvus sobre a lança: dentes de criança marcados na haste ("Que a justiça nunca abandone a misericórdia").
- Yael: a regra da comida atrás da cortina; perguntar quem comeu dá direito a lavar as panelas.
- Maelor na ronda: pede para contar as luas no céu e na água.

Cenas curtas entre moradores já escritas (A_ULTIMA_MENTIRA_DE_LIORA, "Primeira rodada de diálogos"): Sylveth e Pip, Mirela e Hess, Dagna e Brumdar, Corvus e Maelor, Mella e Renko, Eiran/Hund/Gurd, Nimble e Orlan, Sael e Ozzra, Savra e Alaric, Zrix e o Peregrino, e o bloco "depois da descoberta".

## Propostas
1. **Conversas entre moradores (ambiente).** Quando dois moradores se cruzam na rotina, toca uma das cenas curtas; quem chega depois vê o resultado (ex.: fileira de pacotinhos na banca de Sylveth). Condições por fase (antes da febre, forno aceso, depois da descoberta).
2. **Hub de conversa por morador.** Trocar as seis perguntas genéricas por 2–3 tópicos próprios que mudam com a fase e a amizade; manter "Algum rumor?" como fofoca ligada às cenas do item 1.
3. **Falas de contexto para quem não tem** (Mella, Sael, Tibbet, Hess, Velorin) e novas condições: primeiro retorno pela Fonte, lua negra, febre, níveis 5/10/30/60/75.
4. **Pedidos pessoais com cena.** Transformar os "converse 1 vez" nas cenas do ENREDO: Yael e o troco na loja da Sethra (meia-noite), Pip e o fantasma do jardim (flauta/assobio), Maelor e a argola atrás da estátua, Yael confessando a venda dos relatos (escolha particular ou Câmara).
5. **Primeira missão.** Corvus fala da carta e de Dário "na estrada da serra"; na cozinha, dois pratos cobertos e a lata de barbantes. Pista sutil, sem revelar.
6. **Eventos.** As duas pancadas sob a casa ao usar a caneca; a pergunta da fila (Pip) na manhã após a primeira derrota; o sonho da mulher de mangas molhadas na primeira lua negra; o sino com o segundo cabo (O Sino que Não Toca).
7. **Missões da história.** Decidir se o tratamento antigo (Vel-Karaum, Carcereiro) dá lugar ao ENREDO (Dário vivo sob o templo, Corvus e Sethra, Lina, Iria). Mapear capítulos atuais aos marcos 5/10/30/45/60/75 do ENREDO.

## Decisões pendentes do dono
- Qual tratamento da história vale (atual do jogo × ENREDO)?
- Mortes de Liora e Pip estão marcadas como "em discussão" na lore.
- Ordem de implementação sugerida: 3 → 1 → 5 → 4 → 2 → 6 → 7.
