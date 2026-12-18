# UI-PERCURSO · registo de alterações (Claude)

## 2026-12-18 · v1: cada aula com dois modos, Estudar e Praticar, e «Continuar» (decisão do Ark)
- **Menu da aula:** os 11 separadores foram substituídos por 🏠 (início da aula), «📖 Estudar n/4», «🎮 Praticar n/4» e 📚 (Recursos).
  - Estudar: Resumo, Vídeos, Explorar e Memorizar.
  - Praticar: Treino 1–4, Desafios 5–8, Verifica e Exame.
  - Recursos: Manual e Dúvidas.
  - Por baixo do modo activo aparecem só as suas etapas, com ✓ nas que estão feitas.
- **Início da aula** (antigo separador Objectivos): saíram os botões «Começar a estudar» e «Começar treino» e o bloco «Percurso da aula». Entraram um botão grande «▶ Continuar», que diz qual é a próxima etapa, e dois cartões, Estudar e Praticar, com barra de progresso. Os objectivos ficam por baixo.
- **Fim de cada etapa:** botão «Seguinte: …» para a etapa seguinte do mesmo modo. Na última etapa, o botão passa a «▶ Continuar» para a próxima por fazer.
- Ordem do «Continuar»: Resumo, Vídeos, Explorar, Memorizar, Treino, Desafios, Verifica, Exame, Manual, Dúvidas. Quando estão todas feitas, abre o mapa.
- **Não mudou:** os separadores continuam a ser os mesmos `openTab(m)`, e o progresso e os critérios continuam a vir de `stepsOf` e `visit`. As aulas de revisão (sem `ch`) mantêm o menu original.
- **Integração:** o `<script>` fica depois do script principal. Envolve `openTab` e `refreshPath`. Usa `stepsOf`, `l`, `box`, `mode` e, se existir, `mapa`.
- Inserido com `python ui-inject.py <html> ui-percurso`.

**Testado:** Chrome a 1100 px e a 390 px. Testei o «Continuar», o «Seguinte», a troca de modo, os Recursos, a mudança de aula, o mapa e as aulas de revisão, sem erros.

## v2 (2026-12-18, pedido do Ark)
- Praticar = 🎮 Treino · 8 níveis, 📝 Verifica, 🎓 Exame (sem «Desafios»). O Treino só fica ✓ com os 4 níveis e o Boss (etapas 5 e 7 de stepsOf). openTab(7) abre o 5.
- No início da aula, o botão grande fica **depois** de «O que vais aprender» («▶ Começar» na primeira vez, depois «▶ Continuar»). Retirados os dois cartões Estudar/Praticar (repetiam o menu).

## v3 (2026-12-18, pedido do Ark)
- No 🎮 Treino aparece «📱 Exercícios interactivos da Aula Digital»: Actividades, Quizzes e Testes interactivos desta aula (lidos dos mesmos links de «Todos os recursos», com a página do manual). Não contam para o progresso. Aulas sem esses recursos (1.1.10, 1.1.11, 2.3.06, 2.3.07) não mostram o cartão.
