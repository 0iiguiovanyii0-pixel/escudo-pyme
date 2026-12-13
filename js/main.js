// Escudo Pyme - funciones del sitio (JavaScript sin librerías adicionales)

// Enlace del video de demostración en YouTube. Solo se cambia aquí.
const VIDEO_DEMO = "https://www.youtube.com/watch?v=lS12bCkfYzw";

document.addEventListener("DOMContentLoaded", () => {
  marcarMenuActivo();
  activarBotonesCopiar();
  cargarVideo();
  activarBuscadorGlosario();
  activarFormularioContacto();
  activarAutodiagnostico();
  avisoPrivacidad();
  activarModoOscuro();
  activarPanelAccesibilidad();
  activarTamanoTexto();
  activarTranscripciones();
  activarVolverArriba();
  activarDescargaResultado();
  document.querySelectorAll("[data-anio]").forEach((el) => (el.textContent = new Date().getFullYear()));
});

// Resalta en el menú la página que se está viendo
function marcarMenuActivo() {
  const actual = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-nav .nav-link").forEach((a) => {
    if (a.getAttribute("href") === actual) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });
}

// Botones "Copiar": copian el texto del elemento indicado en data-copiar
function activarBotonesCopiar() {
  document.querySelectorAll("[data-copiar]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const origen = document.querySelector(btn.dataset.copiar);
      if (!origen) return;
      const texto = origen.innerText.trim();
      try {
        await navigator.clipboard.writeText(texto);
      } catch (e) {
        const area = document.createElement("textarea");
        area.value = texto;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      const original = btn.textContent;
      btn.textContent = "Copiado ✓";
      setTimeout(() => (btn.textContent = original), 1600);
    });
  });
}

// Inserta el video de YouTube en los contenedores con data-video
function cargarVideo() {
  const cajas = document.querySelectorAll("[data-video]");
  if (!cajas.length) return;
  const id = extraerIdYoutube(VIDEO_DEMO);
  cajas.forEach((caja) => {
    if (!id) {
      caja.innerHTML = '<div class="video-placeholder">El video de demostración se publica en este espacio.</div>';
      return;
    }
    caja.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
      '" title="Video de demostración del proyecto Escudo Pyme" loading="lazy" ' +
      'allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +
      'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
  });
  document.querySelectorAll("[data-video-link]").forEach((a) => {
    if (VIDEO_DEMO) a.href = VIDEO_DEMO;
    else a.closest("p")?.remove();
  });
}

function extraerIdYoutube(url) {
  if (!url) return "";
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : "";
}

// Filtro en vivo del glosario
function activarBuscadorGlosario() {
  const input = document.getElementById("buscar-termino");
  if (!input) return;
  const items = document.querySelectorAll(".glos-item");
  const contador = document.getElementById("conteo-terminos");
  const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  input.addEventListener("input", () => {
    const q = normalizar(input.value.trim());
    let visibles = 0;
    items.forEach((it) => {
      const ok = normalizar(it.innerText).includes(q);
      it.hidden = !ok;
      if (ok) visibles++;
    });
    document.querySelectorAll(".glos-letter").forEach((h) => {
      let sig = h.nextElementSibling, hay = false;
      while (sig && !sig.classList.contains("glos-letter")) {
        if (sig.classList.contains("glos-item") && !sig.hidden) hay = true;
        sig = sig.nextElementSibling;
      }
      h.hidden = !hay;
    });
    contador.textContent = visibles + (visibles === 1 ? " término" : " términos");
    // HU-01: avisar cuando la búsqueda no encuentra nada
    const aviso = document.getElementById("sin-resultados");
    if (aviso) aviso.hidden = visibles !== 0;
  });
}

