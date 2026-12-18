# UI-EXERCICIOS · registo de alterações (Claude)

## 2026-12-18 · v1: componentes interactivos

**Ficheiros**
- `ui-exercicios/exercicios.css` e `ui-exercicios/exercicios.js`: o módulo.
- `ui-exercicios/demo.html`: página de demonstração com um exemplo de cada componente. Abre-se no browser e funciona sem internet.
- `ui-exercicios/demo-src.html`: a mesma página, sem o módulo embutido.
- **Não substituí** o banco de exercícios. Os componentes estão prontos a usar, mas ainda não estão ligados a nenhuma aula.

**API** (`window.UIX`, sem dependências)
| Componente | Chamada | Opções principais |
|---|---|---|
| Correspondências (arrastar ou tocar) | `UIX.match(host, o)` | `pairs:[[termo, definição],…]` |
| Ordenar (arrastar ou setas ▲▼) | `UIX.order(host, o)` | `items:[…na ordem certa]` |
| Preencher espaços | `UIX.gaps(host, o)` | `text:'… [[resposta]] … [[resp|alternativa]]'`, `extra:[distractores]` |
| Configuração electrónica | `UIX.orbitals(host, o)` | `target:'1s2 2s2 2p3'`, opcional `subshells:['1s','2s','2p','3s']` para dar caixas a mais |
| Tabela Periódica | `UIX.ptable(host, o)` | `answer:'Mg'`, uma lista, ou uma função `e=>e.g===17`; `hint:e=>'…'`; `maxZ` |

Todas as chamadas aceitam também `q` (enunciado), `why` (explicação quando acerta), `help` e `onDone(certo, detalhe)`.

**Comportamento**
- Arrastar funciona com rato, dedo e caneta (pointer events). Há sempre a alternativa por toque: tocar no item e depois no destino. Também funciona com o teclado (Tab e Enter).
- O feedback é verde ou vermelho, com explicação. Nas orbitais, o feedback diz qual é a regra falhada: electrões a mais ou a menos, ou a regra de Hund.
- A Tabela Periódica pede confirmação com um segundo toque, para evitar toques acidentais. Mostra o nome, Z, o grupo e o período do elemento. No telemóvel desliza na horizontal.
- Funciona dentro do modo escuro do `ui-niveis` (classe `lv-dark`). Respeita `prefers-reduced-motion`.

**Integração**
- Os componentes não gravam progresso. Para contarem como treino, quem integra chama `register()`/`award()` dentro de `onDone`. Fica do lado do ChatGPT, para não mexer nos critérios.
- Para inserir no curso: `python ui-inject.py CT1-Quimica-piloto.html ui-exercicios`.

**Testado:** Chrome a 1100 px (rato) e a 390 px com toque simulado. Testei os 5 componentes com respostas certas e erradas, incluindo a regra de Hund. Sem erros.

## 2026-12-18 · integração
- Integrado no `CT1-Quimica-piloto.html` e publicado no GitHub (`quimica/index.html`) a pedido do Ark, porque o ChatGPT ficou sem uso. A versão Apps Script (`CT1-Google`) não foi alterada.
