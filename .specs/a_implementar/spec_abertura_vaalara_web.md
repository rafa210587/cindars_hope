# A chegada a Cindar’s Hope

Aprovada por Rafa em 17/12/2026 para o protótipo web. A nova campanha deve ligar a estrada do menu à manhã jogável sem alterar o relógio ou conceder recompensas.

## Sequência e arte

Produzir separadamente cinco ilustrações panorâmicas originais em prototipo/arte/abertura, seguindo a direção de pixel art de arte/entrada-entardecer.webp. Preservar silhuetas, luz âmbar, verdes profundos, sombras violeta e texturas de madeira e pedra. Manter os focos longe das legendas.

1. Estrada ao entardecer, viajante de mochila e cidade no vale.
2. Herança, chave antiga e carta sob luz de vela.
3. Cabana modesta com cerca quebrada, campos secos e mato.
4. Fonte de Anya sob raízes, reflexos discretos.
5. Corvus diante dos vitrais de Kanthor. Encerrar com a orientação da carta e revelar a fazenda às 8h.

## Contrato

Em prototipo/app.js, index.html e módulo de abertura com CSS próprio, substituir os quatro parágrafos do modal intro por cenas legendadas em português e inglês. Usar o roteamento de controles e o áudio do jogo. Cerca de 45 s em reprodução automática, com avanço, pausa e pular. Movimento ambiental discreto, transição suave e respeito a movimento reduzido. Preservar a leitura no celular. Sem voz gravada nesta entrega.

Persistir apenas o índice s.intro de 0 a 4 e -1 para concluída. Retomar índices antigos válidos, nunca reabrir uma campanha concluída. Cancelar temporizadores ao sair ou mudar de cena. Manter o estado da carta independente. Não modificar combate, equipamentos, economia ou Unity.

## Aceite

No navegador em perfil temporário, verificar sequência, imagens carregadas, avanço, pausa, retomada, saída antecipada e entrega do controle. Inspecionar telas larga e estreita. Conferir que saves existentes e jornadas de teste não reiniciam a abertura. Registrar evidência e limites. Trailer posterior independente da execução do jogo.

## Evidência de 17/12/2026

SCOPED_PASS no protótipo web. Executar `node prototipo/testes/navegador.cjs` com PROTO_ABERTURA=manual e depois PROTO_ABERTURA=auto. A sequência automática levou 44,76 s. O teste manual conferiu cinco imagens carregadas, pausa, avanço, retomada na terceira cena, conclusão com foco no mundo, recarga da campanha concluída e salto. Capturas em Library/chegada-estrada.jpg e Library/chegada-celular.jpg, em 1280×720 e 390×844. Removido o ornamento da introdução anterior após revisão no formato vertical. Nova execução manual passou. A prévia local abriu pausada com Retomar em foco.

As cópias de teste continuam com intro=-1 por inspeção de estado.js. Controle e celular físicos, avaliação visual humana e migração de campanhas históricas não foram testados. Sem promoção global. Unity fora do escopo.
