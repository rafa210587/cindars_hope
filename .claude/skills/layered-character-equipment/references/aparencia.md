# Camadas por ator

Siga a leitura de worn, right, escudo e melhorias em HeroiEquipado.look. Consulte GestosEquipados para conjuração, ferramentas e reação. Descubra o formato real de cada slot no catálogo antes de mapear um NPC.

**Montagem** — Separe peças posteriores, corpo e roupa, peças próximas e efeitos. Parta de máscaras próprias por biotipo. Preserve cabelo, rosto, sinais e acessórios narrativos. Aplique tinta apenas na rampa do tecido. Mantenha sombras de contato, contorno, pele e metais. A capa começa sob a gola e reage à velocidade. O colar permanece sobre o peito e desaparece na vista posterior.

**Continuidade** — No herói, o último ataque renova o porte em mãos por 20 s e a transição para as costas dura 0,4 s. Teste logo antes e logo depois desses limites. Para o companheiro use o relógio e a ação dele. Se o jogador atacar, a arma do aliado em repouso deve continuar guardada. Verifique transições para levantar ferramenta, lançar magia, sofrer dano, cair e levantar.

**Elementos** — Confira piloto-elementos.js e piloto-forja.js. Compare +0, +1, +3, +4, +5, +9 e +10 no mesmo quadro. Faíscas discretas ao redor do contorno, intensidade progressiva, máximo legível e rastro curto que se apaga no espaço. Preserve a silhueta durante a animação. Limpe o histórico ao trocar o item ou teleportar. Confira flecha e impacto separadamente para cada elemento suportado.

**Exemplo** — No mesmo quadro, mostre uma capa verde e uma vermelha usadas por dois NPCs com a mesma base. Troque a primeira durante a caminhada. Compare os pixels do segundo corpo, confirme que o catálogo continua intacto e que a remoção restaura a roupa original. Repita sobre fundo claro e escuro para detectar halo branco.
