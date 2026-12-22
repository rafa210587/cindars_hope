# Revisão da suíte principal do protótipo

## Quarta revisão — combate de aliados

As sete falhas da terceira revisão foram reproduzidas nos cinco arquivos de combate, com 46 aprovações em 53 testes. Seis cenários usavam postura quebrada para manter o inimigo parado. Essa condição sinaliza uma oportunidade de golpe pesado. O alvo de treino agora usa uma pausa sem abertura de guarda. A sétima falha media dano antes do impacto da varinha.

Os [cenários de combate de aliados](../../testes/SIMULACOES.md#combate-de-aliados) mantiveram os mesmos totais na caverna antes e depois, com 1.312 decisões e 2.880 lançamentos bem-sucedidos. O novo simulador reúne dois casos da suíte, preservando 360 ativações, recursos do herói, efeitos, prática, patente, recarga após carregar e compatibilidade das duplas anteriores. Ele também verifica o instante da próxima técnica após a recarga e o golpe pesado dos 30 aliados em postura inimiga quebrada.

A suíte completa registrou 2.118 aprovações em 2.118 testes, sem omissões. A última comparação da varinha foi conferida separadamente nos cinco arquivos, com 52 aprovações em 52 testes. Sem o bônus específico da varinha em uma execução isolada em memória, o teste falhou como esperado. O dano com foco e exposição caiu de 37 para 29. O jogo permaneceu intacto.

Encerramos a revisão em lote aqui. Os 115 registros a menos desde a primeira contagem incluem consolidações. A contagem não mede cobertura. A manutenção segue por comportamento alterado, preservando casos com verificações próprias.

## Terceira revisão — ruas e pedestres

Após a correção, `node prototipo/testes/auditar-vias-cidade.cjs` completou os 1.056 trajetos entre 33 destinos com chegada exata e 499.798 amostras de piso livres. A amostragem adicional aumenta o custo da navegação urbana. A auditoria completa levou cerca de 27 minutos nesta máquina, com outras execuções simultâneas durante parte do período. O custo por quadro no navegador não foi medido.

A auditoria original reproduziu a colisão da taverna ao Arquivo em (248, 308). A diagonal da malha cortava uma quina entre duas amostras. A navegação urbana agora consulta também os pontos médios dos intervalos. A regressão em `circulacao-ruas.test.cjs` mantém o ponto (247,557 × 307,876) bloqueado e verifica os dois sentidos com oito amostras por pixel do mundo.

Os três arquivos de circulação passaram em 27 de 27 casos antes e 19 de 19 depois. Os nove desvios de Renko passaram a usar `simular-desvios.cjs`, com os nove sentidos inversos adicionados. As 1.304 posições dos nove percursos originais coincidiram após descontar repetições consecutivas em repouso. O limite de 800 atualizações, o teste de piso, a velocidade e a chegada continuam valendo em cada percurso, inclusive durante as pausas. A espera por uma rua ocupada continua em teste separado. Os comandos estão em [Percursos urbanos e desvios](../../testes/SIMULACOES.md#percursos-urbanos-e-desvios).

A execução de `node --test --test-reporter=tap --test-concurrency=4 "prototipo/testes/*.test.cjs"` registrou 2.112 aprovações em 2.119 testes, sem omissões. Cinco arquivos de combate tiveram sete falhas. A repetição com a versão anterior de `mundo.js` disponível no carregador e a repetição normal deram as mesmas 46 aprovações e sete falhas em `auras27`, `escolas-aliados`, `grimorio`, `grupo-campanha` e `pares-campanha`. Essas validações permanecem ativas. A comparação se limita à navegação e aos percursos, sem nova medição global de cobertura.

## Segunda revisão — Mella e acesso aos quartos

Antes, o elenco passou em 25 de 26 casos e os percursos em 39 de 39. Depois, os três arquivos passaram em 35 de 35 casos, sem omissões. Para repetir, rode na raiz do projeto.

```sh
node prototipo/testes/simular-trajes.cjs
node prototipo/testes/simular-quartos.cjs
node --test prototipo/testes/elenco.test.cjs prototipo/testes/caminho-quartos.test.cjs prototipo/testes/percurso-noturno.test.cjs
node prototipo/testes/simular.cjs --sementes 192,441,713 --comparar prototipo/evidencia/simulacoes/referencia.json
node --test --test-reporter=tap --test-concurrency=4 "prototipo/testes/*.test.cjs"
```

A suíte completa passou em 2.127 de 2.127 casos, sem falhas, cancelamentos ou omissões. Os nove perfis nas três sementes produziram 27 resultados idênticos antes e depois. A comparação detalhada abaixo mede as rotas afetadas. Não houve nova medição global de cobertura V8 nesta etapa.

O teste anterior confundia a manga do traje original de Mella com um acessório civil. A armadura continua exigindo a ausência de painel e desenho próprio do braço. Ao voltar ao traje original, Mella recupera a manga e o remendo nas posições do braço. Gruta continua sem desenho próprio no braço. Foram verificadas 4.800 poses de marcha com espada e 16 trocas com retorno. O jogo e os desenhos não precisaram mudar.

Os 31 registros de `caminho-quartos.test.cjs` passaram a executar como um cenário compartilhado, com diagnóstico por morador. Os oito testes de percurso noturno foram mantidos. No dia 1 às 3h, os trajetos dos 30 moradores coincidiram com os anteriores. A comparação local das chamadas diretas dos dois cenários preservou as entradas, respostas e repetições anteriores.

| Verificação | Antes | Depois |
| --- | ---: | ---: |
| Colisão no piso público | 148.962 | 148.962 |
| Passagem individual | 99.841 | 99.841 |
| Rota individual, incluindo a recusa de Renko na pousada | 31 | 31 |
| Rota pública | 108 | 150 |

As 42 tentativas extras cobrem ida e volta em outras 21 portas privadas. A auditoria externa `node prototipo/testes/auditar-vias-cidade.cjs` já indicava travessia de sólido em (248, 308) entre a taverna e o Arquivo antes da consolidação. Essa pendência é independente dos quartos.

## Primeira revisão — histórico

Base local em `845e6786` com alterações em paralelo. Node 24.21.0. Escopo de 303 arquivos `prototipo/testes/*.test.cjs`. A contagem inclui cenários de integração e casos gerados a partir dos dados do jogo. A revisão combinou inventário dos títulos executados, análise estrutural das declarações e inspeção dos candidatos semelhantes. Nenhum corpo inteiro de teste era uma cópia literal pela comparação estrutural. A repetição estava principalmente nas preparações e nas verificações por item.

## Verificação equivalente que permanece

| Arquivo em prototipo/testes | Antes | Depois | Evidência |
|---|---:|---:|---|
| historias-vaalara.test.cjs | 164 | 104 | Os 60 caminhos de primeira escolha continuam cobrindo 120 finais, com dois antecedentes por final. A primeira conversa gera uma gravação. Cada resposta carrega uma cópia isolada e pode gravar sem alterar as demais. |
| apoios-cidade.test.cjs | 20 | 4 | A matriz executa diretamente as verificações dos 16 atores, contagem de amostras por tipo, coordenadas da figura 11 e ausência de itens a revisar. A suíte chama o mesmo cenário. |
| lotes-iso.test.cjs | 44 | 44 | Onze lotes compartilham o simulador de gestos. A pose de soltura é calculada uma vez por ação. Cada diagonal, etapa, variante sentada e fase aplicável continua verificada. |
| distribuicao-descobertas.test.cjs | 3 | 3 | A matriz de atalhos ganhou uma semente fixa que obriga o gerador a procurar outra posição para uma parede. |
| Outros 299 arquivos | 2.002 | 2.002 | Mesma lista de nomes executados. Casos de fronteira e reproduções de falhas foram mantidos. |
| Total | 2.233 | 2.157 | 76 registros de teste a menos. |

Os três arquivos consolidados passaram em execução isolada com a mesma cópia dos scripts do jogo. Antes eram 228 aprovações e depois 152. O V8 registrou as mesmas 922 funções executadas e a mesma união de intervalos de código executado nos 153 scripts do jogo observados. Em `estado.js` um intervalo foi reportado em duas partes contíguas. Essa medida complementa as verificações de comportamento.

- Histórias mantiveram as 740 recargas e os mesmos 516 registros distintos de comando, dia, ouro, interlocutor, histórias e amizade observados pelo rastreamento local. As gravações caíram de 740 para 620. As ações terminais tiveram as mesmas contagens em cada final.
- A saída da matriz de 1.456 componentes ficou idêntica. O simulador passou a exigir também IDs distintos e presença da figura 11.
- A auditoria dos 178 personagens não encontrou colisões entre ações selecionáveis. O rastreamento de lotes manteve 109.993 consultas de índice e os mesmos 92.860 pares distintos de entrada e resultado. Foram eliminadas 363 consultas repetidas de duração e 363 de sequência.
- No simulador de memória, a agenda com lembrança deve marcar `reserved: true`. O cenário anterior falhava porque esperava ausência da marca. A comparação continua exigindo mudança de intenção, preservação dos demais campos e retorno à rotina original após o prazo. Passaram as dez histórias e cinco sementes.
- Três falhas introduzidas apenas em cópias temporárias foram detectadas. Os casos foram uma amostra a menos na figura 11, a perda do contato na quarta etapa do lote 39 e um crédito indevido no caminho `ford_date`.

## Reprodução

Na raiz do repositório, comece pelos simuladores. Compare a mesma versão do jogo e as mesmas entradas. O relatório de escolhas é um inventário. A confirmação dos finais e das recargas fica em `historias-vaalara.test.cjs`.

```powershell
node prototipo/testes/simular.cjs --sementes 192,441,713 --comparar prototipo/evidencia/simulacoes/referencia.json
node prototipo/testes/matriz-colisoes-cidade.cjs
node prototipo/testes/auditar-escolhas.cjs
node prototipo/testes/simular-memoria.cjs
node prototipo/testes/auditar-gestos.cjs --strict
node prototipo/testes/simular-gestos-lotes.cjs
node prototipo/testes/auditar-articulados.cjs
```

Para a comparação de cobertura desta revisão, a suíte principal foi executada antes e depois em diretórios separados.

```powershell
$anterior = $env:NODE_V8_COVERAGE
try {
    $env:NODE_V8_COVERAGE = Join-Path $PWD ("Library/cobertura-" + [guid]::NewGuid())
    node --test --test-reporter=tap --test-concurrency=4 "prototipo/testes/*.test.cjs"
} finally {
    $env:NODE_V8_COVERAGE = $anterior
}
```

## Limites da medição global

Os 27 resultados dos nove perfis nas três sementes foram idênticos. A suíte completa passou em 2.233 de 2.233 casos antes e 2.156 de 2.157 depois, sem omissões. A falha de `elenco.test.cjs` foi reproduzida isoladamente. A linha 106 espera `native.armArt` nulo para Mella e Gruta. A implementação observada de Mella fornece uma função nas três direções frontais. O teste e o desenho permanecem intactos nesta revisão.

A árvore de trabalho estava compartilhada. `grupo-campanha.js` apareceu com dois tamanhos na primeira coleta. A comparação dos três arquivos alterados usou uma cópia fixa para evitar essa interferência. Os totais globais de cobertura não constituem uma comparação isolada.

Na comparação das duas suítes completas, somente a execução aleatória de `combate-animado.test.cjs` havia passado pelo desvio em `piso-caverna.js` na linha 410 da primeira coleta. Depois da segunda coleta, a simulação com mundo 249778665, andar 11 e planta 53350347 reproduziu a rejeição da primeira posição da parede. O cenário existente agora verifica a posição alternativa (1284, 552), o destino, a visibilidade e a persistência. O arquivo `distribuicao-descobertas.test.cjs` passou nos três casos antes e depois dessa ampliação. O V8 confirmou a execução do desvio no intervalo 19990–19999.

Com essa execução complementar, todos os intervalos executados inicialmente nos 220 scripts de tamanho comparável continuaram cobertos. A repetição da suíte inteira após a inclusão da semente e a correção da falha de Mella estão registradas na segunda revisão acima.
