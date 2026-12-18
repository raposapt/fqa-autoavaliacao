"""Torna a folha do caderno extensível (mais largura/altura com barras de deslocamento) e acrescenta a ferramenta ✋ Mover.
Uso: python patch_notebook.py ficheiro.html   (idempotente: não faz nada se já estiver aplicado)"""
import sys
f=sys.argv[1];s=open(f,encoding='utf-8').read()
if 'class="sheetWrap"' in s:print('já aplicado');sys.exit()
a=s.index("function notebook(host){");b=s.index("function evaluateCalc(",a)
n=s[a:b]
def rep(old,new,cnt=1):
    global n
    assert n.count(old)==cnt,(old,n.count(old));n=n.replace(old,new)
rep('<canvas width="1440" height="864" aria-label="Desenha com o dedo, rato ou caneta"></canvas>',
    '<div class="sheetWrap"><canvas width="\'+pg.w+\'" height="\'+pg.h+\'" aria-label="Desenha com o dedo, rato ou caneta"></canvas></div><div class="sheetTools"><button type="button" data-g="w">➕ Folha mais larga →</button><button type="button" data-g="h">➕ Folha mais alta ↓</button><button type="button" data-g="m" aria-pressed="false">✋ Mover</button></div>')
n=n.replace('1440','pg.w').replace('864','pg.h')
rep("const pg=pages.get(id),pad=","const pg=pages.get(id);pg.w??=1440;pg.h??=864;const pad=")
rep("pad.ontoggle=","const wrap=pad.querySelector('.sheetWrap'),size=()=>{c.style.width=(pg.w/14.4)+'%'};let moving=false;\n pad.querySelectorAll('.sheetTools button').forEach(x=>x.onclick=()=>{const g=x.dataset.g;if(g==='m'){moving=!moving;x.setAttribute('aria-pressed',String(moving));c.style.touchAction=moving?'auto':'none';c.style.cursor=moving?'grab':'crosshair';return}if(g==='w')pg.w=Math.min(pg.w+720,5760);else pg.h=Math.min(pg.h+432,3456);const sx=wrap.scrollLeft,sy=wrap.scrollTop;c.width=ink.width=pg.w;c.height=ink.height=pg.h;size();redraw();wrap.scrollLeft=g==='w'?wrap.scrollWidth:sx;wrap.scrollTop=g==='h'?wrap.scrollHeight:sy});\n size();\n pad.ontoggle=")
rep("c.onpointerdown=e=>{if(active!==null","c.onpointerdown=e=>{if(moving)return;if(active!==null")
s=s[:a]+n+s[b:]
st=s.index('</style>')
css=".scratch .sheetWrap{overflow:auto;max-height:min(70vh,620px);border-radius:5px;box-shadow:0 0 0 1px #ddc492;overscroll-behavior:contain}.scratch .sheetWrap{scrollbar-width:auto;scrollbar-color:#b79a62 #f3e6c6}.scratch .sheetWrap::-webkit-scrollbar{width:14px;height:14px}.scratch .sheetWrap::-webkit-scrollbar-thumb{background:#b79a62;border-radius:7px;border:3px solid #f3e6c6}.scratch .sheetWrap::-webkit-scrollbar-track{background:#f3e6c6}.scratch .sheetWrap canvas{box-shadow:none;max-width:none}.scratch .sheetTools{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.scratch .sheetTools button{flex:auto}.qPanel.uiMax .scratch .sheetWrap{max-height:calc(100dvh - 190px)}\n"
s=s[:st]+css+s[st:]
open(f,'w',encoding='utf-8',newline='').write(s);print('aplicado')
