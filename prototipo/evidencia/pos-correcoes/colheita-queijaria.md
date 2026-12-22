# Da colheita à queijaria

Campanha nova de navegador, com 100 moedas, as quatro sementes de trigo iniciais e cinco rações. O personagem caminhou pelo mapa e usou os menus do jogo. Após a primeira interrupção, o mesmo save orgânico permitiu retomar. Os dois trechos somaram **4 min 16 s** até o último registro de gameplay. [Registro de ações](colheita-queijaria-organica.json)

| Dia | Ação e resultado | Saldo |
|---|---|---:|
| 1–3 | Cortei duas árvores, preparei quatro canteiros e adubei um deles. Reguei a safra, reabasteci no píer e retomei após reabrir durante o crescimento. | 100 |
| 4 | Colhi nove trigos comuns e quatro prata. Dois trigos comuns renderam um pão. Enviei o pão (20), sete trigos comuns (84) e quatro prata (72). | 100 |
| 5 | Recebi 176 pela remessa. Paguei 70 e entreguei oito madeiras para construir o celeiro. | 206 |
| 6–8 | Com o celeiro pronto, adotei uma cabra por 180. Dois dias de alimentação consumiram duas rações e produziram dois leites. | 26 |
| 8–9 | Caminhei até a queijaria e iniciei um lote com um leite. Reabrir o jogo preservou o lote e o dia previsto de conclusão. Recolhi um queijo e o despachei. | 26 |
| 10 | Recebi 65 pelo queijo e reabri novamente. A fazenda conservou o celeiro, a cabra, um leite e três rações. A remessa estava vazia. | **91** |

**Preços.** Processar dois trigos em pão reduz o valor comercial de 24 para 20 moedas. O alimento oferece 30 de saciedade, e o preço coincide com o catálogo canônico. Na queijaria, transformar um leite de 28 em queijo de 65 agrega 37 por dia de ocupação da estação. O investimento em celeiro e cabra foi de 250, acima das 100 moedas iniciais. [Catálogo de alimentos](../../../Assets/_Game/Scripts/Editor/Items/CanonicalItemCatalog.cs#L273)

**Correções observadas no percurso.** Ao caminhar até outro canteiro, o índice da seleção continuava apontando para a parcela anterior no save. A chegada física agora persiste a mudança. Os rótulos dos dois produtos artesanais nas estações e na remessa passam a indicar “Queijo de cabra” e “Vinho do vale”. [Captura final](fazenda-ciclo-organico.webp) · [Checkpoint final](checkpoint-colheita-queijaria.json)
