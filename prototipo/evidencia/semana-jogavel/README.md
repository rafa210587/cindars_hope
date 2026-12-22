# Semana jogável · primeira sessão

[Voltar ao painel](../MATURIDADE.md)

**Alcance** · Início de campanha em perfil temporário no Chrome. Usei cliques e teclado com a interface em português, sem abrir o save, ler o estado interno ou mover o herói por código. A janela começou em 1280 × 800, passou a 412 × 780 durante a introdução e voltou a 1280 × 800 após a rega. A largura estreita foi emulada no computador. A sessão assistida cobre o primeiro dia e a retomada do segundo. Ainda falta a avaliação por um jogador sem orientação.

## Evidência observada

| Momento | Resultado |
|---|---|
| [Introdução](3.jpg) | A fala da Fonte e os controles de avanço ficaram visíveis na tela estreita. |
| [Chegada à fazenda](4.jpg) | A dica de caminhar com WASD e apertar E sobrepõe parte da missão de Corvus. Ela também aparece na janela estreita com botão de interação. |
| [Primeiro plantio](7.jpg) | Cheguei ao canteiro. E sozinho não apresentou uma opção de plantio nesse ponto. Abri Ferramentas, usei a enxada e selecionei as sementes. O seletor ainda usa dropdown. |
| [Rega](8.jpg) | O trigo ficou visível na terra escura. O jogo confirmou que a terra absorveu a água. |
| [Volta à casa](12.jpg) | O Atlas tem a opção Descanso abaixo da área inicial. Foi preciso rolar para encontrá-la. O caminho levou à cama. |
| [Dia 2](14.jpg) | Dormir até amanhã avançou para 06h00 e recuperou a energia. |
| [Retomada](15.jpg) | Após recarregar a página, Continuar campanha indicou o dia 2 na fazenda. A partida abriu e o diário respondeu ao atalho J. |
| [Diário](16.jpg) | A primeira missão identifica Corvus no templo. Também exibe o andar 20 e 27 dias restantes. A contagem sinaliza uma condição de progressão, mas pode parecer um prazo para falar com o padre. |
| [Atlas inicial](17.jpg) e [localização do templo](18.jpg) | Ver mapa abriu a fazenda com a casa isolada em uma área escura. Um segundo comando, Ver no mapa, destacou a entrada do templo na cidade. |

## Prioridades antes de aprovar a semana

1. **Alta** · Mostrar a ação de abrir Ferramentas e preparar a terra conforme o dispositivo. Evitar que tutorial e objetivo se cubram em 412 px.
2. **Alta** · Abrir diretamente o destino da missão pelo diário. Evitar a aparência de prazo na primeira conversa.
3. **Média** · Substituir a lista suspensa de sementes por opções visíveis com ícone e quantidade.
4. **Continuação** · Percorrer os dias 2 a 7, conversar com Corvus e Dagna, colher e vender, entrar e voltar da mina, reparar e conferir o evento do sétimo dia. Registrar o que exigiu ajuda. Nenhuma dessas etapas está aprovada nesta sessão.

## Reprodução

Rodar na raiz. Começar com o simulador de sete dias. Na semente 192, os saldos finais foram 435, 476 e 327 moedas para altruísta, oportunista e explorador, respectivamente. Os três produziram sete registros diários. Esses percursos abreviam deslocamentos.

```powershell
node -e "const w=require('./prototipo/testes/semana-perfis.cjs');for(const p of ['altruista','oportunista','explorador']){const r=w(192,p);require('node:assert/strict').equal(r.days.length,7);console.log(p,r.final.gold,r.final.peak)}"
node prototipo/testes/navegador.cjs --semana-jogavel
```

O segundo comando abre uma sessão interativa. Cada linha aceita teclas, como `e`, `j` ou `Escape`, e comandos como `clique 214 513`, `tela 412 780`, `esperar 900` e `reabrir`. Para encerrar, digitar `fim`. O runner grava capturas e texto em uma pasta nova de `Library`. [Entradas da sessão](passos.txt). Ajustar o momento dos cliques conforme a cena e a duração da abertura automática.

Para repetir as verificações técnicas da fase 1 em PowerShell, usar uma pasta de saída livre. A variável ativa a comparação em paralelo com a campanha de controle.

```powershell
$env:PROTO_VIRADAS='1'
try {
  node prototipo/testes/lab/campanha.cjs 192 protect Library/maturidade-web/viradas
} finally {
  Remove-Item Env:PROTO_VIRADAS
}
node --test prototipo/testes/estado.test.cjs prototipo/testes/cinco-saves.test.cjs prototipo/engine/nativo/saves.test.cjs prototipo/engine/ventos/expedicao52.test.cjs
```

Esperado e observado em [viradas.json](viradas.json) · quatro integrações, quatro mudanças de fase e uma confirmação de final. A campanha de controle terminou no andar 101 no dia 408. As 39 verificações de integração passaram.
