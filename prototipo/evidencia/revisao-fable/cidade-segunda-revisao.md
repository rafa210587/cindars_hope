# Revisão Fable · cidade-segunda-revisao

# Revisão independente: cidade em zoom de celular

**Base:** apenas as quatro capturas anexadas. Não executei o protótipo e nenhum trecho de código veio anexo, então nada foi cruzado com o código. As imagens podem ser anteriores ao lote em andamento.

## Duas melhorias prioritárias

**1. Painel Registro: a linha de condições é a menos legível (observado)**
- **Evidência:** em `documento-registry.webp`, "100 ouro · Mara Vellum · +5% nas remessas da fazenda" está em corpo pequeno e cinza sobre verde escuro. O saldo (◆ 300) só aparece no rodapé escurecido, fora do painel.
- **Reproduzir:** abrir o Cartório a ~412 px de largura e acionar o serviço.
- **Aceite:** preço e saldo legíveis dentro do painel, com contraste ≥ 4,5:1 e corpo ≥ 14 px. Deve ficar explícito se a compra é possível.

**2. Degraus dos anexos: a entrada do Arquivo continua fraca (observado)**
- **Evidência:** em `degraus-dos-anexos.webp`, coluna Depois, os degraus do Cartório e da Prisão leem bem sob a porta. No Arquivo, o degrau é pequeno, fica deslocado à esquerda e se confunde com o calçamento. A porta escura perde para o estandarte de estrelas.
- **Reproduzir:** enquadrar o Arquivo no zoom de celular.
- **Aceite:** degrau com pelo menos a largura da porta e borda mais clara que o piso vizinho, identificável na captura sem o jogador como referência.

## Outros problemas

**3. Cartório e Prisão são quase indistinguíveis (observado)**
- **Evidência:** na coluna Depois, os dois têm a mesma fachada, o mesmo estandarte de escudos e as mesmas lanternas. Só mudam a janela acesa e a grade da porta.
- **Reproduzir:** comparar as duas linhas lado a lado.
- **Aceite:** um elemento exclusivo por prédio (placa ou cor do estandarte), reconhecível na miniatura.

**4. Rodapé estoura atrás do painel (observado)**
- **Evidência:** em `documento-registry.webp`, "Personagem" está cortado por "Voltar à campanha" e há uma barra de rolagem horizontal visível. As dicas de teclado "E" e "K" aparecem em layout de celular.
- **Reproduzir:** mesma tela, 412 px.
- **Aceite:** nenhum rótulo truncado e nenhuma rolagem horizontal entre 360 e 412 px.

**5. Título e ações do painel se misturam (observado)**
- **Evidência:** o título "Serviços da cidade" é seguido de "Serviços de Cartório.", que repete a informação. "Anotar esta situação", ferramenta de teste, tem o mesmo peso visual do serviço pago.
- **Reproduzir:** mesma tela.
- **Aceite:** o título nomeia o local uma única vez, e a ação de teste fica visualmente secundária.

**Hipótese a confirmar, sem prioridade:** em `soleiras-circulacao.webp`, linha Armazém de Renko, quadro "À direita", parece haver um retângulo claro ao lado do jogador. Pode ser emenda de arte ou artefato de compressão do WebP. Só uma captura sem perdas resolve.

## Verificação que faltou

Nas capturas de fachada e de degraus, o jogador está sempre sobre a porta ou ao lado do degrau. Em `fachadas-materiais-antes-depois.webp`, ele cobre a porta em quase todas as linhas (Ferraria, Padaria, Pip, Tovin). Por isso a legibilidade da entrada em si não pode ser julgada.

Falta uma captura Depois de cada entrada sem o jogador, ou com ele afastado um corpo para o lado, em resolução nativa do celular e sem reamostragem borrada. As miniaturas atuais estão suavizadas, o que também impede avaliar o ganho de nitidez dos materiais.

Não avalio colisão nem circulação a partir destas imagens.
