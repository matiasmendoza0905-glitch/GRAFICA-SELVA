/* ============================================================
   catalogo.js — Página del catálogo (estilo Selva)
   Portada animada, búsqueda, filtro por categoría, orden y
   "cargar más", sin recargar la página.
   Los datos vienen de datos.js; las fichas las maneja producto.js.
   ============================================================ */
(function () {
  "use strict";

  var IGS = window.IGS;
  var C = window.CATALOGO;
  var icono = IGS.icono;
  var esc = IGS.esc;
  var foto = IGS.foto;
  var $ = IGS.$;
  var $$ = IGS.$$;

  /* Foto de la portada: cambia esta ruta por tu imagen (ideal 1920x1080, horizontal).
     Si el archivo no existe, la portada se ve igual que antes (sin foto). */
  var FOTO_PORTADA = "";
  var FOTO_PORTADA_ALT = "Taller de Industria Gráfica Selva";

  var PAGINA = 9;
  var SIGUIENTES = 6;
  var COLORES = ["#2ccfb4", "#e91e8c", "#f5b82e"];

  var ORDENES = [
    { valor: "destacados", texto: "Orden predeterminado" },
    { valor: "nombre-az", texto: "Nombre (A - Z)" },
    { valor: "nombre-za", texto: "Nombre (Z - A)" },
    { valor: "precio-asc", texto: "Precio: menor primero" },
    { valor: "precio-desc", texto: "Precio: mayor primero" }
  ];

  var SUGERENCIAS = [
    ["Calendarios", "Calendarios"],
    ["Tarjetas de presentación", "Tarjetas de presentación"],
    ["Volantes", "Volantes"],
    ["Folders", "Folders"],
    ["Sellos", "Sellos"],
    ["Stickers", "Stickers"],
    ["Banners", "Banners"],
    ["Módulo", "Módulos"]
  ];

  /* Estado de la página (se reinicia cuando cambian ?cat= o ?q=) */
  var estado = { busqueda: "", categoria: "todos", orden: "destacados", visibles: PAGINA };
  var conteo = {};
  var observadorTarjetas = null;
  var detenerPortada = null;
  var resizeEnganchado = false;

  function iniciar(categoriaInicial, textoInicial) {
    estado = { busqueda: textoInicial || "", categoria: categoriaInicial || "todos", orden: "destacados", visibles: PAGINA };
    conteo = C.contarPorCategoria();
  }

  /* Buscador de Selva: cada palabra escrita debe aparecer en id, nombre,
     categoría, descripción o etiquetas del producto (sin tildes ni mayúsculas). */
  function textoBusqueda(p) {
    if (!p._hay) p._hay = C.normalizar([p.id, p.nombre, p.cat, p.desc].concat(p.tags).join(" "));
    return p._hay;
  }

  /* ---------- Búsqueda: relevancia, coincidencias aproximadas y sugerencias ---------- */
  function campos(p) {
    if (!p._n) {
      p._n = C.normalizar(p.nombre);
      p._t = C.normalizar((p.tags || []).join(" "));
      p._c = C.normalizar(p.cat);
      p._d = C.normalizar(p.desc || "");
      p._tok = textoBusqueda(p).split(/[^a-z0-9]+/).filter(Boolean);
    }
    return p;
  }

  function palabrasDe(texto) { return C.normalizar(texto || "").split(/\s+/).filter(Boolean); }

  /* Distancia de edición acotada (tolera 1-2 letras mal escritas) */
  function distancia(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur = [], i, j, min, tmp;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur[0] = i; min = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        if (cur[j] < min) min = cur[j];
      }
      if (min > max) return max + 1;
      tmp = prev; prev = cur; cur = tmp;
    }
    return prev[b.length];
  }

  function parecida(t, p) {
    if (t.length < 4) return false;
    var max = t.length >= 8 ? 2 : 1;
    var toks = campos(p)._tok;
    for (var i = 0; i < toks.length; i++) {
      var tok = toks[i];
      if (distancia(t, tok, max) <= max) return true;
      if (tok.length > t.length && distancia(t, tok.slice(0, t.length), max) <= max) return true;
    }
    return false;
  }

  function coincide(p, t) { return textoBusqueda(p).indexOf(t) !== -1 || parecida(t, p); }

  /* Más puntos = más relevante: nombre > etiquetas > categoría > descripción */
  function puntaje(p, palabras) {
    campos(p);
    var s = p.destacado ? 4 : 0;
    palabras.forEach(function (t) {
      if (p._n.indexOf(t) === 0) s += 100;
      else if (p._n.indexOf(" " + t) !== -1) s += 80;
      else if (p._n.indexOf(t) !== -1) s += 60;
      if (p._t.indexOf(t) !== -1) s += 30;
      if (p._c.indexOf(t) !== -1) s += 15;
      if (p._d.indexOf(t) !== -1) s += 8;
    });
    return s;
  }

  /* Primero busca exacto; si no hay nada, intenta con coincidencias aproximadas */
  function buscarEn(lista, palabras) {
    var r = lista.filter(function (p) {
      var texto = textoBusqueda(p);
      return palabras.every(function (t) { return texto.indexOf(t) !== -1; });
    });
    var aprox = false;
    if (!r.length && palabras.length) {
      r = lista.filter(function (p) { return palabras.every(function (t) { return coincide(p, t); }); });
      aprox = r.length > 0;
    }
    return { lista: r, aprox: aprox };
  }

  function resaltar(texto, palabras) {
    var n = C.normalizar(texto);
    if (n.length !== String(texto).length) return esc(texto);
    var marcas = [];
    palabras.forEach(function (t) {
      var i = n.indexOf(t);
      while (i !== -1) { marcas.push([i, i + t.length]); i = n.indexOf(t, i + t.length); }
    });
    if (!marcas.length) return esc(texto);
    marcas.sort(function (a, b) { return a[0] - b[0]; });
    var uni = [marcas[0]];
    for (var k = 1; k < marcas.length; k++) {
      var ult = uni[uni.length - 1];
      if (marcas[k][0] <= ult[1]) ult[1] = Math.max(ult[1], marcas[k][1]);
      else uni.push(marcas[k]);
    }
    var out = "", pos = 0;
    uni.forEach(function (m) {
      out += esc(texto.slice(pos, m[0])) + "<mark>" + esc(texto.slice(m[0], m[1])) + "</mark>";
      pos = m[1];
    });
    return out + esc(texto.slice(pos));
  }

  function construirSugerencias(q) {
    var palabras = palabrasDe(q);
    var items = [];
    if (!palabras.length) return { items: items, palabras: palabras, total: 0, aprox: false };
    var r = buscarEn(C.PRODUCTOS, palabras);
    var orden = r.lista.slice().sort(function (a, b) {
      return (puntaje(b, palabras) - puntaje(a, palabras)) || a.nombre.localeCompare(b.nombre, "es");
    });
    var frase = palabras.join(" ");
    C.CATEGORIAS.forEach(function (c) {
      if (items.length < 2 && C.normalizar(c).indexOf(frase) !== -1) items.push({ tipo: "cat", cat: c, n: conteo[c] || 0 });
    });
    orden.slice(0, 6).forEach(function (p) { items.push({ tipo: "prod", p: p }); });
    return { items: items, palabras: palabras, total: orden.length, aprox: r.aprox };
  }

  function htmlSugerencias(res, q) {
    if (!res.items.length) {
      return '<li class="bx-vacio" role="presentation"><strong>Sin coincidencias para «' + esc(q.trim()) + '»</strong>' +
        "<span>Prueba con otra palabra, o cuéntanos qué necesitas y lo producimos a medida.</span>" +
        '<a class="bx-wa" href="' + esc(C.mensajeWhatsApp("Hola Industria Gráfica Selva, no encontré en el catálogo: " + q.trim() + ". ¿Pueden cotizarlo?")) +
        '" target="_blank" rel="noopener noreferrer">' + icono("WhatsApp", 16) + "Consultar por WhatsApp</a></li>";
    }
    var h = "", i = 0, hayCat = false, hayProd = false;
    res.items.forEach(function (it) {
      var id = "bxOp" + i;
      if (it.tipo === "cat") {
        if (!hayCat) { hayCat = true; h += '<li class="bx-grupo" role="presentation">Categorías</li>'; }
        h += '<li class="bx-item" role="option" id="' + id + '" aria-selected="false" data-accion="bx-categoria" data-cat="' + esc(it.cat) + '">' +
          '<span class="bx-mini bx-mini-cat">' + icono("Capas", 20) + "</span>" +
          '<span class="bx-txt"><span class="bx-nom">' + resaltar(it.cat, res.palabras) + "</span>" +
          '<span class="bx-sub">Ver ' + it.n + " producto" + (it.n === 1 ? "" : "s") + "</span></span>" + icono("FlechaDer", 16) + "</li>";
      } else {
        var p = it.p, desde = C.precioDesde(p);
        if (!hayProd) { hayProd = true; h += '<li class="bx-grupo" role="presentation">Productos' + (res.aprox ? " · coincidencias aproximadas" : "") + "</li>"; }
        h += '<li class="bx-item" role="option" id="' + id + '" aria-selected="false" data-accion="abrir-ficha" data-id="' + esc(p.id) + '">' +
          '<span class="bx-mini">' + (p.imgs && p.imgs[0] ? foto(p.imgs[0], p.nombre) : icono("Imagen", 20)) + "</span>" +
          '<span class="bx-txt"><span class="bx-nom">' + resaltar(p.nombre, res.palabras) + "</span>" +
          '<span class="bx-sub">' + esc(p.cat) + "</span></span>" +
          (desde !== null ? '<span class="bx-precio">Desde ' + C.formatearPrecio(desde) + "</span>" : "") + "</li>";
      }
      i++;
    });
    h += '<li class="bx-item bx-todos" role="option" id="bxOp' + i + '" aria-selected="false" data-accion="bx-cerrar">' +
      icono("Buscar", 16) + "<span>Ver los " + res.total + " resultado" + (res.total === 1 ? "" : "s") + " para «" + esc(q.trim()) + "»</span></li>";
    return h;
  }

  var bx = { activo: -1, global: false };

  function abrirPanel(abierto) {
    var panel = $("#bxPanel"), input = $("#buscadorInput");
    if (!panel) return;
    panel.hidden = !abierto;
    if (input) {
      input.setAttribute("aria-expanded", abierto ? "true" : "false");
      if (!abierto) input.removeAttribute("aria-activedescendant");
    }
    if (!abierto) bx.activo = -1;
  }

  function pintarSugerencias() {
    var input = $("#buscadorInput"), lista = $("#bxLista");
    if (!input || !lista) return;
    if (!input.value.trim()) { abrirPanel(false); return; }
    lista.innerHTML = htmlSugerencias(construirSugerencias(input.value), input.value);
    bx.activo = -1;
    abrirPanel(true);
  }

  function marcarOpcion(ops, n) {
    ops.forEach(function (o, i) { o.setAttribute("aria-selected", i === n ? "true" : "false"); });
    bx.activo = n;
    var input = $("#buscadorInput");
    if (input && ops[n]) { input.setAttribute("aria-activedescendant", ops[n].id); ops[n].scrollIntoView({ block: "nearest" }); }
  }

  function alTeclear(e) {
    var panel = $("#bxPanel"), input = e.currentTarget;
    var abierto = !!panel && !panel.hidden;
    var ops = abierto ? $$(".bx-item", panel) : [];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!abierto) { pintarSugerencias(); return; }
      if (!ops.length) return;
      var n = bx.activo + (e.key === "ArrowDown" ? 1 : -1);
      if (n >= ops.length) n = 0;
      if (n < 0) n = ops.length - 1;
      marcarOpcion(ops, n);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (abierto && bx.activo >= 0 && ops[bx.activo]) ops[bx.activo].click();
      else { abrirPanel(false); if (window.matchMedia("(pointer:coarse)").matches) input.blur(); }
    } else if (e.key === "Escape") {
      if (abierto) abrirPanel(false);
      else if (input.value) IGS.acciones["cat-limpiar-busqueda"]();
    } else if (e.key === "Tab") {
      abrirPanel(false);
    }
  }

  function engancharGlobales() {
    if (bx.global) return;
    bx.global = true;
    document.addEventListener("click", function (e) {
      var caja = $(".bx");
      if (caja && !caja.contains(e.target)) abrirPanel(false);
    });
    /* Atajo: "/" enfoca el buscador (si no estás escribiendo en otro campo) */
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      var input = $("#buscadorInput");
      if (!input) return;
      e.preventDefault();
      input.focus();
      input.select();
    });
  }

  function htmlBuscador() {
    var h = '<div class="bx"><div class="bx-caja">' +
      '<div class="bx-campo">' +
      '<svg class="bx-lupa" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.3-4.3"/></svg>' +
      '<input type="search" id="buscadorInput" class="bx-input" placeholder="Buscar productos: calendarios, tarjetas, sellos…" ' +
      'aria-label="Buscar producto por nombre o palabra clave" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="bxLista" ' +
      'autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" data-campo="busqueda" value="' + esc(estado.busqueda) + '">' +
      '<button type="button" id="btnLimpiarBusqueda" class="bx-limpiar' + (estado.busqueda ? " visible" : "") + '" aria-label="Borrar búsqueda" title="Borrar búsqueda" data-accion="cat-limpiar-busqueda">' + icono("Cerrar", 14) + "</button>" +
      '<kbd class="bx-atajo" aria-hidden="true" title="Presiona / para buscar">/</kbd>' +
      "</div>" +
      '<div class="bx-panel" id="bxPanel" hidden><ul class="bx-lista" id="bxLista" role="listbox" aria-label="Sugerencias de búsqueda"></ul>' +
      '<div class="bx-pie" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> moverte</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> cerrar</span></div></div>' +
      '</div><div class="bx-chips"><span>Populares:</span>';
    SUGERENCIAS.forEach(function (s) {
      h += '<button type="button" class="bx-chip" data-accion="cat-sugerencia" data-termino="' + esc(s[0]) + '">' + esc(s[1]) + "</button>";
    });
    return h + "</div></div>";
  }

  function filtrar() {
    var palabras = C.normalizar(estado.busqueda).split(/\s+/).filter(Boolean);
    var base = C.PRODUCTOS.filter(function (p) { return estado.categoria === "todos" || p.cat === estado.categoria; });
    var r = buscarEn(base, palabras);
    var lista = r.lista;
    estado.aproximado = r.aprox;

    return lista.slice().sort(function (a, b) {
      switch (estado.orden) {
        case "nombre-az": return a.nombre.localeCompare(b.nombre, "es");
        case "nombre-za": return b.nombre.localeCompare(a.nombre, "es");
        case "precio-asc":
        case "precio-desc": {
          var pa = C.precioDesde(a);
          var pb = C.precioDesde(b);
          if (pa === null && pb === null) return a.nombre.localeCompare(b.nombre, "es");
          if (pa === null) return 1;
          if (pb === null) return -1;
          return estado.orden === "precio-asc" ? pa - pb : pb - pa;
        }
        default:
          if (palabras.length) { var d = puntaje(b, palabras) - puntaje(a, palabras); if (d) return d; }
          return (Number(b.destacado || false) - Number(a.destacado || false)) || a.nombre.localeCompare(b.nombre, "es");
      }
    });
  }

  /* ---------- Piezas de HTML ---------- */
  function htmlCategorias() {
    var h = "";
    var todas = [["todos", "Todos los productos", C.PRODUCTOS.length]];
    C.CATEGORIAS.forEach(function (c) { todas.push([c, c, conteo[c] || 0]); });
    todas.forEach(function (t) {
      var activa = estado.categoria === t[0];
      h += '<li><button type="button" role="tab" class="cat-pill' + (activa ? " activo active" : "") + '" aria-selected="' + activa +
        '" data-accion="cat-categoria" data-cat="' + esc(t[0]) + '">' + esc(t[1]) + "<i>" + t[2] + "</i></button></li>";
    });
    return h;
  }

  function htmlTarjeta(p, k) {
    var precio = C.precioDesde(p);
    var color = COLORES[C.PRODUCTOS.indexOf(p) % 3];
    var h = '<article class="cg-card" style="--c:' + color + ";transition-delay:" + (k % 3) * 80 + 'ms" data-id="' + esc(p.id) + '">' +
      '<div class="cg-ph"><span class="cg-cat">' + esc(p.cat) + "</span>" + foto(p.imgs[0], p.nombre) + "</div>" +
      '<div class="cg-bd"><h3>' + esc(p.nombre) + "</h3><p>" + esc(p.desc) + "</p>" +
      '<div class="cg-tags">';
    p.tags.slice(0, 3).forEach(function (t) { h += "<span>" + esc(t) + "</span>"; });
    h += "</div>";
    if (precio !== null) {
      h += '<p class="cg-precio">Desde <b>' + C.formatearPrecio(precio) + "</b>" + (p.unidad ? " · por " + esc(p.unidad.toLowerCase()) : "") + "</p>";
    } else {
      h += '<p class="cg-precio">Precio por cotización</p>';
    }
    h += '<div class="cg-acc"><button type="button" class="cg-ver" data-accion="abrir-ficha" data-id="' + esc(p.id) + '">Ver detalles</button>' +
      '<button type="button" class="cg-con" data-accion="consultar-wa" data-id="' + esc(p.id) + '">Consultar</button></div></div></article>';
    return h;
  }

  function htmlPortada() {
    var total = C.PRODUCTOS.length;
    var flota = function (clase, d, termino, svg, texto) {
      return '<div class="portada-flota ' + clase + '" style="--d:' + d + '"><button type="button" class="portada-flota-in" data-accion="cat-sugerencia" data-termino="' + esc(termino) + '">' +
        '<span class="portada-flota-ico">' + svg + "</span>" + texto + "</button></div>";
    };
    var sv = function (inner) {
      return '<svg width="20" height="20" fill="none" stroke="#fff" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">' + inner + "</svg>";
    };
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<filter id="portadaGoo"><feGaussianBlur in="SourceGraphic" stdDeviation="22" result="blur"/>' +
      '<feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" result="goo"/>' +
      '<feBlend in="SourceGraphic" in2="goo"/></filter></defs></svg>' +

      '<header class="portada" id="portada"><div class="portada-fondo" aria-hidden="true">' +
      (FOTO_PORTADA ? '<div class="portada-foto"><img src="' + esc(FOTO_PORTADA) + '" alt="" loading="eager" decoding="async" onerror="this.parentNode.remove()"></div>' : "") +
      '<div class="portada-aurora a1"></div><div class="portada-aurora a2"></div><div class="portada-foco"></div>' +
      '<div class="portada-goo"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span><span class="blob b4"></span><span class="blob b5"></span></div>' +
      '<div class="portada-halftone"></div><canvas class="portada-canvas" id="portadaCanvas"></canvas>' +
      '<i class="portada-marca m1"></i><i class="portada-marca m2"></i><i class="portada-marca m3"></i><i class="portada-marca m4"></i></div>' +

      flota("f1", 26, "Calendarios", sv('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'), "Calendarios") +
      flota("f2", -30, "Tarjetas de presentación", sv('<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>'), "Tarjetas de<br>presentación") +
      flota("f3", 34, "Stickers", sv('<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>'), "Stickers") +
      flota("f4", -24, "Banners", sv('<path d="M4 22V4"/><path d="M4 4h14l-3 4 3 4H4"/>'), "Banners") +

      '<div class="portada-contenido"><span class="portada-badge"><span class="portada-cmyk" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Catálogo Interactivo ' + new Date().getFullYear() + "</span>" +
      '<h1 class="portada-titulo" id="tituloCatalogo" data-resaltar="catálogo">Explora nuestro catálogo gráfico</h1>' +
      '<div class="portada-linea" aria-hidden="true"><span></span><span></span><span></span></div>' +
      '<p class="portada-sub">Encuentra productos gráficos y servicios de impresión para tus proyectos, negocios, instituciones y eventos.</p>' +
      '<div class="portada-acciones"><button type="button" class="portada-btn primario" id="portadaExplorar" data-accion="cat-explorar">Explorar productos' +
      '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg></button>' +
      '<a class="portada-btn secundario" href="' + esc(C.mensajeWhatsApp("Hola Industria Gráfica Selva, quiero solicitar una cotización desde el catálogo web.")) +
      '" target="_blank" rel="noopener noreferrer">Solicitar cotización</a></div>' +
      '<div class="portada-stats">' +
      '<div class="portada-stat"><span class="portada-stat-num" data-count="' + total + '">0</span><small>Productos</small></div>' +
      '<div class="portada-stat"><span class="portada-stat-num" data-count="' + C.CATEGORIAS.length + '">0</span><small>Categorías</small></div>' +
      '<div class="portada-stat"><span class="portada-stat-num" data-count="' + C.SUCURSALES.length + '">0</span><small>Sucursales</small></div></div></div>' +

      '<div class="portada-ondas" aria-hidden="true">' +
      '<svg class="portada-onda o1" viewBox="0 0 2400 200" preserveAspectRatio="none"><path fill="rgba(47,217,189,.30)" d="M0,95 Q300,25 600,95 T1200,95 T1800,95 T2400,95 V200 H0Z"/></svg>' +
      '<svg class="portada-onda o2" viewBox="0 0 2400 200" preserveAspectRatio="none"><path fill="rgba(224,35,127,.22)" d="M0,120 Q300,175 600,120 T1200,120 T1800,120 T2400,120 V200 H0Z"/></svg>' +
      '<svg class="portada-onda o3" viewBox="0 0 2400 200" preserveAspectRatio="none"><path fill="rgba(255,255,255,.30)" d="M0,140 Q300,85 600,140 T1200,140 T1800,140 T2400,140 V200 H0Z"/></svg>' +
      '<svg class="portada-onda o4" viewBox="0 0 2400 200" preserveAspectRatio="none"><path d="M0,168 Q300,128 600,168 T1200,168 T1800,168 T2400,168 V200 H0Z"/></svg></div></header>';
  }

  function html() {
    var h = htmlPortada();

    h += '<section class="seccion-catalogo seccion-espaciado" id="catalogo" aria-labelledby="tituloSeccionCatalogo"><div class="contenedor">' +
      '<div class="encabezado-seccion"><span class="badge-tag badge-turquesa">Catálogo Interactivo ' + new Date().getFullYear() + "</span>" +
      '<h2 id="tituloSeccionCatalogo">Explora nuestro catálogo gráfico</h2>' +
      "<p>Encuentra productos gráficos y servicios de impresión para tus proyectos, negocios, instituciones y eventos.</p></div>" +

      '<div class="catalogo-panel-control">' + htmlBuscador() +

      '<div class="categorias-scroll-wrapper" role="tablist" aria-label="Categorías de productos"><ul class="categorias-lista" id="categoriasContenedor">' +
      htmlCategorias() + '</ul><div class="cat-progreso"><i></i></div></div>' +

      '<div class="catalogo-barra-estado"><div class="catalogo-contador-box" id="catalogoContador" aria-live="polite"></div>' +
      (IGS.carrusel ? IGS.carrusel.htmlVista() : "") +
      '<div class="catalogo-ordenamiento"><label for="selectOrden">Ordenar por:</label>' +
      '<select id="selectOrden" class="select-orden" aria-label="Seleccionar orden de los productos" data-campo="orden">';
    ORDENES.forEach(function (o) {
      h += '<option value="' + o.valor + '"' + (o.valor === estado.orden ? " selected" : "") + ">" + o.texto + "</option>";
    });
    h += "</select></div></div></div>" +

      (IGS.carrusel ? IGS.carrusel.htmlEscena() : '<div class="catalogo-grid" id="catalogoGrid" role="region" aria-label="Resultados del catálogo"></div>') +

      '<div class="catalogo-vacio" id="catalogoVacio" style="display:none"><div class="catalogo-vacio-icono">' + icono("Buscar", 36) + "</div>" +
      "<h3>No encontramos productos con esa búsqueda</h3>" +
      "<p>Prueba con términos como <strong>volantes, calendarios, tarjetas, sellos, stickers o módulos</strong>, o restablece los filtros para ver la lista completa. También podemos producirlo a medida.</p>" +
      '<button type="button" class="btn btn-primario" data-accion="cat-limpiar">Restablecer filtros y ver todos</button></div>' +

      '<div class="catalogo-cargar-mas-box" id="catalogoCargarMasBox" style="display:none">' +
      '<button type="button" id="btnCargarMas" class="btn btn-primario btn-cargar-mas" data-accion="cat-mas">' + icono("FlechaDer", 18) + "Cargar más productos</button></div>" +
      "</div></section>";
    return h;
  }

  /* ---------- Actualización parcial (no pierde el foco del buscador) ---------- */
  function progreso() {
    var lista = $("#categoriasContenedor");
    var barra = lista && lista.parentNode.querySelector(".cat-progreso i");
    if (!barra) return;
    var w = lista.clientWidth;
    var s = lista.scrollWidth;
    var max = Math.max(0, s - w);
    barra.style.width = (s > 0 ? Math.min(100, w / s * 100) : 100) + "%";
    barra.style.marginLeft = (max > 0 ? lista.scrollLeft / max * Math.max(0, 100 - w / s * 100) : 0) + "%";
  }

  function inclinar(c) {
    if (IGS.reducirMovimiento() || window.matchMedia("(pointer:coarse)").matches) return;
    c.onpointermove = function (e) {
      var b = c.getBoundingClientRect();
      var x = (e.clientX - b.left) / b.width;
      var y = (e.clientY - b.top) / b.height;
      c.style.transitionDelay = "0ms";
      c.style.transform = "perspective(900px) rotateY(" + (x - 0.5) * 7 + "deg) rotateX(" + (0.5 - y) * 7 + "deg)";
      var ph = $(".cg-ph", c);
      if (ph) { ph.style.setProperty("--gx", x * 100 + "%"); ph.style.setProperty("--gy", y * 100 + "%"); }
    };
    c.onpointerleave = function () { c.style.transform = ""; };
  }

  function pintarLista() {
    var grid = $("#catalogoGrid");
    if (!grid) return;
    var filtrados = filtrar();
    /* En vista carrusel se muestran todos los resultados; en cuadrícula, de a poco ("Cargar más") */
    var enCarrusel = !!(IGS.carrusel && IGS.carrusel.disponible());
    var ver = enCarrusel ? filtrados : filtrados.slice(0, estado.visibles);

    var cont = $("#catalogoContador");
    if (cont) {
      cont.innerHTML = "Se encontraron <span class=\"contador-num\">" + filtrados.length + "</span> " + (filtrados.length === 1 ? "producto" : "productos") +
        (estado.categoria !== "todos" ? " en <b>" + esc(estado.categoria) + "</b>" : "") +
        (estado.aproximado ? ' <em class="bx-aprox">· coincidencias aproximadas</em>' : "");
    }

    if (observadorTarjetas) { observadorTarjetas.disconnect(); observadorTarjetas = null; }
    grid.innerHTML = ver.map(htmlTarjeta).join("");

    var nodos = $$(".cg-card", grid);
    if (enCarrusel) {
      IGS.carrusel.montar(grid);
    } else {
      if (IGS.carrusel) IGS.carrusel.desmontar(grid);
      if (typeof IntersectionObserver === "undefined" || IGS.reducirMovimiento()) {
        nodos.forEach(function (n) { n.classList.add("in"); });
      } else {
        observadorTarjetas = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.add("in"); observadorTarjetas.unobserve(e.target); }
          });
        }, { threshold: 0.12 });
        nodos.forEach(function (n) { observadorTarjetas.observe(n); });
      }
      nodos.forEach(inclinar);
    }

    var vacio = $("#catalogoVacio");
    if (vacio) vacio.style.display = filtrados.length ? "none" : "block";
    var mas = $("#catalogoCargarMasBox");
    if (mas) mas.style.display = !enCarrusel && filtrados.length > estado.visibles ? "block" : "none";
    progreso();
  }

  function actualizar() {
    var lista = $("#categoriasContenedor");
    if (lista) lista.innerHTML = htmlCategorias();
    var limpiar = $("#btnLimpiarBusqueda");
    if (limpiar) limpiar.classList.toggle("visible", !!estado.busqueda);
    pintarLista();
  }

  function sincronizarCampos() {
    var input = $('[data-campo="busqueda"]');
    if (input && input.value !== estado.busqueda) input.value = estado.busqueda;
    abrirPanel(false);
    var sel = $('[data-campo="orden"]');
    if (sel) sel.value = estado.orden;
  }

  function irAlPanel() {
    var destino = $(".catalogo-panel-control") || $("#catalogo");
    if (!destino) return;
    var cab = $(".cabecera");
    var y = destino.getBoundingClientRect().top + window.scrollY - (cab ? cab.clientHeight : 76) - 14;
    window.scrollTo({ top: y, behavior: IGS.reducirMovimiento() ? "auto" : "smooth" });
  }

  /* ---------- Acciones ---------- */
  IGS.acciones = IGS.acciones || {};
  IGS.acciones["cat-categoria"] = function (el) {
    estado.categoria = el.getAttribute("data-cat");
    estado.visibles = PAGINA;
    actualizar();
  };
  IGS.acciones["cat-sugerencia"] = function (el) {
    estado.busqueda = el.getAttribute("data-termino") || "";
    estado.categoria = "todos";
    estado.visibles = PAGINA;
    sincronizarCampos();
    actualizar();
    if (el.closest("#portada")) irAlPanel();
  };
  IGS.acciones["cat-explorar"] = irAlPanel;
  IGS.acciones["bx-categoria"] = function (el) {
    estado.busqueda = "";
    estado.categoria = el.getAttribute("data-cat") || "todos";
    estado.visibles = PAGINA;
    sincronizarCampos();
    actualizar();
  };
  IGS.acciones["bx-cerrar"] = function () { abrirPanel(false); };
  IGS.acciones["cat-mas"] = function () { estado.visibles += SIGUIENTES; pintarLista(); };
  IGS.acciones["cat-limpiar-busqueda"] = function () {
    estado = { busqueda: "", categoria: "todos", orden: "destacados", visibles: PAGINA };
    sincronizarCampos();
    actualizar();
    var input = $('[data-campo="busqueda"]');
    if (input) input.focus();
  };
  IGS.acciones["cat-limpiar"] = function () {
    estado = { busqueda: "", categoria: "todos", orden: "destacados", visibles: PAGINA };
    sincronizarCampos();
    actualizar();
    IGS.notificar("Filtros del catálogo restablecidos");
  };
  IGS.acciones["consultar-wa"] = function (el) {
    var p = C.buscarProducto(el.getAttribute("data-id"));
    if (!p) return;
    window.open(C.mensajeWhatsApp("Hola Industria Gráfica Selva, quiero consultar por: " + p.nombre + (p.variantes ? " (tiene varios acabados)" : "") + "."), "_blank", "noopener,noreferrer");
  };

  function alEscribir(valor) { estado.busqueda = valor; estado.categoria = "todos"; estado.visibles = PAGINA; actualizar(); pintarSugerencias(); }
  function alOrdenar(valor) { estado.orden = valor; estado.visibles = PAGINA; pintarLista(); }

  /* ============================================================
     PORTADA ANIMADA: título letra por letra, contadores,
     partículas de tinta, parallax y foco de luz con el mouse.
     ============================================================ */
  function iniciarPortada() {
    if (detenerPortada) { detenerPortada(); detenerPortada = null; }
    var hero = $("#portada");
    if (!hero) return;

    var reducir = IGS.reducirMovimiento();
    var vivo = true;

    /* 1. Título letra por letra */
    var titulo = $(".portada-titulo", hero);
    if (titulo) {
      var texto = titulo.textContent.trim();
      var resaltar = (titulo.getAttribute("data-resaltar") || "").toLowerCase();
      titulo.setAttribute("aria-label", texto);
      titulo.textContent = "";
      var i = 0;
      texto.split(/\s+/).forEach(function (palabra) {
        var w = document.createElement("span");
        w.className = "pt-palabra" + (palabra.toLowerCase() === resaltar ? " pt-resaltar" : "");
        w.setAttribute("aria-hidden", "true");
        Array.prototype.forEach.call(palabra, function (ch) {
          var l = document.createElement("span");
          l.className = "l";
          l.style.setProperty("--i", i++);
          l.textContent = ch;
          w.appendChild(l);
        });
        titulo.appendChild(w);
        titulo.appendChild(document.createTextNode(" "));
      });
    }

    /* 2. Contadores */
    $$("[data-count]", hero).forEach(function (el) {
      var meta = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (reducir) { el.textContent = meta; return; }
      var dur = 1800;
      var t0 = performance.now() + 1500;
      var paso = function (t) {
        if (!vivo) return;
        var p = Math.min(Math.max((t - t0) / dur, 0), 1);
        var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        el.textContent = Math.round(meta * e);
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });

    /* 3. Visibilidad: pausa lo pesado si la portada no se ve */
    var visible = true;
    var io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.02 });
      io.observe(hero);
    }

    /* 4. Mouse: parallax + foco + repulsión de partículas */
    var mouse = { x: -9999, y: -9999, activo: false };
    var objetivo = { x: 0, y: 0 };
    var actual = { x: 0, y: 0 };
    hero.addEventListener("mousemove", function (ev) {
      var r = hero.getBoundingClientRect();
      mouse.x = ev.clientX - r.left;
      mouse.y = ev.clientY - r.top;
      mouse.activo = true;
      objetivo.x = (mouse.x / r.width - 0.5) * 2;
      objetivo.y = (mouse.y / r.height - 0.5) * 2;
      hero.style.setProperty("--fx", (mouse.x / r.width * 100).toFixed(1) + "%");
      hero.style.setProperty("--fy", (mouse.y / r.height * 100).toFixed(1) + "%");
    });
    hero.addEventListener("mouseleave", function () {
      mouse.activo = false; mouse.x = mouse.y = -9999;
      objetivo.x = objetivo.y = 0;
    });

    /* 5. Partículas de tinta (canvas) */
    var cv = $("#portadaCanvas", hero);
    var ctx = cv && cv.getContext ? cv.getContext("2d") : null;
    var W = 0, H = 0, particulas = [];
    var TINTAS = ["47,217,189", "224,35,127", "245,196,67", "255,255,255"];

    function crear(arriba) {
      return {
        x: Math.random() * W, y: arriba ? H + 10 : Math.random() * H,
        r: 1.6 + Math.random() * 3.6, vx: (Math.random() - 0.5) * 0.28, vy: -(0.15 + Math.random() * 0.5),
        c: TINTAS[(Math.random() * TINTAS.length) | 0], a: 0.28 + Math.random() * 0.5, t: Math.random() * Math.PI * 2
      };
    }
    function medir() {
      if (!ctx) return;
      var r = hero.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(72, Math.max(24, W / 20)));
      particulas = [];
      for (var k = 0; k < n; k++) particulas.push(crear(false));
    }
    function dibujar() {
      ctx.clearRect(0, 0, W, H);
      var RADIO = 150;
      particulas.forEach(function (p) {
        p.t += 0.02;
        p.x += p.vx + Math.sin(p.t) * 0.18;
        p.y += p.vy;
        if (mouse.activo) {
          var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < RADIO * RADIO && d2 > 1) {
            var d = Math.sqrt(d2), f = (1 - d / RADIO) * 2.4;
            p.x += (dx / d) * f; p.y += (dy / d) * f;
          }
        }
        if (p.y < -12 || p.x < -12 || p.x > W + 12) Object.assign(p, crear(true));
      });
      ctx.lineWidth = 1;
      for (var a = 0; a < particulas.length; a++) {
        for (var b = a + 1; b < particulas.length; b++) {
          var pa = particulas[a], pb = particulas[b];
          var ddx = pa.x - pb.x, ddy = pa.y - pb.y, dd = ddx * ddx + ddy * ddy;
          if (dd < 105 * 105) {
            ctx.strokeStyle = "rgba(47,217,189," + (0.22 * (1 - Math.sqrt(dd) / 105)).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
          }
        }
      }
      particulas.forEach(function (p) {
        ctx.shadowColor = "rgba(" + p.c + ",.9)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "rgba(" + p.c + "," + p.a + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.shadowBlur = 0;
    }

    /* 6. Bucle (se detiene solo al salir de la página) */
    var temporizador = 0;
    var alRedimensionar = function () { window.clearTimeout(temporizador); temporizador = window.setTimeout(medir, 150); };
    function bucle() {
      if (!vivo) return;
      if (!document.body.contains(hero)) { detener(); return; }
      if (visible) {
        actual.x += (objetivo.x - actual.x) * 0.07;
        actual.y += (objetivo.y - actual.y) * 0.07;
        hero.style.setProperty("--mx", actual.x.toFixed(3));
        hero.style.setProperty("--my", actual.y.toFixed(3));
        if (ctx) dibujar();
      }
      requestAnimationFrame(bucle);
    }
    function detener() {
      vivo = false;
      window.removeEventListener("resize", alRedimensionar);
      if (io) io.disconnect();
    }
    detenerPortada = detener;

    if (!reducir) {
      medir();
      window.addEventListener("resize", alRedimensionar);
      requestAnimationFrame(bucle);
    } else if (cv) {
      cv.style.display = "none";
    }
  }

  function montar() {
    var lista = $("#categoriasContenedor");
    if (lista) lista.addEventListener("scroll", progreso);
    if (!resizeEnganchado) { window.addEventListener("resize", progreso); resizeEnganchado = true; }
    var input = $("#buscadorInput");
    if (input) {
      input.addEventListener("keydown", alTeclear);
      input.addEventListener("focus", function () { if (input.value.trim()) pintarSugerencias(); });
    }
    var panel = $("#bxPanel");
    if (panel) {
      panel.addEventListener("mousedown", function (e) { e.preventDefault(); });
      panel.addEventListener("mouseover", function (e) {
        var op = e.target.closest && e.target.closest(".bx-item");
        if (!op) return;
        var ops = $$(".bx-item", panel);
        marcarOpcion(ops, ops.indexOf(op));
      });
    }
    engancharGlobales();
    pintarLista();
    iniciarPortada();
  }

  IGS.paginaCatalogo = {
    iniciar: iniciar,
    html: html,
    montar: montar,
    alEscribir: alEscribir,
    alOrdenar: alOrdenar,
    refrescar: pintarLista
  };
})();