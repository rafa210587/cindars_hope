# Revisão Fable · interiores-final

# Revisão independente: interiores do protótipo browser

**Base:** leitura estática das 4 capturas e dos trechos anexos (`mundo.js`, `interiores-programa.js`, S01/S04). Nada foi executado; as capturas podem anteceder o código atual, e as medidas em pixels de tela são aproximadas.

## 1. Vãos internos abaixo do mínimo no corredor da Estalagem
- **Observado:** `partition()` usa `half=Math.min(51,(hi-lo)*.32)`. Um cômodo de 3u (114 px) recebe vão de ~73 px, cerca de 1,92u, e nenhum vão passa de 2,68u. S01 §10 pede ≥2,4u no corredor compartilhado principal.
- **Evidência:** `casa-Inn.webp`, vão salão→corredor em x≈757–848 (~91 px de tela, ~1,95u).
- **Reproduzir:** entrar na Estalagem e medir o vão entre os trechos de parede ao norte do salão, sob o corredor.
- **Aceite:** vão do corredor ≥2,4u; demais ≥1,8u, medidos na geometria.

## 2. Portas privadas duplicadas e por cômodo indevido
- **Observado:** o laço de `doors` cria uma porta por adjacência entre cômodo privado e público. O quarto de Orlan ganha duas, uma delas saindo do banho; o quarto de Renko também ganha duas (estoque e copa).
- **Evidência:** `casa-Inn.webp`, portas em x≈686 (sobre o piso azul) e x≈800; `casa-Residential_2.webp`, portas em x≈453 e x≈825.
- **Reproduzir:** entrar nos dois endereços e contar as portas na parede sul de cada quarto privado.
- **Aceite:** uma porta por quarto privado, voltada para corredor ou circulação, nunca para o banho.

## 3. Balcão igual a mesa e atendente parado no eixo de entrada
- **Observado:** `timber()` mapeia `^counter_` para `table`. Na Estalagem, os balcões de Orlan e Gruta são idênticos às mesas do salão. Orlan e Renko aparecem sobre o tapete central, ~45 px ao norte do jogador, longe do balcão; o de Renko está no canto sudeste.
- **Hipótese:** o posicionamento vem de `HabitantesAnimados.interior`, que não foi anexado.
- **Evidência:** `casa-Inn.webp` (mesas em x≈470 e 810) e `casa-Residential_2.webp`.
- **Reproduzir:** entrar e tentar identificar o balcão sem passar o cursor.
- **Aceite:** balcão com sprite ou detalhe próprio; atendente atrás ou adjacente a ele; eixo porta→salão livre na entrada.

## 4. Marcadores sem rótulo nem distinção no interior
- **Observado:** `mark()` suprime o rótulo quando `scene==='interior'`. Losangos de serviço, cama de hóspede, expositor e "Quarto particular" ficam idênticos.
- **Evidência:** `casa-Inn.webp` mostra cerca de 11 losangos iguais; o único texto é o botão "E".
- **Reproduzir:** passar o cursor sobre um losango de porta trancada e um de balcão.
- **Aceite:** rótulo no hover ou na proximidade, e ícone distinto para acesso reservado.

## 5. Móveis invadindo paredes e sprite de rua em quarto
- **Observado:** não há ajuste da posição pela largura do sprite. No Posto do Guardião, o fogão cobre a base da parede do quarto e encosta além da parede oeste. No Carvalho Torto, `lamp` vira `streetlamp` (79 px), um poste de rua em cada quarto.
- **Evidência:** `casa-GateKeeper.webp`, fogão em x≈358–458, y≈362–420; `casa-CarvalhoTorto.webp`, postes em x≈267 e 686.
- **Reproduzir:** entrar nos dois endereços e olhar o canto noroeste da faixa central e os quartos.
- **Aceite:** nenhum sprite sólido cruzando a linha de parede; luminária de interior com sprite próprio ou removida.

## Verificação que faltou
A colisão testa um ponto com folga fixa de 5–7 px, então os testes de navegação provam conectividade, não passagem de corpo. Falta um teste que meça cada vão e corredor dos 24 endereços contra a fórmula de S01 §10, usando a largura real de suporte do jogador e do maior morador (Orc no Carvalho Torto) e com os NPCs presentes.
