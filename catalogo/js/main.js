/* ============================================================
   main.js — arranque, router y eventos globales
   (equivalente de App.tsx + main.tsx)
   ============================================================ */
(function () {
  "use strict";

  var IGS = window.IGS;
  var C = window.CATALOGO;
  var $ = IGS.$;

  var TITULOS = {
    inicio: "Industria Gráfica Selva S.A.C. | Imprenta y publicidad en San Martín",
    catalogo: "Catálogo web | Industria Gráfica Selva S.A.C.",
    producto: "Ficha de producto | Industria Gráfica Selva S.A.C."
  };

  var actual = { clave: null };
  var ultimoScroll = null;
  var temporizadorScroll = 0;

  function claveDe(ruta) {
    if (ruta.pagina === "catalogo") return "cat-" + (ruta.params.get("cat") || "todos") + "-" + (ruta.params.get("q") || "");
    if (ruta.pagina === "producto") return ruta.id || "sin-id";
    return "inicio";
  }

  /* ---------- Montaje de la página según la ruta ---------- */
  function montarPagina(ruta) {
    var contenido = $("#contenido");
    if (ruta.pagina === "catalogo") {
      IGS.paginaCatalogo.iniciar(ruta.params.get("cat"), ruta.params.get("q"));
      contenido.innerHTML = IGS.paginaCatalogo.html();
      IGS.paginaCatalogo.montar();
    } else if (ruta.pagina === "producto") {
      IGS.paginaProducto.iniciar(ruta.id);
      contenido.innerHTML = IGS.paginaProducto.html();
      IGS.paginaProducto.montar();
    } else {
      contenido.innerHTML = IGS.paginaInicio.html();
    }
    IGS.revelar();
    IGS.evaluarDesplazamiento();
  }

  /* ---------- Desplazamiento: inicio de página o sección solicitada ---------- */
  function aplicarScroll(ruta) {
    var clave = [ruta.pagina, ruta.id, ruta.sec, ruta.completa].join("|");
    if (clave === ultimoScroll) return;
    ultimoScroll = clave;
    window.clearTimeout(temporizadorScroll);

    var reducir = IGS.reducirMovimiento();
    if (ruta.sec) {
      temporizadorScroll = window.setTimeout(function () {
        var nodo = document.getElementById(ruta.sec);
        if (nodo) {
          var cab = document.querySelector(".cabecera");
          var alto = cab ? cab.clientHeight : 76;
          var y = nodo.getBoundingClientRect().top + window.scrollY - alto - 16;
          window.scrollTo({ top: y, behavior: reducir ? "auto" : "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "auto" });
        }
      }, 90);
      return;
    }
    if (ruta.pagina === "producto") return; // la ficha controla su propio scroll
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function renderizar() {
    var ruta = IGS.leerRuta();
    IGS.pintarCabecera(ruta.pagina, ruta.sec);

    var clave = ruta.pagina + "|" + claveDe(ruta);
    if (clave !== actual.clave) {
      actual.clave = clave;
      montarPagina(ruta);
    }

    if (ruta.pagina !== "producto") document.title = TITULOS[ruta.pagina];
    aplicarScroll(ruta);
  }

  /* ---------- Eventos globales (delegación) ---------- */
  IGS.acciones = IGS.acciones || {};
  IGS.acciones["abrir-ficha"] = function (el) {
    var id = el.getAttribute("data-id");
    var p = C.buscarProducto(id);
    if (p) IGS.guardarProductoSeleccionado(p);
    IGS.ir("producto?id=" + encodeURIComponent(id));
  };
  IGS.acciones["arriba"] = function () {
    window.scrollTo({ top: 0, behavior: IGS.reducirMovimiento() ? "auto" : "smooth" });
  };

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var menu = t.closest("[data-menu]");
    if (menu) {
      var modo = menu.getAttribute("data-menu");
      IGS.ajustarMenu(modo === "alternar" ? !IGS.menuEstaAbierto() : false);
      return;
    }

    var nav = t.closest("[data-ir]");
    if (nav) {
      e.preventDefault();
      IGS.ir(nav.getAttribute("data-ir"));
      return;
    }

    var acc = t.closest("[data-accion]");
    if (acc) {
      var fn = IGS.acciones[acc.getAttribute("data-accion")];
      if (fn) fn(acc, e);
    }
  });

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-campo") === "busqueda") IGS.paginaCatalogo.alEscribir(t.value);
  });

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-campo") === "orden") IGS.paginaCatalogo.alOrdenar(t.value);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && IGS.menuEstaAbierto()) IGS.ajustarMenu(false);
  });

  function alCambiarRuta() {
    if (IGS.menuEstaAbierto()) IGS.ajustarMenu(false);
    renderizar();
  }
  window.addEventListener("hashchange", alCambiarRuta);
  window.addEventListener("popstate", alCambiarRuta);

  /* ---------- Arranque ---------- */
  function iniciar() {
    $("#pie-raiz").innerHTML = IGS.htmlPie();
    $("#flotantes-raiz").innerHTML = IGS.htmlFlotantes();
    IGS.iniciarDesplazamiento();
    renderizar();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
