# spec_vaalara_autoria_v3 · estúdio web

17/12/2026 · prioridade alta · runtime, conteúdo e editor · execução Codex por módulos independentes. Pedido humano de implementar todas as capacidades antes de considerar adoção. Escopo exclusivo prototipo/engine/lab/estudio/**, testes, capturas e HTMLs locais. Sem ativação no jogo principal, diretivas de outras sessões ou mudanças Unity. Depende de lab v2, sem promoção automática.

## 9. Base inspecionada
lab/README, modelos, mundo, app e sistemas v2 têm três áreas fixas de nove casas por eixo, uma receita, um NPC, uma horta e um inimigo. Preservar o editor legado e reutilizar grade.buscar, arte, efeitos, quadros e empacotamento. Separar rascunho, saves e formato v3.

## 16. Contratos e ordem
1. Três domínios JS sem dependência de DOM na lógica. APIs globais e CommonJS. Cada domínio expõe padrao(), validar(config), iniciar(config), montar(el,config,onChange) para coleções com IDs estáveis, validação de dados, criação, edição e exclusão. Testes *.test.cjs por dono.
- aventura.js (Aventura) inventário e equipamentos, loja, crafting, XP, armas, armaduras, combate por turnos com IA, magias e loot. acao(s,c,id), encontrar(s,c,id), opcoes(s,c), resumo(s,c).
- campo.js (Campo) tempo, estações, clima, culturas e animais por instância. acao(s,c,id,chave,tipo,ref), opcoes(s,c,chave,tipo,ref), dormir(s,c), resumo(s,c).
- historia.js (Historia) personagens, rotina, diálogos, escolhas, afinidade, missões e eventos com condições/recompensas. acao(s,c,id,ref), opcoes(s,c,ref), avaliar(s,c), resumo(s,c).
2. Composição pelo titular. mundo.js e modelos.js com mapas retangulares de tamanho configurável, várias áreas e casas, viagens por ligações bidirecionais, interiores frontais, móveis e entidades tipadas, validação e acessos. iniciar(p), executar(p,s,cmd), rota(p,s,i). Renderizar com ordenação por base, câmera, clima, clip e efeitos, autoria de mídia e som. app.js, index.html e estilo.css para edição sem código, seleção de módulos, jogar, gravar, reabrir, desfazer e exportar. empacotar.cjs <destino.html> gera editor portátil, sem sobrescrita. Dois mundos jogáveis com objetivos distintos. Documentar limites e formatos.
3. Gate integrado Node --test *.test.cjs zero falhas e navegador.cjs em Chrome com editor portátil. Editar, viajar, completar objetivos em campanhas, recarregar e exportar. Conferir imagens reais.

## 23. Riscos
Rejeitar dados inválidos e referências quebradas antes de jogar, evitar duplicação de recompensa, transações parciais, movimento remoto, uso de conteúdo como código e vazamento entre projetos. Testar estes casos e a recuperação após derrota. Sem promessa de conversão automática dos formatos legados. Registrar lacunas de integração e evidência.

## Evidência de execução em 17/12/2026
PASS no gate integrado do Estúdio 3. Comandos no README de prototipo/engine/lab/estudio/. Suíte Node combinada 90/90, dos quais 41 do Estúdio 3. HTML portátil gerado com empacotar.cjs e executado no Chrome com navegador.cjs --exemplos. Testado novo projeto, importação de PNG como herói, pintura, desfazer/refazer, exportação/importação JSON, reprodução do HTML com título escapado, criação/edição/exclusão de NPC, abas, viagens, retomada em interior, cultivo, diálogo com ramificação, oficina, combate, vitória nos dois modelos, exportação e coleta nos dois jogos independentes. As capturas de editor, autoria, interior, partida e combate foram revisadas. Nomes sobrepostos e transparência do inimigo ajustados. Catálogo e limites no README. Sem adoção, alteração de Unity ou da campanha, sem promoção automática. Pendências de aceitação humana incluem audição, revisão de animação e oclusão em composições variadas, dispositivos móveis e desempenho extremo.
