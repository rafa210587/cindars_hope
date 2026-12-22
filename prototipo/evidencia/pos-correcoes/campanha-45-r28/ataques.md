# Ataques dos dragões nos andares 98 e 100

Os dois testes partiram de checkpoints atingidos pelas escadas na expedição 159. Para comparar respostas ao mesmo golpe, cada cópia isolou uma criatura viva, posicionou o herói a 52 px dela e preparou o terceiro ataque de sua sequência. Depois de começar o aviso, uma cópia ficou parada e a outra usou a tecla de movimento lateral. As fichas e os efeitos anteriores da campanha permaneceram ativos.

| Encontro | Comportamento anterior | Novo aviso | Ficar parado | Sair para o lado |
|---|---|---|---|---|
| Blackstone Wyvern, andar 98 | Usava o ataque herdado do Cindershard Wyrm | Eleva o corpo e mostra o ferrão por 0,90 s antes de raspar o ponto marcado | 33 PV de impacto e veneno | O ferrão errou. A criatura ficou 1,5 s em recuperação |
| Draconic Void Wyrm, andar 100 | Usava o especial herdado do Corrupt Pseudowyrm | A faixa violeta fixa a direção por 1,05 s e se estende até seis tiles ou até a primeira parede | 37 PV de impacto e +1 de corrupção | Zero impacto e zero corrupção do sopro |

No 98 o herói começou com 119 PV e terminou com 83 ou 116. No 100 começou com 118 e terminou com 79 ou 116. As variações totais de vida incluem efeitos que já estavam no save. A tabela usa os eventos de impacto atribuídos à criatura.

Também reproduzimos o ferrão em combate de campanha. O ensaio determinístico cobre a preservação dos dois avisos ao salvar e recarregar, a borda lateral e o alcance máximo do feixe, o tempo para contra-atacar a wyvern e a distinção entre ela e o Cindershard Wyrm.

[Comparação em vídeo](wyvern-e-sopro.mp4) · [Eventos do ferrão](ferrao/navegador.json) · [Eventos do sopro](sopro/navegador.json)
