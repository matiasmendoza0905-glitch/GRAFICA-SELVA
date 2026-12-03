/* ============================================================
   producto.js — Ficha de producto (equivalente de pages/Producto.tsx)
   Galería, variantes con precio animado, especificaciones dinámicas,
   relacionados y barra de acción móvil.
   ============================================================ */
(function () {
  "use strict";

  var IGS = window.IGS;
  var C = window.CATALOGO;
  var icono = IGS.icono;
  var esc = IGS.esc;
  var foto = IGS.foto;
  var $ = IGS.$;

  var normalizar = C.normalizar;
  var formatearPrecio = C.formatearPrecio;
  var mensajeWhatsApp = C.mensajeWhatsApp;

  /* ---------- Normalización de datos recibidos ---------- */
  function normalizarDatos(crudo) {
    if (!crudo || typeof crudo.id !== "string" || !crudo.nombre) return null;
    var base = C.buscarProducto(crudo.id) || {};
    function pick(a, b, c) { return a != null ? a : (b != null ? b : c); }
    return {
      id: crudo.id,
      nombre: crudo.nombre,
      cat: pick(crudo.cat, base.cat, "Catálogo"),
      desc: pick(crudo.desc, base.desc, ""),
      tags: Array.isArray(crudo.tags) ? crudo.tags : (base.tags || []),
      car: Array.isArray(crudo.car) ? crudo.car : (base.car || []),
      variantes: Array.isArray(crudo.variantes) ? crudo.variantes : (base.variantes || undefined),
      precio: pick(crudo.precio, base.precio, null),
      unidad: pick(crudo.unidad, base.unidad, null),
      info: pick(crudo.info, base.info, null),
      rasgos: pick(crudo.rasgos, base.rasgos, []),
      adicional: pick(crudo.adicional, base.adicional, null),
      mensajeWa: pick(crudo.mensajeWa, base.mensajeWa, null),
      personalizable: pick(crudo.personalizable, base.personalizable, false),
      destacado: pick(crudo.destacado, base.destacado, false),
      fuente: pick(crudo.fuente, base.fuente, "Catálogo activo"),
      imgs: Array.isArray(crudo.imgs) && crudo.imgs.length ? crudo.imgs : (base.imgs || [])
    };
  }

  var ICONOS_SPEC = {
    material: "Hoja", gramaje: "Gota", medida: "Regla", cantidad: "Paquete",
    "impresión": "Impresora", impresion: "Impresora", acabado: "Pincel", variantes: "Capas",
    producto: "Etiqueta", plegado: "Capas", "numeración": "Info", copias: "Capas",
    formato: "Regla", uso: "Chispa", tipo: "Etiqueta", estructura: "Paquete",
    "gráfica": "Impresora", "encuadernación": "Capas", "páginas": "Info", corte: "Pincel", armado: "Paquete"
  };

  function iconoPara(clave) {
    var limpio = normalizar(clave).split(" ")[0];
    return ICONOS_SPEC[limpio] || "Info";
  }

  var VALOR_POR_CONFIRMAR = /según|por confirmar|a confirmar|según cotización/i;

  /* ---------- Estado de la ficha ---------- */
  var S = null;

  function resolverProducto(id) {
    if (!id) return null;
    var guardado = IGS.leerProductoSeleccionado();
    if (guardado && normalizar(String(guardado.id == null ? "" : guardado.id)) === normalizar(id)) {
      var normalizado = normalizarDatos(guardado);
      if (normalizado) return normalizado;
    }
    var delCatalogo = C.buscarProducto(id);
    return delCatalogo ? normalizarDatos(delCatalogo) : null;
  }

  function varianteActiva() {
    var vs = S.producto.variantes || [];
    for (var i = 0; i < vs.length; i++) if (vs[i].id === S.varianteId) return vs[i];
    return null;
  }

  function galeria() {
    var base = S.producto.imgs.filter(Boolean);
    var v = varianteActiva();
    var propia = v && v.img;
    if (!propia) return base;
    return [propia].concat(base.filter(function (u) { return u !== propia; }));
  }

  function precioActual() {
    var v = varianteActiva();
    if (v && v.precio != null) return v.precio;
    return S.producto.precio != null ? S.producto.precio : null;
  }

  function fotoActual() {
    return galeria()[S.indice] || S.producto.imgs[0];
  }

  function unidadMin() {
    return S.producto.unidad ? S.producto.unidad.toLowerCase() : "";
  }

  function mensajeProducto() {
    var p = S.producto, v = varianteActiva(), pr = precioActual();
    if (p.mensajeWa) return p.mensajeWa;
    return "Hola Industria Gráfica Selva, quiero consultar por el producto: " + p.nombre + "." +
      (v ? " Variante seleccionada: " + v.corto + "." : "") +
      (pr !== null ? " Precio publicado: " + formatearPrecio(pr) + (p.unidad ? " por " + unidadMin() : "") + "." : " ¿Podrían enviarme una cotización?");
  }

  /* ---------- Regiones de HTML ---------- */
  function htmlGaleria() {
    var p = S.producto, v = varianteActiva(), g = galeria(), f = fotoActual();
    var h = '<div class="ficha-foto-principal" tabindex="0" aria-label="Galería de ' + esc(p.nombre) + '">' +
      foto(f, p.nombre + (v ? " — " + v.corto : ""), { clase: "ficha-foto-anim", prioridad: true, nota: "Fotografía del producto en verificación" });
    if (p.personalizable) {
      h += '<span class="ficha-foto-etiqueta">' + icono("Chispa", 14) + "Producto personalizable</span>";
    }
    if (g.length > 1) {
      h += '<span class="ficha-foto-contador">' + (S.indice + 1) + " / " + g.length + "</span>" +
        '<button type="button" class="ficha-flecha ficha-flecha-izq" aria-label="Fotografía anterior" data-accion="ficha-prev">' + icono("FlechaIzq", 20) + "</button>" +
        '<button type="button" class="ficha-flecha ficha-flecha-der" aria-label="Fotografía siguiente" data-accion="ficha-sig">' + icono("FlechaDer", 20) + "</button>";
    }
    h += "</div>";
    if (g.length > 1) {
      h += '<div class="ficha-miniaturas" role="tablist" aria-label="Miniaturas">';
      g.forEach(function (u, i) {
        h += '<button type="button" role="tab" aria-selected="' + (i === S.indice) + '" aria-label="Ver fotografía ' + (i + 1) +
          '" class="ficha-mini' + (i === S.indice ? " activa" : "") + '" data-accion="ficha-mini" data-i="' + i + '">' +
          foto(u, "Vista " + (i + 1) + " de " + p.nombre) + "</button>";
      });
      h += "</div>";
    }
    return h;
  }

  function htmlInfoCab() {
    var p = S.producto, v = varianteActiva(), pr = precioActual();
    var h = '<span class="ficha-categoria">' + icono("Etiqueta", 14) + esc(p.cat) + "</span>" +
      '<h1 class="ficha-nombre">' + esc(p.nombre) + "</h1>";
    if (p.destacado) {
      h += '<p style="margin:10px 0 0;display:inline-flex;align-items:center;gap:7px;font-weight:700;font-size:0.8rem;color:var(--fucsia)">' +
        icono("Estrella", 15) + "Producto destacado del catálogo</p>";
    }
    h += '<p class="ficha-desc">' + esc(p.desc) + "</p>" +
      '<div class="ficha-precio-caja"><div><span class="ficha-precio-etiqueta">' +
      (v ? "Precio · " + esc(v.corto) : "Precio referencial") + '</span><div class="ficha-precio">';
    if (pr !== null) {
      var mostrado = S.precioVisible != null ? S.precioVisible : pr;
      h += '<span class="ficha-precio-valor' + (S.pulso ? " cambiando" : "") + '">S/ ' + mostrado.toFixed(2) + "</span>";
      if (p.unidad) h += '<span class="ficha-precio-unidad">por ' + esc(unidadMin()) + "</span>";
    } else {
      h += '<span class="ficha-cotizar-aviso">' + icono("Info", 20) + "Solicitar cotización</span>";
    }
    h += "</div></div>" +
      '<p class="ficha-precio-nota">' + esc(p.info != null ? p.info : "Los precios publicados son referenciales y se confirman según el arte final.") + "</p></div>";

    if (p.rasgos && p.rasgos.length > 0) {
      h += '<ul class="ficha-rasgos">';
      p.rasgos.forEach(function (r) { h += '<li class="ficha-rasgo">' + icono("Check", 16) + "<span>" + esc(r) + "</span></li>"; });
      h += "</ul>";
    }
    h += '<div class="ficha-botones"><a class="btn btn-wa" href="' + esc(mensajeWhatsApp(mensajeProducto())) + '" target="_blank" rel="noopener noreferrer">' +
      icono("WhatsApp", 19) + "Consultar por WhatsApp</a>" +
      '<button type="button" class="btn btn-fantasma" data-ir="catalogo">' + icono("FlechaIzq", 16) + "Volver al catálogo</button></div>";
    return h;
  }

  function htmlTiempo() {
    var p = S.producto, v = varianteActiva();
    var titulo = v && v.dias ? v.dias : (p.unidad ? "Por confirmar según acabado" : "Por confirmar según proyecto");
    var texto = v && v.dias
      ? "Plazo publicado para " + v.corto + ", contado desde la aprobación del arte."
      : (v ? "El plazo del acabado " + v.corto + " se confirma al aprobar la cotización." : "El plazo se confirma al aprobar la cotización y el arte final.");
    return '<span class="ficha-tiempo-icono">' + icono("Reloj", 24) + "</span>" +
      '<div class="ficha-tiempo-texto"><small>Tiempo de producción</small><strong>' + esc(titulo) + "</strong><p>" + esc(texto) + "</p></div>";
  }

  function htmlVariantes() {
    var vs = S.producto.variantes || [];
    var va = varianteActiva();
    var h = '<div class="ficha-bloque-cab"><div><h2 class="ficha-bloque-titulo">Variantes y acabados</h2>' +
      '<p class="ficha-bloque-sub">Selecciona un acabado: el precio, el tiempo de producción, la fotografía y las especificaciones se actualizan.</p></div>' +
      '<span class="ficha-contador-variantes">' + vs.length + " opciones · " + esc(va ? va.corto : "sin selección") + "</span></div>" +
      '<div class="ficha-variantes" role="radiogroup" aria-label="Acabados disponibles">';
    vs.forEach(function (v) {
      var activa = v.id === S.varianteId;
      h += '<button type="button" role="radio" aria-checked="' + activa + '" class="ficha-variante' + (activa ? " activa" : "") +
        '" data-accion="ficha-variante" data-vid="' + esc(v.id) + '">' +
        '<span class="ficha-variante-check" aria-hidden="true">' + icono("Check", 15) + "</span>" +
        (v.img ? '<span class="ficha-variante-media">' + foto(v.img, "Acabado " + v.corto) + "</span>" : "") +
        '<span class="ficha-variante-nombre">' + esc(v.corto) + "</span>" +
        '<span class="ficha-variante-precio">' + (v.precio !== null ? formatearPrecio(v.precio) : "Cotización") + "</span>" +
        '<span class="ficha-variante-meta">' +
        (v.papel ? "<span>" + esc(v.papel) + "</span>" : "") +
        (v.dias ? "<span>" + esc(v.dias) + "</span>" : "") +
        (v.n ? "<span>" + v.n.toLocaleString("es-PE") + " und.</span>" : "") + "</span>" +
        (v.desc ? '<p class="ficha-variante-desc">' + esc(v.desc) + "</p>" : "") + "</button>";
    });
    h += "</div>";
    return h;
  }

  function especificaciones() {
    var p = S.producto, v = varianteActiva();
    var specs = p.car.map(function (s) { return [s[0], s[1]]; });
    if (v) {
      var reemplazar = function (clave, valor) {
        if (!valor) return;
        var i = -1;
        for (var k = 0; k < specs.length; k++) if (normalizar(specs[k][0]) === normalizar(clave)) { i = k; break; }
        if (i >= 0) specs[i] = [specs[i][0], valor];
        else specs.push([clave, valor]);
      };
      reemplazar("Acabado", v.acab);
      reemplazar("Material", v.papel);
      reemplazar("Cantidad", v.n ? v.n.toLocaleString("es-PE") + " unidades" : null);
    }
    var ip = -1;
    for (var j = 0; j < specs.length; j++) if (normalizar(specs[j][0]) === "producto") { ip = j; break; }
    if (ip >= 0) specs[ip] = ["Producto", p.nombre];
    else specs.unshift(["Producto", p.nombre]);
    return specs;
  }

  function htmlSpecs() {
    var p = S.producto, v = varianteActiva();
    var h = "";
    especificaciones().forEach(function (par) {
      var clave = par[0], valor = par[1];
      h += '<div class="ficha-spec ficha-spec-actualizado"><div class="ficha-spec-cab">' + icono(iconoPara(clave), 15) + esc(clave) + "</div>" +
        '<div class="ficha-spec-valor">' + esc(valor) + "</div>" +
        (VALOR_POR_CONFIRMAR.test(valor) ? '<span class="ficha-spec-verificar">' + icono("Alerta", 12) + "Requiere verificación al cotizar</span>" : "") + "</div>";
    });
    h += '<div class="ficha-spec"><div class="ficha-spec-cab">' + icono("Chispa", 15) + "Datos adicionales</div>" +
      '<div class="ficha-spec-valor">' + esc(p.adicional != null ? p.adicional : "Medidas, tirajes y acabados especiales se calculan con tu arte.") + "</div>" +
      '<a class="btn btn-fantasma btn-sm" style="margin-top:12px" href="' +
      esc(mensajeWhatsApp("Hola Industria Gráfica Selva, necesito la ficha técnica completa de: " + p.nombre + (v ? " (acabado " + v.corto + ")" : "") + ".")) +
      '" target="_blank" rel="noopener noreferrer">' + icono("WhatsApp", 15) + "Pedir ficha técnica</a></div>";
    return h;
  }

  function htmlBannerFoto() {
    return foto(fotoActual(), S.producto.nombre + " — cotización") + '<span class="ficha-banner-sello">' + esc(S.producto.cat) + "</span>";
  }

  function htmlBarraMovil() {
    var v = varianteActiva(), pr = precioActual();
    return '<div class="ficha-barra-precio"><small>' + esc(v ? v.corto : "Precio") + "</small><strong>" +
      (pr !== null ? formatearPrecio(pr) : "Cotización") + "</strong></div>" +
      '<a class="btn btn-wa btn-sm" href="' + esc(mensajeWhatsApp(mensajeProducto())) + '" target="_blank" rel="noopener noreferrer">' + icono("WhatsApp", 17) + "Consultar</a>";
  }

  function relacionados() {
    var p = S.producto;
    return C.PRODUCTOS.filter(function (x) { return x.cat === p.cat && x.id !== p.id; })
      .concat(C.PRODUCTOS.filter(function (x) { return x.destacado && x.cat !== p.cat && x.id !== p.id; }))
      .slice(0, 4);
  }

  /* ---------- Página completa ---------- */
  function htmlNoEncontrado(id) {
    return '<div class="contenedor ficha"><nav class="ruta ficha-cabecera" aria-label="Ruta de navegación">' +
      '<a href="../index.html">Inicio</a><span class="ruta-sep">/</span>' +
      '<a href="#/catalogo" data-ir="catalogo">Catálogo</a><span class="ruta-sep">/</span>' +
      '<span class="ruta-actual">Producto no encontrado</span></nav>' +
      '<div class="ficha-error"><span class="ficha-error-marca">' + icono("Alerta", 34) + "</span>" +
      "<h2>Producto no encontrado</h2>" +
      '<p>El identificador <span class="ficha-error-id">' + esc(id ? id : "sin identificador") + "</span> no existe en el catálogo activo. Puede que el enlace esté incompleto o que el producto se haya renombrado. No mostramos información sustituta.</p>" +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
      '<button type="button" class="btn btn-primario" data-ir="catalogo">' + icono("FlechaIzq", 16) + "Regresar al catálogo</button>" +
      '<a class="btn btn-fantasma" href="' + esc(mensajeWhatsApp("Hola Industria Gráfica Selva, busco un producto que no aparece en el catálogo web. ¿Me pueden ayudar?")) +
      '" target="_blank" rel="noopener noreferrer">' + icono("WhatsApp", 17) + "Consultar por WhatsApp</a></div></div></div>";
  }

  function iniciar(id) {
    var producto = resolverProducto(id);
    S = {
      id: id, producto: producto, varianteId: null, indice: 0, toque: null,
      precioVisible: producto ? precioBase(producto) : null,
      anterior: null, marco: 0, pulso: false, temporizadorPulso: 0, rel: []
    };
    if (producto) {
      var vs = producto.variantes || [];
      S.varianteId = vs[0] ? vs[0].id : null;
      S.anterior = precioActual();
      S.precioVisible = S.anterior;
      S.pulso = !IGS.reducirMovimiento();
      S.rel = relacionados();
    }
    document.title = producto
      ? producto.nombre + " | Industria Gráfica Selva S.A.C."
      : "Producto no encontrado | Industria Gráfica Selva S.A.C.";
  }

  function precioBase(p) { return p.precio != null ? p.precio : null; }

  function html() {
    if (!S.producto) return htmlNoEncontrado(S.id);
    var p = S.producto;
    var vs = p.variantes || [];
    var h = '<div class="ficha"><div class="contenedor ficha-cabecera"><nav class="ruta" aria-label="Ruta de navegación">' +
      '<a href="../index.html">Inicio</a><span class="ruta-sep">/</span>' +
      '<a href="#/catalogo" data-ir="catalogo">Catálogo</a><span class="ruta-sep">/</span>' +
      '<a href="#/catalogo?cat=' + esc(encodeURIComponent(p.cat)) + '" data-ir="catalogo?cat=' + esc(encodeURIComponent(p.cat)) + '">' + esc(p.cat) + "</a>" +
      '<span class="ruta-sep">/</span><span class="ruta-actual">' + esc(p.nombre) + "</span></nav></div>" +

      '<div class="contenedor ficha-grid">' +
      '<div class="ficha-galeria sx-rev sx-rev-izq" data-r="galeria">' + htmlGaleria() + "</div>" +

      '<div class="ficha-info"><div class="ficha-info-cab sx-rev sx-rev-der" data-r="info">' + htmlInfoCab() + "</div>" +
      '<div class="ficha-tiempo sx-rev" data-r="tiempo">' + htmlTiempo() + "</div>" +
      (vs.length > 0 ? '<section class="ficha-bloque sx-rev" aria-label="Variantes y acabados" data-r="variantes">' + htmlVariantes() + "</section>" : "") +
      '<div class="ficha-origen sx-rev">' + icono("Info", 18) +
      "<p><b>Fuente del dato:</b> " + esc(p.fuente) + ". Identificador del catálogo activo: <b>" + esc(p.id) +
      "</b>. Esta ficha es independiente y no comparte información con otros productos del mismo documento.</p></div>" +
      "</div></div>" +

      '<section class="contenedor ficha-specs" aria-label="Características y especificaciones">' +
      '<div class="sx-rev"><span class="ojo">Ficha técnica</span><h2 class="titulo-seccion">Características y especificaciones</h2>' +
      '<p class="subtitulo-seccion">Información del producto seleccionado.</p></div>' +
      '<div class="ficha-specs-grid" data-r="specs">' + htmlSpecs() + "</div></section>";

    if (S.rel.length > 0) {
      h += '<section class="contenedor ficha-relacionados" aria-label="Productos relacionados">' +
        '<div class="sx-rev" style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:flex-end"><div>' +
        '<span class="ojo">También en el catálogo</span><h2 class="titulo-seccion" style="font-size:clamp(1.5rem,3vw,2.1rem)">Productos relacionados</h2></div>' +
        '<button type="button" class="btn btn-fantasma btn-sm" data-ir="catalogo">Ver catálogo completo' + icono("FlechaDer", 15) + "</button></div>" +
        '<div class="ficha-rel-lista">';
      S.rel.forEach(function (r) {
        h += '<button type="button" class="ficha-rel sx-rev" data-ir="producto?id=' + esc(encodeURIComponent(r.id)) + '">' +
          '<span class="ficha-rel-img">' + foto(r.imgs[0], r.nombre) + "</span>" +
          '<span class="ficha-rel-texto"><strong>' + esc(r.nombre) + "</strong><span>" + esc(r.cat) + "</span><em>Ver ficha" + icono("FlechaDer", 14) + "</em></span></button>";
      });
      h += "</div></section>";
    }

    var v0 = varianteActiva();
    h += '<section class="contenedor" aria-label="Solicitar cotización"><div class="ficha-banner sx-rev sx-rev-pop">' +
      '<span class="ficha-banner-puntos" aria-hidden="true"></span><div class="ficha-banner-grid"><div>' +
      "<h2>¿Listo para destacar tu marca?</h2>" +
      "<p>Hagamos realidad tu impresión. Contáctanos y solicita una cotización para tu negocio: <strong>" + esc(p.nombre) + "</strong> con producción coordinada desde nuestras sucursales.</p>" +
      '<div class="ficha-banner-acciones"><a class="btn btn-fucsia" data-r="cotizar" href="' +
      esc(mensajeWhatsApp("Hola Industria Gráfica Selva, quiero solicitar una cotización de: " + p.nombre + "." + (v0 ? " Acabado: " + v0.corto + "." : ""))) +
      '" target="_blank" rel="noopener noreferrer">' + icono("WhatsApp", 19) + "Solicitar cotización</a>" +
      '<a class="btn btn-linea" href="tel:+51950433413">' + icono("Telefono", 17) + "Llamar al 950 433 413</a></div></div>" +
      '<div class="ficha-banner-foto" data-r="banner">' + htmlBannerFoto() + "</div></div></div></section>" +

      '<div class="ficha-barra-movil" data-r="barra">' + htmlBarraMovil() + "</div></div>";
    return h;
  }

  /* ---------- Actualizaciones parciales ---------- */
  function region(nombre) { return $('[data-r="' + nombre + '"]'); }
  function poner(nombre, contenido) { var el = region(nombre); if (el) el.innerHTML = contenido; }

  function pintarGaleria() {
    poner("galeria", htmlGaleria());
    poner("banner", htmlBannerFoto());
  }

  function pintarPrecioTexto() {
    var span = $(".ficha-precio-valor");
    var pr = precioActual();
    if (span && pr !== null) span.textContent = "S/ " + (S.precioVisible != null ? S.precioVisible : pr).toFixed(2);
  }

  function pulsar() {
    if (IGS.reducirMovimiento()) return;
    S.pulso = true;
    window.clearTimeout(S.temporizadorPulso);
    S.temporizadorPulso = window.setTimeout(function () {
      S.pulso = false;
      var span = $(".ficha-precio-valor");
      if (span) span.classList.remove("cambiando");
    }, 520);
  }

  function animarPrecio(desde, hasta) {
    window.cancelAnimationFrame(S.marco);
    var inicio = performance.now();
    var duracion = 480;
    var paso = function (ahora) {
      var t = Math.min(1, (ahora - inicio) / duracion);
      var suave = 1 - Math.pow(1 - t, 3);
      S.precioVisible = desde + (hasta - desde) * suave;
      pintarPrecioTexto();
      if (t < 1) S.marco = window.requestAnimationFrame(paso);
    };
    S.marco = window.requestAnimationFrame(paso);
  }

  function cambiarVariante(v) {
    var cambio = v.id !== S.varianteId;
    if (cambio) {
      S.varianteId = v.id;
      if (v.img) S.indice = 0;

      var valor = precioActual();
      var desde = S.anterior;
      S.anterior = valor;
      window.cancelAnimationFrame(S.marco);
      var animar = !(IGS.reducirMovimiento() || valor === null || desde === null || desde === valor);
      if (!animar) S.precioVisible = valor;
      pulsar();

      poner("info", htmlInfoCab());
      poner("tiempo", htmlTiempo());
      poner("variantes", htmlVariantes());
      poner("specs", htmlSpecs());
      poner("barra", htmlBarraMovil());
      var cot = region("cotizar");
      if (cot) cot.setAttribute("href", mensajeWhatsApp("Hola Industria Gráfica Selva, quiero solicitar una cotización de: " + S.producto.nombre + "." + " Acabado: " + v.corto + "."));
      pintarGaleria();
      if (animar) animarPrecio(desde, valor);
      IGS.revelar();
    }
    IGS.notificar(
      v.precio !== null
        ? v.corto + ": " + formatearPrecio(v.precio) + (S.producto.unidad ? " por " + unidadMin() : "")
        : "Variante " + v.corto + " seleccionada — precio por cotización"
    );
  }

  function irAFoto(nuevo) {
    var n = galeria().length;
    if (n < 1) return;
    S.indice = ((nuevo % n) + n) % n;
    pintarGaleria();
  }

  /* ---------- Acciones y eventos ---------- */
  IGS.acciones = IGS.acciones || {};
  IGS.acciones["ficha-prev"] = function () { irAFoto(S.indice - 1); };
  IGS.acciones["ficha-sig"] = function () { irAFoto(S.indice + 1); };
  IGS.acciones["ficha-mini"] = function (el) { irAFoto(parseInt(el.getAttribute("data-i"), 10)); };
  IGS.acciones["ficha-variante"] = function (el) {
    var id = el.getAttribute("data-vid");
    var vs = S.producto.variantes || [];
    for (var i = 0; i < vs.length; i++) if (vs[i].id === id) { cambiarVariante(vs[i]); return; }
  };

  function montar() {
    window.scrollTo({ top: 0, behavior: "auto" });
    if (!S.producto) return;
    if (S.pulso) pulsar();

    var zona = region("galeria");
    if (!zona) return;

    // Teclado: flechas ← → sobre la galería
    zona.addEventListener("keydown", function (e) {
      if (!e.target.closest || !e.target.closest(".ficha-foto-principal")) return;
      if (galeria().length < 2) return;
      if (e.key === "ArrowRight") irAFoto(S.indice + 1);
      if (e.key === "ArrowLeft") irAFoto(S.indice - 1);
    });

    // Deslizamiento táctil
    zona.addEventListener("touchstart", function (e) {
      if (!e.target.closest(".ficha-foto-principal")) return;
      S.toque = e.changedTouches[0].clientX;
    }, { passive: true });
    zona.addEventListener("touchend", function (e) {
      if (!e.target.closest(".ficha-foto-principal")) return;
      if (S.toque === null || galeria().length < 2) return;
      var delta = e.changedTouches[0].clientX - S.toque;
      if (Math.abs(delta) > 46) irAFoto(delta < 0 ? S.indice + 1 : S.indice - 1);
      S.toque = null;
    }, { passive: true });
  }

  IGS.paginaProducto = { iniciar: iniciar, html: html, montar: montar };
})();
