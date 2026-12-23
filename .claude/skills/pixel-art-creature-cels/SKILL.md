---
name: pixel-art-creature-cels
description: Produzir sprites de criaturas em pixel art quadro a quadro com Lua e Aseprite, preservar o desenho original e exportar folhas do trio de feras para o protótipo. Use para marcha, novos desenhos de ataque e reações.
---

# Desenhar uma ação por vez

Na raiz, consulte a skill isometric-creature-animation para a ficha da espécie e os comandos de simulação. Abra a sprite em uso, uma captura da câmera jogável e o arquivo de marcha aprovado. Registre ID, ação, direção, lado visível, escala, pé de apoio, ponto de contato e momento do evento. A v9 é a referência da marcha do trio. A aprovação não se estende a futuros desenhos de golpes.

## Reconstrução da marcha v9

1. Na cópia de trabalho rode `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras --originais`. O extrator `prototipo/testes/originais-trio.cjs` lê o catálogo antes do espelhamento. Inspecione `Library/TrioCels/{kind}-{row}.png`. Não use o vídeo comprimido como fonte.
2. Leia `prototipo/testes/cels-trio.lua`. A tabela kind associa 0 ao orc, 1 à wyvern e 2 ao golem. Row 0 é repouso, 1 marcha, 2 reação comum, 3 exposição, 4 a 6 ações. O golem termina em 5. Confira a ação real em `prototipo/testes/trio-feras.cjs`.
3. Em walk, use a pose com os dois apoios legíveis. O orc e o golem partem do repouso e a wyvern da marcha. Recorte por anatomia e preencha o fundo revelado nos ombros. Preserve rosto, volumes, arma, textura e luz. Mantenha a referência oculta. Separe perna distante, próxima, corpo e braços ou asas.
4. Em leg, marque contato, carga, passagem e extensão. Desenhe o segundo apoio em oposição de fase. Ajuste o avanço em tela pela direção, joelho e calcanhar por pose. Use rampas do material e stamp para diferenciar bota, garra e placa. Movimente blocos em pixels inteiros. Redesenhe sobreposições nas articulações. Esticar faixas do tronco, girar a sprite inteira ou aplicar filtros destrói o contorno.
5. Monte 16 exposições de 160 × 160 por direção. L, SE, S, SO, O, NO, N e NE formam as oito linhas. O gerador espelha SO, O e NO. Verifique assimetrias de arma e anatomia antes de reutilizar o espelho. O jogo usa deslocamento para escolher a fase. Ao revisar, veja também a passagem 16 → 1.
6. Exemplo de reconstrução em cópia descartável com Aseprite 1.3 no PATH. O script grava por cima do editável e da folha correspondentes. Omitir row reconstrói todas as ações daquela espécie.

```powershell
aseprite -b --script-param "root=$((Get-Location).Path)" --script-param kind=0 --script-param row=1 --script prototipo/testes/cels-trio.lua
```

## Novos golpes e reações

Em v9, action ainda desloca poses inteiras e separa parte da asa no sopro. Para evoluir, abra a sequência real, marque preparação, transferência, contato, continuidade e recuperação no tempo da simulação. Preserve as âncoras aprovadas. Desenhe os intervalos por membro em camadas. No orc acompanhe ombro, cotovelo, punho e fio da lâmina. Na wyvern confira mandíbula, boca, asas e ferrão. No golem mostre carga do punho e contrapeso das placas. Reação comum e exposição precisam de silhuetas distintas. Não altere dano, alcance ou decisão da IA para encaixar a arte.

Comece com uma direção legível e a mais ocluída. Confira a câmera do jogo antes de expandir. A quantidade de células do atlas não mede quantos desenhos foram feitos. Documente poses mantidas, recortes, espelhos e desenhos novos.

No piloto v10 do golpe do orc, braços refeitos com segmentos geométricos passaram na auditoria de pixels e foram reprovados na revisão visual. Funcionou manter as poses do catálogo e girar o braço pintado no ombro, com pernas fixas e revelação da arte original no vão do corte. Exemplo em `prototipo/evidencia/trio-feras-candidato-v10/fontes/golpe-orc.lua`. Para testar uma folha sem publicá-la, defina `TRIO_CANDIDATO` e use `--candidato` no simulador do trio.

## Exportar uma edição sem reconstruí-la

Salve a versão editada em outra pasta. Use o script desta skill a partir da raiz. O destino deve ser inédito. A exportação respeita o que está visível no arquivo e não modifica a fonte.

```powershell
aseprite -b --script-param "input=$((Resolve-Path prototipo/fontes/trio-cels/orc-1.aseprite).Path)" --script-param "output=$((Get-Location).Path)/Library/orc-1-candidato.png" --script .claude/skills/pixel-art-creature-cels/scripts/exportar.lua
```

Confira o candidato contra a versão anterior em escala nativa e ampliada sem suavização. A folha do jogo fica em `prototipo/arte/trio-cels/{kind}-{row}.png`. Só publique no escopo autorizado, mantendo fonte e folha correspondentes. Antes da entrega, valide o runtime, o simulador e a galeria conforme isometric-creature-animation. Para uma comparação posterior à v9, siga sprite-production-orchestration.
