// config.js — Archivo Maestro de Configuración SaaS Marca Blanca Studio (VÉRTICE by Smachina)
const STORE_CONFIG = {
  brand: {
    name: "VÉRTICE",
    subtitle: "STUDIO",
    fullName: "VÉRTICE STUDIO",
    tagline: "CALZADO, STREETWEAR Y ACCESORIOS • NUEVA COLECCIÓN",
    heroDescription:
      "Curaduría especializada en sneakers verificados, prendas de alto gramaje y accesorios esenciales con pedido directo a WhatsApp.",
    logoUrl: "",
    faviconUrl: "",
    location: "Caracas, Distrito Capital, Venezuela",
    coordinates: "10.4806° N, 66.9036° W",
    seriesLabel: "SERIES 01",
    badgeText: "VÉRTICE STUDIO • CALZADO • ROPA • ACCESORIOS •",
    instagram: "@vertice.studio",
    schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
  },

  // Paleta Dual + Presets de Tema + Tipografía
  theme: {
    preset: "gallery",          // "gallery" | "architectural" | "obsidian" | "cream" | "custom"
    bgMain: "#F6F7F9",          // Fondo general limpio con profundidad
    bgSection: "#FFFFFF",       // Secciones alternas
    bgCard: "#FFFFFF",          // Fondo de tarjetas
    borderTech: "#E2E5EC",      // Bordes estructurales
    textMain: "#0F1115",        // Tinta principal
    textMuted: "#5E6573",       // Texto secundario
    bgDark: "#0A0A0C",          // Secciones alto contraste (Drop / Footer)
    accentPrimary: "#FF4500",   // Color Primario de Marca
    accentSecondary: "#2563EB", // Color Secundario de Marca (degradados, badges duales, bordes activos)
    accent: "#FF4500",          // Alias de compatibilidad
    accentHover: "#E03D00",
    fontPreset: "streetwear"    // "apple" (Inter) | "streetwear" (Space Grotesk) | "luxury" (Playfair) | "urban" (Syne)
  },

  // Estructura, Layout y Orden Dinámico de Secciones
  layout: {
    navbarStyle: "capsule",     // "capsule" | "full" | "minimal"
    borderRadius: 16,           // 0 (Recto Brutalista) | 12 (Moderno) | 24 (Suave) o valor libre px
    catalogColumns: 4,          // 3 | 4 columnas en Desktop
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

  // Contacto, Moneda y Checkout por WhatsApp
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

  // Compatibilidad directa con switches clásicos de features
  features: {
    enablePreloader: true,
    enableCustomCursor: false,
    enableBlueprintOverlay: true,
    enableSpecializedViewer: true,
    enableWeeklyDrop: true,
    enableVaultSection: true
  },

  // Multimedia Editable (Fotos y Videos)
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

  // Elementos Gráficos & Widgets
  widgets: {
    ticker: {
      enabled: true,
      text: "ENVÍOS SEGUROS A TODO EL PAÍS • NUEVOS DROPS DE CALZADO Y STREETWEAR CADA VIERNES • ATENCIÓN INMEDIATA POR WHATSAPP"
    },
    rotatingSeal: {
      enabled: true,
      text: "VÉRTICE STUDIO • 100% VERIFIED • CALZADO & STREETWEAR •",
      placement: "both"         // "hero" | "visor" | "both"
    },
    techGrid: {
      enabled: true,
      opacity: 0.04             // 0.01 a 0.15
    },
    marquee: {
      enabled: true,
      text: "CALZADO (38–44 EUR) • STREETWEAR (XS–XXL) • ACCESORIOS • NIKE • AIR JORDAN • ADIDAS ORIGINALS • NEW BALANCE • VÉRTICE ESSENTIALS • ASICS • PUMA"
    },
    floatingWhatsapp: {
      enabled: true,
      position: "right",        // "right" | "left"
      welcomeMessage: "¡Hola! Vi su tienda online y quisiera atención personalizada."
    }
  },

  // Animaciones, Hovers, Preloader y Cursor
  animations: {
    cardHover: "tilt-3d",       // "tilt-3d" | "zoom-clean" | "border-glow" | "image-swap"
    buttonStyle: "fill-sweep",  // "fill-sweep" | "magnetic" | "neon-glow" | "scale-clean"
    scrollReveal: "slide-up",   // "slide-up" | "fade-smooth" | "zoom-in" | "none"
    preloader: "minimal-bar",   // "split-curtain" | "minimal-bar" | "logo-pulse" | "disabled"
    customCursor: "native"      // "magnetic-ring" | "minimal-dot" | "native"
  },

  // Sección Interactiva "Completa el Outfit" (Shop the Look)
  outfit: {
    title: "Completa el Outfit",
    subtitle: "Toca los pines pulsantes (+) sobre el look editorial para inspeccionar cada prenda y agregarla directo a tu bolsa.",
    hotspots: [
      { id: "pin-1", x: 51, y: 18, label: "Gorra", productId: 29 },
      { id: "pin-2", x: 47, y: 42, label: "Hoodie Oversize", productId: 26 },
      { id: "pin-3", x: 53, y: 67, label: "Cargo Pants", productId: 27 },
      { id: "pin-4", x: 46, y: 88, label: "Sneakers", productId: 20 }
    ]
  },

  // Catálogo Inteligente (Tabla Local o Google Sheets CSV)
  catalog: {
    source: "local",            // "local" | "sheets"
    googleSheetCsvUrl: "",
    sampleGoogleSheetCsvUrl:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vRY-2OjC98pBpCHggTND3MV_NcDdTFQfJS8rXVne0wPySClHJ2s8QdA5eDNRWYjT77LOACopyJ2fQwL/pub?output=csv",
    products: null
  }
};

window.STORE_CONFIG = STORE_CONFIG;
