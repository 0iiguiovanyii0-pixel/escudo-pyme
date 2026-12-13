// Escudo Pyme - animaciones con GSAP y ScrollTrigger
// Si la persona pidió reducir el movimiento en su sistema, solo se dibuja la red sin animar.

(() => {
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.movimiento === "pausado";
  const conMouse = matchMedia("(pointer: fine)").matches;

  redDePuntos(reducir);
  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  if (conMouse) {
    cursor();
    if (!reducir) {
      inclinarCandado();
      botonesMagneticos();
    }
  }
  if (reducir) return;

  // 1. Títulos: cada palabra sube desde abajo
  document.querySelectorAll("h1").forEach(partirEnPalabras);
  gsap.from("h1 .w > span", { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.05, delay: 0.1 });

  // 2. Textos y botones de la cabecera
  gsap.from(".page-head .eyebrow, .page-head .lead, .page-head .btn, .page-head p.mb-0, .hero-dark .eyebrow, .hero-dark .lead, .hero-dark .btn, .hero-meta > div", {
    y: 26, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, delay: 0.35,
  });

  // 3. Fotos de cabecera: se destapan de abajo hacia arriba y hacen parallax al bajar
  document.querySelectorAll(".head-img-box").forEach((caja) => {
    const img = caja.querySelector("img");
    gsap.fromTo(caja, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut", delay: 0.15 });
    gsap.fromTo(img, { scale: 1.3 }, { scale: 1.08, duration: 1.6, ease: "power3.out", delay: 0.15 });
    gsap.to(img, { yPercent: 7, ease: "none", scrollTrigger: { trigger: caja, start: "top top", end: "bottom top", scrub: true } });
  });

  // 4. Candado de la portada y etiquetas flotantes
  if (document.querySelector(".tilt-wrap")) {
    gsap.from(".tilt-card", { y: 60, rotateX: 18, opacity: 0, duration: 1.4, ease: "power4.out", delay: 0.3 });
    gsap.from(".chip", { scale: 0.6, opacity: 0, duration: 0.7, ease: "back.out(2)", stagger: 0.18, delay: 1 });
    gsap.to(".chip-1", { y: -10, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to(".chip-2", { y: 12, duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to(".chip-3", { y: -8, duration: 2.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }

  // 5. Contadores de la portada
  document.querySelectorAll("[data-contar]").forEach((el) => {
    const fin = Number(el.dataset.contar);
    const prefijo = el.dataset.prefijo || "";
    const obj = { v: 0 };
    gsap.to(obj, { v: fin, duration: 1.6, ease: "power2.out", delay: 0.8, onUpdate: () => (el.textContent = prefijo + Math.round(obj.v)) });
  });

  // 6. Franja de términos que se mueve sola y acelera con el scroll
  const pista = document.querySelector(".marquee-track");
  if (pista) {
    pista.innerHTML += pista.innerHTML;
    const loop = gsap.to(pista, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = Math.min(Math.abs(self.getVelocity()) / 300, 6);
        gsap.to(loop, { timeScale: 1 + v, duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: 1, duration: 1, delay: 0.2 });
      },
    });
  }

  // 7. Elementos que aparecen al hacer scroll, en grupos.
  // Issue #11: se anima solo la opacidad (no visibility) para que los lectores de pantalla siempre encuentren los títulos.
  const aparecer = window.escudoAparecer = ".card-e:not(#resultado), .q-card, .glos-item, .table-wrap, .nota, .copy-box, .audio-box, .video-box, section.block h2, section.block .eyebrow, .list-steps > li, .list-check > li";
  gsap.set(aparecer, { y: 34, opacity: 0 });
  ScrollTrigger.batch(aparecer, {
    start: "top 90%",
    onEnter: (lote) => gsap.to(lote, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08, overwrite: true }),
  });

  // 8. Fotos dentro del contenido: parallax suave
  document.querySelectorAll("figure.foto img, .card-e .img-box img").forEach((img) => {
    gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5, scale: 1.12, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // 9. Filas de las tablas
  document.querySelectorAll(".table-escudo tbody").forEach((tb) => {
    gsap.from(tb.children, { x: -18, opacity: 0, duration: 0.5, ease: "power2.out", stagger: 0.06, scrollTrigger: { trigger: tb, start: "top 85%" } });
  });

  addEventListener("load", () => ScrollTrigger.refresh());
})();

// Divide un título en palabras sin dañar las etiquetas internas
function partirEnPalabras(el) {
  const recorrer = (nodo) => {
    [...nodo.childNodes].forEach((hijo) => {
      if (hijo.nodeType === 3) {
        const frag = document.createDocumentFragment();
        hijo.textContent.split(/(\s+)/).forEach((parte) => {
          if (!parte) return;
          if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "w";
          w.innerHTML = "<span></span>";
          w.firstChild.textContent = parte;
          frag.appendChild(w);
        });
        hijo.replaceWith(frag);
      } else if (hijo.nodeType === 1) {
        recorrer(hijo);
      }
    });
  };
  recorrer(el);
}

// Cursor: un punto y un anillo que lo sigue con retraso
function cursor() {
  const punto = document.createElement("div");
  const anillo = document.createElement("div");
  punto.className = "cursor-dot";
  anillo.className = "cursor-ring";
  document.body.append(punto, anillo);
  const px = gsap.quickTo(punto, "x", { duration: 0.08 });
  const py = gsap.quickTo(punto, "y", { duration: 0.08 });
  const ax = gsap.quickTo(anillo, "x", { duration: 0.45, ease: "power3" });
  const ay = gsap.quickTo(anillo, "y", { duration: 0.45, ease: "power3" });
  addEventListener("mousemove", (e) => {
    px(e.clientX); py(e.clientY); ax(e.clientX); ay(e.clientY);
    punto.style.opacity = anillo.style.opacity = 1;
    const oscuro = e.target.closest(".hero-dark, .site-footer, .copy-box, .aviso-cookies");
    document.body.classList.toggle("en-oscuro", !!oscuro);
  });
  document.addEventListener("mouseleave", () => (punto.style.opacity = anillo.style.opacity = 0));
  document.addEventListener("mouseover", (e) => {
    anillo.classList.toggle("grande", !!e.target.closest("a, button, label, input, select, textarea, audio"));
  });
}

// El candado se inclina según la posición del mouse y las etiquetas se mueven a distinta profundidad
function inclinarCandado() {
  const zona = document.querySelector(".hero-dark");
  const tarjeta = document.querySelector(".tilt-card");
  if (!zona || !tarjeta) return;
  const rx = gsap.quickTo(tarjeta, "rotationX", { duration: 0.6, ease: "power3" });
  const ry = gsap.quickTo(tarjeta, "rotationY", { duration: 0.6, ease: "power3" });
  const chips = [...document.querySelectorAll(".chip")].map((c) => ({
    x: gsap.quickTo(c, "x", { duration: 0.8, ease: "power3" }),
    y: gsap.quickTo(c, "y", { duration: 0.8, ease: "power3" }),
    prof: Number(c.dataset.prof || 20),
  }));
  zona.addEventListener("mousemove", (e) => {
    if (window.escudoPausado) return;
    const r = zona.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    ry(nx * 18);
    rx(-ny * 14);
    chips.forEach((c) => { c.x(nx * c.prof); c.y(ny * c.prof); });
    const t = tarjeta.getBoundingClientRect();
    tarjeta.style.setProperty("--bx", ((e.clientX - t.left) / t.width) * 100 + "%");
    tarjeta.style.setProperty("--by", ((e.clientY - t.top) / t.height) * 100 + "%");
  });
  zona.addEventListener("mouseleave", () => { rx(0); ry(0); chips.forEach((c) => { c.x(0); c.y(0); }); });
}

// Los botones principales se acercan un poco al mouse
function botonesMagneticos() {
  document.querySelectorAll(".btn-brand, .btn-line, .btn-line-light").forEach((b) => {
    const mx = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" });
    const my = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
    b.addEventListener("mousemove", (e) => {
      if (window.escudoPausado) return;
      const r = b.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.3);
      my((e.clientY - r.top - r.height / 2) * 0.4);
    });
    b.addEventListener("mouseleave", () => { mx(0); my(0); });
  });
}

// Red de puntos de la portada: los puntos se conectan entre sí y huyen del mouse
function redDePuntos(reducir) {
  const lienzo = document.getElementById("red-hero");
  if (!lienzo) return;
  const ctx = lienzo.getContext("2d");
  const zona = lienzo.parentElement;
  let w, h, puntos = [], visible = true;
  const mouse = { x: -9999, y: -9999 };

  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = lienzo.clientWidth; h = lienzo.clientHeight;
    lienzo.width = w * dpr; lienzo.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(95, (w * h) / 13000));
    puntos = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.8,
    }));
  }

  function dibujar() {
    ctx.clearRect(0, 0, w, h);
    for (const p of puntos) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 150 && d > 0) { p.x += (dx / d) * 1.4; p.y += (dy / d) * 1.4; }
      if (!reducir) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    for (let i = 0; i < puntos.length; i++) {
      const a = puntos[i];
      for (let j = i + 1; j < puntos.length; j++) {
        const b = puntos[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 115) {
          ctx.strokeStyle = "rgba(94, 234, 212," + (1 - d / 115) * 0.28 + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 190) {
        ctx.strokeStyle = "rgba(251, 191, 36," + (1 - dm / 190) * 0.55 + ")";
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = dm < 190 ? "rgba(251, 191, 36, .95)" : "rgba(94, 234, 212, .75)";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function ciclo() {
    if (visible && !window.escudoPausado) dibujar();
    requestAnimationFrame(ciclo);
  }

  medir();
  addEventListener("resize", medir);
  zona.addEventListener("mousemove", (e) => {
    const r = lienzo.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    if (reducir) dibujar();
  });
  zona.addEventListener("mouseleave", () => { mouse.x = mouse.y = -9999; if (reducir) dibujar(); });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(lienzo);
  if (reducir) dibujar(); else ciclo();
}

// HU-07: detener todas las animaciones sin recargar la página (WCAG 2.2.2)
window.escudoPausarAnimaciones = function () {
  window.escudoPausado = true;
  if (!window.gsap) return;
  gsap.globalTimeline.getChildren(true, true, false).forEach((t) => { t.progress(1); t.kill(); });
  if (window.ScrollTrigger) ScrollTrigger.getAll().forEach((st) => st.kill());
  if (window.escudoAparecer) gsap.set(window.escudoAparecer, { autoAlpha: 1, y: 0 });
  gsap.set(".tilt-card, .chip, .marquee-track, .btn-brand, .btn-line, .btn-line-light, figure.foto img, .card-e .img-box img, .head-img-box img, h1 .w > span",
    { clearProps: "transform" });
  gsap.set(".head-img-box", { clearProps: "clipPath" });
};
