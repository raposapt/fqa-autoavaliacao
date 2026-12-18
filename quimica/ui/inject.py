"""Insere (ou substitui) o módulo UI-NIVEIS num HTML do curso. Uso: python inject.py ficheiro.html
Blocos marcados com <!-- UI-NIVEIS:CSS --> ... <!-- /UI-NIVEIS:CSS --> e <!-- UI-NIVEIS:JS --> ... <!-- /UI-NIVEIS:JS -->."""
import re,sys,os
d=os.path.dirname(os.path.abspath(__file__))
css=open(os.path.join(d,'niveis.css'),encoding='utf-8').read()
js=open(os.path.join(d,'niveis.js'),encoding='utf-8').read()
f=sys.argv[1];s=open(f,encoding='utf-8').read()
s=re.sub(r'\n?<!-- UI-NIVEIS:CSS -->.*?<!-- /UI-NIVEIS:CSS -->','',s,flags=re.S)
s=re.sub(r'\n?<!-- UI-NIVEIS:JS -->.*?<!-- /UI-NIVEIS:JS -->','',s,flags=re.S)
cb='\n<!-- UI-NIVEIS:CSS --><style id="ui-niveis-css">\n'+css+'</style><!-- /UI-NIVEIS:CSS -->\n'
jb='\n<!-- UI-NIVEIS:JS --><script id="ui-niveis-js">\n'+js+'</script><!-- /UI-NIVEIS:JS -->\n'
i=s.find('</head>')
if i<0:i=s.find('</style>')+len('</style>')
s=s[:i]+cb+s[i:]
j=s.rfind('</html>');assert j>0;s=s[:j]+jb+s[j:]
open(f,'w',encoding='utf-8',newline='').write(s);print('UI-NIVEIS inserido em',f)
