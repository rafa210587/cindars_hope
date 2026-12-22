# Cindar’s Hope · Rejogo após as correções

O protótipo foi testado no Chromium de desktop e no motor de domínio em Node. A campanha da feira começou na tela inicial. As três lutas usaram cópias preparadas e o teclado do jogo. A duração da campanha anterior pertence ao [playtest original](../playtest-integral/RELATORIO.md).

## Percursos jogados no navegador

| Percurso | Resultado observado |
|---|---|
| Fazenda → cidade → feira | No dia 1, o saldo passou de 100 a 65 ao comprar o arco básico e a 45 após comprar dez flechas de madeira. A banca exibiu ambos os nomes em português. [Registro da compra](feira.json) |
| Espada de ferro | Contra um Goblin Scrounger com 100 PV, terminou com 100 PV e recebeu 8 XP. |
| Arco de madeira | Contra o mesmo alvo inicial, gastou seis flechas da reserva, terminou com 97 PV e recebeu 8 XP. |
| Cajado de carvalho | Projétil Arcano derrotou o alvo, restaram 41 de mana e 94 PV, e o personagem recebeu 8 XP. |
| Derrota no andar 5 | O disco registrou zero PV enquanto o painel de derrota estava aberto. Depois de recarregar e escolher Despertar na Fonte, o jogador voltou à cidade com 100 PV e os pertences permaneceram no andar 5. [Registro](derrota-save.json) |

O teste de combate parte de nível 1 e controla espécie e posição. As tentativas de tecla incluem entradas durante a recarga. Um alvo por estilo permite conferir dano, consumo e XP. A amostra é pequena para comparar a dificuldade das três especializações. [Entradas e estados](tres-estilos.json)

## Resultado por frente

| Frente | Correção e evidência | Limite |
|---|---|---|
| Epílogo | Reposicionamento de Ithryndor e reparo de snapshots antigos. Cem sementes para cada escolha. Na semente 1, dois confrontos antigos chegaram ao fim após a recuperação. [Sonda](../../testes/chefes-e-epilogo.cjs) | Os dois términos vieram de estados preparados. |
| População e guardiões | Nos 101 andares da semente 713 apareceram os 14 minichefes. Os gêmeos têm dois corpos. O guardião do 40 participa do bloqueio da escada. Combo produziu três contatos e invocação trouxe dois wisps. O besouro recebeu 16 e depois 19 de dano em recuperação. [Resultados](chefes.txt) | Uma expedição completa de distribuição e uma amostra de sementes do epílogo. |
| Missões e moradores | Gravura antiga reconhecida, sete caçadas distinguem o alvo, assinaturas exigem pessoas distintas e capítulos verificam ações. Romance exige dias distintos e reação positiva. Serviços têm consumidores, incluindo mais oito espaços na mochila de Mirela. [Contraprovas](../../testes/missoes-e-afinidade.test.cjs) | Serviços selecionados tiveram transação medida. Há 23 no catálogo. Nymirian reutiliza arte do Peregrino. |
| Arsenal e itens | Exclusivos de fabricação saíram da vitrine comum. Couro comprado dá 6 de defesa. A última flecha pode ser guardada, recarregada e disparada uma vez. Óleos, antídoto, proteções e pratos têm efeitos. [Testes](../../testes/preparo-expedicao.test.cjs) | A obtenção dos 316 itens em campanha e as combinações de todos os óleos com todas as espécies continuam sem medição. |
| Árvores | Bancada verificou 65 talentos compráveis entre 68. Mochila Ordenada, Rolamento de Emergência e Mecanismo de Campo ficam suspensos com aviso e devolução dos pontos antigos. [Matriz](../playtest-integral/habilidades-reteste.csv) | As três mecânicas suspensas ainda precisam de implementação. A bancada fornece cargas e nível. |
| Agricultura e criação | Em duas simulações de sete dias iniciadas com 100 moedas, a coleta encerrou com 136 e quatro trigos com 244. Cinco uvas valem 260 cruas ou 360 processadas após dois dias, diferença de 50 por dia de ocupação da vinícola. Estufa, chuva, qualidade do adubo, rebanho, bombas e pesca ganharam verificações. [Ciclos e acessos](../../testes/economia-vale.test.cjs) | As semanas foram simuladas no motor. Os pontos avançados de pesca foram alcançados a partir de andares preparados. |
| Persistência | Os dois slots gravaram e restauraram o conteúdo de todos os andares visitados até o 101. O instantâneo completo medido passou de 2.655.792 para 2.255.105 caracteres em disco. [Medições por andar](persistencia.json) | O tempo de gravação depende do navegador e do aparelho. |
| Marcas e relíquias | A equipe localizou consumidores de dez modificadores e da memória de Anya. | A peregrinação completa aos onze altares ainda carece de um novo percurso orgânico. |

## Revisão e reprodução

O Fable revisou o resumo das primeiras medições. A pedido dele, repetimos a luta com magia até a concessão de XP, comparamos os snapshots após ler os dois slots e despertamos na Fonte depois de recarregar a derrota. A segunda consulta sobre roteamento encontrou o limite de uso do serviço. Um subagente fez a revisão independente das descrições e identificou sobreposição entre circulação e animação e entre geração e chefes. [Parecer do Fable](fable.json)

No PowerShell, a partir da raiz do projeto, execute os grupos abaixo separadamente. O teste de navegador usa um perfil descartável e um Chromium instalado.

```powershell
node --test prototipo/testes/*.test.cjs
node prototipo/testes/chefes-e-epilogo.cjs
$env:PROTO_TRES_ESTILOS='1'
node prototipo/testes/navegador.cjs
Remove-Item Env:PROTO_TRES_ESTILOS
$env:PROTO_RETORNO_CAMPANHA='1'
node prototipo/testes/navegador.cjs
```

Os testes integrados gravam [os três combates](tres-estilos.json) e [compra, gravação, leitura e recuperação](retorno-campanha.json). Permanecem sem validação no aparelho físico o conforto dos controles e o impacto dos saves longos no ritmo da animação.
