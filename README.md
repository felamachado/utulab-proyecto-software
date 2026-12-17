# Caja de herramientas UTULAB · Proyecto de software

Recursos educativos abiertos para acompañar proyectos de desarrollo de software en UTULAB (DGETP-UTU). Todo lo que no es programar: investigar a los usuarios, definir el problema, prototipar, validar y defender el proyecto.

## Cómo está armado
- **Un recurso = una carpeta**, autosuficiente: su `index.html`, su `estilo.css` y, si tiene práctica, su `app.js`. Se puede enlazar suelto (`.../entrevistar-y-observar/`) o copiar a otro lado y funciona igual.
- Cada carpeta tiene `recurso.json` (título, etapa, objetivo, duración, prerrequisitos, orden sugerido, estado) y `cuerpo.html` (el contenido).
- `python3 _herramientas/armar.py` genera las páginas y el portal (`index.html` de la raíz, opcional: solo enlaza los recursos con estado «listo»).
- `python3 _herramientas/scorm_remoto.py <carpeta> <url-de-pages>` arma el **SCORM envoltorio** (recomendado): se sube una vez a CREA, muestra la página publicada y pasa la nota; los cambios se ven sin volver a subirlo.
- `python3 _herramientas/empaquetar_scorm.py <carpeta>` arma el SCORM completo (todo adentro), como respaldo.
- Los `.zip` de `_scorm/` no se suben al repo público: van al privado.
- El estilo común se edita en `_comun/estilo.css` y el script lo copia a cada carpeta.

## Reglas
- **El nombre de una carpeta no se cambia nunca** (es la dirección que queda enlazada en CREA). Si un recurso se rehace por completo, va en una carpeta nueva.
- Sin dependencias externas; tiene que funcionar en el celular.
- Ningún recurso necesita otro para funcionar; los prerrequisitos son recomendaciones.

Licencia: CC BY-SA 4.0.
