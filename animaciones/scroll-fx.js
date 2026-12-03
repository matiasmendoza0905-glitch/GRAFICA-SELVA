/* ============================================================
   scroll-fx.js — animaciones de scroll para todas las páginas
   HTML/CSS/JS puros, sin librerías. Se activa solo.

   1. Barra de progreso arriba + indicador vertical lateral
      (con puntos para saltar a cada sección).
   2. Textos que se enfocan palabra por palabra al aparecer
      (títulos h2 y el párrafo que les sigue).
   3. Encabezados con motion blur vertical según la velocidad.
   4. Parallax opcional: <div data-fx-parallax="0.15">.

   Para excluir un bloque:  data-fx="off"
   Para animar otro texto:  data-fx-texto
   Respeta "reducir movimiento" del dispositivo.
   ============================================================ */
(function () {
  "use strict";
  if (window.__igsScrollFx) return;
  window.__igsScrollFx = true;

  var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var doc = document.documentElement;

  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }

  var EXCLUIR = ".cabecera, nav, footer, .pie-pagina, #portada, .portada, .cg-card, .cv-escena, .fx-lateral, [data-fx='off']";
  var OBJETIVOS = "main h2, section h2, h2.sec-title, h2 + p, .sec-title + p, .encabezado-seccion p, [data-fx-texto]";
  var PROHIBIDOS = "svg, img, input, button, select, textarea, canvas, form, iframe, video, a.btn";

  var barra, relleno, lateral, pct, lista, motor;
  var y = 0, vel = 0, vh = 0, maxScroll = 1, raf = 0;
  var secciones = [], firmaSecciones = "";
  var titulosVisibles = [], paralaje = [];
  var desenfoqueActual = 0, motionActivo = false;
  var ioTexto, ioTitulos, ioParalaje, mo, ro, temporizador = 0;

  /* ---------- Construcción de piezas fijas ---------- */
  function construir() {
    barra = document.createElement("div");
    barra.className = "fx-progreso";
    barra.setAttribute("aria-hidden", "true");
    barra.innerHTML = "<i></i>";
    relleno = barra.firstChild;

    lateral = document.createElement("aside");
    lateral.className = "fx-lateral";
    lateral.setAttribute("aria-label", "Avance por secciones");
    lateral.innerHTML =
      '<span class="fx-lat-pct" aria-hidden="true">0%</span>' +
      '<div class="fx-lat-pista"><i class="fx-lat-relleno"></i><b class="fx-lat-cabeza"></b><ul class="fx-lat-puntos"></ul></div>';
    pct = lateral.querySelector(".fx-lat-pct");
    lista = lateral.querySelector(".fx-lat-puntos");

    document.body.appendChild(barra);
    document.body.appendChild(lateral);

    if (!reducir) {
      var caja = document.createElement("div");
      caja.innerHTML =
        '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
        '<filter id="fxMovimiento" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="0 0"/></filter></svg>';
      document.body.appendChild(caja.firstChild);
      motor = document.querySelector("#fxMovimiento feGaussianBlur");
    }
  }

  /* ---------- Textos que se enfocan ---------- */
  function conRecorteDeTexto(el) {
    var cs = window.getComputedStyle(el);
    return (cs.webkitBackgroundClip || cs.backgroundClip) === "text";
  }

  function dividir(el) {
    if (el.getAttribute("data-fx-hecho")) return;
    el.setAttribute("data-fx-hecho", "1");
    var largo = el.textContent.trim().length;
    if (largo < 3 || largo > 420 || el.closest(EXCLUIR) || el.querySelector(PROHIBIDOS)) return;

    if (conRecorteDeTexto(el)) {            // texto con degradado: se anima el elemento completo
      el.classList.add("fx-pal");
      el.style.setProperty("--i", 0);
      ioTexto.observe(el);
      return;
    }

    var i = 0;
    (function recorrer(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (h) {
        if (h.nodeType === 3) {
          var frag = document.createDocumentFragment();
          h.nodeValue.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            var s = document.createElement("span");
            s.className = "fx-pal";
            s.style.setProperty("--i", Math.min(i++, 36));
            s.textContent = t;
            frag.appendChild(s);
          });
          nodo.replaceChild(frag, h);
        } else if (h.nodeType === 1 && !/^(BR|SCRIPT|STYLE)$/.test(h.tagName)) {
          if (conRecorteDeTexto(h)) {        // un tramo con degradado se anima como una sola palabra
            h.classList.add("fx-pal");
            h.style.setProperty("--i", Math.min(i++, 36));
          } else {
            recorrer(h);
          }
        }
      });
    })(el);

    el.classList.add("fx-texto");
    ioTexto.observe(el);
    if (/^H[1-3]$/.test(el.tagName)) ioTitulos.observe(el);
  }

  function escanearTextos() {
    if (reducir) return;
    $$(OBJETIVOS).forEach(dividir);
  }

  /* ---------- Secciones: puntos del indicador lateral ---------- */
  function etiquetaDe(el) {
    var t = el.getAttribute("data-fx-etiqueta");
    if (!t) {
      var h = el.querySelector("h1, h2");
      t = h ? h.textContent : (el.getAttribute("aria-label") || el.id);
    }
    t = String(t).replace(/\s+/g, " ").trim();
    return t.length > 34 ? t.slice(0, 33) + "…" : t;
  }

  function alturaCabecera() {
    var c = document.querySelector(".cabecera");
    return c ? c.clientHeight : 76;
  }

  function irA(el) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - alturaCabecera() - 8;
    window.scrollTo({ top: top, behavior: reducir ? "auto" : "smooth" });
  }

  function descubrirSecciones() {
    var cand = $$("section[id], header[id]").filter(function (el) {
      return !el.closest(".cabecera, footer, .pie-pagina, nav") && !el.classList.contains("cabecera") && el.offsetHeight > 120;
    }).slice(0, 8);
    var firma = cand.map(function (e) { return e.id; }).join("|");
    if (firma === firmaSecciones) return;
    firmaSecciones = firma;
    lista.innerHTML = "";
    secciones = cand.map(function (el) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      var et = etiquetaDe(el);
      b.type = "button";
      b.className = "fx-lat-punto";
      b.setAttribute("aria-label", "Ir a: " + et);
      var s = document.createElement("span");
      s.textContent = et;
      b.appendChild(s);
      b.addEventListener("click", function () { irA(el); });
      li.appendChild(b);
      lista.appendChild(li);
      return { el: el, li: li, b: b, top: 0 };
    });
  }

  function posicionarPuntos() {
    secciones.forEach(function (s) {
      s.top = s.el.getBoundingClientRect().top + window.pageYOffset;
      var f = Math.min(1, Math.max(0, s.top / maxScroll));
      s.li.style.top = (f * 100).toFixed(2) + "%";
    });
  }

  /* ---------- Parallax opcional ---------- */
  function medirParalaje() {
    paralaje.forEach(function (p) {
      p.el.style.translate = "";
      var r = p.el.getBoundingClientRect();
      p.base = r.top + window.pageYOffset + r.height / 2;
    });
  }

  function escanearParalaje() {
    if (reducir) return;
    $$("[data-fx-parallax]").forEach(function (el) {
      if (el.__fxPar) return;
      el.__fxPar = true;
      ioParalaje.observe(el);
    });
  }

  /* ---------- Medidas y bucle ---------- */
  function medir() {
    vh = window.innerHeight;
    maxScroll = Math.max(1, doc.scrollHeight - vh);
    descubrirSecciones();
    posicionarPuntos();
    medirParalaje();
    pedir();
  }

  function fijarMotion(s) {
    var redondo = Math.round(s * 2) / 2;
    if (motor && redondo !== desenfoqueActual) {
      desenfoqueActual = redondo;
      motor.setAttribute("stdDeviation", "0 " + redondo);
    }
    var activar = redondo > 0;
    if (activar !== motionActivo) {
      motionActivo = activar;
      titulosVisibles.forEach(function (el) { el.style.filter = activar ? "url(#fxMovimiento)" : ""; });
    }
  }

  function tick() {
    raf = 0;
    var ny = window.pageYOffset;
    var d = ny - y;
    y = ny;
    vel += (d - vel) * 0.22;

    maxScroll = Math.max(1, doc.scrollHeight - vh);
    var p = Math.min(1, Math.max(0, y / maxScroll));
    relleno.style.transform = "scaleX(" + p.toFixed(4) + ")";
    lateral.style.setProperty("--p", p.toFixed(4));
    pct.textContent = Math.round(p * 100) + "%";

    var ref = y + vh * 0.35, act = -1;
    secciones.forEach(function (s, k) { if (s.top <= ref) act = k; });
    secciones.forEach(function (s, k) { s.b.classList.toggle("activo", k === act); });

    if (!reducir) {
      var v = Math.abs(vel);
      fijarMotion(v > 2 ? Math.min(8, (v - 2) * 0.45) : 0);
      paralaje.forEach(function (q) {
        var c = q.base - (y + vh / 2);
        q.el.style.translate = "0 " + (-c * q.factor).toFixed(1) + "px";
      });
    }

    if (d !== 0 || Math.abs(vel) > 0.05) raf = window.requestAnimationFrame(tick);
    else if (!reducir) fijarMotion(0);
  }

  function pedir() { if (!raf) raf = window.requestAnimationFrame(tick); }

  /* ---------- Observadores ---------- */
  function crearObservadores() {
    if (reducir || !("IntersectionObserver" in window)) return;

    ioTexto = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          e.target.classList.add("fx-visible");
          ioTexto.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

    ioTitulos = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = titulosVisibles.indexOf(e.target);
        if (e.isIntersecting && i === -1) titulosVisibles.push(e.target);
        if (!e.isIntersecting && i !== -1) { titulosVisibles.splice(i, 1); e.target.style.filter = ""; }
      });
    });

    ioParalaje = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = -1;
        paralaje.forEach(function (q, k) { if (q.el === e.target) i = k; });
        if (e.isIntersecting && i === -1) {
          var r = e.target.getBoundingClientRect();
          paralaje.push({ el: e.target, factor: parseFloat(e.target.getAttribute("data-fx-parallax")) || 0.12, base: r.top + window.pageYOffset + r.height / 2 });
        }
        if (!e.isIntersecting && i !== -1) paralaje.splice(i, 1);
      });
    }, { rootMargin: "20% 0px" });
  }

  function alCambiarDOM() {
    window.clearTimeout(temporizador);
    temporizador = window.setTimeout(function () {
      escanearTextos();
      escanearParalaje();
      medir();
    }, 180);
  }

  /* ---------- Arranque ---------- */
  function iniciar() {
    construir();
    crearObservadores();
    escanearTextos();
    escanearParalaje();
    y = window.pageYOffset;
    medir();

    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", function () { window.clearTimeout(temporizador); temporizador = window.setTimeout(medir, 150); });
    window.addEventListener("load", medir);
    window.addEventListener("hashchange", alCambiarDOM);

    if ("MutationObserver" in window) {
      mo = new MutationObserver(alCambiarDOM);
      mo.observe(document.body, { childList: true, subtree: true });
    }
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(alCambiarDOM);
      ro.observe(document.body);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
