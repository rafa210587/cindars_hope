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
