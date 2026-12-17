#!/usr/bin/env python3
"""Empaqueta un recurso como SCORM 1.2 (zip con imsmanifest.xml). Sin IA.
Uso: python3 _herramientas/empaquetar_scorm.py <carpeta-del-recurso> [salida.zip]
Toma index.html, estilo.css, app.js y demás archivos de la carpeta (no recurso.json ni cuerpo.html).
"""
import json, os, sys, zipfile, html
carpeta = os.path.abspath(sys.argv[1]); nombre = os.path.basename(carpeta)
salida = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(carpeta), "_scorm", nombre + "_scorm12.zip")
os.makedirs(os.path.dirname(salida), exist_ok=True)
m = json.load(open(os.path.join(carpeta, "recurso.json"), encoding="utf-8"))
archivos = sorted(f for f in os.listdir(carpeta) if os.path.isfile(os.path.join(carpeta, f)) and f not in ("recurso.json", "cuerpo.html"))
t = html.escape(m["titulo"])
manifest = f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="utulab-{nombre}" version="1"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="org1">
    <organization identifier="org1">
      <title>{t}</title>
      <item identifier="item1" identifierref="res1"><title>{t}</title><adlcp:masteryscore>60</adlcp:masteryscore></item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res1" type="webcontent" adlcp:scormtype="sco" href="index.html">
{chr(10).join(f'      <file href="{html.escape(f)}"/>' for f in archivos)}
    </resource>
  </resources>
</manifest>
'''
with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("imsmanifest.xml", manifest)
    for f in archivos: z.write(os.path.join(carpeta, f), f)
print(salida, len(archivos) + 1, "archivos")
