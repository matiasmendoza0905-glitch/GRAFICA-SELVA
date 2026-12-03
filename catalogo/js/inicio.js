/* ============================================================
   inicio.js — Página de inicio (equivalente de pages/Inicio.tsx)
   ============================================================ */
(function () {
  "use strict";

  var IGS = window.IGS;
  var C = window.CATALOGO;
  var icono = IGS.icono;
  var esc = IGS.esc;
  var foto = IGS.foto;

  function html() {
    var PRODUCTOS = C.PRODUCTOS;
    var CATEGORIAS = C.CATEGORIAS;
    var conteo = C.contarPorCategoria();
    var tarjetas = C.buscarProducto("tarjetas");
    var destacados = PRODUCTOS.filter(function (p) { return p.destacado; }).slice(0, 4);
    var h = "";

    /* ---------- Apertura: taller de tinta ---------- */
    h += '<section class="ini-hero"><span class="ini-hero-mancha" aria-hidden="true"></span>' +
      '<div class="contenedor ini-hero-grid"><div class="ini-hero-texto">' +
      '<span class="ojo sx-rev">Imprenta y publicidad · Región San Martín</span>' +
      '<h1 class="ini-titulo sx-rev">La tinta que<br><span class="ini-titulo-marca">hace crecer</span><br>tu marca.</h1>' +
      '<p class="ini-parrafo sx-rev">Producción gráfica completa: papelería corporativa, publicidad impresa, gran formato, packaging, módulos y displays. Cada producto del catálogo tiene su propia ficha con variantes, precios y cotización directa.</p>' +
      '<div class="ini-hero-acciones sx-rev">' +
      '<button type="button" class="btn btn-primario" data-ir="catalogo">Ver catálogo web' + icono("FlechaDer", 17) + "</button>" +
      '<a class="btn btn-fantasma" href="' + esc(C.mensajeWhatsApp("Hola Industria Gráfica Selva, quiero cotizar un trabajo de impresión desde la página de inicio.")) +
      '" target="_blank" rel="noopener noreferrer">' + icono("WhatsApp", 18) + "Cotizar ahora</a></div>" +
      '<dl class="ini-cifras sx-rev">' +
      "<div><dt>Productos en catálogo</dt><dd>" + PRODUCTOS.length + "</dd></div>" +
      "<div><dt>Categorías</dt><dd>" + CATEGORIAS.length + "</dd></div>" +
      "<div><dt>Sucursales</dt><dd>3</dd></div>" +
      "<div><dt>Acabados en tarjetas</dt><dd>6</dd></div></dl></div>" +

      '<div class="ini-colage sx-rev sx-rev-der" aria-hidden="false">' +
      '<figure class="ini-foto ini-foto-1">' + foto(destacados[0] && destacados[0].imgs[0], "Producto destacado de la imprenta", { prioridad: true }) + "</figure>" +
      '<figure class="ini-foto ini-foto-2">' + foto(tarjetas && tarjetas.imgs[1], "Tarjetas de presentación con acabados") + "</figure>" +
      '<figure class="ini-foto ini-foto-3">' + foto(destacados[2] && destacados[2].imgs[0], "Gran formato y displays") + "</figure>" +
      '<span class="ini-sello"><span class="ini-sello-marca">' + IGS.logoMarca(22) + "</span>" +
      "<span><strong>Alta definición</strong><small>en cada acabado</small></span></span>" +
      '<span class="ini-gota-1" aria-hidden="true"></span><span class="ini-gota-2" aria-hidden="true"></span>' +
      "</div></div></section>";

    /* ---------- Cinta de productos ---------- */
    h += '<div class="ini-cinta" aria-hidden="true"><div class="ini-cinta-pista">';
    [0, 1].forEach(function () {
      h += '<div class="ini-cinta-grupo">';
      PRODUCTOS.forEach(function (p) { h += "<span>" + esc(p.nombre) + "<i></i></span>"; });
      h += "</div>";
    });
    h += "</div></div>";

    /* ---------- Catálogo activo ---------- */
    h += '<section class="contenedor ini-seccion" id="catalogo-resumen">' +
      '<div class="ini-cab-seccion sx-rev"><div><span class="ojo">Catálogo activo</span>' +
      '<h2 class="titulo-seccion">Fichas individuales por producto</h2>' +
      '<p class="subtitulo-seccion">Los productos que aparecen juntos en un mismo documento se publican por separado, con su propia galería, descripción y cotización.</p></div>' +
      '<button type="button" class="btn btn-primario" data-ir="catalogo">Ir al catálogo completo' + icono("FlechaDer", 17) + "</button></div>" +
      '<div class="ini-catalogo-grid">';

    if (tarjetas) {
      h += '<article class="ini-spotlight tarjeta sx-rev"><div class="ini-spotlight-media">' +
        foto(tarjetas.imgs[0], tarjetas.nombre) +
        '<span class="ini-spotlight-precio">Desde ' + C.formatearPrecio(C.precioDesde(tarjetas)) + " / millar</span></div>" +
        '<div class="ini-spotlight-cuerpo"><span class="cat-etiqueta" style="position:static">' + esc(tarjetas.cat) + "</span>" +
        "<h3>" + esc(tarjetas.nombre) + "</h3><p>" + esc(tarjetas.desc) + '</p><div class="ini-chips">';
      (tarjetas.variantes || []).forEach(function (v) {
        h += '<button type="button" class="ini-chip" data-accion="abrir-ficha" data-id="' + esc(tarjetas.id) + '" title="' +
          esc(v.corto + " — " + C.formatearPrecio(v.precio)) + '">' + esc(v.corto) + "<b>" + C.formatearPrecio(v.precio) + "</b></button>";
      });
      h += '</div><button type="button" class="btn btn-fantasma btn-sm" data-accion="abrir-ficha" data-id="' + esc(tarjetas.id) +
        '" style="margin-top:4px;align-self:flex-start">Abrir ficha de tarjetas' + icono("FlechaDer", 15) + "</button></div></article>";
    }

    h += '<div class="ini-categorias">';
    CATEGORIAS.forEach(function (c, i) {
      var nombres = PRODUCTOS.filter(function (p) { return p.cat === c; }).slice(0, 3).map(function (p) { return p.nombre; }).join(" · ");
      h += '<button type="button" class="ini-cat sx-rev' + (i % 2 ? " ini-cat-alt" : "") + '" data-ir="catalogo?cat=' + esc(encodeURIComponent(c)) + '">' +
        '<span class="ini-cat-numero">' + String(conteo[c] || 0).padStart(2, "0") + "</span>" +
        '<span class="ini-cat-texto"><strong>' + esc(c) + "</strong><small>" + esc(nombres) + "</small></span>" +
        icono("FlechaDer", 18) + "</button>";
    });
    h += "</div></div></section>";

    /* ---------- Destacados ---------- */
    h += '<section class="contenedor ini-seccion"><div class="ini-cab-seccion sx-rev"><div>' +
      '<span class="ojo">Más solicitados</span><h2 class="titulo-seccion">Productos destacados</h2></div></div>' +
      '<div class="catalogo-grid">';
    destacados.forEach(function (p, k) {
      var desde = C.precioDesde(p);
      h += '<article class="cg-card in" style="--c:' + ["#2ccfb4", "#e91e8c", "#f5b82e"][k % 3] + '" data-id="' + esc(p.id) + '">' +
        '<div class="cg-ph"><span class="cg-cat">' + esc(p.cat) + "</span>" + foto(p.imgs[0], p.nombre) + "</div>" +
        '<div class="cg-bd"><h3>' + esc(p.nombre) + "</h3><p>" + esc(p.desc) + "</p>" +
        '<p class="cg-precio">' + (desde !== null ? "Desde <b>" + C.formatearPrecio(desde) + "</b>" : "Precio por cotización") + "</p>" +
        '<div class="cg-acc"><button type="button" class="cg-ver" data-accion="abrir-ficha" data-id="' + esc(p.id) + '">Ver detalles</button>' +
        '<a class="cg-con" href="' + esc(C.mensajeWhatsApp("Hola Industria Gráfica Selva, quiero consultar por: " + p.nombre + ".")) +
        '" target="_blank" rel="noopener noreferrer">Consultar</a></div></div></article>';
    });
    h += "</div></section>";

    return h;
  }

  IGS.paginaInicio = { html: html };
})();
