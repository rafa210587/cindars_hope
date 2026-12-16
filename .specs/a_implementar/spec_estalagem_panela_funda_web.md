# Estalagem Panela-Funda no protótipo web

Complemento de H09 do catálogo de interiores. Escopo aprovado pelo usuário em 16/12/2026.

- Reorganizar o salão sem mudar a planta 24 × 18, os dois balcões, as três mesas, as seis cadeiras, os quatro quartos, o banho e a cozinha. Preservar os horários, preços e serviços de Orlan e Gruta.
- Conservar a vista frontal elevada e o piso reto. Dar identidade à área de refeições com louça, comida, iluminação quente, madeira e objetos de viagem. Manter o eixo de entrada e os corredores livres.
- Permitir sentar em qualquer cadeira livre pelos controles de interação existentes e levantar por interação ou movimento. Evitar sobreposição, reserva persistente, avanços de tempo ou bônus.
- Manter viajantes silenciosos durante todo o dia, variando aparência, ocupação e postura por visita ou período. Garantir assentos livres. Não duplicar os moradores, alterar seus turnos ou criar entradas em saves, diálogos e missões.
- Verificar poses em jogo, ida e volta aos seis assentos, lotação diurna e noturna, balcões, camas e saída. Executar a regressão do protótipo.

## Evidência de 16/12/2026

Implementação web validada em escopo. DEFERRED_TO_FINAL_HUMAN_VALIDATION. Mantida na pasta ativa até a avaliação em jogo.

- Regressão com `node --test --test-concurrency=3 "prototipo/testes/*.test.cjs"` passou em 1.341 de 1.341 testes. A suíte salao-estalagem cobre 28 dias × 24 horas, postura, lugares livres e alvos projetados das seis cadeiras.
- Chromium isolado, dia 1 às 19h. Entrada pela rua, clique em cadeira livre, ação para levantar e sentar novamente, movimento para levantar. O cenário interiores-jogo registrou 50 px de caminhada, oito interações e saída sem falhas. [Captura do salão](../../prototipo/evidencia/Estalagem-Panela-Funda.png).
- Conferência humana pendente. Entrar de manhã e à noite, comparar a ocupação, tentar sentar em lugar ocupado e alcançar cada cadeira quando livre. Verificar os balcões, os quartos e a saída. Repetir no controle e em tela sensível ao toque. Sem alterações em Unity ou no formato de save.
