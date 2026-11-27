"""src/와 index.html을 합쳐 claude.ai 없이 열리는 단일 HTML(dist/cocktail-making-sim.html)을 만든다."""
import pathlib
root = pathlib.Path(__file__).parent
h = (root / 'index.html').read_text()
for f in ['data', 'engine', 'garnish', 'game']:
    src = (root / 'src' / f'{f}.js').read_text().replace('</script', '<\\/script')
    h = h.replace(f'<script src="src/{f}.js"></script>', '<script>\n' + src + '\n</script>')
i = h.index('<style>'); head, body = h[:i], h[i:]
j = body.index('</style>') + len('</style>'); style, rest = body[:j], body[j:]
doc = ('<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n'
       '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
       + head.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
       + '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}'
         'body{margin:0;font-size:14px}img{max-width:100%}[hidden]{display:none!important}</style>\n'
       + style + '\n</head>\n<body>' + rest + '\n</body>\n</html>\n')
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'cocktail-making-sim.html').write_text(doc)
print('dist/cocktail-making-sim.html', len(doc) // 1024, 'KB')
