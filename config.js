// config.js — Configuración Marca Blanca Minimalista (VÉRTICE)
const STORE_CONFIG = {
  brand: {
    name: "VÉRTICE",
    subtitle: "",
    fullName: "VÉRTICE",
    tagline: "Nueva colección disponible con envío rápido y pedido directo por WhatsApp.",
    logoUrl: "",
    faviconUrl: "",
    location: "Caracas, Venezuela",
    instagram: "@vertice.studio",
    schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
  },

  // Estética Marca Blanca Minimalista (Cero degradados, neutros puros + 1 color activo)
  theme: {
    surfaceMode: "white",       // "white" (#FFFFFF fondo, #F5F5F7 tarjetas) | "soft" (#F5F5F7 fondo, #FFFFFF tarjetas)
    bgMain: "#FFFFFF",
    bgCard: "#F5F5F7",
    textMain: "#111111",
    textMuted: "#767676",
    accentPrimary: "#111111",
    accent: "#111111"
  },

  // Textos y Píldoras de Categorías editables desde el Admin (Pestaña 3)
  uiTexts: {
    searchPlaceholder: "Buscar calzado, ropa, accesorios...",
    newArrivalsTitle: "Nuevos Ingresos",
    bestSellersTitle: "Más Vendidos",
    seeAllLabel: "Ver todo",
    categoryPills: [
      "Todos",
      "Nuevos",
      "Zapatos",
      "Ropa",
      "Accesorios",
      "Nike",
      "Jordan",
      "Adidas",
      "New Balance",
      "Puma"
    ]
  },

  // Contacto, Moneda y Pedidos a WhatsApp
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
    messageHeader: "¡Hola! Quiero confirmar disponibilidad para el siguiente pedido:"
  },

  // Productos y Sincronización con Google Sheets
  catalog: {
    source: "local",            // "local" | "sheets"
    googleSheetCsvUrl: "",
    sampleGoogleSheetCsvUrl:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vRY-2OjC98pBpCHggTND3MV_NcDdTFQfJS8rXVne0wPySClHJ2s8QdA5eDNRWYjT77LOACopyJ2fQwL/pub?output=csv",
    products: null
  }
};

window.STORE_CONFIG = STORE_CONFIG;
