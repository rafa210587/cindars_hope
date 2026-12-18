# Protótipo · Maestria divina

Escopo aprovado no chat de 17/12/2026 sobre a proposta em prototipo/evidencia/auditoria-grimorio.md e as seis duplas descritas no chat. Só prototipo/, sem Unity. Preservar edição existente em grimorio-efeitos.js e demais alterações locais.

1. grimorio.js, grimorio-dados.js e aventura.js. Manter IDs, 4 atalhos e uma suprema. Ativas I/II/III com ganho funcional e visual, passivas inalteradas. check/buy cobram ponto e 40/100 usos acumulados (S24/O24 3/8). Contar efeitos úteis do herói uma vez por ativação, guardar contadores simples por ID em adv e crédito de ações pendentes, manter no respec e respeitar patentes antigas. Eco e Ruptura preparados evoluem visualmente em 10/25. Aplicar ajustes da auditoria nas cinco árvores e teto de 75% sobre devolução da conjuração.
2. grimorio.js e aventura.js. Duplas equipadas M20→M18, D01→D21, C23→C20, M16→M05, M11→M05 e M15→M06 com consumo único, janela limitada, validação de andar e equipamento. Controle respeita resistência. Expor estado ao HUD.
3. grimorio-painel.js, HTML/CSS, HUD e prévias. Exibir progresso, custos, combos e patente III. Compartilhar efeitos entre jogo e prévia. Usar originais Vaalara/Deuses, aparição breve atrás do herói ao máximo nas 17 ativas nomeadas e 2 preparadas, respeitar projeção e leitura do chão.
4. testes/*.cjs e evidencia/. Testar com node --test compras nos limites, repetição, persistência, combos, economia, catálogo e regressões. Validar visualmente navegador na prévia e campanha. Registrar limitações e evidências. Sem alteração de outras campanhas ou do gerador da caverna.

## Resultado no protótipo

Implementação e testes locais concluídos em 17/12/2026. Avaliação humana da arte e do ritmo durante a campanha pendente. Sem promoção ou alteração da Unity.

- Fontes visuais em Vaalara / Voltando ao Começo / Deuses. Consultadas as duas composições de Alihana, Senya e Nyx, Anya e Nymirianos, Kanthor e Kaand, Thandra e Telisandra e Thoren. O desenho original em aparicoes-vaalara.js usa bustos verticais, anéis alinhados ao piso 2:1, altura aproximada de 2,5 heróis, paletas por figura e dissipação em 910 ms. Tandra em D01/S08 usa a figura de Thandra. Patentes máximas de 17 técnicas e 2 magias preparadas. [Prévia](../../prototipo/evidencia/aparicoes-divinas.webp) e [câmera da campanha](../../prototipo/evidencia/senya-patente-iii.png).
- Último Fôlego também usa 3/8 por ser limitado por expedição. Companheiros mantêm evolução própria por XP. A prática fica em adv.grimPractice, com marcadores de crédito para pulsos, barreiras, bênçãos, trabalho e resgate. Ações rurais registram trabalho em aldeia.js, terreno-livre.js e ferramentas-rurais.js. Atalhos e ficha usam controles-campanha, app e grimorio-painel. [Sinergias](../../prototipo/evidencia/maestria-sinergias.png).
- 173 testes passaram em 13 suítes Node, incluindo maestria, combos-maestria, preparo-expedicao e grimorio. O teste de Kanthor verifica agora o erro de direção antes de virar para acertar o alvo. A devolução de M18 em três alvos molhados caiu de 20 para 9 de mana para um custo de 12.
- Chromium via testes/navegador.cjs com PROTO_GRIMORIO=maestria e PROTO_SO_COMBATE=1 verificou 225 demonstrações, 23.392 quadros de arena e compra, recarga do save e ativação de M24 III. PROTO_APARICOES=1 com servidor local na porta 8785 verificou o catálogo, a prévia, os 135 quadros decodificáveis e a ativação de M18 na caverna. Controle físico pendente.
- Em testes/maestria-chefes.cjs a arena usa guardiões da semente 713, parados por 2,3 s, com herói do nível do andar e atributo principal de 60% desse nível. Resultados de dano II → III abaixo. No andar 100 Mísseis Arcanos III consumiu 43% da vida do chefe. Verificar numa luta móvel antes de mudar os PV. A amostra não mede tempo para chegar à maestria nem chance de vitória.

| Andar | PV | Ruptura de Kaand | Flecha Solar | Mísseis Arcanos |
|---|---:|---:|---:|---:|
| 10 | 185 | 45 → 57 | 26 → 32 | 40 → 50 |
| 50 | 909 | 177 → 216 | 95 → 116 | 200 → 245 |
| 100 | 1814 | 414 → 504 | 218 → 266 | 645 → 785 |
