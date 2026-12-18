# ui-perguntas · série de perguntas rápidas por vídeo

2026-12-18 · Claude (pedido do Ark)

- Depois de responder à «Pergunta rápida» de cada vídeo (separador Vídeos) aparece **«Próxima pergunta →»** (e «Repetir»).
- Cada vídeo tem uma série de **5 perguntas**: a pergunta rápida original + 4 escolhidas do material que já existe:
  até 2 perguntas rápidas de aulas anteriores com as mesmas competências, 1 de cálculo do banco (índice ≥ 6) e conceitos do banco (0–5).
  Não repete perguntas entre os vídeos da mesma aula. Na última: «Terminar ✓» → «Nova série» (sorteia outra).
- Barra de 5 segmentos e «Pergunta rápida · n / 5».
- **Treino livre**: não regista progresso (mount com rec sem id), não altera o banco de exercícios nem os critérios de Domínio.
- Ficheiros: perguntas.js, perguntas.css. Inserção: `python ui-inject.py CT1-Quimica-piloto.html ui-perguntas`.
- Para mais variedade real, o banco precisaria de mais perguntas por competência (tarefa do banco/ChatGPT).
