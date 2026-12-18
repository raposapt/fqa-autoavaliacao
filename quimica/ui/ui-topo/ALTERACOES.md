# UI-TOPO · registo de alterações (Claude)

## 2026-12-18 · v1 (pedido do Ark: menos redundância no topo)
- As caixas dos subdomínios mostram o nome completo (por exemplo, «Massa e tamanho dos átomos») em vez de uma palavra só.
- A barra no canto superior direito das caixas e dos 2 domínios passa a mostrar a percentagem de etapas sem números, com as cores das listas: menos de 25% vermelho, menos de 50% laranja, menos de 75% amarelo e a partir de 75% verde. A percentagem e o n/N de aulas concluídas aparecem ao passar o rato (`title`).
- A lista de subdomínios (`#unitPicker`) fica escondida, porque as caixas fazem o mesmo. Fica só a lista das aulas, a toda a largura.
- O «Diagnóstico e testes» deixa de ter entrada no topo, por decisão do Ark: os testes já estão em cada módulo. O diagnóstico inicial continua acessível a partir da aula 1.1.01 («Ponto de partida»).
- Só mexe na apresentação: envolve `refreshPath` e não altera dados.

## 2026-12-18 · lista de aulas no cabeçalho e caixa do Verifica (pedido do Ark)
- A caixa da lista de aulas por cima do cabeçalho deixou de aparecer (repetia a informação). A mesma lista abre pelo botão **☰ Aulas** no canto do rectângulo grande, ou tocando no título da aula (o #lessonPicker é movido para debaixo do cabeçalho; o original continua a funcionar).
- A caixa «Domínio —» passa a «📝 Verifica por fazer» / «📝 Verifica 60% · precisa de 70%» / «📝 Verifica 80% ✓», com explicação ao passar o rato, e abre o Verifica ao tocar. Escondida em aulas sem Verifica.
