# Identidades visuais de Vaalara

[Vídeo de 36,7 s](identidades-vaalara.mp4) com as 28 manifestações de patente III em pares, dez exemplos de buffs e doze técnicas hostis. As cenas são prévias sem áudio. Cada quadro do vídeo foi decodificado com FFmpeg.

## Direção de arte

- As 97 ativas combinam silhueta, paleta e movimento. Nas 55 passivas o sinal é curto e desaparece em 960 ms.
- [Dez divindades](gestos-divinos.png) surgem como figuras translúcidas na patente III. Kaand ergue blocos do chão, Nyx fecha as asas sobre a máscara e Thandra deixa folhas no rastro do lobo. A pose e o instante de contato dependem da técnica.
- [42 efeitos de estado](auras27.png) incluem 31 técnicas, três reações e oito estados de especialização. Mãos, tronco e pés ajudam a separar efeitos simultâneos. [Forja Viva na câmera de jogo](auras27-forja.png).
- [Poderes das criaturas](poderes-monstros.png) usam dez famílias visuais para 362 entradas de ação do catálogo. As 12 técnicas de escola aparecem em 32 espécies. A preparação antecipa o material do ataque.

## Verificação no protótipo web

O Chromium percorreu 9.624 quadros do grimório em oito direções, cobrindo as patentes das 152 habilidades. A inspeção visual por amostragem incluiu as cenas divinas e os painéis acima. Em um encontro controlado no andar 11, mundo 713, o piromante escolheu Bola de Fogo. Compare o [preparo](hostil-preparo.webp) com o [impacto](hostil-impacto.webp), quando os PV do herói caíram de 100 para 80. Esse encontro não mede o equilíbrio de uma campanha completa.

Para repetir a varredura, defina `PROTO_IDENTIDADES=1` e execute `node prototipo/testes/navegador.cjs` na raiz. Os modos `PROTO_APARICOES=gestos`, `PROTO_AURAS27=1`, `PROTO_HOSTIS=1` e `PROTO_HOSTIS=campanha` rodam separadamente.

A suíte geral registrou 1.647 aprovações e 14 falhas com ocorrências anteriores em agricultura-lunar, desfechos-ithryndor-r18, economia-vale, elites-r19 (2), fuga-corredor-r29 (2), inicio-r18 (2), mithril-ruinas, picareta-progressao, recuo-estalagem, servicos-dos-moradores e tentaculo-r31. Após ampliar a cobertura de assinaturas, a seleção focada passou em 152 de 152 testes.
