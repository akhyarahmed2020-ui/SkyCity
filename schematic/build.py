# Puts schematic/src together into schematic/Main.dc.html.
from pathlib import Path

HERE = Path(__file__).resolve().parent
rd = lambda f: (HERE / 'src' / f).read_text(encoding='utf-8')

view=rd('view.html');logic=rd('game.js')+rd('icons.js')+rd('comp.js')
(HERE / 'Main.dc.html').write_text('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>City island, Galaxy S24 Ultra</title>\n<script src="./support.js"></script>\n</head>\n<body>\n'+view+'''<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":412,"height":915}}'>\n'''+logic+'</script>\n</body>\n</html>\n', encoding='utf-8')
