# A vida em Cindar’s Hope ao longo das estações

Proposta de design para o protótipo. Referências em [direção social](../../design/gameplay/social/SOCIAL_RELATIONSHIP_ROMANCE_DIRECTION.md), [enredo](../../design/lore/ENREDO.md), [rede de moradores](../../design/lore/RELACOES_MORADORES.md) e [eventos pessoais](ref_missoes_moradores_e_eventos_v1.md).

## O que já existe

Há 28 aniversários, oito festas, quatro estações de 28 dias, noites lunares, encontros, visitas e consequências de escolhas. O protótipo permite confissão, namoro e compromisso. Hoje, três conversas e um presente avançam o vínculo depois da confissão. Faltam encontros escolhidos pelos dois, casamento e rotina familiar.

### Calendário social e cartas no protótipo

O calendário permite consultar o ano atual e o seguinte. A estrela abre a programação do dia. Há 23 datas da cidade no primeiro ano e 24 a partir do segundo, com o aniversário da fazenda. As 16 novas datas são atividades curtas na conversa com o responsável, em português e inglês. As competições completas, o casamento, os aniversários de casal e os filhos permanecem como propostas.

Na virada de dia, Pip pode escrever uma vez como boas-vindas depois da carta de Corvus. Os demais convites ficam disponíveis a partir de três pontos de amizade. Cada um dos 28 moradores tem uma atividade, três versões da carta, um desfecho e uma fala posterior. A seleção considera o tempo desde o último convite, a amizade, o vínculo com outro morador, os encontros já ocorridos, o romance e a estação de aniversário. Não há convite de quem está acompanhando o jogador ou demonstrando desprezo ou ódio.

Uma carta aparece junto à data do jogo. O calendário permite aceitar, remarcar uma vez ou recusar. Só há um compromisso pessoal por vez. O intervalo mínimo entre cartas é de quatro dias e o mesmo morador espera 28 dias antes de convidar novamente. O horário de encontro é das 11h às 14h ou das 20h às 22h para Maelor e Yael. A data evita festas, outras atividades, aniversários e picos lunares. O local acompanha a rotina do morador.

Comparecer rende dois pontos de amizade uma vez. A próxima conversa em outro dia pode lembrar o encontro. A carta conserva a fase em que foi escrita. A recusa ou a falta não desconta pontos. O histórico guarda o último convite por morador.

### Diário de moradores no protótipo web

A galeria pública apresenta 28 nomes, retratos e aniversários. A ficha usa setas e três abas. Em Anotações, cada entrada pessoal corresponde a uma resposta do morador. A apresentação vem da pergunta sobre quem ele é. Uma pergunta sobre um detalhe da roupa, do ofício ou do lugar pode surgir nessa conversa, no aniversário celebrado ou depois de um presente. O trabalho abre perguntas sobre objetivos. Um conselho ou uma questão pessoal permite falar de valores.

Um encontro testemunhado, uma lembrança de passeio, um pedido pessoal ou confiança suficiente podem abrir espaço para falar de uma inspiração. Por exemplo, quem viu Hess conversar com Mirela pode perguntar a ele sobre a costura. O assunto fica disponível, mas só ouvir a resposta preenche o diário. Cada inspiração tem versões de chegada, pós-Água e fase tardia. A página exibe a fala original da fase em que ela foi ouvida, nos dois idiomas. Para passar de uma anotação a outra, use Anterior e Próxima. A conversa respeita cenas prioritárias, ausência, luto e mágoa.

A aba Presentes distingue o que um vizinho contou do que foi confirmado na entrega. Há 56 perguntas, uma sobre algo de que cada morador gosta e outra sobre algo que evita. As fontes participam de um vínculo conhecido, sem usar relações secretas. Ao falar da cidade ou de rumores, pode aparecer uma pergunta sobre outra pessoa. O trabalho permite assuntos ligados ao ofício, à mentoria ou a um encontro testemunhado. Perto de um aniversário, quem já conhece o aniversariante pode perguntar também após a saudação. Há no máximo uma pista ouvida por interlocutor por dia. Os assuntos pessoais, as cenas e as reações em andamento têm prioridade.

Nove histórias têm versões para chegada, pós-Água e fase tardia. Yael só menciona o espetáculo de Gurd depois da confissão e a conversa de mercado com Thalindra depende de terem sido vistas juntas ou da fase tardia. Mágoa do interlocutor e ausência de qualquer participante impedem a pista. Uma informação já ouvida conserva a fonte e a fala da época. O diário só confirma uma indicação específica com o item citado. Indicações genéricas aceitam a categoria correspondente. Livros de lendas, evitados por Pip, Gruta e Nimble, estão no catálogo de preferências, sem exemplar presenteável no protótipo.

Vínculos mostra quem foi visto junto pelo balão de proximidade ou pela transcrição durante a cena. O mapa de autoria continua completo. Partidas antigas mantêm a amizade, os pedidos, os gostos e os encontros documentados. Os dados que antes eram deduzidos pela contagem de conversas precisam ser ouvidos para voltar ao diário.

