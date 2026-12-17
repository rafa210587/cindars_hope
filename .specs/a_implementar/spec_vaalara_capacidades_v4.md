# spec_vaalara_capacidades_v4 · Estúdio web

17/12/2026 · P1 · execução autorizada na conversa para a lista integral de capacidades faltantes. Depende da versão 3. Escopo prototipo/engine/lab/estudio/**, executáveis e HTMLs separados. Manter sessões existentes, Unity, saves do RPG e implementação original de cavernas intactos. Usar recursos originais locais.

## 9. Base
Inspeção de app, mundo, cena e modelos mostra editor 5–64, missões lineares, combate por turnos e saves por comandos. Grade compartilhada e posição por célula. Preservar formato 3 para importação e testes de regressão. A documentação da FASE9F no caminho indicado está incompleta. Aplicar ao laboratório o contrato de revisita por snapshot, independente da campanha Unity.

## 16. Execução paralela com donos exclusivos
- Ação e personagens em acao.js e testes. Configuração opcional, simulação passo a passo de arena em tempo real com combos, esquiva, projéteis, status e chefe. Editor de corpo, visuais de equipamento e controles. Reutilizar recompensas do catálogo.
- Campo e comércio em producao.js e testes. Irrigação, adubo, ferramenta, automação, estoque, reposição e variação de preço por comerciante. Ações por ID, dados simples.
- Sociedade em sociedade.js e testes. Editor de grafo, escolhas e consequências persistentes, horários, itinerários entre regiões e navegação real. 
- Integração titular em app.js, mundo.js, cena.js, mapas.js, index.html, estilo.css e módulos próprios. Camadas, seleção retangular, copiar e colar, terrenos e escala, paredes, ligações verticais e rotação. Andares persistentes, relógio, luz, som, layout visual, diagnósticos, slots com recuperação, migração, exportação Windows e navegador móvel. Cenário de compatibilidade usando dados reais. Montar editores no contrato montar(el,p,onChange), validar dados antes de jogar. Gravação independente do projeto. Não alterar arquivos dos demais donos durante a implementação.
- Gate conjunto Node --test e navegador Chromium de autoria, retomada, viagem, combate e exportação. Registrar evidência por recurso e comparar cenários do protótipo. Não inferir paridade a partir de smoke tests.

## 23. Falhas
Garantir importação sem executar conteúdo, acesso físico, ausência de duplicação de loot e pagamento, recusa de ligações inválidas, recuperação de save corrompido e compatibilidade dos projetos antigos. Não promover para adoção automática. Documentar lacunas incluindo diferenças entre ambiente simulado e hardware.

## 24. Entrega e evidência de 17/12/2026

Implementação web entregue no Estúdio 4, com instruções reproduzíveis em prototipo/engine/lab/estudio/README.md. O pacote Vaalara-4 inclui o editor e quatro projetos publicados em HTML e EXE. Classico4 é uma cópia separada do protótipo, com edição dos quatro catálogos. Os artefatos locais estão em C:/Users/Rafa/.codex/visualizations/2026/12/17/01a28201-bb07-7cf2-a1f3-63b1ca0d1d6f. Os dois ZIPs foram reabertos e o SHA-256 de cada entrada foi comparado ao arquivo de origem.

- Node passou em 126 de 126 testes no comando conjunto do guia. integracao4.test.cjs percorreu as 21 etapas de Cartas da cidade, 100 níveis, retorno e reprodução do histórico. Verificou também importação, reserva, cópia e rotação.
- Chrome com perfil isolado passou na autoria e publicação de quatro jogos, reabertura dos HTMLs, campanhas de regressão, escolha de missão, combate em tempo real, recuperação e toque emulado a 390 × 844. Capturas em evidencia/ no Estúdio. Em classico/evidencia/ há a validação separada de edição e início na Fazenda. A validação do Clássico não percorreu todas as rotas do RPG.
- Os cinco executáveis locais verificaram o SHA-256 do HTML incorporado com --verificar. Precisam de Edge ou Chrome. A abertura gráfica pelos EXEs, a escuta de áudio espacial, o desempenho extremo e o uso em aparelho físico não foram validados.
- A campanha adaptada usa uma planta própria. O Clássico edita dados no runtime do protótipo. Não foi demonstrada equivalência integral de mapas, regras ou saves entre os dois modos e Unity. Nenhuma mudança de fluxo das outras sessões.
- Unity fora do escopo web. Nenhuma alteração em Assets, cavernas do jogo existente ou saves principais. Ainda sem validação da perspectiva de cada combinação de mobiliário na câmera jogável.