// Formulario de contacto: validación en el navegador
function activarFormularioContacto() {
  const form = document.getElementById("form-contacto");
  if (!form) return;
  const aviso = document.getElementById("aviso-contacto");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }
    const datos = new URLSearchParams(new FormData(form)).toString();
    let enviado = false;
    try {
      const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: datos });
      enviado = r.ok;
    } catch (e) { /* sin conexión o sin servidor de formularios */ }
    aviso.className = "nota ok mt-3";
    aviso.innerHTML = enviado
      ? "<p><strong>Mensaje enviado.</strong> Gracias por escribir, lo reviso y respondo al correo que dejaste.</p>"
      : "<p><strong>Datos validados.</strong> Este formulario es parte de un proyecto académico; si el envío no está disponible, escríbeme por el campus virtual.</p>";
    form.reset();
    form.classList.remove("was-validated");
  });
}

// Autodiagnóstico de seguridad: 10 preguntas, puntaje de 0 a 100
function activarAutodiagnostico() {
  const form = document.getElementById("form-diagnostico");
  if (!form) return;
  const resultado = document.getElementById("resultado");

  const consejos = {
    q1: ["Activa la verificación en dos pasos en el correo, el banco y WhatsApp Business.", "buenas-practicas.html#dos-pasos"],
    q2: ["Usa un gestor de contraseñas y una clave distinta para cada servicio.", "herramientas.html#gestores"],
    q3: ["Programa copias de seguridad con la regla 3-2-1 y prueba que se puedan restaurar.", "buenas-practicas.html#respaldos"],
    q4: ["Activa las actualizaciones automáticas del sistema y de los programas.", "buenas-practicas.html#controles"],
    q5: ["Verifica antivirus activo en todos los equipos; Microsoft Defender ya viene en Windows.", "herramientas.html#tabla-herramientas"],
    q6: ["Confirma por llamada cualquier cambio de cuenta bancaria de un proveedor.", "amenazas.html#fraude"],
    q7: ["Haz una charla corta con el equipo sobre correos y mensajes falsos.", "amenazas.html#phishing"],
    q8: ["Cambia la clave del wifi y separa una red para clientes.", "buenas-practicas.html#controles"],
    q9: ["Cifra los portátiles con BitLocker o FileVault.", "herramientas.html#tabla-herramientas"],
    q10: ["Escribe un plan de una página con a quién llamar si algo pasa.", "amenazas.html#que-hacer"],
  };

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    let total = 0, faltan = 0;
    const mejoras = [];
    form.querySelectorAll(".q-card").forEach((card) => {
      const marcada = card.querySelector("input:checked");
      card.classList.toggle("falta", !marcada);
      if (!marcada) { faltan++; return; }
      const valor = Number(marcada.value);
      total += valor;
      if (valor < 10) mejoras.push(consejos[card.dataset.q]);
    });
    const alerta = document.getElementById("faltan");
    if (faltan) {
      alerta.textContent = "Te faltan " + faltan + (faltan === 1 ? " pregunta" : " preguntas") + " por responder.";
      alerta.hidden = false;
      form.querySelector(".q-card.falta")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    alerta.hidden = true;
    mostrarResultado(total, mejoras);
  });

  function mostrarResultado(puntaje, mejoras) {
    let nivel, color, texto;
    if (puntaje >= 80) {
      nivel = "Protección buena"; color = "var(--ok)";
      texto = "Tu negocio tiene la base cubierta. Mantén los hábitos y repite el diagnóstico cada seis meses.";
    } else if (puntaje >= 50) {
      nivel = "Protección parcial"; color = "var(--accent)";
      texto = "Hay controles importantes que faltan. Con las acciones de abajo puedes subir de nivel en pocas semanas.";
    } else {
      nivel = "Riesgo alto"; color = "var(--danger)";
      texto = "Un solo correo falso o una falla de disco podría detener la operación. Empieza hoy por las tres primeras acciones.";
    }
    document.getElementById("puntaje").textContent = puntaje;
    document.getElementById("puntaje").style.color = color;
    document.getElementById("nivel").textContent = nivel;
    document.getElementById("nivel-texto").textContent = texto;
    const barra = document.getElementById("barra");
    barra.style.background = color;
    requestAnimationFrame(() => (barra.style.width = puntaje + "%"));
    const lista = document.getElementById("lista-mejoras");
    lista.innerHTML = mejoras.length
      ? mejoras.map(([t, url]) => '<li>' + t + ' <a href="' + url + '">Ver cómo</a></li>').join("")
      : "<li>No hay acciones pendientes. ¡Buen trabajo!</li>";
    resultado.style.display = "block";
    resultado.scrollIntoView({ behavior: "smooth", block: "start" });
    try {
      localStorage.setItem("escudo-ultimo-puntaje", JSON.stringify({ puntaje, fecha: new Date().toLocaleDateString("es-CO") }));
    } catch (e) {}
  }

  try {
    const prev = JSON.parse(localStorage.getItem("escudo-ultimo-puntaje"));
    if (prev) {
      const p = document.getElementById("previo");
      p.textContent = "Tu último resultado en este navegador fue " + prev.puntaje + "/100 (" + prev.fecha + ").";
      p.hidden = false;
    }
  } catch (e) {}
}

