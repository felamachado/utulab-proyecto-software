#!/usr/bin/env python3
"""Arma cada recurso como página autosuficiente y el portal opcional. Sin IA.
Uso: python3 _herramientas/armar.py   (desde cualquier lugar)
Cada carpeta de recurso tiene recurso.json + cuerpo.html (+ app.js opcional).
Genera en cada carpeta: index.html y copias de estilo.css y de la tipografía (la carpeta funciona sola).
Si cuerpo.html no trae sus propias <section class="band">, se envuelve en una.
"""
import json, os, shutil, html
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COMUN = [os.path.join(RAIZ, "_comun", f) for f in ("estilo.css", "HankenGrotesk.woff2")]
PIE = 'Prof. Felipe Machado · DGETP-UTU · Licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a> · Tipografía Hanken Grotesk (SIL OFL)'
def pagina(m, cuerpo, js=""):
    t = html.escape(m["titulo"]); desc = html.escape(m.get("objetivo", ""))
    if 'class="band' not in cuerpo:
        meta = f'<p class="meta">{html.escape(m.get("etapa",""))} · {html.escape(m.get("duracion",""))}</p>' if m.get("etapa") else ""
        cuerpo = f'<section class="band"><div><p class="marca"><b>UTULAB</b> · Proyecto de software</p><h1>{t}</h1>{meta}</div></section>\n<section class="band" style="padding-top:0"><div>\n{cuerpo}\n</div></section>'
    return f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}</title>
<meta name="description" content="{desc}">
<link rel="stylesheet" href="estilo.css"></head>
<body>
{cuerpo}
<footer class="band no-imprimir" style="padding-top:0"><div>{PIE}</div></footer>
{js}</body></html>
'''
recursos = []
for d in sorted(os.listdir(RAIZ)):
    p = os.path.join(RAIZ, d)
    if d.startswith(("_", ".")) or not os.path.isfile(os.path.join(p, "recurso.json")):
        continue
    m = json.load(open(os.path.join(p, "recurso.json"), encoding="utf-8"))
    cuerpo = open(os.path.join(p, "cuerpo.html"), encoding="utf-8").read()
    js = '<script src="app.js"></script>\n' if os.path.isfile(os.path.join(p, "app.js")) else ""
    open(os.path.join(p, "index.html"), "w", encoding="utf-8").write(pagina(m, cuerpo, js))
    for f in COMUN: shutil.copy(f, p)
    m["carpeta"] = d; recursos.append(m)
def clave(m):
    return int(m.get("orden", 99))
recursos.sort(key=clave)
items = "".join(f'<div class="tarjeta"><span class="etiqueta">{html.escape(m["etapa"])}</span><h3><a href="{m["carpeta"]}/">{html.escape(m["titulo"])}</a></h3></div>\n'
                for m in recursos if m.get("estado") == "listo")
portal = {"titulo": "Caja de herramientas UTULAB", "objetivo": "Recursos para acompañar el proyecto de software."}
open(os.path.join(RAIZ, "index.html"), "w", encoding="utf-8").write(pagina(portal, f'<p class="grande">Todo lo que no es programar. Cada recurso funciona por separado.</p>\n<div class="tarjetas">\n{items}</div>'))
for f in COMUN: shutil.copy(f, RAIZ)
print(f"{len(recursos)} recursos armados")
