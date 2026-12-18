// config.js — Archivo Maestro de Configuración (Marca Blanca)
const STORE_CONFIG = {
  brand: {
    name: "VÉRTICE",
    subtitle: "STREETWEAR",
    fullName: "VÉRTICE STREETWEAR",
    tagline: "EL ARCHIVO URBANO DEFINITIVO",
    location: "Acarigua-Araure, Portuguesa, Venezuela",
    coordinates: "10.5562° N, 69.2135° W",
    seriesLabel: "SERIES 01",
    badgeText: "VÉRTICE ARCHIVE • 100% VERIFIED • ACARIGUA-ARAURE •",
    instagram: "@verticestreetwear",
    schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
  },

  // Paleta de colores (se inyecta directo en CSS :root)
  theme: {
    bgMain: "#E9E9E7",      // Fondo principal gris claro
    bgSection: "#E1E1DE",   // Fondo alterno de secciones
    bgCard: "#D9D9D5",      // Fondo de tarjetas de producto
    borderTech: "#C8C8C3",  // Bordes finos 1px
    textMain: "#111111",    // Negro carbón
    textMuted: "#52525B",   // Grafito
    bgDark: "#0A0A0A",      // Bloques de alto contraste (Drop / Footer)
    accent: "#FF4500",      // Naranja señal (CTAs / Badges)
    accentHover: "#E03D00"
  },

  // Contacto y checkout por WhatsApp
  checkout: {
    whatsappNumber: "584120000000", // Reemplazar con el número real sin "+"
    currency: "USD",
    currencySymbol: "$",
    deliveryOptions: [
      {
        id: "local",
        label: "Delivery Acarigua-Araure",
        detail: "Entrega express hoy mismo • Gratis",
        cost: 0
      },
      {
        id: "national",
        label: "Envío Nacional (Zoom / MRW)",
        detail: "Collector Box doble blindaje • Toda Venezuela",
        cost: 0
      }
    ],
    messageHeader: "¡Hola! Quiero confirmar el siguiente pedido:"
  },

  // Secciones activables por cliente (para encender/apagar módulos según el plan)
  features: {
    enablePreloader: true,
    enableCustomCursor: true,
    enableBlueprintOverlay: true,
    enableSpecializedViewer: true,
    enableWeeklyDrop: true,
    enableVaultSection: true
  },

  // Rutas de los medios principales
  media: {
    heroVideo: "Fotos/video-hero-vomero.mp4",
    heroPoster: "Fotos/visor-01-side.jpg",
    dropVideo: "Fotos/video-drop-jordan.mp4",
    dropPoster: "Fotos/drop-banner-jordan.jpg",
    lookbookVideo: "Fotos/video-street-lookbook.mp4",
    aboutVault: "Fotos/about-vault.jpg",
    packaging: "Fotos/packaging-delivery.jpg",
    lookbook: "Fotos/lookbook-urban.jpg"
  },
  catalog: {
    googleSheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRY-2OjC98pBpCHggTND3MV_NcDdTFQfJS8rXVne0wPySClHJ2s8QdA5eDNRWYjT77LOACopyJ2fQwL/pub?output=csv"
  }
};

window.STORE_CONFIG = STORE_CONFIG;
