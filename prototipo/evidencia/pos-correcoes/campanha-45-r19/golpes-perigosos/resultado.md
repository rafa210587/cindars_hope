# Dois ataques perigosos no andar 65

O campeão orc corrompido finca os pés, a pedra no peito acende e o chão marca um círculo de 80 px. A pancada sai após 1,35 s. A sentinela mecânica acende o olho e desenha uma faixa de 26 px de largura por até 160 px de comprimento. O feixe sai após 1,20 s na direção marcada. Paredes cortam a linha de tiro. Os dois golpes atingem uma vez. O afixo Frenético conserva a preparação completa. [Ficha do campeão e da sentinela](../../../../../docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md)

| Resposta do jogador | Pancada do campeão | Feixe da sentinela |
|---|---:|---:|
| Receber o ataque básico | 22 PV | 22 PV |
| Receber o especial | 66 PV | 60 PV |
| Segurar a guarda de frente | 33 PV | 30 PV |
| Segurar a guarda de costas | 66 PV | 60 PV |
| Acertar a defesa perfeita | 0 PV | 0 PV |
| Esquivar no momento do impacto | 0 PV | 0 PV |
| Sair andando da área marcada | 0 PV | 0 PV |

A comparação usa a mesma semente 41, andar 65, personagem com 100 PV e espada de aço, sem armadura e a 36 px da criatura. O cálculo anterior limitava a base de ataques de criaturas sem classificação de chefe a 20, atingindo tanto a pancada de base 32 quanto o feixe de base 23. Cada especial agora tem seu próprio multiplicador de impacto. A guarda contínua ainda consome vigor, deixando o personagem com 6 após a pancada e 31 após o feixe. [Medições reproduzíveis](comparacao.json)

## Gravações no Chromium

- Com o equipamento do personagem da campanha R17, ficar dentro do círculo derrubou a vida de 94 para 48. [Ver a pancada](pancada-controle.webp)
- Na mesma sala e com o mesmo equipamento, segurar W por meio segundo tirou o personagem da linha. O feixe passou e a vida permaneceu em 94. [Ver o desvio](sobrecarga-controle.webp)
- Os dois vídeos acima usam cópias isoladas com uma criatura para tornar o golpe legível. Também percorremos a fazenda e a caverna com o save R17, alcançamos o campeão protegido no andar 65 e filmamos sua preparação em meio ao bando. O jogador caiu antes de a pancada ser liberada. Esse abate não entrou na medição de dano do especial. [Confronto com o bando](pancada-confronto.webp) · [Percurso e inputs](pancada-percurso.json)

O registro do navegador conserva coordenadas, início da preparação, liberação, vida e entrada de teclado. A suíte executada nesta revisão concluiu 493 testes com sucesso. [Estados capturados no navegador](controles-browser.json) · [Saída da suíte](regressoes.txt)
