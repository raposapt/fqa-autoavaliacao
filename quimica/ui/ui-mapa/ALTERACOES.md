# UI-MAPA · registo de alterações (Claude)

## 2026-12-18 · v1: mapa de aprendizagem

**Ficheiros**
- `ui-mapa/mapa.css` e `ui-mapa/mapa.js`: o módulo.
- `ui-mapa/teste-no-curso.html`: cópia de teste com este módulo e o `ui-exercicios`. Foi feita a partir do `CT1-Quimica-piloto.html` de 18 Dez., 17:48. Serve só para experimentar e não substitui o ficheiro principal.
- `ui-inject.py`, na pasta `percurso`, insere os módulos: `python ui-inject.py CT1-Quimica-piloto.html ui-exercicios ui-mapa`. Pode correr-se várias vezes, porque troca os blocos `<!-- UI-MAPA:CSS/JS -->`.
- **Não alterei** o `CT1-Quimica-piloto.html`, a pasta `CT1-Google`, a avaliação nem o registo de progresso. Não publiquei nada no GitHub.

**Funcionalidades**
- Botão «🗺️ Mapa» no topo, antes de «O meu percurso». Abre o mapa das 53 aulas, organizado pelos 2 domínios e 6 subdomínios, com as cores de cada subdomínio.
- Cada aula é um círculo:
  - verde com ✓ quando está concluída (todas as etapas);
  - com anel amarelo e preenchimento proporcional à percentagem quando está iniciada;
  - em branco quando está por começar.
  - A próxima aula sugerida tem um halo amarelo e a aula actual tem contorno.
- Ao tocar numa aula abre um cartão com o título, o estado, as etapas e o Domínio, e os botões «Abrir aula», «Praticar» e «Verifica». Nenhuma aula fica bloqueada.
- Cartão «▶ Retomar» com a última actividade (aula e separador). Se ainda não houver nenhuma, sugere a primeira aula por concluir.
- Correcção de layout para telemóvel: as barras n/N dos subdomínios deixam de se sobrepor ao título.

**Integração (para o ChatGPT / Apps Script)**
- O `<script>` deve ficar depois do script principal. Usa em leitura `db`, `ids`, `palette`, `topics`, `tabs`, `stepsOf`, `progressOf`, `masteryOf`, `lessonBar`, `go`, `openTab`, `l`, `pos`, `el`, `box`, `bt`, `art` e `esc`.
- Envolve `openTab()` só para guardar a última actividade em `localStorage['ct1.ui.ultimo']` = `{code, m, t}`. Na versão escolar, este dado pode passar a ir para o Sheets se quiserem retomar noutro dispositivo. Basta trocar `get()` e `localStorage.setItem` no início do módulo.
- Na versão escolar, «concluída» e «iniciada» saem do mesmo `stepsOf()`, por isso mantêm-se coerentes com o progresso sincronizado.

**Testado:** Chrome a 1100 px e a 390 px. Testei o mapa, o cartão de cada aula, o «Retomar» (volta à aula e ao separador certos) e a abertura directa do Verifica, sem erros de JavaScript.

## 2026-12-18 · integração
- Integrado no `CT1-Quimica-piloto.html` e publicado no GitHub (`quimica/index.html`) a pedido do Ark, porque o ChatGPT ficou sem uso. A versão Apps Script (`CT1-Google`) não foi alterada.
