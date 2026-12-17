# spec_vaalara_laboratorio_v2 · web 0.2 a 1.0 candidata

17/12/2026 · runtime, editor e distribuição · P1 · serial na composição, paralelo por arquivo · Codex. Proposta de etapas autorizada em conversa ("manda ver"), com adoção pelas demais sessões adiada. Depende da 0.1 local. Não ativar no RPG, Unity, outros editores, AGENTS ou saves. Escopo de escrita prototipo/engine/lab/**, evidências e HTML portátil separado. Sem promoção automática.

## 9. Auditoria e integração
A versão 0.1 possui nove arquivos/entradas, grade.buscar em uso no RPG, jogo.criar com coleta e editor de mapa 9x9. Reusar grade.js e as artes sem alterar consumidores. Dados do RPG consultáveis apenas como referência. Manter v1 intacta. Namespace próprio de armazenamento. UI em português.

## 16. Contratos, donos e sequência
1. sistemas.js (domínio e sistemas.test.cjs) expõe Sistemas.iniciar(config) e Sistemas.acao(estado, tipo, config) → mensagem. Estado simples por partida. Inventário, loja, oficina, equipamento, dia, clima, animais, cultivo, magia, IA e combate isolados, sem DOM. Testar custos, morte, recuperação, progressão e bloqueios.
2. narrativa.js e narrativa.test.cjs expõem Narrativa.validar(config), iniciar(config), interagir(estado,config), avaliar(estado,config). NPC, rotina, afinidade, diálogo, missões encadeadas com condições e recompensa única, editor DOM por função montar. Validar referências e progresso.
3. efeitos.js e efeitos.test.cjs expõem Efeitos para edição e reprodução de animação, iluminação, som e efeitos por configuração. Sem recursos externos, áudio só após gesto. Cobrir limites.
4. Composição lab/index.html, estilo.css, app.js, mundo.js, modelos.js, empacotar.cjs, arte e testes. Mapas externos isométricos, interior frontal, mobília bloqueante, portas e retorno, viagens, controles de edição, partida independente, importação JSON, exportação HTML, dois RPGs curtos. Rota até vizinho de entidade, interação após chegada. Testar adjacência, retorno, vitória e isolamento. Documentar catálogo, integração em espera e limites.
5. Gate bloqueante integrado Node --test prototipo/engine/lab/*.test.cjs (zero falhas) e cenário Chrome de criação, travessia, interação e exportação jogável. Conferir capturas e registrar lacunas.

## 23. Riscos
Recusar arquivos malformados, preservar dados anteriores, nenhum script no conteúdo. Separar saves por projeto e versão. Não prometer paridade com RPG principal. Adoção exige ainda validação integrada, revisão humana e decisão posterior do usuário.

## Evidências · 17/12/2026
Gate do laboratório PASS. Comandos reproduzíveis no README da pasta. Node 49/49 (27 laboratório + 22 da engine 0.1 e rotas). Chrome headless com perfil temporário, editor portátil e --exemplos PASS. Abas abertas, cabana e retorno por clique, campanha de colheita com save e retomada, campanha de combate até vitória, dois HTMLs exportados pelo editor e reabertos com coleta. Regressão após fuga corrigida e coberta. Capturas em prototipo/engine/lab/evidencia/ (editor, interior, colheita, combate e partida). Conferência visual parcial do editor, interior e combate. Imagens existentes, sem novos sprites. Teste de áudio perceptivo, comparação completa de oclusão, campanha principal e integração Unity não executados. Runner corrigido para aguardar deslocamento só na partida.
Status experimental. Sem promoção a 1.0, sem adoção pelas outras sessões. Catálogo, contratos e pendências em prototipo/engine/lab/README.md. Cenário humano pendente inclui edição e importação de um projeto, teste das duas aventuras, profundidade em torno dos móveis, som e conforto dos controles.
