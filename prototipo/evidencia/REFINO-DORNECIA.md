# Revisão do protótipo em 13 de dezembro de 2026

[Plano de referência](../../docs/refinements/a_implementar/ref_experiencia_prototipo_dornecia_2026_12_12.md) · [Resultados por imagem](refino-recortes.json) · [Pilotos de interiores](interiores-c1-c2-2026-12-12/RELATORIO.md)

## O que mudou e como conferir

| Frente | Mudança | Evidência |
|---|---|---|
| Conversa | A fala ocupa um só lugar. O número de pontos ganhos aparece no medidor. As respostas deixam de repetir o nome do NPC. | [Renko antes](refino-renko-antes.webp) e [depois](refino-renko.webp) em 412 × 820 |
| Retratos | O recorte segue a borda transparente até o contorno escuro. A fonte original permanece intacta. O jogo mantém até 64 retratos tratados em memória. | O busto neutro de Renko teve 1.546 pixels de borda tratados entre 72.887 opacos. A matriz cobriu 135 expressões e 27 retratos. |
| Criaturas | A busca se limita a uma camada nos sprites pequenos. Neve azulada, brilho colorido e dentes internos têm teste de preservação. | [Amostra em quatro espécies](refino-monstros.png). De 178 folhas comuns e 178 HD, a regra alterou respectivamente 79 e 1. As contagens indicam onde houve intervenção, sem garantir aprovação artística de cada quadro. |
| Personagem e mochila | Preparar leva ao bloco de atalhos. Comparação compacta mantém dano, intervalo e vigor junto da decisão de troca. Sementes oferecem caminho para o lote. | [Comparação a 320 px](ficha-comparacao-320.webp) · [Ficha](ficha-vaalara-desktop.webp) · [Talentos](caderno-skills.webp) |
| Mundo | A ferramenta aponta a parcela de interação. É possível seguir a estrada no mapa ou viajar imediatamente. Chegadas físicas orientam o personagem para dentro da área. | [Parcela](refino-plantio.webp) · [Rega](refino-rega.webp) · [Chegada](refino-chegada.webp). Na cópia de teste, plantio, rega, caminhada, loja fechada, espera de uma hora, compra por 5 de ouro e retorno ao lote regado passaram no mesmo percurso. |
| Construções | Peixaria, estalagem e casa de Pip ganharam composições próprias. Os outros locais receberam identificação por função. Quatro anexos rurais têm indicações no piso. | Entrada, captura e saída pela mesma soleira nas [24 casas](casas/). Validação de rotas estáticas nos três pilotos. |
| Combate | O relógio de combate na caverna é atualizado em intervalos de aproximadamente 33 ms. O retorno do gesto acompanha a recarga. Os bônus de velocidade são somados antes da divisão do intervalo. | No Chromium, cinco comandos sem alvo com espada e cinco com duas lâminas custaram 8 de vigor por golpe. Na última amostra os intervalos médios foram 327 e 260 ms, com recargas calculadas de 320 e 246 ms. O teste lógico com alvo cobre espada, adaga, arco, varinha e cajado. |
| Serviços | Janela da fisgada, posição dos veios, custo de ações bloqueadas, agenda no diário e separação do destino da Fonte. | Captura e venda de três peixes, marcação de missão e cancelamento de duas escolhas da Fonte em cenário isolado. |

## Como reproduzir

Executar da raiz com Node e Chromium instalado. O teste de recortes precisa de acesso às imagens pela mesma origem HTTP. A abertura pelo protocolo file pode bloquear a leitura dos pixels no navegador. Usar o servidor do protótipo em 127.0.0.1 na porta 8785.

```powershell
node --test prototipo/testes/*.test.cjs
$env:PROTO_LOCAL_HTTP='1'
$env:PROTO_RECORTE_MATRIZ='1'
node prototipo/testes/navegador.cjs
Remove-Item Env:PROTO_RECORTE_MATRIZ
$env:PROTO_REFINO='1'
node prototipo/testes/navegador.cjs
$env:PROTO_PERCURSO='1'
node prototipo/testes/navegador.cjs
```

O conjunto Node passou com 636 testes. Os cenários Chromium foram executados em perfis isolados. A abertura de construções começa junto a cada porta. O percurso contínuo usa a feira da cidade e o atendimento do armazém geral. A conversa com Renko no interior tem prova separada.

## Pendências de aceite

- Validar tamanho dos controles e fluidez em Android físico. O navegador emulou toque e larguras pequenas. Nenhum APK foi publicado.
- Avaliar os três interiores sem nomes com três jogadores e rever a direção de arte dos demais individualmente. A passagem nas 24 portas não mede a rotina dos NPCs.
- A curva proposta dá 0,4% por ponto investido de Destreza até 12% e 10% por grau de duas lâminas até 30%. Medir consumo, dano sustentado e esquiva nas demais famílias antes de fixar o balanceamento. O teste com alvo controla o relógio da simulação. O teste em tempo real mede os comandos sem alvo.
- Revisar visualmente as animações completas das espécies claras, a estufa, os estados avançados de oficina, tesouro, bestiário e derrota. Essas telas não passaram por uma rodada individual completa de aceite nesta entrega.
