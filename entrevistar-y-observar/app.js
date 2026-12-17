// Práctica y guion de entrevista. Sin dependencias.
const TIPOS = {buena:"Buena: abierta y sobre lo que hace", cerrada:"Cerrada: se responde sí o no", vende:"Hipotética o vende la idea"};
const PREG = [
 ["Contame cómo fue la última vez que compraste en la cantina.","buena","Pide un hecho concreto y reciente: la persona cuenta lo que pasó de verdad."],
 ["¿Te gustaría una app para pedir sin hacer fila?","vende","Habla de tu solución y casi todos dicen que sí por amabilidad. No aprendés nada."],
 ["¿Usás el celular en el recreo?","cerrada","Se responde con sí o no. Mejor: «¿Qué hacés en el recreo?»."],
 ["¿Qué es lo que más te complica cuando anotás las ventas?","buena","Abierta y sobre su tarea real: deja que aparezcan problemas que no esperabas."],
 ["Si existiera un sistema que te avisa qué falta, ¿lo usarías?","vende","Es hipotética: la gente no sabe predecir lo que haría. Preguntá qué hace hoy cuando algo falta."],
 ["¿Me mostrás cómo llevás la cuenta de lo que te deben?","buena","Pedir que te muestre es observar: vas a ver trucos y errores que no te contaría."],
 ["¿Es difícil llevar las cuentas?","cerrada","Invita a un sí o no y además sugiere la respuesta. Mejor: «¿Cómo llevás las cuentas?»."],
 ["¿Cuánto pagarías por una app así?","vende","Pregunta por el futuro y por tu idea. Todavía no sabés si hay un problema."],
 ["¿Por qué lo hacés de esa forma y no de otra?","buena","Repreguntar el porqué lleva a las razones de fondo."],
 ["¿Tenés computadora en la cantina?","cerrada","Dato útil, pero cerrado. Está bien para completar, no para abrir la conversación."]
];
let orden = PREG.map((_, i) => i).sort(() => Math.random() - .5), i = 0, aciertos = 0;
const $ = id => document.getElementById(id);
function mostrar(){
  $("q-retro").textContent = ""; $("q-retro").className = "retro"; $("q-sig").hidden = true;
  if (i >= orden.length){
    $("q-prog").textContent = "";
    $("q-texto").textContent = `Terminaste: ${aciertos} de ${PREG.length} bien.` + (aciertos >= 8 ? " ¡Listo para armar tu guion!" : " Repasá «Cómo se hace» y probá de nuevo.");
    $("q-botones").innerHTML = "";
    const b = document.createElement("button"); b.textContent = "Empezar de nuevo";
    b.onclick = () => { orden.sort(() => Math.random() - .5); i = 0; aciertos = 0; mostrar(); };
    $("q-botones").appendChild(b); return;
  }
  const [t] = PREG[orden[i]];
  $("q-prog").textContent = `Pregunta ${i + 1} de ${PREG.length}`;
  $("q-texto").textContent = "«" + t + "»";
  $("q-botones").innerHTML = "";
  for (const k in TIPOS){
    const b = document.createElement("button"); b.textContent = TIPOS[k];
    b.onclick = () => responder(k); $("q-botones").appendChild(b);
  }
}
function responder(k){
  const [, ok, por] = PREG[orden[i]];
  document.querySelectorAll("#q-botones button").forEach(b => b.disabled = true);
  if (k === ok){ aciertos++; $("q-retro").className = "retro ok"; $("q-retro").textContent = "¡Bien! " + por; }
  else { $("q-retro").className = "retro mal"; $("q-retro").textContent = "No: es «" + TIPOS[ok] + "». " + por; }
  $("q-sig").hidden = false; $("q-sig").focus();
}
$("q-sig").onclick = () => { i++; mostrar(); };
mostrar();

// Guion
const CAMPOS = ["g-equipo","g-objetivo","g-quien","g-preguntas"];
CAMPOS.forEach(c => { $(c).value = localStorage.getItem("utulab-" + c) || ""; $(c).addEventListener("input", () => { localStorage.setItem("utulab-" + c, $(c).value); revisar(); }); });
function lineas(){ return $("g-preguntas").value.split("\n").map(s => s.trim()).filter(Boolean); }
function revisar(){
  const av = [], ps = lineas();
  if (ps.length && ps.length < 5) av.push("Conviene tener al menos 5 preguntas.");
  if (ps.length > 8) av.push("Más de 8 preguntas: la entrevista se hace larga. Quedate con las mejores.");
  ps.forEach((p, n) => {
    const s = p.toLowerCase().replace(/^¿/, "");
    if (/^(te gustar|usar[ií]as|pagar[ií]as|comprar[ií]as|si (existiera|hubiera|tuvieras))/.test(s)) av.push(`Pregunta ${n+1}: es hipotética o vende la idea. Preguntá por lo que hace hoy.`);
    else if (/^(es |está|tenés|tiene |usás|usa |hay |sabés|podés|te gusta|alguna vez)/.test(s)) av.push(`Pregunta ${n+1}: parece cerrada (sí o no). Probá con «cómo», «qué» o «contame».`);
  });
  $("g-avisos").innerHTML = av.map(a => `<li>${a.replace(/</g,"&lt;")}</li>`).join("") || (ps.length ? "<li>Sin avisos. ¡Buen guion!</li>" : "");
}
function esc(s){ return s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function imprimir(){
  const h = $("hoja");
  h.innerHTML = `<h2>Guion de entrevista</h2><p><strong>Equipo:</strong> ${esc($("g-equipo").value)}<br><strong>Queremos averiguar:</strong> ${esc($("g-objetivo").value)}<br><strong>Entrevistamos a:</strong> ${esc($("g-quien").value)}<br><strong>Fecha:</strong> ____________</p>` +
    lineas().map((p, n) => `<p><strong>${n+1}. ${esc(p)}</strong></p><div style="border:1px solid #bbb;height:3.5cm;border-radius:6px"></div>`).join("") +
    `<p><strong>Lo que más nos sorprendió:</strong></p><div style="border:1px solid #bbb;height:3cm;border-radius:6px"></div>`;
  h.hidden = false; window.print(); h.hidden = true;
}
revisar();
