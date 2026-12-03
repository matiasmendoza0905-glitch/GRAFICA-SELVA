/* ============================================================
   carrusel.js — Catálogo en carrusel 3D interactivo
   Solo afecta a los cuadros de productos del catálogo.
   - Tarjeta central grande; las laterales se achican, giran y se desenfocan.
   - Arrastre con mouse o dedo con inercia, motion blur e inclinación
     según la velocidad.
   - Flotación suave de cada tarjeta.
   - Etiqueta con el nombre que sigue al cursor.
   - Texto circular grande que gira detrás, sobre una forma de color.
   - Flechas, teclado y rueda horizontal. Botón para volver a la cuadrícula.
   Los filtros, el buscador y la ficha del producto siguen igual.
   Usa los colores y la fuente de tu CSS (variables de styles.css).
   ============================================================ */
(function () {
  "use strict";

  var IGS = (window.IGS = window.IGS || {});
  IGS.acciones = IGS.acciones || {};

  var CLAVE = "igs-vista-catalogo";
  var modo = null;
  var E = null; // motor activo

  function reducir() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function limitar(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Vista elegida: carrusel o cuadrícula ---------- */
  function modoActual() {
    if (modo) return modo;
    var g = null;
    try { g = window.localStorage.getItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
    modo = (g === "carrusel" || g === "cuadricula") ? g : (reducir() ? "cuadricula" : "carrusel");
    return modo;
  }
  function fijarModo(m) {
    modo = m;
    try { window.localStorage.setItem(CLAVE, m); } catch (e) { /* sin almacenamiento */ }
  }

  /* ---------- HTML ---------- */
  var FLECHA_IZQ = '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>';
  var FLECHA_DER = '<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

  function htmlVista() {
    var m = modoActual();
    return '<div class="cv-vista" role="group" aria-label="Tipo de vista del catálogo">' +
      '<button type="button" class="cv-vista-btn" data-accion="cat-vista" data-vista="carrusel" aria-pressed="' + (m === "carrusel") + '">' +
      '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5" width="10" height="14" rx="2"/><path d="M3 8v8M21 8v8"/></svg>Carrusel</button>' +
      '<button type="button" class="cv-vista-btn" data-accion="cat-vista" data-vista="cuadricula" aria-pressed="' + (m === "cuadricula") + '">' +
      '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>Cuadrícula</button></div>';
  }

  function htmlEscena() {
    var texto = "INDUSTRIA GRÁFICA SELVA <tspan class=\"cv-pto\">●</tspan> CATÁLOGO WEB <tspan class=\"cv-pto\">●</tspan> IMPRESIÓN CREATIVA <tspan class=\"cv-pto\">●</tspan> ";
    return '<div class="cv-escena" id="cvEscena">' +
      '<div class="cv-fondo" aria-hidden="true"><svg class="cv-anillo" viewBox="0 0 600 600" focusable="false"><defs>' +
      '<radialGradient id="cvGrad" cx="30%" cy="26%" r="85%"><stop offset="0" style="stop-color:var(--turquesa-luminoso,#35d6c0)"/>' +
      '<stop offset=".5" style="stop-color:var(--verde-principal,#089279)"/><stop offset="1" style="stop-color:var(--verde-profundo,#056b5b)"/></radialGradient>' +
      '<path id="cvCirculo" d="M300,300 m-244,0 a244,244 0 1,1 488,0 a244,244 0 1,1 -488,0"/></defs>' +
      '<circle cx="300" cy="300" r="298" fill="url(#cvGrad)"/>' +
      '<g class="cv-anillo-giro"><text class="cv-anillo-texto"><textPath href="#cvCirculo">' + texto + "</textPath></text></g></svg></div>" +
      '<div class="catalogo-grid" id="catalogoGrid" role="region" aria-label="Resultados del catálogo"></div>' +
      '<div class="cv-ctrl"><button type="button" class="cv-flecha" data-accion="cv-prev" aria-label="Producto anterior">' + FLECHA_IZQ + "</button>" +
      '<span class="cv-cuenta" aria-live="polite"><b>1</b> / <i>1</i></span>' +
      '<button type="button" class="cv-flecha" data-accion="cv-next" aria-label="Producto siguiente">' + FLECHA_DER + "</button></div></div>";
  }

  /* ============================================================
     MOTOR DEL CARRUSEL
     ============================================================ */
  function crear(grid, escena) {
    var ac = new AbortController();
    var op = { signal: ac.signal };
    var cards = [], n = 0, W = 300, paso = 200;
    var pos = 0, vel = 0, destino = null, activa = -1;
    var arr = null, suprimir = false, raf = 0, ultT = 0, rm = false;
    var giro = $(".cv-anillo-giro", escena);
    var cuenta = $(".cv-cuenta", escena);
    var btnPrev = $('[data-accion="cv-prev"]', escena);
    var btnNext = $('[data-accion="cv-next"]', escena);

    /* Etiqueta que sigue al cursor (vive en <body> para no recortarse) */
    var et = document.createElement("div");
    et.className = "cv-etiqueta";
    et.setAttribute("aria-hidden", "true");
    et.innerHTML = "<span></span>";
    document.body.appendChild(et);
    var etTxt = et.firstChild;
    var ex = 0, ey = 0, tx = 0, ty = 0, etRaf = 0, etVisible = false, etTexto = "";

    function bucleEtiqueta() {
      etRaf = 0;
      ex += (tx - ex) * 0.22;
      ey += (ty - ey) * 0.22;
      et.style.transform = "translate3d(" + (ex + 18).toFixed(1) + "px," + (ey + 20).toFixed(1) + "px,0)";
      if (etVisible || Math.abs(tx - ex) > 0.5 || Math.abs(ty - ey) > 0.5) etRaf = requestAnimationFrame(bucleEtiqueta);
    }
    function mostrarEtiqueta(texto, e) {
      if (!etVisible) { etVisible = true; ex = tx = e.clientX; ey = ty = e.clientY; et.classList.add("visible"); }
      tx = e.clientX; ty = e.clientY;
      if (texto !== etTexto) { etTexto = texto; etTxt.textContent = texto; }
      if (!etRaf) etRaf = requestAnimationFrame(bucleEtiqueta);
    }
    function ocultarEtiqueta() { etVisible = false; et.classList.remove("visible"); }

    function alMoverCursor(e) {
      if (e.pointerType !== "mouse" || rm) return;
      if (e.target.closest && e.target.closest("button, a")) { ocultarEtiqueta(); return; }
      var c = e.target.closest ? e.target.closest(".cg-card") : null;
      var txt = "Arrastra";
      if (arr && arr.activo) txt = "↔";
      else if (c) { var h = c.querySelector("h3"); txt = h ? h.textContent : "Ver"; }
      mostrarEtiqueta(txt, e);
    }

    /* ---------- Medidas ---------- */
    function medir() {
      var ancho = escena.clientWidth || 800;
      W = ancho < 620 ? Math.min(ancho * 0.74, 320) : Math.min(Math.max(ancho * 0.27, 270), 340);
      grid.style.setProperty("--cv-w", W.toFixed(0) + "px");
      cards.forEach(function (c) { c.style.height = ""; });
      var h = 0;
      cards.forEach(function (c) { h = Math.max(h, c.offsetHeight); });
      if (h) cards.forEach(function (c) { c.style.height = h + "px"; });
      grid.style.height = (h + 40) + "px";
      paso = W * 0.66;
    }

    function ajustarAnillo() {
      var t = $(".cv-anillo-texto", escena);
      if (!t || !t.getComputedTextLength) return;
      t.style.fontSize = "40px";
      var largo = 0;
      try { largo = t.getComputedTextLength(); } catch (e) { largo = 0; }
      if (largo > 0) t.style.fontSize = (40 * 1520 / largo).toFixed(2) + "px";
    }

    /* ---------- Dibujo: posición, escala, giro, desenfoque ---------- */
    function pintar() {
      var bm = rm ? 0 : Math.min(Math.abs(vel) * 16, 5);
      var incl = rm ? 0 : limitar(-vel * 34, -14, 14);
      var act = limitar(Math.round(pos), 0, n - 1);

      for (var i = 0; i < n; i++) {
        var c = cards[i], d = i - pos, ad = Math.abs(d);
        if (ad > 3.6) {
          if (c._vis !== false) { c.style.visibility = "hidden"; c.classList.remove("cv-vis"); c._vis = false; }
          continue;
        }
        if (c._vis !== true) { c.style.visibility = ""; c.classList.add("cv-vis"); c._vis = true; }
        var signo = d < 0 ? -1 : 1;
        var x = signo * (Math.min(ad, 1) * paso + Math.max(0, ad - 1) * paso * 0.55);
        var s = Math.max(0.5, 1 - Math.min(ad, 3) * 0.16);
        var ry = limitar(-d * 22, -42, 42);
        var z = -Math.min(ad, 3) * 90;
        var bl = Math.min(ad, 3) * 1.1 + bm;
        c.style.transform = "translate3d(" + x.toFixed(1) + "px,0," + z.toFixed(0) + "px) rotateY(" + ry.toFixed(1) + "deg) rotateZ(" + incl.toFixed(2) + "deg) scale(" + s.toFixed(3) + ")";
        c.style.opacity = (ad > 2.6 ? Math.max(0, 1 - (ad - 2.6)) : 1).toFixed(2);
        c.style.filter = bl > 0.15 ? "blur(" + bl.toFixed(2) + "px)" : "";
        c.style.zIndex = String(100 - Math.round(ad * 10));
      }

      if (giro) giro.style.transform = "rotate(" + (pos * -38).toFixed(1) + "deg)";

      if (act !== activa) {
        activa = act;
        cards.forEach(function (c, k) {
          c.classList.toggle("cv-activa", k === act);
          if (Math.abs(k - act) <= 4) {
            var im = c.querySelector("img");
            if (im && im.loading === "lazy") im.loading = "eager";
          }
        });
        if (cuenta) { cuenta.firstChild.textContent = n ? act + 1 : 0; cuenta.lastChild.textContent = n; }
        if (btnPrev) btnPrev.disabled = act <= 0;
        if (btnNext) btnNext.disabled = act >= n - 1;
      }
    }

    /* ---------- Física: inercia + imán a la tarjeta más cercana ---------- */
    function cuadro(t) {
      raf = 0;
      if (!grid.isConnected) { liberar(); return; }
      var dt = Math.min(2.5, ((t - ultT) / 16.67) || 1);
      ultT = t;

      if (arr && arr.activo) {
        vel *= Math.pow(0.8, dt);
      } else {
        var obj = destino !== null ? destino : limitar(Math.round(pos + vel * 12), 0, n - 1);
        vel += ((obj - pos) * 0.05 - vel * 0.3) * dt;
        pos += vel * dt;
        if (destino !== null && Math.abs(destino - pos) < 0.02 && Math.abs(vel) < 0.01) destino = null;
        if (destino === null && Math.abs(vel) < 0.0008 && Math.abs(obj - pos) < 0.0015) {
          pos = obj; vel = 0; pintar(); return;
        }
      }
      pintar();
      raf = requestAnimationFrame(cuadro);
    }
    function pedir() { if (!raf) { ultT = performance.now(); raf = requestAnimationFrame(cuadro); } }

    function ir(i) {
      if (!n) return;
      destino = limitar(i, 0, n - 1);
      pedir();
    }

    /* ---------- Eventos ---------- */
    grid.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      arr = { id: e.pointerId, x0: e.clientX, pos0: pos, ult: e.clientX, t: performance.now(), activo: false };
      destino = null;
    }, op);

    grid.addEventListener("pointermove", function (e) {
      alMoverCursor(e);
      if (!arr || e.pointerId !== arr.id) return;
      var dx = e.clientX - arr.x0;
      if (!arr.activo) {
        if (Math.abs(dx) < 7) return;
        arr.activo = true;
        grid.classList.add("cv-arrastrando");
        try { grid.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
      }
      var ahora = performance.now();
      var dtF = Math.max(1, (ahora - arr.t) / 16.67);
      var nuevo = arr.pos0 - dx / (paso * 0.85);
      if (nuevo < 0) nuevo *= 0.35;
      else if (nuevo > n - 1) nuevo = (n - 1) + (nuevo - (n - 1)) * 0.35;
      var antes = pos;
      pos = nuevo;
      vel = vel * 0.5 + ((pos - antes) / dtF) * 0.5;
      arr.ult = e.clientX; arr.t = ahora;
      pedir();
    }, op);

    function soltar(e) {
      if (!arr || (e && e.pointerId !== arr.id)) return;
      if (arr.activo) {
        grid.classList.remove("cv-arrastrando");
        try { grid.releasePointerCapture(arr.id); } catch (err) { /* nada */ }
        suprimir = true;
        window.setTimeout(function () { suprimir = false; }, 60);
      }
      arr = null;
      pedir();
    }
    grid.addEventListener("pointerup", soltar, op);
    grid.addEventListener("pointercancel", soltar, op);
    grid.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") ocultarEtiqueta(); }, op);

    /* Un toque sobre una tarjeta lateral la lleva al centro; la central abre sus botones */
    grid.addEventListener("click", function (e) {
      if (suprimir) { e.preventDefault(); e.stopPropagation(); return; }
      var c = e.target.closest ? e.target.closest(".cg-card") : null;
      if (!c) return;
      var i = cards.indexOf(c);
      if (i !== -1 && i !== activa) { e.preventDefault(); e.stopPropagation(); ir(i); }
    }, { capture: true, signal: ac.signal });

    grid.addEventListener("wheel", function (e) {
      var h = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!h) return;
      e.preventDefault();
      destino = null;
      vel += limitar(h * 0.0009, -0.12, 0.12);
      pedir();
    }, { passive: false, signal: ac.signal });

    grid.addEventListener("keydown", function (e) {
      var t = e.target && e.target.tagName;
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
      if (e.key === "ArrowRight") { e.preventDefault(); ir(activa + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); ir(activa - 1); }
      else if (e.key === "Home") { e.preventDefault(); ir(0); }
      else if (e.key === "End") { e.preventDefault(); ir(n - 1); }
    }, op);

    grid.addEventListener("focusin", function (e) {
      var c = e.target.closest ? e.target.closest(".cg-card") : null;
      var i = c ? cards.indexOf(c) : -1;
      if (i !== -1 && i !== activa) ir(i);
    }, op);

    var temp = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(temp);
      temp = window.setTimeout(function () { medir(); pintar(); }, 150);
    }, op);

    /* Pausa la flotación y el giro cuando el carrusel no se ve */
    var io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (es) { escena.classList.toggle("cv-fuera", !es[0].isIntersecting); }, { threshold: 0 });
      io.observe(escena);
    }

    /* ---------- Ciclo de vida ---------- */
    function reiniciar() {
      cards = Array.prototype.slice.call(grid.querySelectorAll(".cg-card"));
      n = cards.length;
      rm = reducir();
      grid.classList.add("cv-on");
      escena.classList.add("cv-on");
      escena.classList.toggle("cv-uno", n <= 1);
      grid.setAttribute("tabindex", "0");
      grid.setAttribute("aria-roledescription", "carrusel");
      grid.setAttribute("aria-label", "Productos del catálogo. Usa las flechas del teclado para moverte.");
      cards.forEach(function (c, k) {
        c.style.setProperty("--k", k);
        c._vis = undefined;
        var im = c.querySelector("img");
        if (im) im.draggable = false;
      });
      activa = -1; vel = 0; arr = null;
      destino = 0;
      pos = rm ? 0 : Math.min(3, Math.max(0, n - 1));   // entrada: las tarjetas llegan deslizándose
      medir();
      ajustarAnillo();
      pintar();
      pedir();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { if (E === self) { medir(); ajustarAnillo(); pintar(); } });
      }
    }

    function liberar() {
      ac.abort();
      if (io) io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (etRaf) cancelAnimationFrame(etRaf);
      raf = etRaf = 0;
      if (et.parentNode) et.parentNode.removeChild(et);
      if (E === self) E = null;
    }

    function limpiar() {
      grid.classList.remove("cv-on", "cv-arrastrando");
      escena.classList.remove("cv-on", "cv-uno", "cv-fuera");
      grid.style.height = "";
      grid.style.removeProperty("--cv-w");
      ["tabindex", "aria-roledescription"].forEach(function (a) { grid.removeAttribute(a); });
      grid.setAttribute("aria-label", "Resultados del catálogo");
      liberar();
    }

    var self = { grid: grid, reiniciar: reiniciar, ir: ir, actual: function () { return activa; }, limpiar: limpiar, liberar: liberar };
    return self;
  }

  /* ---------- API usada por catalogo.js ---------- */
  function montar(grid) {
    var escena = grid.closest ? grid.closest(".cv-escena") : null;
    if (!escena) return;
    if (E && E.grid !== grid) E.liberar();
    if (!E) E = crear(grid, escena);
    E.reiniciar();
  }

  function desmontar(grid) {
    if (E) { E.limpiar(); E = null; }
    var escena = grid && grid.closest ? grid.closest(".cv-escena") : null;
    if (escena) escena.classList.remove("cv-on", "cv-uno", "cv-fuera");
    if (grid) { grid.classList.remove("cv-on"); grid.style.height = ""; }
  }

  function marcarVista() {
    Array.prototype.forEach.call(document.querySelectorAll(".cv-vista-btn"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-vista") === modoActual() ? "true" : "false");
    });
  }

  IGS.acciones["cv-prev"] = function () { if (E) E.ir(E.actual() - 1); };
  IGS.acciones["cv-next"] = function () { if (E) E.ir(E.actual() + 1); };
  IGS.acciones["cat-vista"] = function (el) {
    var m = el.getAttribute("data-vista");
    if (!m || m === modoActual()) return;
    fijarModo(m);
    marcarVista();
    if (IGS.paginaCatalogo && IGS.paginaCatalogo.refrescar) IGS.paginaCatalogo.refrescar();
  };

  IGS.carrusel = {
    htmlEscena: htmlEscena,
    htmlVista: htmlVista,
    disponible: function () { return modoActual() === "carrusel"; },
    montar: montar,
    desmontar: desmontar
  };
})();
