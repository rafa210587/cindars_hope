# Semana jogável · rodada 3

[Voltar ao painel](../../MATURIDADE.md)

Campanha temporária no Chrome, com teclado, cliques e leitura da tela. A introdução usou 412 × 780 no computador. A partir da primeira rega, o percurso principal usou 1280 × 800. A seleção de ações foi assistida. A sessão não mede o tempo de descoberta de um jogador novo.

## O que mudou

- [Tutorial](interface-2.jpg) com instruções de ferramenta e interação separadas da missão. [Trigo](interface-3.jpg), [cenoura](interface-4.jpg) e [rega](interface-5.jpg) mostram a troca de seleção.
- [Diário em tela estreita](interface-6.jpg) com cartões, sem contagem regressiva para falar com Corvus. Ver mapa abre [o templo](interface-7.jpg) diretamente, inclusive [em desktop](interface-9.jpg). O objetivo selecionado pode ser consultado sem trocar a missão acompanhada.
- A primeira tentativa parou por tempo excedido na caminhada urbana. O limite de resposta do navegador na sessão interativa passou de 10 para 60 segundos. O segundo percurso começou em uma campanha nova e chegou ao dia 7.

## O que aconteceu na mesma campanha

| Dia | Ação e resultado observado |
|---|---|
| 1 | Preparei o canteiro, plantei, reguei e usei Descanso pelo Atlas. |
| 2 | Entrei no [templo](jogo-8.jpg), [conversei com Corvus](jogo-10.jpg) e [concluí pelo diário](jogo-12.jpg). O acompanhamento passou para [Thalindra](jogo-13.jpg). |
| 3 | O [trigo](jogo-24.jpg) ainda estava crescendo, com 2,6 de 3. |
| 4 | [Colhi](jogo-27.jpg) e [enviei dois trigos](jogo-32.jpg). A caixa ainda usava a lista antiga nessa sessão. |
| 5 | [Recebi 24](jogo-33.jpg), chegando a 124. Perto do [cobre](jogo-38.jpg) sofri uma [derrota](jogo-40.jpg). [Savra apareceu na Fonte](jogo-41.jpg). [Anya recuperou os pertences](jogo-45.jpg) por 50, restando 74. A pausa para ler a tela sob ataque interfere na avaliação de dificuldade. |
| 6 | Conferi [inventário](jogo-47.jpg), [ferramentas](jogo-50.jpg) e [horário](jogo-55.jpg). Aguardei uma hora na fazenda. Na [ferraria](jogo-62.jpg) falei com [Brumdar às 9h20](jogo-64.jpg). O serviço cita Dagna. A conversa com ela e o reparo continuam pendentes. |
| 7 | [Aviso](jogo-67.jpg), [barraca](jogo-73.jpg), [presente](jogo-75.jpg) e [inscrição](jogo-76.jpg). Escolhi [Thandra entre três sementes](jogo-82.jpg), plantei [quatro](jogo-85.jpg) e [a quinta](jogo-86.jpg). Voltei à cidade com [5/5](jogo-87.jpg) e [recebi 40 moedas](jogo-88.jpg). |
| Recarga | Continuar campanha manteve o dia 7, nível 2, 114 moedas, [diário](jogo-92.jpg), [Arquivo de Thalindra](jogo-93.jpg) e [festival concluído com presente já recebido](jogo-95.jpg). |

Após a recarga, [a missão cobria o aviso de festival](jogo-91.jpg). A posição passou a acompanhar a altura do calendário. Verifiquei a separação em [1280 px](jogo-99.jpg) e [412 px](jogo-100.jpg). As capturas anteriores mostram o estado de cada etapa, inclusive os contadores de conversa removidos do HUD e do Atlas durante a rodada.

O Atlas exige rolagem para acessar as rotas. A posição delas mudou quando a opção do festival apareceu. A caminhada até os canteiros ainda exigiu aproximação manual para usar a enxada. A saída normal da mina ficou sem teste.

## Como repetir

Na raiz, em PowerShell, rode primeiro o simulador. Esperado e observado para saldo e maior andar, respectivamente, foram altruísta 435 e 1, oportunista 476 e 1, explorador 327 e 15.

```powershell
node -e "const w=require('./prototipo/testes/semana-perfis.cjs');for(const p of ['altruista','oportunista','explorador']){const r=w(192,p);require('node:assert/strict').equal(r.days.length,7);console.log(p,r.final.gold,r.final.peak)}"
node prototipo/testes/navegador.cjs --semana-jogavel
```

[Comandos da primeira tentativa](interface.txt) e [comandos da campanha](jogo.txt). São registros interativos com tentativas e correções. Aguarde a chegada e confirme a posição das rotas antes de clicar. O relógio continua correndo na caverna.

Cenários complementares do Chrome aprovados. O diário manteve progresso, recompensa e acompanhamento em português e inglês. A trava da Fonte ficou restrita à etapa pertinente. Na [caixa em 412 px](../../manifesto-remessas-412.webp), conferi a seleção por cartões em um cenário separado de três trigos e duas pedras. O saldo passou de 100 para 140 apenas após dormir.

```powershell
node prototipo/testes/navegador.cjs --ritmo-fonte
$env:PROTO_DIARIO_MISSOES='1'
try { node prototipo/testes/navegador.cjs } finally { Remove-Item Env:PROTO_DIARIO_MISSOES }
$env:PROTO_MANIFESTO_REMESSAS='1'
try { node prototipo/testes/navegador.cjs } finally { Remove-Item Env:PROTO_MANIFESTO_REMESSAS }
```

A suíte completa de 2.233 testes pertence à rodada 1. Sem avaliação humana, aparelho físico ou Unity nesta rodada.
