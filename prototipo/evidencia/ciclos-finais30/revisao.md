# Habilidades dos 30 companheiros

[Abrir a galeria](../../personagens.html?ciclo=npc_corvus&tecnica=M03) · [Eventos por direção](ciclos.csv) · [Procedimento](../../testes/SIMULACOES.md#ciclos-dos-30-com-as-sprites-atuais)

A câmera do protótipo mostra dois tratamentos do mesmo instante. A coluna esquerda recompõe os efeitos sem a proteção dos eventos aliados. A direita mostra o jogo atual. Ambas usam a mesma sprite atual. A marca 5× indica a parte acelerada de efeitos persistentes.

O batedor kobold começa com 200 PV. A reação foi adiada e a recarga isolou uma técnica por vez. A sequência inclui preparo, ativação, pulsos e dissipação. A direção foi verificada na ativação. Técnicas de suporte podem terminar sem dano. Uma barreira sem expiração pode permanecer ativa. A simulação avança de 50 em 50 ms e a gravação amostra a cada 100 ms ou a cada 500 ms nos trechos acelerados.

Os 360 vídeos reúnem 2.880 ciclos, 3.808 pulsos e 109.176 pares de quadros. A comparação com a última gravação de cada personagem conferiu tempos, pulsos e PV. Os arquivos de referência são CiclosPorte para Gurd, Brumdar e Sael e CiclosAtlas27 para os demais.

## Legibilidade do alvo

Ajustamos a proteção da região central do kobold em cinco técnicas. Os totais somam pixels com alteração de cor acima do limiar na janela de 17 × 17 de cada amostra. Comparamos o lado atual da gravação anterior com o lado atual da nova. A janela pode incluir armas, números e partículas e não mede a porcentagem do rosto coberta. A redução no total não garante melhora em todo instante. Em M01 a oeste o pico de Mella subiu de 231 para 234 pixels apesar da queda no total.

| Técnica | Ciclos | Antes | Depois |
|---|---:|---:|---:|
| M01 | 24 | 20.764 | 20.426 |
| M03 | 40 | 29.706 | 21.710 |
| M08 | 16 | 10.202 | 9.129 |
| M23 | 8 | 6.559 | 4.675 |
| J2 | 48 | 333.547 | 306.742 |

[Amostras de M08, M23 e M01 a oeste](finalp.png) em três instantes consecutivos. A muralha de gelo ainda ocupa parte da silhueta e ultrapassa o recorte em alguns quadros. Os efeitos continuam visíveis durante o impacto.

A inspeção estática incluiu 240 amostras selecionadas por NPC e direção e quadros vizinhos dos picos. A revisão independente amostrou Brumdar, Gurd, Corvus, Hess e Alaric. A avaliação artística humana continua aberta. A rodada não avalia campanha, escolha livre da IA ou Unity.

As duas galerias decodificaram os 360 vídeos e conferiram os 2.880 saltos direcionais cada uma. A detalhada também conferiu último pulso, destaque, avanço de quadro e quatro links diretos. Nenhum vídeo publicado é anterior ao registro mais recente das suas oito direções.