// Aviso corto de privacidad: se muestra una sola vez por navegador
function avisoPrivacidad() {
  try { if (localStorage.getItem("escudo-aviso")) return; } catch (e) { return; }
  const caja = document.createElement("div");
  caja.className = "aviso-cookies";
  caja.setAttribute("role", "region");
  caja.setAttribute("aria-label", "Aviso de privacidad");
  caja.innerHTML = 'Este sitio no usa cookies de publicidad ni de rastreo. Solo guarda en tu navegador el último resultado del autodiagnóstico. <a href="proyecto.html#privacidad">Ver aviso de privacidad</a><br><button class="btn-copy" type="button">Entendido</button>';
  document.body.appendChild(caja);
  caja.querySelector("button").addEventListener("click", () => {
    try { localStorage.setItem("escudo-aviso", "1"); } catch (e) {}
    caja.remove();
  });
}

// HU-03: botón para cambiar entre modo claro y oscuro
function activarModoOscuro() {
  const btn = document.getElementById("btn-tema");
  if (!btn) return;
  const raiz = document.documentElement;
  const pintar = () => {
    const oscuro = raiz.dataset.tema === "oscuro";
    btn.querySelector("span").textContent = oscuro ? "☀️" : "🌙";
    btn.setAttribute("aria-label", oscuro ? "Activar modo claro" : "Activar modo oscuro");
  };
  pintar();
  btn.addEventListener("click", () => {
    const oscuro = raiz.dataset.tema !== "oscuro";
    if (oscuro) { raiz.dataset.tema = "oscuro"; raiz.dataset.bsTheme = "dark"; }
    else { delete raiz.dataset.tema; delete raiz.dataset.bsTheme; }
    try { localStorage.setItem("escudo-tema", oscuro ? "oscuro" : "claro"); } catch (e) {}
    pintar();
  });
}

// HU-04: barra de progreso de lectura y botón para volver arriba
function activarVolverArriba() {
  const barra = document.createElement("div");
  barra.className = "barra-lectura";
  barra.setAttribute("aria-hidden", "true");
  const btn = document.createElement("button");
  btn.className = "btn-arriba";
  btn.type = "button";
  btn.setAttribute("aria-label", "Volver arriba");
  btn.innerHTML = '<span aria-hidden="true">↑</span>';
  document.body.append(barra, btn);
  const actualizar = () => {
    const total = document.documentElement.scrollHeight - innerHeight;
    const avance = total > 0 ? (scrollY / total) * 100 : 0;
    barra.style.width = avance + "%";
    btn.classList.toggle("visible", scrollY > 600);
  };
  addEventListener("scroll", actualizar, { passive: true });
  addEventListener("resize", actualizar);
  actualizar();
  btn.addEventListener("click", () => {
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: suave ? "smooth" : "auto" });
    document.querySelector(".navbar-brand")?.focus({ preventScroll: true });
  });
}

