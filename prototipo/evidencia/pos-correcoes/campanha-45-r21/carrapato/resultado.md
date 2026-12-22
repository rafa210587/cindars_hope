# Carrapato de Brasa no andar 46

Na incursão 117, o registro de combate mostra 32 impactos do especial do escorpião atribuídos a carrapatos no andar 46. O cadastro da criatura direcionava a IA ao conjunto do escorpião. O conjunto próprio do carrapato especifica uma mordida curta de fogo enquanto vivo e uma explosão no momento da morte. A explosão estava ausente. [Impactos da campanha e medições controladas](prova.json) · [Conjunto autorado](../../../../../Assets/_Game/Data/Enemies/ActionSets/actionset_enemy_ember_tick.asset) · [Especificação da explosão](../../../../../.specs/implementados/spec_fable_74_enemy_brain_blink_deathtrigger_runtime.md)

O protótipo passou a usar o conjunto do carrapato. Ele prepara a mordida por 0,25 s e tenta aplicar queimadura leve ao acertar, com chance de 70%. Ao morrer, a criatura deixa um círculo de um tile no chão por 0,20 s. A explosão de fogo atinge uma vez e tem 80% de chance de queimadura leve ao causar dano. A folha da criatura foi regenerada com as poses de mordida e pulso. [Mordida](../../../../../Assets/_Game/Data/Enemies/Actions/action_ember_tick_burning_bite.asset) · [Explosão](../../../../../Assets/_Game/Data/Enemies/Actions/action_ember_tick_death_pop.asset)

| Resposta no teste controlado de nível 46 | Distância ao centro na explosão | Vida |
|---|---:|---:|
| Abater corpo a corpo e esperar | 18 px | 100 → 86 |
| Abater e usar a ação de esquiva | 36 px | 100 → 100 |
| Abater de longe com Espinho de Gelo | 33 px | 100 → 100 |

No trecho final da campanha principal, a incursão 120 encontrou esses carrapatos no 45º andar. O pulso do e17 saiu a 27,48 px e o registro atribuiu 3 PV de dano ao efeito. Os pulsos do e15 e do e14 saíram a 34,23 e 34,83 px, sem impacto da explosão sobre o herói. A distância importante é a do jogador no instante do pulso. O primeiro lançamento de magia pode partir de bem mais longe e o carrapato continuar a se aproximar. [Posições e impactos no jogo](../pressao.jsonl)

O snapshot salvo durante o pulso o retomou e o consumiu uma única vez. A regressão preserva a investigação separada do Escorpião de Brasa e seus golpes antigos já anunciados. A suíte do protótipo passou em 546 testes. Os impactos anteriores vieram da campanha orgânica. As três respostas depois da correção foram medidas em cópias controladas do domínio web. O cadastro Unity da criatura ainda aponta para o conjunto antigo, ponto a transportar na integração do protótipo. [Teste do carrapato](../../../../testes/carrapato-r21.test.cjs) · [Cadastro Unity](../../../../../Assets/_Game/Data/Enemies/Roster/enemy_ember_tick.asset)
