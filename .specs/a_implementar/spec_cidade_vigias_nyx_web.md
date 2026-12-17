# Cindar’s Hope • muralhas e acessos da cidade web

Escopo aprovado pelo jogador em 16/12/2026. Base 0ce128e7. Implementação em prototipo. Referências em referencias/cidade.webp e capturas da sessão.

## Contratos e execução

1. Em muralhas-cidade.js, mobiliario-vaalara.js, bairro-oeste.js e portas-cidade.js, manter o embasamento de pedra e construir o topo de madeira seguindo cada segmento e poste. Conservar portões, ruínas antigas, profundidade por trecho e polígonos transitáveis.
2. Em aguas-cidade.js, romper o tablado da ponte do rio junto à cabeceira oeste. Integrar blocos de desabamento, vigas partidas e água visível. A ponte das ruínas permanece inteira.
3. Em vigias-cidade.js e mundo.js, instalar dois sentinelas com apoio e profundidade por pés na mina norte e na ponte das ruínas. A interação próxima explica cada interdição. Bloquear passagem e atalho por clique na linha protegida e no desabamento, sem fechar as vias públicas, o acesso da fazenda ou a mina jogável.
4. Em detalhes-urbanos.js, mundo.js e aldeia.js, dar às tendas roxas estado fechado de dia e iluminação à noite. Usar o horário de Yael e o fluxo de loja existente. Exibir pista quando fechadas. Manter dia 21 e segredo de Maelor para as ofertas de Nyx, preços e inventário atuais. Sem novos dados persistentes.
5. Integrar scripts em index.html e cobrir em testes web. Validar colisão, alcance, horário, compra lunar, circulação comum e renderização em Chromium. Comparar dia e noite. Registrar evidências e limites antes de integrar localmente. Aceite estético final pelo jogador.

## Verificação web em 16/12/2026

Implementado e validado no protótipo. Aceite visual do jogador pendente. Sem promoção de build Unity.

- node --test --test-concurrency=3 "prototipo/testes/*.test.cjs" passou nos 1.376 casos. Log local em Library/testes-nyx.txt. A expectativa anterior de passagem livre no centro da mina foi substituída por bloqueio e aproximação livre.
- PROTO_PASSEIOS=1 e PROTO_VIGIAS=1 com node prototipo/testes/navegador.cjs passaram no Chromium. Percurso de ida e volta nas duas pontes, escada, ferraria e curral. Retomada na entrada da mina, avisos e compra de uma raiz sombria por 25 moedas em perfil isolado com dia e segredo preparados. Capturas locais em prototipo/evidencia/cidade-nyx-*.png.
- Conferência humana sugerida a partir do portão sul. Seguir até a mina ao norte, pela rua do templo até a ponte vigiada e pelo mercado até a ponte partida. À direita da ferraria, seguir a viela até as tendas e comparar antes e depois das 20h. A banca lunar exige o dia 21 e o segredo de Maelor.
