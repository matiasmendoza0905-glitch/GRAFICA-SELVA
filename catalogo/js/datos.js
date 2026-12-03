(function () {
"use strict";
/* ============================================================
   CATÁLOGO ACTIVO — Industria Gráfica Selva S.A.C.
   Equivalente funcional de catalogo.js (fuente principal de las
   fichas individuales). Identificadores slug reales.

   REGLA DE CLASIFICACIÓN APLICADA:
   · PDF «Tarjeta volante»  -> 4 productos independientes
     (tarjetas, volantes, tripticos, programas).
     Los acabados de tarjetas SON VARIANTES de un mismo producto.
   · PDF «Módulos y Parantes» -> 7 productos independientes
     (3 módulos + 4 parantes/displays). No se agrupan entre sí.
   · Los identificadores numéricos 1-17 pertenecen a script.js y
     NO se mezclan con esta base de datos.
   ============================================================ */
const WHATSAPP_NUMERO = "51950433413";
const TELEFONO_MOSTRAR = "950 433 413";
const RUC = "20600093089";
const SUCURSALES = [
    { ciudad: "Tarapoto", detalle: "Sede principal · San Martín" },
    { ciudad: "Yurimaguas", detalle: "Atención comercial" },
    { ciudad: "Juanjuí", detalle: "Atención comercial" },
];
/* Fábrica equivalente a P(id, nombre, cat, desc, tags, car, extra) */
function P(id, nombre, cat, desc, tags, car, extra = {}) {
    return {
        id,
        nombre,
        cat,
        desc,
        tags,
        car,
        fuente: "Catálogo activo",
        imgs: [],
        ...extra,
    };
}
const px = (u) => u;
/* Fotografías reales asociadas a cada producto.
   Ninguna imagen se comparte entre productos de distinto origen. */
const IMG = window.IMG_CATALOGO || {};
if (!window.IMG_CATALOGO) console.error("Falta el bloque <script> con window.IMG_CATALOGO antes de datos.js");
const IMAGENES_PRENSA = IMG.prensa;
const CATEGORIAS = [
    "Papelería corporativa",
    "Publicidad impresa",
    "Gran formato",
    "Módulos publicitarios",
    "Parantes y displays",
    "Papelería comercial",
    "Detalles personalizados",
    "Trofeos",
    "Llaveros",
];
/* ---------------- PDF «TARJETA VOLANTE» ----------------
   Cuatro productos independientes extraídos del mismo documento. */
const tarjetas = P("tarjetas", "Tarjetas de presentación", "Papelería corporativa", "Tarjetas corporativas y personales con acabados de alta definición en cartulina couché de 350 gr.", ["tarjetas", "presentación", "business cards", "couché", "350 gr", "acabados", "hot stamping", "repujado", "troquelado", "laminado"], [
    ["Material", "Cartulina couché"],
    ["Gramaje", "350 gr"],
    ["Presentación", "Millar"],
    ["Acabado", "Según variante seleccionada"],
    ["Variantes disponibles", "6 acabados"],
], {
    personalizable: true,
    destacado: true,
    unidad: "Millar",
    fuente: "PDF «Tarjeta volante» · Producto 1 de 4",
    imgs: IMG.tarjetas,
    info: "Precio publicado por millar. El valor se actualiza automáticamente al elegir el acabado. Los acabados especiales se cotizan según el arte final.",
    rasgos: [
        "Cartulina couché de 350 gr",
        "Impresión de alta definición",
        "Seis acabados disponibles",
        "Arte revisado antes de imprimir",
        "Precio publicado por millar",
    ],
    variantes: [
        {
            id: "brillo-mate",
            corto: "Brillo y mate",
            precio: 100,
            dias: "2 a 3 días",
            papel: "Cartulina couché 350 gr",
            acab: "Barniz brillo o mate",
            desc: "Acabado estándar de alta definición con barniz brillante o mate a elección.",
            n: 1000,
            img: IMG.tarjetas[0],
        },
        {
            id: "sectorizado",
            corto: "Sectorizado",
            precio: 190,
            dias: null,
            papel: "Cartulina couché 350 gr",
            acab: "Barniz sectorizado",
            desc: "Barniz aplicado únicamente en zonas del diseño para generar contraste y relieve visual.",
            n: 1000,
            img: IMG.tarjetas[3],
        },
        {
            id: "laminado",
            corto: "Laminado",
            precio: 290,
            dias: null,
            papel: "Cartulina couché 350 gr",
            acab: "Laminado mate, brillo o soft touch",
            desc: "Película laminada sobre la tarjeta: mayor durabilidad y tacto premium.",
            n: 1000,
            img: IMG.tarjetas[5],
        },
        {
            id: "troquelado",
            corto: "Troquelado",
            precio: 175,
            dias: "2 a 4 días",
            papel: "Cartulina couché 350 gr",
            acab: "Troquelado a medida",
            desc: "Corte especial en esquinas, formas o siluetas propias del diseño.",
            n: 1000,
            img: IMG.tarjetas[4],
        },
        {
            id: "hot-stamping",
            corto: "Hot Stamping",
            precio: 290,
            dias: null,
            papel: "Cartulina couché 350 gr",
            acab: "Foil metálico por calor",
            desc: "Aplicación de foil metálico para logotipos y detalles de alto impacto.",
            n: 1000,
            img: IMG.tarjetas[1],
        },
        {
            id: "repujado",
            corto: "Repujado",
            precio: 290,
            dias: null,
            papel: "Cartulina couché 350 gr",
            acab: "Relieve en seco",
            desc: "Relieve sin tinta que da volumen al logotipo o a los elementos principales.",
            n: 1000,
            img: IMG.tarjetas[2],
        },
    ],
});
const volantes = P("volantes", "Volantes publicitarios", "Publicidad impresa", "Volantes impresos a todo color para campañas de difusión masiva, promociones y activaciones en punto de venta.", ["volantes", "flyers", "publicidad", "campañas", "difusión", "todo color"], [
    ["Producto", "Volantes publicitarios"],
    ["Impresión", "Todo color"],
    ["Uso", "Campañas y difusión masiva"],
    ["Gramaje", "Según cotización"],
    ["Medida", "Según cotización"],
], {
    precio: 150.00,
    personalizable: true,
    fuente: "PDF «Tarjeta volante» · Producto 2 de 4",
    imgs: IMG.volantes,
    info: "Producto independiente del PDF «Tarjeta volante». Los tamaños, gramajes y tirajes se confirman al cotizar según la campaña.",
    rasgos: [
        "Impresión a todo color",
        "Ideal para campañas de alto volumen",
        "Diseño personalizado por campaña",
        "Coordinación de entrega en sucursales",
    ],
});
const tripticos = P("tripticos", "Trípticos", "Publicidad impresa", "Trípticos de tres cuerpos con plegado preciso, ideales para presentar servicios, menús, rutas y portafolios.", ["trípticos", "tripticos", "plegado", "folleto", "tres cuerpos", "servicios"], [
    ["Producto", "Tríptico de tres cuerpos"],
    ["Plegado", "Tres cuerpos"],
    ["Impresión", "Todo color"],
    ["Gramaje", "Según cotización"],
], {
    precio: 230.00,
    personalizable: true,
    fuente: "PDF «Tarjeta volante» · Producto 3 de 4",
    imgs: IMG.tripticos,
    info: "Producto independiente del PDF «Tarjeta volante», con especificaciones propias y fotografías exclusivas.",
    rasgos: [
        "Tres cuerpos con plegado parejo",
        "Impresión por ambas caras",
        "Diseño editorial personalizado",
        "Presentación profesional de servicios",
    ],
});
const programas = P("programas", "Programas", "Publicidad impresa", "Programas impresos para eventos, ceremonias, actividades institucionales y celebraciones, con diagramación a medida.", ["programas", "eventos", "ceremonias", "institucional", "diagramación"], [
    ["Producto", "Programas para eventos"],
    ["Uso", "Eventos y ceremonias"],
    ["Impresión", "Todo color"],
    ["Formato", "Según cotización"],
], {
    precio: 890.00,
    personalizable: true,
    fuente: "PDF «Tarjeta volante» · Producto 4 de 4",
    imgs: IMG.programas,
    info: "Producto independiente del PDF «Tarjeta volante». El formato y la cantidad se definen según el evento.",
    rasgos: [
        "Diagramación según el evento",
        "Impresión de alta definición",
        "Tirajes cortos y largos",
        "Coordinación con fecha del evento",
    ],
});
/* ---------------- Catálogo activo (papelería e impresa) ---------------- */
const membretes = P("membretes", "Membretes institucionales", "Papelería corporativa", "Hojas membretadas con la identidad de tu empresa para documentos oficiales, cotizaciones y correspondencia.", ["membretes", "hojas", "institucional", "papelería", "correspondencia", "documentos"], [
    ["Producto", "Hojas membretadas"],
    ["Uso", "Documentación institucional"],
    ["Impresión", "Todo color"],
    ["Formato", "Según cotización"],
], {
    precio: 220.00,
    personalizable: true,
    imgs: IMG.membretes,
    info: "Se imprimen con el logotipo, datos legales y pie institucional de la empresa.",
    rasgos: [
        "Identidad corporativa aplicada",
        "Documentos formales y cotizaciones",
        "Impresión nítida de logotipos",
        "Tirajes según necesidad",
    ],
});
const comprobantes = P("comprobantes", "Comprobantes de pago", "Papelería corporativa", "Comprobantes y formularios continuos con numeración y copias, listos para la operación diaria del negocio.", ["comprobantes", "boletas", "facturas", "numeración", "copias", "formularios"], [
    ["Producto", "Comprobantes de pago"],
    ["Numeración", "Correlativa"],
    ["Copias", "Según cotización"],
    ["Formato", "Según cotización"],
], {
    precio: null,
    personalizable: true,
    imgs: IMG.comprobantes,
    info: "Incluyen datos del emisor, numeración correlativa y distribución en copias.",
    rasgos: [
        "Numeración correlativa",
        "Distribución en copias",
        "Datos legales del emisor",
        "Uso diario en caja y ventas",
    ],
});
const folders = P("folders", "Folders corporativos", "Papelería corporativa", "Folders y porta documentos impresos con la marca, pensados para entregas comerciales y presentaciones.", ["folders", "carpetas", "porta documentos", "corporativo", "presentaciones"], [
    ["Producto", "Folders corporativos"],
    ["Uso", "Entregas comerciales"],
    ["Impresión", "Todo color"],
    ["Formato", "Según cotización"],
], {
    precio: null,
    personalizable: true,
    imgs: IMG.folders,
    info: "Pueden incluir bolsillo interior, ranura para tarjeta y datos de contacto.",
    rasgos: [
        "Bolsillo interior disponible",
        "Ranura para tarjeta de presentación",
        "Refuerzo estructural",
        "Acabado acorde a la marca",
    ],
});
const sellos = P("sellos", "Sellos", "Papelería corporativa", "Sellos automáticos y de madera con la información oficial de tu empresa para validación de documentos.", ["sellos", "automáticos", "madera", "firma", "documentos", "oficina"], [
    ["Producto", "Sellos empresariales"],
    ["Tipo", "Automático o de madera"],
    ["Uso", "Validación de documentos"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    personalizable: true,
    imgs: IMG.sellos,
    info: "El contenido del sello (nombre, RUC, cargo) se define al momento del pedido.",
    rasgos: [
        "Automáticos y de madera",
        "Impresión nítida del contenido",
        "Recambio de tinta disponible",
        "Contenido personalizado",
    ],
});
const stickers = P("stickers", "Stickers y etiquetas", "Publicidad impresa", "Stickers y etiquetas en vinil con corte a medida para productos, packaging, laptops y señalización.", ["stickers", "etiquetas", "vinil", "corte", "packaging", "calcomanías"], [
    ["Producto", "Stickers y etiquetas"],
    ["Material", "Vinil"],
    ["Corte", "A medida"],
    ["Medida", "Según cotización"],
], {
    precio: 45.00,
    personalizable: true,
    imgs: IMG.stickers,
    info: "Disponibles en planchas o unidades troqueladas, con acabado brillante o mate.",
    rasgos: [
        "Vinil resistente",
        "Corte a medida",
        "Acabado brillante o mate",
        "Aplicación en productos y superficies",
    ],
});
const banners = P("banners", "Banners", "Gran formato", "Banners impresos en gran formato con estructura o bastidor, para ferias, fachadas, eventos y campañas en vía pública.", ["banners", "gran formato", "ferias", "eventos", "bastidor", "lona"], [
    ["Producto", "Banners de gran formato"],
    ["Impresión", "Gran formato"],
    ["Uso", "Ferias, fachadas y eventos"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    destacado: true,
    personalizable: true,
    imgs: IMG.banners,
    info: "Se entregan con acabado de refuerzo y sistema de sujeción según el lugar de instalación.",
    rasgos: [
        "Impresión de gran formato",
        "Refuerzo de bordes y ojales",
        "Apto para interior y exterior",
        "Instalación coordinada",
    ],
});
/* ---------------- PDF «MÓDULOS Y PARANTES» ----------------
   3 módulos + 4 parantes/displays = 7 productos independientes. */
const moduloPublicitario = P("modulo-publicitario", "Módulo publicitario", "Módulos publicitarios", "Módulo publicitario de estructura lineal para ferias, activaciones y puntos de atención con gráfica personalizada.", ["módulo", "modulo", "publicitario", "ferias", "stand", "activaciones"], [
    ["Producto", "Módulo publicitario"],
    ["Estructura", "Módulo lineal"],
    ["Gráfica", "Personalizada"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    destacado: true,
    personalizable: true,
    fuente: "PDF «Módulos y Parantes» · Módulo 1 de 3",
    imgs: IMG.moduloPublicitario,
    info: "Producto independiente dentro del grupo de MÓDULOS. No se comercializa como variante del parante publicitario.",
    rasgos: [
        "Estructura lineal para feria",
        "Gráfica impresa a medida",
        "Montaje y desmontaje rápido",
        "Reutilizable con cambio de gráfica",
    ],
});
const parantePublicitario = P("parante-publicitario", "Parante publicitario", "Parantes y displays", "Parante publicitario de piso con gráfica impresa, para señalización, promociones y guía de clientes en interiores.", ["parante", "publicitario", "piso", "señalización", "display", "promociones"], [
    ["Producto", "Parante publicitario"],
    ["Tipo", "Parante de piso"],
    ["Gráfica", "Personalizada"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    destacado: true,
    personalizable: true,
    fuente: "PDF «Módulos y Parantes» · Parante 1 de 4",
    imgs: IMG.parantePublicitario,
    info: "Producto independiente dentro del grupo PARANTES Y DISPLAYS. No debe confundirse con los módulos.",
    rasgos: [
        "Soporte de piso estable",
        "Gráfica intercambiable",
        "Ideal para señalización interna",
        "Liviano y reubicable",
    ],
});
const rollScreen = P("roll-screen", "Roll Screen", "Parantes y displays", "Sistema retráctil Roll Screen con gráfica enrollable, base metálica y bolso de transporte para activaciones móviles.", ["roll screen", "retráctil", "roller", "display", "ferias", "portátil"], [
    ["Producto", "Roll Screen"],
    ["Tipo", "Retráctil con base"],
    ["Gráfica", "Enrollable personalizada"],
    ["Medida", "Según cotización"],
], {
    precio: 165.00,
    destacado: true,
    personalizable: true,
    fuente: "PDF «Módulos y Parantes» · Parante 2 de 4",
    imgs: IMG.rollScreen,
    info: "Producto independiente del Roll Screen Extra: se comercializan como dos referencias distintas.",
    rasgos: [
        "Gráfica enrollable de montaje rápido",
        "Base metálica de apoyo",
        "Transporte sencillo",
        "Cambio de gráfica sin cambiar estructura",
    ],
});
const cartasMenu = P("cartas-menu", "Cartas de menú", "Papelería comercial", "Cartas gastronómicas personalizadas e impresas a todo color, con acabado enmicado brillante. Ideales para restaurantes, cevicherías y negocios gastronómicos que buscan presentar sus platos, especialidades y precios de manera atractiva y profesional.", ["cartas", "cartas de menú", "menú", "menus", "cartas gastronómicas", "enmicado", "laminado", "restaurantes", "cevicherías", "cafeterías", "impresión gastronómica"], [
    ["Producto", "Cartas de menú"],
    ["Uso", "Restaurantes, cevicherías, cafeterías y establecimientos gastronómicos"],
    ["Impresión", "Impresión digital a todo color"],
    ["Formato", "Según diseño y cotización"],
], {
    precio: null,
    personalizable: true,
    imgs: IMG.cartasMenu,
    info: "Elaboradas con impresión de alta calidad y protección enmicada para brindar mayor durabilidad, facilitar la limpieza y proteger el diseño del uso diario.",
    rasgos: [
        "Acabado enmicado brillante",
        "Impresión a todo color",
        "Diseño personalizado",
        "Protección contra salpicaduras y manchas",
        "Presentación profesional y atractiva",
    ],
    adicional: "Acabado enmicado brillante que protege la impresión, mejora la presentación visual y facilita la limpieza. Las medidas y características se definen según los requerimientos del cliente.",
    mensajeWa: "Hola Industria Gráfica Selva, quiero solicitar una cotización para las Cartas de menú enmicadas. Me gustaría conocer las medidas, cantidades y acabados disponibles.",
});
const displaysMesa = P("displays-mesa-personalizados", "Displays de mesa personalizados", "Parantes y displays", "Displays de mesa personalizados, ideales para colocar sobre mostradores, mesas y espacios de atención al cliente. Permiten presentar códigos QR de TikTok, Yape, Plin, WiFi, redes sociales y otros medios de contacto, facilitando la interacción de los clientes con tu negocio.", ["displays de mesa", "display de mesa", "porta QR", "QR personalizado", "display de sobremesa", "TikTok", "Yape", "Plin", "WiFi", "redes sociales", "publicidad para negocios", "mostradores", "centros de mesa"], [
    ["Producto", "Displays de mesa personalizados"],
    ["Uso", "Mostradores, restaurantes, cafeterías, tiendas, recepciones y establecimientos comerciales"],
    ["Fabricación", "Según diseño y requerimiento del cliente"],
    ["Formato", "Diferentes formas y dimensiones según cotización"],
], {
    precio: null,
    personalizable: true,
    imgs: IMG.displaysMesa,
    info: "Una solución práctica y atractiva para mostrar información digital y promocionar tu negocio. Se personalizan según la identidad visual, las necesidades y las preferencias de cada cliente.",
    rasgos: [
        "Diseño personalizado con la identidad de tu negocio",
        "Espacio para colocar códigos QR",
        "Ideales para TikTok, Yape, Plin, WiFi y redes sociales",
        "Presentación física para mesas y mostradores",
        "Diferentes formas y dimensiones según requerimiento",
        "Acabados visuales profesionales",
        "Ideales para restaurantes, cafeterías, tiendas y otros establecimientos comerciales",
    ],
    adicional: "Displays diseñados para presentar información comercial, códigos QR y medios de contacto. Los materiales, dimensiones, colores y acabados se determinan según los requerimientos del cliente.",
    mensajeWa: "Hola, estoy interesado(a) en los Displays de mesa personalizados. Me gustaría recibir información sobre los modelos, materiales y precios.",
});
const detalleRecordatorio = P("detalle-recordatorio", "Detalle recordatorio", "Detalles personalizados", "Detalle recordatorio en madera con grabado y corte láser, personalizado con fotos, nombres y mensajes para fechas especiales como el Día del Padre, el Día de la Madre, aniversarios y cumpleaños.", ["detalle recordatorio", "detalles personalizados", "recuerdo", "regalo personalizado", "regalo", "día del padre", "día de la madre", "aniversario", "cumpleaños", "madera", "grabado láser", "corte láser", "marco de fotos", "placa", "souvenir"], [
    ["Producto", "Detalle recordatorio"],
    ["Estructura", "Placa de madera con base de soporte, en capas de madera clara y oscura"],
    ["Gráfica", "Personalizada: fotos, nombres y frases grabadas"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    destacado: true,
    personalizable: true,
    imgs: IMG.detalleRecordatorio,
    info: "Producto independiente dentro del grupo de DETALLES PERSONALIZADOS. El precio varía según el modelo, el tamaño y el nivel de personalización.",
    rasgos: [
        "Grabado y corte láser en madera",
        "Foto, nombre y mensaje personalizados",
        "Modelos para papá, mamá y más",
        "Listo para regalar y exhibir",
    ],
    adicional: "Modelo, tamaño, cantidad de fotos, texto y acabados se definen con tu pedido.",
    mensajeWa: "Hola Industria Gráfica Selva, quiero solicitar una cotización para un Detalle recordatorio personalizado. Me gustaría conocer los modelos, medidas y tiempos de entrega.",
});
const letrerosLuminosos = P("letreros-luminosos-3d", "Letreros luminosos 3D", "Gran formato", "Letreros luminosos con letras corpóreas en 3D, fabricados a medida para fachadas, locales comerciales, restaurantes, cafeterías, boticas y negocios en general. Combinan relieve e iluminación LED para dar presencia a tu marca de día y de noche.", ["letreros luminosos", "letrero luminoso", "letreros 3D", "letras 3D", "letras corpóreas", "letrero LED", "iluminación LED", "letrero para fachada", "fachada", "rótulo", "letrero para negocio", "letrero retroiluminado", "acrílico", "publicidad exterior", "señalización comercial"], [
    ["Producto", "Letreros luminosos 3D"],
    ["Estructura", "Letras corpóreas en relieve sobre panel o fondo a medida"],
    ["Iluminación", "LED frontal, lateral o retroiluminada según diseño"],
    ["Gráfica", "Personalizada con el logotipo y los colores de tu marca"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    destacado: true,
    personalizable: true,
    imgs: IMG.letrerosLuminosos,
    info: "Producto independiente dentro del grupo de LETREROS LUMINOSOS. El precio varía según el tamaño, los materiales, el tipo de iluminación y la instalación.",
    rasgos: [
        "Letras corpóreas con efecto 3D",
        "Iluminación LED de alta visibilidad",
        "Diseño con el logotipo y colores de tu marca",
        "Ideal para fachadas y locales comerciales",
        "Visibilidad de día y de noche",
    ],
    adicional: "Los materiales, dimensiones, tipo de iluminación, colores e instalación se definen según el diseño y el local de cada cliente.",
    mensajeWa: "Hola Industria Gráfica Selva, quiero solicitar una cotización para un Letrero luminoso 3D. Me gustaría conocer los modelos, medidas, materiales y tiempos de fabricación e instalación.",
});
const trofeos = P("trofeos", "Trofeos", "Trofeos", "Trofeos personalizados en acrílico con impresión UV a todo color, en MDF con corte y grabado láser, y con luces en acrílico grabado con láser sobre base LED RGB. Ideales para premiaciones deportivas, académicas y corporativas, concursos, regalos y reconocimientos especiales.", ["trofeos", "trofeo", "trofeo acrílico", "trofeo MDF", "trofeos con luces", "trofeo con luz", "acrílico", "impresión UV", "base MDF", "MDF", "madera", "grabado láser", "corte láser", "lámpara LED", "lámpara 3D", "luz RGB", "RGB", "control remoto", "premiación", "reconocimiento", "placa de reconocimiento", "campeonato", "torneo", "graduación", "premio", "copa", "pergamino", "regalo personalizado", "personalizado"], [
    ["Producto", "Trofeos personalizados"],
    ["Modelos", "Acrílico con impresión UV, MDF con corte y grabado láser, y acrílico grabado con luces"],
    ["Materiales", "Acrílico, MDF y base LED según el modelo"],
    ["Gráfica", "Personalizada con logo, nombre, fecha, mensaje y diseño"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    destacado: true,
    personalizable: true,
    imgs: IMG.trofeos,
    info: "Producto independiente dentro del grupo de TROFEOS. El precio varía según el modelo, el diseño, la cantidad y el nivel de personalización.",
    rasgos: [
        "Impresión UV a todo color con tu logo",
        "Corte y grabado láser en MDF",
        "Trofeos con luz RGB y control remoto",
        "Ideal para torneos, colegios y empresas",
    ],
    adicional: "El modelo, el texto, el logo, el año, el tipo de base, los colores y las medidas se definen con tu pedido.",
    mensajeWa: "Hola Industria Gráfica Selva, quiero cotizar Trofeos personalizados. Necesito información sobre modelos, diseños, cantidades y precios.",
});
const llaverosPersonalizados = P("llaveros-personalizados", "Llaveros personalizados", "Llaveros", "Llaveros personalizados con grabado láser o impresión a todo color: corazones para parejas con nombres y fecha, y llaveros con tu logo cortados a la silueta del diseño. Ideales como regalo, souvenir, recuerdo turístico o publicidad para tu negocio.", ["llaveros", "llavero", "llavero personalizado", "llavero de pareja", "llavero corazón", "corazón partido", "llavero con logo", "llavero publicitario", "souvenir", "recuerdo", "recuerdo turístico", "regalo personalizado", "aniversario", "san valentín", "MDF", "grabado láser", "corte contorno", "impresión UV"], [
    ["Producto", "Llaveros personalizados"],
    ["Material", "MDF o acrílico, según diseño"],
    ["Gráfica", "Grabado láser o impresión a todo color"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    destacado: true,
    personalizable: true,
    imgs: IMG.llaverosPersonalizados,
    info: "Producto independiente dentro del grupo de LLAVEROS. El precio varía según el modelo, la cantidad y el nivel de personalización.",
    rasgos: [
        "Nombres, fechas y logos personalizados",
        "Grabado láser o impresión a todo color",
        "Corte a la forma del diseño",
        "Con argolla y cadena para llavero",
    ],
    adicional: "El diseño, los textos, el tamaño y la cantidad se definen con tu pedido.",
    mensajeWa: "Hola Industria Gráfica Selva, quiero cotizar Llaveros personalizados. Necesito información sobre modelos, diseños, cantidades y precios.",
});
const diplomasMedallas = P("diplomas-medallas", "Diplomas y medallas", "Trofeos", "Diplomas y medallas personalizados para premiaciones, concursos, colegios, instituciones y empresas. Los diplomas se imprimen a todo color con tu escudo, nombres, fecha y firmas, en papel hilo, beige, blanco, opalina y otros acabados.", ["diplomas", "diploma", "diploma de honor", "medallas", "medalla", "reconocimiento", "premiación", "certificado", "papel hilo", "papel beige", "opalina", "colegio", "concurso", "personalizado"], [
    ["Producto", "Diplomas y medallas"],
    ["Papeles", "Hilo, beige, blanco, opalina y otros"],
    ["Gráfica", "Personalizada con escudo, nombres, fecha y firmas"],
    ["Medida", "Según cotización"],
], {
    precio: null,
    personalizable: true,
    imgs: IMG.diplomasMedallas,
    info: "Producto independiente dentro del grupo de TROFEOS. El precio varía según el tipo de papel, la cantidad y el diseño.",
    rasgos: [
        "Diplomas impresos a todo color",
        "Papel hilo, beige, blanco, opalina y más",
        "Escudo, nombres y fechas personalizados",
        "Medallas personalizadas para premiaciones",
    ],
    adicional: "El tipo de papel, el diseño, los textos y las medidas se definen con tu pedido.",
    mensajeWa: "Hola Industria Gráfica Selva, quiero cotizar Diplomas y medallas personalizados. Necesito información sobre tipos de papel, diseños, cantidades y precios.",
});
const calendariosSuperAnual = P("calendarios-super-anual", "Calendarios Super Anual", "Publicidad impresa", "Calendarios de pared anuales con imagen a todo color y un espacio inferior para tu publicidad. Disponibles en dos formatos, con 80 imágenes a elegir por modelo, impresos en Foldcote C12 con acabado UV.", ["calendarios", "calendario", "calendario de pared", "calendario anual", "super anual", "calendario publicitario", "calendario personalizado", "foldcote", "acabado UV", "publicidad", "regalo para clientes", "año nuevo"], [
    ["Producto", "Calendarios Super Anual"],
    ["Material", "Foldcote C12 con acabado UV"],
    ["Formatos", "Super Anual 15: 34 × 50 cm. Super Anual 20: 49 × 70 cm"],
    ["Publicidad", "Espacio inferior de 34 × 13.5 cm o 49 × 18.5 cm según formato"],
    ["Imágenes", "80 imágenes a elegir por modelo"],
], {
    precio: null,
    destacado: true,
    personalizable: true,
    imgs: IMG.calendarios,
    info: "Producto independiente dentro del grupo de PUBLICIDAD IMPRESA. El precio varía según el formato, la cantidad y el diseño.",
    rasgos: [
        "Dos formatos: Super Anual 15 y Super Anual 20",
        "Foldcote C12 con acabado UV",
        "80 imágenes a elegir por modelo",
        "Espacio inferior para tu publicidad",
    ],
    adicional: "El formato, la imagen, el diseño de tu publicidad y la cantidad se definen con tu pedido.",
    mensajeWa: "Hola Industria Gráfica Selva, quiero cotizar Calendarios Super Anual. Me interesa el formato Super Anual 15 / Super Anual 20 y necesito información sobre imágenes, cantidades y precios.",
});
const PRODUCTOS = [
    tarjetas,
    volantes,
    tripticos,
    programas,
    membretes,
    comprobantes,
    folders,
    sellos,
    stickers,
    banners,
    moduloPublicitario,
    parantePublicitario,
    rollScreen,
    cartasMenu,
    displaysMesa,
    detalleRecordatorio,
    letrerosLuminosos,
    trofeos,
    llaverosPersonalizados,
    diplomasMedallas,
    calendariosSuperAnual,
];
/* ---------------- Utilidades compartidas ---------------- */
function normalizar(texto) {
    return texto
        .toString()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}
function buscarProducto(id) {
    const objetivo = normalizar(id);
    return PRODUCTOS.find((p) => normalizar(p.id) === objetivo);
}
function productosPorCategoria(cat) {
    return PRODUCTOS.filter((p) => p.cat === cat);
}
function contarPorCategoria() {
    const conteo = {};
    PRODUCTOS.forEach((p) => {
        conteo[p.cat] = (conteo[p.cat] || 0) + 1;
    });
    return conteo;
}
/** Precio mínimo publicado del producto (null si no hay precio). */
function precioDesde(p) {
    const valores = [];
    if (typeof p.precio === "number")
        valores.push(p.precio);
    p.variantes?.forEach((v) => {
        if (typeof v.precio === "number")
            valores.push(v.precio);
    });
    return valores.length ? Math.min(...valores) : null;
}
function formatearPrecio(valor) {
    if (valor === null || Number.isNaN(valor))
        return "Solicitar cotización";
    return `S/ ${valor.toFixed(2)}`;
}
function mensajeWhatsApp(texto) {
    return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}

window.CATALOGO = {
  WHATSAPP_NUMERO: WHATSAPP_NUMERO, TELEFONO_MOSTRAR: TELEFONO_MOSTRAR, RUC: RUC, SUCURSALES: SUCURSALES,
  CATEGORIAS: CATEGORIAS, PRODUCTOS: PRODUCTOS, normalizar: normalizar, buscarProducto: buscarProducto,
  contarPorCategoria: contarPorCategoria, precioDesde: precioDesde, formatearPrecio: formatearPrecio,
  mensajeWhatsApp: mensajeWhatsApp
};
})();
