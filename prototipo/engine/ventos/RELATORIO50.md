# Vaalara · Estúdio 50 | 17 de dezembro de 2026

**Reconstrução parcial do protótipo web de Cindar’s Hope.** A versão 50 identifica a rodada de trabalho. A meta de equivalência integral continua aberta. Nenhuma sessão foi migrada.

## Quatro provas

| Prova | Resultado | Evidência e limite |
|---|---|---|
| 1. Partir de um projeto vazio e reconstruir 100% de Cindar | Parcial | 571 operações nos controles e 59 arquivos de arte. A campanha chega aos três desfechos. A composição do mundo, a mecânica e parte da autoria dependem de adaptações. |
| 2. Exportar e executar de forma independente | Passou | Os dois jogos HTML abrem localmente. Após a reabertura dos projetos no editor vazio, os HTML foram reproduzidos byte a byte. Não carregam scripts do protótipo. |
| 3. Igualar visual, regras e saves | Reprovada | Compare Fazenda, Cidade e Caverna na galeria. O formato de gravação é próprio do Estúdio. Não há conversão certificada de partidas do protótipo. |
| 4. Criar outro RPG com regra nova | Passou | Orla de Cristal usa 169 operações e quatro fluxos. Uma função guarda a nota numa lista. Após três passos um evento consome a nota e altera o estado da luz. A torre verifica esse estado. Também foram exercitados magia, recarga, combate e retomada. |

O teste de autoria automatizou cliques, seleções, preenchimento de campos, colagem de tabelas e escolha de arquivos em Chrome. Os dois projetos começaram em Jogo livre com o modelo vazio. As operações estão em autoria.json em cada pasta. Não houve importação inicial de projeto pronto. Houve programação auxiliar para ler catálogos do protótipo, montar as tabelas, planejar posições, recortar artes e operar os controles. Assim, a prova demonstra que o editor aceita esses dados e publica o jogo. A preparação inteira por um usuário sem programação segue sem demonstração. Os arquivos JSON de autoria são registros de teste, não saves.

## O que entrou na engine

- **46 primeiro** — blocos30.js. Funções, listas, sinais, eventos agendados por passo, estados, proteção de execução e reprodução determinística.
- **31–35** — regioes50.js, vista.js, paisagem.js, ambiente50.js, casas30.js, fisica30.js e atlas50.js. Mapas livres, travessias, câmera com escala constante, terrenos, construções, interiores, calendário, clima, iluminação e recortes de imagens.
- **36–40** — artes30.js, pose50.js, imagens50.js, rotinas50.js e vida50.js. Esqueletos, clipes, camadas, folhas, retratos, percursos, relações, escolhas e missões.
- **41–45** — rpg50.js, vida50.js, coleta50.js e profundezas50.js. Arena, talentos, profissões, equipamentos, comércio, fazenda e expedições com andares persistentes.
- **47–49** — telas30.js, painel20.js, efeitos50.js, diagnostico50.js e rotas.js. Interfaces, câmera, sequências, áudio, simulação, espaços de gravação e retomada.
- **50** — editor.js, motor.js, jogar.js, publicar.cjs, distribuir50.cjs e provas50/. Projetos, empacotamento, testes e comparação. O código e os testes ficam em prototipo/engine/ventos no repositório.

## Conteúdo e diferenças observadas

Quatro mapas, 27 construções, 31 rotinas, 33 pessoas na tabela social, 374 falas e 793 escolhas. Os catálogos incluem 364 itens, 28 lojas, 62 receitas, 178 tipos de inimigo, 45 habilidades, 12 cultivos e quatro tipos de animais. As contagens incluem registros auxiliares. Não representam uma porcentagem de fidelidade.

1. O exterior da referência web tem ruas e fachadas vistas de frente. A reconstrução segue a diretriz isométrica do projeto. Para igualar a captura ao pé da letra seria necessário resolver essa diferença de direção visual. Faltam fachadas específicas, decoração, ocupação do terreno e plantas internas fiéis. A travessia observada em algumas portas não certifica cada acesso e oclusão.
2. As folhas e retratos reaproveitam artes do jogo. As rotinas, as condições das falas, as animações, os horários e as relações têm menos variações. Os eventos narrativos ainda não reproduzem todas as ramificações.
3. A luta em tempo real acontece em arena. A caverna usa ações táticas. Faltam os mesmos encontros em movimento, fases de chefes, efeitos e comportamento de cada habilidade. O equilíbrio de atributos e recuperação é específico da adaptação.
4. A mochila reúne duas fontes de itens. Unificar as transações, o equipamento individual, os animais, a produção e os preços ainda é necessário para reproduzir a economia do jogo.
5. As telas, controles, sons e gravações são próprios desta edição. Importar a partida de exemplo demonstra continuidade dentro do Estúdio. Para equivalência ainda faltam conversão dos saves antigos e comparação das mesmas ações e resultados no original.

## Validação reproduzível

A suíte Node do README cobre a engine e sistemas relacionados. Para repetir a campanha exportada a partir desta pasta em PowerShell, defina caminhos de saída novos.

```powershell
$env:CINDAR50_JSON = (Resolve-Path provas50/cindar50.json).Path
$env:GRAVACAO50 = Join-Path $env:TEMP ("escolha-" + [guid]::NewGuid() + ".json")
node --test referencia50.test.cjs
```

O teste navegou por comandos do motor. Concluiu 69 tarefas em 132 dias, percorreu 101 andares com 21 guardiões e 21 capítulos, e verificou 11.281 comandos por final com igualdade de estado após replay. Chrome recebeu a gravação anterior à escolha e confirmou os três finais. A campanha completa foi percorrida no motor. No navegador foram testados trechos, importação e desfechos.

O roteiro de navegador.cjs recebe o HTML local e um modo. Use cindar50 e orla50 no editor vazio, depois reabrir50. No jogo de Cindar use jogo50, prova50 e finais50 com escolha.json no mesmo diretório. Em Orla use liberdade50. original50 registra a referência separadamente. galeria50 verifica os vínculos e imagens. As capturas estão em Cenas na distribuição e evidencia no código.

O lançador de Windows incorpora o HTML e usa Chrome ou Edge. A conferência do recurso incorporado não testa a abertura da janela do executável.

Unity validation: NOT RUN
Reason: escopo exclusivo do Estúdio web
Command attempted: nenhum
Residual risk: Unity compile not validated locally

Resultado desta execução em 17/12/2026 — 317 testes aprovados, sem falhas ou testes ignorados na suíte Node. O comando de campanha com o projeto exportado passou nos três testes. Chrome confirmou jogo50, prova50, liberdade50, reabrir50 e finais50.
