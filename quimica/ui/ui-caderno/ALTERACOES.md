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

## v3 · scroll de páginas, títulos, capítulos e gravação na conta (2026-12-18, pedido do Ark)
- As páginas ficam **umas por baixo das outras, em scroll contínuo** (como um PDF); «➕ Nova página» no fim. A página actual é a que está no centro (contorno dourado).
- Cada página tem **título** e botão **📑 Capítulo** (a página passa a abrir um capítulo; cabeçalho verde). O **índice** (lista no topo) agrupa as páginas por capítulo e salta para a escolhida. 🗑 apaga a página (dois toques).
- Papel por página; desfazer/refazer em qualquer página (histórico comum).
- **Exportar**: «🖼️ PNG do visível» (o que está no ecrã, na resolução da página), «📄 PDF desta página», «📕 PDF do caderno» (todas, A4, com título e número de página).
- Memória: só as páginas perto do ecrã têm canvas; as outras são redesenhadas a partir dos traços quando aparecem. Papel como imagem de fundo (uma por tipo).
- **Gravação**: automática no dispositivo (IndexedDB) e, na versão escolar, na conta do aluno se o servidor tiver `lerCaderno`/`guardarCaderno` (a mais recente ganha). Código do servidor proposto em `servidor/caderno.gs` (ficheiro JSON por aluno e aula numa pasta privada do Drive do professor; usa contexto_/testeCT1_). **Não foi integrado no CT1-Google** (pasta do ChatGPT).
- Testado: scroll, índice, títulos/capítulo, gravação após recarregar, nuvem simulada (outro dispositivo abre o mesmo caderno), PNG/PDF (pdfinfo), dois dedos.

## v3.1 · gravação na conta escolar integrada (2026-12-18, Ark escolheu «Claude junta já»)
- `CT1-Google/escola/servidor.gs`: acrescentado no fim o bloco «Caderno digital» (lerCaderno, guardarCaderno e auxiliares). Guarda o caderno comprimido (gzip + base64, partes de 45 000 caracteres) numa folha oculta **«Cadernos»** da folha privada do professor: uma linha por conta e aula. **Sem novas autorizações** (usa só SpreadsheetApp, já autorizado). Valida a conta (token), o código da aula e o formato; LockService.
- `CT1-Google/gerar-escola.py`: rodapé passa a dizer que o caderno fica guardado na conta escolar.
- Cliente: chave local por e-mail do aluno na versão escolar (computadores partilhados não misturam cadernos); entre local e conta, abre o mais recente.
- Testes: gerar-escola.py PASS (todos) e simulação do servidor em node (grava/lê 30 páginas, encolhe, modo teste separado, token e aula inválidos recusados).
- O código do servidor não vai para o GitHub (só a cópia de referência fica na pasta do PC).

## v3.2 (2026-12-18, pedido do Ark)
- Espessura: ✏️ seguido de 4 círculos de tamanhos diferentes (3, 6, 10, 16).
- 🗑 numa página que abre capítulo retira **só o capítulo** (a página e as seguintes ficam). Apagar uma página pede confirmação e pode ser desfeito com ↶ (também retirar capítulo e limpar a única página).
- Espessuras passam a 1,5 · 3 · 6 · 10 (saiu a mais grossa, entrou uma mais fina); a predefinida é 3.
