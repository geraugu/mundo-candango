#!/usr/bin/env python3
"""Tira o fundo opaco dos PNGs exportados do Figma (o cinza da página/frame).

Apaga só a cor do canto que está ligada às bordas da imagem (preenchimento a
partir das bordas), então o desenho em si nunca é afetado.
Uso: python3 tools/limpa-fundo.py jogo/assets/macaco/*.png
Sem dependências: usa só a biblioteca padrão (tools/png_rgba.py).
"""
import os, sys
from collections import deque
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import png_rgba as png

def limpa(path, tol=6):
    w, h, p = png.read(path)
    bg = tuple(p[0:4])
    if bg[3] == 0:
        print(f'{path}: já transparente'); return
    near = lambda k: p[k + 3] > 0 and all(abs(p[k + c] - bg[c]) <= tol for c in range(3))
    seen = bytearray(w * h)
    q = deque([(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)])
    n = 0
    while q:
        x, y = q.popleft(); j = y * w + x
        if seen[j]: continue
        seen[j] = 1; k = j * 4
        if not near(k): continue
        p[k + 3] = 0; n += 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    png.write(path, w, h, p)
    print(f'{path}: fundo {bg[:3]} removido ({n} px)')

for f in sys.argv[1:]: limpa(f)
