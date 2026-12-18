/* ==========================================================================
   VÉRTICE STREETWEAR — ARCHIVE DATA & TECHNICAL SPECIFICATIONS
   Acarigua-Araure, Portuguesa, Venezuela // 10.5562° N, 69.2135° W
   ========================================================================== */

window.VERTICE_CONFIG = {
  brandName: "VÉRTICE STREETWEAR",
  series: "SERIES 01",
  location: "Acarigua-Araure, Portuguesa, Venezuela",
  shortLocation: "ACARIGUA-ARAURE",
  coordinates: "10.5562° N, 69.2135° W",
  whatsappNumber: "584125550199",
  instagramHandle: "@vertice.streetwear",
  hours: "Lun — Sáb // 10:00 AM – 07:30 PM",
  shippingMethods: [
    {
      id: "delivery-local",
      label: "Delivery Express Acarigua-Araure",
      detail: "Entrega el mismo día con guante blanco • Gratis",
      cost: 0
    },
    {
      id: "national-courier",
      label: "Envío Nacional Asegurado (Zoom / MRW)",
      detail: "Doble caja Collector Box • Seguro 100% incluido",
      cost: 0
    }
  ],
  sizeChart: {
    38: { eur: 38, us: "6", cm: "24.0" },
    39: { eur: 39, us: "6.5", cm: "24.5" },
    40: { eur: 40, us: "7.5", cm: "25.5" },
    41: { eur: 41, us: "8", cm: "26.0" },
    42: { eur: 42, us: "9", cm: "27.0" },
    43: { eur: 43, us: "10", cm: "27.5" },
    44: { eur: 44, us: "11", cm: "28.0" }
  }
};

/* Plantillas geométricas de vectores para el Blueprint según altura de silueta */
const SILHOUETTE_ANCHORS = {
  terrace: [
    { dotX: 145, dotY: 326, elbowX: 112, elbowY: 268, endX: 84, align: "left" },
    { dotX: 308, dotY: 215, elbowX: 282, elbowY: 188, endX: 256, align: "right" },
    { dotX: 404, dotY: 248, elbowX: 438, elbowY: 214, endX: 462, align: "left-out" },
    { dotX: 390, dotY: 416, elbowX: 418, elbowY: 446, endX: 442, align: "left-out" }
  ],
  high: [
    { dotX: 425, dotY: 332, elbowX: 454, elbowY: 284, endX: 472, align: "left-out" },
    { dotX: 236, dotY: 218, elbowX: 196, elbowY: 184, endX: 168, align: "right" },
    { dotX: 310, dotY: 314, elbowX: 248, elbowY: 258, endX: 212, align: "right" },
    { dotX: 342, dotY: 444, elbowX: 382, elbowY: 472, endX: 416, align: "left-out" }
  ],
  runner: [
    { dotX: 162, dotY: 320, elbowX: 126, elbowY: 262, endX: 94, align: "left" },
    { dotX: 316, dotY: 222, elbowX: 284, elbowY: 186, endX: 254, align: "right" },
    { dotX: 430, dotY: 274, elbowX: 458, elbowY: 224, endX: 476, align: "left-out" },
    { dotX: 386, dotY: 422, elbowX: 418, elbowY: 454, endX: 444, align: "left-out" }
  ],
  chunky: [
    { dotX: 156, dotY: 324, elbowX: 118, elbowY: 266, endX: 90, align: "left" },
    { dotX: 314, dotY: 214, elbowX: 282, elbowY: 182, endX: 252, align: "right" },
    { dotX: 418, dotY: 264, elbowX: 448, elbowY: 218, endX: 470, align: "left-out" },
    { dotX: 378, dotY: 424, elbowX: 412, elbowY: 454, endX: 440, align: "left-out" }
  ]
};

window.VISOR_DATA = {
  productId: 20,
  code: "#020",
  name: "Nike Zoom Vomero 5",
  colorway: "Chrome / Anthracite",
  sku: "HF1553-001 // VRT-VM5-020",
  price: 185,
  sizes: [38, 39, 40, 41, 42, 43, 44],
  frames: [
    {
      id: 1,
      code: "01 / 04",
      shortAngle: "PERFIL",
      dialLabel: "01 / 04 — PERFIL",
      degree: 0,
      scale: 1.0,
      filter: "brightness(1.01) contrast(1.02)",
      src: "Fotos/visor-01-side.jpg",
      hotspots: [
        { id: "hs-1", x: 27, y: 55, dx: -11, dy: -16, tag: "01 // UPPER", title: "Malla Tec-Mesh" },
        { id: "hs-2", x: 51, y: 49, dx: 11, dy: -18, tag: "02 // CAGE", title: "Jaula TPU Y2K" },
        { id: "hs-3", x: 77, y: 53, dx: -14, dy: -16, tag: "03 // HEEL", title: "Estabilizador de Talón" },
        { id: "hs-4", x: 65, y: 73, dx: 12, dy: 12, tag: "04 // SOLE", title: "Zoom Air Dual" }
      ]
    },
    {
      id: 2,
      code: "02 / 04",
      shortAngle: "FRONTAL",
      dialLabel: "02 / 04 — FRONTAL",
      degree: 90,
      scale: 1.14,
      filter: "brightness(1.01) contrast(1.02)",
      src: "Fotos/visor-02-front.jpg",
      hotspots: [
        { id: "hs-1", x: 34, y: 62, dx: -12, dy: -15, tag: "01 // UPPER", title: "Malla Tec-Mesh" },
        { id: "hs-2", x: 60, y: 53, dx: 14, dy: -14, tag: "02 // CAGE", title: "Jaula TPU Y2K" },
        { id: "hs-3", x: 72, y: 52, dx: -12, dy: -16, tag: "03 // HEEL", title: "Estabilizador de Talón" },
        { id: "hs-4", x: 50, y: 75, dx: 12, dy: 10, tag: "04 // SOLE", title: "Zoom Air Dual" }
      ]
    },
    {
      id: 3,
      code: "03 / 04",
      shortAngle: "TALÓN",
      dialLabel: "03 / 04 — TALÓN",
      degree: 180,
      scale: 1.12,
      filter: "brightness(1.13) contrast(1.04)",
      src: "Fotos/visor-03-rear.jpg",
      hotspots: [
        { id: "hs-1", x: 39, y: 54, dx: -14, dy: -16, tag: "01 // HEEL", title: "Estabilizador de Talón" },
        { id: "hs-2", x: 62, y: 50, dx: 13, dy: -14, tag: "02 // CAGE", title: "Jaula TPU Y2K" },
        { id: "hs-3", x: 48, y: 31, dx: 12, dy: -11, tag: "03 // UPPER", title: "Malla Tec-Mesh" },
        { id: "hs-4", x: 44, y: 75, dx: -13, dy: 10, tag: "04 // SOLE", title: "Zoom Air Dual" }
      ]
    },
    {
      id: 4,
      code: "04 / 04",
      shortAngle: "CENITAL",
      dialLabel: "04 / 04 — CENITAL",
      degree: 270,
      scale: 1.03,
      filter: "brightness(0.99) contrast(1.02)",
      src: "Fotos/visor-04-top.jpg",
      hotspots: [
        { id: "hs-1", x: 31, y: 66, dx: -12, dy: 11, tag: "01 // UPPER", title: "Malla Tec-Mesh" },
        { id: "hs-2", x: 42, y: 49, dx: -14, dy: -14, tag: "02 // CAGE", title: "Jaula TPU Y2K" },
        { id: "hs-3", x: 78, y: 64, dx: -14, dy: -14, tag: "03 // HEEL", title: "Estabilizador de Talón" },
        { id: "hs-4", x: 60, y: 48, dx: 14, dy: -14, tag: "04 // SOLE", title: "Zoom Air Dual" }
      ]
    }
  ]
};