A amizade anterior permanece. A confiança e o respeito começam com 12 e 8 pontos por pedido já cumprido. A conversa cotidiana aumenta a confiança até 10. Visitas, convites cumpridos e escolhas também contam. A resposta a “Como estamos?” considera os valores da pessoa e a fase narrativa. Mágoas têm prioridade. Uma desculpa a cada sete dias reduz até 12 de ressentimento e não desfaz escolhas. Com 15 ou mais, novos convites ficam suspensos. A reação indireta de respeito segue um único vínculo conhecido e considera sua força e os encontros da dupla. Escolhas de discrição e sigilo ficam entre os envolvidos.

Nas 11 rotas elegíveis do diário, a confissão exige também 24 de confiança, 12 de respeito e nenhuma mágoa. A atração surge com reciprocidade e cresce com conversas e encontros. Maelor exige o registro da travessia e a fase tardia. Os valores são internos. A ficha jogável mostra falas e descobertas. Partidas antigas recuperam evidências de pedidos, relações e aniversários, mas não inventam presentes ou encontros presenciados.

### Leitura e navegação na conversa

O retrato e a fala dividem uma única área. Nome, aniversário e variação de amizade ficam junto à fala. As abas mostram respostas, ações, presentes e vínculo. A última reúne a expressão, a amizade detalhada e a rotina. O diário apresenta cada pista já aberta, com o retrato de quem falou. Quando há um item específico, usa o ícone da mochila. A navegação entre as cartas recebidas segue o mesmo padrão de páginas. Preservar a preferência do jogador por abas, páginas e escolha direta nas novas interfaces, sem listas suspensas ou texto expansível.

## Um ano na cidade

Os nomes e as datas dos festivais já existem. A coluna de atividades descreve a expansão proposta para as festas já existentes. A versão de cada festa depende do que aconteceu na partida. Quem ainda planta as primeiras sementes no segundo ano continua recebendo a versão inicial. Nenhuma cena exige casamento para liberar um andar.

| Estação | Data local | Atividade da cidade | Cena para levar pra casa |
|---|---|---|---|
| Semeio | 7 · Plantio | Sylveth distribui sementes em envelopes sem nome. Pip entrega a segunda metade de cada par. Descubra com quem dividir a primeira colheita. | Na colheita, leve a primeira porção a quem ficou com o outro envelope. Se faltar, essa pessoa pode bater à sua porta com a dela. |
| Semeio | 21 · Caravana | Monte uma barraca com Zrix ou ajude Hund a organizar a chegada. O parceiro de tarefa ensina uma brincadeira da própria terra. | A lembrança escolhida reaparece na casa de quem recebeu o presente. |
| Brasa | 14 · Luas | Liora pede a um amigo, par ou grupo que marque o compasso do refrão. Senya mistura as vozes. Se Liora estiver ausente por perda confirmada, Gruta convida a mesa a completar o verso. | Uma gravação só entra no arquivo com autorização. Thalindra lembra o acordo quando o jogador voltar. |
| Brasa | 28 · Torneio | Forme uma dupla ou represente a equipe no banco de reparos. Brumdar e Hess valorizam quem conserta o equipamento de um adversário. | Os participantes voltam a usar o que foi reparado. O resultado rende uma história, sem bônus obrigatório de combate. |
| Véu | 7 · Colheita | Cada mesa recebe uma receita incompleta. Junte o ingrediente e a história que faltam com quem plantou ou cozinhou. | Mella guarda uma cópia com a letra dos dois. No ano seguinte, a receita volta com os nomes. |
| Véu | 21 · Véus | Escolha acompanhar alguém em silêncio, deixar uma vela ou receber uma visita. Yael só compartilha relatos autorizados. | A vela pode ficar apagada. Tibbet reconhece o gesto sem expor a fé dele. |
| Gelo | 14 · Vigília | Organize o turno de cobertores com Savra ou acompanhe uma família à margem. Cada casa escolhe se quer ouvir um nome em voz alta. | Quem esteve na ronda traz o café na manhã seguinte. O registro muda se a cidade já recuperou o livro. |
| Gelo | 28 · Ano Novo | Cada convidado guarda uma porção para quem está trabalhando. O jogador escolhe uma entrega de última hora. | No primeiro dia de Semeio, a pessoa devolve a tigela e faz o primeiro convite do ano. |

## Datas que se tornam nossas

