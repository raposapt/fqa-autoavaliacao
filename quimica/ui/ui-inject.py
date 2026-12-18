"""Insere (ou substitui) módulos de interface num HTML do curso.
Uso: python ui-inject.py ficheiro.html ui-mapa ui-exercicios
Cada pasta de módulo tem um .css e um .js; os blocos ficam entre <!-- NOME:CSS --> ... <!-- /NOME:CSS --> e <!-- NOME:JS --> ... <!-- /NOME:JS -->.
O CSS vai a seguir ao primeiro </style> (ou antes de </head>); o JS vai antes de </html>, depois do script principal."""
import re,sys,os,glob
base=os.path.dirname(os.path.abspath(__file__))
f=sys.argv[1];s=open(f,encoding='utf-8').read()
for mod in sys.argv[2:]:
    d=os.path.join(base,mod);tag=mod.upper()
    css=open(glob.glob(os.path.join(d,'*.css'))[0],encoding='utf-8').read()
    js=open(glob.glob(os.path.join(d,'*.js'))[0],encoding='utf-8').read()
    for k in ('CSS','JS'):
        s=re.sub(r'\n?<!-- '+tag+':'+k+r' -->.*?<!-- /'+tag+':'+k+' -->\n?','\n',s,flags=re.S)
    cb='\n<!-- '+tag+':CSS --><style id="'+mod+'-css">\n'+css+'</style><!-- /'+tag+':CSS -->\n'
    jb='\n<!-- '+tag+':JS --><script id="'+mod+'-js">\n'+js+'</script><!-- /'+tag+':JS -->\n'
    i=s.find('</head>')
    if i<0:i=s.find('</style>')+len('</style>')
    s=s[:i]+cb+s[i:]
    j=s.rfind('</html>');s=s[:j]+jb+s[j:]
    print('inserido',mod)
open(f,'w',encoding='utf-8',newline='').write(s)
