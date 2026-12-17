// Actividad "¿Quedó claro?" · funciona suelta en la web y dentro de un paquete SCORM 1.2.
// Si encuentra la API SCORM de la plataforma, informa nota (0-100) y estado. Sin dependencias.
(function(){
"use strict";
// ---------- SCORM 1.2 (opcional) ----------
function buscarAPI(w){ for (let n = 0; w && n < 10; n++){ try { if (w.API) return w.API; } catch(e){} if (w.parent === w) break; w = w.parent; } return null; }
let API = buscarAPI(window); if (!API) { try { API = buscarAPI(window.opener); } catch(e){} }
let scormOk = false;
if (API){ try { const r = API.LMSInitialize(""); scormOk = r === "true" || r === true; } catch(e){ scormOk = false; } }
if (scormOk && API.LMSGetValue("cmi.core.lesson_status") === "not attempted") { API.LMSSetValue("cmi.core.lesson_status","incomplete"); API.LMSCommit(""); }
const enMarco = (function(){ try { return window.parent !== window; } catch(e){ return true; } })();
function informar(puntaje){
  if (!scormOk){ if (enMarco) window.parent.postMessage({utulab: "nota", recurso: "vistazo-del-curso", puntaje: puntaje}, "*"); return; }
  const previo = parseFloat(API.LMSGetValue("cmi.core.score.raw"));
  if (!isNaN(previo) && previo >= puntaje) return; // queda el mejor intento
  API.LMSSetValue("cmi.core.score.min","0"); API.LMSSetValue("cmi.core.score.max","100");
  API.LMSSetValue("cmi.core.score.raw", String(puntaje));
  API.LMSSetValue("cmi.core.lesson_status", puntaje >= 60 ? "passed" : "failed");
  API.LMSCommit("");
}
let cerrado = false;
function cerrar(){ if (scormOk && !cerrado){ cerrado = true; try { API.LMSFinish(""); } catch(e){} } }
window.addEventListener("pagehide", cerrar); window.addEventListener("beforeunload", cerrar);

// ---------- Contenido de la actividad ----------
const ETAPAS = ["Caja de herramientas","Explorar y comprender","Definir el problema","Crear y probar","Defensa"];
const MC = [
 {p:"¿Cuál es la meta del año en UTULAB?", o:["Aprender a programar en un lenguaje nuevo","Presentar un software que resuelve un problema real y explicar cómo llegaron a él","Hacer la mayor cantidad de apps posible","Aprobar una prueba escrita al final"], c:1, r:"La meta es un software útil para personas reales, y poder explicar el camino."},
 {p:"Un equipo quiere empezar el proyecto programando la app que se le ocurrió. ¿Qué le dirías?", o:["Bien: cuanto antes se programa, mejor","Primero averigüen si el problema existe y para quién, hablando con los usuarios","Que cambien de idea por una más difícil","Que esperen a que el docente les dé el proyecto"], c:1, r:"Arrancar por la solución es el error más común: primero se explora y se define el problema."},
 {p:"¿Qué es la bitácora?", o:["Un examen de mitad de año","El código fuente del proyecto","El registro de lo que el equipo hizo y decidió en el proyecto, que se entrega por partes","Una lista de usuarios con sus datos personales"], c:2, r:"Es el registro de las decisiones del equipo y se entrega por partes durante el año."},
 {p:"Si el software no queda terminado en noviembre…", o:["Se pierde el curso","Se puede defender igual si el proceso y las decisiones están fundamentados","Hay que copiar uno de internet","No se presenta"], c:1, r:"Se evalúa sobre todo el proceso: un proyecto sin terminar se defiende bien si está fundamentado."}
];
const CL = [
 {t:"Escribir el código de la app", r:"taller"},
 {t:"Entrevistar a los usuarios", r:"utulab"},
 {t:"Diseñar la base de datos", r:"taller"},
 {t:"Dibujar un prototipo en papel y probarlo con un usuario", r:"utulab"},
 {t:"Definir qué problema resuelve el software y para quién", r:"utulab"}
];
const TOTAL = 1 + MC.length + CL.length; // ordenar vale 1

// ---------- Interfaz ----------
const raiz = document.getElementById("actividad");
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let orden;
function mezclar(a){ a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function armar(){
  do { orden = mezclar(ETAPAS); } while (orden.join() === ETAPAS.join());
  let h = `<div class="caja" style="background:var(--bg)"><h3>Parte 1 · Ordená el camino del año</h3><p>Usá las flechas para dejar las etapas en orden, de la primera a la última.</p><ol id="ord" style="padding-left:1.2rem"></ol></div>`;
  h += `<div class="caja" style="background:var(--bg)"><h3>Parte 2 · Elegí la respuesta correcta</h3>`;
  MC.forEach((q, i) => { h += `<fieldset style="border:0;padding:0;margin:0 0 1rem"><legend><strong>${i+1}. ${esc(q.p)}</strong></legend>` +
    q.o.map((o, j) => `<label style="display:block;margin:.3rem 0"><input type="radio" name="mc${i}" value="${j}" style="width:auto"> ${esc(o)}</label>`).join("") +
    `<p class="retro" id="rmc${i}"></p></fieldset>`; });
  h += `</div><div class="caja" style="background:var(--bg)"><h3>Parte 3 · ¿Dónde se hace: en UTULAB o en el taller?</h3>`;
  CL.forEach((c, i) => { h += `<div style="margin:.6rem 0"><strong>${esc(c.t)}</strong><br>` +
    `<label style="margin-right:1rem"><input type="radio" name="cl${i}" value="utulab" style="width:auto"> UTULAB</label>` +
    `<label><input type="radio" name="cl${i}" value="taller" style="width:auto"> Taller</label><p class="retro" id="rcl${i}"></p></div>`; });
  h += `</div><button class="primario" id="corregir">Corregir</button> <button id="reintentar" hidden>Volver a intentar</button><p class="retro" id="final" aria-live="polite"></p>`;
  raiz.innerHTML = h; pintarOrden();
  document.getElementById("corregir").onclick = corregir;
  document.getElementById("reintentar").onclick = armar;
}
function pintarOrden(bloq){
  const ol = document.getElementById("ord");
  ol.innerHTML = orden.map((e, i) => `<li style="margin:.3rem 0">${esc(e)} <span class="no-imprimir">` +
    `<button aria-label="Subir ${esc(e)}" data-i="${i}" data-d="-1" ${i===0||bloq?"disabled":""}>↑</button>` +
    `<button aria-label="Bajar ${esc(e)}" data-i="${i}" data-d="1" ${i===orden.length-1||bloq?"disabled":""}>↓</button></span></li>`).join("");
  ol.querySelectorAll("button").forEach(b => b.onclick = () => { const i = +b.dataset.i, j = i + +b.dataset.d; [orden[i], orden[j]] = [orden[j], orden[i]]; pintarOrden(); });
}
function marcar(id, ok, txt){ const e = document.getElementById(id); e.className = "retro " + (ok ? "ok" : "mal"); e.textContent = (ok ? "Bien. " : "No. ") + txt; }
function corregir(){
  const faltan = MC.some((_, i) => !document.querySelector(`input[name=mc${i}]:checked`)) || CL.some((_, i) => !document.querySelector(`input[name=cl${i}]:checked`));
  if (faltan){ const f = document.getElementById("final"); f.className = "retro mal"; f.textContent = "Te faltan respuestas: completá todo antes de corregir."; return; }
  let bien = 0;
  const ordOk = orden.join() === ETAPAS.join(); if (ordOk) bien++;
  pintarOrden(true);
  const ol = document.getElementById("ord"); const p = document.createElement("p"); p.id = "rord"; ol.after(p);
  marcar("rord", ordOk, ordOk ? "El orden es correcto." : "El orden es: " + ETAPAS.join(" → ") + ".");
  MC.forEach((q, i) => { const v = +document.querySelector(`input[name=mc${i}]:checked`).value; const ok = v === q.c; if (ok) bien++; marcar("rmc"+i, ok, q.r); });
  CL.forEach((c, i) => { const v = document.querySelector(`input[name=cl${i}]:checked`).value; const ok = v === c.r; if (ok) bien++; marcar("rcl"+i, ok, c.r === "taller" ? "Esto se aprende en el taller." : "Esto es parte de UTULAB."); });
  raiz.querySelectorAll("input").forEach(x => x.disabled = true);
  const puntaje = Math.round(bien / TOTAL * 100);
  const f = document.getElementById("final"); f.className = "retro " + (puntaje >= 60 ? "ok" : "mal");
  f.textContent = `Resultado: ${bien} de ${TOTAL} (${puntaje}%).` + (puntaje === 100 ? " ¡Excelente, ya sabés a dónde vamos!" : " Leé las devoluciones y, si querés, volvé a intentar.") + (scormOk || enMarco ? " Tu resultado quedó registrado en la plataforma." : "");
  document.getElementById("corregir").hidden = true; document.getElementById("reintentar").hidden = false;
  informar(puntaje);
}
armar();
})();
