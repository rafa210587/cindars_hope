# Rodada 4 · primeira semana em tela estreita

[Voltar ao painel](../../MATURIDADE.md)

**Objetivo** · Iniciar uma campanha em 412 × 780, concluir os sete dias, encontrar Dagna, recuperar a integridade da espada e sair da mina pela escada sem morrer. O critério de encerramento foi acordar no dia 8.

**Método** · Chrome em perfil temporário. O navegador abriu o título em desktop e mudou para [412 × 780](2.jpg) antes de iniciar a campanha. Mantive essa largura durante o jogo e as recargas. Usei teclado, clique e leitura dos textos e das imagens da interface. Sem consulta ao save ou ao estado interno para escolher os comandos. O roteiro usou o horário conhecido da Dagna e atalhos de teclado. Não mede descoberta espontânea, uso exclusivo por toque ou desempenho em celular.

## Registro da campanha

| Dia de Semeio | Evidência e resultado |
|---|---|
| 1 | [Tutorial](3.jpg), [trigo regado](4.jpg). As [rotas](5.jpg) aparecem no topo. **Caminhar até** leva à [lista de destinos](6.jpg) onde escolhi Descanso. |
| 2 | O diário [localizou o templo](8.jpg). Caminhei até a [entrada](9.jpg) e completei o acesso com o teclado. [Conversa com Corvus](16.jpg) e [mudança da missão para Thalindra](17.jpg). |
| 3 | [Trigo em crescimento](23.jpg). Reguei novamente. |
| 4 | [Colheita de dois trigos](26.jpg), [previsão de 24 moedas](31.jpg) e [remessa confirmada](32.jpg). |
| 5 · mina | [Saldo de 124](33.jpg). Ataquei no primeiro andar, afastei-me da entrada e usei [Escada de saída](36.jpg). [Sair para a fazenda](41.jpg) retornou com [vida cheia](42.jpg). Houve uma falha visual descrita abaixo. |
| 5 · ferraria | [Espada com 96/100](43.jpg). Aguardei oito horas pelo descanso e usei Distritos e endereços → Mercado oeste → Ferraria. Encontrei [os dois moradores](56.jpg). [Dagna falou sobre pedra e cal às 16h20](59.jpg). Falei com Brumdar e consultei [seu comércio](61.jpg). O botão **Equipamento e reparo** levou à [confirmação de 2 moedas](63.jpg). [Espada em 100/100 e saldo de 122](64.jpg), [integridade preservada ao recarregar](67.jpg). |
| 6 | Após [acordar de madrugada](73.jpg), voltei à [mina](76.jpg), caminhei para longe da entrada e retornei pela [escada](77.jpg). [Fazenda, 100 de vida e 122 moedas](78.jpg). |
| 7 | [Começo do dia](83.jpg), [Atlas](84.jpg) e [inscrição](86.jpg). Plantei Thandra nos canteiros [11](91.jpg) e [1 a 4](97.jpg). Entreguei [5/5](98.jpg) e recebi [40 moedas](99.jpg). Após recarregar, conferi [nível 2 e 162 moedas](103.jpg), [festival concluído e presente já recebido](104.jpg) e [espada em 100/100](105.jpg). |
| 8 | [Acordei às 8h](108.jpg) com 162 moedas e vida cheia. |

## Falha visual e contraprova

Na [primeira visita](35.jpg) o herói desapareceu. O navegador registrou `Uncaught ReferenceError: opt is not defined` na sessão. A lista de erros é cumulativa. A origem não foi isolada e não há evidência suficiente para atribuir o desaparecimento a essa exceção. A captura também mostrou a missão sob a barra de combate. Em tela estreita o HUD agora oculta a missão na caverna, mantendo a consulta no diário e no Atlas. O herói ficou visível na segunda visita. O roteiro interativo passou a registrar o local e a pilha da primeira exceção quando o navegador os fornece.

Em um **perfil independente** refiz o trecho com ataque e deslocamento. Com [94 de vida e uma criatura próxima](mina-9.jpg), usei [a escada](mina-10.jpg) e [voltei à fazenda](mina-11.jpg) com [94 de vida](mina-12.jpg). O Chrome não registrou exceção nessa sessão. O teste cobre a saída do andar 1, sem exigir coleta ou descida. A falha visual original permanece em investigação.

## Reprodução

Na raiz do projeto rode primeiro o simulador e depois o navegador.

```powershell
node -e "const w=require('./prototipo/testes/semana-perfis.cjs');for(const p of ['altruista','oportunista','explorador']){const r=w(192,p);require('node:assert/strict').equal(r.days.length,7);console.log(p,r.final.gold,r.final.peak,JSON.stringify(r).match(/.{0,28}reparo.{0,85}/ig)?.slice(0,3))}"
node prototipo/testes/navegador.cjs --semana-jogavel
```

Antes e depois dos ajustes os três perfis completaram sete dias com a semente 192. Saldos e maiores andares coincidiram com a referência. Altruísta 435 e 1, oportunista 476 e 1, explorador 327 e 15. O explorador registrou um reparo de 30 moedas. O desgaste na campanha de navegador foi menor.

[Comandos da semana](semana.txt) e [registro da contraprova](mina.txt). São registros de sessões interativas, incluindo tentativas sem efeito. Na contraprova desconsidere os tokens `undefined` de uma tentativa de comando. Aguarde a chegada antes de atravessar a porta ou conversar. O botão da cama muda conforme o horário. Os números das capturas preservam a ordem original e há intervalos entre as imagens selecionadas.

A suíte completa, a Unity e a avaliação humana em aparelho físico ficaram fora desta rodada.
