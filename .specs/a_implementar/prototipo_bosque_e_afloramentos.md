# Vaalara · Bosque, afloramentos e picareta

Aprovada por Rafa em 15/12/2026 para o protótipo web, incluindo simulação e calibração.

## Evidência

Na cópia local sobre 8288f03e, 8 árvores alcançáveis pela malha da sede renderam 32 madeiras por 48 de vigor. As 10 ações compartilhadas do bosque permitem outras 20 madeiras diárias por 40 de vigor. Em sete dias, o bosque pode render 140 contra 32 das árvores iniciais. A sede tem um único pinheiro cortável. A muda custa 12 e o primeiro corte vale 12 antes de modificadores. As obras pedem de 12 a 60 madeiras.

Andar 1, incursão 1, sementes 1 a 64. Foram contados 203 veios de cobre e 225 de ferro. Em 24 sementes havia menos de 3 cobres. Na semente 713, 20 golpes com grau 1 no ferro entregaram 20 pedras por 20 de vigor e restaram os mesmos três golpes no veio. A sequência de cinco melhorias por comandos custou 100 moedas e 10 pedras. O maior grau exigido no catálogo é 5.

## Cenários propostos

- B1. Manter 4 madeiras, 7 noites, evolução de vigor e remoção voluntária do toco. Limitar a lenha avulsa a duas ações por dia dentro das dez coletas existentes. Assim, a reserva semanal de lenha avulsa cai para 28. Aplicar o vigor do machado também ao corte pelo menu.
- B2. Conceder uma pinha no primeiro corte de pinheiro da campanha. Depois, chance de 35% por pinheiro adulto derrubado. Macieira adulta tem 10% de chance de semente de maçã. Sem bônus para tocos, lenha avulsa, mudas e troncos. Um único sorteio por árvore e ciclo, estável ao recarregar. Não perder o bônus se a mochila estiver cheia. Exibir o resultado antes de confirmar a próxima ação.
- B3. A ferramenta Muda oferece o item encontrado e a compra atual como escolhas separadas. Plantio por item consome uma unidade e 3 de vigor, sem ouro. Respeitar a área válida do pinheiro, as 3 × 3 células da macieira, caminhos, água, construções e saídas. Crescimento em 7 e 14 noites, respectivamente. Recusa sem cobrança. Manter as demais frutíferas e o Vale Sul.
- M1. Na base das montanhas da sede, fora da boca da mina, incluir duas rochas de pedra e um veio de cobre. Cada rocha dá 2 pedras após 2 golpes e volta após 2 amanheceres. O cobre dá 1 minério após 2 golpes e volta após 3 amanheceres. Cada golpe custa 2 de vigor na pedra e 1 no cobre após calibração. Não gerar ferro ou raros na sede. Validar os três acessos caminhando e sem bloquear a rota da mina. Usar peças independentes com estados intacto, rachado e esgotado. Preservar chão e colisões existentes.
- M2. Não duplicar a produção de pedra. As duas rochas compartilham o estado com Quebrar rocha no bosque. Indicar o próximo dia disponível. Interação próxima, mesma picareta da caverna. Não premiar duas vezes nem renovar ao viajar, sair ou recarregar.
- M3. Na caverna, um grau abaixo permite retirar uma única pedra por veio por incursão sem consumir o minério. Depois, informar o grau necessário sem consumir vigor. Dois graus abaixo continuam bloqueados. Extração no grau correto conserva a recompensa atual. Registrar a coleta auxiliar por ID no progresso da incursão sem refazer mapas, nós ou sorteios.
- M4. Testar custos progressivos na oficina. Grau 2 custa 40 moedas e 2 cobres, grau 3 custa 120 e 3 ferros, grau 4 custa 300 e 3 pratas, grau 5 custa 600 e 3 cristais arcanos. Grau 6 opcional custa 1.000 e 3 mithrils e reduz um golpe em novos veios de pelo menos três golpes, sem alterar os já iniciados. Preservar graus adquiridos. Não exigir minério do próprio grau a desbloquear.

## Integração visual

Suavizar discretamente a composição do herói, dos moradores e das rochas no mapa. Preservar o piso e a interface. Usar o mesmo braço articulado do personagem para o machado, com comprimento independente da distância, respeitando o metal da ferramenta. Sincronizar lascas e início da queda com o contato.

[Resultados e limites da validação web](../../prototipo/evidencia/afloramentos/validacao.md)

## Aceite antes de publicar

Validar B1–B3 por ferramentas e menu, dia 1 ao 15, incluindo colheita, semente, inventário cheio, pá, rebrota e recarga. Testar M1–M2 no navegador por duas renovações com troca de mapa e save no meio do ciclo. Em M3 repetir a semente 713, revisitar o andar, salvar e recarregar, confirmar uma única pedra auxiliar e depois extrair o ferro com grau 2. Em M4 demonstrar cada melhoria com recursos obtidos no grau anterior e medir o tempo até o primeiro galinheiro e a primeira ferramenta de cobre. Conferir uma campanha antiga e uma nova. Manter os critérios de continuidade da caverna e o equilíbrio dos custos rurais das versões 4, 5, 8 e 13.

Aldeia coordena as ações do bosque. A campanha guarda somente IDs, contagens e dias. Aventura controla os veios e a progressão da picareta. A interface consulta essas mesmas regras. Validar antes de cobrar e salvar após cada ação, com valores padrão para saves antigos. As taxas e os custos acima são hipóteses para o teste de equilíbrio.
