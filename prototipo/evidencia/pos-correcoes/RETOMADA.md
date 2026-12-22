# Retomada do playtest recorrente

Atualizado em 6 de dezembro de 2026. Verifique o registro mais recente antes de repetir um percurso em andamento. Use perfis de teste para importar os arquivos de campanha.

| Frente | Onde retomar | Evidência |
|---|---|---|
| Espada e talento final | Dia 2, andar 1, nível 2, 58/170 XP, Pegada de Ferro 1, 25 abates. O grau final exige 26 pontos investidos e os predecessores. | [Checkpoint](campanha-talento-checkpoint.json) · [Percurso](campanha-talento-continuacao.json) |
| Torneio | Dia 56 alcançado desde a tela inicial. Três duelos vencidos, o segundo retomado após recarga, recompensa de 70 moedas. Próxima questão de balanceamento: tempo até o primeiro golpe adversário diante da abertura de espada e magia. | [Campanha](torneio-organico.json) · [Seis duelos de controle](pressao-torneio.json) |
| Tovin | Consulte a última entrada da campanha e o checkpoint antes de selecionar um objetivo da cadeia. | [Campanha](campanha-tovin-organica.json) · [Checkpoint](checkpoint-tovin-organico.json) |

Para continuar a mesma campanha de espada em um perfil de teste novo, execute na raiz do projeto:

```powershell
$env:PROTO_CONTINUAR_TALENTO='1'
$env:PROTO_IMPORTAR_CHECKPOINT_TALENTO='1'
node prototipo/testes/navegador.cjs
```
