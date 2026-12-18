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
