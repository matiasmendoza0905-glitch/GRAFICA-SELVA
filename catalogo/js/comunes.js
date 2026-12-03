/* ============================================================
   comunes.js — utilidades, router, animaciones, cabecera, pie,
   notificaciones, volver arriba y WhatsApp flotante.
   (Equivalente en JavaScript puro de los componentes React.)
   ============================================================ */
(function () {
  "use strict";

  var IGS = (window.IGS = window.IGS || {});
  var C = window.CATALOGO;
  var icono = IGS.icono;

  /* ---------- Utilidades ---------- */
  function esc(valor) {
    return String(valor == null ? "" : valor)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function reducirMovimiento() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }

  /* ---------- Router por hash (#/inicio, #/catalogo, #/producto?id=x) ---------- */
  var CLAVE_SESION = "productoSeleccionado";

  function interpretar(ruta) {
    var limpio = ruta.replace(/^#/, "").replace(/^\//, "");
    var partes0 = limpio.split("?");
    var camino = partes0[0];
    var consulta = partes0[1] || "";
    var params = new URLSearchParams(consulta);
    var partes = camino.split("/").filter(Boolean);
    var pagina = partes[0] || "inicio";

    if (pagina === "producto") {
      return { pagina: "producto", id: params.get("id") || partes[1] || null, sec: params.get("sec"), completa: limpio, params: params };
    }
    if (pagina === "catalogo") {
      return { pagina: "catalogo", id: null, sec: params.get("sec"), completa: limpio, params: params };
    }
    return { pagina: "inicio", id: null, sec: params.get("sec"), completa: limpio, params: params };
  }

  function rutaInicio() {
    return { pagina: "inicio", id: null, sec: null, completa: "inicio", params: new URLSearchParams() };
  }

  function leerRuta() {
    var hash = window.location.hash;
    var busca = new URLSearchParams(window.location.search);
    var legacyId = busca.get("id");

    // Acceso directo tipo producto.html?id=tarjetas (sin hash)
    if (!hash && legacyId) {
      var destino = "#/producto?id=" + encodeURIComponent(legacyId);
      window.history.replaceState(null, "", destino);
      return interpretar(destino);
    }
    if (!hash) return interpretar("#/catalogo");
    return interpretar(hash);
  }

  function ir(destino, reemplazar) {
    var ruta = destino.charAt(0) === "#" ? destino : "#/" + destino.replace(/^\//, "");
    if (reemplazar) {
      window.history.replaceState(null, "", ruta);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      return;
    }
    if (window.location.hash === ruta) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      return;
    }
    window.location.hash = ruta;
  }

  /* ---------- sessionStorage: puente catálogo -> ficha ---------- */
  function guardarProductoSeleccionado(producto) {
    try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(producto)); } catch (e) { /* sin almacenamiento */ }
  }
  function leerProductoSeleccionado() {
    try {
      var crudo = sessionStorage.getItem(CLAVE_SESION);
      return crudo ? JSON.parse(crudo) : null;
    } catch (e) { return null; }
  }

  /* ---------- Revelado progresivo al desplazarse ---------- */
  var CONSULTA_REVELADO = ".sx-rev, .cat-tarjeta";
  var observadorRevelado = null;

  function revelar() {
    if (observadorRevelado) { observadorRevelado.disconnect(); observadorRevelado = null; }
    var nodos = $$(CONSULTA_REVELADO);
    if (!nodos.length) return;

    if (reducirMovimiento() || typeof IntersectionObserver === "undefined") {
      nodos.forEach(function (n) { n.classList.add("sx-visible"); n.style.transitionDelay = ""; });
      return;
    }

    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("sx-visible");
        obs.unobserve(entrada.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });

    nodos.forEach(function (nodo) {
      var padre = nodo.parentElement;
      var hermanos = padre
        ? Array.prototype.slice.call(padre.children).filter(function (h) { return h.matches(CONSULTA_REVELADO); })
        : [nodo];
      var indice = Math.max(0, hermanos.indexOf(nodo));
      nodo.style.transitionDelay = Math.min(indice, 9) * 65 + "ms";
      obs.observe(nodo);
    });
    observadorRevelado = obs;
  }

  /* ---------- Desplazamiento: cabecera, volver arriba, barra móvil ---------- */
  function evaluarDesplazamiento() {
    var y = window.scrollY;
    var cab = $(".cabecera");
    if (cab) cab.classList.toggle("scroll-activo", y > 14);
    var arriba = $(".volver-arriba");
    if (arriba) arriba.classList.toggle("visible", y > 520);
    var barra = $(".ficha-barra-movil");
    if (barra) barra.classList.toggle("visible", y > 520);
  }

  function iniciarDesplazamiento() {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { evaluarDesplazamiento(); ticking = false; });
    }, { passive: true });
    evaluarDesplazamiento();
  }

  /* ---------- Fotografía con respaldo visual ---------- */
  function foto(src, alt, opciones) {
    var o = opciones || {};
    var clase = o.clase || "";
    var nota = o.nota || "Fotografía en verificación";
    if (!src) {
      return '<div class="foto-respaldo ' + esc(clase) + '" role="img" aria-label="' + esc(alt + " — " + nota) + '">' +
        icono("Imagen", 26) + "<span>" + esc(nota) + "</span></div>";
    }
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (clase ? ' class="' + esc(clase) + '"' : "") +
      ' loading="' + (o.prioridad ? "eager" : "lazy") + '" decoding="async"' +
      ' data-foto data-nota="' + esc(nota) + '" data-clase="' + esc(clase) + '">';
  }

  // Si una imagen no carga se sustituye por el bloque de respaldo
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG" || !img.hasAttribute("data-foto")) return;
    var nota = img.getAttribute("data-nota") || "Fotografía en verificación";
    var clase = img.getAttribute("data-clase") || "";
    var div = document.createElement("div");
    div.className = "foto-respaldo " + clase;
    div.setAttribute("role", "img");
    div.setAttribute("aria-label", (img.getAttribute("alt") || "") + " — " + nota);
    div.innerHTML = icono("Imagen", 26) + "<span>" + esc(nota) + "</span>";
    if (img.parentNode) img.parentNode.replaceChild(div, img);
  }, true);

  /* ---------- Logotipo ---------- */
  function logoMarca(size) {
    var s = size || 26;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<path d="M16 2.6c0 0-9.4 10.3-9.4 16.6a9.4 9.4 0 0 0 18.8 0C25.4 12.9 16 2.6 16 2.6Z" fill="#fff" fill-opacity="0.92" />' +
      '<path d="M11.4 19.2c1.1-3.6 3.6-6.2 7.2-7.6-.4 4.2-2.6 6.9-6.4 8.3" stroke="#089279" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />' +
      '<path d="M13.2 21.6c.9 1.4 2.4 2.1 4.2 2.1" stroke="#E91E83" stroke-width="1.7" stroke-linecap="round" />' +
      "</svg>";
  }

  function logoTexto(claro) {
    return '<span class="logo-texto">' +
      '<span class="logo-nombre"' + (claro ? ' style="color:#fff"' : "") + ">INDUSTRIA GRÁFICA <span>SELVA</span></span>" +
      '<span class="logo-leyenda">S.A.C. · Imprenta y publicidad</span></span>';
  }

  /* ---------- Notificaciones ---------- */
  var temporizadorNotificacion = 0;
  function notificar(mensaje) {
    var caja = $(".notificacion");
    if (!caja) return;
    $("span", caja).textContent = mensaje;
    caja.classList.add("visible");
    window.clearTimeout(temporizadorNotificacion);
    temporizadorNotificacion = window.setTimeout(function () { caja.classList.remove("visible"); }, 3400);
  }

  /* ---------- Cabecera ---------- */
  var MENU = [
    { nombre: "Inicio", destino: "inicio", pagina: "inicio", externo: "../index.html" },
    { nombre: "Catálogo Web", destino: "catalogo", pagina: "catalogo" },
    { nombre: "Servicios", destino: "servicios", pagina: "servicios", externo: "../index.html#servicios" },
    { nombre: "Nosotros", destino: "nosotros", pagina: "nosotros", externo: "../index.html#nosotros" },
    { nombre: "Contacto", destino: "contacto", pagina: "contacto", externo: "../contacto/contacto.html" }
  ];

  var menuAbierto = false;

  function itemActivo(item, pagina, sec) {
    if (item.externo) return false;
    if (item.sec) return pagina === "inicio" && sec === item.sec;
    if (item.pagina === "catalogo") return pagina === "catalogo" || pagina === "producto";
    return pagina === "inicio" && !sec;
  }

  function htmlCabecera(pagina, sec) {
    var h = "";
    var wa = esc(C.mensajeWhatsApp("Hola Industria Gráfica Selva, quiero solicitar una cotización."));
    // Barra superior institucional
    h += '<div class="barra-top" role="region" aria-label="Información empresarial"><div class="contenedor barra-top-contenido">' +
      '<div class="barra-top-item">' + icono("Pin", 15) + "<span>" + C.SUCURSALES.length + ' Sucursales <strong class="barra-top-destacado"></strong></span></div>' +
      '<div class="barra-top-item">' + icono("Telefono", 15) + "<span>Atención y Cotizaciones: " +
      '<a href="tel:+51' + esc(C.TELEFONO_MOSTRAR.replace(/\s/g, "")) + '" class="barra-top-destacado">' + esc(C.TELEFONO_MOSTRAR) + "</a></span></div>" +
      '<div class="barra-top-item"><span>RUC: <strong class="barra-top-destacado">' + esc(C.RUC) + "</strong></span></div>" +
      "</div></div>";

    // Cabecera principal
    h += '<header class="cabecera' + (window.scrollY > 14 ? " scroll-activo" : "") + '"><div class="contenedor cabecera-nav">' +
      '<a href="../index.html" class="logo-enlace" aria-label="Industria Gráfica Selva S.A.C. - Inicio">' +
      '<img src="imagenes/logo-nuevo.png" alt="Industria Gráfica Selva S.A.C." class="logo-completo"></a>' +
      '<nav aria-label="Navegación principal"><ul class="menu-desktop">';
    MENU.forEach(function (item) {
      h += '<li><a href="' + (item.externo ? esc(item.externo) : "#/" + esc(item.destino)) + '" class="menu-enlace' + (item.pagina === "catalogo" ? " catalogo-destacado" : "") +
        '"' + (itemActivo(item, pagina, sec) ? ' aria-current="page"' : "") + (item.externo ? "" : ' data-ir="' + esc(item.destino) + '"') + '>' + esc(item.nombre) + "</a></li>";
    });
    h += "</ul></nav>" +
      '<div class="cabecera-btn-cotizar"><a href="' + wa + '" target="_blank" rel="noopener noreferrer" class="btn btn-fucsia">Solicitar cotización</a></div>' +
      '<button type="button" id="btnHamburguesa" class="btn-hamburguesa' + (menuAbierto ? " activo" : "") +
      '" aria-label="' + (menuAbierto ? "Cerrar menú" : "Abrir menú de navegación") + '" aria-expanded="' + menuAbierto +
      '" aria-controls="menuMovilDrawer" data-menu="alternar"><span class="linea-hamburguesa"></span></button>' +
      "</div></header>";

    // Menú móvil
    h += '<div id="backdropMenu" class="backdrop-menu' + (menuAbierto ? " activo" : "") + '" data-menu="cerrar" aria-hidden="true"></div>' +
      '<aside id="menuMovilDrawer" class="menu-movil-drawer' + (menuAbierto ? " abierto" : "") +
      '" aria-label="Menú para móviles" aria-hidden="' + !menuAbierto + '"' + (menuAbierto ? "" : " inert") + ">" +
      '<div class="menu-movil-superior"><ul class="menu-movil-lista">';
    MENU.forEach(function (item) {
      h += '<li><a href="' + (item.externo ? esc(item.externo) : "#/" + esc(item.destino)) + '" class="menu-movil-enlace' + (item.pagina === "catalogo" ? " catalogo-destacado" : "") +
        '"' + (item.externo ? "" : ' data-ir="' + esc(item.destino) + '"') + '>' + esc(item.pagina === "catalogo" ? "Explorar Catálogo" : item.nombre) + "</a></li>";
    });
    h += "</ul></div>" +
      '<div class="menu-movil-inferior"><a href="' + wa + '" target="_blank" rel="noopener noreferrer" class="btn btn-fucsia" style="width:100%">' +
      icono("WhatsApp", 18) + "Solicitar cotización</a>" +
      '<div style="margin-top:1.25rem;font-size:.85rem;color:var(--gris-subtitulo);text-align:center">' +
      C.SUCURSALES.map(function (x) { return esc(x.ciudad); }).join(" · ") +
      '<br><strong style="color:var(--verde-principal)">Tel: ' + esc(C.TELEFONO_MOSTRAR) + "</strong></div></div></aside>";
    return h;
  }

  var ultimaRuta = { pagina: "inicio", sec: null };

  function pintarCabecera(pagina, sec) {
    ultimaRuta = { pagina: pagina, sec: sec };
    var raiz = $("#cabecera-raiz");
    if (raiz) raiz.innerHTML = htmlCabecera(pagina, sec);
  }

  function ajustarMenu(abierto) {
    menuAbierto = abierto;
    document.body.style.overflow = abierto ? "hidden" : "";
    pintarCabecera(ultimaRuta.pagina, ultimaRuta.sec);
  }

  /* ---------- Pie de página ---------- */
  var REDES = [
    { nombre: "Facebook", url: "https://www.facebook.com/search/top?q=industria%20grafica%20selva", icono: "Facebook" },
    { nombre: "Instagram", url: "https://www.instagram.com/explore/search/keyword/?q=industria%20grafica%20selva", icono: "Instagram" },
    { nombre: "TikTok", url: "https://www.tiktok.com/search?q=industria%20grafica%20selva", icono: "Tiktok" },
    { nombre: "YouTube", url: "https://www.youtube.com/results?search_query=industria+grafica+selva", icono: "Youtube" }
  ];

  function htmlPie() {
    var anio = new Date().getFullYear();
    var h = '<footer class="pie-pagina"><div class="contenedor"><div class="pie-grid">';

    h += '<div class="pie-col-empresa"><a href="../index.html" class="pie-logo-enlace">' +
      '<div class="pie-logo-icono"><img src="imagenes/mascota.png" alt="Emblema Gallito" width="36" height="36"></div>' +
      '<div class="pie-logo-nombre">INDUSTRIA GRÁFICA <span>SELVA</span></div></a>' +
      '<p class="pie-eslogan">“Primeros en impresión de alto impacto”</p>' +
      '<div class="pie-ruc-badge"><span>RUC:</span> <strong>' + esc(C.RUC) + "</strong></div>" +
      '<p style="font-size:.85rem;line-height:1.5;color:rgba(255,255,255,.7)">Imprenta y publicidad en la región San Martín. Papelería corporativa, publicidad impresa, gran formato, packaging, módulos y displays con acabados de alta definición.</p>' +
      '<div class="pie-social">';
    REDES.forEach(function (r) {
      h += '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + r.nombre + '" title="' + r.nombre + '">' + icono(r.icono, 17) + "</a>";
    });
    h += "</div></div>";

    h += '<div><h4 class="pie-titulo">Navegación</h4><ul class="pie-enlaces-lista">';
    h += '<li><a class="pie-enlace" href="../index.html">Inicio</a></li>';
    h += '<li><a class="pie-enlace" href="#/catalogo" data-ir="catalogo">Catálogo Gráfico</a></li>';
    h += '<li><a class="pie-enlace" href="../index.html#servicios">Servicios</a></li>';
    h += '<li><a class="pie-enlace" href="../index.html#nosotros">Nosotros</a></li>';
    h += '<li><a class="pie-enlace" href="../contacto/contacto.html">Contacto</a></li>';
    h += '<li><a class="pie-enlace" href="' + esc(C.mensajeWhatsApp("Hola Industria Gráfica Selva, quiero solicitar una cotización.")) +
      '" target="_blank" rel="noopener noreferrer">Solicitar Cotización</a></li></ul></div>';

    h += '<div><h4 class="pie-titulo">Categorías</h4><ul class="pie-enlaces-lista">';
    C.CATEGORIAS.forEach(function (c) {
      var d = "catalogo?cat=" + encodeURIComponent(c);
      h += '<li><a class="pie-enlace" href="#/' + d + '" data-ir="' + d + '">' + esc(c) + "</a></li>";
    });
    h += "</ul></div>";

    h += '<div><h4 class="pie-titulo">Contacto Oficial</h4><div class="pie-datos-directos">';
    C.SUCURSALES.forEach(function (s) {
      h += '<div class="pie-dato-fila">' + icono("Pin", 18) + "<span>Sucursal " + esc(s.ciudad) + " · " + esc(s.detalle) + "</span></div>";
    });
    h += '<div class="pie-dato-fila">' + icono("Telefono", 18) + '<a href="tel:+51' + esc(C.TELEFONO_MOSTRAR.replace(/\s/g, "")) +
      '" style="color:var(--turquesa-luminoso);font-weight:700">' + esc(C.TELEFONO_MOSTRAR) + "</a></div>" +
      '<div class="pie-dato-fila">' + icono("Documento", 18) + "<span>RUC " + esc(C.RUC) + "</span></div>" +
      "</div></div>";

    h += "</div>" +
      '<div class="pie-copy-barra"><p>© ' + anio + " Industria Gráfica Selva S.A.C. Todos los derechos reservados. RUC " + esc(C.RUC) + ".</p>" +
      "<p>Primeros en impresión de alto impacto.</p></div>" +
      "</div></footer>";
    return h;
  }

  /* ---------- Volver arriba, WhatsApp flotante y notificación ---------- */
  function htmlFlotantes() {
    return '<button type="button" class="volver-arriba" aria-label="Volver arriba" data-accion="arriba">' + icono("FlechaArriba", 20) + "</button>" +
      '<a class="wa-flotante" href="' + esc(C.mensajeWhatsApp("Hola Industria Gráfica Selva, escribo desde la web para solicitar información sobre sus productos de impresión.")) +
      '" target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp">' + icono("WhatsApp", 20) + "<span>950 433 413</span></a>" +
      '<div class="notificacion" role="status" aria-live="polite">' + icono("Check", 18) + "<span></span></div>";
  }

  /* ---------- Exportación ---------- */
  IGS.esc = esc;
  IGS.$ = $;
  IGS.$$ = $$;
  IGS.reducirMovimiento = reducirMovimiento;
  IGS.leerRuta = leerRuta;
  IGS.ir = ir;
  IGS.guardarProductoSeleccionado = guardarProductoSeleccionado;
  IGS.leerProductoSeleccionado = leerProductoSeleccionado;
  IGS.revelar = revelar;
  IGS.evaluarDesplazamiento = evaluarDesplazamiento;
  IGS.iniciarDesplazamiento = iniciarDesplazamiento;
  IGS.foto = foto;
  IGS.logoMarca = logoMarca;
  IGS.notificar = notificar;
  IGS.pintarCabecera = pintarCabecera;
  IGS.ajustarMenu = ajustarMenu;
  IGS.menuEstaAbierto = function () { return menuAbierto; };
  IGS.htmlPie = htmlPie;
  IGS.htmlFlotantes = htmlFlotantes;
})();
