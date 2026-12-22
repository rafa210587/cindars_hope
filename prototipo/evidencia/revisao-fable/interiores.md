# Revisão Fable · interiores

# Revisão independente: interiores (Renko, Carvalho Torto, Guardião, Estalagem)

Análise estática das quatro capturas e de `prototipo/mundo.js`; nada foi executado, e as capturas podem anteceder o código atual.

## 1. Escala varia por casa (P1)
- **Observado:** o Posto do Guardião (12×10) parece um salão tão vasto quanto a Estalagem (24×18), e as cadeiras da Estalagem têm cerca de metade da altura do jogador.
- **Evidência:** em `interiorGeo`, `X`/`Y` esticam toda planta ao mesmo envelope (`.67*W/width`, `.68*H/height`): cerca de 86×70 px/u no Guardião contra 43×39 na Estalagem, e anisotrópico. Os móveis usam `min(1.2,16/width)`, mas o jogador tem 52 px fixos.
- **Reproduzir:** entrar no Guardião e na Estalagem e comparar jogador e cadeira.
- **Aceite:** px/unidade único e isotrópico nas 24 casas; razão móvel/jogador constante; casa menor ocupa área menor.

## 2. Balcões, expositores e serviços com sprites errados (P1)
- **Observado:** o Armazém de Renko mostra quatro fogões com pia idênticos na loja; o marcador de balcão fica sob o da extrema direita. Na Estalagem, os dois balcões marcados também são fogões.
- **Evidência:** em `timber()`, `/display|counter|washstand/` devolve `kitchen_counter`. Nomes como `service_orlan_daily_dish`, `farm_registry` e `market_license` caem no fallback `crate`.
- **Reproduzir:** entrar em Renko e tentar distinguir balcão, expositor e cozinha sem passar o cursor.
- **Aceite:** sprites distintos para balcão, expositor e lavatório; teste falha se um prop com ação resolver para `crate`.

## 3. Enquadramento de entrada corta a planta (P2)
- **Observado:** nas quatro capturas o piso termina em y≈607 e segue uma faixa vazia até ≈745. Os cômodos do norte ficam fora do quadro (nenhuma cama aparece) e não se veem paredes laterais. O painel do nome cobre móveis do canto noroeste e o rótulo “Voltar à rua” cobre o jogador.
- **Evidência:** `cameraFor` limita a câmera a `0..W`/`0..H`, não ao envelope do interior (.15–.85, .18–.89). Em `mark`, o rótulo fica 47–66 px acima do ponto de saída, onde o jogador nasce.
- **Reproduzir:** entrar em qualquer casa a 1280×800 sem se mover.
- **Aceite:** câmera limitada ao envelope com parede visível; sem faixa morta; rótulo e HUD sem cobrir jogador ou móveis.

## 4. Móveis em grade uniforme, sem conjuntos funcionais (P2)
- **Observado:** as peças da fileira sul caem nas mesmas quatro colunas (x≈80/455/825/1195) em Renko, Carvalho Torto e Estalagem. No Carvalho Torto, a “mesa de 4 lugares” tem as cadeiras espalhadas pelos 18u. Renko aparece no tapete do eixo de entrada, longe do balcão.
- **Hipótese:** as posições em `InterioresMundo` (não anexado) vêm de distribuição automática. O deslocamento `px+=78` junto à porta não verifica sobreposição.
- **Reproduzir:** entrar no Carvalho Torto e procurar a mesa de refeição com suas cadeiras.
- **Aceite:** cadeiras a até 1u da mesa; atendente atrás do balcão; eixo porta→atendimento livre.

## 5. Cômodos privados lacrados sem porta nem explicação (P3)
- **Hipótese (pelo código):** `partition(...,restricted)` gera parede contínua, `collision` nega o cômodo e `interiorSpots` não cria ponto para ele. O quarto vira uma caixa sem porta, e como `HabitantesAnimados.interior` recebe a mesma colisão, o morador talvez nunca chegue à cama.
- **Reproduzir:** em Renko, caminhar ao norte e clicar dentro do quarto.
- **Aceite:** porta visível e fechada, com mensagem ao interagir (S01 exige explicação nas celas); morador alcança a própria cama.

## Verificação que faltou
Uma captura da metade norte de cada interior, na mesma escala, com contagem de camas por casa (S01: 23 pessoais + 2 de hóspedes). Os testes de navegação provam alcance por ponto de colisão, mas nenhuma evidência mostra quartos, camas ou as portas internas com o corpo do jogador nelas.
