# UI-NIVEIS · registo de alterações (Claude)

## 2026-12-18 · v1: escurecimento progressivo, Boss e preferências

**Ficheiros**
- `ui-niveis/niveis.css`: estilos do módulo (fonte).
- `ui-niveis/niveis.js`: comportamento do módulo (fonte).
- `ui-niveis/inject.py`: insere ou substitui o módulo num HTML (`python inject.py CT1-Quimica-piloto.html`). Pode correr-se várias vezes: troca os blocos entre `<!-- UI-NIVEIS:CSS -->…<!-- /UI-NIVEIS:CSS -->` e `<!-- UI-NIVEIS:JS -->…<!-- /UI-NIVEIS:JS -->`.
- `CT1-Quimica-piloto.html` = `quimica/index.html` (GitHub): só ganhou os dois blocos marcados. O resto do ficheiro está igual.
- Não mexi em `CT1-Google\` nem no `CT1-Quimica-SCORM.zip`.

**Integração na versão Apps Script (para o ChatGPT)**
Copiar `niveis.css` para um `<style>` e `niveis.js` para um `<script>` colocado DEPOIS do script principal, porque precisa de `game()`, `award()`, `labels` e `level`. O módulo não lê nem escreve `person`, não altera a avaliação e não toca no Sheets. A única coisa que guarda é a preferência de aspecto em `localStorage['ct1.ui.tema']` (`claro` | `escuro` | `progressivo`).

**Funcionalidades**
1. Escurecimento progressivo no cartão dos exercícios (Praticar e Desafios). Os níveis 1–4 são claros (cinza, azul, ciano, azul médio). Os níveis 5–8 são escuros: violeta escurecido, roxo escuro, azul-noite com vermelho, e preto azulado com dourado no Boss.
2. Boss: fundo preto azulado com brilho dourado e barra de energia.
   - A energia desce 30% quando o aluno escreve a resposta (40 caracteres ou mais) ou marca «Escrevi no caderno».
   - Desce mais 10% ao comparar com a resposta de referência.
   - Desce o resto à medida que o aluno marca os critérios.
   - Quando o `award()` do Boss é chamado, aparece o 🏆 «Boss vencido!» com faíscas, e os botões «Repetir o desafio» e «Voltar ao nível 1».
3. Transição suave ao mudar de nível: o fundo muda de cor em 0,45 s e o exercício entra com um ligeiro deslize.
4. Preferências ☀️ Claro / 🌙 Escuro / 🌗 Progressivo no topo dos exercícios. A predefinida é a Progressiva.
5. A cor do subdomínio (`--tone`) continua no cabeçalho e na navegação, e aparece também como faixa no topo do cartão dos exercícios.
6. Feedback verde e vermelho com cores próprias para o fundo escuro, com contraste AA. As miniaturas das orbitais ficam sobre um fundo claro.
7. Responsivo: em ecrãs com menos de 600 px os níveis ficam em 2 filas de 4, as preferências ocupam a largura toda e a barra do Boss passa para uma linha própria.
8. Acessibilidade: com `prefers-reduced-motion` não há animações nem transições. O nível é anunciado aos leitores de ecrã («Nível 5 de 8 · Aplicar»). A barra do Boss é um `progressbar` com `aria-valuenow`. Há suporte para `forced-colors`.

**Testado:** Chrome, a 1100 px e a 390 px, nos níveis 1, 5, 7 e 8. Testados também os modos Escuro e Claro e um Boss completo até à vitória, sem erros de JavaScript.

## 2026-12-18 · v2: Praticar e Desafios separados (pedido do Ark)
- O Praticar mostra só os níveis 1–4, com pistas. Os Desafios mostram os níveis 5–8, com o Boss. Antes, os dois separadores tinham os mesmos 8 níveis.
- «Seguinte →» no nível 4 passa para os Desafios. Há também botões de ligação entre os dois («🎮 Níveis 5–8 nos Desafios →» e «← Níveis 1–4 no Praticar»).
- Títulos novos: «Praticar com pistas · níveis 1 a 4» e «Desafios · níveis 5 a 8, com o Boss».
- Os critérios de progresso não mudaram (`stepsOf`): o Praticar continua a pedir 4 níveis e os Desafios o Boss.

## 2026-12-18 · correcções de conteúdo no `CT1-Quimica-piloto.html` (pedido do Ark, com o ChatGPT sem uso)
- 1.1.02, resposta escrita: a pergunta do carbono-14 passou a ser «Um colega afirma: … A afirmação está correcta? Justifica, sabendo que Z(C) = 6.». A resposta de referência começa agora por «Não, a afirmação está errada» e explica o 14 − 6 = 8 e o 12 − 6 = 6.
- 1.2.03, 1.3.04 e 2.1.05: as respostas de referência começam agora por «Não.» ou «Nem sempre.», porque as perguntas são de sim ou não.
- **ChatGPT:** se estes textos vierem de um gerador ou de um JSON vosso, apliquem lá as mesmas correcções.

## v3 · 8 níveis num só separador (2026-12-18, pedido do Ark)
- Retirada a divisão Praticar 1–4 / Desafios 5–8. O Treino mostra os 8 níveis, do mais fácil ao Boss. O antigo separador 7 (Desafios) abre o Treino. Critérios de progresso inalterados (stepsOf: 4 níveis + Boss).
