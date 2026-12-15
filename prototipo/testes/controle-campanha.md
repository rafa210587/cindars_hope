# Jogar a campanha com controle e toque

[Spec](../../.specs/a_implementar/spec_prototipo_controle_toque_v1.md) · [Campanhas por semente](controle-pocoes.csv) · [Paisagem](../evidencia/controle-toque.png) · [Retrato](../evidencia/controle-retrato.png) · [Cinto](../evidencia/controle-roda.png)

## Comandos

Use um controle de mapeamento padrão reconhecido pelo navegador. Ative a janela do jogo e aperte um botão. Em um telefone, abra o jogo em paisagem para manter o mapa maior. As opções ficam em **Jogo pausado → Controles**. O navegador guarda posição, escala, opacidade, zona morta, mira assistida, atribuições dos botões e preferências de dose neste dispositivo. Os conjuntos de armas pertencem à partida.

| Ação | Controle padrão | Toque |
|---|---|---|
| Andar | Analógico esquerdo | Direcional ou chão |
| Interagir, cultivar e abrir portas | A, segure para carregar ferramentas compatíveis | Botão contextual, ferramentas de campo |
| Abrir ferramentas, escolher ferramenta | X, depois LB ou RB | Barra rural |
| Insumo e tamanho de ação | ↑/↓ e ←/→ | Seletores da barra |
| Esquivar | B | Dash na caverna |
| Ataques e magia | X, Y, RB | Atacar, Pesado e Magia |
| Guardar e aparar | Segurar LB de frente para o golpe | Segurar Guarda |
| Mirar e travar | Analógico direito, LT para apontar sem assistência e R3 para travar | Mira ou arrastar uma técnica |
| Usar os quatro talentos | RT com A, B, X ou Y. Soltar o botão da técnica para confirmar | Segurar e arrastar. Soltar para confirmar, afastar até a borda vermelha para cancelar |
| Doses | ↑ ou ↓ na caverna | Frascos rápidos |
| Escolher outro atalho | Segurar a direção e apontar com um analógico, depois soltar | Segurar o frasco, arrastar até o item e soltar |
| Conjuntos de armas | ← ou →. Sem conjunto, percorre as armas do arsenal | Equipar na ficha |
| Painéis e mapa | View, Menu para mochila, L3 para mapa | Menus do jogo |
| Preferências | View e depois Menu | Menu superior |
| Navegar | Direcional ou analógico, LB/RB em ordem, X/Y rolam, A confirma, B retorna | Tocar e rolar |

As duas doses usam a mochila existente. Defina até seis atalhos de consumíveis. Um vínculo explícito permanece no mesmo atalho mesmo se a pilha acabar. No automático, a vida prioriza a poção média abaixo de 51% e a pequena acima disso. A outra dose procura mana e depois bebida de vigor. No teclado, use Z e V para as doses e R para travar. Na caverna, beber reduz a velocidade para 45% da marcha atual. Uma esquiva válida cancela antes do débito. A recarga começa na conclusão. Uma partida recarregada perde o preparo incompleto e preserva recargas em curso.

## Calibração de poções

420 tentativas em sete rodadas de 60. Mesmas 15 sementes, quatro distribuições solo, lojas, XP de encontros, 200–400 ms de reação simulada e 6% de avisos perdidos. Cada linha usa 15 tentativas por coluna. Cada célula mostra **chegadas ao andar 100 / vitórias na Fonte**.

| Rodada | Espada | Arco | Mago | Espada ágil |
|---|---:|---:|---:|---:|
| A | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| B | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| C | 15 / 12 | 11 / 0 | 13 / 2 | 15 / 9 |
| D | 12 / 5 | 3 / 0 | 11 / 3 | 0 / 0 |
| E | 15 / 11 | 12 / 1 | 13 / 6 | 7 / 2 |
| F | 15 / 12 | 11 / 3 | 7 / 2 | 11 / 5 |
| G | 14 / 10 | 11 / 4 | 10 / 3 | 8 / 4 |

