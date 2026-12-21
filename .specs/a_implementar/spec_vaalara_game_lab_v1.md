# Vaalara Game Lab v1

Escopo aprovado pelo pedido de 20/12/2026, na ordem indicada. Ferramentas locais do protótipo em `prototipo/testes/lab/`, integração mínima com navegador.cjs, documentação em SIMULACOES.md, evidência em prototipo/evidencia/game-lab/ e automação em .github/workflows/vaalara-game-lab.yml. Preservar edições em curso e runtime.

1. CLI Node index.cjs com sementes, objetivos rurais e limite de dias. Selecionar ações por utilidade a partir do estado real até entregar a obra ou cumprir meta financeira. Replanejar por estoque, vigor e saldo. Confirmar sucesso no estado.
2. Comparar variantes de custo com os mesmos perfis e mundos, sem escrever no jogo.
3. Salvar entradas e estados observados por ação. Reproduzir em estado novo, identificar primeira divergência e preservar falhas.
4. Executar em CI por alteração pertinente, agendamento e disparo manual. Exigir relatório e status de falha para divergência ou meta perdida.
5. Cruzar diário financeiro, metas e progresso das campanhas existentes no JSON e HTML offline.
6. Comparar captura de navegador com referência e mostrar intensidade de uso por local.
7. Verificar sessões prolongadas com save/load e medir tempo, memória e frames. Distinguir domínio, navegador e Unity.

Validar por execução dos simuladores, comparação pareada, contraprova de replay, inspeção do painel e registro das limitações. Saída 0 para rodada válida, não zero para falha. Sem publicação ou alteração de saves reais.

## Fechamento de 20/12/2026

Validação local do protótipo concluída no escopo abaixo. Sem promoção global. [Painel consolidado](../../prototipo/evidencia/game-lab/index.html), [dados](../../prototipo/evidencia/game-lab/relatorio.json) e [comandos reproduzíveis](../../prototipo/testes/SIMULACOES.md).

- Node 24, `--sementes 192,441,713 --campanhas`. Esperadas metas, adaptação ao preço e reprodução das decisões. Observados 18/18 sucessos rurais com 5.227 passos conferidos, troca de trigo por cenoura, 0/18 vitórias nos roteiros de combate. O roteiro do mago parou na missão do andar 20 no mundo 192. As três sementes não constituem uma estimativa de dificuldade.
- O primeiro teste amplo revelou uma semente de árvore independente. Após fixá-la, a reprodução de partida em processo novo confirmou 335 ações do construtor. Uma assinatura adulterada interrompeu o replay no passo 4. O limite de um dia sinalizou as duas metas pendentes como esperado.
- `--perfis longevo --dias 1120` no mundo 192 completou 2/2 rodadas e replays com recarga diária. Tempos e heap incluem o laboratório. Não medem vazamento na Unity.
- `--visual Library/lab-v1` comparou as três capturas em 960 × 600, também preservadas em `prototipo/evidencia/game-lab/visual`. Houve menos de 0,4% de alteração em cada cena contra tolerância técnica de 3%. Referência de regressão local sem aceite artístico.
- Automação remota não executada. Permanecem fora da validação o runtime Unity, autonomia em missões, percursos físicos e aceitação humana. O mapa agrega ações lógicas. O experimento de preço é específico da semente de trigo.
