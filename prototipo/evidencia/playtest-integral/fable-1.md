Revisão preliminar pelo claude-fable-5-2, sessão b87a9505-5775-46f0-9e96-a247b5dcf0be.

Revisei só com base nos achados relatados, sem inspecionar código nem os testes em andamento. Li "riscos de conclusão" como o que pode impedir o jogador de terminar a campanha.

## Ordem de impacto

**1. Guardião exige boss, seletor exclui minichefes** (único candidato a bloqueio)
- **Hipótese:** nenhuma campanha gera o guardião pelo seletor de população. Ela cai se uma única run semeada o gerar por essa via, ou se existir um caminho dedicado de spawn.
- **Custo de oportunidade:** baixo. Uma regra explícita para o guardião custa pouco, enquanto mantê-la implícita põe em dúvida todos os outros resultados da campanha.

**2. 10 de 12 sementes com mesmo tempo e rendimento, sem estação** (profundidade do loop central)
- **Hipótese:** o lucro por dia por canteiro elege uma única semente dominante o ano todo, e as estações não mudam nenhuma decisão de plantio. Ela cai se receitas, quests ou presentes criarem demanda distinta entre as dez.
- **Custo de oportunidade:** diferenciar é ajuste de dados, mas o balanceamento é caro. Adiar invalida qualquer ajuste de economia feito antes.

**3. Quest promete libertar thralls, conta mortes genéricas** (quebra de promessa)
- **Hipótese:** a quest se completa matando só inimigos comuns, sem tocar em thralls.
- **Custo de oportunidade:** reescrever o texto é quase grátis. Filtrar por alvo é médio, e uma interação de libertação é uma feature nova que compete com o item 2.

**4. Munição com encaixe e sem consumo** (decisão de design pendente)
- **Hipótese:** após N disparos a contagem não muda, e o disparo funciona com o encaixe vazio.
- **Custo de oportunidade:** consumo cria dreno econômico e loop de crafting, mas exige fonte de reposição, balanceamento e save. Munição como tipo, sem consumo, é barata e basta para o protótipo.

## Riscos de conclusão

- **Bloqueio provável:** só o item 1, se o guardião for obrigatório para avançar.
- **Bloqueio latente:** o item 4, se o consumo for ligado sem fonte garantida de munição, o que travaria builds à distância.
- **Sem bloqueio:** os itens 2 e 3 afetam qualidade e confiança. O 3 até facilita a conclusão.

## Ordem de execução sugerida

1. Confirmar o item 1 nos testes de campanha.
2. Corrigir o texto da quest do item 3.
3. Decidir o modelo de munição do item 4.
4. Diferenciar as sementes do item 2, que é o maior investimento e depende dos testes por catálogo.

Os quatro achados seguem preliminares até os dois conjuntos de testes terminarem, e o da munição é o menos firme.
