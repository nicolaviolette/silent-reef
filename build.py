"""Builds index.html from the files in src/ (run: python3 build.py)."""
from pathlib import Path
root = Path(__file__).parent
src = lambda n: (root / 'src' / n).read_text(encoding='utf-8')
js = '\n'.join(src(n) for n in ['sea.js', 'base.js', 'fx.js', 'r3.js', 'avatars.js', 'net.js', 'misc.js', 'ui.js', 'events.js', 'connect.js'])
page = f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Silent Reef</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;700;800&display=swap" rel="stylesheet">
<style>
{src('style.css')}</style>
</head>
<body>
{src('body.html')}
<script>
{src('engine.js')}</script>
<script>
{{
{js}
}}
</script>
</body>
</html>
'''
(root / 'index.html').write_text(page, encoding='utf-8')
print('index.html built', len(page) // 1024, 'KB')