window.WEEKLY_DROP_DATA = {
  productId: 8,
  dropNumber: "DROP SEMANAL // #008",
  title: "Air Jordan 1 High OG",
  subtitle: "Chicago Lost & Found",
  sku: "DZ5485-612 // VRT-AJ1-008",
  price: 245,
  video: "Fotos/video-drop-jordan.mp4",
  poster: "Fotos/drop-banner-jordan.jpg",
  shoeImage: "Fotos/shoe-08.jpg",
  sizes: [39, 40, 41, 42, 43, 44],
  stockNote: "6 PARES VERIFICADOS EN BÓVEDA // ENTREGA INMEDIATA",
  description:
    "Reinterpretación arqueológica de 1985: cuero blanco craquelado, paneles Varsity Red, cuello vintage y entresuela Muslin envejecida."
};

window.CATALOG_PRODUCTS = [
  {
    id: 1,
    itemCode: "#001",
    dropCode: "DROP // #001",
    name: "Adidas Campus 00s",
    colorway: "Smoke Grey",
    brand: "Adidas",
    category: "Skate & Chunky",
    silhouette: "chunky",
    price: 135,
    image: "Fotos/shoe-01.jpg",
    sku: "HQ8707 // VRT-AD-001",
    material: "GAMUZA PREMIUM DE GRANO GRUESO",
    outsole: "CAJA DE GOMA OFF-WHITE HERRINGBONE",
    origin: "Y2K SKATE ARCHIVE // 2000s",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43],
    description:
      "Proporciones amplificadas inspiradas en la cultura skate del año 2000. Gamuza gris humo ultra suave, lengüeta acolchada sobredimensionada, cordones anchos bicolores y las tres franjas dentadas en cuero blanco.",
    specs: [
      ["GAMUZA SMOKE GREY", "PUNTERA REFORZADA DE ALTA DENSIDAD"],
      ["LENGÜETA FAT-PAD 00S", "CORDONES ANCHOS DE ALGODÓN TEJIDO"],
      ["3-STRIPES DENTADAS", "ESTAMPA CAMPUS EN FOIL METALIZADO"],
      ["ENTRESUELA CREMA", "TRACCIÓN ESPIGA VULCANIZADA"]
    ]
  },
  {
    id: 2,
    itemCode: "#002",
    dropCode: "DROP // #002",
    name: "Adidas Forum Low",
    colorway: "Off-White Bone",
    brand: "Adidas",
    category: "Court & High-Top",
    silhouette: "chunky",
    price: 130,
    image: "Fotos/shoe-02.jpg",
    sku: "GY5835 // VRT-AD-002",
    material: "CUERO CURTIDO & PANELES X-ANKLE",
    outsole: "SUELA CUPSOLE DE CAUCHO TONAL",
    origin: "HARDWOOD HERITAGE // 1984",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [39, 40, 41, 42, 43, 44],
    description:
      "Nacido en las canchas de 1984 y refinado en tonos hueso monocromáticos. Conserva su icónica correa de velcro desmontable en el empeine, superposiciones en X y cuero mantecoso de estética minimalista.",
    specs: [
      ["PUNTERA PERFORADA", "CUERO FULL-GRAIN TONO HUESO"],
      ["CORREA VELCRO OG", "SISTEMA DE SOPORTE CRISS-CROSS"],
      ["PANEL X LATERAL", "TREFOIL GRABADO EN BAJORRELIEVE"],
      ["CUPSOLE COSIDA 360°", "PIVOT POINT DE CANCHA CLÁSICO"]
    ]
  },
  {
    id: 3,
    itemCode: "#003",
    dropCode: "DROP // #003",
    name: "Adidas Gazelle Indoor",
    colorway: "Cobalt Blue Gum",
    brand: "Adidas",
    category: "Terrace & Low-Profile",
    silhouette: "terrace",
    price: 140,
    image: "Fotos/shoe-03.jpg",
    sku: "H06260 // VRT-AD-003",
    material: "ANTE ATERCIOPELADO & CUERO BLANCO",
    outsole: "GOMA TRANSLÚCIDA CARAMELO 360°",
    origin: "INDOOR TRAINING // 1979",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42],
    description:
      "Silueta de culto europeo con gamuza azul cobalto vibrante y ribete en T en la puntera. Se distingue por su banda perimetral de goma ámbar translúcida que envuelve toda la base con carácter clásico.",
    specs: [
      ["PUNTERA T-TOE EN ANTE", "ACABADO COBALTO SATURADO"],
      ["LENGÜETA TEXTURIZADA", "ESCUDO TREFOIL CLÁSICO"],
      ["FOIL DORADO GAZELLE", "3 FRANJAS EN PIEL CONTRATONO"],
      ["SUELA GUM TRANSLÚCIDA", "MICRO-VENTOSAS TREFOIL INDOOR"]
    ]
  },
  {
    id: 4,
    itemCode: "#004",
    dropCode: "DROP // #004",
    name: "Adidas Handball Spezial",
    colorway: "Burgundy Gum",
    brand: "Adidas",
    category: "Terrace & Low-Profile",
    silhouette: "terrace",
    price: 138,
    image: "Fotos/shoe-04.jpg",
    sku: "IF6491 // VRT-AD-004",
    material: "NUBUCK CEPILLADO BORGOÑA",
    outsole: "CAUCHO NATURAL GUM SOFT-GRIP",
    origin: "EUROPEAN TERRACE // 1979",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 40, 41, 42, 43, 44],
    description:
      "Elegancia sartorial dentro del streetwear. El Handball Spezial en tono borgoña profundo combina nubuck ultrasuave con detalles crema y suela de goma caramelo oscuro de perfil ultra limpio.",
    specs: [
      ["NUBUCK BORGOÑA FINO", "COSTURA DOBLE DE PRECISIÓN"],
      ["PLANTILLA ORTHOLITE®", "AJUSTE ANATÓMICO DE ARCO"],
      ["INSCRIPCIÓN SPEZIAL", "ESTAMPA LATERAL EN ORO METÁLICO"],
      ["SUELA NATURAL GUM", "COMPUESTO DE AGARRE MULTIDIRECCIONAL"]
    ]
  },
  {
    id: 5,
    itemCode: "#005",
    dropCode: "DROP // #005",
    name: "Adidas Samba OG",
    colorway: "Cloud White / Black",
    brand: "Adidas",
    category: "Terrace & Low-Profile",
    silhouette: "terrace",
    price: 135,
    image: "Fotos/shoe-05.jpg",
    sku: "B75806 // VRT-AD-005",
    material: "PIEL FLOR BLANCA & ANTE GRIS",
    outsole: "SUELA GUM DE PERFIL BAJO",
    origin: "PITCH ICON ARCHIVE // 1950",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "El icono atemporal por excelencia. Cuero blanco flexible contrastado con puntera T-Toe en gamuza gris perla, tres franjas en negro carbón, etiqueta azul Bluebird en la lengüeta y suela gum original.",
    specs: [
      ["T-TOE EN ANTE GRIS", "REFUERZO FRONTAL ANTI-DESGASTE"],
      ["ETIQUETA BLUEBIRD OG", "LENGÜETA FINA DE ARCHIVO 1950"],
      ["PIEL FLOR CLOUD WHITE", "FRANJAS NEGRAS & FOIL SAMBA"],
      ["PERFIL BAJO GUM SOLE", "TRACCIÓN CLÁSICA DE ESTUDIO"]
    ]
  },
  {
    id: 6,
    itemCode: "#006",
    dropCode: "DROP // #006",
    name: "Adidas Samba OG",
    colorway: "Core Black / Gum",
    brand: "Adidas",
    category: "Terrace & Low-Profile",
    silhouette: "terrace",
    price: 135,
    image: "Fotos/shoe-06.jpg",
    sku: "B75807 // VRT-AD-006",
    material: "PIEL FLOR NEGRA & PUNTERA ANTE",
    outsole: "CAUCHO GUM TOSTADO CLÁSICO",
    origin: "PITCH ICON ARCHIVE // 1950",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "Sobriedad absoluta para rotación diaria. Piel negra satinada con superposición de gamuza carbón en la puntera, franjas blancas de alto contraste, inscripción dorada SAMBA y suela de goma oscura.",
    specs: [
      ["PUNTERA EN ANTE CARBÓN", "TEXTURA MATE SOBRE CUERO LISO"],
      ["BLUEBIRD TONGUE TAG", "SELLO ORIGINAL ADIDAS ORIGINALS"],
      ["CONTRASTE BLANCO PURO", "TALONERA EN PIEL & FOIL ORO"],
      ["GOMA NATURAL TOSTADA", "ESTABILIDAD PLANA TRUE-TO-SIZE"]
    ]
  },
  {
    id: 7,
    itemCode: "#007",
    dropCode: "DROP // #007",
    name: "Air Jordan 1 High OG",
    colorway: "Dark Mocha",
    brand: "Jordan",
    category: "Court & High-Top",
    silhouette: "high",
    price: 230,
    image: "Fotos/shoe-07.jpg",
    sku: "555088-105 // VRT-AJ1-007",
    material: "CUERO SAIL & NUBUCK DARK MOCHA",
    outsole: "ENTRESUELA AIR-SOLE ENCAPSULADA",
    origin: "JORDAN BRAND ARCHIVE // 2020",
    status: "PIEZA DE COLECCIÓN // VERIFICADA",
    sizes: [40, 41, 42, 43, 44],
    description:
      "Uno de los bloques de color más codiciados de la era moderna. Combina cuero Sail cremoso con puntera Black Toe en cuero negro y paneles traseros en nubuck café moca de tacto aterciopelado.",
    specs: [
      ["NUBUCK DARK MOCHA", "TALÓN & COLLAR WINGS ESTAMPADO"],
      ["ETIQUETA NIKE AIR OG", "LENGÜETA EN NYLON SAIL ACOLCHADO"],
      ["CUERO BLACK-TOE", "SWOOSH LATERAL EN PIEL PREMIUM"],
      ["UNIDAD AIR ENCAPSULADA", "SUELA NEGRA CON CÍRCULO DE PIVOTE"]
    ]
  },
  {
    id: 8,
    itemCode: "#008",
    dropCode: "DROP // #008",
    name: "Air Jordan 1 High OG",
    colorway: "Chicago Lost & Found",
    brand: "Jordan",
    category: "Court & High-Top",
    silhouette: "high",
    price: 245,
    image: "Fotos/shoe-08.jpg",
    sku: "DZ5485-612 // VRT-AJ1-008",
    material: "CUERO VARSITY RED & COLLAR CRAQUELADO",
    outsole: "ENTRESUELA MUSLIN AGED + AIR-SOLE",
    origin: "CHICAGO REIMAGINED // 1985–2022",
    status: "DROP ESTELAR // 100% VERIFICADO",
    sizes: [39, 40, 41, 42, 43, 44],
    description:
      "Homenaje histórico a las zapaterías independientes de los años 80. Presenta cuero blanco sutilmente agrietado, cuello negro con textura vintage, rojo Chicago original y caja de colección envejecida.",
    specs: [
      ["CUELLO CRAQUELADO 1985", "LOGO AIR JORDAN WINGS DE ÉPOCA"],
      ["LENGÜETA MUSLIN TINT", "ETIQUETA ROJA NIKE AIR TEJIDA"],
      ["CUERO VARSITY RED", "SWOOSH SOBREDIMENSIONADO CORTE 85"],
      ["ENTRESUELA ENVEJECIDA", "AMORTIGUACIÓN AIR & CAUCHO ROJO"]
    ]
  },
  {
    id: 9,
    itemCode: "#009",
    dropCode: "DROP // #009",
    name: "Air Jordan 4 Retro",
    colorway: "Black Cat",
    brand: "Jordan",
    category: "Court & High-Top",
    silhouette: "high",
    price: 235,
    image: "Fotos/shoe-09.jpg",
    sku: "CU1110-010 // VRT-AJ4-009",
    material: "NUBUCK BOVINO TRIPLE BLACK & MALLA",
    outsole: "UNIDAD AIR VISIBLE & GOMA GRAFITO",
    origin: "TINKER HATFIELD DESIGN // 1989",
    status: "PIEZA DE BÓVEDA // VERIFICADA",
    sizes: [40, 41, 42, 43, 44],
    description:
      "Inspirado en el apodo felino de Michael Jordan en la cancha. Monocromatismo absoluto en nubuck negro profundo, rejillas laterales transpirables, alas estructurales de soporte y brillo grafito en la entresuela.",
    specs: [
      ["ALAS TPU DE SOPORTE", "CORONAS DE OJALES MULTI-PUERTO"],
      ["JUMPMAN GRAFITO TONAL", "LENGÜETA FLIGHT DE PERFIL ALTO"],
      ["REJILLA URETANO NEGRA", "NUBUCK MATE DE ALTA DENSIDAD"],
      ["CÁMARA AIR VISIBLE", "CHASIS POLIURETANO NEGRO OBSIDIANA"]
    ]
  },
  {
    id: 10,
    itemCode: "#010",
    dropCode: "DROP // #010",
    name: "Air Jordan 4 Retro",
    colorway: "Military Black",
    brand: "Jordan",
    category: "Court & High-Top",
    silhouette: "high",
    price: 225,
    image: "Fotos/shoe-10.jpg",
    sku: "DH6927-111 // VRT-AJ4-010",
    material: "CUERO BLANCO LISO & ANTE NEUTRO",
    outsole: "AIR-SOLE VISIBLE TRICOLOR",
    origin: "TINKER HATFIELD DESIGN // 1989",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [39, 40, 41, 42, 43, 44],
    description:
      "Equilibrio arquitectónico perfecto en blanco, gris neutro y negro carbón. Adopta el bloqueo de color original del Military Blue de 1989 sustituyendo el azul por acentos negros ultra versátiles.",
    specs: [
      ["TALONERA TPU MOLDEADA", "TIRADOR TRASERO CON JUMPMAN"],
      ["PUNTERA EN ANTE GRIS", "GUARDABARROS FRONTAL DE LUJO"],
      ["MALLA SOBRE CUERO LISO", "ALAS LATERALES EN NEGRO CARBÓN"],
      ["UNIDAD AIR EXPUESTA", "SUELA ESPIGA BLANCO / GRIS / NEGRO"]
    ]
  },
  {
    id: 11,
    itemCode: "#011",
    dropCode: "DROP // #011",
    name: "ASICS Gel-Kayano 14",
    colorway: "Metallic Silver",
    brand: "ASICS",
    category: "Techwear & Y2K",
    silhouette: "runner",
    price: 175,
    image: "Fotos/shoe-11.jpg",
    sku: "1201A019-108 // VRT-AS-011",
    material: "MALLA TÉCNICA ABIERTA & LÁMINAS PLATA",
    outsole: "SISTEMA GEL™ VISIBLE + TRUSSTIC™",
    origin: "KOBE TECH ARCHIVE // 2008",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43],
    description:
      "Máximo exponente de la estética millennium runner japonesa. Líneas orgánicas plateadas inspiradas en un destello de velocidad, cápsulas de amortiguación GEL visibles y puente estabilizador TRUSSTIC.",
    specs: [
      ["MALLA AIREADA 2008", "REFUERZOS METÁLICOS LAMINADOS"],
      ["ASICS STRIPES FLUIDAS", "AJUSTE BIOMECÁNICO DE EMPEINE"],
      ["CONTRAFUERTE EXOSKELETON", "BLOQUEO DE TALÓN ASIMÉTRICO"],
      ["CÁPSULAS GEL™ + TRUSSTIC", "ABSORCIÓN DE IMPACTO DE GRADO PRO"]
    ]
  },
  {
    id: 12,
    itemCode: "#012",
    dropCode: "DROP // #012",
    name: "New Balance 550",
    colorway: "White / Black Oreo",
    brand: "New Balance",
    category: "Court & High-Top",
    silhouette: "chunky",
    price: 140,
    image: "Fotos/shoe-12.jpg",
    sku: "BB550PB1 // VRT-NB-012",
    material: "PIEL MICROPERFORADA & CUELLO MESH",
    outsole: "SUELA DE CAUCHO NON-MARKING BICO",
    origin: "BOSTON BASKETBALL // 1989",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "Rescatado de los archivos de baloncesto universitario de 1989. Silueta low-top estructurada en cuero blanco impecable con logotipo N abombado en negro, estabilizador de talón y líneas limpias.",
    specs: [
      ["PANEL LATERAL PERFORADO", "PIEL BLANCA DE FÁCIL MANTENIMIENTO"],
      ["ETIQUETA NB BASKET 89", "CUELLO TEXTIL ACOLCHADO EN NEGRO"],
      ["LOGOTIPO N EN RELIEVE", "CLIP TRASERO ESTABILIZADOR TPU"],
      ["CUPSOLE EVA + CAUCHO", "BASE BICOLOR DE ALTA DURABILIDAD"]
    ]
  },
  {
    id: 13,
    itemCode: "#013",
    dropCode: "DROP // #013",
    name: "New Balance 9060",
    colorway: "Castlerock Charcoal",
    brand: "New Balance",
    category: "Techwear & Y2K",
    silhouette: "runner",
    price: 180,
    image: "Fotos/shoe-13.jpg",
    sku: "U9060GRY // VRT-NB-013",
    material: "GAMUZA PIGSKIN GRIS & MALLA ESPACIAL",
    outsole: "PODS ESCULTÓRICOS ABZORB + SBS",
    origin: "FUTURIST 99X SERIES // 2022",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "Escultura brutalista aplicada al calzado contemporáneo. Reinterpreta la serie 99X con barras estabilizadoras onduladas, gamuza gris Castlerock y una entresuela futurista de doble densidad ABZORB.",
    specs: [
      ["GAMUZA PIGSKIN PREMIUM", "SUPERPOSICIONES GEOMÉTRICAS GRIS"],
      ["JOYA ACRÍLICA EN LENGÜETA", "LOGO N BORDADO INTERNO / LISO EXT"],
      ["ESTABILIZADOR CRADLE TPU", "TALÓN TRANSLÚCIDO ESTRUCTURAL"],
      ["PLATAFORMA ABZORB + SBS", "SUELA CON DIAMANTES DE TRACCIÓN"]
    ]
  },
  {
    id: 14,
    itemCode: "#014",
    dropCode: "DROP // #014",
    name: "New Balance 2002R",
    colorway: "Protection Pack Phantom",
    brand: "New Balance",
    category: "Techwear & Y2K",
    silhouette: "runner",
    price: 185,
    image: "Fotos/shoe-14.jpg",
    sku: "M2002RDP // VRT-NB-014",
    material: "GAMUZA DECONSTRUIDA CORTE CRUDO",
    outsole: "SISTEMA N-ERGY + STABILITY WEB",
    origin: "REFINED FUTURE PACK // 2021",
    status: "EDICIÓN ARCHIVO // VERIFICADA",
    sizes: [40, 41, 42, 43, 44],
    description:
      "Arte conceptual de Yue Wu: paneles de gamuza antracita recortados con bordes irregulares como una reliquia desgastada por el tiempo, espuma expuesta en la lengüeta y confort técnico N-ergy.",
    specs: [
      ["GAMUZA RAW-EDGE", "CAPAS SUPERPUESTAS DECONSTRUIDAS"],
      ["LENGÜETA ESPUMA EXPUESTA", "ESTÉTICA INDUSTRIAL PHANTOM"],
      ["ACABADO PATINADO MATE", "DETALLES CARBONO & GRIS CENIZA"],
      ["ENTRESUELA ABZORB N-ERGY", "ARCO STABILITY WEB ANTI-TORSIÓN"]
    ]
  },
  {
    id: 15,
    itemCode: "#015",
    dropCode: "DROP // #015",
    name: "Nike Air Force 1 Low",
    colorway: "Utility Black / Orange",
    brand: "Nike",
    category: "Skate & Chunky",
    silhouette: "chunky",
    price: 145,
    image: "Fotos/shoe-15.jpg",
    sku: "FJ4146-002 // VRT-NK-015",
    material: "CUERO TUMBLED NEGRO & RIBETE NARANJA",
    outsole: "CÁMARA NIKE AIR + PIVOTE CLÁSICO",
    origin: "UPTOWN UTILITY // 1982",
    status: "AFINIDAD VÉRTICE // VERIFICADO",
    sizes: [39, 40, 41, 42, 43, 44],
    description:
      "El ADN cromático de VÉRTICE hecho silueta. Cuero negro graneado de alta resistencia con Swoosh perfilado en naranja señal, mini-Swoosh bordado en el antepié y tirador táctico trasero.",
    specs: [
      ["CUERO TUMBLED GRANULADO", "MINI-SWOOSH BORDADO TONAL"],
      ["ETIQUETA UTILITY TÉCNICA", "DETALLES EN NARANJA SEÑAL #FF4500"],
      ["TIRADOR TRASERO BALLISTIC", "SWOOSH DOBLE CAPA ALTO CONTRASTE"],
      ["MEDIASUELA AIR COMPLETA", "CAUCHO MACIZO TRIPLE BLACK"]
    ]
  },
  {
    id: 16,
    itemCode: "#016",
    dropCode: "DROP // #016",
    name: "Nike Air Max Plus TN",
    colorway: "Triple Black",
    brand: "Nike",
    category: "Techwear & Y2K",
    silhouette: "runner",
    price: 185,
    image: "Fotos/shoe-16.jpg",
    sku: "604133-050 // VRT-NK-016",
    material: "MALLA BALÍSTICA & EXOESQUELETO TPU",
    outsole: "TUNED AIR (TN) + PUENTE COLA DE BALLENA",
    origin: "SEAN MCDOWELL DESIGN // 1998",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [40, 41, 42, 43, 44],
    description:
      "Agresividad aerodinámica de 1998 en negro integral. Exoesqueleto brillante en TPU moldeado por inyección, puntera blindada, emblema hexagonal Tuned Air en el talón y cámaras de aire calibradas.",
    specs: [
      ["PUNTERA TPU BLINDADA", "MALLA RESPIRABLE TRIPLE BLACK"],
      ["NERVADURAS EXOESQUELETO", "LÍNEAS ORGÁNICAS MOLDEADAS"],
      ["INSIGNIA HEXAGONAL TN", "CONTRAFUERTE RÍGIDO AERODINÁMICO"],
      ["CÁMARAS TUNED AIR™", "ARCO CENTRAL WHALE-TAIL TPU"]
    ]
  },
  {
    id: 17,
    itemCode: "#017",
    dropCode: "DROP // #017",
    name: "Nike Dunk Low",
    colorway: "Black / White Panda",
    brand: "Nike",
    category: "Court & High-Top",
    silhouette: "chunky",
    price: 130,
    image: "Fotos/shoe-17.jpg",
    sku: "DD1391-100 // VRT-NK-017",
    material: "CUERO LISO BICOLOR BLANCO & NEGRO",
    outsole: "CUPSOLE DE CAUCHO CON CÍRCULO PIVOTE",
    origin: "BE TRUE TO YOUR SCHOOL // 1985",
    status: "ESENCIAL DE ARCHIVO // VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "El clásico gráfico definitivo diseñado por Peter Moore. Contraste puro blanco y negro de máxima versatilidad arquitectónica, perfil limpio de corte bajo y cuello acolchado confortable.",
    specs: [
      ["CAJA FRONTAL PERFORADA", "CUERO BLANCO DE CORTE LIMPIO"],
      ["LENGÜETA NYLON LIGERA", "ETIQUETA NIKE SWOOSH TEJIDA"],
      ["SUPERPOSICIONES NEGRAS", "BORDADO NIKE EN TALONERA"],
      ["ENTRESUELA ESPUMA EVA", "SUELA NEGRA DE TRACCIÓN CONCÉNTRICA"]
    ]
  },
  {
    id: 18,
    itemCode: "#018",
    dropCode: "DROP // #018",
    name: "Nike SB Dunk Low",
    colorway: "Medium Olive / Gum",
    brand: "Nike",
    category: "Skate & Chunky",
    silhouette: "chunky",
    price: 165,
    image: "Fotos/shoe-18.jpg",
    sku: "HF3704-200 // VRT-NK-018",
    material: "NUBUCK OLIVA MILITAR & GAMUZA NEGRA",
    outsole: "PLANTILLA ZOOM AIR SB + SUELA GUM",
    origin: "NIKE SKATEBOARDING // PRO SPEC",
    status: "EDICIÓN SB // 100% VERIFICADO",
    sizes: [39, 40, 41, 42, 43],
    description:
      "Especificación profesional Nike SB con lengüeta Fat-Tongue rellena de espuma, correas internas elásticas de centrado, tonos verde oliva táctico con negro y suela gum de máximo tacto sobre tabla.",
    specs: [
      ["NUBUCK MEDIUM OLIVE", "COSTURA REFORZADA GRADO SKATE"],
      ["LENGÜETA SB FAT-TONGUE", "CORREAS ELÁSTICAS DE SUJECIÓN"],
      ["SWOOSH EN ANTE CARBÓN", "CUELLO ACOLCHADO DE ALTO IMPACTO"],
      ["UNIDAD ZOOM AIR EN TALÓN", "SUELA GUM DE AGARRE FLEXIBLE"]
    ]
  },
  {
    id: 19,
    itemCode: "#019",
    dropCode: "DROP // #019",
    name: "Nike P-6000",
    colorway: "Metallic Silver / Orange",
    brand: "Nike",
    category: "Techwear & Y2K",
    silhouette: "runner",
    price: 150,
    image: "Fotos/shoe-19.jpg",
    sku: "CD6404-007 // VRT-NK-019",
    material: "MALLA HORIZONTAL & JAULA CROMADA",
    outsole: "ESPUMA CUSHION + WAFFLE RUNNER",
    origin: "PEGASUS 25 / 2006 HYBRID",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "Fusión directa de los Nike Pegasus 25 y Pegasus 2006. Retícula técnica de tiras cromadas horizontales y verticales sobre malla transpirable, coronada con acentos vibrantes en naranja señal.",
    specs: [
      ["MALLA ABIERTA TÉCNICA", "PUNTERA CROMADA REFLECTIVA"],
      ["SISTEMA BOWERMAN SERIES", "ACENTOS EN NARANJA SEÑAL"],
      ["RETÍCULA PEGASUS 2006", "SWOOSH MOLDEADO TRIDIMENSIONAL"],
      ["PLATAFORMA EVA LIGERA", "CANALES DE FLEXIÓN WAFFLE"]
    ]
  },
  {
    id: 20,
    itemCode: "#020",
    dropCode: "DROP // #020",
    name: "Nike Zoom Vomero 5",
    colorway: "Chrome / Anthracite",
    brand: "Nike",
    category: "Techwear & Y2K",
    silhouette: "runner",
    price: 185,
    image: "Fotos/shoe-20.jpg",
    sku: "HF1553-001 // VRT-VM5-020",
    material: "MALLA TECTUFF®, CUERO CROMO & TPU",
    outsole: "DOBLE CÁPSULA ZOOM AIR + CUSHLON",
    origin: "BOWERMAN RUNNING // 2010",
    status: "SILUETA INSIGNIA // VERIFICADA",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "Pieza central de nuestro Visor Especializado. Ingeniería de running de larga distancia transformada en icono de lujo urbano: capas cromadas, jaula acanalada y doble amortiguación Zoom Air incomparable.",
    specs: [
      ["MALLA TECTUFF® MULTICAPA", "ACABADOS METALLIC CHROME"],
      ["JAULA LATERAL ACANALADA", "BLOQUEO DINÁMICO DE MEDIOPIÉ"],
      ["TALONERA CELULAR 3D TPU", "VENTILACIÓN ESTRUCTURAL TRASERA"],
      ["DOBLE ZOOM AIR + CUSHLON", "CONFORT REACTIVO DE 24 HORAS"]
    ]
  },
  {
    id: 21,
    itemCode: "#021",
    dropCode: "DROP // #021",
    name: "Puma Palermo",
    colorway: "Warm Cream / Emerald",
    brand: "Puma",
    category: "Terrace & Low-Profile",
    silhouette: "terrace",
    price: 120,
    image: "Fotos/shoe-21.jpg",
    sku: "396463-04 // VRT-PM-021",
    material: "BASE CREMA & GAMUZA T-TOE SUAVE",
    outsole: "GOMA CARAMELO RETRO TERRACE",
    origin: "ITALIAN TERRACE ARCHIVE // 1980s",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43],
    description:
      "ADN mediterráneo de los estadios europeos de los 80. Construcción esbelta en tono crema cálido con Formstrip verde esmeralda, etiqueta lateral colgante con lettering dorado PUMA y suela gum.",
    specs: [
      ["CONSTRUCCIÓN T-TOE EN ANTE", "TONO WARM CREAM EDITORIAL"],
      ["ETIQUETA FLOTANTE PUMA", "TIPOGRAFÍA GOLD FOIL ORIGINAL"],
      ["FORMSTRIP ESMERALDA", "CONTRASTE EN PIEL CURTIDA"],
      ["SUELA GUM TEXTURIZADA", "PERFIL LIGERO & FLEXIBLE"]
    ]
  },
  {
    id: 22,
    itemCode: "#022",
    dropCode: "DROP // #022",
    name: "Puma Speedcat OG",
    colorway: "Racing Red / White",
    brand: "Puma",
    category: "Terrace & Low-Profile",
    silhouette: "terrace",
    price: 135,
    image: "Fotos/shoe-22.jpg",
    sku: "398846-02 // VRT-SC-022",
    material: "GAMUZA IGNÍFUGA INSPIRACIÓN F1",
    outsole: "SUELA RACING DE NEUMÁTICO CON TALÓN CURVO",
    origin: "SPARCO MOTORSPORT // 1999",
    status: "TENDENCIA GLOBAL // VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43],
    description:
      "Derivado directamente del calzado ignífugo de los pilotos de Fórmula 1 en Mónaco 1999. Gamuza roja de competición, felino bordado en la puntera, Formstrip blanco y talón redondeado de pedal.",
    specs: [
      ["FELINO PUMA BORDADO", "GAMUZA ROJO COMPETICIÓN"],
      ["LENGÜETA RACING BAJA", "LAZADA AERODINÁMICA AJUSTADA"],
      ["FORMSTRIP EN CUERO BLANCO", "SELLO PUMA EN FOIL DORADO"],
      ["TALÓN DE PEDAL REDONDEADO", "BANDA DE RODADURA ULTRADELGADA"]
    ]
  },
  {
    id: 23,
    itemCode: "#023",
    dropCode: "DROP // #023",
    name: "Puma Speedcat OG",
    colorway: "Puma Black / White",
    brand: "Puma",
    category: "Terrace & Low-Profile",
    silhouette: "terrace",
    price: 135,
    image: "Fotos/shoe-23.jpeg",
    sku: "VRT-SC-023 // BLACK-WHITE",
    material: "PREMIUM SUEDE & CONTRAST LEATHER",
    outsole: "LOW-PROFILE RACING RUBBER",
    origin: "MOTORSPORT HERITAGE // 1999",
    status: "ARCHIVE DROPS // 100% VERIFIED",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "Silueta de referencia del archivo técnico VÉRTICE. Gamuza negra profunda de tacto sedoso, logotipo Puma bordado en hilo blanco sobre el antepié, lettering Speedcat en oro y suela negra de pista.",
    specs: [
      ["EMBROIDERED PUMA CAT LOGO", "REINFORCED FOREFOOT SUEDE"],
      ["PADDED SUEDE TONGUE", "RACING LACE SYSTEM"],
      ["PUMA FORMSTRIP & GOLD FOIL", "CONTRAST WHITE LEATHER"],
      ["LOW-PROFILE TREAD", "MOTORSPORT RUBBER SOLE"]
    ]
  },
  {
    id: 24,
    itemCode: "#024",
    dropCode: "DROP // #024",
    name: "Puma Suede XL",
    colorway: "Puma Black / White",
    brand: "Puma",
    category: "Skate & Chunky",
    silhouette: "chunky",
    price: 125,
    image: "Fotos/shoe-24.jpg",
    sku: "395205-02 // VRT-PM-024",
    material: "ANTE NEGRO MAXIMIZADO & CUELLO XL",
    outsole: "PLATAFORMA CREEPER DE CAUCHO BLANCO",
    origin: "B-BOY & SKATE REMIX // 1968–2024",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [39, 40, 41, 42, 43, 44],
    description:
      "El clásico Puma Suede de 1968 llevado a volumen extremo. Cuello y lengüeta dramáticamente acolchados, cordones ultra anchos estilo Y2K y suela robusta con textura punteada en todo el perímetro.",
    specs: [
      ["GAMUZA NEGRA DE ALTO GRAMAJE", "VOLUMEN Y2K SOBREDIMENSIONADO"],
      ["LENGÜETA PUFFY XL", "CORDONES FAT-LACE DE ALGODÓN"],
      ["FORMSTRIP EN PIEL BLANCA", "DETALLE PUMA FOIL DORADO"],
      ["MURO DE CAUCHO ROBUSTO", "SUELA DE AGARRE SKATE COMPLETO"]
    ]
  },
  {
    id: 25,
    itemCode: "#025",
    dropCode: "DROP // #025",
    name: "Vans Knu Skool",
    colorway: "Black / True White",
    brand: "Vans",
    category: "Skate & Chunky",
    silhouette: "chunky",
    price: 115,
    image: "Fotos/shoe-25.jpg",
    sku: "VN0009QC6BT // VRT-VN-025",
    material: "GAMUZA SKATE REFORZADA & SIDESTRIPE 3D",
    outsole: "SUELA WAFFLE VULCANIZADA ORIGINAL",
    origin: "CALIFORNIA SKATE ARCHIVE // 1998",
    status: "EN BÓVEDA // 100% VERIFICADO",
    sizes: [38, 39, 40, 41, 42, 43, 44],
    description:
      "Reinterpretación rebelde de finales de los 90 del clásico Old Skool. Destaca por su Jazz Stripe moldeada en relieve tridimensional tipo diamante, lengüeta hinchada, tirador trasero y suela Waffle.",
    specs: [
      ["GAMUZA BLACK HEAVY-DUTY", "COSTURAS BLANCAS DE CONTRASTE"],
      ["LENGÜETA OVERSIZED 1998", "ETIQUETA OFF THE WALL TEJIDA"],
      ["3D PUFFED SIDESTRIPE™", "FRANJA MOLDEADA EN RELIEVE"],
      ["VULCANIZADO WAFFLE GUM", "PLACA ROJA OFF THE WALL EN TALÓN"]
    ]
  },
  {
    id: 26,
    itemCode: "#026",
    dropCode: "NEW // #026",
    name: "Hoodie Oversize Heavyweight",
    colorway: "Washed Charcoal",
    brand: "Vértice Essentials",
    category: "Ropa",
    subCategory: "Hoodies & Outerwear",
    fit: "Oversize",
    silhouette: "chunky",
    price: 78,
    image: "Fotos/lookbook-urban.jpg",
    imageHover: "Fotos/hero-streetwear.jpg",
    colors: [
      { name: "Washed Charcoal", hex: "#27272A" },
      { name: "Bone Cream", hex: "#E7E5E4" },
      { name: "Electric Cobalt", hex: "#2563EB" }
    ],
    sku: "APP-HD-026 // VRT-RP-026",
    material: "ALGODÓN FRENCH TERRY 480 GSM",
    outsole: "COSTURA DOBLE & PUÑOS ACANALADOS",
    origin: "CAPSULE APPAREL // UNISEX",
    status: "DISPONIBLE // ENVÍO INMEDIATO",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    active: true,
    isNewDrop: true,
    description:
      "Hoodie de silueta Oversize confeccionado en algodón French Terry de 480 GSM con lavado enzimático suave, capucha de doble capa sin cordones y hombro caído estructurado.",
    specs: [
      ["FRENCH TERRY 480 GSM", "ALGODÓN PEINADO ALTO GRAMAJE"],
      ["CAPUCHA DOBLE CAPA", "ESTRUCTURA MINIMALISTA SIN CORDÓN"],
      ["CORTE OVERSIZE", "HOMBRO CAÍDO PROPORCIÓN MODERNA"],
      ["RIBETE ELASTIZADO 2X2", "PRE-ENCOGIDO DE FÁBRICA"]
    ]
  },
  {
    id: 27,
    itemCode: "#027",
    dropCode: "NEW // #027",
    name: "Cargo Pants Ripstop Utility",
    colorway: "Obsidian Black",
    brand: "Vértice Essentials",
    category: "Ropa",
    subCategory: "Pants & Bottoms",
    fit: "Relaxed",
    silhouette: "runner",
    price: 68,
    image: "Fotos/hero-streetwear.jpg",
    imageHover: "Fotos/lookbook-urban.jpg",
    colors: [
      { name: "Obsidian Black", hex: "#111111" },
      { name: "Olive Drab", hex: "#4B5548" },
      { name: "Sandstone", hex: "#D6C7B2" }
    ],
    sku: "APP-CG-027 // VRT-RP-027",
    material: "ALGODÓN RIPSTOP 320 GSM + NYLON",
    outsole: "AJUSTE TOBILLO TOGGLE-CORD",
    origin: "UTILITY LINE // UNISEX",
    status: "DISPONIBLE // ENVÍO INMEDIATO",
    sizes: ["XS", "S", "M", "L", "XL"],
    active: true,
    isNewDrop: true,
    description:
      "Pantalón cargo de corte Relaxed en tejido Ripstop antidesgarro con 6 bolsillos funcionales con fuelle, rodillas articuladas y tensores elásticos en la bota para lucir sobre tus sneakers.",
    specs: [
      ["TEJIDO RIPSTOP 320 GSM", "RESISTENCIA URBANA Y CAÍDA FLUIDA"],
      ["BOLSILLOS 3D CON FUELLE", "BROCHES OCULTOS DE SEGURIDAD"],
      ["RODILLAS ARTICULADAS", "ERGONOMÍA Y VOLUMEN STREETWEAR"],
      ["TENSOR EN BOTA", "AJUSTE PERFECTO SOBRE CALZADO"]
    ]
  },
  {
    id: 28,
    itemCode: "#028",
    dropCode: "NEW // #028",
    name: "Franela Boxy Studio 280GSM",
    colorway: "Optic White / Signal",
    brand: "Vértice Essentials",
    category: "Ropa",
    subCategory: "T-Shirts & Tops",
    fit: "Boxy Fit",
    silhouette: "terrace",
    price: 38,
    image: "Fotos/about-vault.jpg",
    imageHover: "Fotos/lookbook-urban.jpg",
    colors: [
      { name: "Optic White", hex: "#F8FAFC" },
      { name: "Jet Black", hex: "#0F1115" },
      { name: "Signal Orange", hex: "#FF4500" }
    ],
    sku: "APP-TS-028 // VRT-RP-028",
    material: "JERSEY ALGODÓN ORGÁNICO 280 GSM",
    outsole: "CUELLO MOCK-NECK 2.8 CM",
    origin: "STUDIO LINE // UNISEX",
    status: "DISPONIBLE // ENVÍO INMEDIATO",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    active: true,
    isNewDrop: true,
    description:
      "Franela Boxy Fit de torso cuadrado y manga media estructurada en jersey pesado de 280 GSM. Cuello alto acanalado indeformable y tacto ultra fresco.",
    specs: [
      ["ALGODÓN ORGÁNICO 280 GSM", "TEJIDO DENSO NO TRANSPARENTA"],
      ["CUELLO ALTO 2.8 CM", "COSTURA REFORZADA ANTI-DEFORMACIÓN"],
      ["BOXY FIT PROPORCIONADO", "CAÍDA CUADRADA CONTEMPORÁNEA"],
      ["ACABADO SOFT-WASH", "SUAVIDAD DESDE EL PRIMER USO"]
    ]
  },
  {
    id: 29,
    itemCode: "#029",
    dropCode: "ACC // #029",
    name: "Gorra 6-Panel Archival Twill",
    colorway: "Stealth Black",
    brand: "Vértice Goods",
    category: "Accesorios",
    subCategory: "Headwear & Caps",
    fit: "Ajustable",
    silhouette: "terrace",
    price: 28,
    image: "Fotos/packaging-delivery.jpg",
    imageHover: "Fotos/about-vault.jpg",
    colors: [
      { name: "Stealth Black", hex: "#111111" },
      { name: "Concrete Grey", hex: "#9CA3AF" },
      { name: "Navy Ink", hex: "#1E3A8A" }
    ],
    sku: "ACC-CP-029 // VRT-AC-029",
    material: "SARGA DE ALGODÓN 100% & HEBILLA METÁLICA",
    outsole: "CORREA TRASERA AJUSTABLE",
    origin: "ESSENTIAL GOODS // UNISEX",
    status: "DISPONIBLE // ENVÍO INMEDIATO",
    sizes: ["Talla Única"],
    active: true,
    isNewDrop: true,
    description:
      "Gorra de 6 paneles de corona media en sarga de algodón cepillado con bordado 3D frontal, visera curva con memoria y hebilla metálica mate.",
    specs: [
      ["SARGA DE ALGODÓN DENSO", "6 PANELES CON OJALES BORDADOS"],
      ["BORDADO FRONTAL 3D", "RELIEVE DE ALTA DENSIDAD"],
      ["VISERA PRECURVADA", "NÚCLEO FLEXIBLE INDEFORMABLE"],
      ["CIERRE METÁLICO MATE", "CIRCUNFERENCIA 54–61 CM"]
    ]
  },
  {
    id: 30,
    itemCode: "#030",
    dropCode: "ACC // #030",
    name: "Crossbody Tech Bag Cordura®",
    colorway: "Matte Black / Signal",
    brand: "Vértice Goods",
    category: "Accesorios",
    subCategory: "Bags & Carry",
    fit: "Universal",
    silhouette: "runner",
    price: 45,
    image: "Fotos/about-vault.jpg",
    imageHover: "Fotos/packaging-delivery.jpg",
    colors: [
      { name: "Matte Black", hex: "#18181B" },
      { name: "Signal Orange", hex: "#FF4500" }
    ],
    sku: "ACC-BG-030 // VRT-AC-030",
    material: "NYLON CORDURA® 1000D HIDRORREPELENTE",
    outsole: "CREMALLERAS SELLADAS YKK®",
    origin: "URBAN CARRY // UNISEX",
    status: "DISPONIBLE // ENVÍO INMEDIATO",
    sizes: ["Talla Única"],
    active: true,
    isNewDrop: false,
    description:
      "Bolso cruzado impermeable en nylon balístico Cordura® con compartimento acolchado, bolsillo magnético de acceso rápido y correa desmontable.",
    specs: [
      ["NYLON CORDURA® 1000D", "RECUBRIMIENTO REPELENTE AL AGUA"],
      ["CIERRES SELLADOS YKK®", "TIRADORES TÁCTICOS ANTIDESLIZANTES"],
      ["ORGANIZADOR INTERNO", "DIVISIÓN PARA MÓVIL Y BILLETERA"],
      ["CORREA REGULABLE", "HEBILLA RÁPIDA TALLA ÚNICA"]
    ]
  }
].map((item) => {
  const anchors = SILHOUETTE_ANCHORS[item.silhouette] || SILHOUETTE_ANCHORS.terrace;
  const isMainCategory =
    item.category === "Calzado" || item.category === "Ropa" || item.category === "Accesorios";
  const finalCategory = isMainCategory ? item.category : "Calzado";

  // Inferir swatches de color realistas a partir del colorway cuando no se definieron explícitamente
  function inferColorSwatches(colorwayStr) {
    const lower = String(colorwayStr || "").toLowerCase();
    const palette = [
      { key: "black", name: "Black", hex: "#141417" },
      { key: "white", name: "White", hex: "#F5F5F4" },
      { key: "bone", name: "Off-White", hex: "#EAE6DF" },
      { key: "cream", name: "Cream", hex: "#EFECE6" },
      { key: "sail", name: "Sail", hex: "#F3EFE6" },
      { key: "grey", name: "Grey", hex: "#71717A" },
      { key: "silver", name: "Metallic Silver", hex: "#A1A1AA" },
      { key: "chrome", name: "Chrome", hex: "#D4D4D8" },
      { key: "blue", name: "Cobalt Blue", hex: "#1D4ED8" },
      { key: "navy", name: "Navy", hex: "#1E3A8A" },
      { key: "red", name: "Varsity Red", hex: "#DC2626" },
      { key: "burgundy", name: "Burgundy", hex: "#7F1D1D" },
      { key: "green", name: "Pine Green", hex: "#15803D" },
      { key: "olive", name: "Olive", hex: "#4D5D53" },
      { key: "mocha", name: "Dark Mocha", hex: "#5C4033" },
      { key: "gum", name: "Gum Sole", hex: "#B45309" },
      { key: "yellow", name: "Cyber Yellow", hex: "#EAB308" },
      { key: "orange", name: "Signal Orange", hex: "#FF4500" }
    ];
    const found = [];
    palette.forEach((p) => {
      if (lower.includes(p.key) && found.length < 3) {
        found.push({ name: p.name, hex: p.hex });
      }
    });
    if (found.length === 0) {
      found.push({ name: colorwayStr || "Original", hex: "#27272A" }, { name: "Detail", hex: "#E4E4E7" });
    } else if (found.length === 1) {
      found.push({ name: "Contrast", hex: found[0].hex === "#F5F5F4" ? "#18181B" : "#F4F4F5" });
    }
    return found;
  }

  // Fotos secundarias de hover en calzado con vistas multi-ángulo disponibles
  let defaultHover = item.imageHover || "";
  if (!defaultHover && item.id === 20) defaultHover = "Fotos/visor-02-front.jpg";
  if (!defaultHover && item.id === 8) defaultHover = "Fotos/drop-banner-jordan.jpg";

  return {
    ...item,
    active: item.active !== false,
    category: finalCategory,
    subCategory: item.subCategory || (!isMainCategory ? item.category : "Edición Verificada"),
    fit:
      item.fit ||
      (finalCategory === "Calzado"
        ? "True to Size"
        : finalCategory === "Ropa"
        ? "Regular"
        : "Ajuste Universal"),
    imageHover: defaultHover,
    colors: Array.isArray(item.colors) && item.colors.length > 0 ? item.colors : inferColorSwatches(item.colorway),
    isNewDrop: Boolean(item.isNewDrop || [8, 20, 23, 26, 27, 28, 29].includes(Number(item.id))),
    annotations: item.specs.map((pair, idx) => ({
      ...anchors[idx],
      title: pair[0],
      detail: pair[1]
    }))
  };
});

/* Guía de Medidas Inteligente para Ropa (Ancho de Pecho x Largo Total en cm) */
window.GARMENT_SIZE_GUIDE = {
  XS: { chest: "52 cm", length: "66 cm", fitNote: "1.60–1.68 m" },
  S: { chest: "55 cm", length: "69 cm", fitNote: "1.65–1.73 m" },
  M: { chest: "58 cm", length: "72 cm", fitNote: "1.70–1.78 m" },
  L: { chest: "61 cm", length: "75 cm", fitNote: "1.76–1.84 m" },
  XL: { chest: "64 cm", length: "77 cm", fitNote: "1.82–1.90 m" },
  XXL: { chest: "67 cm", length: "80 cm", fitNote: "+1.88 m" }
};
