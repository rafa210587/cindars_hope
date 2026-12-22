# Revisão Fable · cidade

# Revisão independente: cidade e 24 interiores (protótipo browser)

Base: leitura estática de `mundo.js`, `mundo.test.cjs` e das três capturas. Não executei nada, e as capturas podem anteceder o código atual.

## 1. P1 — "Conversar", "Atendimento" e "Estação" não estão ancorados ao morador nem aos móveis
- **Observado:** `places.interior` usa cinco coordenadas fixas para os 24 imóveis. Em `interior-1280`, o rótulo "Conversar" aparece em corredor vazio; a única figura está junto à bancada inferior, a cerca de 270 px de mundo (raio de interação: 58). Os losangos de "Atendimento" (842,507) e "Estação" (1030,320) caem em piso vazio.
- **Reproduzir:** entrar no armazém de Renko, ir a (.47,.46) e pressionar E.
- **Aceite:** cada hotspot deriva de um prop ou morador do layout (`counter_*`, estação, posição do NPC) e some quando o alvo não existe. Teste: distância hotspot→alvo < 58 px nos 24.

## 2. P1 — Eixo de entrada e saída obstruído, sem porta desenhada
- **Observado:** em `interior-412`, duas bancadas, dois bancos e o morador se amontoam entre "Cômodos" (.49,.70) e "Voltar à rua" (.50,.86). O tapete de saída (`H*.84`) não aparece, e não há folha nem soleira de porta.
- **Hipótese:** o ponto inicial do teste (.5,.74) cai dentro do apoio de um móvel. `expectReachable` não exige início livre e aceita chegada a menos de 32 px sem checar `sameSideOfWalls`.
- **Reproduzir:** entrar e seguir em linha reta até "Voltar à rua".
- **Aceite:** faixa livre de pelo menos 60 px entre o ponto de entrada e a saída nos 24; porta visível; o teste afirma `collision(start)===true`.

## 3. P2 — Interiores sem identidade nem escala própria
- **Observado:** `interiorGeo` estica qualquer planta para os mesmos 1029×696 px; só os móveis encolhem (`16/width`), enquanto o jogador fica fixo em 52. Piso, parede e quatro janelas são idênticos em todos; um id desconhecido cai silenciosamente em `House_Inn`. O "armazém" mostra cama, poltrona, bancos e bancadas, sem prateleira, estoque ou balcão reconhecível.
- **Reproduzir:** comparar Renko, Prisão e Posto da guarda.
- **Aceite:** área proporcional ao `size`; cada casa tem pelo menos um prop exclusivo da sua função; id ausente lança erro. Renko mostra venda, estoque, copa e quarto.

## 4. P2 — Perspectiva incoerente
- **Observado:** as divisórias são faixas de 20 px com o mesmo sprite da parede de fundo e parecem cercas baixas; não há paredes laterais (borda escura à esquerda em `interior-1280`). Os móveis estão em ¾ sobre piso chapado.
- **Hipótese:** o morador desenhado sobre o tampo da bancada (`interior-412`) decorre de o apoio cobrir só 34% da base. Ele também aparenta ser menor que o jogador.
- **Reproduzir:** caminhar ao norte e ao sul de uma divisória e de um móvel alto.
- **Aceite:** divisória com face e altura de parede, laterais visíveis, morador na mesma escala do jogador e inteiramente atrás ou à frente do balcão.

## 5. P3 — Portas ambíguas na cidade
- **Observado:** pelas coordenadas, Dagna e Residência IV distam 44 px; Pousada e "Balcão da taverna", 45 px; Templo e Santuário, 52 px. Tudo abaixo do raio de 58, e `mark` oculta os losangos das portas.
- **Hipótese:** alguns pixels de posição trocam o alvo do E, e nem toda porta corresponde a uma fachada pintada distinta.
- **Reproduzir:** parar entre Dagna e Residência IV e observar a alternância do rótulo "Abrir ·".
- **Aceite:** nenhum par de alvos a menos de 60 px, ou desempate explícito. Cada porta fica sobre a sua fachada na keyart.

## Verificação que faltou
Ciclo completo por imóvel: `v:door` → `v:cross` → `v:leave`. O teste deve afirmar que o jogador volta a menos de 60 px da mesma `door:House_X`, em célula livre e com `village.door` coerente. Hoje os testes só partem de um ponto fixo dentro do interior; o retorno à rua não é coberto no material anexo.
