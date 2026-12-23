# Simulações do protótipo e da Unity

## Campanhas longas e capacidade dos saves

O [painel de maturidade](../evidencia/MATURIDADE.md) registra as entradas e os resultados por rodada. Com os checkpoints das sementes 192, 441 e 713 em `Library/maturidade-web`, execute `node prototipo/testes/lab/validar-saves.cjs` para conferir a migração dos nove saves, incluindo todos os andares. Depois use `node prototipo/testes/navegador.cjs --saves-longos` para reproduzir no Chrome a gravação de cinco campanhas do dia 408, a recusa por falta de espaço e a nova tentativa no mesmo perfil temporário.

## Rotina de validação

### N6–N12 · recortes de vida social

Comece por `node prototipo/testes/lab/vida-social.cjs` para as respostas do elenco, sigilo, presença, decisões de Yael e Zrix, casamento de Sylveth e descoberta dos registros. Para festas e convites, rode `node prototipo/testes/lab/calendario-anual.cjs`. Para vínculos após o livro e os finais, rode `node prototipo/testes/lab/parceiros-desfecho.cjs`. Depois confira a interface com `node prototipo/testes/navegador.cjs --calendario-vinculos`. Consulte [entradas, resultados e limites da rodada 14](../../.specs/a_implementar/spec_n6_n12_vida_social_web.md). São cenários preparados, sem campanha contínua.

Para [reproduzir a revisão dos 2.233 testes](../evidencia/simulacoes/revisao-suite.md), use os cenários de colisão, escolhas, memória e gestos. A suíte consolidada mantém a execução desses casos de colisão e gestos através dos mesmos simuladores.