- **Primeira manhã na fazenda.** A partir do segundo ano, no aniversário da chegada, alguém devolve um envelope de sementes. O remetente depende da primeira entrega registrada. Sem registro, Sylveth oferece uma nova troca. Dário só pode aparecer depois do resgate.
- **Aniversário da fundação.** A data histórica permanece em aberto. Proponho uma comemoração no dia 12 de Véu, dia livre no calendário atual. Antes da descoberta sobre Cindar, moradores consertam as escadas juntos. Depois dela, Mara lê trechos autorizados. A identidade de Maelor continua privada se ele pediu isso.
- **Primeiro encontro e casamento.** Guardar dia e estação de cada compromisso aceito. No aniversário anual, o casal pode voltar ao primeiro local, ficar em casa ou convidar amigos. Se houver várias relações, cada vínculo tem seu próprio calendário.
- **Memoriais.** Uma data de perda só entra no calendário depois de registrada na história. A família pode pedir privacidade. Manter em aberto a data da morte do marido de Mella.
- **Datas de nascimento.** Conservar a data e o ciclo lunar próprios de cada pessoa. O presente pode ser uma tarefa ou tempo juntos. O aniversário continua disponível sem romance.

### Quando dois eventos caem juntos

A festa ocupa a praça. A visita pessoal pode acontecer antes, durante o intervalo ou depois do turno. Zrix faz aniversário no Festival das Luas, Nimble na Colheita, Gurd nos Véus e Maelor no Ano Novo. O convite deve mostrar ambas as opções e seus horários. Proponho uma segunda oportunidade na manhã seguinte quando o turno impediu uma visita combinada. Uma promessa cumprida nessa janela evita a fala de esquecimento.

## Relações que mudam na rotina

| Etapa | O que faz a relação avançar | Exemplo de mudança visível |
|---|---|---|
| Conhecidos | Encontrar a pessoa em seu trabalho e voltar em outro horário. | O morador passa a cumprimentar o jogador pelo caminho. |
| Amizade | Cumprir uma promessa ou escolher tempo juntos. | Um convite parte do morador. A amizade pode seguir até a intimidade sem virar namoro. |
| Confiança | Resolver uma questão pessoal e respeitar um limite. | O morador pode confiar uma chave, uma receita ou a decisão de contar algo. |
| Namoro | Convite explícito e aceito. | O par propõe o segundo encontro e lembra a resposta ao primeiro. |
| Compromisso | Conversar sobre casa, trabalho, riscos e relações existentes. | Cada pessoa escolhe o que muda na própria semana. |
| Casamento | Pedido aceito, casa adequada, compromisso pessoal concluído e data combinada. | Cerimônia com testemunhas, um costume de cada família e a primeira manhã juntos. |
| Vida em comum | Dividir decisões sobre ausências, visitas, filhos, aniversários e cuidados. | A casa ganha objetos, horários, recados e lembranças do que os dois realmente fizeram. |

O documento social prevê até três parceiros com consentimento individual e compatibilidade. O protótipo limita a dois. A atualização precisa de uma conversa própria antes de ampliar o limite. Preservar os casais Nimble e Mirela, Gruta e Orlan, Mara e Tovin. A rota de Maelor é tardia. O catálogo jogável inclui Nymirian, ausente da lista de candidatos da direção social. Resolver essa divergência antes de escrever a cerimônia dele.

### Primeira sequência proposta · Liora

1. **Amizade.** Depois do expediente, Liora pede uma história para conseguir o assado. Gruta reconhece se o jogador inventou o final. Uma amizade próxima desbloqueia a canção completa.
2. **Convite.** Liora pergunta se o jogador prefere ouvir o ensaio ou caminhar até o cais. Recusar com carinho mantém a amizade. Se a cópia já foi revelada, ela mesma escolhe onde guardar a partitura.
3. **Compromisso.** Uma noite de chuva, ela deixa um banco perto da cama. Pergunta de que lado o jogador dorme e onde pode ensaiar sem acordar a casa.
4. **Casamento.** Gruta prepara caldo e assado. O casal escolhe se canta na praça ou se reserva a última estrofe para a cozinha. A cerimônia não cria vínculo de ressurreição.
5. **Crise.** O verso escolhido volta numa noite em que Liora esquece a melodia. Pode ser lembrado pelo parceiro, por um filho ou por um amigo. A rota de amizade continua capaz de ajudar. O destino de Liora depende dos acontecimentos confirmados.

## Ordem de implementação sugerida

O [refinamento de amizade, romance, casa e família](ref_intimidade_familia_vaalara.md) detalha as escolhas dos 28 moradores, os 11 convites românticos e os casos de conflito na agenda.

1. Convites com local, horário, opção de remarcar e memória da resposta. Testar no Plantio e nas Luas, com amigo, par e jogador sozinho.
2. Aniversário da fazenda, festa de fundação e conflitos entre datas. Validar o segundo ano, a troca de idioma e a recarga.
3. Uma rota completa de amizade e namoro. Validar recusa, mudanças de fase e segredos antes de expandir o elenco.
4. Casamento, consentimento, casa compartilhada e aniversários do casal. Preservar trabalho e relações anteriores dos moradores.
5. Filhos, padrinhos, cuidado e crise familiar. Nenhuma perda por simples passagem do calendário.
