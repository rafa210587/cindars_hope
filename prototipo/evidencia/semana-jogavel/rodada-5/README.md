# Rodada 5 · primeira semana em desktop

[Voltar ao painel](../../MATURIDADE.md)

**Objetivo** · Chegar à manhã do dia 8 em 1280 × 800, passando pelo templo, remessa, mina, ferraria e Festival do Plantio. Campanha nova no Chrome, com teclado e cliques em controles da interface. O roteiro assistido usa nomes de botões, leitura da tela e horários conhecidos. O navegador manteve a mesma resolução durante a semana. [Registro de entradas, esperas e tentativas](semana.txt).

## Visibilidade do herói

A camada que contém o herói é limpa antes da pintura e copiada para a tela depois. Uma exceção entre essas operações impedia a cópia. O desenho equipado também reutilizava uma superfície que podia ter ficado parcialmente apagada ou deslocada. Agora a mina descarta o desenho interrompido, exibe a pose básica no mesmo quadro e tenta a equipada no seguinte. O primeiro erro é registrado no console. Nenhuma mudança nas regras de dano, colisão, escadas ou geração da caverna.

| Verificação no cenário de escadas · 412 × 780 | Resultado |
|---|---|
| Antes da proteção, exceção simulada ao iniciar a pose | A verificação falhou. Nenhuma pose básica foi apresentada e o Chrome registrou a exceção. |
| Após a proteção, falha de um quadro | Quatro desenhos equipados antes da falha. Em seguida, uma pose básica e três equipadas. |
| Falha contínua durante a pintura da arma e do corpo | [Herói visível com a pose básica](../../biomas/heroi-pose-reserva.png). Após retirar a falha, quatro desenhos equipados consecutivos. |
| [Descer e subir](../../biomas/escadas-subida-descida.webp) | Contato, interação por E, passagem do andar 1 para o 2 e volta. Terreno e descoberta preservados. |

O cenário técnico prepara o mundo 713 e provoca falhas apenas no desenho do herói. A medição observa qual desenho chega à tela. O navegador bloqueou a leitura direta dos pixels do canvas local, então a inspeção visual usou capturas do Chrome. A exceção espontânea `opt is not defined` da rodada 4 não voltou a ocorrer no percurso desktop. A origem exata daquele erro permanece não confirmada.

## Campanha pelos controles

| Dia | Resultado |
|---|---|
| 1 | [Atlas](3.jpg) → [Caminhar até](4.jpg) → Canteiros. Preparei o primeiro canteiro, plantei e [reguei o trigo](9.jpg). |
| 2 | [Diário e destino](11.jpg) → [templo](13.jpg) → [Corvus](19.jpg). [Acompanhamento passou para Thalindra](20.jpg). Voltei pela porta e pela rota da fazenda. |
| 3 | [Trigo com 2,60 de 3 dias de crescimento](24.jpg). Reguei novamente. |
| 4 | [Trigo maduro](27.jpg), [colheita](28.jpg), [previsão](29.jpg) e [remessa de duas unidades](30.jpg). |
| 5 · mina | [Recebi 24 moedas](31.jpg) e retomei a campanha. [Entrada](36.jpg), [golpes](37.jpg), [deslocamento e novos golpes](38.jpg), [Atlas](39.jpg), [escada](40.jpg) e [volta com vida cheia](41.jpg). O herói permaneceu visível nas capturas do percurso. [Espada em 96/100](42.jpg). |
| 5 · ferraria | Aguardei dez horas e segui por [Mercado oeste](46.jpg). [Moradores presentes](49.jpg), [Dagna às 16h30](52.jpg), [Brumdar](54.jpg) e [orçamento](56.jpg). [Reparo por 2 moedas](57.jpg) e [recarga com 122 moedas e 100/100](63.jpg). |
| 6 | [Acordei à 1h30](64.jpg). Voltei à [mina](65.jpg), [sofri dano perto das criaturas](66.jpg) e usei [a escada](67.jpg). [Retorno com 97 de vida](68.jpg), sem morte. |
| 7 | [Atlas da cidade](71.jpg) → [inscrição](73.jpg). Plantei Thandra do [primeiro](75.jpg) ao [quinto canteiro](81.jpg), [entreguei 5/5](82.jpg) e [recebi 40 moedas](83.jpg). Após recarregar, conferi [nível 2 e saldo 162](85.jpg) e [festival concluído](86.jpg). |
| 8 | [Acordei às 8h](87.jpg) com vida cheia e 162 moedas. |

## Reprodução e limites

Base Git `845e6786` com alterações locais. Na raiz, em PowerShell, execute o simulador, o cenário técnico e a campanha interativa nesta ordem.

```powershell
node -e "const w=require('./prototipo/testes/semana-perfis.cjs');for(const p of ['altruista','oportunista','explorador']){const r=w(192,p);require('node:assert/strict').equal(r.days.length,7);console.log(p,r.final.gold,r.final.peak,JSON.stringify(r).match(/.{0,28}reparo.{0,85}/ig)?.slice(0,3))}"
$env:PROTO_ESCADAS='1'
try { node prototipo/testes/navegador.cjs } finally { Remove-Item Env:PROTO_ESCADAS }
node prototipo/testes/navegador.cjs --semana-jogavel
```

A semente 192 manteve os resultados anteriores nos sete dias antes e depois da correção. Altruísta terminou com 435 moedas e andar máximo 1, oportunista com 476 e 1, explorador com 327 e 15. O explorador pagou 30 moedas por um reparo. A campanha em desktop usou a geração normal do jogo.

Para repetir a sessão interativa, siga os controles de [semana.txt](semana.txt) conforme a tela. O horário de despertar, o clima e os inimigos variam. Ajuste a espera para chegar à ferraria entre 16h e 18h. A confirmação temporária do reparo já havia sumido em uma tentativa de verificar o texto. O saldo, a integridade e a recarga confirmaram a transação. Apenas as capturas selecionadas foram arquivadas.

A semana em desktop e a [semana em tela estreita](../rodada-4/README.md) atendem ao critério assistido da fase 2. Ficam fora desta evidência o uso exclusivo por toque, avaliação humana sem orientação, a suíte completa e a Unity.
