# Revisão Fable · fazenda

# Revisão independente da Fazenda (protótipo browser)

Base: leitura estática de `mundo.js`, do trecho de `aldeia.js` e das três capturas. Nada foi executado, e as capturas podem anteceder o código atual.

## 1. Estágio visual ignora espécie e duração (alta)
- **Observado:** `renderActors` usa `'crop_'+clamp(1+Math.floor(p.age),1,5)` para qualquer semente.
- **Evidência:** o trigo (3 dias) amadurece em `crop_4` e nunca mostra `crop_5`. Culturas de 6 dias mostram `crop_5` já em 4/6, parecendo maduras sem opção de colher. Todas as espécies usam o mesmo sprite.
- **Reproduzir:** plantar trigo e uma semente especial, regar e dormir quatro noites, comparando sprite e texto "n/dias".
- **Aceite:** estágio derivado de `age/days` por espécie; o último quadro aparece só quando "maduro"; espécies distinguíveis.

## 2. Lavoura inteira é caminhável, sem oclusão (alta)
- **Observado:** `footpaths.farm[0] = [.4,.321,.568,.584]` libera todo o retângulo dos quatro campos.
- **Evidência:** `collision('farm',.52,.40)` cai dentro do retângulo, sobre o milho pintado no fundo, que não ordena por Y com o jogador.
- **Reproduzir:** do ponto Canteiros, andar em diagonal pelos campos.
- **Aceite:** só os corredores entre talhões passam; pontos amostrados sobre plantas altas retornam `false`, ou há máscara de oclusão.

## 3. Interação dos canteiros deslocada da faixa visível (média)
- **Observado:** o hotspot `plots` fica em (.49,.454) e a faixa interativa em x .404–.472, y .336–.437.
- **Evidência:** o centro da faixa está a cerca de 106 px do hotspot, e o raio de `nearest` é 58. Com 10 canteiros, cada célula mede cerca de 21×52 px, com `ground_soil` esticado; `farm-1280.webp` mostra listras sem divisão de células nem destaque do canteiro selecionado.
- **Reproduzir:** parar na borda esquerda da faixa e apertar E; depois clicar numa célula.
- **Aceite:** E ou clique junto à faixa abre o canteiro sob o jogador, com célula selecionada destacada e solo sem distorção.

## 4. Construções e casa não refletem o estado (média)
- **Observado:** galinheiro, celeiro e animais aparecem no Dia 1 em `farm-1280.webp`, e a estufa aparece em `plantio.webp` com "Canteiro 1 de 10".
- **Evidência:**
  - O fundo é a keyart inteira, e `homesBuilt` não altera o desenho.
  - Os 4 canteiros da estufa ou da expansão entram na mesma faixa externa, com `rows` crescendo e `cellH` encolhendo.
  - A casa (`bed`) só abre menu; a fazenda não tem `door:`.
- **Hipótese:** no trecho visível, `buildings:<id>` só bloqueia por obra em andamento, ouro e madeira. Se não houver filtro por `homesBuilt` fora do trecho, a mesma obra pode ser repetida, somando canteiros.
- **Reproduzir:** construir a estufa duas vezes, dormir e observar faixa e contagem.
- **Aceite:** obra única; construção ausente não aparece ou fica marcada como planejada; canteiros novos têm lugar próprio; a casa tem interior ou é registrada como simplificação.

## 5. Adubo aplicável no instante da colheita (média)
- **Observado:** `plots:fert` exige apenas `!p.fert&&p.tilled`, sem checar idade nem custo de energia (`opt`, não `work`).
- **Evidência:** a colheita soma `c.yield+(p.fert?1:0)`, então adubar um canteiro maduro rende +1 imediato.
- **Hipótese:** `cultivate` está truncado no anexo, então não dá para confirmar se `fert` zera após colher.
- **Reproduzir:** amadurecer trigo sem adubo, adubar, colher e replantar.
- **Aceite:** adubo só antes da maturação, ou regra documentada, e consumido a cada ciclo.

## Verificação que faltou
Falta um teste Node sobre os exports de `mundo.js` (`places`, `collision`, `path`). Ele deve provar que cada hotspot da fazenda é alcançável desde o ponto inicial e que pontos amostrados em água, fundações e plantações retornam `false`.

Faltam também capturas identificadas por predefinição e idade do canteiro: `farm-1280.webp` mostra trigo dourado na célula 1 sem indicar de qual estado veio.
