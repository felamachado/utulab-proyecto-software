#!/usr/bin/env python3
"""SCORM 1.2 «envoltorio»: un paquete mínimo que muestra el recurso publicado en GitHub Pages
y pasa la nota a la plataforma. Cambiar el recurso en GitHub actualiza lo que ven los estudiantes
sin volver a subir el paquete. Sin IA.
Uso: python3 _herramientas/scorm_remoto.py <carpeta-del-recurso> <url-base-de-pages>
Ej.: python3 _herramientas/scorm_remoto.py vistazo-del-curso https://felamachado.github.io/utulab-proyecto-software
"""
import json, os, sys, zipfile, html
from urllib.parse import urlparse
carpeta = os.path.abspath(sys.argv[1]); nombre = os.path.basename(carpeta)
base = sys.argv[2].rstrip("/"); url = f"{base}/{nombre}/"
origen = "{0.scheme}://{0.netloc}".format(urlparse(base))
m = json.load(open(os.path.join(carpeta, "recurso.json"), encoding="utf-8")); t = html.escape(m["titulo"])
salida = os.path.join(os.path.dirname(carpeta), "_scorm", nombre + "_scorm12_remoto.zip")
os.makedirs(os.path.dirname(salida), exist_ok=True)
envoltorio = f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}</title><style>html,body{{margin:0;height:100%;background:#fff}}iframe{{border:0;width:100%;height:100%;display:block}}
#aviso{{display:none;font:16px system-ui,sans-serif;padding:24px}}</style></head><body>
<iframe id="f" src="{html.escape(url)}" title="{t}" allow="fullscreen"></iframe>
<p id="aviso">No se pudo cargar la actividad. Revisá tu conexión a internet y volvé a abrirla. Si sigue sin cargar, avisale al docente.</p>
<script>{{
const ORIGEN = {json.dumps(origen)}, RECURSO = {json.dumps(nombre)};
function buscar(w){{for(let n=0;w&&n<10;n++){{try{{if(w.API)return w.API}}catch(e){{}}if(w.parent===w)break;w=w.parent}}return null}}
let API = buscar(window.parent); if(!API){{try{{API=buscar(window.opener)}}catch(e){{}}}}
let ok = false; if(API){{const r = API.LMSInitialize(""); ok = r === "true" || r === true;}}
if(ok && API.LMSGetValue("cmi.core.lesson_status")==="not attempted"){{API.LMSSetValue("cmi.core.lesson_status","incomplete");API.LMSCommit("");}}
let cargo = false; document.getElementById("f").addEventListener("load", () => cargo = true);
setTimeout(() => {{ if(!cargo){{ document.getElementById("f").style.display="none"; document.getElementById("aviso").style.display="block"; }} }}, 20000);
window.addEventListener("message", ev => {{
  if (ev.origin !== ORIGEN || !ev.data || ev.data.utulab !== "nota" || ev.data.recurso !== RECURSO || !ok) return;
  const p = Math.max(0, Math.min(100, Math.round(Number(ev.data.puntaje)))); if (isNaN(p)) return;
  const previo = parseFloat(API.LMSGetValue("cmi.core.score.raw"));
  if (!isNaN(previo) && previo >= p) return;
  API.LMSSetValue("cmi.core.score.min","0"); API.LMSSetValue("cmi.core.score.max","100");
  API.LMSSetValue("cmi.core.score.raw", String(p));
  API.LMSSetValue("cmi.core.lesson_status", p >= 60 ? "passed" : "failed"); API.LMSCommit("");
}});
let fin = false; function cerrar(){{ if(ok && !fin){{ fin = true; try{{API.LMSFinish("")}}catch(e){{}} }} }}
addEventListener("pagehide", cerrar); addEventListener("beforeunload", cerrar);
}}</script></body></html>
'''
manifest = f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="utulab-{nombre}-remoto" version="1" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="org1"><organization identifier="org1"><title>{t}</title>
    <item identifier="item1" identifierref="res1"><title>{t}</title><adlcp:masteryscore>60</adlcp:masteryscore></item>
  </organization></organizations>
  <resources><resource identifier="res1" type="webcontent" adlcp:scormtype="sco" href="index.html"><file href="index.html"/></resource></resources>
</manifest>
'''
with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("imsmanifest.xml", manifest); z.writestr("index.html", envoltorio)
print(salida, "→", url)
