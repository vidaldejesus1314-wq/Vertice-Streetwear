// config.js — Archivo de Configuración de tu Tienda (VÉRTICE by Smachina)
const STORE_CONFIG = {
  brand: {
    name: "VÉRTICE",
    subtitle: "STUDIO",
    fullName: "VÉRTICE STUDIO",
    tagline: "CALZADO, ROPA Y ACCESORIOS • NUEVA COLECCIÓN",
    heroDescription:
      "Encuentra tus próximos zapatos, prendas urbanas y accesorios favoritos con envío rápido y atención directa por WhatsApp.",
    logoUrl: "",
    faviconUrl: "",
    location: "Caracas, Venezuela",
    coordinates: "10.4806° N, 66.9036° W",
    seriesLabel: "COLECCIÓN 01",
    badgeText: "VÉRTICE STUDIO • CALZADO • ROPA • ACCESORIOS •",
    instagram: "@vertice.studio",
    schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
  },

  // Colores, Estilo y Tipografía (incluye soporte para letra propia .ttf/.otf/.woff2 y Google Fonts)
  theme: {
    preset: "gallery",          // "gallery" | "architectural" | "obsidian" | "cream" | "custom"
    bgMain: "#F6F7F9",
    bgSection: "#FFFFFF",
    bgCard: "#FFFFFF",
    borderTech: "#E2E5EC",
    textMain: "#0F1115",
    textMuted: "#5E6573",
    bgDark: "#0A0A0C",
    accentPrimary: "#FF4500",
    accentSecondary: "#2563EB",
    accent: "#FF4500",
    accentHover: "#E03D00",
    fontPreset: "apple",        // "apple" | "streetwear" | "luxury" | "urban" | "google" | "custom"
    googleFontName: "",
    customFontName: "",
    customFontDataUrl: ""
  },

  // Diseño y Orden de Secciones
  layout: {
    navbarStyle: "capsule",     // "capsule" | "full" | "minimal"
    borderRadius: 16,           // 0 (Cuadradas) | 12 (Semi-redondeadas) | 24 (Muy redondeadas)
    catalogColumns: 4,          // 3 | 4
    cardStyle: "editorial",     // "editorial" | "blueprint" | "floating"
    sectionOrder: ["bento", "catalog", "outfit", "visor", "drop", "vault"],
    sectionsEnabled: {
      ticker: true,
      bento: true,
      visor: true,
      catalog: true,
      drop: true,
      outfit: true,
      vault: true
    }
  },

  // Contacto, Moneda y Pedidos a WhatsApp
  checkout: {
    whatsappNumber: "584120000000",
    currency: "USD",            // "USD" | "EUR" | "VES"
    currencySymbol: "$",        // "$" | "€" | "Bs."
    deliveryOptions: [
      {
        id: "local",
        label: "Delivery Express Local",
        detail: "Entrega rápida el mismo día • Gratis",
        cost: 0
      },
      {
        id: "national",
        label: "Envío Nacional Asegurado (Zoom / MRW)",
        detail: "Empaque de doble protección a todo el país",
        cost: 0
      }
    ],
    messageHeader: "¡Hola! Quiero confirmar disponibilidad para el siguiente pedido:"
  },

  // Módulos Activables
  features: {
    enablePreloader: true,
    enableCustomCursor: false,
    enableBlueprintOverlay: true,
    enableSpecializedViewer: true,
    enableWeeklyDrop: true,
    enableVaultSection: true
  },

  // Fotos y Videos
  media: {
    heroType: "video",          // "video" | "image"
    heroVideo: "Fotos/video-hero-vomero.mp4",
    heroImage: "Fotos/hero-streetwear.jpg",
    heroPoster: "Fotos/visor-01-side.jpg",
    bento: {
      calzadoImg: "Fotos/shoe-20.jpg",
      ropaImg: "Fotos/lookbook-urban.jpg",
      accesoriosImg: "Fotos/packaging-delivery.jpg",
      dropsImg: "Fotos/drop-banner-jordan.jpg"
    },
    dropType: "video",          // "video" | "image"
    dropVideo: "Fotos/video-drop-jordan.mp4",
    dropPoster: "Fotos/drop-banner-jordan.jpg",
    visorFrames: [
      "Fotos/visor-01-side.jpg",
      "Fotos/visor-02-front.jpg",
      "Fotos/visor-03-rear.jpg",
      "Fotos/visor-04-top.jpg"
    ],
    outfitImage: "Fotos/hero-streetwear.jpg",
    lookbookVideo: "Fotos/video-street-lookbook.mp4",
    aboutVault: "Fotos/about-vault.jpg",
    packaging: "Fotos/packaging-delivery.jpg",
    lookbook: "Fotos/lookbook-urban.jpg",
    heroThumb: "Fotos/hero-streetwear.jpg"
  },

  // Elementos Decorativos
  widgets: {
    ticker: {
      enabled: true,
      text: "ENVÍOS SEGUROS A TODO EL PAÍS • NUEVOS LANZAMIENTOS CADA VIERNES • PEDIDOS DIRECTOS A WHATSAPP"
    },
    rotatingSeal: {
      enabled: true,
      text: "VÉRTICE STUDIO • 100% ORIGINAL • ZAPATOS Y ROPA •",
      placement: "both"         // "hero" | "visor" | "both"
    },
    techGrid: {
      enabled: true,
      opacity: 0.04
    },
    marquee: {
      enabled: true,
      text: "CALZADO (38–44) • ROPA URBANA (XS–XXL) • ACCESORIOS • NIKE • AIR JORDAN • ADIDAS • NEW BALANCE • VÉRTICE ESSENTIALS"
    },
    floatingWhatsapp: {
      enabled: true,
      position: "right",        // "right" | "left"
      welcomeMessage: "¡Hola! Vi tu tienda online y quiero consultar por un producto."
    }
  },

  // Efectos y Animaciones
  animations: {
    cardHover: "tilt-3d",       // "tilt-3d" | "zoom-clean" | "border-glow" | "image-swap"
    buttonStyle: "fill-sweep",  // "fill-sweep" | "magnetic" | "neon-glow" | "scale-clean"
    scrollReveal: "slide-up",   // "slide-up" | "fade-smooth" | "zoom-in" | "none"
    preloader: "minimal-bar",   // "split-curtain" | "minimal-bar" | "logo-pulse" | "disabled"
    customCursor: "native"      // "magnetic-ring" | "minimal-dot" | "native"
  },

  // Arma el Outfit
  outfit: {
    title: "Arma el Outfit",
    subtitle: "Toca cada botón (+) sobre la foto para ver las prendas del look, elegir tu talla y agregarlas a tu bolsa.",
    hotspots: [
      { id: "pin-1", x: 51, y: 18, label: "Gorra", productId: 29 },
      { id: "pin-2", x: 47, y: 42, label: "Hoodie Oversize", productId: 26 },
      { id: "pin-3", x: 53, y: 67, label: "Cargo Pants", productId: 27 },
      { id: "pin-4", x: 46, y: 88, label: "Zapatos", productId: 20 }
    ]
  },

  // Productos y Conexión con Google Sheets
  catalog: {
    source: "local",            // "local" | "sheets"
    googleSheetCsvUrl: "",
    sampleGoogleSheetCsvUrl:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vRY-2OjC98pBpCHggTND3MV_NcDdTFQfJS8rXVne0wPySClHJ2s8QdA5eDNRWYjT77LOACopyJ2fQwL/pub?output=csv",
    products: null
  }
};

window.STORE_CONFIG = STORE_CONFIG;