Tempos em segundos na ordem pequena, média e grande. A simulação compra pequenas e médias. A grande foi verificada em testes de regra.

| Rodada | Preparos | Recargas | Comportamento |
|---|---|---|---|
| A | 0,45 / 0,65 / 0,9 | 3 / 4 / 6 | Estratégia anterior, aguardando o preparo |
| B | iguais a A | iguais a A | Em chefes, recuar com 56% de vida. Tentar esquivar antes da dose em contato próximo |
| C | 0,15 / 0,25 / 0,4 | 1 / 1,5 / 2 | Recuar com 55% em qualquer confronto |
| D | 0,25 / 0,4 / 0,65 | 2 / 3 / 5 | Estratégia de C |
| E | 0,2 / 0,3 / 0,6 | 1,5 / 2 / 4 | Arqueiro busca manter 130 px durante a recarga da arma |
| F | iguais a E | iguais a E | Recuar com 50%, preferir média abaixo de 55% em chefe e 51% nos demais |
| G | 0,2 / 0,3 / 0,6 | 1,7 / 2,3 / 4 | Estratégia de F |

Escolhi G porque as quatro distribuições venceram e a diferença de vitórias entre os extremos caiu de dez na E e na F para sete. O mago e a espada ágil ainda exigem mais cuidado. A rodada G teve 32 derrotas, sete recuos por pouca vida e 21 vitórias, dez no nível 77 e onze no 78. Entre quem alcançou o andar 100, a média de poções por tentativa foi 301 com espada, 375 de arco, 320 de mago e 363 com espada ágil. A espada tem vantagem nesta rota. A ágil chegou perto de esgotar os descansos. O volume de consumíveis continua alto.

Reproduzir a rodada G a partir da raiz, variando a semente segundo o CSV.

```
node prototipo/testes/campanha-builds.cjs C 192 loja trilha humano
node prototipo/testes/campanha-builds.cjs D 192 loja trilha humano
node prototipo/testes/campanha-builds.cjs M 192 loja trilha humano
node prototipo/testes/campanha-builds.cjs C 192 agil trilha humano esquivar
```

A rota posiciona o herói perto dos encontros e simplifica o trânsito entre andares, as compras e os descansos. Pode gastar um descanso acumulável por andar e dois adicionais por chefe. O simulador usa ações de domínio, termina ao integrar Esperança, perder ou ficar sem recursos e não envia comandos físicos. Variar a estratégia entre rodadas impede atribuir toda a diferença às poções.

## Verificação da interface

Em PowerShell, use uma das variáveis PROTO_CONTROLES, PROTO_FOCO_CONTROLE ou PROTO_CONTROLES_TOQUE com valor 1 por execução de `node prototipo/testes/navegador.cjs`.

- CONTROLES injeta um controle padrão no Chromium, inicia a campanha, percorre a introdução, ferramentas e mochila, testa RT, poção, guarda, troca da roda e desconexão. Exercita dois dedos, mira e uso de mana. Saves de teste isolam a derrota, o retorno, a entrada da mina e a confirmação de Proteger a Fonte por controle e toque.
- FOCO_CONTROLE verifica a navegação diretamente, inclusive quantidade, texto, seleção e saída dos painéis de grimório e companheiros.
- CONTROLES_TOQUE cobre ataque, magia, defesa, direção, interação com a escada, mudança de orientação e retorno ao desktop.
- O teste de mira cobre as 75 técnicas ativas nas patentes aplicáveis em oito direções, incluindo bloqueio por parede e cancelamento.

Pendente em hardware real. Jogar desde um save novo com controle físico e repetir em telefone, alternar retrato e paisagem, conversar, comprar, sair da fazenda, preparar habilidades, perder a conexão durante guarda, retomar, vencer e escolher um final. Os trechos simulados de navegador e as campanhas automatizadas são verificações complementares. Não foi feita uma jornada contínua do início ao final em dispositivo físico.
