# ui-calculadora · modo gráfico

2026-12-18 · Claude (pedido do Ark)
- Separadores «🧮 Científica | 📈 Gráfica» no painel da calculadora (o título passa a «Calculadora»). A científica original fica intacta.
- Gráfica: até 3 funções y(x) com cores; teclas x ^ ( ) √( π e × ÷ ln( log( sin(; eixos e grelha com números; toca para ler coordenadas de todas as funções nesse x; arrastar desloca; roda/dois dedos/＋－ ampliam; «Ajustar» escolhe o y automaticamente; intervalo de x editável; rad/graus.
- Usa evaluateCalc (o mesmo avaliador da científica), com multiplicação implícita (2x, 3(x+1)).
- Guarda funções, janela e modo em localStorage ct1.ui.grafica. Painel mais largo em modo gráfico.
- Ficheiros: calculadora.js, calculadora.css. Inserção: python ui-inject.py CT1-Quimica-piloto.html ui-calculadora
