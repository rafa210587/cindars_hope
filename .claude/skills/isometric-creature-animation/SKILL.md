---
name: isometric-creature-animation
description: Criar, integrar e revisar sprites e animações isométricas de monstros e chefes de Cindar’s Hope. Use para prévias, lotes, passadas, ataques, proporções e sincronização com as mecânicas do protótipo. Para alterações exclusivas de IA ou balanceamento, use a rotina de gameplay correspondente.
---

# Criaturas em movimento na caverna

Comece pela intenção do pedido. Distingua estudo visual, amostra para aprovação, integração de arte aprovada e mudança de mecânica. Respeite o lote e o limite de aprovação solicitados. Uma aprovação de desenho fixa a identidade visual. A aprovação da animação permite aplicar a sequência dentro do escopo autorizado.

## Escolha a leitura necessária

1. Para uma espécie nova, execute a ficha abaixo e leia [mecânica e ritmo](references/mecanica.md). Confira o seletor de ações e o comportamento em jogo.
2. Para desenhar ou corrigir poses, leia [arte e movimento](references/arte.md). Abra apenas as imagens dos IDs envolvidos.
3. Para levar ao protótipo ou depurar um desvio, leia [integração e testes](references/integracao.md).
4. Para calibrar uma decisão, consulte um dos [exemplos resolvidos](references/exemplos.md). Há casos de orc, arqueiro, felino, chefe e contato antecipado. Não carregue as pranchas de todas as criaturas como contexto.

Na raiz do projeto, extraia os dados em modo somente leitura. Aceita vários IDs.

```powershell
node .agents/skills/isometric-creature-animation/scripts/ficha.cjs enemy_thorn_archer boss_vel_karaum
```

## Contrato visual deste projeto

- Use o herói de 42 px e o porte declarado da espécie. Avalie em câmera elevada de três quartos, no terreno, com um alvo, aproximação diagonal e afastamento de costas. Compare também em tamanho de jogo.
- Para redesenhos completos, o pedido atual estabelece pelo menos **20 desenhos diferentes por criatura e 40 por chefe**. Os dez estudos aprovados usaram 25 e 50. Não conte espelhamento, brilho, deslocamento, repetição ou mudança de escala como uma pose nova.
- Mostre apoios, transferência de peso, preparação, contato, recuperação. Distribua os desenhos conforme a anatomia e o repertório. Só inclua corrida, defesa, esquiva, corpo a corpo ou magia quando o comportamento justificar.
- Diferencie três relógios. A distância percorrida guia os passos, o evento da ação guia a soltura e a recuperação guia a volta ao repouso. Preserve a janela de reação do jogador. Evite inventar dano, invulnerabilidade ou disparos para completar uma animação.
- Preserve originais e IDs. Mantenha a prévia isolada quando o pedido for para avaliar primeiro. No protótipo, guarde os arquivos do jogo fora de `evidencia/`.

## Entrega

Mostre um GIF legível no celular e, quando houver, um visor com pausa e câmera lenta. Informe IDs, poses distintas, direções efetivamente desenhadas, derivações por espelho, mudanças de velocidade e pendências. Separe teste de atlas, encontro controlado e campanha. Uma mudança no navegador não comprova integração Unity.

## Preservação da arte do trio

- No campeão orc, na wyvern de pedra negra e no golem de espelho, partir dos atlas 2D. Preservar a mão corrompida e a lâmina, as nervuras e o ferrão, os reflexos e o contorno das placas. Modelagem procedural com luz por triângulos pertence à técnica externa para outros jogos.
- Quando o pedido é manter exatamente a sprite, congele cores, escala, silhueta e pixels das poses-chave. Use os atlas originais e as correções do jogo. Não redesenhe, reduza a paleta ou substitua partes. A oficina de redesenho v4 ficou rejeitada e separada do jogo.

## Trio de feras · animação quadro a quadro v9

Para editar ou exportar uma pose, consulte [pixel-art-creature-cels](../pixel-art-creature-cels/SKILL.md). Para direcionar a produção com Claude Opus e Codex, consulte [sprite-production-orchestration](../sprite-production-orchestration/SKILL.md) e `PROMPT-OPUS-ANIMACAO.md` na raiz. Crie as etiquetas após o último quadro. Confira início e fim de cada intervalo de 16 quadros ao reabrir o arquivo.

- Abra a marcha em `prototipo/fontes/trio-cels/*-1.aseprite`. Revise o contato, a compressão, a passagem e a extensão de cada perna. Preserve as massas rígidas, desenhe as dobras, botas e garras por fase e verifique a continuidade no quadril. Nunca estique o corpo por faixas para simular flexão. Confira a volta da pose 16 para a 1. Veja cinto, lâmina, placas, asa e cauda ampliados e em escala de jogo.
- Cada arquivo contém 8 etiquetas de 16 quadros na ordem L, SE, S, SO, O, NO, N e NE. A camada de referência fica oculta. Exporte as quatro camadas visíveis sem aparar, com células 160 × 160 e 16 colunas, para `prototipo/arte/trio-cels/{kind}-{row}.png`. Declare vistas espelhadas e poses reaproveitadas. A cadência da marcha segue a distância. Repetir uma pose num vídeo a 32 fps pode ser necessário.
- Para reconstruir em uma cópia de trabalho, rode `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras --originais` e `aseprite -b --script-param "root=$((Get-Location).Path)" --script-param kind=0 --script-param row=1 --script prototipo/testes/cels-trio.lua`. Use 0 para orc, 1 para wyvern e 2 para golem. Omitir row regenera todas as ações e sobrescreve os editáveis. Preserve antes as alterações feitas no Aseprite. A oficina --articular é histórica.
- No mesmo simulador, substitua --originais por --fidelidade e depois por --cels. Compare as âncoras do catálogo, o número de poses, ilhas de pixels e bordas. Revise os 72 quadros de cada aproximação e confira o pé plantado na cena. Componentes conectados ainda podem ser resíduos. Preserve Library/TrioFeras/passo8 e prototipo/historico/trio-v8. Com as duas capturas disponíveis rode `node prototipo/testes/videos-trio.cjs` e `node prototipo/testes/piloto-protagonista.cjs --galeria-trio`.
- Preserve as reações de impacto e exposição e a prioridade dos ataques em curso. Verifique separadamente a sustentação do sopro (1,25 s), brasas e dano.
- Quando o fogo já fizer parte da imagem, separe o jato e as brasas antigas da boca apenas na composição de combate. Oriente da boca ao destino do disparo em coordenadas da câmera. Anime o núcleo, bordas e brasas pelo tempo da liberação mesmo quando a boca repete uma pose. Revise quadro a quadro as oito direções, incluindo o fim da chama. Procure resíduos da direção original, efeito preso no peito e pixels cobrindo o alvo.
- Confira o momento em que cada camada é desenhada. No protótipo `drawGround` roda depois dos atores. Os pilares precisam entrar antes do elenco inteiro, uma única vez. Compare silhueta do emissor e do alvo durante a recuperação. Inspecione os sete golpes nas oito direções. Registre o que é cena controlada, habilidades de catálogo, efeitos visuais, dano ou rotação real da IA. Preserve a distinção entre impacto comum e alvo exposto.
