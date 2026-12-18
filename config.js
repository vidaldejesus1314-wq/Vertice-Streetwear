// config.js — Archivo Maestro de Configuración SaaS Marca Blanca (VÉRTICE by Smachina)
const STORE_CONFIG = {
  brand: {
    name: "VÉRTICE",
    subtitle: "STUDIO",
    fullName: "VÉRTICE STUDIO",
    tagline: "CALZADO, ROPA Y ACCESORIOS • EDICIÓN CURADA",
    heroDescription: "Piezas seleccionadas de calzado, indumentaria y accesorios con disponibilidad inmediata y atención directa por WhatsApp.",
    logoUrl: "",
    location: "Caracas, Distrito Capital, Venezuela",
    coordinates: "10.4806° N, 66.9036° W",
    seriesLabel: "COLECCIÓN 01",
    badgeText: "CATÁLOGO VERIFICADO • CALZADO • ROPA • ACCESORIOS •",
    instagram: "@vertice.studio",
    schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
  },

  // Estética Neutra Ultra Limpia + Color Activo Dinámico (--accent)
  theme: {
    bgMain: "#F8F9FA",      // Gris ultra limpio tipo Apple
    bgSection: "#FFFFFF",   // Blanco puro para contraste limpio
    bgCard: "#FFFFFF",      // Tarjetas blancas minimalistas
    borderTech: "#E2E8F0",  // Bordes sutiles 1px
    textMain: "#111111",    // Negro carbón profundo
    textMuted: "#64748B",   // Gris pizarra neutro
    bgDark: "#0A0A0A",      // Secciones de alto contraste (Drop / Footer)
    accent: "#FF4500",      // Color Activo del cliente (configurable desde Admin)
    accentHover: "#E03D00"
  },

  // Contacto y checkout directo por WhatsApp
  checkout: {
    whatsappNumber: "584120000000",
    currency: "USD",
    currencySymbol: "$",
    deliveryOptions: [
      {
        id: "local",
        label: "Delivery Express Local",
        detail: "Entrega rápida el mismo día • Gratis",
        cost: 0
      },
      {
        id: "national",
        label: "Envío Nacional (Zoom / MRW)",
        detail: "Empaque protegido a todo el país",
        cost: 0
      }
    ],
    messageHeader: "¡Hola! Quiero confirmar el siguiente pedido:"
  },

  // Módulos encendibles/apagables desde el Panel Admin
  features: {
    enablePreloader: false,
    enableCustomCursor: false,
    enableBlueprintOverlay: true,
    enableSpecializedViewer: true,
    enableWeeklyDrop: true,
    enableVaultSection: true
  },

  // Rutas de medios principales
  media: {
    heroVideo: "Fotos/video-hero-vomero.mp4",
    heroPoster: "Fotos/visor-01-side.jpg",
    dropVideo: "Fotos/video-drop-jordan.mp4",
    dropPoster: "Fotos/drop-banner-jordan.jpg",
    lookbookVideo: "Fotos/video-street-lookbook.mp4",
    aboutVault: "Fotos/about-vault.jpg",
    packaging: "Fotos/packaging-delivery.jpg",
    lookbook: "Fotos/lookbook-urban.jpg",
    heroThumb: "Fotos/hero-streetwear.jpg"
  },

  // Catálogo (soporta gestión local desde Admin o conexión CSV de Google Sheets en vivo)
  catalog: {
    source: "local", // "local" o "sheets"
    googleSheetCsvUrl: "",
    sampleGoogleSheetCsvUrl:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vRY-2OjC98pBpCHggTND3MV_NcDdTFQfJS8rXVne0wPySClHJ2s8QdA5eDNRWYjT77LOACopyJ2fQwL/pub?output=csv",
    products: null
  }
};

window.STORE_CONFIG = STORE_CONFIG;
