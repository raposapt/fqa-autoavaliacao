# UI-CADERNO · registo de alterações (Claude)

## 2026-12-18 · v1 (pedido do Ark: mais espaço no caderno)
- **Folha extensível:** acrescentei os botões «➕ Folha mais larga →» (+720 px, até 5760) e «➕ Folha mais alta ↓» (+432 px, até 3456). A folha fica dentro de uma área com barras de deslocamento horizontal e vertical, sempre visíveis. O desenho já feito mantém-se, porque as coordenadas são absolutas.
- **✋ Mover:** é uma ferramenta para deslocar a folha com o dedo sem riscar. Desligada, o dedo desenha.
- **Ecrã inteiro e tamanho do painel:** botão ⛶ no caderno e na calculadora. Em computador, o painel aumenta-se puxando o canto inferior direito.
- **Ficheiros:**
  - `ui-caderno/caderno.css` e `ui-caderno/caderno.js` têm o painel, o ecrã inteiro e o redimensionamento. Inserem-se com `ui-inject.py`.
  - `ui-caderno/patch_notebook.py` altera a função `notebook()` do HTML principal: troca o 1440×864 fixo por `pg.w`×`pg.h` e acrescenta a `.sheetWrap` e a `.sheetTools`. Pode correr-se várias vezes, porque detecta se já foi aplicado.
  - **ChatGPT:** se regenerarem o HTML a partir de outra fonte, corram `python patch_notebook.py CT1-Quimica-piloto.html`.

## v2 · caderno digital com páginas (2026-12-18, pedido do Ark)
- `window.notebook` passa a ser o do módulo (a função original do ficheiro fica, mas já não é usada).
- **Páginas A4** (1240 × 1754): ‹ Página n / N ›, ➕ Nova página (a seguir à actual), 🗑 Apagar página (toca duas vezes para confirmar). Papel por página: Quadriculado, Pautado (com margem), Liso, Orbitais (até 5p).
- **Gravação automática** neste dispositivo e navegador, por aluno (`person.id`) e por aula, em IndexedDB (`ct1-caderno` / `aulas`, chave `aluno|código`), com recurso a localStorage. Guarda os traços (vectores), não imagens. Não é enviado para o Sheets (a sincronização é do backend/ChatGPT).
- **Ampliar/reduzir**: − / + (25%–400%), «↔ Largura», «📄 Página inteira», Ctrl + roda do rato, dois dedos (cancela o traço começado). «✋ Mover» para deslocar com o dedo.
- **Exportar**: «🖼️ Guardar PNG (esta página)» exporta a página inteira em 1240 × 1754, seja qual for o zoom; «📕 Guardar PDF (todas as páginas)» gera um PDF A4 com uma página por folha, sem bibliotecas (JPEG embutido).
- Caneta Fino/Grosso. Testado: desenho, páginas, zoom, gesto de dois dedos, gravação após recarregar, PNG 1240×1754, PDF de 2 páginas A4 (pdfinfo).
