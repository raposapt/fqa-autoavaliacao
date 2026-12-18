# UI-CADERNO · registo de alterações (Claude)

## 2026-12-18 · v1 (pedido do Ark: mais espaço no caderno)
- **Folha extensível:** acrescentei os botões «➕ Folha mais larga →» (+720 px, até 5760) e «➕ Folha mais alta ↓» (+432 px, até 3456). A folha fica dentro de uma área com barras de deslocamento horizontal e vertical, sempre visíveis. O desenho já feito mantém-se, porque as coordenadas são absolutas.
- **✋ Mover:** é uma ferramenta para deslocar a folha com o dedo sem riscar. Desligada, o dedo desenha.
- **Ecrã inteiro e tamanho do painel:** botão ⛶ no caderno e na calculadora. Em computador, o painel aumenta-se puxando o canto inferior direito.
- **Ficheiros:**
  - `ui-caderno/caderno.css` e `ui-caderno/caderno.js` têm o painel, o ecrã inteiro e o redimensionamento. Inserem-se com `ui-inject.py`.
  - `ui-caderno/patch_notebook.py` altera a função `notebook()` do HTML principal: troca o 1440×864 fixo por `pg.w`×`pg.h` e acrescenta a `.sheetWrap` e a `.sheetTools`. Pode correr-se várias vezes, porque detecta se já foi aplicado.
  - **ChatGPT:** se regenerarem o HTML a partir de outra fonte, corram `python patch_notebook.py CT1-Quimica-piloto.html`.
