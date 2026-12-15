# V20 · Ano agrícola e vigília de Nyx

## Campanhas no navegador

Duas partidas independentes de 112 dias no Chrome em perfil descartável, com os 100 ouros iniciais. O teste automatizado operou a interface, com quadros simulados de 400 ms e deslocamentos pelo mapa com caminhada e colisões do jogo. Conferiu diariamente o saldo inicial, a remessa, a virada e o save. O calendário voltou ao primeiro dia de Semeio. Não houve injeção de recursos.

A rotina coletou no bosque, usou sementes encontradas e iniciais, visitou quatro canteiros por dia em rodízio, construiu um galinheiro, criou uma galinha, comprou ração e enviou a produção. O registro de vigor é anterior ao sono, depois do deslocamento até o descanso. A recuperação durante a caminhada conta nesse valor.

[Antes do ajuste](ano-rural-v20-antes.json) · [Depois do ajuste](ano-rural-v20.json)

| Estação | Saldo anterior ao ajuste | Saldo novo | Receita nova | Gastos | Colheitas | Vigor mínimo | Hora mediana |
|---|---:|---:|---:|---:|---:|---:|---|
| Semeio | 2.000 | 1.505 | 1.810 | 405 | 25 | 69 | 09h40 |
| Brasa | 5.101 | 3.491 | 2.136 | 150 | 15 | 86 | 09h40 |
| Véu | 10.294 | 6.505 | 3.164 | 150 | 26 | 61 | 09h50 |
| Gelo | 12.676 | 8.272 | 1.892 | 125 | 15 | 54 | 09h50 |

A fibra rendia 5.388 por 898 unidades e ainda fornecia oportunidades de encontrar sementes. O valor unitário passou de 6 para 3. A segunda campanha enviou as mesmas 898 unidades por 2.694. A uva tem rebrota e atravessa Brasa e Véu. Seu valor base caiu de 52 para 42. A prévia padrão da vinícola agora estima 9 lotes para recuperar a obra, com insumo de 210 e saída de 420 a cada dois dias. Essa prévia foi validada por teste de cálculo.

A segunda partida somou 9.002 de receita. A lavoura respondeu por 4.490, incluindo 2.340 em uvas e 404 nos três novos cultivos de Gelo. Rabanete nevado rendeu 100, alho-poró 160 e baga de brasa 144. Ovos renderam 1.818. Dos 830 gastos, 250 foram para o galinheiro, 80 para adoção e 500 para ração. O resultado acumulado da criação foi de 988 após esses custos.

A oferta aleatória de sementes mudou entre partidas. As vendas de uvas passaram de 87 para 55 unidades. A diferença total entre os saldos inclui essa variação. A rotina acabou até as 10h e deixou margem para expandir. Esta amostra não determina a dificuldade de administrar o rebanho completo nem mede o retorno de comprar todas as sementes ou de construir todas as instalações.

## Vigília e cultivo

A rota anual dormiu cedo. A alcateia do dia 49 da segunda campanha não causou perda. Para testar a defesa ativa, o Chrome abriu uma cópia isolada na noite 49 com dez cultivos e o personagem perto do alvo. Dois comandos F dispersaram a sombra e persistiram o resultado. Outro cenário conferiu o sino, o fechamento sem perdas e a coleta de três fibras. O teclado foi exercitado no navegador. Toque e controle físico não foram testados em dispositivo.

[Alcateia](nyx-v20-ataque.png) · [Pulso final](nyx-v20-pulso.png) · [Culturas de Gelo em cenário visual isolado](gelo-v20.png)

Testes de lógica cobrem a vigília com recarga, vigor insuficiente, saída da fazenda, colheita, remoção de sulco, várias ondas e fechamento único. Incluem o crescimento fracionário, clima sazonal, árvores, pasto, produtividade e a economia. Passaram 1.124 de 1.124 testes em Node.

## Reprodução em PowerShell na raiz

Cada cenário do Chrome deve rodar em um terminal limpo.

```powershell
$env:PROTO_ANO_RURAL='1'
$env:PROTO_ANO_V20='1'
node prototipo/testes/navegador.cjs
```

```powershell
$env:PROTO_NOITES_NYX='1'
node prototipo/testes/navegador.cjs
```

```powershell
node --test prototipo/testes/*.test.cjs
```
