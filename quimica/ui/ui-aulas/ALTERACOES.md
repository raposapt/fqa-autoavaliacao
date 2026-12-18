# UI-AULAS · registo de alterações (Claude)

## 2026-12-18 · v1: exercícios interactivos nas aulas
- Acrescenta um cartão «🧩 Exercício interactivo» no separador Praticar destas aulas. É treino livre: não grava progresso e não conta para o Domínio.
  - **1.1.01**: correspondências sobre as partículas do átomo e frases com espaços (Z, anião).
  - **1.2.08**: ordem de preenchimento e diagramas de orbitais de C, N, O, F, Na, P e S.
  - **1.3.02**: Tabela Periódica, com 6 desafios (grupo e período, halogéneo, gás nobre, configuração → elemento, alcalino, bloco p).
- Precisa do `ui-exercicios`. Os conjuntos estão em `SET` em `aulas.js`: para outra aula, basta acrescentar o código e a lista.
- Inserido no `CT1-Quimica-piloto.html` e no `quimica/index.html` com `python ui-inject.py <html> ui-exercicios ui-mapa ui-aulas`.