Siga a [regra do projeto](../../AGENTS.md#regra-obrigatória-de-testes-por-simulador) sempre que testar comportamento. Comece pelo cenário mais curto que possa falhar se a regra estiver errada.

| Momento | Cenário | O que conferir |
|---|---|---|
| Alteração no protótipo | Simulador específico desta página ou [perfil curto](#simulador-de-campanhas-e-temporadas) | Resultado esperado com perfil, semente e duração fixos |
| Alteração na Unity | [Academia](#academia-e-reprodução-na-unity) ou [controles em PlayMode](#jogadores-pelos-controles-na-unity) | XML do cenário e estado final observado na Unity |
| Integração | Fluxo completo entre os sistemas alterados | Por exemplo, comprar minério, fabricar, equipar e conferir a instância e o saldo |
| Preparação de versão | Repetir os fluxos relevantes em várias sementes pareadas | Comparar com a referência e separar falha técnica, derrota e mudança de comportamento |

Registre o comando, a versão, as entradas, o resultado esperado, o observado e o caminho da evidência. Se o cenário faltar, amplie o simulador. Se houver bloqueio técnico, documente a tentativa e mantenha a validação pendente. Preserve as referências originais. Use testes focados para riscos específicos e playtest humano para avaliar clareza, ritmo e diversão.

A etapa 1 do Game Lab terminou. A retomada autorizada cobre as campanhas do protótipo web da rodada 15. A Unity e o aprendizado adaptativo seguem com as campanhas pausadas. Use a academia e os cenários curtos na rotina. Consulte os [limites medidos](../evidencia/game-lab/unity/academia/mundos.txt) antes de interpretar uma vitória isolada como progresso na campanha.

## Lembranças entre moradores

Execute `node prototipo/testes/simular-memoria.cjs`. No dia 65, com Água e Memória integradas, o cenário seleciona cada dupla pela agenda real, simula presença e ausência do jogador e compara as três saídas. Nos três dias seguintes à cena, quem a testemunhou pode conversar com o primeiro morador. A partir do quarto dia, o reencontro segue a resposta salva ou a iniciativa da dupla. O segundo morador comenta o ocorrido na rotina de trabalho por três dias. A agenda e as interações usam o jogo. O dia, os itens e os marcos da campanha são entradas controladas.

Passaram as 30 rotas de dez duplas, incluindo recarga, bloqueio com fragmento na mochila, presença, decisão anterior, confiança ou respeito, vestígio e vínculo descoberto. O Livro-Razão condiciona Tovin e Mara, Alaric e Velorin, Mara e Thalindra. Yael e Maelor se encontram à noite com tempo favorável. A Vida encerra as nove histórias dessa fase. Só após integrar a Vida e concluir a missão correspondente Thalindra pode conversar com Nymirian no arquivo.

Na segunda rodada, as agendas sem intervenção das sementes 17, 108, 257, 512 e 863 produziram inicialmente 12, 11, 10, 11 e 12 cenas nos 28 dias. Com a mesma entrada, após aproveitar lacunas dos dias regulares, as cinco tiveram as 18 cenas possíveis. Nos 28 dias seguintes, a Vida foi ativada pelo cenário e a última dupla teve os dois encontros em todas as sementes. A agenda ter realizado a cena não garante que o jogador a tenha presenciado.

Para repetir a conversa com Corvus ou Thalindra a 412 × 780, rode `node prototipo/testes/navegador.cjs --memoria-moradores --templo` ou `node prototipo/testes/navegador.cjs --memoria-moradores --arquivo`. Cada cenário prepara os marcos, caminha até o encontro, confirma a presença do jogador e verifica a resposta dada no dia seguinte. Capturas em `Library/memoria-templo.png` e `Library/memoria-arquivo.png`.

Em `node prototipo/testes/navegador.cjs --memoria-moradores`, o personagem caminhou até Brumdar na ferraria, ouviu a conversa com Dagna e voltou no dia seguinte para sugerir que o nome dela fosse gravado. Captura em `Library/memoria-forja.png` a 412 × 780. O cenário `--encontros` também verificou proximidade, recarga e vestígio na banca.

## Acordos da Água nos atos seguintes

Execute `node prototipo/testes/simular-pedidos-agua.cjs`. A partir de cada uma das nove entregas do dia 33, a semente 17 e os marcos de missão fornecidos pelo cenário abriram a primeira rodada no dia 45 e a disputa no dia 74. Cada disputa seguiu quatro caminhos até a Litania, incluindo deixar a decisão anterior em vigor. As 36 sequências passaram. O cenário confere o dia da reposição, a duração de sete dias, o destino de cada lote, a integridade das escolhas ao recarregar e a ausência de pagamento na renegociação. Os atos são entradas controladas. A agenda, as lojas e as falas usam o jogo.

Com as três entregas coexistindo, as sementes 17, 108, 257, 512 e 863 tiveram as três disputas em 28 dias desde o dia 66 mesmo sem a cena de Prata. Nenhuma rodada surgiu nos 28 dias simulados depois da escolha final. As ofertas valem por uma semana a partir da manhã seguinte ao encontro ou à assinatura. Uma nova rodada substitui a anterior, sem somar lotes. A margem direta da renegociação é zero. O desconto local continua limitado ao primeiro pão diário, sujeito ao teto de revenda.

Em `node prototipo/testes/navegador.cjs --pedidos-agua`, Renko divide a primeira carga e o jogador escolhe priorizar Mella depois da disputa. Os dois destinos ficam registrados. Captura em `Library/agua-acordo.png` a 412 × 780. A suíte de encontros percorreu 183 variantes cadastradas, das quais 27 são destas rodadas. Cada dupla tem no máximo uma cena por rodada.

## Pedidos e comércio da Água

Execute `node prototipo/testes/simular-pedidos-agua.cjs` na raiz. Dia 33, semente 17, tempo aberto, primeiro com o fragmento na mochila e depois integrado. O cenário usa a agenda, os diálogos, as lojas e o diário do jogo. Os nove caminhos passaram. Foram verificados bloqueio antes da integração, limite da Memória, adiamento, custos, vínculo do solicitante, recarga, pagamento único, compra, limite de revenda, retorno pela outra pessoa, reposição e expiração. A entrada em cada loja é preparada pelo cenário. Em `node prototipo/testes/navegador.cjs --pedidos-agua` o herói caminha até Renko e divide a remessa em 412 × 780.

Cada pedido consome 4 madeiras, 6 pedras ou 1 trigo conforme o solicitante. Cada conjunto vale 12 pelo preço-base. O frete segue a comissão de 12 da conta da farinha. Os lotes seguem as quantidades dos acordos da cidade.

| Escolha | Ouro por pedido único | Custo adicional | Margem sobre valor-base | Efeito durante 7 dias a partir da entrega |
|---|---:|---|---:|---|
| Prioridade local | 12 | Compra opcional de pão | 0 | +2 unidades e redução de 10% no primeiro pão do dia no balcão indicado |
| Frete | 24 | Nenhum | 12 | +2 unidades no balcão comercial |
| Divisão | 12 | 2 águas da mochila | 0 antes da água | +1 unidade em cada balcão |

Os três fretes juntos geram até 36 de margem única. O pão mantém o teto de revenda abaixo do preço pago. A comparação de 42 dias com `--perfis fazendeiro,comerciante,caotico --sementes 192` manteve os saldos de 1878, 3205 e 3157 sem adesão automática aos pedidos. A suíte ampliada teve 327 aprovações e a mesma falha anterior de navegação até a margem da caverna em `economia-vale.test.cjs`, com destino nulo em `mundo.js`.

## Bairros de Brasa e volta da Água

Rode `node prototipo/testes/simular-bairros-brasa.cjs`. Nos dias 30 e 38, o cenário procura horários permitidos para as três duplas, entra nos interiores e verifica presença, proximidade, escolhas, recarga e vestígios. Nos dias 24, 30 e 57 compara a Água carregada e integrada. A agenda de Brasa avança com as sementes 17, 108, 257, 512 e 863. A integração no dia 32 é uma entrada controlada. Nas cinco agendas ocorreram os seis encontros, com os festivais livres e sem antecipar a Água.

Para comparar a economia, execute `node prototipo/testes/simular.cjs --perfis fazendeiro,comerciante,caotico --sementes 192 --dias 42` com `--saida Library/brasa-bairros-antes.json` antes da mudança e `--comparar Library/brasa-bairros-antes.json` depois. Os três perfis terminaram sem erros e conservaram os saldos de 1878, 3205 e 3157, respectivamente.

Rode `node prototipo/testes/navegador.cjs --bairros-brasa` para obter as capturas em `Library/bairros-*.png`. Nove posições caminháveis verificadas a 900 × 610. Inspeção da câmera e dos mapas da cidade e da fazenda confirmou enfeites no eixo dos toldos e jatos apenas com Água integrada. Os interiores usam as prateleiras da parede frontal. A lembrança pessoal de Gruta tem prioridade sobre a jarra. As decorações usam as bases existentes, sem novas interações. O teste de posição não percorre todos os acessos por clique.

## Companheiros em combate

Para Sael e Gurd rode `node prototipo/testes/simular-movimentos-dupla.cjs` e `node prototipo/testes/simular-habilidades-dupla.cjs`. O primeiro percorre movimentos civis e equipados com Canvas simulado. O segundo confere efeitos, recargas e maestria nas oito direções. Veja os [encontros na câmera, entradas e limites](../historico/npcs/duelo-elenco/README.md).

## Marcha dos personagens articulados

Execute `node prototipo/testes/auditar-articulados.cjs` na raiz. O cenário determinístico percorre oito rumos e 20 fases de caminhada por perfil, incluindo a passagem 19 → 0. O protagonista aparece armado com broquel em `player` e de mãos livres com a espada inicial oculta em `civil`. Sael carrega a rede, Gurd usa a postura civil e Brumdar passa pela montagem do manequim. A camada traseira das mangas do protagonista, Sael e Gurd é conferida em todos os rumos. Veja os [vídeos dos ombros](../historico/npcs/ombros-elenco/README.md), a [câmera da ferraria](../evidencia/camera-articulados/README.md) e a [primeira comparação isolada](../evidencia/articulados/README.md).

Para conferir os ofícios no posto real, rode também `node --test prototipo/testes/habitantes.test.cjs prototipo/testes/brumdar-oficio.test.cjs`. O primeiro percorre a agenda de Brumdar e a geometria da ferraria. O segundo verifica as pegas nos oito rumos. Verifique a câmera separadamente, inclusive quando o balcão encobre os braços.

Cada resultado mostra o pior caso por métrica. `side` identifica o índice do membro na pose. Em `hand`, `elbow` e `foot`, `n` inicia o intervalo até o próximo quadro. `span` mede a diferença entre alcance máximo e mínimo do punho em relação ao ombro no mesmo rumo e lado. As unidades pertencem à grade de cada corpo. `sync` mede a correlação do deslocamento horizontal do punho relativo ao ombro com a posição do pé do mesmo lado, nos dois perfis, ao longo do ciclo. Valores próximos de −1 indicam contrabalanço. O cenário também verifica os dois segmentos de cada braço antes da projeção, as pistas dos pés nas diagonais e a correia do escudo.

Compare as mesmas entradas nas duas revisões. A saída é JSON e o processo falha se exceder as margens locais. Ajuste as margens de outro corpo a partir da arte e do movimento aprovados. Confira o vídeo para avaliar oclusões e recortes. O teste isolado não mede deslizamento no mapa nem valida ataques.

## Vaalara Game Lab

### Infraestrutura de experimentos e regressão

[Painel dos comportamentos](../evidencia/game-lab/infra/index.html) · [Busca de parâmetros](../evidencia/game-lab/infra/busca.json) · [Comparação de referência](../evidencia/game-lab/infra/regressao.json)

Os jogadores são agentes programados com regras e sorteios reproduzíveis. A classe determina equipamento e táticas. A personalidade regula risco. O comportamento opcional acrescenta um hábito com uma sequência de sorteios separada. Nenhum modelo é treinado. Para repetir o ensaio, use diretórios de saída novos na raiz do projeto com Node 24.

```powershell
node prototipo/testes/lab/index.cjs --classes mago --sementes 192 --referencia prototipo/evidencia/game-lab/cinco-mundos/relatorio.json --saida Library/padrao
foreach ($nome in 'iniciante','explorador','colecionador','improvisador') {
  node prototipo/testes/lab/index.cjs --classes mago --sementes 192 --comportamento $nome --saida "Library/perfil-$nome"
}
node prototipo/testes/lab/consolidar.cjs Library/painel-habitos Library/padrao Library/perfil-iniciante Library/perfil-explorador Library/perfil-colecionador Library/perfil-improvisador
node prototipo/testes/lab/busca.cjs prototipo/testes/lab/grade.json Library/ensaio-grade
```

| Hábito | Decisão | Medida no mundo 192 com mago equilibrado |
|---|---|---|
| Iniciante | Atrasar a defesa em 0,1 s em 15% das decisões sob ameaça | 1.081 atrasos |
| Explorador | Buscar descobertas opcionais | 60 interações |
| Colecionador | Continuar minerando além das metas | 77 golpes adicionais |
| Improvisador | Variar a meta de estoque de poções em uma unidade | 183 aumentos e 201 reduções de meta |

Explorador e colecionador tentam desvios em 70% das decisões de coleta na caverna. Tentativa, ganho de minério e compra efetiva são medidas diferentes. Os hábitos representam hipóteses. O nome de um perfil não garante que se comporte como um jogador humano. Em cada campanha, abra Jornada para conferir trechos entre marcos, dias, recuos e tempo de combate. O primeiro trecho inclui o preparo rural. Intervalos entre entregas podem incluir outras atividades.

O comparador verifica mundo, final, classe, perfil, comportamento, variante de munição e parâmetros. A opção `--referencia` seleciona apenas os pares pedidos. Para exigir igualdade dos conjuntos, use `node prototipo/testes/lab/regressao.cjs base.json atual.json` com relatórios completos. Ausências, duplicatas e finais incompletos falham. Como limites iniciais de investigação, o processo também falha com qualquer morte adicional ou aumento superior a 10% em dias, segundos de combate ou recuos. O JSON registra ainda os deltas de ouro, cultivo, poções e flechas.

Para um cenário isolado, acrescente `--ajustes '{"vida":105,"dano":95}'` a uma execução com `--classes`. O Lab permite de 80 a 120% em vida e dano de catálogo dos inimigos, experiência por inimigo (`xp`), ouro das missões (`premio`) e valor da semente de trigo (`trigo`). Os valores são arredondados antes das demais regras do jogo. Cada processo termina descartando os ajustes. O Lab recusa variações sem efeito após arredondamento.

A busca usa um plano JSON com até 64 campanhas, um controle de 100% em cada eixo e final protect. A métrica pode ser dia, segundosCombate, recuos, ouro ou diasCultivo. Vence o menor erro absoluto médio em relação ao alvo sem aumentar mortes em nenhum mundo. O desempate favorece a menor mudança. Se faltar uma campanha, a seleção é anulada. Para analisar lotes já executados nas subpastas dos percentuais em ordem de eixos, use `--analisar` com o mesmo plano antes de existir busca.json. A demonstração usa o dia 236 da referência para conferir se o controle é recuperado. Nenhum resultado altera o jogo.

### Academia e reprodução na Unity

A retomada local do protótipo não ativa campanhas automáticas. No workflow `vaalara-game-lab.yml`, a opção manual `academia` executa apenas os replays curtos em Windows com Unity 6000.5.7f1 e Direct3D 11. A opção `unity` executa remessas. A comparação de campanhas do protótipo fica condicionada à variável de repositório `VAALARA_CAMPANHAS` com valor `1`.

Execute na raiz do projeto com o editor fechado. Importe a [partida de referência](../evidencia/game-lab/unity/academia/) uma vez por sessão. Cada rodada inicia um processo independente e usa uma cópia temporária do save.

```powershell
$lab = './tools/unity/Invoke-GameLabAcademy.ps1'
& $lab -Sessao treino01 -Acao importar
& $lab -Sessao treino01 -Acao repetir -Exercicio combate
& $lab -Sessao treino01 -Acao repetir -Exercicio chefe
& $lab -Sessao treino01 -Acao treinar -Exercicio cerco
& $lab -Sessao treino01 -Acao treinar -Exercicio corredor
& $lab -Sessao treino01 -Acao treinar -Exercicio combate -Vezes 2
```

- `repetir` lê a sequência de teclas e confere cada quadro. Um replay fiel de uma derrota ou de um tempo esgotado é válido como reprodução. O campo `outcome` registra se o jogador venceu o exercício.
- `treinar` deixa o agente tomar novas decisões a partir do mesmo estado e exige que cumpra a meta. O resumo compara quadros, dano e abates com a referência. Compare tempos apenas entre tentativas que cumpriram a mesma meta. Não há atualização automática de regras.
- `capturar` inicia uma partida temporária, visita o primeiro andar, volta à fazenda e salva pelo menu. `gravar` carrega esse save para criar a primeira sequência de cada exercício. Resultados de derrota e tempo esgotado permanecem disponíveis mesmo quando a meta falha.

```powershell
& $lab -Sessao mundo02 -Acao capturar
& $lab -Sessao mundo02 -Acao gravar -Exercicio travessia
& $lab -Sessao mundo02 -Acao repetir -Exercicio travessia
```

Para verificar a reprodução de uma falha, capture outra sessão e use `-Quadros 10` ao gravar a travessia. A gravação deve falhar por tempo esgotado e salvar a tentativa. A repetição deve passar se reproduzir os dez quadros e o mesmo limite. A opção só vale ao gravar. Os treinos da sessão herdam o orçamento do exercício.

| Exercício | Meta dentro de 45 segundos simulados |
| --- | --- |
| `travessia` | Chegar vivo a pelo menos dez unidades da entrada usando a rota da saída |
| `combate` | Registrar ataque efetivo e morte de inimigo com o jogador vivo |
| `retirada` | Aguardar o primeiro dano, usar a saída do Atlas e chegar vivo à fazenda |
| `grupo` | Ter dois inimigos simultaneamente a até três unidades e registrar dois abates e ao menos um ataque com o jogador vivo |
| `cerco` | Detectar dois inimigos vivos a até três unidades, sem parede no caminho e separados por pelo menos 120° em relação ao jogador. Afastar-se pelo menos três unidades do ponto de cerco e permanecer vivo nessa distância sem ameaça próxima visível por meio segundo |
| `corredor` | Entrar a partir de uma área larga, percorrer pelo menos quatro células longitudinais com largura de uma a três células e sair vivo pela outra ponta em área larga |
| `chefe` | Acertar o chefe com a espada, sobreviver, zerar a vida dele e confirmar um único evento de derrota do chefe com o portão liberado |

O cerco e o corredor usam a geometria e as ameaças do primeiro andar. Em outros mundos o percurso pode acabar sem encontrar a situação exigida. Nesse caso o exercício não pontua. O [relatório dos encontros](../evidencia/game-lab/unity/academia/encontros.txt) inclui as falhas de diagnóstico. A importação usa `cerco.json`. A gravação `cerco-anterior.json` foi preservada para investigar a diferença na assinatura dos inimigos anterior à sincronização por ticks.

Para `chefe`, a academia carrega a cópia temporária e prepara o andar 15 perto do portão de saída. Essa montagem isolada não comprova a chegada ao andar pela campanha. O jogador usa as teclas normais, a arma do save e enfrenta também os inimigos próximos. A cena atual não associa o perfil de fases ao chefe. A referência mede os acertos da espada, o dano, a vida restante e o bloqueio do portão. O treino abaixo deve acusar derrota enquanto o jogador repetir o desempenho de referência. O replay dessa derrota pode passar.

```powershell
& $lab -Sessao treino01 -Acao treinar -Exercicio chefe
```

#### Expedição preparada

O oitavo exercício, `expedicao`, usa o mesmo chefe e exige a mesma vitória. O limite é de 180 segundos simulados para permitir uma luta prolongada. Os sete exercícios anteriores continuam com 45 segundos. A importação padrão inclui a partida original, a cópia preparada na fazenda e a sequência vitoriosa.

```powershell
& $lab -Sessao treino01 -Acao repetir -Exercicio expedicao
& $lab -Sessao treino01 -Acao treinar -Exercicio expedicao
```

Para refazer também a ida à loja, use outra sessão. A preparação passa pelo Atlas, atendimento de Brumdar, compra, volta à fazenda, inventário, livro de magias e salvamento pelo menu. O jogador usa a espada que já possui e busca proteção para o peito. O exercício verifica defesa, durabilidade, vida e magia preparada antes de salvar e após recarregar. O saldo e o estoque são conferidos no momento da transação.

```powershell
& $lab -Sessao compra01 -Acao importar -SemPreparo
& $lab -Sessao compra01 -Acao preparar
& $lab -Sessao compra01 -Acao gravar -Exercicio expedicao
& $lab -Sessao compra01 -Acao repetir -Exercicio expedicao
& $lab -Sessao compra01 -Acao treinar -Exercicio expedicao
```

O tempo de deslocamento e atendimento pode variar. A preparação produz `preparada.json` e sua assinatura sem substituir `partida.json`. O replay usa a mesma cópia preparada. A montagem isolada do andar 15 continua fora do percurso de campanha. Consulte os [resultados de expedição](../evidencia/game-lab/unity/academia/expedicao.txt).

As sessões ficam em `Library/GameLab/Academia/<sessão>`. O runner preserva os originais. XML, logs e comparações ficam em `_logs`. As teclas são uma máscara com bits de 0 a 9 para W, S, A, D, Shift esquerdo, Ctrl esquerdo, X, Espaço, G e E. O replay mantém a duração da carga de E até a soltura. Os comandos do Atlas de entrada, aproximação de combate e retorno pertencem ao roteiro fixo. A comparação por quadro cobre o trecho jogável na caverna. O retorno da retirada confere a cena e a vida final.

O save determina a semente e o mapa. Cada exercício sincroniza a fase da física antes de carregar a fazenda, fixa a fonte aleatória da Unity e restaura os parâmetros no fim. A comparação inclui vida, vigor, ouro, fome, arma, desgaste, ações, dano, modal e posições do jogador e dos inimigos vivos arredondadas a 0,001 unidade. Os inimigos são ordenados por instância e conferidos por assinatura com seus HP. Um desvio interrompe a aprovação e identifica o primeiro quadro diferente. Não há garantia de igualdade entre versões ou plataformas, nem de restauração de um quadro arbitrário de uma campanha antiga.

#### Mundos, forja e percurso contínuo

Para reproduzir o percurso de referência de `expedicaoFinal`, importe o pacote padrão em uma nova sessão. Os arquivos da fazenda inicial, da fazenda preparada e da gravação de expedição têm os mesmos hashes da sessão original.

```powershell
& $lab -Sessao referenciaPortao -Acao importar
& $lab -Sessao referenciaPortao -Acao percurso -Estilo espada
```

Cada `capturar` cria um mundo. Guarde a sessão em `Library/GameLab/Academia` para repetir a mesma partida. A comparação entre mundos usa o mesmo plano de compras e a mesma política de combate. A comparação de estratégias usa o mesmo save em cada mundo.

```powershell
$lab = './tools/unity/Invoke-GameLabAcademy.ps1'
& $lab -Sessao mundoA -Acao capturar
& $lab -Sessao mundoA -Acao preparar
& $lab -Sessao mundoA -Acao gravar -Exercicio expedicao
& $lab -Sessao mundoA -Acao treinar -Exercicio expedicao
& $lab -Sessao mundoA -Acao percurso
```

`percurso` começa na fazenda da cópia preparada, entra pelo Atlas e exige a sequência de andares 1 a 15 na mesma semente. Usa as escadas normais. A aprovação exige que o jogador sobreviva, acerte o chefe, confirme sua derrota e abra o portão. O limite de 9000 quadros de decisão por andar interrompe tentativas sem avanço. Os tempos de menus e ações auxiliares não entram nesse contador. Os logs indicam o último andar, vida e desgaste. A repetição de percurso é uma nova decisão autônoma, sem a comparação quadro a quadro da arena.

```powershell
& $lab -Sessao mundoA -Acao forjar
& $lab -Sessao mundoA -Acao estilo -Estilo forjado
& $lab -Sessao mundoA -Acao percurso -Estilo forjado
& $lab -Sessao mundoA -Acao estilo -Estilo lanceiro
& $lab -Sessao mundoA -Acao percurso -Estilo lanceiro
```

`forjar` verifica separadamente a compra de dois minérios no comércio de Ozzra, consumo na oficina, retirada da espada e preservação da arma equipada. Para levar a espada de reserva na expedição use `estilo` e depois `percurso` com `-Estilo forjado`. Use os mesmos comandos com `arqueiro`, `mago`, `adaga` ou `lanceiro`. Cada estilo prepara sua própria cópia uma vez por sessão. O jogador com arco carrega a espada inicial para quando as flechas acabarem.

O estilo `forjado` equipa a espada fabricada durante uma pausa segura depois do desgaste inicial e conserva a primeira para o portão. Confira a instância em `Academia backup`. A fabricação repõe uma arma do mesmo material. O campo `wear` mostra a durabilidade restante da arma em uso.

O estilo define equipamento e comandos. O título registrado em `class` vem dos pontos que o jogo reconhece na árvore de habilidades. O agente tenta investir os pontos disponíveis pela interface em momentos seguros. Colono continua sendo o título até que a distribuição alcance os critérios do jogo. Consulte as [tentativas por mundo](../evidencia/game-lab/unity/academia/mundos.txt).

Os pacotes [mundos01](../evidencia/game-lab/unity/academia/mundos01.zip) e [mundos02](../evidencia/game-lab/unity/academia/mundos02.zip) preservam as duas sementes adicionais, as cópias da fazenda, os equipamentos preparados e as gravações iniciais de tempo esgotado na arena. Os dois incluem `forjado`. O primeiro inclui também os outros quatro estilos. Use um nome novo ao extrair. O comando de treino compara a estratégia atual com a tentativa original.

```powershell
$nova = 'revisao01'
$pasta = "Library/GameLab/Academia/$nova"
if (Test-Path $pasta) { throw 'Escolha outra sessão.' }
Expand-Archive -LiteralPath prototipo/evidencia/game-lab/unity/academia/mundos01.zip -DestinationPath $pasta
& $lab -Sessao $nova -Acao treinar -Exercicio expedicao
& $lab -Sessao $nova -Acao percurso -Estilo arqueiro
```

### Jogadores pelos controles na Unity

O Game Lab silencia o áudio durante cada simulação PlayMode e restaura o volume anterior no encerramento. Isso inclui a campanha híbrida. O volume do Windows e as preferências do jogo ficam intactos.

Em Actions, marque `controles` para partidas curtas independentes. Para rodar localmente, escolha um cenário por processo no PowerShell.

```powershell
$caso = 'FollowMainStory'
$env:VAALARA_LAB_STORY = '0' # limita FollowMainStory à compra de materiais do Ato 1
$out = New-Item -ItemType Directory -Force Library/GameLab
$xml = Join-Path $out.FullName "$caso.xml"
$log = Join-Path $out.FullName "$caso.log"
$filtro = "CindarsHope.Tests.PlayMode.Composition.GameLabPlayerControlsTests.$caso"
& 'C:/Unity/6000.5.7f1/Editor/Unity.exe' -batchmode -force-d3d11 -projectPath $PWD.Path -runTests -testPlatform PlayMode -testFilter $filtro -testResults $xml -logFile $log | Out-Null
Select-String -LiteralPath $log -Pattern '^GameLab ' | ForEach-Object Line
$env:VAALARA_LAB_STORY = $null
./tools/unity/ScanUnityLogs.ps1 -Context Tests -ResultsPath $xml -LogFile $log
```

Cada cenário começa uma partida nova em diretório temporário. O agente usa o comando do título, o leitor de teclas e botões ativos da interface. Consulta estado interno, colisões e rotas do Atlas para decidir. O relógio, o dano, a agenda dos NPCs e a perda de equipamento continuam ativos. O teste não verifica percepção visual, mira pelo mouse nem a posição dos botões na tela.

- `FightAndDescend` exige deslocamento físico, ataque confirmado, inimigo derrotado e chegada com vida ao segundo andar. Para sondar mais andares, defina `$env:VAALARA_LAB_FLOOR = '5'`. Para registrar as distâncias das ameaças quando a vida diminui, use `$env:VAALARA_LAB_CONTACT = '1'`. Remova as variáveis depois. A geração normal varia entre partidas. O log registra o identificador da jornada, sem garantir reprodução do mesmo mapa.
- `BuyReplacement` verifica compra de arma e armadura em Brumdar, saldo, estoque e equipamento de couro. `CacheReplacement` guarda a arma reserva no baú da fazenda e provoca duas derrotas sem resgate para testar a retirada e o equipamento da mesma unidade sem ouro.
- `RevisitClearedPassage` derrota um inimigo no primeiro andar e volta duas vezes pela fazenda. Verifique o identificador da jornada, o andar, a ausência do inimigo e exatamente um registro da morte nas duas revisitas.
- `RepairAtSmith` desgasta a espada usando X, visita Brumdar e abre o inventário com I. Tab abre a aba de equipamento. R percorre as armas danificadas no balcão e Enter confirma o preço. O cenário compara a instância, o ouro e a integridade antes e depois do reparo.
- `RestoreBrokenWeapon` usa X até a quebra. Confira que a mão e o vínculo da mochila foram liberados, o ferreiro cobrou o preço indicado e a mesma instância voltou à mão com integridade máxima. O agente consulta o horário da porta, aguarda o comerciante e reserva tempo para chegar antes da mudança de turno.
- Nas expedições, o jogador planeja movimentos WASD sobre as células do andar, penaliza pontos bloqueados e usa a saída pelo foco de interação ou pelo Atlas. Os registros `controls=path` e `controls=reroute` mostram os recálculos. A estratégia lê a geometria interna do mapa, sem testar reconhecimento visual.
- O jogador usa a guarda com Shift, recua pelo Atlas se a arma quebra ou a vida cai até um terço antes do andar 100 e tenta se curar na fazenda. Se a espada estiver no corpo, deixa a mão livre para recuperá-la. Se ela se perder, busca a reserva. Antes de sair novamente, tenta reparar armas equipadas com até 40% de integridade se houver saldo. O log `controls=expedition` separa mortes, recuos e retornos sem avanço. Cada expedição para após três mortes ou três retornos seguidos sem superar a maior profundidade nem derrotar um inimigo novo.
- `MeetCorvus` exige dormir, avançar um dia, aguardar o templo, entregar `mq_act1_00` e aceitar a próxima missão pelo diálogo. `MeetOutdoorResident` procura Maelor na cidade.
- `RecoverSword` exige recuperar a mesma instância da espada depois de uma derrota. `MineAndReturn` exige minerar e voltar com pedra. `ReloadNewCampaign` usa o menu de pausa para salvar e carregar.
- `FollowMainStory` começa pela rota de Corvus. Sem a variável ou com valor 0, verifica a compra de materiais. Com valor 1, tenta concluir as 21 missões, vencer os quatro guardiões finais, proteger a Fonte e confirmar o epílogo após recarregar. A exploração usa a mochila, a ficha de magia, Cura Menor, os marcos descobertos e a recuperação de pertences. Três tentativas seguidas sem avançar na expedição interrompem o cenário. Confira o resultado do XML e a linha `controls=ending` antes de contar uma vitória.

Veja [as primeiras execuções](../evidencia/game-lab/unity/controles.txt), [as tentativas da campanha](../evidencia/game-lab/unity/campanha-controles.txt), [as expedições](../evidencia/game-lab/unity/expedicoes.txt) e [a navegação e as revisitas](../evidencia/game-lab/unity/navegacao.txt). Mantenha separados os avanços de partidas diferentes.

### Campanha híbrida em Unity PlayMode (pausada)

O filtro `CindarsHope.Tests.PlayMode.Composition.VaalaraGameLabPlayModeTests` executa a rota de remessas e a campanha até Proteger. Com o editor fechado, use o comando na raiz do projeto. O Atlas requer renderização. Evite `-nographics`.

```powershell
$out = New-Item -ItemType Directory -Force -Path Library/GameLab
$xml = Join-Path $out.FullName 'campanha.xml'
$log = Join-Path $out.FullName 'campanha.log'
$filtro = 'CindarsHope.Tests.PlayMode.Composition.VaalaraGameLabPlayModeTests'
& 'C:/Unity/6000.5.7f1/Editor/Unity.exe' -batchmode -force-d3d11 -projectPath $PWD.Path -runTests -testPlatform PlayMode -testFilter $filtro -testResults $xml -logFile $log | Out-Null
if ($LASTEXITCODE) { throw "Falha no PlayMode. Consulte $log" }
./tools/unity/ScanUnityLogs.ps1 -Context Tests -ResultsPath $xml -LogFile $log
Select-String -LiteralPath $log -Pattern '^GameLab ' | ForEach-Object Line
```

O agente usa um diretório temporário exclusivo por cenário. A rota da cidade usa o botão do Atlas, a caminhada do personagem, a porta do templo e a interação com Corvus. O agente espera a liberação dos controles e a disponibilidade do NPC. Se a oferta inicial estiver ausente, ele aceita a missão pela API. A entrega usa QuestService após a conversa. A rota de remessas verifica a abertura do manifesto em uma execução separada.

A partir da saída do templo, a simulação usa o diário, os pré-requisitos, o inventário, as recompensas, os fragmentos e a Fonte da Unity. O calendário de coleta e a amizade são locais. As demais conversas são decisões simuladas que chamam o serviço de missões, inclusive as de Vaelrion e Nymirian. Essa etapa não verifica a presença desses personagens nas cenas.

O mundo da expedição é `cindars_world_seed_001`, com incursão `lab_001`. O agente percorre as células transitáveis do gerador com busca em largura. Os encontros usam o catálogo, alcance e custo de fôlego do arco de madeira, defesa, dano e recuo com espaço livre contra ataques de contato. O modelo simplifica IA, projéteis e fases, sem custo de munição ou desgaste. Os snapshots da expedição ficam em memória. O Lab chama a regra de acesso ao 101 após o duelo simulado do Ancião e conduz a sequência de guardiões. O personagem não percorre fisicamente esses mapas.

O cenário exige 21 missões concluídas, os quatro fragmentos, a decisão Proteger e Ithryndor aliado. Confere o arquivo salvo e o estado pós-recarga. O [registro da execução](../evidencia/game-lab/unity/jornada.txt) distingue o trecho na cena dos objetivos de domínio. Os tempos e contadores de combate desta simulação não são comparáveis aos do protótipo.

### Comparar classes e personalidades

O [painel de cinco mundos](../evidencia/game-lab/cinco-mundos/index.html) amplia o [primeiro lote](../evidencia/game-lab/classes/index.html) para as nove combinações em cada mundo. Para reproduzir, escolha diretórios novos e execute na raiz com Node 24.

```powershell
node prototipo/testes/lab/index.cjs --classes todas --personalidades todas --sementes 192,441,713,987,1321 --final protect --saida Library/classes-base
node prototipo/testes/lab/consolidar.cjs Library/classes-painel Library/classes-base
```

Para uma combinação específica, use por exemplo `--classes arqueiro --personalidades prudente`. Cada opção aceita uma lista separada por vírgulas ou `todas`. O padrão de `--autonomo` permanece guerreiro equilibrado. Os lotes rodam em sequência e salvam cada partida separadamente. O consolidador confere os saves finais antes de reunir os resultados e rejeita pares repetidos.

| Classe | Equipamento e estratégia |
|---|---|
| Guerreiro | Espada de aço, aparo próximo, combo e técnicas de corpo a corpo |
| Arqueiro | Arco de aço, compra de flechas, marcação, disparos à distância e reposicionamento |
| Mago | Cajado de carvalho, guarda elemental, projéteis e magia de área conforme mana e recarga |

Todos começam com o mesmo alvo de financiamento de 3.600 moedas, investem em proteção, recrutam habilidades da própria árvore e usam Cura Menor na superfície contra o Ancião. A verificação da arma ocorre a cada encontro. Sobrevivência, ofícios e escolas internas do grimório não são classes independentes nesta comparação.

| Personalidade | Vida mínima para iniciar | Inicia poção abaixo de | Recua abaixo de |
|---|---:|---:|---:|
| Equilibrado | 66% | 66% | 38% |
| Prudente | 82% | 78% | 50% |
| Ousado | 52% | 52% | 26% |

Vigor, durabilidade, estoque, bloqueios de cura e ameaças também interferem na decisão. A personalidade altera a tolerância ao risco. As classes diferem em arma, treinamento e tática. Compare primeiro o mesmo perfil nas mesmas sementes. A comparação de personalidades usa apenas mundos em comum para cada par. Uma vitória exige o final solicitado e as verificações da campanha principal. A duração de combate soma o tempo simulado nos encontros, sem percursos nem recuperações na superfície. A contagem de poções iniciadas inclui preparos interrompidos. Os dias de cultivo incluem espera de estação e colheita.

### Experimentos de flechas

O [estudo de munição](../evidencia/game-lab/cinco-mundos/LEITURA.md) usa arqueiro equilibrado com o mesmo plano de talentos e a mesma reserva de 90 flechas. Cada processo injeta uma única variante de teste. O controle usa a loja original. As opções de preço alteram só a oferta da ferraria por dez flechas de madeira, antes dos descontos. O agente mantém a margem de 20 moedas para tentar comprar. A opção de coleta mantém o preço original e devolve metade do gasto líquido por encontro vencido, arredondada para baixo. Recuos e mortes não dão coleta. Nenhuma variante altera os arquivos do jogo.

```powershell
foreach ($v in 'controle','preco15','preco10','recuperar') {
  node prototipo/testes/lab/index.cjs --classes arqueiro --personalidades equilibrado --sementes 192,441,713 --flechas $v --saida "Library/ensaio-$v"
  node prototipo/testes/lab/consolidar.cjs "Library/revisado-$v" "Library/ensaio-$v"
}
node prototipo/testes/lab/comparar-flechas.cjs Library/classes-painel Library/revisado-controle Library/revisado-preco15 Library/revisado-preco10 Library/revisado-recuperar
```

O comparador exige pares completos e confere o controle contra a campanha sem instrumentação. Em `flechas.json`, `disparadas` mede as unidades gastas durante lutas antes de retornos, `nativas` conta entradas de flechas durante o combate e `recolhidas` registra só o adicional experimental. Compras incluem reposição na última visita ao ferreiro. O ouro gasto soma débitos observados. Cada delta é a diferença em relação ao controle do mesmo mundo.

### Fase 3C · cobrança de flecha na soltura

[Comparação de custos e ritmo](../evidencia/game-lab/fase-3c/LEITURA.md). Use Node 24 e pastas de saída novas. O ensaio instala um gancho de carregamento de uma única utilização no processo da campanha. Ele move o débito de ataques comuns com arco para o primeiro quadro em que o projétil tem origem. A soltura manual imediata, as habilidades e a versão do navegador preservam suas regras. A variante falha se os trechos esperados de `aventura.js` mudarem.

Antes de simular campanhas, confira em ambos os modos que o disparo em voo e o erro de mira gastam uma flecha. Bloquear ou esquivar antes do disparo deve gastar uma no controle e zero no ensaio. A arena também verifica a última flecha, ataques pesados, soltura manual, guarda e D03.

```powershell
node prototipo/testes/lab/arena-defesa.cjs
if ($LASTEXITCODE) { throw 'Arena de controle' }
node prototipo/testes/lab/arena-defesa.cjs --soltura
if ($LASTEXITCODE) { throw 'Arena com soltura' }
$raiz = 'Library/repeticao-3c'
$painel = 'Library/painel-repeticao-3c'
foreach ($v in 'controle','soltura','soltura-preco15','soltura-recuperar') {
  $lotes = foreach ($n in 192,441,713,987,1321) {
    $destino = "$raiz/$v-$n"
    node prototipo/testes/lab/index.cjs --classes arqueiro --personalidades equilibrado --sementes $n --final protect --flechas $v --saida $destino | Out-Host
    if ($LASTEXITCODE) { throw "$v $n" }
    $destino
  }
  node prototipo/testes/lab/consolidar.cjs "$painel/$v" @lotes
  if ($LASTEXITCODE) { throw $v }
}
node prototipo/testes/lab/comparar-soltura.cjs $painel
```

Em `comparacao.json`, `disparadas` conta débitos de munição em combate, inclusive ataques cancelados no controle. `cancelados` conta ataques leves interrompidos pela defesa. `vsControle` mede a diferença para a regra original e `vsSoltura` isola o benefício adicional de preço ou coleta no mesmo mundo.

### Fase 3B · defesa, vigor e munição

[Resultados e limites da comparação](../evidencia/game-lab/fase-3b/LEITURA.md). Na arena, duas flechas consecutivas devem exigir uma guarda contínua. Dois projéteis se afastando não devem provocar defesa. Nos 12 disparos de D03, só o grau 3 com postura quebrada ou recuperação ativa no impacto deve repor uma flecha.

Para repetir os 19 percursos completos, use diretórios novos. O comparador recarrega os saves e confronta cada motivo de recuo com as contagens dos diários. Separe os resultados da versão anterior da defesa, mesmo com as mesmas sementes.

```powershell
node prototipo/testes/lab/arena-defesa.cjs
if ($LASTEXITCODE) { throw 'Arena' }
$raiz = 'Library/repeticao-3b'
foreach ($n in 192,441,713,987,1321) {
  foreach ($classe in 'arqueiro','guerreiro','mago') {
    if ($classe -ne 'arqueiro' -and $n -ne 192) { continue }
    foreach ($caso in 'padrao','iniciante','recuperar') {
      $extra = @()
      if ($caso -eq 'iniciante') { $extra += @('--comportamento','iniciante') }
      if ($classe -eq 'arqueiro') {
        $variante = if ($caso -eq 'recuperar') { 'recuperar' } else { 'controle' }
        $extra += @('--flechas',$variante)
      } elseif ($caso -eq 'recuperar') { continue }
      node prototipo/testes/lab/index.cjs --classes $classe --personalidades equilibrado --sementes $n --final protect @extra --saida "$raiz/$classe-$caso-$n"
      if ($LASTEXITCODE) { throw "$classe $caso $n" }
    }
  }
}
node prototipo/testes/lab/comparar-defesa.cjs $raiz Library/painel-repeticao-3b
```

Em `diagnostico.json`, cada passo dura 0,1 s. `passosSemVigor` conta as esperas em alcance com menos de 14 de vigor e fôlego em recarga. `zerado` agrupa as retiradas com vida e vigor zero pelo motivo da saída. `tempoComEspera` conta limites de tempo atingidos após pelo menos uma dessas esperas. `d03ComAbertura` observa o alvo na ativação, antes do impacto.

### Campanha principal autônoma

Abra o [painel de campanhas](../evidencia/game-lab/campanha/index.html). Para jogar desde uma partida nova, execute um dos comandos abaixo na raiz. Cada mundo recebe um estado próprio. A escolha padrão é proteger a Fonte.

```powershell
node prototipo/testes/lab/index.cjs --autonomo --sementes 192 --final protect
node prototipo/testes/lab/index.cjs --autonomo --sementes 441 --final seal
node prototipo/testes/lab/index.cjs --autonomo --sementes 713 --final use
```

#### Rodada 25 · Mobilidade e economia

Usar pasta inédita para cada execução. O comparativo histórico mantém três controles de 192 anteriores ao ajuste em `base`, seis partidas com prioridade de movimento em `mista`, seis com reação contextual em `reativa` e duas repetições do mago 192. A pasta `retorno` guarda a leitura muito abrangente dos nomes e `confirmacao` guarda a busca restrita aos materiais. Os controles usaram o jogo anterior aos ajustes da etapa 2B. A execução de pós-jogo da base ocorreu após os ajustes. Não sobrescrever. A sequência abaixo reproduz a política atual com as campanhas autorizadas.

```powershell
node prototipo/testes/lab/arena-defesa.cjs
node prototipo/testes/lab/jogabilidade.cjs Library/etapa25 virada
node prototipo/testes/navegador.cjs --vida --rotina
$env:PROTO_MOBILIDADE='1'
try { node prototipo/testes/navegador.cjs } finally { Remove-Item Env:PROTO_MOBILIDADE }
$env:PROTO_INTEGRAL='1'
$env:PROTO_SOCIAL=''
$env:PROTO_AUDITORIA='1'
$env:PROTO_PARTIDA_MISTA='1'
$env:PROTO_MOVIMENTO='reativa'
try {
  foreach ($n in 192,441) {
    foreach ($classe in 'guerreiro','arqueiro','mago') {
      $pasta="Library/repeticao25/$classe-$n"
      if (Test-Path $pasta) { throw $pasta }
      node prototipo/testes/lab/campanha.cjs $n livre $pasta '' $classe equilibrado
      if ($LASTEXITCODE) { throw $pasta }
      node prototipo/testes/lab/pos-campanha.cjs $pasta --livre
      if ($LASTEXITCODE) { throw $pasta }
    }
  }
} finally {
  Remove-Item Env:PROTO_INTEGRAL,Env:PROTO_SOCIAL,Env:PROTO_AUDITORIA,Env:PROTO_PARTIDA_MISTA,Env:PROTO_MOVIMENTO -ErrorAction SilentlyContinue
}
```

Usar PowerShell 7 com suporte a argumentos vazios ou passar a lista de argumentos diretamente no Node. O argumento vazio ocupa a posição do save de retomada. Para o comparativo de prioridade, repetir em outra pasta com `PROTO_MOVIMENTO=livre`. Para reprocessar a coleção original local, executar `node prototipo/testes/lab/relatorio-jogabilidade-25.cjs Library/etapa25 Library/etapa25/revisao.json` com nome de saída inédito.

Critérios da rodada — conferir primeiro combate antes de Brasa, ausência de blocos de financiamento, uso das técnicas, 101 andares, 21 entregas e pós-jogo livre. As partidas mistas usam equipamento de entrada, compram a arma planejada a partir de 650 moedas e trabalham ao voltar com menos de 900. O tempo de deslocamento é abreviado. O pós-jogo usa o simulador existente com a classe da campanha. [Resultados e limites](../evidencia/MATURIDADE.md#rodada-25--mobilidade-e-economia).

#### Rodada 24 · Auditoria de jogabilidade

Protótipo web, base local af0462c3d com alterações de trabalho, Node 24. Usar uma pasta inédita no lugar de Library/auditoria24 em todos os comandos. A execução original distribuiu as campanhas por semente em dois processos. Para repetir campanhas completas, conferir a autorização vigente.

```powershell
node prototipo/testes/simular.cjs --perfis fazendeiro,comerciante,caotico --sementes 192,441 --dias 112 --saida Library/auditoria24/rural.json
foreach ($modo in 'inicio','integrado','prata') {
  node prototipo/testes/lab/jogabilidade.cjs Library/auditoria24 $modo
  if ($LASTEXITCODE) { throw $modo }
}
$env:PROTO_INTEGRAL='1'
$env:PROTO_SOCIAL=''
$env:PROTO_AUDITORIA='1'
try {
  foreach ($n in 192,441) {
    $pasta="Library/auditoria24/livre/$n"
    if (Test-Path $pasta) { throw "Pasta existente $pasta" }
    node prototipo/testes/lab/campanha.cjs $n livre $pasta
    if ($LASTEXITCODE) { throw $pasta }
    node prototipo/testes/lab/pos-campanha.cjs $pasta --livre
    if ($LASTEXITCODE) { throw $pasta }
  }
} finally {
  Remove-Item Env:PROTO_INTEGRAL,Env:PROTO_SOCIAL,Env:PROTO_AUDITORIA -ErrorAction SilentlyContinue
}
node prototipo/testes/lab/relatorio-descoberta.cjs Library/auditoria24/livre Library/auditoria24/descoberta.json 192 441
node prototipo/testes/lab/jogabilidade.cjs Library/auditoria24 resumo
```

Esperado e observado em [jogabilidade](../evidencia/MATURIDADE.md#rodada-24--auditoria-de-jogabilidade-e-diversão). O controle inicial de 42 dias não responde às cenas. A variante integrada usa o executor de história com a primeira opção e preserva as regras de avanço, as rotinas e a recarga diária. A extensão da prata verifica os primeiros 42 dias antes de considerar o dia 48. O resumo roda também a rotação de cultura por ações disponíveis e confere o caixa.

Na campanha livre, o observador grava trilha.json separadamente. O resumo reconcilia contagem e motivos de recuo com o piloto, compara final e dia com a referência 23C e exige pós-jogo. Tempo significa esgotar o limite de iterações do piloto. Os perfis de 42 dias, a temporada rural de 112 dias e a campanha longa são amostras separadas. Deslocamentos abreviados e decisões automatizadas não medem o esforço manual.

#### Rodada 23 · Desgaste e revelações

Rodar o protocolo livre da rodada 21 com 192 e 441 em diretórios novos. Preservar piloto, configuração e sementes. Para repetir 23C, substituir `Library/cega21-b` por `Library/cega23-c` em todas as linhas. Gerar o contraste de 22B apenas a partir dos arquivos locais preservados. Os relatórios são posteriores às partidas e não orientam o piloto.

```powershell
node prototipo/testes/lab/continuidade.cjs
node prototipo/testes/lab/vida-social.cjs
node prototipo/testes/navegador.cjs --vida
node prototipo/testes/lab/relatorio-descoberta.cjs Library/cega22-b Library/cega23-b/controle22.json 192 441
node prototipo/testes/lab/relatorio-descoberta.cjs Library/cega23 prototipo/evidencia/game-lab/descoberta-23a.json 192 441
node prototipo/testes/lab/relatorio-descoberta.cjs Library/cega23-b prototipo/evidencia/game-lab/descoberta-23b.json 192 441
node prototipo/testes/lab/relatorio-descoberta.cjs Library/cega23-c prototipo/evidencia/game-lab/descoberta-23c.json 192 441
```

- Medir recuos por andar, vigor restante e totais nas faixas 72–74, 88–90 e 70–90. Vigor baixo ao sair não identifica sozinho a causa do recuo. O piloto também sai por vida e equipamento.
- Comparar textos exibidos por morador e descontar a primeira ocorrência de cada frase em cada campanha. Conferir a persistência do informe de Savra e a orientação no diário após recarga.
- Exigir entrega do livro e guarda imediata, retorno das famílias coerente com o veredito, leitura dos reflexos antes da Litania e recuperação das cenas caso o jogador pule andares.
- 23A parou nas duas sementes por adiar a guarda exigida por A página retirada. Preservar as duas tentativas sem simular pós-jogo. Em 23B a recuperação extra com vigor baixo atingia até 5 pontos/s nos andares 73 e 89 e metade nos vizinhos 72, 74 e 88. Em 23C os vizinhos ficam com a regra anterior à rodada. A revisão de risco no navegador passou em 23B. Os cenários de continuidade e vida social cobrem o julgamento, a recarga, os dois vereditos, a tela de conversa e a permanência das pistas. [Comparação das campanhas](../evidencia/MATURIDADE.md#rodada-23--desgaste-e-revelações).

#### Rodada 22 · Orientação, resgate e ritmo

Repetir o comando integral da rodada 21 em pasta nova, substituindo `Library/cega21-b` por `Library/cega22-b` em todas as linhas. Manter 192 e 441, modo `livre`, sem perfil social e sem reutilizar saves. A execução distribuiu as sementes em dois processos. O relatório é gerado após as escolhas. Usar caminhos inéditos em repetições.

```powershell
node prototipo/testes/lab/continuidade.cjs
node prototipo/testes/lab/vida-social.cjs
node prototipo/testes/navegador.cjs --vida
node prototipo/testes/lab/relatorio-descoberta.cjs Library/cega22 prototipo/evidencia/game-lab/descoberta-22a.json 192 441
node prototipo/testes/lab/relatorio-descoberta.cjs Library/cega22-b prototipo/evidencia/game-lab/descoberta-22b.json 192 441
```

Esperado em relação à 21B — avisos apontam a pendência atual, o jogador encontra as duas ajudas, consegue rever o plano e continua até o pós-jogo. Comparar repetições por interlocutor e maior diferença em dias consecutivos da lista de cenas e entregas entre a curva e o Arauto. Contar os resgates à parte.

22A parou no 95 nas duas sementes, sem save final. Após esclarecer a função da válvula, 22B completou os dois pós-jogos com Pip vivo. O cenário de continuidade compara os dois textos da válvula e testa as barreiras no 19 e no 49, os quatro novos momentos, as recargas e o salto das cenas. No navegador, o cenário troca o preparo em memória e alterna o acompanhamento para redesenhar a ficha. Verifica a pista de Sael, o plano de isolamento, a volta e a confirmação com Pip e Liora em risco. Os três cenários passaram. [Métricas e limites](../evidencia/MATURIDADE.md#rodada-22--orientação-resgate-e-ritmo).

#### Rodada 21 · Descoberta sem roteiro

Use uma pasta nova para campanhas autorizadas. O argumento `livre` ativa o seletor de texto sem perfil social pré-escolhido. O relatório é posterior às partidas. A leitura das evidências e o contraste de Sael ficam fora das decisões da campanha.

```powershell
$env:PROTO_INTEGRAL='1'
$env:PROTO_SOCIAL=''
try {
  foreach ($n in 192,441) {
    $pasta="Library/cega21-b/$n"
    if (Test-Path $pasta) { throw "Preserve a amostra anterior em $pasta" }
    node prototipo/testes/lab/campanha.cjs $n livre $pasta
    if ($LASTEXITCODE -eq 0) { node prototipo/testes/lab/pos-campanha.cjs $pasta --livre }
  }
  node prototipo/testes/lab/relatorio-descoberta.cjs Library/cega21-b Library/cega21-b/resumo.json 192 441
} finally {
  Remove-Item Env:PROTO_INTEGRAL,Env:PROTO_SOCIAL -ErrorAction SilentlyContinue
}
```

A execução original distribuiu as duas sementes em processos separados. Preserve o diretório de cada partida e use outro nome em todo o comando ao repetir. O script de pós-jogo livre carrega o final gravado e segue só esse ramo. Para o controle, copiamos somente `decisao.json` do misto 441 da rodada 20B para uma pasta nova e rodamos `pos-campanha.cjs` sem a opção livre. O JSON das três ramificações coincidiu com a referência.

**Protocolo** · Guerreiro equilibrado. O seletor em `leitura.cjs` pontua palavras em comum, verbos de investigação e desempata com a semente da partida. As alternativas não recebem nota por consequência futura. O adaptador em `descoberta.cjs` lê o diário, procura nomes no mapa e nas ofertas, consulta o calendário, experimenta assuntos e passa a opção escolhida ao jogo. Abertura em modo simulado, ações e recarga reais. A rotina técnica usa a agenda para posicionar o piloto, escolhe automaticamente o equipamento, recolhe recursos, paga reparos, integra fragmentos e confirma conclusões disponíveis. Não usar o resultado como prova de que as pessoas deduzem as respostas.

**Referências** · [A](../evidencia/game-lab/descoberta-21a.json) preserva as duas execuções interrompidas da versão inicial, sem pesquisa de lojas e retorno por número do diário, com reserva mineral de quatro. [B](../evidencia/game-lab/descoberta-21b.json) usa essas capacidades, reserva de oito e novas partidas desde o prólogo. Verifique 21 entregas e 101 andares por save, registros copiados, visitas, repetições, dia do final e epílogo persistido. O contraste posterior prepara o pedido de descarga e a roda pronta em cada data observada, conserva as opções de Sael e troca uma expressão na entrada do leitor. O objetivo é verificar a relação entre o vocabulário e a escolha da maré, sem ensinar o caminho à campanha. [Síntese e limites](../evidencia/MATURIDADE.md).

#### Rodada 20 · N13 a N20

Os [critérios e decisões](../../.specs/a_implementar/spec_n13_n20_narrativa_web.md) e a [revisão das 21 etapas](../evidencia/N13-N20.md) distinguem o piloto guiado por texto dos perfis completos. Use o Game Lab primeiro.

```powershell
node prototipo/testes/lab/continuidade.cjs
node prototipo/testes/lab/vida-social.cjs
node prototipo/testes/lab/calendario-anual.cjs
node prototipo/testes/lab/parceiros-desfecho.cjs
node prototipo/testes/lab/continuidade.cjs --n5
node prototipo/testes/navegador.cjs --ritmo-fonte
```

- N13, N14, N16 e N19. Em 40 percursos, confira páginas em ordens opostas, escadas, pistas nos andares 65 e 70 ou passagem direta, revelação no 75, pausa com recarga no diário, escolha pública ou reservada, anotações e os três finais. A leitura por palavras não consulta IDs para decidir. Deslocamento, datas, requisitos e vitórias são preparados.
- N15, N17 e N18. Confira o sentido dos vínculos, conversas após o resgate ou a perda, as 162 alternativas dos 80 pedidos, persistência e as três escolhas de luto. O cenário reproduziu o registro incorreto de que Gruta contou a Pip após sua morte. A mesma entrada agora registra a leitura da carta. Os recortes de calendário, casais e pós-jogo complementam a cobertura.
- N20. Preserve a rodada 19B e use um destino novo. Os comandos abaixo equivalem à execução distribuída por seis processos. O relatório exige as entregas e os valores em ordem, as cenas nas fases esperadas, o diário completo nos 18 saves finais e os marcos preservados até o 75.

```powershell
$env:PROTO_ROTAS='1'
try {
  node prototipo/testes/lab/integral.cjs Library/rotas20b 192 441
  $env:PROTO_REFERENCIA='Library/rotas19b'
  $env:PROTO_N20='1'
  node prototipo/testes/lab/relatorio-social.cjs Library/rotas20b Library/rotas20b/resumo.json 192 441
} finally {
  Remove-Item Env:PROTO_ROTAS,Env:PROTO_REFERENCIA,Env:PROTO_N20 -ErrorAction SilentlyContinue
}
```

[Resultados da rodada 20](../evidencia/game-lab/campanhas-20.json). O Chrome usa saves de teste. Para medir descoberta sem ajuda ou envolvimento emocional, observar jogadores sem indicar a rota.

#### Rodada 19 · Vigor e finais

Para reproduzir a diferença de dificuldade antes do ajuste, use a versão da rodada 18. Em uma pasta vazia de ensaio, copie somente `decisao.json` de `Library/rotas18/441/misto` e execute `node prototipo/testes/lab/pos-campanha.cjs Library/ensaio19`. Repita com a semente 192. O simulador sobrescreve os resultados dessa pasta. Preserve os originais. A rota Usar exigiu 11 e 2 entradas respectivamente. Com o ajuste e os mesmos saves, exigiu duas nas duas sementes.

Use `node prototipo/testes/lab/continuidade.cjs` para conferir o aviso antes do 100 e a sequência narrativa. Em seguida rode `node prototipo/testes/navegador.cjs --ritmo-fonte` para conferir a escada do 99 em 390 px e a sequência da Fonte. Para campanhas completas autorizadas, estes comandos reproduzem em sequência as seis rotas da execução paralela. Use pasta de destino nova.

```powershell
$env:PROTO_ROTAS='1'
try {
  node prototipo/testes/lab/integral.cjs Library/rotas19b 192 441
  $env:PROTO_REFERENCIA='Library/rotas18'
  node prototipo/testes/lab/relatorio-social.cjs Library/rotas19b Library/rotas19b/resumo.json 192 441
} finally {
  Remove-Item Env:PROTO_ROTAS,Env:PROTO_REFERENCIA -ErrorAction SilentlyContinue
}
```

Confira os marcos até o 75, os recuos do diário contra o total do simulador, o saldo de PV nas reentradas e o encerramento dos três ramos. A aliança dispensa combate. O duelo cerimonial e o desafio completo devem terminar com o dragão a zero PV. A coluna de vigor zerado é uma observação no instante da retirada. Os dias de cultivo contam somente as etapas de financiamento anotadas no diário. As poções da campanha incluem a jornada até a decisão. As do dragão ficam separadas por tentativa. O [ensaio 19A](../evidencia/game-lab/campanhas-19a.json) usou resistência de escamas 2,8 e multiplicador de dano dos comuns 0,70 no 100. [Dados da rodada 19](../evidencia/game-lab/campanhas-19.json).

#### Rodada 18 · Inscrição e reta final

Primeiro rode `node prototipo/testes/lab/continuidade.cjs`. Confira o texto da tranca, as duas respostas e a recarga entre os dois blocos do 101. Depois use `node prototipo/testes/navegador.cjs --ritmo-fonte` para conferir a cópia e o diário em tela estreita e larga com estados preparados.

Para reproduzir as seis campanhas autorizadas em pasta nova, preserve os diários e resultados da rodada 17. A execução registrada distribuiu as mesmas rotas entre seis processos. Cada partida se divide em três no momento da escolha.

```powershell
$env:PROTO_ROTAS='1'
try {
  node prototipo/testes/lab/integral.cjs Library/rotas18 192 441
  $env:PROTO_REFERENCIA='Library/rotas17'
  node prototipo/testes/lab/relatorio-social.cjs Library/rotas18 Library/rotas18/resumo.json 192 441
} finally {
  Remove-Item Env:PROTO_ROTAS,Env:PROTO_REFERENCIA -ErrorAction SilentlyContinue
}
```

Com a referência, o relatório exige marcos idênticos até o 75 e a inscrição no 100. Confira a ordem das cenas e vitórias, os registros na decisão e as releituras tardias em cópias dos finais. Compare recuos por faixa, segundos de combate e dias até a Fonte. O piloto escolhe copiar nas rotas altruísta e mista e seguir na oportunista. A frequência dessas respostas é definida pelo cenário. [Dados da rodada 18](../evidencia/game-lab/campanhas-18.json).

#### Rodada 17 · Reencontros e barraca

Primeiro executar `node prototipo/testes/lab/calendario-anual.cjs` e `node prototipo/testes/lab/vida-social.cjs`. Depois conferir `node prototipo/testes/navegador.cjs --calendario-vinculos`. A entrega da barraca precisa persistir após recarga, bloquear a outra forma de retirada e respeitar a capacidade do baú. A recusa e a remarcação devem conservar a próxima resposta e a lembrança do encontro.

Para repetir as campanhas autorizadas, use os comandos da rodada 16 abaixo trocando `Library/rotas16` por uma pasta nova como `Library/rotas17` em todas as ocorrências. Preserve a referência anterior. O simulador escolhe enviar os dois itens ao baú sempre que possível. Confira o número de respostas distintas dentro de cada partida, as quantidades acumuladas no baú e a recuperação de registros em cópias de cada pós-jogo. Os [resultados da rodada 17](../evidencia/game-lab/campanhas-17.json) foram medidos com seis processos de campanha e o mesmo par de sementes.

#### Rodada 16 · Última missão e perfis sociais

Reproduzir primeiro no Game Lab e depois no navegador. Os cenários usam uma partida de teste.

```powershell
node prototipo/testes/lab/continuidade.cjs
node prototipo/testes/navegador.cjs --ritmo-fonte
```

Conferir as duas ordens da integração da Esperança, a recarga antes do chamado, a entrega pelo atalho na Fonte e a escolha persistida. Para repetir o caso antigo com o piloto preservado da rodada 15, use `node prototipo/testes/lab/campanha.cjs 192 protect Library/recuperacao-16 Library/n12-r15/base/marco.json` em pasta nova. O diário deve fechar no dia 443 sem nova decisão.

Para as campanhas autorizadas, escolha uma pasta nova. O comando sequencial executa os mesmos cenários da rodada distribuída entre processos. O relatório confere os saves mesmo depois de encerrar o simulador.

```powershell
$env:PROTO_ROTAS='1'
try {
  node prototipo/testes/lab/integral.cjs Library/rotas16 192 441
} finally {
  Remove-Item Env:PROTO_ROTAS
}
node prototipo/testes/lab/relatorio-social.cjs Library/rotas16 Library/rotas16/resumo.json 192 441
```

Todos usam guerreiro equilibrado. O altruísta aceita convites e preserva o sigilo. O oportunista recusa convites, prioriza frete e tenta a descarga imediata. O misto alterna convites, tenta dividir a água e, sem recursos, prefere o templo. O agente procura registros disponíveis e usa a agenda e o horário dos moradores. O calendário inclui aniversário, ocasiões e barraca. O agente tenta concluir Véus e Vigília e entrega outras tarefas apenas quando o objetivo já está satisfeito. Uma inscrição pode ficar aberta.

O diário registra entradas e falas. O resumo separa as respostas distintas ao comparecer, os momentos registrados, as inscrições e as missões concluídas. A contagem de respostas é por texto do encontro, sem incluir conversas posteriores. Os dados de cada final derivam de uma cópia da decisão do perfil. Conferir o [painel](../evidencia/MATURIDADE.md) antes de interpretar os números.

#### Rodada 15 · do prólogo ao pós-jogo no protótipo

Com autorização para a rodada longa, use uma pasta nova. O comando abaixo encadeia as mesmas chamadas que foram distribuídas entre processos na medição. O tempo de máquina varia com a concorrência.

```powershell
node prototipo/testes/lab/integral.cjs Library/campanhas-web-15 192 441
```

Cada semente percorre padrão, iniciante, explorador, colecionador e improvisador com guerreiro equilibrado. O modo `PROTO_INTEGRAL=1` clica em Continuar na abertura sem renderização, lê a carta, visita a cidade antes de financiar a expedição e resolve o chamado antes da decisão. A partida de controle confirma Proteger. Cada execução de `pos-campanha.cjs` recarrega a mesma decisão para os três finais, inclusive Proteger. Não conte o controle duas vezes. Para repetir só os finais, use `node prototipo/testes/lab/pos-campanha.cjs Library/campanhas-web-15/192/padrao`. Isso substitui somente os registros dos três ramos e pos.json nessa pasta.

Conferir diario.txt, resultado.json, decisao.json, os três diários e pos.json. Exigir diário completo após recarga, conselho, Dário, benefício diário sem repetição, resolução de Ithryndor e nova recarga. O agente posiciona o personagem, conhece destinos, ignora convites e usa a primeira opção na trama principal. A visita à Fonte no retorno pode ficar sem resposta. A interface normalmente abre cenas automaticamente. Avaliar descoberta, ordem e legibilidade no navegador. [Resultados da rodada](../evidencia/MATURIDADE.md).

#### Estratégia comum

O agente financia a expedição com cultivos, consulta os horários dos moradores, conversa com Dagna e acompanha as missões do diário. Na versão da rodada 15, segue a primeira resposta e abre o livro no julgamento. Usa espada, defesa, esquiva, habilidades e poções. Reavalia quando deve minerar, melhorar a picareta, lutar por experiência, poupar servos, voltar a um marco ou se recuperar. Contra o Ancião, tenta recuperar vigor na superfície e usar Cura Menor para preservar o dano da fase.

A vitória exige recarregar o save e confirmar as 21 missões, quatro fragmentos, três guardiões do andar 101, amizades e decisão da Fonte. Falhas deixam a causa no relatório e encerram a execução com erro. Consulte `jornada-<semente>/diario.txt` para as decisões e `resultado.json` para os marcos. Os arquivos de save ficam na pasta de saída do laboratório. Para investigar só o trecho final, passe um marco gerado pelo próprio laboratório como quarto argumento, por exemplo

```powershell
node prototipo/testes/lab/campanha.cjs 192 protect Library/retomada Library/rodada/jornada-192/antes-do-dragao.json
```

Use o caminho da sua rodada. Retomar um marco só comprova o trecho reproduzido. Este é um simulador de domínio. Ele acessa o estado do jogo, abrevia os trajetos entre pontos de interesse e utiliza as regras de combate e ações do protótipo. Não mede navegação física, dificuldade humana ou tempo real de campanha. O objetivo termina na missão principal final. Epílogos, romances e todas as missões secundárias ficam fora do critério. O modo `--campanhas` continua disponível para comparar isoladamente os seis roteiros de combate.

### Experimentos rurais e de combate

Abra o [painel da rodada registrada](../evidencia/game-lab/index.html) ou rode na raiz com Node 24. Cada execução cria uma pasta nova em `Library/game-lab` com painel offline, JSON e replays. Para definir outro destino, use `--saida` com uma pasta inédita.

```powershell
node prototipo/testes/lab/index.cjs --sementes 192,441,713 --campanhas
node prototipo/testes/lab/index.cjs --perfis construtor --preco 9 --dias 28
node prototipo/testes/lab/index.cjs --replay prototipo/evidencia/game-lab/construtor-192-base.json
node prototipo/testes/lab/index.cjs --perfis longevo --dias 1120
node prototipo/testes/lab/index.cjs --visual prototipo/evidencia/game-lab/visual
```

Os agentes rurais escolhem uma ação por vez conforme disponibilidade, estoque, energia, preço e distância da meta. O granjeiro espera a entrega do galinheiro, o construtor espera o celeiro e o poupador busca 800 de ouro. O longevo trabalha até o limite de dias (1 a 1120). Combine perfis e sementes com vírgulas. Os deslocamentos são abreviados. O mapa de calor conta ações por local lógico. O módulo de campanhas chama os seis roteiros de combate descritos abaixo, sem automação das missões.

Cada par usa o preço atual da semente de trigo e um preço experimental (9 por padrão) em memória. O agente pode trocar de cultura. Compare o tempo até a meta e o ouro no mesmo horizonte. O saldo final em dias diferentes pode incluir colheitas em estágios diferentes. Mudar o preço do trigo não altera os arquivos do jogo.

O laboratório salva e recarrega em memória todo dia. Confere o caixa, os recursos e o estado rural, depois repete os comandos desde uma partida nova com as mesmas sementes. A assinatura cobre tempo, saldo, vigor, bolsa, canteiros, água, obras, remessas e dados de árvores. A primeira divergência informa o índice da ação a partir de zero. Use o mesmo código e dados para reproduzir. Um erro de execução deixa o rastro parcial. O processo termina com erro em caso de divergência, meta perdida ou falha de um módulo solicitado. Derrotas nas campanhas aparecem no painel sem invalidar uma execução técnica.

O relatório mostra tempo de simulação e o maior uso de heap do processo Node observado ao fim dos dias, incluindo o próprio laboratório. Para a comparação visual, use Chrome ou Edge. A referência técnica de 960 × 600 cobre fazenda, cidade e armazém. Para capturar novas imagens para revisão, execute `node prototipo/testes/lab/visual.cjs Library/nova-referencia`. Avalie as imagens antes de substituir uma referência. A medição de frames sem GPU depende da máquina.

O [workflow](../../.github/workflows/vaalara-game-lab.yml) roda os pares em pushes pertinentes e acrescenta campanhas e longevidade na execução manual e diária às 06h17 UTC. Requer o workflow e os arquivos do protótipo publicados no GitHub com Actions habilitado. O teste visual fica local.

## Simulador de campanhas e temporadas

Na raiz do projeto, com Node 24, compare a versão atual com os 27 casos da [referência](../evidencia/simulacoes/referencia.json) de 20/12/2026.

```powershell
node prototipo/testes/simular.cjs --sementes 192,441,713 --comparar prototipo/evidencia/simulacoes/referencia.json
```

Para investigar um caso ou acompanhar dois anos rurais, use por exemplo

```powershell
node prototipo/testes/simular.cjs --perfis mago --sementes 192
node prototipo/testes/simular.cjs --perfis fazendeiro,comerciante,caotico --dias 224
```

Sem argumentos, roda todos os perfis com mundo 192 e 28 dias rurais. Use sementes inteiras positivas distintas até 2147483647. O horizonte rural aceita 1 a 224 dias. Cada combinação roda em processo separado por até 120 segundos. O comando imprime o caminho do JSON em `Library/simulacoes`. Para guardar uma nova referência, use `--saida caminho.json` com nome novo e revise os resultados antes de adotá-la. Compare sempre a mesma versão de formato, perfis, sementes e dias.

## O que cada perfil faz

| Perfil | Estratégia |
|---|---|
| guerreiro | Espada, compras e reação com atraso |
| mago | Cajado e magia intercalada |
| arqueiro | Arco com reposição de flechas |
| explorador | Espada e busca de encontros também fora da trilha |
| iniciante | Espada com reação mais lenta e mais erros |
| otimizador | Aparo com informação privilegiada, vitalidade e forja quando disponível |
| fazendeiro | Cultivo, animais, obras e processamento |
| comerciante | Prioriza venda direta de cultivos com crystal berry em Semeio |
| caotico | Varia coleta, água e seleção de canteiro antes da rotina com galinheiro |

Os roteiros usam [combate](campanha-builds.cjs) e [agricultura](temporada-fazenda.cjs) com deslocamentos abreviados. A fazenda reserva três pontos de vigor por animal, confere o caixa diário e compara dia, ouro, bolsa, obras e IDs do rebanho após salvar e carregar em memória a cada 28 dias e no fim. O roteiro continua no estado original.

## Como interpretar

- **Saída 0** indica execução válida sem as quedas monitoradas. Recuo, KO, falta de munição e bloqueio de missão aparecem em `fim`. Uma vitória exige vencer a Fonte.
- **Saída 1** indica erro técnico ou queda em relação à referência. Confira `erro`, `perdas` e os valores de `delta` (atual menos referência). São alertas de queda chegar a andar inferior, perder uma vitória ou terminar o período rural com menos ouro. Investigue se a mudança foi intencional antes de substituir a referência.
- **Saída 2** indica entrada inválida, arquivo de destino existente ou referência incompatível.

A amostra inicial teve 16 recuos por vida baixa, um arqueiro sem flechas e um mago parado no andar 19 pela missão O Guardião da Água. Nenhuma das 18 campanhas venceu. A automação de combate não resolve essa missão. Não use esses números para estimar a dificuldade para pessoas ou validar a campanha inteira. Teste controles, caminhos, legibilidade e diversão na interface.

## Movimento do elenco na versão padrão

Rode `node prototipo/testes/navegador.cjs --sprites-padrao --movimento` com Chrome ou Edge. A entrada normal do protótipo deve carregar os 30 moradores e o herói. O cenário verifica a identidade do desenho em oito direções e gera imagens em `Library/`.

- Em `movimento-elenco-1.png` e `movimento-elenco-2.png`, cada linha traz quatro amostras de marcha diagonal, quatro de trabalho e seis de ataque frontal. As colunas de trabalho do herói usam a picareta.
- Em `movimento-gurd.png` e `movimento-gurd-pesado.png`, cada linha mostra uma direção. Confira a elevação, a passagem diante do peito e a volta à guarda. A terceira linha é a vista frontal. O cenário percorre 101 instantes por golpe nessa vista e verifica o alinhamento da mão de apoio com o cabo, com tolerância de 1,5 unidade de desenho.

As grades usam poses controladas. Confira também a câmera jogável, o alvo e a oclusão antes de aprovar uma animação de combate.

## Combate de aliados

Na raiz, comece pelo cenário de caverna para mudanças de IA, recarga, abertura de dupla ou ataque de companheiro.

```sh
node prototipo/testes/simular-tecnicas-caverna.cjs
node prototipo/testes/simular-aliados.cjs
node --test prototipo/testes/auras27.test.cjs prototipo/testes/escolas-aliados.test.cjs prototipo/testes/grimorio.test.cjs prototipo/testes/grupo-campanha.test.cjs prototipo/testes/pares-campanha.test.cjs
```

O primeiro simulador usa o mundo 713, andar 1, com encontros livres, decisões táticas e lançamentos nas oito direções. Os CSVs ficam em `prototipo/evidencia/tecnicas-elenco/`. O segundo usa uma arena controlada com os 30 aliados e 120.000 XP por aliado. Deve observar 360 ativações sem consumir recursos nem dar prática ao herói, 30 recargas preservadas após salvar e carregar e 30 escolhas de golpe pesado diante da postura quebrada.

Para observar técnicas, `setup.stationary` usa uma pausa de 100 segundos no alvo de treino. Reservar `postureStun` para cenários de guarda aberta, pois afeta a decisão de carregar o ataque. Para comparar dano, acompanhar o impacto e verificar se a carga é equivalente.

## Percursos urbanos e desvios

Execute na raiz ao alterar a malha urbana, a colisão ou o movimento dos moradores.

```sh
node prototipo/testes/auditar-vias-cidade.cjs
node prototipo/testes/simular-desvios.cjs
node --test prototipo/testes/circulacao-ruas.test.cjs prototipo/testes/caminho-ruas.test.cjs prototipo/testes/desvios-cidade.test.cjs
```

A auditoria percorre cada par ordenado de destinos e exige piso livre e chegada exata. A regressão da taverna ao Arquivo também verifica os dois sentidos com oito amostras por pixel do mundo e exige que a quina original continue bloqueada.

O simulador de desvios usa Renko e a escala da cidade em nove trechos nos dois sentidos. Cada atualização de 1/30 s exige piso livre e deslocamento de até 55/30 na escala física. Cada percurso tem até 800 atualizações para chegar a menos de uma unidade do destino. A busca de contorno divide o trabalho por tempo de CPU, portanto o total de quadros pode variar. O teste de espera por um destino ocupado continua separado.

## Trajes e dormitórios dos moradores

Execute na raiz do projeto ao mudar equipamento, desenho articulado, rotinas ou acesso aos quartos.

```sh
node prototipo/testes/simular-trajes.cjs
node prototipo/testes/simular-quartos.cjs
```

O primeiro cenário percorre 30 moradores em oito direções e 20 fases de marcha com espada. Verifica mãos livres, pele, ausência de painel civil na armadura e comprimento projetado da lâmina. Mella e Gruta trocam de armadura e voltam ao traje original. Mella deve recuperar as mangas articuladas, sem trazer a tábua e o pão para a frente da arma. A simulação verifica comandos de desenho. A aprovação visual continua separada.

O segundo cenário usa o dia 1 às 3h com `mq_act3_05_fragment_of_life` concluída. Segue os 30 moradores da soleira à cama e de volta, incluindo os trajetos dos postos de serviço. Confere a chave individual e tenta atravessar cada uma das 23 portas das 21 casas por rota pública nos dois sentidos. As tentativas públicas devem retornar caminhos vazios. O relatório de falha identifica o morador e a casa ou a porta.

## Manutenção da cobertura

Em `lotes-iso.test.cjs`, quatro testes deram lugar a uma verificação comum dos lotes 26, 27, 29 e 34. A pose de cada especial é calculada uma vez, preservando os contatos e índices por direção. A suíte passou de 47 para 44 casos, com 117 verificações repetidas a menos. Os três cenários de `temporada-fazenda.test.cjs` continuam cobrindo caixa, save, culturas e comparação anual.

```powershell
node --test prototipo/testes/lotes-iso.test.cjs prototipo/testes/temporada-fazenda.test.cjs
```

## Vida e crise familiar

Execute `node prototipo/testes/simular-vida.cjs`. A entrada prepara o dia 113, a semente 17, o andar 95 e os requisitos da missão. Os encontros com as equipes usam posições preparadas e ações reais. A simulação compara duas rotas sem par e cinco para cada voluntário entre Liora, Alaric, Savra e Thalindra. A inclusão exige namoro ou compromisso, a Litania concluída e aceitação explícita.

As 22 rotas passaram. Esperar 28 dias preservou os moradores. Antes do prazo e antes da integração, as opções correspondentes ficaram indisponíveis. Foi possível voltar antes da descarga, recarregar a revisão e concluir apenas uma vez. A válvula protegeu Pip, o arquivo protegeu a pessoa voluntária e as duas equipes juntas permitiram escolher onde ficar. A simulação conferiu ausências, visitas, companhia ou espaço, fechamento antecipado de Gruta e 12 dias de agenda após a decisão. A despedida narrada por Yael distingue a entrega anterior do embrulho.

Execute `node prototipo/testes/navegador.cjs --vida` para repetir a revisão com Pip e Liora em risco. Em 412 × 780, o aviso apareceu junto dos botões. Voltar preservou os moradores e confirmar aplicou o desfecho. Captura local em `Library/vida-risco.png`.

A suíte social e de campanha passou em 415 testes. O simulador da Memória manteve 18 cenas em 28 dias em cada uma das cinco sementes. Ainda falta medir a descoberta espontânea das equipes numa campanha contínua e acompanhar as consequências até os finais.

## Vida em família

Execute `node prototipo/testes/simular-familia.cjs`. A simulação começa com compromisso preparado, semente 17, dia 15 para os pares iniciais, dia 71 para Maelor e 86 para Nymirian. Usa as ações de conversa e descanso, avança o relógio e recarrega o save. A posição de encontro é preparada. A conquista anterior do compromisso e a descoberta sem ajuda ficam fora dessa simulação.

As 12 rotas passaram. Namoro sozinho não abriu votos. O caderno lembrou uma escolha do casal no aniversário. Recusar ou cancelar a adoção preservou a casa sem filhos. A chegada exigiu nova confirmação após sete dias e a primeira história da criança ficou disponível após 28 dias. Pip recebeu o desenho pelo correio. Na rota de Liora, o simulador verificou a cantiga com bebê e com criança, dois irmãos, cartas distintas e ausência. Na de Alaric e Savra, o segundo casamento ficou indisponível até a conversa sobre dividir a casa. O protótipo usa adoção, até duas crianças por casa e duas etapas de crescimento. Os prazos são parâmetros de prototipagem.

Execute `node prototipo/testes/navegador.cjs --familia`. No dia 35, ao meio-dia, com sol, o personagem caminhou até Savra. A conversa sobre a barraca usou a possibilidade de chuva e registrou a escolha de afastar a mesa. Captura em `Library/familia-savra.png` a 412 × 780. Regressão complementar de 415 testes e 22 rotas de Vida concluída. O foco desta rodada são diálogos e interações domésticas, sem sprites ou rotinas físicas novas para crianças.

## Presença da família na fazenda

Execute `node prototipo/testes/simular-presenca-familia.cjs`. Com semente 17, dia 215, casamento e adoções preparados, os 12 pares passaram pela agenda e pelo resolvedor de corpos. Em dias livres, os diurnos chegam às 7h e passeiam das 8h às 9h. Yael e Maelor ficam em casa das 11h às 12h e das 18h às 19h, com passeio das 17h às 18h. Sob chuva ficam dentro. A criança acompanha o adulto no passeio e o bebê permanece no berço. O sono segue a rotina descrita em [Noites na cabana](#noites-na-cabana).

Cada trecho de circulação verifica 96 quadros de 0,1 segundo, apoio livre e separação. Os cenários incluem as quatro plantas padrão com Savra, turno, convite, festival, ausência, dois parceiros, irmãos e sono. Todos passaram. A simulação de convivência anterior, o auditor de articulados e 471 testes complementares também passaram. As posições de móveis personalizadas não foram esgotadas.

Execute `node prototipo/testes/navegador.cjs --presenca-familia`. Na câmera de 730 × 510, a partida preparada no dia 103 permitiu conversar com Savra, interagir com a criança e sair da cabana. No dia 131, os irmãos apareceram no caminho com Savra. Foi possível entrar novamente e conferir o repouso às 21h. Capturas locais em `Library/presenca-casa.png`, `Library/presenca-quintal.png` e `Library/presenca-noite.png`. A arte infantil recebeu uma nova versão na rodada noturna. A troca entre a cidade e a fazenda segue o relógio, sem simular a caminhada entre mapas.

## Noites na cabana

Execute `node prototipo/testes/simular-presenca-familia.cjs` com os mesmos marcos preparados da rodada de presença. O cenário confirmou que os 12 pares casados dormem na cabana e que a remoção dos votos preserva o endereço da cidade. Os diurnos encerram o dia às 22h e acordam às 6h. Depois da noite da cópia, Thalindra descansa das 23h às 7h. Yael e Maelor mantêm o turno inclusive à 1h59 e descansam das 2h às 10h. O turno de festival e a ausência têm prioridade. Não há conversa comum durante o sono. A interação no leito usa um detalhe doméstico após o costume do casal. A simulação comparou as posições das crianças antes e depois de os adultos diurnos acordarem e verificou a ocupação com dois pares.

Use `node prototipo/testes/navegador.cjs --presenca-familia`. Além do circuito da fazenda, a câmera de 730 × 510 registrou Savra às 22h do dia 131 e às 6h do dia 132. O jogador caminhou até o leito e viu a lembrança do livro de Savra. As primeiras imagens mostraram a crista escondida pela manta e uma criança encoberta no despertar. A revisão seguinte mostrou o perfil e os leitos infantis estáveis. Ver `Library/presenca-repouso.png` e `Library/presenca-acordar.png`.

A arte das crianças usa peças próprias desenhadas no Canvas. O movimento de pernas e braços depende da distância real no piso. O bebê usa berço e os irmãos têm cores e penteados distintos. A passada desta versão usa vista frontal e espelhamento, sem as oito vistas completas dos adultos. O auditor de articulados continua cobrindo o elenco original. Restam a revisão visual dos demais parceiros, as plantas muito mobiliadas e a avaliação humana das animações.

## Grade de campanha

Na raiz, execute em sequência

```sh
node prototipo/testes/auditar-articulados.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --grade-campo
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual
```

A captura usa os kits do Grimório com articulados=1. A marcha passa por GrupoCampanha.draw e a prévia de ofício aplica o acabamento dos companheiros ao gesto de trabalho. A cidade mantém seu desenho civil. Para conferir apenas alguns atores, acrescente --npc=npc_gurd,npc_sael à segunda linha. Esse recorte fica em Library/GradeCampo sem publicar.

Esperado e observado nesta revisão em evidencia/elenco-campo/captura.json — 30 NPCs × 2 ações × 8 rumos × 24 fases, uma pintura por fase, personagem e rumo correspondentes, dois lados com articulações finitas, variação de pose e margem positiva. A primeira captura cortava a vara de Sael para leste na fase 12. Com 224 px a menor margem foi 16 px antes do recorte da página. O navegador deve carregar 480 folhas por ação, personagem e direção combinados, filtrar Sael e abrir os vídeos de habilidades, equipamento e IA do primeiro cartão. Estes testes não aprovam anatomia nem revalidam o dano dos vídeos existentes.

### Revisão de estatura da grade

A revisão seguinte substituiu o recorte variável por uma janela de 184 px para todos. Com os comandos acima, o simulador gravou 11.520 quadros e margem mínima de 22 px antes do recorte de 20 px. A mediana frontal da faixa central na marcha foi de 54 px para o Peregrino, 76 para Sael, 92 para Zrix, 60 para Brumdar e 83 para Gurd. Os 26 companheiros comuns com folha HD usam WebP. Nymirian usa o PNG e os três atlas especiais seguem a seleção de rig-em-campo.js. Consulte fontes por ator em captura.json e assinaturas dos arquivos em fontes.json.

Para testar a escala em combate no mundo 713, piso 1, execute

```sh
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --npc=npc_brumdar,npc_gurd,npc_sael,npc_zrix,npc_vaalara_wanderer_01
node prototipo/testes/dupla/montar-ia.cjs
```

Os 120 encontros com o batedor cobriram leve, pesado e habilidade em oito rumos para cada um. Após retirar a compensação vertical do martelo e ajustar a mira norte de Brumdar, os 32 ataques de martelo registraram contato no dano. Os demais vídeos de equipamentos e ciclos de habilidades desses cinco foram gravados antes do ajuste. As versões anteriores de IA estão em historico/npcs/ia-antes-porte.

## Regravação de equipamentos e ciclos por porte

Execute na raiz depois da Grade de campanha. Preserve os vídeos publicados em um histórico separado antes de substituí-los. A captura de equipamentos usa a câmera do mundo 713, piso 1-1, sem inimigo para a troca de roupa. Nos ciclos o batedor kobold começa com 200 PV. Só uma técnica é liberada por vez, com a preparação de eco para N2 e N4. A simulação avança 50 ms por passo. Amostras de 100 ms, ou 500 ms na cauda marcada 5×. A saída pode manter o efeito de barreiras sem prazo.

```powershell
node prototipo/testes/auditar-articulados.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig
node prototipo/testes/dupla/montar-elenco.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --ciclos --porte --refazer
node prototipo/testes/dupla/montar-ciclos.cjs --porte --publicar
& ./prototipo/testes/dupla/rever-porte.ps1
& ./prototipo/testes/dupla/rever-porte.ps1 -Efeitos
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --trajes-atuais
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --ciclos
```

A primeira captura desta revisão começou em Library/CiclosPorte vazia. Usamos --lote=0 até --lote=5 para dividir os NPCs por índice no Grimório. Para repetir só as técnicas alteradas use --refazer --ids=O03,O20 e --npc com os IDs completos separados por vírgula. Refaça a montagem e as pranchas depois de todos os lotes. A opção --pranchas --parcial permite inspecionar o material antes da publicação. A pasta Library/Ciclos30 pertence ao comparativo histórico.

Esperado e observado nesta revisão — 30 × 1.024 casos de geometria, 150 conjuntos, 360 vídeos de 12 técnicas por NPC e 2.880 ciclos com o aliado, direção, inimigo, pulsos e dissipação conferidos. Os 390 vídeos diferem dos anteriores e são posteriores às capturas que lhes deram origem. O navegador validou os 150 atalhos de conjunto e os 2.880 saltos de direção. Os picos servem para triagem. Confira o [parecer individual](../evidencia/elenco-campo/revisao.md) e a [metodologia](../evidencia/ciclos-elenco/revisao.md).

## A resposta dos vivos · N2 a N4

Rode `node prototipo/testes/lab/continuidade.cjs` para os recortes com recarga e depois `node prototipo/testes/navegador.cjs --ritmo-fonte` para a interface. O primeiro usa pontos de controle e vitórias preparadas. O segundo usa perfil temporário do navegador. Consulte [o painel](../evidencia/MATURIDADE.md) para escopo e limites.

## O dia seguinte · N5

Use `node prototipo/testes/lab/continuidade.cjs --n5` e depois `node prototipo/testes/navegador.cjs --ritmo-fonte`. O primeiro compara três cópias de cada um de 16 estados e isola os encontros de Ithryndor com recursos ampliados. O segundo confirma os finais na interface e avança o relógio para conferir a manhã seguinte. São recortes, sem campanha completa. [Resultados e limites](../evidencia/MATURIDADE.md).

### Trabalho dos companheiros na galeria

1. Execute `node prototipo/testes/auditar-articulados.cjs` antes e depois. O relatório de marcha permaneceu idêntico nesta revisão.
2. Execute `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --grade-campo`. A grade usa o primeiro ofício de cada perfil, 8 direções, 24 fases e a escala de campanha. Esperado e observado nos 5.760 quadros de trabalho e 5.760 de marcha, com duas cadeias de membros por pose, coordenadas finitas, movimento por ciclo e margem maior que 20 px. A menor margem foi de 22 px. As 240 folhas de trabalho diferem dos arquivos em `historico/npcs/oficios-porte5`.
3. Execute `node prototipo/testes/piloto-protagonista.cjs --elenco --oficios` para a prévia civil. O cenário terminou sem erros. Com as capturas de equipamento e efeitos em Library, execute `./prototipo/testes/dupla/rever-porte.ps1` e repita com `-Efeitos` para renovar as pranchas individuais.
4. Execute `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual`. A comparação carregou os 30 pares nas 8 direções e passou na verificação de arquivos, períodos, pausa, avanço de quadro, filtro e vídeos. Abra [a comparação](../elenco.html?oficios=1&comparar=1). O modo de comparação reaplica a mesma duração às duas versões para isolar o desenho e a pose.
5. Inspeção visual por amostragem na grade frontal e nas poses 4 e 12 de perfis, diagonais e vistas axiais, com atenção aos cabos de Gurd, Brumdar e Nimble e à linha do Sael. A aprovação estética do elenco segue aberta. O cenário de grade não exercita combate ou a duração real de uma jornada.

### Sprites de 27 companheiros em avaliação

- Execute `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --grade-campo --atlas27` e depois `./prototipo/testes/dupla/rever-atlas27.ps1`. A opção mantém Gurd, Brumdar e Sael fora da seleção e preserva elenco-campo como controle. Marcha e primeiro ofício, oito rumos e 24 fases renderizaram 10.368 quadros. Os 27 mantiveram o porte e as medianas de altura. A margem mínima de 22 px supera o corte de 20 px. Nenhuma das 432 folhas repetiu a referência inteira. O relatório de `node prototipo/testes/auditar-articulados.cjs` ficou idêntico antes e depois.
- Valide a [galeria](../elenco.html?atlas27=1&comparar=1) com `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual --atlas27`. Confira também sem a opção final para preservar a versão padrão. Consulte a [revisão individual](../evidencia/atlas27/revisao.md). A grade agora verifica o atlas fornecido pela partida. A referência anterior à integração está em `historico/npcs/antes-atlas27`.

### Integração e combate dos 27

Na raiz do projeto, com Chrome e o FFmpeg local já presentes, preserve os registros de referência em Library/IA30 e Library/CiclosPorte. A segunda coluna de CiclosPorte é o antes correto para manter os mesmos efeitos. Confira o hash das fontes antes de reutilizar capturas. Passe --refazer para renovar os ciclos quando a arte mudar.

```powershell
node prototipo/testes/auditar-articulados.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --grade-campo --atlas27
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --atlas27
node prototipo/testes/dupla/videos-ataques27.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --atlas27 --ciclos
node prototipo/testes/dupla/montar-ciclos.cjs --atlas27 --publicar
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual --atlas27 --videos27
```

Para distribuir os ciclos use --lote=0 até --lote=5 uma vez cada. A opção --atlas27 abre a partida sem o parâmetro de prévia. Compare os 27 trajes iniciais nas oito direções com o batedor kobold do piso 1-1. O cenário de ataques exige o ID da arma própria, o quadro do dano, o inimigo visível e o instante de perda de PV. O cenário de habilidades percorre as 12 técnicas com efeitos de cada kit, incluindo preparo para N2 e N4, passo de 50 ms e dissipação. Confere os pulsos esperados e a série de tempo, pulsos e PV contra a captura anterior. Os atalhos devem abrir o instante inicial de cada rumo em todos os vídeos. Os filmes de troca de armadura foram atualizados no cenário abaixo.

Resultados registrados na [revisão do elenco](../evidencia/atlas27/revisao.md). A captura da grade reproduziu os 432 arquivos da proposta. A abertura sem parâmetro foi conferida em Alaric, Mella, Peregrino e Zrix. Os 432 ataques coincidiram com os registros anteriores. O relatório de marcha manteve o mesmo hash e os 26 testes existentes de elenco passaram. A verificação automática de seleção de traje diferencia o vendedor civil da caverna do mesmo ID na equipe.

### Troca de armaduras dos 27 com atlas individual

```sh
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --atlas27
node prototipo/testes/dupla/montar-elenco.cjs --atlas27
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --trajes-atuais
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual --atlas27 --armaduras
```

Para repetir só Savra, acrescente `--npc=npc_savra` ao primeiro comando. A captura foi dividida em lotes por NPC. Mundo 713, piso 1-1 sem inimigos, câmera do protótipo em escala de jogo. Esperado em cada rumo: cinco IDs de armadura distintos e retorno idêntico ao original. Conferir também variante, arma, escudo e a margem de três pixels em 256 × 240.

Resultado: 27.648 casos, 1.080 combinações de personagem, traje e direção mais 216 retornos. Das 41.472 vistas renderizadas, nenhuma atingiu a margem. As 6.912 vistas de retorno coincidiram com as iniciais nas tiras PNG antes da compressão. Os 27 filmes têm 192 quadros a 20 fps. A galeria do atlas conferiu 162 atalhos e 432 pares de folhas. A geral conferiu 30 vídeos, 150 conjuntos e 27 retornos. Gurd, Brumdar e Sael mantêm as gravações anteriores.

A revisão visual independente por amostragem indicou risco de corte na arma longa. Após ampliar o enquadramento, conferimos no MP4 da Savra o traje original e a lança com túnica arcana. Veja [as costas](../evidencia/atlas27/savra-costas.png) e [os vídeos](../elenco.html?atlas27=1&armaduras=npc_savra). A aprovação artística humana continua pendente.

### Panorama do elenco completo

Na raiz, preserve as folhas anteriores em Library/AntesFinal30 antes da primeira captura. Use a mesma versão do jogo nos dois tamanhos da grade. O cenário de batalha usa o mundo 713 do banco de alcance.

```sh
node prototipo/testes/auditar-articulados.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --grade-campo
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --grade-campo --atlas27
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --revisao30
node prototipo/testes/dupla/panorama30.cjs
./prototipo/testes/dupla/rever-atlas27.ps1
./prototipo/testes/dupla/rever-porte.ps1
./prototipo/testes/dupla/rever-porte.ps1 -Efeitos
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual --grupo30
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual --atlas27
```

Resultado observado na rodada conjunta

- A marcha manteve o hash anterior. As 11.520 poses de marcha e ofício têm dois membros por lado verificados pelo rig, movimento e margem mínima de 22 pixels. As 432 folhas comuns coincidem byte a byte. Mudaram apenas 26 das 480 folhas (oito de trabalho por ferreiro, oito de pesca e duas de Nymirian em S).
- A inspeção independente amostrou 720 poses e revisitou os quatro achados. [Confira as correções](../evidencia/elenco-campo/revisao.md). A elevação extra nos martelos em N vinha do equipamento. A escala permaneceu igual.
- 240 leves e 240 pesados com redução de PV, 240 técnicas da IA com ativação, contra o batedor kobold. O montador exige contato para espadas e martelos, confere o ID da arma, o alvo, o rig e o rumo. As capturas são duelos separados. Esta rodada não repete a matriz das 12 habilidades.
- A galeria reproduziu cinco MP4 com 40 atalhos. As duas seleções carregaram nas oito direções. Verificação humana final pendente.

### Ciclos dos 30 com as sprites atuais

```sh
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --ciclos --revisao30 --refazer
node prototipo/testes/dupla/montar-ciclos.cjs --revisao30 --publicar
./prototipo/testes/dupla/rever-porte.ps1 -Efeitos -CiclosFinais
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --elenco-visual --ciclos30
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --ciclos
```

Use os lotes --lote=0 até --lote=5 na captura para distribuir os IDs. A primeira execução usou Library/CiclosFinais30 vazia. Ao retomar o mesmo lote sem mudança, omita --refazer para pular as combinações já concluídas. Para repetir só os efeitos corrigidos, use --refazer --ids=M01,M03,M08,M23,J2. Para montar em paralelo à captura use --acompanhar sem --publicar e faça a publicação completa após a última regravação.

Mundo 713, batedor kobold de 200 PV, recargas isoladas, resposta do batedor adiada. Resultado esperado e observado em 30 NPCs × 12 habilidades × 8 direções, 2.880 séries de tempo, pulsos e PV iguais às respectivas referências. Foram 3.808 pulsos e 109.176 pares de quadros. A montagem com --publicar compara o trio com CiclosPorte e os demais com CiclosAtlas27. A [revisão](../evidencia/ciclos-finais30/revisao.md) separa medidas da inspeção de poses e identifica a limitação da muralha de gelo. A rodada integra o protótipo em cenário controlado e não cobre campanha ou Unity.

## Referência visual v1

**Consolidação da etapa 2B.** A conferência integral encontrou duas divergências de código entre a referência e o jogo. Em `combate-animado.js` mudaram os efeitos dos inimigos, incluindo pilares e sopro. Em `grimorio.js` mudaram os deslocamentos e as recargas das técnicas. O manifesto e os 1.008 arquivos congelados foram preservados. A execução com `--conferir-v1` reproduziu as 480 folhas de caminhada e trabalho. A revisão visual dos ciclos de combate continua pendente. O resultado histórico abaixo se refere à captura original.

Na raiz, execute `node prototipo/testes/dupla/referencia30.cjs`. O SHA-256 do manifesto e dos 1.008 arquivos da cópia local em `prototipo/historico/npcs/referencia-v1/` deve conferir com a versão ativa. A verificação passou. Como controle negativo, as folhas anteriores da Savra em `antes-atlas27` produziram 16 divergências. Preserve o histórico fora das pastas de publicação. Não substitua a v1.

Execute `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --grade-campo --conferir-v1`. Resultado esperado e observado de 480 folhas idênticas, 30 NPCs × 8 direções × caminhada e trabalho, 24 quadros por folha. Esse modo encerra antes da publicação. Se divergir, inspecione os candidatos em `Library/GradeCampo`. Para combate compare também gravações novas com os vídeos congelados. Um vídeo preservado não demonstra que o jogo atual o reproduz.

### Poderes e criaturas

Consulte [cenários, comandos, resultados e limites](../evidencia/auditoria-poderes/revisao.md). Comece pela simulação do encontro. O visor complementa a análise com seis instantes e a galeria permite localizar cada ID. Não aprove um golpe apenas por ter pixels no visor.
