/* ============================================================================
   INDUSTRIA GRÁFICA SELVA S.A.C. — SCRIPT PRINCIPAL
   Catálogo, navegación, animaciones y servicios «Tinta y Hoja»
   ============================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 0. AJUSTES RÁPIDOS
  // ==========================================================================
  const RUTA_COTIZACION = 'cotizacion/cotizacion.html';
  const RUTA_FICHA_TARJETAS = '';

  // ==========================================================================
  // 1. BASE DE DATOS LOCAL DE PRODUCTOS
  // ==========================================================================
  const PRODUCTOS = [
    {
      id: 1,
      nombre: "Tarjetas de presentación",
      categoria: "Papelería comercial",
      descripcion: "Tarjetas corporativas y personales con acabados de alta definición en cartulina couché o folcote.",
      descripcionCompleta: "Presentación profesional de alto impacto para negocios y profesionales independientes. Diseñadas para transmitir confianza y elegancia con acabados precisos y corte impecable.",
      palabrasClave: ["tarjetas", "tarjeta", "presentacion", "personales", "corporativas", "negocio", "couché", "plastificado", "uv", "folcote"],
      imagen: "https://images.pexels.com/photos/8842917/pexels-photo-8842917.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Soporte: Couché 300g, 350g o cartulina Folcote resistente.",
        "Medida estándar: 9 x 5.5 cm (o medidas personalizadas a medida).",
        "Impresión: Full color tiro (un lado) o tiro y retiro (ambos lados).",
        "Acabados disponibles: Plastificado mate, brillo o barniz UV sectorizado."
      ],
      tags: ["Couché 350g", "Tiro y Retiro", "Acabado Mate/Brillo"],
      precio: "Cotización a medida según tiraje y acabados"
    },
    {
      id: 2,
      nombre: "Volantes publicitarios",
      categoria: "Publicidad impresa",
      descripcion: "Impresión publicitaria masiva y económica con nitidez fotográfica para campañas, eventos y promociones.",
      descripcionCompleta: "La herramienta publicitaria por excelencia para distribución directa en Satipo y alrededores. Colores vivos que capturan la atención del cliente desde el primer instante.",
      palabrasClave: ["volantes", "volante", "flyers", "flyer", "panfletos", "promocion", "publicidad", "buzoneo", "ofertas", "couche"],
      imagen: "https://images.pexels.com/photos/6565754/pexels-photo-6565754.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Papel: Couché brillante de 115g, 150g o papel bond de alto gramaje.",
        "Tamaños estándar: A5 (14.8 x 21 cm), A6 (10.5 x 14.8 cm) o cuartos de pliego.",
        "Opciones cromáticas: Full color a una cara o a ambas caras.",
        "Tirajes comerciales para pequeños negocios o grandes campañas de difusión."
      ],
      tags: ["A5 y A6", "Couché 115g/150g", "Full Color"],
      precio: "Cotización a medida según cantidad y formato"
    },
    {
      id: 3,
      nombre: "Afiches y pósteres",
      categoria: "Publicidad impresa",
      descripcion: "Carteles publicitarios de gran impacto visual para puntos de venta, muros, eventos y lanzamientos.",
      descripcionCompleta: "Comunicaciones de formato medio y grande pensadas para exhibición en paredes, vitrinas y vallas locales. Alta resistencia a la luz con colores intensos y atractivos.",
      palabrasClave: ["afiches", "afiche", "posteres", "poster", "carteles", "cartel", "eventos", "conciertos", "publicidad", "pared", "vitrina"],
      imagen: "https://images.pexels.com/photos/40241484/pexels-photo-40241484.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Formatos estándar: A3, A2, pliego completo o medidas personalizadas.",
        "Papel: Couché brillante o mate de 150g a 200g de alta consistencia.",
        "Tintas de excelente viveza y durabilidad bajo luz interior o vitrina.",
        "Ideal para señalética comercial, ferias locales y anuncios masivos."
      ],
      tags: ["Formato A3 / A2", "Couché 150g-200g", "Alta Visibilidad"],
      precio: "Cotización a medida según tamaño y tiraje"
    },
    {
      id: 4,
      nombre: "Trípticos y dípticos",
      categoria: "Publicidad impresa",
      descripcion: "Folletos plegados de precisión para presentaciones corporativas, cartas de productos y manuales breves.",
      descripcionCompleta: "Diseñados para organizar abundante información de manera secuencial y elegante. Plegado profesional con trazado de hendido para que el doblez no rompa la fibra del papel.",
      palabrasClave: ["tripticos", "triptico", "dipticos", "diptico", "plegados", "folleto plegado", "trifolio", "bifolio", "brochures", "corporativo"],
      imagen: "https://images.pexels.com/photos/29452731/pexels-photo-29452731.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Plegado: Tipo tríptico envolvente, zigzag (acordeón) o díptico central.",
        "Gramaje: Papel couché de 150g a 250g con hendido limpio anti-quiebre.",
        "Acabados: Plastificado brillante o mate para mayor prestancia y duración.",
        "Estructura modular para balancear texto, fotografías y tablas de datos."
      ],
      tags: ["Dobleces de Precisión", "Hendido Limpio", "Acabado Mate/Brillo"],
      precio: "Cotización a medida según tiraje y soporte"
    },
    {
      id: 5,
      nombre: "Folletos",
      categoria: "Publicidad impresa",
      descripcion: "Piezas editoriales y desplegables para guías técnicas, catálogos resumidos y memorias descriptivas.",
      descripcionCompleta: "Materiales multipágina grapados o pegados para presentar portafolios de servicios de forma estructurada y con calidad de impresión insuperable.",
      palabrasClave: ["folletos", "folleto", "catalogos", "revistas", "manuales", "boletines", "encartes", "guias", "editorial"],
      imagen: "https://images.pexels.com/photos/14122051/pexels-photo-14122051.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Encuadernación: Grapa al lomo, anillado o engomado resistente.",
        "Páginas interiores: Couché de 115g o bond de 80g de alta blancura.",
        "Carátula: Cartulina couché plastificada con protección antimanchas.",
        "Diagramación clara para tablas descriptivas e imágenes nítidas."
      ],
      tags: ["Multipágina", "Grapa al Lomo", "Carátula Plastificada"],
      precio: "Cotización a medida según tiraje y soporte"
    },
    {
      id: 6,
      nombre: "Invitaciones para diferentes eventos",
      categoria: "Productos personalizados",
      descripcion: "Tarjetas de invitación exclusivas para matrimonios, 15 años, promociones, bautizos y galas institucionales.",
      descripcionCompleta: "Piezas artísticas trabajadas al detalle para celebrar momentos únicos. Diseños a la medida de la temática de su evento con finos papeles y acabados decorativos.",
      palabrasClave: ["invitaciones", "invitacion", "tarjetas para eventos", "partes", "matrimonio", "bodas", "quinceanos", "15 anos", "bautizo", "graduacion", "gala"],
      imagen: "https://images.pexels.com/photos/13106764/pexels-photo-13106764.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Papeles finos: Cartulina perlada, texturada, opalina o kraft rústico.",
        "Detalles: Troquelado decorativo, cintas, lazos o sellos temáticos.",
        "Sobres a juego personalizados con iniciales o logotipo del agasajado.",
        "Impresión nítida con tipografías caligráficas elegantes."
      ],
      tags: ["Cartulinas Finas", "Troquelado", "Diseño Temático"],
      precio: "Cotización a medida según diseño y cantidad"
    },
        {
      id: 7,
      nombre: "Sellos",
      categoria: "Otros productos",
      descripcion: "Sellos automáticos, de bolsillo y de montura tradicional de madera para empresas y profesionales.",
      descripcionCompleta: "Sellos de caucho de alta resolución ideales para firmas autorizadas, recepción de correspondencia, RUC empresarial, visaciones médicas y docentes.",
      palabrasClave: ["sellos", "sello", "automatico", "fechador", "tampon", "sello de madera", "caucho", "firma", "oficina", "ruc", "administrativo"],
      imagen: "https://images.pexels.com/photos/9858904/pexels-photo-9858904.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Modelos: Automáticos tipo Trodat/Shiny, portátiles de bolsillo o base de madera.",
        "Caucho microporoso grabado con definición nítida en textos minúsculos.",
        "Tintas indelebles en colores azul, negro, rojo y violeta.",
        "Opciones: Fechadores ajustables, numeradores o texto fijo."
      ],
      tags: ["Automático / Madera", "Caucho Preciso", "Tinta Indeleble"],
      precio: "Cotización a medida según modelo y dimensiones"
    },
    {
      id: 8,
      nombre: "Calendarios",
      categoria: "Material institucional",
      descripcion: "Almanaques y calendarios de pared, escritorio o bolsillo para fidelización corporativa todo el año.",
      descripcionCompleta: "El material promocional de mayor permanencia en hogares y oficinas. Mantenga su marca presente los 365 días del año en Satipo y la región con un diseño funcional.",
      palabrasClave: ["calendarios", "calendario", "almanaques", "almanaque", "escritorio", "pared", "bolsillo", "anillado", "anual", "corporativo"],
      imagen: "https://images.pexels.com/photos/29509468/pexels-photo-29509468.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Modalidades: De escritorio tipo pirámide con anillado, de pared con varilla o de bolsillo.",
        "Personalización integral con teléfonos, dirección, servicios y fotos de su negocio.",
        "Cartulinas de alto gramaje para máxima rigidez y durabilidad.",
        "Diseño con feriados peruanos destacados y lunas del año."
      ],
      tags: ["Escritorio o Pared", "Anillado Doble Ring", "Marca Todo el Año"],
      precio: "Cotización a medida según formato y tiraje"
    },
    {
      id: 9,
      nombre: "Hojas membretadas",
      categoria: "Papelería comercial",
      descripcion: "Papel membretado institucional en tamaño A4 y carta para correspondencia formal y cotizaciones.",
      descripcionCompleta: "Fortalezca la seriedad y respaldo institucional de sus documentos oficiales. Diseñadas para correr perfectamente en cualquier impresora de inyección de tinta o láser.",
      palabrasClave: ["hojas membretadas", "hoja membretada", "membrete", "papel membretado", "a4", "carta", "correspondencia", "oficio", "facturacion", "oficial"],
      imagen: "https://images.pexels.com/photos/8101484/pexels-photo-8101484.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Soporte: Papel bond extra blanco de 75g, 80g, 90g o fino ecológico.",
        "Formatos: A4 (21 x 29.7 cm) y Carta internacional.",
        "Impresión: Offset de alta precisión cromática que respeta pantones institucionales.",
        "Compatible al 100% con impresoras de oficina sin atascos ni corrimiento de tinta."
      ],
      tags: ["Papel Bond 80g/90g", "Formato A4", "Offset Corporativo"],
      precio: "Cotización a medida según millar"
    },
    {
      id: 10,
      nombre: "Folders personalizados",
      categoria: "Papelería comercial",
      descripcion: "Carpetas corporativas con solapa interior y porta tarjetas para contratos, informes y propuestas.",
      descripcionCompleta: "El soporte indispensable para presentar propuestas comerciales, cotizaciones y proyectos ante clientes o instituciones. Acabados elegantes que reflejan profesionalismo.",
      palabrasClave: ["folders", "folder", "folders personalizados", "carpetas", "carpeta corporativa", "solapa", "porta tarjeta", "presentacion de proyectos", "folcote"],
      imagen: "https://images.pexels.com/photos/8947698/pexels-photo-8947698.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Material: Cartulina Folcote resistente calibre 12 o 14, o couché de 350g.",
        "Solapa interior con troquelado especial para insertar tarjetas de presentación.",
        "Plastificado mate o brillante para proteger contra polvo, humedad y roce.",
        "Capacidad óptima para contener hojas formato A4 y oficio."
      ],
      tags: ["Folcote Calibre 14", "Solapa Troquelada", "Plastificado Exterior"],
      precio: "Cotización a medida según volumen"
    },
    {
      id: 11,
      nombre: "Cuadernos y libretas",
      categoria: "Material institucional",
      descripcion: "Libretas de apuntes y cuadernos anillados con portadas duras y tapas personalizadas.",
      descripcionCompleta: "Útiles y apreciados en talleres, capacitaciones institucionales, eventos empresariales o para dotación del equipo de trabajo en oficinas y entidades públicas.",
      palabrasClave: ["cuadernos", "libretas", "libreta", "cuaderno corporativo", "anillado", "espiral", "tapa dura", "apuntes", "agenda", "institucional"],
      imagen: "https://images.pexels.com/photos/12039670/pexels-photo-12039670.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Acabados: Anillado doble ring metálico o empastado flexible.",
        "Hojas internas: 50 o 100 hojas bond rayadas, cuadriculadas o con membrete al agua.",
        "Tapas: Cartón plastificado a todo color con máxima resistencia al trajín.",
        "Tamaños disponibles: A5, A4 o libreta de bolsillo."
      ],
      tags: ["Anillado Doble Ring", "Tapa Rígida", "Hojas Personalizadas"],
      precio: "Cotización a medida según número de hojas y formato"
    },
    {
      id: 12,
      nombre: "Etiquetas y stickers",
      categoria: "Productos personalizados",
      descripcion: "Stickers adhesivos en vinil y papel con troquelado a la forma para empaques, frascos y rotulado.",
      descripcionCompleta: "Identifique sus productos con etiquetas adhesivas de alta adherencia. Ideales para emprendedores gastronómicos, cosméticos, botellas, bolsas de papel y packaging comercial.",
      palabrasClave: ["etiquetas", "stickers", "adhesivos", "calcomanias", "vinil adhesivo", "troquelado", "packaging", "rotulado", "frascos", "empaques", "logo"],
      imagen: "https://images.pexels.com/photos/33714864/pexels-photo-33714864.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Materiales: Vinil adhesivo brillante, mate, transparente o papel adhesivo couché.",
        "Corte computarizado: Troquelado a la silueta exacta del logotipo o contorno deseado.",
        "Resistente a la humedad ambiente, congelamiento y manipulación continua.",
        "Entrega en pliegos troquelados (medio corte) para un desprendimiento rápido."
      ],
      tags: ["Vinil o Papel Adhesivo", "Troquelado a Silueta", "Resistente a Humedad"],
      precio: "Cotización a medida según tamaño y cantidad de pliegos"
    },
    {
      id: 13,
      nombre: "Banners publicitarios",
      categoria: "Publicidad de gran formato",
      descripcion: "Lonas vinílicas impresas para parantes tipo Roll Up, parantes araña X y vitrinas comerciales.",
      descripcionCompleta: "La solución más práctica y transportable para ferias itinerantes, eventos escolares, ingresos de tiendas y locales comerciales en Satipo. Montaje en segundos.",
      palabrasClave: ["banners", "banner", "roll up", "parante x", "parante araña", "lona vinilica", "exhibidor", "ferias", "soporte publicitario", "vitrina"],
      imagen: "https://images.pexels.com/photos/12883028/pexels-photo-12883028.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Lona vinílica pesada de 13 onzas con alta densidad de trama anti-desgarre.",
        "Impresión en alta definición ecosolvente con tonos profundos y definidos.",
        "Incluye ojalillos metálicos antioxidantes y refuerzo en los bordes.",
        "Medidas habituales: 0.80 x 1.80 m, 1.00 x 2.00 m o fabricadas a medida."
      ],
      tags: ["Lona 13 Onzas", "Ojalillos Reforzados", "Roll Up / Araña"],
      precio: "Cotización a medida según dimensiones y soporte"
    },
    {
      id: 14,
      nombre: "Gigantografías",
      categoria: "Publicidad de gran formato",
      descripcion: "Impresión de gran envergadura para letreros de fachada, vallas exteriores y eventos masivos.",
      descripcionCompleta: "Producción gráfica de dimensiones extraordinarias con gran resistencia al clima tropical de la selva central. Colores sólidos que soportan lluvia y exposición solar.",
      palabrasClave: ["gigantografias", "gigantografia", "gran formato", "letreros", "fachadas", "vallas", "lonas gigantes", "paneles", "exterior", "ecosolvente"],
      imagen: "https://images.pexels.com/photos/32459951/pexels-photo-32459951.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Lonas frontlit de alto gramaje, lonas traslúcidas (backlight) o mesh microperforada.",
        "Tintas con filtro ultravioleta de larga duración a la intemperie.",
        "Acabados con costuras térmicas reforzadas, bolsillos para tubos y argollas de tensión.",
        "Capacidad de imprimir paneles continuos de múltiples metros."
      ],
      tags: ["Resistente al Clima", "Tintas UV", "Fachadas y Vallas"],
      precio: "Cotización a medida según metraje cuadrado"
    },
    {
      id: 15,
      nombre: "Material publicitario para empresas y negocios",
      categoria: "Otros productos",
      descripcion: "Displays de mesa, colgantes, cenefas y material de punto de venta para promocionar su negocio.",
      descripcionCompleta: "Artículos promocionales concebidos para resaltar las ventajas competitivas de tiendas, restaurantes, cooperativas y oficinas de servicios en la provincia de Satipo.",
      palabrasClave: ["material publicitario", "merchandising", "empresas", "negocios", "punto de venta", "displays", "cenefas", "habladores de mesa", "promocional"],
      imagen: "https://images.pexels.com/photos/9594430/pexels-photo-9594430.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
      caracteristicas: [
        "Desarrollo personalizado adaptado a los colores y estilo del local.",
        "Habladores de mesa en acrílico o cartulina plastificada para cartas y avisos.",
        "Cenefas y colgantes para estanterías comerciales.",
        "Asesoría gráfica para elegir el soporte más duradero según el entorno de uso."
      ],
      tags: ["Punto de Venta", "Exhibidores", "Merchandising"],
      precio: "Cotización a medida según especificaciones"
    },
    {
      id: 16,
      nombre: "Útiles escolares",
      categoria: "Otros productos",
      descripcion: "Rótulos personalizados, membretes de cuadernos, forros y fichas educativas para estudiantes.",
      descripcionCompleta: "Material escolar personalizado para estudiantes, docentes e instituciones educativas.",
      palabrasClave: ["utiles escolares", "utiles", "escolar", "rotulos", "forros", "fichas educativas"],
      imagen: "",
      caracteristicas: [
        "Rótulos personalizados.",
        "Membretes para cuadernos.",
        "Forros y fichas educativas.",
        "Diseños personalizados para instituciones educativas."
      ],
      tags: ["Personalizado", "Escolar", "Institucional"],
      precio: "Cotización a medida según cantidad"
    }
  ];

  // ==========================================================================
  // 2. REFERENCIAS AL HTML
  // ==========================================================================
  const $ = (...selectores) => {
    for (const selector of selectores) {
      const elemento = document.querySelector(selector);
      if (elemento) return elemento;
    }
    return null;
  };

  const $$ = (...selectores) => {
    for (const selector of selectores) {
      const elementos = document.querySelectorAll(selector);
      if (elementos.length) return Array.from(elementos);
    }
    return [];
  };
    const catalogoGrid = $('#catalogoGrid', '#catalogo-grid', '.catalogo-grid', '[data-catalogo-grid]');
  const catalogoContador = $('#catalogoContador', '#catalogo-contador', '.catalogo-contador', '[data-catalogo-contador]');
  const catalogoVacio = $('#catalogoVacio', '#catalogo-vacio', '.catalogo-vacio', '[data-catalogo-vacio]');
  const catalogoCargarMasBox = $('#catalogoCargarMasBox', '#catalogo-cargar-mas-box', '.catalogo-cargar-mas-box');
  const btnCargarMas = $('#btnCargarMas', '#btn-cargar-mas', '[data-cargar-mas]');
  const buscadorInput = $('#buscadorInput', '#buscador', '#buscarProductos', '[data-buscador]');
  const btnLimpiarBusqueda = $('#btnLimpiarBusqueda', '#btn-limpiar-busqueda', '[data-limpiar-busqueda]');
  const sugerenciasBusqueda = $$('.chip-busqueda', '.sugerencia-busqueda', '[data-termino]');
  const selectOrden = $('#selectOrden', '#ordenarProductos', '#orden-productos', '[data-orden-productos]');
  const btnResetFiltros = $('#btnResetFiltros', '#btn-reset-filtros', '[data-reset-filtros]');
  const botonesCategorias = $$('.btn-categoria', '.filtro-categoria', '[data-categoria]');
  const modalDetalles = $('#modalDetalles', '#modal-detalles', '[data-modal-detalles]');
  const modalImg = $('#modalImg', '#modal-imagen', '[data-modal-imagen]');
  const modalCategoria = $('#modalCategoria', '#modal-categoria', '[data-modal-categoria]');
  const modalTitulo = $('#modalTitulo', '#modal-titulo', '[data-modal-titulo]');
  const modalDescripcion = $('#modalDescripcion', '#modal-descripcion', '[data-modal-descripcion]');
  const modalListaCaracteristicas = $('#modalListaCaracteristicas', '#modal-lista-caracteristicas', '[data-modal-caracteristicas]');
  const btnCotizarModal = $('#btnCotizarModal', '#btn-cotizar-modal', '[data-cotizar-modal]');
  const btnCerrarModal = $('#btnCerrarModal', '#btn-cerrar-modal', '[data-cerrar-modal]');
  const toastNotificacion = $('#toastNotificacion', '#toast-notificacion', '[data-toast]');
  const toastMensaje = $('#toastMensaje', '#toast-mensaje', '[data-toast-mensaje]');
  const menuMovilDrawer = $('#menuMovilDrawer', '#menu-movil-drawer', '.menu-movil-drawer');
  const backdropMenu = $('#backdropMenu', '#backdrop-menu', '.backdrop-menu');
  const btnHamburguesa = $('#btnHamburguesa', '#btn-hamburguesa', '.btn-hamburguesa', '[data-menu-toggle]');
  const enlacesMenu = $$('.menuMovilDrawer a', '#menuMovilDrawer a', '.menu-movil-drawer a', '[data-menu-movil] a');
  const cabecera = $('header', '#cabecera', '.cabecera');
  const btnVolverArriba = $('#btnVolverArriba', '#btn-volver-arriba', '.btn-volver-arriba', '[data-volver-arriba]');

  // ==========================================================================
  // 3. ESTADO DEL CATÁLOGO
  // ==========================================================================
  const estado = {
    categoriaActiva: 'Todos los productos',
    terminoBusqueda: '',
    ordenamiento: 'predeterminado',
    productosVisibles: 8,
    pasoPaginacion: 8
  };

  // ==========================================================================
  // 4. UTILIDADES
  // ==========================================================================
  function normalizarTexto(texto = '') {
    return String(texto)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function actualizarBotonesCategorias() {
    botonesCategorias.forEach(boton => {
      const categoria = boton.dataset.categoria || boton.getAttribute('data-categoria') || boton.textContent.trim();
      const activa = normalizarTexto(categoria) === normalizarTexto(estado.categoriaActiva)
        || (normalizarTexto(estado.categoriaActiva) === 'todos los productos' &&
            normalizarTexto(categoria).includes('todos'));
      boton.classList.toggle('activo', activa);
      boton.classList.toggle('active', activa);
      boton.setAttribute('aria-pressed', String(activa));
    });
  }

  function renderizarBotonesCategorias() {
    botonesCategorias.forEach(boton => {
      boton.addEventListener('click', () => {
        const categoria = boton.dataset.categoria || boton.textContent.trim();
        estado.categoriaActiva = categoria;
        estado.productosVisibles = 8;
        actualizarBotonesCategorias();
        renderizarCatalogo();
      });
    });
    actualizarBotonesCategorias();
  }

  // ==========================================================================
  // 5. FILTRADO Y ORDENAMIENTO
  // ==========================================================================
  function obtenerProductosFiltrados() {
    const termino = normalizarTexto(estado.terminoBusqueda);
    let resultado = PRODUCTOS.filter(producto => {
      const coincideCategoria =
        normalizarTexto(estado.categoriaActiva) === 'todos los productos' ||
        normalizarTexto(producto.categoria) === normalizarTexto(estado.categoriaActiva);

      const textoProducto = normalizarTexto([
        producto.nombre, producto.categoria, producto.descripcion,
        producto.descripcionCompleta, ...(producto.palabrasClave || []),
        ...(producto.tags || [])
      ].join(' '));

      return coincideCategoria && (!termino || textoProducto.includes(termino));
    });

    if (estado.ordenamiento === 'nombre-asc' || estado.ordenamiento === 'az') {
      resultado.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    } else if (estado.ordenamiento === 'nombre-desc' || estado.ordenamiento === 'za') {
      resultado.sort((a, b) => b.nombre.localeCompare(a.nombre, 'es'));
    } else if (estado.ordenamiento === 'categoria') {
      resultado.sort((a, b) => a.categoria.localeCompare(b.categoria, 'es'));
    }
    return resultado;
  }

  // ==========================================================================
  // 6. RENDERIZADO DEL CATÁLOGO
  // ==========================================================================
  function renderizarCatalogo() {
    if (!catalogoGrid) {
      console.warn('Catálogo: no se encontró el contenedor del catálogo en el HTML.');
      return;
    }

    const productosFiltrados = obtenerProductosFiltrados();
    const totalResultados = productosFiltrados.length;

    if (catalogoContador) {
      if (totalResultados === 1) {
        catalogoContador.innerHTML = `Se encontró <span class="contador-numero">1</span> producto`;
      } else {
        catalogoContador.innerHTML = `Se encontraron <span class="contador-numero">${totalResultados}</span> productos`;
      }
    }

    if (totalResultados === 0) {
      catalogoGrid.innerHTML = "";
      if (catalogoVacio) catalogoVacio.style.display = 'block';
      if (catalogoCargarMasBox) catalogoCargarMasBox.style.display = 'none';
      return;
    } else {
      if (catalogoVacio) catalogoVacio.style.display = 'none';
    }

    const productosAMostrar = productosFiltrados.slice(0, estado.productosVisibles);

    catalogoGrid.innerHTML = "";
    productosAMostrar.forEach(producto => {
      const card = crearTarjetaProducto(producto);
      catalogoGrid.appendChild(card);
    });

    if (catalogoCargarMasBox && btnCargarMas) {
      if (estado.productosVisibles < totalResultados) {
        catalogoCargarMasBox.style.display = 'block';
        const restantes = totalResultados - estado.productosVisibles;
        btnCargarMas.textContent = `Cargar más productos (${restantes} restantes)`;
      } else {
        catalogoCargarMasBox.style.display = 'none';
      }
    }
  }

  // ==========================================================================
  // 7. CONSTRUCCIÓN DE TARJETA INDIVIDUAL DE PRODUCTO
  // ==========================================================================
  function crearTarjetaProducto(producto) {
    const card = document.createElement('article');
    card.className = 'tarjeta-producto';
    card.setAttribute('data-id', producto.id);

    const tagsHtml = (producto.tags || [])
      .map(tag => `<span class="tag-mini">${tag}</span>`)
      .join('');

    card.innerHTML = `
      <div class="tarjeta-media">
        ${producto.imagen
          ? `<img src="${producto.imagen}" alt="${producto.nombre} - Industria Gráfica Selva" loading="lazy">`
          : `<div class="tarjeta-imagen-placeholder" aria-label="Imagen no disponible"></div>`
        }
        <span class="tarjeta-badge-categoria">${producto.categoria}</span>
      </div>
      <div class="tarjeta-cuerpo">
        <h3 class="tarjeta-titulo">${producto.nombre}</h3>
        <p class="tarjeta-descripcion">${producto.descripcion}</p>
        <div class="tarjeta-caracteristicas-tags">
          ${tagsHtml}
        </div>
        <div class="tarjeta-acciones">
          <button type="button" class="btn btn-detalles" data-accion="detalles" data-id="${producto.id}">
            <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            Ver detalles
          </button>
          <button type="button" class="btn btn-cotizar-tarjeta" data-accion="cotizar" data-nombre="${producto.nombre}">
            <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            Consultar
          </button>
        </div>
      </div>
    `;

    const btnDet = card.querySelector('[data-accion="detalles"]');
    btnDet.addEventListener('click', () => {
      if (
        normalizarTexto(producto.nombre).includes('tarjetas de presentacion') &&
        RUTA_FICHA_TARJETAS
      ) {
        window.location.href = RUTA_FICHA_TARJETAS;
        return;
      }
      abrirModalDetalles(producto);
    });

    const btnCot = card.querySelector('[data-accion="cotizar"]');
    btnCot.addEventListener('click', () => {
      seleccionarProductoParaCotizar(producto.nombre);
    });

    return card;
  }

  // ==========================================================================
  // 8. MODAL DE DETALLES
  // ==========================================================================
  let ultimoElementoEnfocado = null;

  function abrirModalDetalles(producto) {
    if (!modalDetalles) return;

    ultimoElementoEnfocado = document.activeElement;

    if (modalImg) {
      if (producto.imagen) {
        modalImg.src = producto.imagen;
        modalImg.alt = `${producto.nombre} - Muestra`;
        modalImg.style.display = '';
      } else {
        modalImg.removeAttribute('src');
        modalImg.alt = 'Imagen no disponible';
        modalImg.style.display = 'none';
      }
    }

    if (modalCategoria) modalCategoria.textContent = producto.categoria;
    if (modalTitulo) modalTitulo.textContent = producto.nombre;
    if (modalDescripcion) {
      modalDescripcion.textContent = producto.descripcionCompleta || producto.descripcion;
    }

    if (modalListaCaracteristicas) {
      modalListaCaracteristicas.innerHTML = '';

      (producto.caracteristicas || []).forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <span>${item}</span>
        `;
        modalListaCaracteristicas.appendChild(li);
      });
    }

    if (btnCotizarModal) {
      btnCotizarModal.onclick = () => {
        cerrarModalDetalles();
        seleccionarProductoParaCotizar(producto.nombre);
      };
    }

    modalDetalles.classList.add('abierto');
    document.body.style.overflow = 'hidden';

    if (btnCerrarModal) btnCerrarModal.focus();
  }

  function cerrarModalDetalles() {
    if (!modalDetalles) return;

    modalDetalles.classList.remove('abierto');
    document.body.style.overflow = '';

    if (ultimoElementoEnfocado && typeof ultimoElementoEnfocado.focus === 'function') {
      ultimoElementoEnfocado.focus();
    }
  }

  if (btnCerrarModal) {
    btnCerrarModal.addEventListener('click', cerrarModalDetalles);
  }

  if (modalDetalles) {
    modalDetalles.addEventListener('click', (e) => {
      if (e.target === modalDetalles) {
        cerrarModalDetalles();
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (
      e.key === 'Escape' &&
      modalDetalles &&
      modalDetalles.classList.contains('abierto')
    ) {
      cerrarModalDetalles();
    }
  });

  // ==========================================================================
  // 9. BOTÓN CONSULTAR Y REDIRECCIÓN A COTIZACIÓN
  // ==========================================================================
  function mostrarToast(mensaje) {
    if (!toastNotificacion || !toastMensaje) return;

    toastMensaje.textContent = mensaje;
    toastNotificacion.classList.add('activo');

    setTimeout(() => {
      toastNotificacion.classList.remove('activo');
    }, 3800);
  }

  function seleccionarProductoParaCotizar(nombreProducto) {
    mostrarToast(`Seleccionado: ${nombreProducto}`);

    setTimeout(() => {
      window.location.href =
        RUTA_COTIZACION + '?producto=' + encodeURIComponent(nombreProducto);
    }, 700);
  }

  // ==========================================================================
  // 10. EVENTOS DEL BUSCADOR EN TIEMPO REAL
  // ==========================================================================
  if (buscadorInput) {
    buscadorInput.addEventListener('input', (e) => {
      estado.terminoBusqueda = e.target.value;
      estado.productosVisibles = 8;

      if (btnLimpiarBusqueda) {
        btnLimpiarBusqueda.classList.toggle(
          'visible',
          estado.terminoBusqueda.trim().length > 0
        );
      }

      renderizarCatalogo();
    });
  }

  if (btnLimpiarBusqueda) {
    btnLimpiarBusqueda.addEventListener('click', () => {
      if (buscadorInput) {
        buscadorInput.value = '';
        buscadorInput.focus();
      }

      estado.terminoBusqueda = '';
      estado.productosVisibles = 8;
      btnLimpiarBusqueda.classList.remove('visible');
      renderizarCatalogo();
    });
  }

  sugerenciasBusqueda.forEach(chip => {
    chip.addEventListener('click', () => {
      const termino = chip.getAttribute('data-termino');

      if (!buscadorInput || !termino) return;

      buscadorInput.value = termino;
      estado.terminoBusqueda = termino;
      estado.productosVisibles = 8;

      if (btnLimpiarBusqueda) {
        btnLimpiarBusqueda.classList.add('visible');
      }

      renderizarCatalogo();
      buscadorInput.focus();
    });
  });

  // ==========================================================================
  // 11. SELECTOR DE ORDENAMIENTO
  // ==========================================================================
  if (selectOrden) {
    selectOrden.addEventListener('change', (e) => {
      estado.ordenamiento = e.target.value;
      estado.productosVisibles = 8;
      renderizarCatalogo();
    });
  }

  // ==========================================================================
  // 12. BOTÓN CARGAR MÁS
  // ==========================================================================
  if (btnCargarMas) {
    btnCargarMas.addEventListener('click', () => {
      estado.productosVisibles += estado.pasoPaginacion;
      renderizarCatalogo();
    });
  }

  // ==========================================================================
  // 13. RESTABLECER FILTROS
  // ==========================================================================
  if (btnResetFiltros) {
    btnResetFiltros.addEventListener('click', () => {
      estado.categoriaActiva = 'Todos los productos';
      estado.terminoBusqueda = '';
      estado.ordenamiento = 'predeterminado';
      estado.productosVisibles = 8;

      if (buscadorInput) buscadorInput.value = '';
      if (btnLimpiarBusqueda) {
        btnLimpiarBusqueda.classList.remove('visible');
      }
      if (selectOrden) selectOrden.value = 'predeterminado';

      actualizarBotonesCategorias();
      renderizarCatalogo();

      if (buscadorInput) buscadorInput.focus();
    });
  }

  // ==========================================================================
  // 14. NAVEGACIÓN MÓVIL Y SCROLL DEL ENCABEZADO
  // ==========================================================================
  function alternarMenuMovil() {
    if (!menuMovilDrawer) return;

    const estaAbierto = menuMovilDrawer.classList.contains('abierto');

    if (estaAbierto) {
      cerrarMenuMovil();
    } else {
      abrirMenuMovil();
    }
  }

  function abrirMenuMovil() {
    if (menuMovilDrawer) {
      menuMovilDrawer.classList.add('abierto');
    }

    if (backdropMenu) {
      backdropMenu.classList.add('activo');
    }

    if (btnHamburguesa) {
      btnHamburguesa.classList.add('activo');
      btnHamburguesa.setAttribute('aria-expanded', 'true');
    }

    document.body.style.overflow = 'hidden';
  }

  function cerrarMenuMovil() {
    if (menuMovilDrawer) {
      menuMovilDrawer.classList.remove('abierto');
    }

    if (backdropMenu) {
      backdropMenu.classList.remove('activo');
    }

    if (btnHamburguesa) {
      btnHamburguesa.classList.remove('activo');
      btnHamburguesa.setAttribute('aria-expanded', 'false');
    }

    document.body.style.overflow = '';
  }

  if (btnHamburguesa) {
    btnHamburguesa.addEventListener('click', alternarMenuMovil);
  }

  if (backdropMenu) {
    backdropMenu.addEventListener('click', cerrarMenuMovil);
  }

  enlacesMenu.forEach(enlace => {
    enlace.addEventListener('click', cerrarMenuMovil);
  });

  // ==========================================================================
  // 15. SCROLL DEL HEADER Y BOTÓN VOLVER ARRIBA
  // ==========================================================================
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;

    if (cabecera) {
      cabecera.classList.toggle('scroll-activo', scrollPos > 30);
    }

    if (btnVolverArriba) {
      btnVolverArriba.classList.toggle('visible', scrollPos > 400);
    }
  }, { passive: true });

  if (btnVolverArriba) {
    btnVolverArriba.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
    // ==========================================================================
  // 16. INTERSECTION OBSERVER PARA ANIMACIONES
  // ==========================================================================
  function iniciarObservadorAnimaciones() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.revelar-elemento').forEach(elem => {
        elem.classList.add('revelado');
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revelado');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.revelar-elemento:not(.revelado)').forEach(elem => {
      observer.observe(elem);
    });
  }

  // ========================================================================
  // 16.1 SERVICIOS: FILTROS, CONTADOR Y DESPLIEGUE DE DETALLES
  // ========================================================================
  function iniciarServicios() {
    const lista = document.getElementById('svcList');
    if (!lista) return;

    const servicios = [
      { categoria: 'diseno', nombre: 'Diseño gráfico publicitario', resumen: 'Creatividad visual para comunicar, posicionar y fortalecer tu marca.', detalle: 'Diseñamos logotipos, identidad visual, piezas publicitarias, afiches, volantes, invitaciones y material institucional, cuidando la composición, tipografía y color.' },
      { categoria: 'diseno', nombre: 'Diagramación y diseño editorial', resumen: 'Diseño ordenado y profesional para documentos y publicaciones.', detalle: 'Diagramamos revistas, catálogos, trípticos, dípticos, folletos, menús y documentos institucionales, preparados para una impresión clara y consistente.' },
      { categoria: 'impresion', nombre: 'Gigantografías y banners', resumen: 'Impresión de gran formato para publicidad y eventos.', detalle: 'Producimos banners, gigantografías, lonas, paneles y piezas de gran formato en medidas personalizadas para interiores y exteriores.' },
      { categoria: 'impresion', nombre: 'Impresión digital y offset', resumen: 'Soluciones de impresión para pequeños y grandes tirajes.', detalle: 'Imprimimos tarjetas, volantes, afiches, papelería comercial, formatos y materiales promocionales con atención al color, soporte y acabado.' },
      { categoria: 'impresion', nombre: 'Papelería comercial e institucional', resumen: 'Material impreso para empresas, negocios e instituciones.', detalle: 'Elaboramos hojas membretadas, sobres, tarjetas de presentación, folders, recibos, talonarios, formularios y otros materiales personalizados.' },
      { categoria: 'acabados', nombre: 'Acabados y post-prensa', resumen: 'Detalles finales que mejoran la presentación y durabilidad.', detalle: 'Realizamos guillotinado, refilado, doblado, plegado, plastificado, anillado, compaginado y acabados según las características de cada proyecto.' },
      { categoria: 'acabados', nombre: 'Corte, armado y encuadernación', resumen: 'Terminaciones cuidadas para piezas listas para entregar.', detalle: 'Preparamos piezas impresas mediante corte, armado, perforado, encuadernación y revisión final de presentación.' },
      { categoria: 'personalizacion', nombre: 'Productos personalizados', resumen: 'Piezas gráficas adaptadas a cada ocasión y necesidad.', detalle: 'Personalizamos invitaciones, etiquetas, stickers, calendarios, recuerdos, señalética y artículos promocionales con diseños a medida.' },
      { categoria: 'personalizacion', nombre: 'Asesoría y atención de proyectos', resumen: 'Acompañamiento para elegir formato, material y acabado.', detalle: 'Te orientamos para definir medidas, tipo de papel o soporte, cantidad, resolución de imágenes y acabados de acuerdo con el objetivo de tu trabajo.' }
    ];

    const filtros = Array.from(document.querySelectorAll('#filtersTrack [data-filter]'));
    const contador = document.getElementById('svcCount');
    const tinta = document.getElementById('filterInk');
    let filtroActivo = 'todos';

    function dibujar() {
      const visibles = servicios.filter(s => filtroActivo === 'todos' || s.categoria === filtroActivo);

      lista.innerHTML = visibles.map((s, i) => `
        <li class="svc-item rv is-visible" style="--svc-index:${i}">
          <article class="svc-card">
            <button class="svc-toggle" type="button" aria-expanded="false">
              <span class="svc-number">${String(i + 1).padStart(2, '0')}</span>
              <span class="svc-copy"><strong>${s.nombre}</strong><span>${s.resumen}</span></span>
              <span class="svc-plus" aria-hidden="true">+</span>
            </button>
            <div class="svc-detail" hidden><p>${s.detalle}</p><a href="contacto/contacto.html">Solicitar información <span aria-hidden="true">→</span></a></div>
          </article>
        </li>`).join('');

      if (contador) contador.textContent = `Mostrando ${visibles.length} ${visibles.length === 1 ? 'servicio' : 'servicios'}`;

      filtros.forEach(b => {
        const key = b.dataset.filter;
        const n = key === 'todos' ? servicios.length : servicios.filter(s => s.categoria === key).length;
        const badge = b.querySelector('[data-count]');
        if (badge) badge.textContent = n;
      });

      if (tinta) tinta.style.display = 'none';
    }

    filtros.forEach(b => b.addEventListener('click', () => {
      filtroActivo = b.dataset.filter || 'todos';

      filtros.forEach(btn => {
        const active = btn === b;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      dibujar();
    }));

    lista.addEventListener('click', e => {
      const btn = e.target.closest('.svc-toggle');
      if (!btn) return;

      const panel = btn.nextElementSibling;
      const abierto = btn.getAttribute('aria-expanded') === 'true';

      btn.setAttribute('aria-expanded', String(!abierto));
      panel.hidden = abierto;
      btn.querySelector('.svc-plus').textContent = abierto ? '+' : '−';
      btn.closest('.svc-card').classList.toggle('is-open', !abierto);
    });

    dibujar();
  }

  function iniciarRevealNuevo() {
    const elementos = document.querySelectorAll('.rv');
    if (!elementos.length) return;

    if (!('IntersectionObserver' in window)) {
      elementos.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    elementos.forEach(el => observer.observe(el));
  }

  // ==========================================================================
  // 17. INICIALIZACIÓN GENERAL
  // ==========================================================================
  renderizarBotonesCategorias();
  renderizarCatalogo();
  iniciarObservadorAnimaciones();
  iniciarServicios();
  iniciarRevealNuevo();

});

// ============================================================================
// 18. EFECTO 3D DE BOTONES
// ============================================================================
(function () {
  if (typeof window.matchMedia !== 'function') return;

  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(hover: hover)').matches
  ) {
    return;
  }

  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('mousemove', function (e) {
      var r = btn.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      btn.style.transform =
        'perspective(600px) rotateX(' + (-y * 8) + 'deg) rotateY(' + (x * 8) + 'deg) translateY(-3px)';
    });
    btn.addEventListener('mouseleave', function () {
      btn.style.transform = '';
    });
  });
})();

// ============================================================================
// 19. IMÁGENES FALTANTES: muestra el recuadro de reemplazo en vez de la imagen rota
// ============================================================================
(function () {
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    function marcar() { img.classList.add('sin-imagen'); }
    img.addEventListener('error', marcar);
    if (img.complete && img.naturalWidth === 0) marcar();
  });
})();