// HU-05: descargar el resultado del autodiagnóstico en un archivo de texto
function activarDescargaResultado() {
  const btn = document.getElementById("descargar-resultado");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const hoy = new Date();
    const fecha = hoy.toISOString().slice(0, 10);
    const acciones = [...document.querySelectorAll("#lista-mejoras li")]
      .map((li, i) => (i + 1) + ". " + li.innerText.replace(/\s*Ver cómo\s*$/, ""));
    const texto = [
      "RESULTADO DEL AUTODIAGNÓSTICO - ESCUDO PYME",
      "Fecha: " + hoy.toLocaleDateString("es-CO"),
      "",
      "Puntaje: " + document.getElementById("puntaje").textContent + "/100",
      "Nivel: " + document.getElementById("nivel").textContent,
      document.getElementById("nivel-texto").textContent,
      "",
      "Acciones recomendadas:",
      ...acciones,
      "",
      "Guía completa: https://stellular-kataifi-d2cd7d.netlify.app",
    ].join("\r\n");
    const blob = new Blob(["\ufeff" + texto], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "resultado-autodiagnostico-" + fecha + ".txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

// HU-07: panel de accesibilidad y botón para pausar las animaciones
function activarPanelAccesibilidad() {
  const btn = document.getElementById("btn-a11y");
  const panel = document.getElementById("panel-a11y");
  if (!btn || !panel) return;
  const abrir = (si) => {
    panel.hidden = !si;
    btn.setAttribute("aria-expanded", si ? "true" : "false");
  };
  btn.addEventListener("click", () => abrir(panel.hidden));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) { abrir(false); btn.focus(); }
  });
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) abrir(false);
  });

  const pausa = document.getElementById("btn-pausa");
  const pintarPausa = () => {
    const pausado = document.documentElement.dataset.movimiento === "pausado";
    pausa.setAttribute("aria-pressed", pausado ? "true" : "false");
    pausa.textContent = pausado ? "▶ Reanudar animaciones" : "⏸ Pausar animaciones";
  };
  pintarPausa();
  pausa.addEventListener("click", () => {
    if (document.documentElement.dataset.movimiento === "pausado") {
      try { localStorage.removeItem("escudo-movimiento"); } catch (e) {}
      location.reload();
      return;
    }
    document.documentElement.dataset.movimiento = "pausado";
    try { localStorage.setItem("escudo-movimiento", "pausado"); } catch (e) {}
    if (window.escudoPausarAnimaciones) window.escudoPausarAnimaciones();
    pintarPausa();
  });
}

// HU-08: tamaño de texto entre 90 % y 130 %
function activarTamanoTexto() {
  const botones = document.querySelectorAll("[data-texto]");
  if (!botones.length) return;
  const valor = document.getElementById("valor-texto");
  const pasos = [90, 100, 110, 120, 130];
  let actual = 100;
  try { actual = Number(localStorage.getItem("escudo-texto")) || 100; } catch (e) {}
  const aplicar = () => {
    document.documentElement.style.fontSize = actual === 100 ? "" : actual + "%";
    if (valor) valor.textContent = actual + " %";
    botones.forEach((b) => {
      const tope = (b.dataset.texto === "menos" && actual === pasos[0]) || (b.dataset.texto === "mas" && actual === pasos[pasos.length - 1]);
      b.setAttribute("aria-disabled", tope ? "true" : "false");
    });
    try { actual === 100 ? localStorage.removeItem("escudo-texto") : localStorage.setItem("escudo-texto", String(actual)); } catch (e) {}
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };
  botones.forEach((b) => b.addEventListener("click", () => {
    const i = pasos.indexOf(actual);
    if (b.dataset.texto === "menos" && i > 0) actual = pasos[i - 1];
    if (b.dataset.texto === "mas" && i < pasos.length - 1) actual = pasos[i + 1];
    if (b.dataset.texto === "normal") actual = 100;
    aplicar();
  }));
  aplicar();
}

// HU-06: mostrar u ocultar la transcripción de cada audio (WCAG 1.2.1)
function activarTranscripciones() {
  document.querySelectorAll(".btn-transcripcion").forEach((btn) => {
    const caja = document.getElementById(btn.getAttribute("aria-controls"));
    if (!caja) return;
    btn.addEventListener("click", () => {
      const abrir = caja.hidden;
      caja.hidden = !abrir;
      btn.setAttribute("aria-expanded", abrir ? "true" : "false");
      btn.textContent = abrir ? "Ocultar transcripción" : "Ver transcripción";
    });
  });
}
