# Ataques do trio · versão 6

A esquerda usa a v5 de intervalos, preservada em prototipo/historico/trio-v5. A direita usa as sprites dos atlas originais, com articulação por regiões e amostragem em pixels inteiros. A marcha permanece igual. As poses de combate intermediárias mudam, inclusive as de preparação que antes eram fixas.

## Reprodução na raiz

Use `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras` com uma opção por execução.

1. `--fluido` reproduz a referência v5. Foram reutilizadas as capturas originais v5 do mundo 713.
2. `--articular` gera 20 folhas. `--fidelidade` verifica as âncoras contra o catálogo e rejeita quadros de ataque vazios, nas bordas ou sem alteração na preparação ou recuperação.
3. `--articulado` grava a câmera do protótipo, piso 1, 960 × 560, recorte de 448 × 480. A wyvern usa cinco passos a menos de zoom nos dois lados.
4. `node prototipo/testes/videos-trio.cjs` compara as versões, espécie, ação, direção e fase ativa. `node prototipo/testes/piloto-protagonista.cjs --galeria-trio` abre vídeos e verifica salto para norte e velocidade 0,25×.

## Observações

542 âncoras idênticas, incluindo entrada, contato e fim dos ataques. A contagem v5 incluía outras poses agora articuladas. As folhas incluem ainda uma linha do orc sem ação própria no catálogo. O ensaio na câmera cobre só as sete ações mapeadas, 56 sequências em oito direções e 1.784 pares de quadros. Revisão visual de três momentos de cada sequência nas pranchas da galeria. As vistas incluem espelhamentos.

O corte do orc movimenta tronco, ombro e contrapeso. A corrupção recolhe a mão e recua o corpo. A wyvern flexiona pescoço e mandíbula, expande o peito e enrola a cauda. O golem arma o punho, comprime o tronco e fecha as placas no reflexo. O sopro embutido na sprite permanece oblíquo nos eixos cardeais. Partes da wyvern encobrem o alvo ao norte e os pilares do golpe do golem cobrem partes do corpo na recuperação. O controle da cena não mede dano, colisão ou decisões da IA. Nenhuma validação Unity.

Em PowerShell, `$env:PROTO_REVIEW13='bestia178'; node prototipo/testes/piloto-protagonista.cjs --galeria-bestia` verificou 149.888 quadros de 178 criaturas sem alertas de borda, vazio ou fase.
