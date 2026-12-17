# Estúdio 51 · comparação de 17 de dezembro de 2026

**O objetivo de reconstrução integral do protótipo web segue em aberto.** Esta entrega é isolada. O uso em outras sessões e o projeto Unity permanecem inalterados.

## Provas e critérios

| Critério original | Resultado | Evidência |
|---|---|---|
| 1. Recriar o jogo inteiro a partir do editor vazio | Parcial | Cindar começou em Jogo livre. 538 operações de formulário, 21 tabelas e 65 imagens. A campanha chega aos três finais. A equivalência de todos os sistemas e de todos os conteúdos ainda falha. |
| 2. Publicação independente | Passou | Os dois jogos abrem localmente. Os HTML exportados do editor vazio e os republicados após reabrir cada projeto coincidem byte a byte. A publicação contém apenas módulos da engine e dados. |
| 3. Equivalência visual, mecânica e de gravações | Reprovada | A galeria mostra as diferenças em três locais. A conversão dos dados web v2 é parcial. A campanha usa arena e caverna tática, com regras diferentes das originais. |
| 4. Outro RPG com uma regra inédita | Passou | Orla de Cristal usa câmera isométrica, quatro fluxos, 169 operações e nenhum recurso externo. Uma função guarda uma nota numa fila. Três passos disparam um evento que consome a nota e muda o estado da luz. A torre exige esse estado. A batalha opcional aceita Brasa e respeita a recarga. |

## O que foi feito pelo editor

Os casos de prova partem de ModeloRotas nulo. provas51.cjs opera controles e seletores de arquivo do Chrome. A montagem usa artes e dados preparados previamente, sem carregar o JSON de um jogo pronto nem injetar estado no motor. A preparação dos materiais reaproveitou registros de autoria da edição anterior e extração automatizada dos catálogos e coordenadas de arte do protótipo. O roteiro Montagem.html é uma ajuda para repetir os passos. Estudio.html abre sem roteiro. A automação dos testes e a criação das ferramentas exigiram programação.

A cópia tem quatro regiões, 27 construções, 31 rotinas, 33 pessoas na tabela social, 374 falas, 793 respostas, 28 lojas, 62 receitas, 178 tipos de inimigos e 45 habilidades. Há 370 registros de itens, incluindo seis novos vínculos auxiliares. Todos os sete itens do RPG usam a mochila de Vida. As quantidades de registros não são uma medida de fidelidade.

## Diferenças que impedem a aprovação

- Mapas e arte. A cópia usa a câmera frontal elevada autorizada, com os demais projetos isométricos por padrão. O atlas incorpora portas, fachadas, vegetação e barreiras. Algumas casas que compartilhavam uma fachada têm lotes separados. Distribuição dos lotes, escala, decoração, esconderijos, planos de colisão e interiores ainda diferem. A prova visual é por captura, sem certificação de cada oclusão ou porta.
- Jogabilidade. Combate em arena e exploração de andares por comandos não reproduzem as mesmas batalhas em movimento, fases de chefes, IA, equipamento individual nem todas as consequências das escolhas. Persistem diferenças nas rotinas, profissões, animais, preços, prazos e durabilidade.
- Interface e som. A moldura clássica possui barras dinâmicas de vida e mana, experiência e atalhos. Os menus, controles, música e vozes diferem.
- Gravações. A migração v2 lê região, coordenadas normalizadas, dia, ouro, nível, XP, vida, mana e itens reconhecidos. Seleciona uma célula alcançável próxima. A classe inicial limita vida e mana. Não converte hora, terreno, expedição, distribuição de pontos, equipamento, relações, tarefas ou narrativa. O arquivo de origem nunca é alterado. A restauração nativa da engine usa histórico com assinatura e validação.

## Arquivos e validação

No repositório, veja prototipo/engine/ventos. O guia descreve o uso dos controles. A câmera e a circulação estão em paisagem.js, vista.js, casas30.js e fisica30.js. A autoria usa editor.js, editor.html, planilhas51.js, imagens50.js, atlas50.js e aula51.js. A publicação usa publicar.cjs e distribuir51.cjs. Vida e RPG usam vida50.js e rpg50.js. A interface e a gravação usam telas30.js, jogar.js, motor.js e rotas.js.

A suíte do README inclui oficina51.test.cjs, estoque51.test.cjs, atlas50.test.cjs e frente51.test.cjs. Para repetir a campanha no motor, execute a partir da pasta ventos em PowerShell.

```powershell
$env:CINDAR50_JSON = (Resolve-Path provas51/cindar50.json).Path
$env:GRAVACAO50 = Join-Path $env:TEMP ("escolha-" + [guid]::NewGuid() + ".json")
node --test referencia50.test.cjs
```

O navegador.cjs aceita o caminho do HTML local e um modo. cindar51 e orla51 usam o editor vazio. reabrir50 confere a republicação. jogo50 e prova50 cobrem exploração, NPCs, cultivo, combate e caverna. finais50 usa a gravação exportada pelo percurso do motor. liberdade50 joga Orla. atlas51 usa o editor de Cindar. migrar51 importa uma gravação da cidade em um perfil de teste. original50 captura o protótipo em perfil isolado. guiaC e guiaO operam a montagem guiada. galeria50 verifica a galeria.

Unity validation: NOT RUN
Reason: escopo web isolado
Command attempted: nenhum
Residual risk: Unity compile not validated locally
