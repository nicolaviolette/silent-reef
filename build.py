"""Builds index.html from src/app.html and src/engine.js (run: python3 build.py)."""
from pathlib import Path
root = Path(__file__).parent
page = (root / 'src' / 'app.html').read_text(encoding='utf-8')
engine = (root / 'src' / 'engine.js').read_text(encoding='utf-8')
(root / 'index.html').write_text(page.replace('/*ENGINE*/', engine), encoding='utf-8')
print('index.html built')
