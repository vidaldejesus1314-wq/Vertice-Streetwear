/* ==========================================================================
   VÉRTICE SAAS MARCA BLANCA STUDIO — MOBILE-FIRST STOREFRONT ENGINE (app.js)
   Paleta Dual • Bento Grid • Catálogo 2 Cols Móvil • Swipe/Tap 2ª Foto
   Quick-View Bottom Sheet 92vh • Completa el Outfit • Visor 360° Táctil
   Google Sheets CSV • Tipografía Propia • Carrito WhatsApp • Live Preview
   ========================================================================== */

(function () {
  "use strict";

  const SAAS_STORAGE_KEY = "VERTICE_SAAS_CONFIG";

  function readSavedSaasConfig() {
    try {
      const raw = localStorage.getItem(SAAS_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (err) {
      console.warn("[VÉRTICE Studio] Error al leer VERTICE_SAAS_CONFIG:", err);
      return null;
    }
  }

  const FILE_CONFIG =
    window.STORE_CONFIG || (typeof STORE_CONFIG !== "undefined" ? STORE_CONFIG : {});
  const SAVED_CONFIG = readSavedSaasConfig();
  const LEGACY_CONFIG = window.VERTICE_CONFIG || {};

  function mergeSection(defaults, fileSec, savedSec) {
    return Object.assign({}, defaults, fileSec || {}, savedSec || {});
  }

  function darkenHexColor(hexValue, factor = 0.14) {
    if (!hexValue || typeof hexValue !== "string") return "#E03D00";
    const clean = hexValue.trim().replace(/^#/, "");
    let full = clean;
    if (clean.length === 3) {
      full = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return hexValue;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (lum < 0.12) {
      const nr = Math.min(255, r + 40);
      const ng = Math.min(255, g + 40);
      const nb = Math.min(255, b + 40);
      return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    }
    const nr = Math.max(0, Math.round(r * (1 - factor)));
    const ng = Math.max(0, Math.round(g * (1 - factor)));
    const nb = Math.max(0, Math.round(b * (1 - factor)));
    return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }

  /* Configuración unificada con soporte completo del Admin Studio */
  const STORE = {
    brand: mergeSection(
      {
        name: "VÉRTICE",
        subtitle: "STUDIO",
        fullName: "",
        tagline: "CALZADO, STREETWEAR Y ACCESORIOS • NUEVA COLECCIÓN",
        heroDescription:
          "Curaduría especializada en sneakers verificados, prendas de alto gramaje y accesorios esenciales con pedido directo a WhatsApp.",
        logoUrl: "",
        faviconUrl: "",
        location: LEGACY_CONFIG.location || "Caracas, Distrito Capital, Venezuela",
        coordinates: LEGACY_CONFIG.coordinates || "10.4806° N, 66.9036° W",
        seriesLabel: "SERIES 01",
        badgeText: "VÉRTICE STUDIO • CALZADO • ROPA • ACCESORIOS •",
        instagram: "@vertice.studio",
        schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
      },
      FILE_CONFIG.brand,
      SAVED_CONFIG && SAVED_CONFIG.brand
    ),
    theme: mergeSection(
      {
        preset: "gallery",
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
        accentHover: "",
        fontPreset: "streetwear"
      },
      FILE_CONFIG.theme,
      SAVED_CONFIG && SAVED_CONFIG.theme
    ),
    layout: mergeSection(
      {
        navbarStyle: "capsule",
        borderRadius: 16,
        catalogColumns: 4,
        cardStyle: "editorial",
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
      FILE_CONFIG.layout,
      SAVED_CONFIG && SAVED_CONFIG.layout
    ),
    checkout: mergeSection(
      {
        whatsappNumber: LEGACY_CONFIG.whatsappNumber || "584120000000",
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
            label: "Envío Nacional Asegurado (Zoom / MRW)",
            detail: "Empaque de doble protección a todo el país",
            cost: 0
          }
        ],
        messageHeader: "¡Hola! Quiero confirmar disponibilidad para el siguiente pedido:"
      },
      FILE_CONFIG.checkout,
      SAVED_CONFIG && SAVED_CONFIG.checkout
    ),
    features: mergeSection(
      {
        enablePreloader: true,
        enableCustomCursor: false,
        enableBlueprintOverlay: true,
        enableSpecializedViewer: true,
        enableWeeklyDrop: true,
        enableVaultSection: true
      },
      FILE_CONFIG.features,
      SAVED_CONFIG && SAVED_CONFIG.features
    ),
    media: mergeSection(
      {
        heroType: "video",
        heroVideo: "Fotos/video-hero-vomero.mp4",
        heroImage: "Fotos/hero-streetwear.jpg",
        heroPoster: "Fotos/visor-01-side.jpg",
        bento: {
          calzadoImg: "Fotos/shoe-20.jpg",
          ropaImg: "Fotos/lookbook-urban.jpg",
          accesoriosImg: "Fotos/packaging-delivery.jpg",
          dropsImg: "Fotos/drop-banner-jordan.jpg"
        },
        dropType: "video",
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
        lookbook: "Fotos/lookbook-urban.jpg"
      },
      FILE_CONFIG.media,
      SAVED_CONFIG && SAVED_CONFIG.media
    ),
    widgets: {
      ticker: mergeSection(
        {
          enabled: true,
          text: "ENVÍOS SEGUROS A TODO EL PAÍS • NUEVOS DROPS DE CALZADO Y STREETWEAR CADA VIERNES • ATENCIÓN INMEDIATA POR WHATSAPP"
        },
        FILE_CONFIG.widgets && FILE_CONFIG.widgets.ticker,
        SAVED_CONFIG && SAVED_CONFIG.widgets && SAVED_CONFIG.widgets.ticker
      ),
      rotatingSeal: mergeSection(
        {
          enabled: true,
          text: "VÉRTICE STUDIO • 100% VERIFIED • CALZADO & STREETWEAR •",
          placement: "both"
        },
        FILE_CONFIG.widgets && FILE_CONFIG.widgets.rotatingSeal,
        SAVED_CONFIG && SAVED_CONFIG.widgets && SAVED_CONFIG.widgets.rotatingSeal
      ),
      techGrid: mergeSection(
        { enabled: true, opacity: 0.04 },
        FILE_CONFIG.widgets && FILE_CONFIG.widgets.techGrid,
        SAVED_CONFIG && SAVED_CONFIG.widgets && SAVED_CONFIG.widgets.techGrid
      ),
      marquee: mergeSection(
        {
          enabled: true,
          text: "CALZADO (38–44 EUR) • STREETWEAR (XS–XXL) • ACCESORIOS • NIKE • AIR JORDAN • ADIDAS ORIGINALS • NEW BALANCE • VÉRTICE ESSENTIALS"
        },
        FILE_CONFIG.widgets && FILE_CONFIG.widgets.marquee,
        SAVED_CONFIG && SAVED_CONFIG.widgets && SAVED_CONFIG.widgets.marquee
      ),
      floatingWhatsapp: mergeSection(
        {
          enabled: true,
          position: "right",
          welcomeMessage: "¡Hola! Vi su tienda online y quisiera atención personalizada."
        },
        FILE_CONFIG.widgets && FILE_CONFIG.widgets.floatingWhatsapp,
        SAVED_CONFIG && SAVED_CONFIG.widgets && SAVED_CONFIG.widgets.floatingWhatsapp
      )
    },
    animations: mergeSection(
      {
        cardHover: "tilt-3d",
        buttonStyle: "fill-sweep",
        scrollReveal: "slide-up",
        preloader: "minimal-bar",
        customCursor: "native"
      },
      FILE_CONFIG.animations,
      SAVED_CONFIG && SAVED_CONFIG.animations
    ),
    outfit: mergeSection(
      {
        title: "Completa el Outfit",
        subtitle:
          "Toca los pines pulsantes (+) sobre el look editorial para inspeccionar cada prenda y agregarla directo a tu bolsa.",
        hotspots: [
          { id: "pin-1", x: 51, y: 18, label: "Gorra", productId: 29 },
          { id: "pin-2", x: 47, y: 42, label: "Hoodie Oversize", productId: 26 },
          { id: "pin-3", x: 53, y: 67, label: "Cargo Pants", productId: 27 },
          { id: "pin-4", x: 46, y: 88, label: "Sneakers", productId: 20 }
        ]
      },
      FILE_CONFIG.outfit,
      SAVED_CONFIG && SAVED_CONFIG.outfit
    ),
    catalog: mergeSection(
      {
        source: "local",
        googleSheetCsvUrl: "",
        products: null
      },
      FILE_CONFIG.catalog,
      SAVED_CONFIG && SAVED_CONFIG.catalog
    )
  };

  // Normalizar sub-objetos anidados de layout y media
  STORE.layout.sectionsEnabled = Object.assign(
    {
      ticker: true,
      bento: true,
      visor: true,
      catalog: true,
      drop: true,
      outfit: true,
      vault: true
    },
    (FILE_CONFIG.layout && FILE_CONFIG.layout.sectionsEnabled) || {},
    (SAVED_CONFIG && SAVED_CONFIG.layout && SAVED_CONFIG.layout.sectionsEnabled) || {}
  );

  STORE.media.bento = Object.assign(
    {
      calzadoImg: "Fotos/shoe-20.jpg",
      ropaImg: "Fotos/lookbook-urban.jpg",
      accesoriosImg: "Fotos/packaging-delivery.jpg",
      dropsImg: "Fotos/drop-banner-jordan.jpg"
    },
    (FILE_CONFIG.media && FILE_CONFIG.media.bento) || {},
    (SAVED_CONFIG && SAVED_CONFIG.media && SAVED_CONFIG.media.bento) || {}
  );

  // Sincronizar accentPrimary <-> accent
  if (SAVED_CONFIG && SAVED_CONFIG.theme) {
    if (SAVED_CONFIG.theme.accentPrimary) {
      STORE.theme.accent = SAVED_CONFIG.theme.accentPrimary;
    } else if (SAVED_CONFIG.theme.accent) {
      STORE.theme.accentPrimary = SAVED_CONFIG.theme.accent;
    }
  } else {
    STORE.theme.accentPrimary = STORE.theme.accentPrimary || STORE.theme.accent || "#FF4500";
    STORE.theme.accent = STORE.theme.accentPrimary;
  }

  STORE.theme.accentHover = darkenHexColor(STORE.theme.accentPrimary);

  if (!STORE.brand.fullName || (SAVED_CONFIG && SAVED_CONFIG.brand && SAVED_CONFIG.brand.name)) {
    STORE.brand.fullName = [STORE.brand.name, STORE.brand.subtitle]
      .filter(Boolean)
      .join(" ")
      .trim();
  }

  const SIZE_CHART = FILE_CONFIG.sizeChart ||
    LEGACY_CONFIG.sizeChart || {
      38: { eur: 38, us: "6", cm: "24.0" },
      39: { eur: 39, us: "6.5", cm: "24.5" },
      40: { eur: 40, us: "7.5", cm: "25.5" },
      41: { eur: 41, us: "8", cm: "26.0" },
      42: { eur: 42, us: "9", cm: "27.0" },
      43: { eur: 43, us: "10", cm: "27.5" },
      44: { eur: 44, us: "11", cm: "28.0" }
    };

  const GARMENT_GUIDE = window.GARMENT_SIZE_GUIDE || {
    XS: { chest: "52 cm", length: "66 cm", fitNote: "1.60–1.68 m" },
    S: { chest: "55 cm", length: "69 cm", fitNote: "1.65–1.73 m" },
    M: { chest: "58 cm", length: "72 cm", fitNote: "1.70–1.78 m" },
    L: { chest: "61 cm", length: "75 cm", fitNote: "1.76–1.84 m" },
    XL: { chest: "64 cm", length: "77 cm", fitNote: "1.82–1.90 m" },
    XXL: { chest: "67 cm", length: "80 cm", fitNote: "+1.88 m" }
  };

  const FOOTWEAR_SIZES = ["38", "39", "40", "41", "42", "43", "44"];
  const APPAREL_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
  const CORE_APPAREL_SIZES = ["S", "M", "L", "XL"];
  const ACCESSORY_SIZES = ["Talla Única"];

  const VISOR_DATA = window.VISOR_DATA || window.VISOR_360_DATA;
  const DROP_DATA = window.WEEKLY_DROP_DATA;
  const FALLBACK_PRODUCTS = Array.isArray(window.CATALOG_PRODUCTS) ? window.CATALOG_PRODUCTS : [];
  let PRODUCTS = FALLBACK_PRODUCTS;

  const BRAND_SLUG =
    (STORE.brand.name || "store")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "store";
  const CART_STORAGE_KEY =
    BRAND_SLUG === "vertice" ? "vertice_studio_cart_v3" : `${BRAND_SLUG}_studio_cart_v3`;

  const IS_TOUCH_DEVICE = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const IS_FINE_POINTER =
    !IS_TOUCH_DEVICE && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const IS_IN_PREVIEW =
    window.self !== window.top ||
    new URLSearchParams(window.location.search).get("preview") === "1";

  let loadedCustomFontDataUrl = "";
  let loadedGoogleFontName = "";

  const state = {
    filters: {
      search: "",
      brand: "Todas",
      category: "Todas",
      size: "Todas"
    },
    outfit: {
      activePinIndex: 0,
      selectedSize: null
    },
    visor: {
      currentFrame: 0,
      angle: 0,
      velocity: 0,
      targetSnapAngle: null,
      isDragging: false,
      hoverTiltX: 0,
      hoverTiltY: 0,
      curTiltX: 0,
      curTiltY: 0,
      selectedHotspotIndex: 0,
      selectedSize: null,
      blueprintVisible: STORE.features.enableBlueprintOverlay !== false,
      lastManualInteraction: 0
    },
    drop: {
      selectedSize: null
    },
    quickView: {
      product: null,
      selectedSize: null,
      selectedColor: null,
      photoIndex: 0,
      guideOpen: false,
      blueprintVisible: STORE.features.enableBlueprintOverlay !== false
    },
    cart: []
  };

  /* ========================================================================
     1. TEMA DUAL, TIPOGRAFÍA, LAYOUT Y GEOMETRÍA DINÁMICA
     ======================================================================== */
  function colorToRgbTuple(colorValue) {
    if (!colorValue || typeof colorValue !== "string") return null;
    const trimmed = colorValue.trim();
    const hexMatch = trimmed.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
    if (hexMatch) {
      let hex = hexMatch[1];
      if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      }
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16)
      ];
    }
    const rgbMatch = trimmed.match(/rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)/i);
    if (rgbMatch) {
      return [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
    }
    return null;
  }

  const FONT_STACKS = {
    apple: {
      display: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
    },
    streetwear: {
      display: "'Space Grotesk', 'Inter', sans-serif",
      body: "'Inter', -apple-system, sans-serif"
    },
    luxury: {
      display: "'Playfair Display', Georgia, serif",
      body: "'Inter', -apple-system, sans-serif"
    },
    urban: {
      display: "'Syne', 'Space Grotesk', sans-serif",
      body: "'Inter', -apple-system, sans-serif"
    }
  };

  async function applyDynamicTypography(t) {
    const rootStyle = document.documentElement.style;
    if (t.fontPreset === "custom" && t.customFontDataUrl) {
      try {
        if (loadedCustomFontDataUrl !== t.customFontDataUrl && typeof FontFace !== "undefined") {
          const face = new FontFace("VerticeCustomFont", `url(${t.customFontDataUrl})`);
          const loaded = await face.load();
          document.fonts.add(loaded);
          loadedCustomFontDataUrl = t.customFontDataUrl;
        }
        rootStyle.setProperty("--font-display", "'VerticeCustomFont', 'Inter', sans-serif");
        rootStyle.setProperty("--font-body", "'VerticeCustomFont', 'Inter', sans-serif");
        return;
      } catch (err) {
        console.warn("[Tipografía] No se pudo cargar la fuente personalizada:", err);
      }
    }

    if (t.fontPreset === "google" && t.googleFontName && t.googleFontName.trim()) {
      const cleanName = t.googleFontName.trim().replace(/['"]/g, "");
      const linkEl = document.getElementById("dynamic-google-font");
      if (linkEl && loadedGoogleFontName !== cleanName) {
        const encoded = encodeURIComponent(cleanName).replace(/%20/g, "+");
        linkEl.href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;500;600;700;800&display=swap`;
        loadedGoogleFontName = cleanName;
      }
      rootStyle.setProperty("--font-display", `'${cleanName}', 'Inter', sans-serif`);
      rootStyle.setProperty("--font-body", `'${cleanName}', 'Inter', sans-serif`);
      return;
    }

    const fontChoice = FONT_STACKS[t.fontPreset] || FONT_STACKS.apple;
    rootStyle.setProperty("--font-display", fontChoice.display);
    rootStyle.setProperty("--font-body", fontChoice.body);
  }

  function applyStoreThemeAndLayout() {
    const rootStyle = document.documentElement.style;
    const t = STORE.theme;
    const l = STORE.layout;
    const a = STORE.animations;

    const primary = t.accentPrimary || t.accent || "#FF4500";
    const secondary = t.accentSecondary || "#2563EB";
    const hover = darkenHexColor(primary);

    const themeMap = [
      ["--bg-main", t.bgMain],
      ["--bg-section", t.bgSection],
      ["--bg-card", t.bgCard],
      ["--border-tech", t.borderTech],
      ["--text-main", t.textMain],
      ["--text-muted", t.textMuted],
      ["--bg-dark", t.bgDark],
      ["--accent-primary", primary],
      ["--accent-secondary", secondary],
      ["--accent", primary],
      ["--accent-hover", hover]
    ];

    themeMap.forEach(([cssVar, val]) => {
      if (val) {
        rootStyle.setProperty(cssVar, val);
        const tuple = colorToRgbTuple(val);
        if (tuple) {
          rootStyle.setProperty(`${cssVar}-rgb`, `${tuple[0]} ${tuple[1]} ${tuple[2]}`);
        }
      }
    });

    const primaryTuple = colorToRgbTuple(primary);
    if (primaryTuple) {
      const lum =
        (0.299 * primaryTuple[0] + 0.587 * primaryTuple[1] + 0.114 * primaryTuple[2]) / 255;
      rootStyle.setProperty("--accent-on-dark", lum < 0.18 ? "#FFFFFF" : primary);
    }

    // Tipografía (Presets, Google Fonts o Letra Propia subida via FontFace API)
    applyDynamicTypography(t);

    // Border Radius (0px Recto Brutalista | 12px Moderno | 24px Suave | Libre)
    const radiusPx = Math.max(0, Number(l.borderRadius ?? 16));
    const innerPx = radiusPx === 0 ? 0 : Math.max(6, Math.round(radiusPx * 0.72));
    const btnRadius = radiusPx === 0 ? "0px" : radiusPx >= 20 ? "9999px" : `${radiusPx}px`;
    rootStyle.setProperty("--radius-card", `${radiusPx}px`);
    rootStyle.setProperty("--radius-inner", `${innerPx}px`);
    rootStyle.setProperty("--radius-btn", btnRadius);

    // Retícula arquitectónica
    const gridCfg = STORE.widgets.techGrid;
    rootStyle.setProperty("--grid-opacity", String(Number(gridCfg.opacity) || 0.04));

    if (document.body) {
      document.body.classList.toggle("grid-disabled", gridCfg.enabled === false);
      document.body.setAttribute("data-navbar-style", l.navbarStyle || "capsule");
      document.body.setAttribute("data-card-style", l.cardStyle || "editorial");
      document.body.setAttribute("data-card-hover", a.cardHover || "tilt-3d");
      document.body.setAttribute("data-btn-style", a.buttonStyle || "fill-sweep");
      document.body.setAttribute("data-scroll-reveal", a.scrollReveal || "slide-up");
      document.body.setAttribute(
        "data-cursor-mode",
        IS_FINE_POINTER ? a.customCursor || "native" : "native"
      );
      if (!IS_FINE_POINTER) {
        document.body.classList.remove("custom-cursor-ready");
      }
    }

    // Favicon (custom URL o SVG dinámico con color primario)
    const faviconEl = document.getElementById("dynamic-favicon");
    if (faviconEl) {
      if (STORE.brand.faviconUrl && STORE.brand.faviconUrl.trim()) {
        faviconEl.removeAttribute("type");
        faviconEl.href = STORE.brand.faviconUrl.trim();
      } else {
        faviconEl.type = "image/svg+xml";
        const favColor =
          primaryTuple &&
          (0.299 * primaryTuple[0] + 0.587 * primaryTuple[1] + 0.114 * primaryTuple[2]) / 255 <
            0.18
            ? "%23FFFFFF"
            : encodeURIComponent(primary);
        faviconEl.href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230F1115'/%3E%3Cpath d='M14 16L32 50L50 16' fill='none' stroke='%23FFFFFF' stroke-width='5.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='32' cy='51' r='4.5' fill='${favColor}'/%3E%3C/svg%3E`;
      }
    }
  }

  applyStoreThemeAndLayout();

  /* ========================================================================
     2. REORDENAMIENTO DE SECCIONES, WIDGETS Y MULTIMEDIA
     ======================================================================== */
  function parseLocationParts(locationStr) {
    const raw = String(locationStr || "").trim();
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cityRaw = parts[0] || raw || "Tienda Online";
    const regionRaw = parts[1] || cityRaw;
    const countryRaw = parts[2] || (parts.length === 2 ? parts[1] : "");
    return {
      cityRaw,
      regionRaw,
      countryRaw,
      cityUpper: cityRaw.toUpperCase(),
      regionCountryUpper: [regionRaw, countryRaw].filter(Boolean).join(", ").toUpperCase()
    };
  }

  function getSanitizedWhatsAppNumber() {
    return String(STORE.checkout.whatsappNumber || "").replace(/[^0-9]/g, "");
  }

  function applySectionsOrderAndVisibility() {
    const l = STORE.layout;
    const enabledMap = Object.assign({}, l.sectionsEnabled);

    if (STORE.features.enableSpecializedViewer === false) enabledMap.visor = false;
    if (STORE.features.enableWeeklyDrop === false) enabledMap.drop = false;
    if (STORE.features.enableVaultSection === false) enabledMap.vault = false;

    // 1. Ticker Superior
    const tickerEl = document.getElementById("section-ticker");
    const tickerOn = enabledMap.ticker !== false && STORE.widgets.ticker.enabled !== false;
    if (tickerEl) {
      tickerEl.style.display = tickerOn ? "" : "none";
    }
    document.body.classList.toggle("has-ticker", tickerOn);

    // 2. Reordenar secciones dentro de #reorderable-sections
    const container = document.getElementById("reorderable-sections");
    if (container && Array.isArray(l.sectionOrder)) {
      l.sectionOrder.forEach((secId) => {
        if (secId === "ticker") return;
        const secEl = container.querySelector(`[data-section-id="${secId}"]`);
        if (secEl) {
          container.appendChild(secEl);
        }
      });
    }

    // 3. Mostrar/ocultar cada sección y sus enlaces del navbar + cajón lateral móvil
    ["bento", "catalog", "outfit", "visor", "drop", "vault"].forEach((secId) => {
      const isOn = enabledMap[secId] !== false;
      document.querySelectorAll(`[data-section-id="${secId}"]`).forEach((el) => {
        el.style.display = isOn ? "" : "none";
      });
      document.querySelectorAll(`[data-nav-for="${secId}"]`).forEach((navLink) => {
        navLink.style.display = isOn ? "" : "none";
      });
    });

    // 4. Columnas del catálogo: SIEMPRE 2 columnas en móvil (grid-cols-2 gap-3) y 3 o 4 en Desktop
    const grid = document.getElementById("catalog-grid");
    if (grid) {
      const cols = Number(l.catalogColumns) === 3 ? 3 : 4;
      grid.className =
        cols === 3
          ? "catalog-card-perspective mt-6 sm:mt-9 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7"
          : "catalog-card-perspective mt-6 sm:mt-9 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6";
    }

    // 5. Etiquetas de Estilo Técnico en Fotos (encendido / apagado en vivo)
    const bpEnabled = STORE.features.enableBlueprintOverlay !== false;
    state.visor.blueprintVisible = bpEnabled;
    state.quickView.blueprintVisible = bpEnabled;
    const visorBpToggle = document.getElementById("visor-blueprint-toggle");
    const visorBpTop = document.getElementById("visor-bp-overlay-top");
    const qvToggleBp = document.getElementById("qv-toggle-blueprint");
    const qvCanvas = document.getElementById("qv-blueprint-canvas");
    if (visorBpToggle) visorBpToggle.style.display = bpEnabled ? "" : "none";
    if (visorBpTop) visorBpTop.style.opacity = bpEnabled ? "1" : "0";
    if (qvToggleBp) qvToggleBp.style.display = bpEnabled ? "" : "none";
    if (qvCanvas) qvCanvas.classList.toggle("blueprint-muted", !bpEnabled);
  }

  function applyWidgetsBrandAndMedia() {
    const b = STORE.brand;
    const c = STORE.checkout;
    const m = STORE.media;
    const w = STORE.widgets;
    const loc = parseLocationParts(b.location);

    document.title = [b.fullName || b.name, b.tagline ? `— ${b.tagline}` : ""]
      .filter(Boolean)
      .join(" ");

    const metaDesc = document.getElementById("meta-description");
    if (metaDesc) {
      metaDesc.setAttribute("content", `${b.fullName || b.name} — ${b.heroDescription || b.tagline}`);
    }

    // Logo dinámico
    const logoUrl = String(b.logoUrl || "").trim();
    const navLogo = document.getElementById("navbar-brand-logo");
    const navSvg = document.getElementById("navbar-brand-svg");
    const footerLogo = document.getElementById("footer-brand-logo");
    const footerInitial = document.getElementById("footer-brand-initial");

    if (logoUrl) {
      if (navLogo) {
        navLogo.src = logoUrl;
        navLogo.classList.remove("hidden");
      }
      if (navSvg) navSvg.classList.add("hidden");
      if (footerLogo) {
        footerLogo.src = logoUrl;
        footerLogo.classList.remove("hidden");
      }
      if (footerInitial) footerInitial.classList.add("hidden");
    } else {
      if (navLogo) navLogo.classList.add("hidden");
      if (navSvg) navSvg.classList.remove("hidden");
      if (footerLogo) footerLogo.classList.add("hidden");
      if (footerInitial) {
        footerInitial.textContent = (b.name || "V").trim().charAt(0).toUpperCase();
        footerInitial.classList.remove("hidden");
      }
    }

    const subtitleClean = b.subtitle
      ? b.subtitle.endsWith(".")
        ? b.subtitle
        : `${b.subtitle}.`
      : "";

    const sealText = w.rotatingSeal.text || b.badgeText;

    const textBindings = {
      "brand-name": b.name,
      "brand-fullname": b.fullName || b.name,
      "brand-subtitle-dot": subtitleClean,
      "hero-tagline": b.tagline,
      "hero-description": b.heroDescription,
      "brand-sys-header": `${b.name} // STUDIO`,
      "fullname-archive": `${b.fullName || b.name} • SHOWCASE`,
      "brand-visor-header": `${b.name} // VISOR 360°`,
      "series-label": b.seriesLabel,
      "series-edition": `${b.seriesLabel} • EDICIÓN MULTIMARCA`,
      "catalog-series-vault": `// ${b.seriesLabel} • CALZADO, ROPA & ACCESORIOS`,
      coordinates: b.coordinates,
      "region-short": loc.cityUpper,
      "region-country": loc.regionCountryUpper || "ENVÍOS NACIONALES",
      "location-full": b.location,
      schedule: b.schedule,
      "seal-text": sealText,
      "drop-vault-city": `EDICIÓN LIMITADA • ${loc.cityUpper}`,
      "vault-city-tag": `03 • ${loc.cityUpper}`,
      "currency-code": c.currency
    };

    Object.entries(textBindings).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      document.querySelectorAll(`[data-cfg="${key}"]`).forEach((el) => {
        el.textContent = String(value);
      });
    });

    // Precios con símbolo de moneda configurado ($ USD / € EUR / Bs.)
    const visorPriceEl = document.getElementById("visor-price-val");
    if (visorPriceEl && VISOR_DATA) {
      visorPriceEl.textContent = `${c.currencySymbol}${VISOR_DATA.price}`;
    }
    const dropPriceEl = document.getElementById("drop-price-val");
    if (dropPriceEl && DROP_DATA) {
      dropPriceEl.textContent = `${c.currencySymbol}${DROP_DATA.price}`;
    }

    // Ticker Superior
    const tickerTrack = document.getElementById("ticker-track");
    if (tickerTrack) {
      const tText = w.ticker.text || "ENVÍOS A TODO EL PAÍS • PEDIDOS DIRECTOS POR WHATSAPP";
      const unit = `<span class="mx-6">${tText}</span><span class="text-accent-dark">★</span>`;
      tickerTrack.innerHTML = `<div class="flex items-center shrink-0">${unit.repeat(4)}</div><div class="flex items-center shrink-0" aria-hidden="true">${unit.repeat(4)}</div>`;
    }

    // Cinta Marquee Infinita
    const marqueeSec = document.getElementById("widget-marquee");
    const marqueeTrack = document.getElementById("marquee-track");
    if (marqueeSec) {
      marqueeSec.style.display = w.marquee.enabled === false ? "none" : "";
    }
    if (marqueeTrack) {
      const items = String(w.marquee.text || "CALZADO • ROPA • ACCESORIOS")
        .split("•")
        .map((s) => s.trim())
        .filter(Boolean);
      const block = items
        .map((it) => `<span class="mx-5 sm:mx-6">${it}</span><span class="text-accent-dark">•</span>`)
        .join("");
      marqueeTrack.innerHTML = `<div class="flex items-center shrink-0">${block}${block}</div><div class="flex items-center shrink-0" aria-hidden="true">${block}${block}</div>`;
    }

    // Sello Circular Giratorio (Hero / Visor / Ambos)
    const heroSeal = document.getElementById("hero-rotating-seal");
    const visorSeal = document.getElementById("visor-rotating-seal");
    const sealOn = w.rotatingSeal.enabled !== false;
    const place = w.rotatingSeal.placement || "both";
    if (heroSeal) {
      heroSeal.style.display = sealOn && (place === "hero" || place === "both") ? "" : "none";
    }
    if (visorSeal) {
      visorSeal.style.display = sealOn && (place === "visor" || place === "both") ? "" : "none";
    }

    // Multimedia Hero (Video vs Imagen)
    const heroVid = document.getElementById("hero-video-el");
    const heroImg = document.getElementById("hero-image-el");
    if (m.heroType === "image") {
      if (heroVid) {
        heroVid.pause();
        heroVid.classList.add("hidden");
      }
      if (heroImg) {
        if (m.heroImage) heroImg.src = m.heroImage;
        heroImg.classList.remove("hidden");
      }
    } else {
      if (heroImg) heroImg.classList.add("hidden");
      if (heroVid) {
        if (m.heroVideo && heroVid.getAttribute("src") !== m.heroVideo) heroVid.src = m.heroVideo;
        if (m.heroPoster) heroVid.poster = m.heroPoster;
        heroVid.classList.remove("hidden");
      }
    }

    // Multimedia Bento Grid
    const setImgSrc = (id, src) => {
      const el = document.getElementById(id);
      if (el && src) el.src = src;
    };
    setImgSrc("bento-img-calzado", m.bento.calzadoImg);
    setImgSrc("bento-img-ropa", m.bento.ropaImg);
    setImgSrc("bento-img-accesorios", m.bento.accesoriosImg);
    setImgSrc("bento-img-drops", m.bento.dropsImg);

    // Multimedia Drop (Video vs Imagen)
    const dropVid = document.getElementById("drop-video-el");
    const dropImg = document.getElementById("drop-image-el");
    if (m.dropType === "image") {
      if (dropVid) {
        dropVid.pause();
        dropVid.classList.add("hidden");
      }
      if (dropImg) {
        if (m.dropPoster) dropImg.src = m.dropPoster;
        dropImg.classList.remove("hidden");
      }
    } else {
      if (dropImg) dropImg.classList.add("hidden");
      if (dropVid) {
        if (m.dropVideo && dropVid.getAttribute("src") !== m.dropVideo) dropVid.src = m.dropVideo;
        if (m.dropPoster) dropVid.poster = m.dropPoster;
        dropVid.classList.remove("hidden");
      }
    }

    // Multimedia Visor 4 ángulos
    if (Array.isArray(m.visorFrames)) {
      m.visorFrames.forEach((frameSrc, idx) => {
        if (!frameSrc) return;
        setImgSrc(`visor-img-${idx}`, frameSrc);
        setImgSrc(`visor-thumb-img-${idx}`, frameSrc);
      });
    }

    // Multimedia Outfit & Bóveda
    setImgSrc("outfit-main-img", m.outfitImage);
    setImgSrc("vault-about-img", m.aboutVault);
    setImgSrc("vault-lookbook-img", m.lookbook);
    setImgSrc("vault-packaging-img", m.packaging);
    const lbVideo = document.getElementById("vault-lookbook-video");
    if (lbVideo) {
      if (m.lookbookVideo && lbVideo.getAttribute("src") !== m.lookbookVideo) {
        lbVideo.src = m.lookbookVideo;
      }
      if (m.lookbook) lbVideo.poster = m.lookbook;
    }

    // Footer & Botón Flotante WhatsApp (Posición Derecha o Izquierda)
    const bioEl = document.getElementById("footer-brand-bio");
    if (bioEl) {
      bioEl.textContent = `${b.fullName || b.name}: tienda online de calzado, streetwear y accesorios con atención directa por WhatsApp.`;
    }
    const copyEl = document.getElementById("footer-copyright");
    if (copyEl) {
      copyEl.textContent = `© ${new Date().getFullYear()} ${b.fullName || b.name} — Todos los derechos reservados`;
    }
    const igLink = document.getElementById("footer-ig-link");
    if (igLink) {
      if (b.instagram) {
        const cleanHandle = String(b.instagram)
          .trim()
          .replace(/^@/, "")
          .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
          .replace(/\/$/, "");
        igLink.textContent = `@${cleanHandle}`;
        igLink.href = `https://instagram.com/${cleanHandle}`;
        igLink.style.display = "";
      } else {
        igLink.style.display = "none";
      }
    }

    const waNum = getSanitizedWhatsAppNumber();
    const waMsg = encodeURIComponent(
      w.floatingWhatsapp.welcomeMessage ||
        `¡Hola equipo ${b.name}! Quisiera atención personalizada sobre su catálogo.`
    );
    const waHref = `https://wa.me/${waNum}?text=${waMsg}`;

    const footerWa = document.getElementById("footer-wa-link");
    if (footerWa) footerWa.href = waHref;

    const floatWa = document.getElementById("floating-wa-btn");
    const demoBtn = document.getElementById("floating-demo-admin-btn");
    if (floatWa) {
      floatWa.href = waHref;
      floatWa.style.display = w.floatingWhatsapp.enabled === false ? "none" : "";
      const isLeft = w.floatingWhatsapp.position === "left";
      floatWa.classList.toggle("left-3.5", isLeft);
      floatWa.classList.toggle("sm:left-5", isLeft);
      floatWa.classList.toggle("right-3.5", !isLeft);
      floatWa.classList.toggle("sm:right-5", !isLeft);
      if (demoBtn) {
        demoBtn.classList.toggle("right-3.5", isLeft);
        demoBtn.classList.toggle("sm:right-5", isLeft);
        demoBtn.classList.toggle("left-3.5", !isLeft);
        demoBtn.classList.toggle("sm:left-5", !isLeft);
      }
    }
  }

  /* ========================================================================
     3. UTILIDADES, TALLAS Y FIT INTELIGENTE
     ======================================================================== */
  function installImageExtensionFallback() {
    window.addEventListener(
      "error",
      function (e) {
        const target = e.target;
        if (target && target.tagName === "IMG" && !target.dataset.fallbackTried) {
          const src = target.getAttribute("src") || "";
          if (src.endsWith(".jpg")) {
            target.dataset.fallbackTried = "1";
            target.src = src.slice(0, -4) + ".jpeg";
          } else if (src.endsWith(".jpeg")) {
            target.dataset.fallbackTried = "1";
            target.src = src.slice(0, -5) + ".jpg";
          }
        }
      },
      true
    );
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast-notification");
    const msgEl = document.getElementById("toast-message");
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.classList.remove("opacity-0", "translate-y-3");
    toast.classList.add("opacity-100", "translate-y-0");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("opacity-0", "translate-y-3");
      toast.classList.remove("opacity-100", "translate-y-0");
    }, 2800);
  }

  function triggerSizeWarning(containerEl, alertEl) {
    if (containerEl) {
      containerEl.classList.remove("shake-warning");
      void containerEl.offsetWidth;
      containerEl.classList.add("shake-warning");
      containerEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      setTimeout(() => containerEl.classList.remove("shake-warning"), 650);
    }
    if (alertEl) alertEl.classList.remove("hidden");
  }

  function normalizeSizeToken(rawSize) {
    const str = String(rawSize || "").trim();
    if (!str) return "";
    const lower = str.toLowerCase();
    if (["unica", "única", "talla unica", "talla única", "one size", "u"].includes(lower)) {
      return "Talla Única";
    }
    if (["xs", "s", "m", "l", "xl", "xxl"].includes(lower)) {
      return lower.toUpperCase();
    }
    return str;
  }

  function sortFashionSizes(sizesArray) {
    const apparelRank = { XS: 1, S: 2, M: 3, L: 4, XL: 5, XXL: 6 };
    return [...sizesArray].sort((a, b) => {
      const sa = String(a).trim();
      const sb = String(b).trim();
      const na = Number(sa);
      const nb = Number(sb);
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      if (Number.isFinite(na)) return -1;
      if (Number.isFinite(nb)) return 1;

      const ra = apparelRank[sa.toUpperCase()] || 0;
      const rb = apparelRank[sb.toUpperCase()] || 0;
      if (ra && rb) return ra - rb;
      if (ra) return -1;
      if (rb) return 1;

      if (sa === "Talla Única" && sb !== "Talla Única") return 1;
      if (sb === "Talla Única" && sa !== "Talla Única") return -1;
      return sa.localeCompare(sb);
    });
  }

  function formatSizeEquiv(sizeVal, product) {
    const key = String(sizeVal).trim();
    const shoeInfo = SIZE_CHART[key];
    if (shoeInfo) {
      return `EUR ${shoeInfo.eur} • US ${shoeInfo.us} • ${shoeInfo.cm} cm`;
    }
    const gInfo = GARMENT_GUIDE[key.toUpperCase()];
    if (gInfo) {
      const fitTxt = product && product.fit ? ` (${product.fit})` : "";
      return `Talla ${key.toUpperCase()}${fitTxt} • Pecho ${gInfo.chest} / Largo ${gInfo.length}`;
    }
    if (key === "Talla Única") {
      return (product && product.fit) || "Ajuste Universal";
    }
    return `Talla ${key}`;
  }

  function formatSizeShortBadge(sizeVal) {
    const key = String(sizeVal).trim();
    const info = SIZE_CHART[key];
    if (info) return `EUR ${info.eur} (US ${info.us})`;
    return key;
  }

  function normalizeCategoryName(rawCategory, sizes) {
    const cat = String(rawCategory || "").trim();
    const lower = cat.toLowerCase();
    if (["calzado", "zapatos", "sneakers"].includes(lower)) return "Calzado";
    if (
      ["ropa", "streetwear", "indumentaria", "apparel"].includes(lower) ||
      lower.includes("hoodie") ||
      lower.includes("franela") ||
      lower.includes("cargo")
    ) {
      return "Ropa";
    }
    if (
      ["accesorios", "accesorio", "accessories"].includes(lower) ||
      lower.includes("gorra") ||
      lower.includes("bag")
    ) {
      return "Accesorios";
    }
    if (
      [
        "terrace & low-profile",
        "court & high-top",
        "techwear & y2k",
        "skate & chunky"
      ].includes(lower)
    ) {
      return "Calzado";
    }
    if (!cat && Array.isArray(sizes) && sizes.length > 0) {
      if (sizes.some((s) => Number.isFinite(Number(s)))) return "Calzado";
      if (sizes.some((s) => APPAREL_SIZES.includes(String(s).toUpperCase()))) return "Ropa";
      if (sizes.includes("Talla Única")) return "Accesorios";
    }
    return cat || "Calzado";
  }

  /* ========================================================================
     4. PRELOADER (4 MODOS), CURSOR (SOLO MOUSE FINO) Y SCROLL REVEALS
     ======================================================================== */
  function initPreloader(forcedMode = null) {
    const preloader = document.getElementById("preloader");
    const mode =
      forcedMode !== null
        ? forcedMode
        : IS_IN_PREVIEW
        ? "disabled"
        : STORE.features.enablePreloader === false
        ? "disabled"
        : STORE.animations.preloader || "minimal-bar";

    if (!preloader || mode === "disabled") {
      if (preloader) {
        preloader.classList.add("is-done");
        preloader.style.display = "none";
      }
      document.body.classList.add("site-loaded");
      return;
    }

    preloader.style.display = "";
    preloader.classList.remove("is-done", "is-splitting");
    preloader.setAttribute("data-preloader-mode", mode);
    const counterEl = document.getElementById("preloader-counter");
    const barEl = document.getElementById("preloader-bar");
    if (barEl) barEl.style.transform = "scaleX(0)";

    let finished = false;
    const duration = mode === "minimal-bar" ? 560 : 880;
    const startTime = performance.now();

    function completePreloader() {
      if (finished) return;
      finished = true;
      if (counterEl) counterEl.textContent = "100%";
      if (barEl) barEl.style.transform = "scaleX(1)";

      setTimeout(() => {
        if (mode === "split-curtain") {
          preloader.classList.add("is-splitting");
          document.body.classList.add("site-loaded");
          setTimeout(() => {
            preloader.classList.add("is-done");
            preloader.style.display = "none";
          }, 860);
        } else {
          document.body.classList.add("site-loaded");
          preloader.classList.add("is-done");
          setTimeout(() => {
            preloader.style.display = "none";
          }, 420);
        }
      }, 80);
    }

    function step(now) {
      if (finished) return;
      const raw = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - raw, 3);
      if (counterEl) counterEl.textContent = String(Math.round(eased * 100)).padStart(2, "0") + "%";
      if (barEl) barEl.style.transform = `scaleX(${eased.toFixed(4)})`;
      if (raw < 1) requestAnimationFrame(step);
      else completePreloader();
    }

    requestAnimationFrame(step);
    setTimeout(completePreloader, 1800);
  }

  function initCustomCursorAndMagnetic() {
    // Desactivado por completo en pantallas táctiles (@media (hover: none))
    if (!IS_FINE_POINTER) {
      document.body.classList.remove("custom-cursor-ready");
      return;
    }

    const useMagneticBtns =
      STORE.animations.buttonStyle === "magnetic" || STORE.animations.buttonStyle === "fill-sweep";

    if (useMagneticBtns) {
      document.querySelectorAll("[data-magnetic]").forEach((el) => {
        el.addEventListener("mousemove", (e) => {
          const rect = el.getBoundingClientRect();
          const relX = e.clientX - (rect.left + rect.width / 2);
          const relY = e.clientY - (rect.top + rect.height / 2);
          const strength = STORE.animations.buttonStyle === "magnetic" ? 0.24 : 0.12;
          el.style.transform = `translate3d(${(relX * strength).toFixed(2)}px, ${(relY * strength).toFixed(2)}px, 0)`;
        });
        el.addEventListener("mouseleave", () => {
          el.style.transform = "";
        });
      });
    }

    const cursorMode = STORE.animations.customCursor || "native";
    if (cursorMode === "native") {
      document.body.classList.remove("custom-cursor-ready");
      return;
    }

    const dot = document.getElementById("cursor-dot");
    const ring = document.getElementById("cursor-ring");
    const label = document.getElementById("cursor-label");
    if (!dot) return;

    document.body.classList.add("custom-cursor-ready");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (cursorMode === "magnetic-ring" && ring && label) {
          const t = e.target;
          ring.classList.remove("is-interactive", "is-card", "is-visor");
          dot.classList.remove("is-hidden");
          if (t && t.closest) {
            if (t.closest('[data-cursor="visor"]')) {
              ring.classList.add("is-visor");
              dot.classList.add("is-hidden");
              label.textContent = "ROTAR 360°";
            } else if (t.closest('[data-cursor="card"]')) {
              ring.classList.add("is-card");
              dot.classList.add("is-hidden");
              label.textContent = "VER PIEZA";
            } else if (t.closest("a, button, input, select, label, [role='button']")) {
              ring.classList.add("is-interactive");
              label.textContent = "";
            } else {
              label.textContent = "";
            }
          }
        }
      },
      { passive: true }
    );

    function tickCursor() {
      dotX += (mouseX - dotX) * 0.7;
      dotY += (mouseY - dotY) * 0.7;
      dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0)`;

      if (cursorMode === "magnetic-ring" && ring) {
        ringX += (mouseX - ringX) * 0.22;
        ringY += (mouseY - ringY) * 0.22;
        ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      }
      requestAnimationFrame(tickCursor);
    }

    requestAnimationFrame(tickCursor);
  }

  let revealObserver = null;
  function initRevealObserver() {
    if (STORE.animations.scrollReveal === "none" || !("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal-up, .reveal-mask").forEach((el) => {
        el.classList.add("is-visible");
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    document.querySelectorAll(".reveal-up, .reveal-mask").forEach((el) => {
      revealObserver.observe(el);
    });
  }

  function observeNewElements(container) {
    if (!container) return;
    const targets = container.querySelectorAll(".reveal-up");
    if (!revealObserver || STORE.animations.scrollReveal === "none") {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    targets.forEach((el) => revealObserver.observe(el));
  }

  /* ========================================================================
     5. CARGA DE CATÁLOGO INTELIGENTE (LOCAL / ADMIN / GOOGLE SHEETS CSV)
     ======================================================================== */
  function parseCSVText(csvText) {
    const text = String(csvText || "").replace(/^\uFEFF/, "");
    const rows = [];
    let currentRow = [];
    let currentField = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        currentRow.push(currentField);
        currentField = "";
      } else if (ch === "\r" && next === "\n") {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
      } else {
        currentField += ch;
      }
    }

    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField);
      rows.push(currentRow);
    }

    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim());
    const records = [];
    for (let r = 1; r < rows.length; r++) {
      const values = rows[r];
      if (values.length === 1 && values[0].trim() === "") continue;
      const obj = {};
      headers.forEach((header, idx) => {
        if (!header) return;
        obj[header] = values[idx] !== undefined ? values[idx].trim() : "";
      });
      records.push(obj);
    }
    return records;
  }

  function parseColorsField(rawColors, fallbackMatch, colorwayStr) {
    if (Array.isArray(rawColors) && rawColors.length > 0) {
      return rawColors.map((c) =>
        typeof c === "object" && c.hex
          ? { name: c.name || "Color", hex: c.hex }
          : { name: String(c), hex: String(c).startsWith("#") ? String(c) : "#111111" }
      );
    }
    if (typeof rawColors === "string" && rawColors.trim()) {
      return rawColors
        .split(",")
        .map((token) => token.trim())
        .filter(Boolean)
        .map((token) => {
          if (token.includes(":")) {
            const [n, h] = token.split(":").map((s) => s.trim());
            return { name: n || "Color", hex: h || "#111111" };
          }
          return {
            name: token,
            hex: token.startsWith("#") ? token : "#27272A"
          };
        });
    }
    if (fallbackMatch && Array.isArray(fallbackMatch.colors) && fallbackMatch.colors.length > 0) {
      return fallbackMatch.colors;
    }
    return [{ name: colorwayStr || "Original", hex: STORE.theme.accentPrimary || "#111111" }];
  }

  function normalizeProductRecord(rawItem, index) {
    const rawId = rawItem.id !== undefined && rawItem.id !== "" ? rawItem.id : index + 1;
    const numId = Number(rawId);
    const id = Number.isFinite(numId) && numId > 0 ? numId : rawId;

    const fallbackMatch =
      FALLBACK_PRODUCTS.find((p) => String(p.id) === String(id)) ||
      (rawItem.sku ? FALLBACK_PRODUCTS.find((p) => p.sku === rawItem.sku) : null) ||
      null;

    const paddedNum = String(typeof id === "number" ? id : index + 1).padStart(3, "0");
    const itemCode =
      rawItem.itemCode ||
      rawItem.item_code ||
      (fallbackMatch && fallbackMatch.itemCode) ||
      `#${paddedNum}`;

    const parsedPrice = Number(String(rawItem.price ?? "0").replace(/[^0-9.-]+/g, ""));
    const price = Number.isFinite(parsedPrice) ? parsedPrice : 0;

    let sizesArray = [];
    if (Array.isArray(rawItem.sizes)) {
      sizesArray = rawItem.sizes.map(normalizeSizeToken).filter(Boolean);
    } else if (rawItem.sizes !== undefined && rawItem.sizes !== null && rawItem.sizes !== "") {
      sizesArray = String(rawItem.sizes)
        .split(",")
        .map(normalizeSizeToken)
        .filter(Boolean);
    } else if (fallbackMatch && Array.isArray(fallbackMatch.sizes)) {
      sizesArray = fallbackMatch.sizes.map(normalizeSizeToken).filter(Boolean);
    }

    const category = normalizeCategoryName(
      rawItem.category || (fallbackMatch && fallbackMatch.category),
      sizesArray
    );

    if (sizesArray.length === 0) {
      if (category === "Ropa") sizesArray = [...CORE_APPAREL_SIZES];
      else if (category === "Accesorios") sizesArray = [...ACCESSORY_SIZES];
      else sizesArray = [...FOOTWEAR_SIZES];
    }
    sizesArray = sortFashionSizes([...new Set(sizesArray)]);

    const colorway =
      rawItem.colorway || (fallbackMatch && fallbackMatch.colorway) || "Edición Original";
    const fit =
      rawItem.fit ||
      (fallbackMatch && fallbackMatch.fit) ||
      (category === "Calzado"
        ? "True to Size"
        : category === "Ropa"
        ? "Oversize"
        : "Ajuste Universal");

    const image =
      rawItem.image || (fallbackMatch && fallbackMatch.image) || "Fotos/shoe-01.jpg";
    const imageHover =
      rawItem.imageHover !== undefined
        ? String(rawItem.imageHover || "").trim()
        : (fallbackMatch && fallbackMatch.imageHover) || "";

    const colors = parseColorsField(rawItem.colors, fallbackMatch, colorway);

    const material =
      rawItem.material || (fallbackMatch && fallbackMatch.material) || "CALIDAD PREMIUM";
    const outsole =
      rawItem.outsole || (fallbackMatch && fallbackMatch.outsole) || `FIT: ${fit.toUpperCase()}`;
    const origin =
      rawItem.origin ||
      (fallbackMatch && fallbackMatch.origin) ||
      `${STORE.brand.seriesLabel} • ${category.toUpperCase()}`;
    const status =
      rawItem.status || (fallbackMatch && fallbackMatch.status) || "EN STOCK // VERIFICADO";

    const silhouette =
      rawItem.silhouette || (fallbackMatch && fallbackMatch.silhouette) || "terrace";
    const anchorsMap =
      typeof SILHOUETTE_ANCHORS !== "undefined" ? SILHOUETTE_ANCHORS : null;
    const anchors =
      (anchorsMap && (anchorsMap[silhouette] || anchorsMap.terrace)) || [];

    let annotations =
      rawItem.annotations && Array.isArray(rawItem.annotations) && rawItem.annotations.length
        ? rawItem.annotations
        : fallbackMatch && Array.isArray(fallbackMatch.annotations)
        ? fallbackMatch.annotations
        : anchors.map((anchor, idx) => ({
            ...anchor,
            title: ["MATERIAL", "FIT / CORTE", "COLECCIÓN", "ACABADO"][idx] || `SPEC ${idx + 1}`,
            detail: [material, fit.toUpperCase(), origin, outsole][idx] || status
          }));

    return {
      id,
      itemCode,
      dropCode: rawItem.dropCode || `${category.toUpperCase()} • ${itemCode}`,
      name: rawItem.name || (fallbackMatch && fallbackMatch.name) || `Producto ${itemCode}`,
      colorway,
      brand: rawItem.brand || (fallbackMatch && fallbackMatch.brand) || STORE.brand.name,
      category,
      subCategory: rawItem.subCategory || (fallbackMatch && fallbackMatch.subCategory) || category,
      fit,
      price,
      image,
      imageHover,
      colors,
      sku: rawItem.sku || (fallbackMatch && fallbackMatch.sku) || `SKU-${paddedNum}`,
      material,
      outsole,
      origin,
      status,
      sizes: sizesArray,
      isNewDrop:
        rawItem.isNewDrop !== undefined
          ? Boolean(rawItem.isNewDrop)
          : Boolean(fallbackMatch && fallbackMatch.isNewDrop),
      active:
        rawItem.active === undefined
          ? true
          : rawItem.active === true || String(rawItem.active).trim().toUpperCase() === "TRUE",
      description:
        rawItem.description ||
        (fallbackMatch && fallbackMatch.description) ||
        `${rawItem.name || "Pieza"} con disponibilidad inmediata y envío asegurado a todo el país.`,
      annotations
    };
  }

  function updateGlobalProductCounters() {
    document.querySelectorAll('[data-cfg="catalog-total-count"]').forEach((el) => {
      el.textContent = String(PRODUCTS.length);
    });
    const setCnt = (id, cat) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = String(PRODUCTS.filter((p) => p.category === cat).length);
      }
    };
    setCnt("bento-count-calzado", "Calzado");
    setCnt("bento-count-ropa", "Ropa");
    setCnt("bento-count-accesorios", "Accesorios");
  }

  async function loadCatalog() {
    const catCfg = STORE.catalog || {};
    const csvUrl =
      typeof catCfg.googleSheetCsvUrl === "string" ? catCfg.googleSheetCsvUrl.trim() : "";
    const hasCustomProducts = Array.isArray(catCfg.products) && catCfg.products.length > 0;
    const preferSheets = catCfg.source === "sheets" && Boolean(csvUrl);

    if (preferSheets || (!hasCustomProducts && csvUrl)) {
      try {
        const resp = await fetch(csvUrl, { cache: "no-store" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const csvText = await resp.text();
        const rows = parseCSVText(csvText);
        const activeProducts = rows
          .filter((row) => String(row.active || "TRUE").trim().toUpperCase() === "TRUE")
          .map((row, idx) => normalizeProductRecord(row, idx));
        if (activeProducts.length > 0) {
          PRODUCTS = activeProducts;
          updateGlobalProductCounters();
          return PRODUCTS;
        }
      } catch (err) {
        console.warn("[Catálogo] Respaldo local activado tras error en Google Sheets:", err);
      }
    }

    if (hasCustomProducts) {
      PRODUCTS = catCfg.products
        .map((item, idx) => normalizeProductRecord(item, idx))
        .filter((item) => item.active !== false);
      updateGlobalProductCounters();
      return PRODUCTS;
    }

    PRODUCTS = FALLBACK_PRODUCTS.map((item, idx) => normalizeProductRecord(item, idx)).filter(
      (item) => item.active !== false
    );
    updateGlobalProductCounters();
    return PRODUCTS;
  }

  /* ========================================================================
     6. FILTROS DESLIZABLES & CATÁLOGO 2 COLS MÓVIL CON SWIPE/TAP DE 2ª FOTO
     ======================================================================== */
  const FASHION_CATEGORIES_ORDER = ["Calzado", "Ropa", "Accesorios"];

  function getDynamicFilterLists() {
    const catSet = new Set(PRODUCTS.map((p) => p.category).filter(Boolean));
    const orderedCats = [
      ...FASHION_CATEGORIES_ORDER.filter((c) => catSet.has(c)),
      ...[...catSet].filter((c) => !FASHION_CATEGORIES_ORDER.includes(c))
    ];
    const hasDrops = PRODUCTS.some((p) => p.isNewDrop);

    const scopedProducts =
      state.filters.category === "Todas"
        ? PRODUCTS
        : state.filters.category === "Drops"
        ? PRODUCTS.filter((p) => p.isNewDrop)
        : PRODUCTS.filter((p) => p.category === state.filters.category);

    const brandSet = new Set(scopedProducts.map((p) => p.brand).filter(Boolean));
    const sizeSet = new Set();
    scopedProducts.forEach((p) => {
      (p.sizes || []).forEach((s) => sizeSet.add(String(s).trim()));
    });

    const categories = ["Todas", ...orderedCats];
    if (hasDrops) categories.push("Drops");

    return {
      brands: ["Todas", ...brandSet],
      categories,
      sizes: ["Todas", ...sortFashionSizes([...sizeSet])]
    };
  }

  function renderFilterControls() {
    const brandContainer = document.getElementById("brand-filters");
    const catContainer = document.getElementById("category-filters");
    const sizeContainer = document.getElementById("size-filters");
    const {
      brands: BRANDS_LIST,
      categories: CATEGORIES_LIST,
      sizes: SIZES_FILTER_LIST
    } = getDynamicFilterLists();

    if (state.filters.brand !== "Todas" && !BRANDS_LIST.includes(state.filters.brand)) {
      state.filters.brand = "Todas";
    }
    if (state.filters.size !== "Todas" && !SIZES_FILTER_LIST.includes(String(state.filters.size))) {
      state.filters.size = "Todas";
    }

    if (catContainer) {
      const catLabels = {
        Todas: "Todas",
        Calzado: "Calzado",
        Ropa: "Ropa / Streetwear",
        Accesorios: "Accesorios",
        Drops: "🔥 Nuevos Drops"
      };
      catContainer.innerHTML =
        `<span class="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-graphite mr-1 shrink-0">Categoría:</span>` +
        CATEGORIES_LIST.map((cat) => {
          const active = state.filters.category === cat;
          const count =
            cat === "Todas"
              ? PRODUCTS.length
              : cat === "Drops"
              ? PRODUCTS.filter((p) => p.isNewDrop).length
              : PRODUCTS.filter((p) => p.category === cat).length;
          return `
            <button
              type="button"
              data-filter-cat="${cat}"
              class="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-semibold shrink-0 whitespace-nowrap transition-all ${
                active
                  ? "bg-signal text-white border-signal shadow-sm"
                  : "bg-studio text-carbon border-tech hover:border-signal"
              }"
            >
              <span>${catLabels[cat] || cat}</span>
              <span class="text-[10px] font-mono ${active ? "text-white/85" : "text-graphite"}">(${count})</span>
            </button>
          `;
        }).join("");

      catContainer.querySelectorAll("[data-filter-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filters.category = btn.dataset.filterCat;
          renderFilterControls();
          renderCatalogGrid();
        });
      });
    }

    if (brandContainer) {
      brandContainer.innerHTML =
        `<span class="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-graphite mr-1 shrink-0">Marca:</span>` +
        BRANDS_LIST.map((brand) => {
          const active = state.filters.brand === brand;
          return `
            <button
              type="button"
              data-filter-brand="${brand}"
              class="min-h-[36px] px-3.5 py-1.5 rounded-full border text-xs font-medium shrink-0 whitespace-nowrap transition-colors ${
                active
                  ? "bg-secondary text-white border-secondary"
                  : "bg-studio text-carbon border-tech hover:border-secondary"
              }"
            >
              ${brand}
            </button>
          `;
        }).join("");

      brandContainer.querySelectorAll("[data-filter-brand]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filters.brand = btn.dataset.filterBrand;
          renderFilterControls();
          renderCatalogGrid();
        });
      });
    }

    if (sizeContainer) {
      sizeContainer.innerHTML =
        `<span class="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-graphite mr-1 shrink-0">Talla:</span>` +
        SIZES_FILTER_LIST.map((sz) => {
          const active = String(state.filters.size) === sz;
          return `
            <button
              type="button"
              data-filter-size="${sz}"
              class="min-h-[36px] min-w-[38px] px-3 rounded-full border text-xs font-semibold shrink-0 whitespace-nowrap transition-colors ${
                active
                  ? "bg-signal text-white border-signal"
                  : "bg-studio text-carbon border-tech hover:border-signal"
              }"
            >
              ${sz}
            </button>
          `;
        }).join("");

      sizeContainer.querySelectorAll("[data-filter-size]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filters.size = btn.dataset.filterSize;
          renderFilterControls();
          renderCatalogGrid();
        });
      });
    }

    updateResetButtonVisibility();
  }

  function updateResetButtonVisibility() {
    const resetBtn = document.getElementById("reset-filters-btn");
    const clearSearchBtn = document.getElementById("clear-search-btn");
    const hasFilters =
      state.filters.search.trim() !== "" ||
      state.filters.brand !== "Todas" ||
      state.filters.category !== "Todas" ||
      state.filters.size !== "Todas";

    if (resetBtn) {
      resetBtn.classList.toggle("hidden", !hasFilters);
      resetBtn.classList.toggle("inline-flex", hasFilters);
    }
    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle("hidden", state.filters.search.trim() === "");
    }
  }

  function resetAllFilters() {
    state.filters = { search: "", brand: "Todas", category: "Todas", size: "Todas" };
    [
      "catalog-search-input",
      "nav-quick-search",
      "mobile-nav-search",
      "mobile-quick-search-input"
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    renderFilterControls();
    renderCatalogGrid();
  }

  function getFilteredProducts() {
    const query = state.filters.search.trim().toLowerCase();
    return PRODUCTS.filter((item) => {
      if (state.filters.brand !== "Todas" && item.brand !== state.filters.brand) return false;
      if (state.filters.category === "Drops") {
        if (!item.isNewDrop) return false;
      } else if (state.filters.category !== "Todas" && item.category !== state.filters.category) {
        return false;
      }
      if (state.filters.size !== "Todas") {
        const targetSize = String(state.filters.size);
        if (!(item.sizes || []).some((s) => String(s) === targetSize)) return false;
      }
      if (query) {
        const haystack = [
          item.name,
          item.colorway,
          item.brand,
          item.category,
          item.fit,
          item.itemCode,
          item.sku,
          ...(item.sizes || [])
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }

  function attachCard3DTilt(grid) {
    // Desactivado por completo en pantallas táctiles
    if (!IS_FINE_POINTER || !grid || STORE.animations.cardHover !== "tilt-3d") return;

    grid.querySelectorAll(".product-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const nx = (x / rect.width) * 2 - 1;
        const ny = (y / rect.height) * 2 - 1;

        card.style.transform = `perspective(980px) rotateX(${(-ny * 4.2).toFixed(2)}deg) rotateY(${(nx * 4.8).toFixed(2)}deg) translate3d(0, -4px, 0)`;
        card.style.setProperty("--glare-x", `${((x / rect.width) * 100).toFixed(1)}%`);
        card.style.setProperty("--glare-y", `${((y / rect.height) * 100).toFixed(1)}%`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  function attachCardTouchPhotoSwap(grid) {
    if (!grid) return;

    function toggleCardPhoto(mediaEl) {
      const swapped = mediaEl.classList.toggle("is-swapped");
      const lbl = mediaEl.querySelector("[data-swap-step]");
      const dots = mediaEl.querySelectorAll("[data-swap-dot]");
      if (lbl) lbl.textContent = swapped ? "2/2" : "1/2";
      dots.forEach((d, idx) => {
        const active = (swapped ? 1 : 0) === idx;
        d.classList.toggle("bg-white", active);
        d.classList.toggle("w-3.5", active);
        d.classList.toggle("bg-white/45", !active);
        d.classList.toggle("w-1.5", !active);
      });
    }

    // 1. Botón de toque directo para alternar entre Foto 1 y Foto 2
    grid.querySelectorAll("[data-card-swap-btn]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const mediaEl = btn.closest(".product-card-media");
        if (mediaEl) toggleCardPhoto(mediaEl);
      });
    });

    // 2. Deslizamiento horizontal con el dedo (Touch Swipe) sobre fotos con segunda imagen
    grid.querySelectorAll(".product-card-media[data-has-second-img='1']").forEach((mediaEl) => {
      let startX = 0;
      let startY = 0;
      let didSwipe = false;

      mediaEl.addEventListener(
        "touchstart",
        (e) => {
          if (!e.touches || !e.touches[0]) return;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          didSwipe = false;
        },
        { passive: true }
      );

      mediaEl.addEventListener(
        "touchend",
        (e) => {
          if (!e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) > 22 && Math.abs(dx) > Math.abs(dy) * 1.15) {
            didSwipe = true;
            mediaEl.dataset.justSwiped = "1";
            toggleCardPhoto(mediaEl);
            setTimeout(() => {
              delete mediaEl.dataset.justSwiped;
            }, 340);
          }
        },
        { passive: true }
      );

      mediaEl.addEventListener(
        "click",
        (e) => {
          if (didSwipe || mediaEl.dataset.justSwiped === "1") {
            e.preventDefault();
            e.stopPropagation();
            didSwipe = false;
          }
        },
        true
      );
    });
  }

  function renderCatalogGrid() {
    const grid = document.getElementById("catalog-grid");
    const countEl = document.getElementById("catalog-count");
    const emptyState = document.getElementById("catalog-empty-state");
    if (!grid) return;

    const filtered = getFilteredProducts();
    if (countEl) countEl.textContent = String(filtered.length);

    if (filtered.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    grid.innerHTML = filtered
      .map((item, idx) => {
        const delayMs = (idx % 4) * 30;
        const sizesText = (item.sizes || []).join(" · ");
        const hasHoverImg = Boolean(item.imageHover && item.imageHover !== item.image);
        const swatchesHtml = (item.colors || [])
          .slice(0, 4)
          .map(
            (c) =>
              `<span class="color-swatch-dot inline-block" style="background-color: ${c.hex};" title="${c.name}"></span>`
          )
          .join("");

        return `
          <article
            class="product-card reveal-up flex flex-col justify-between min-w-0"
            style="transition-delay: ${delayMs}ms;"
            data-product-id="${item.id}"
          >
            <div class="product-card-glare" aria-hidden="true"></div>

            <!-- Marcas técnicas visibles cuando Card Style === blueprint -->
            <span class="card-bp-only reg-mark reg-mark--tl">+</span>
            <span class="card-bp-only reg-mark reg-mark--tr">+</span>
            <span class="card-bp-only reg-mark reg-mark--bl">+</span>
            <span class="card-bp-only reg-mark reg-mark--br">+</span>

            <!-- Barra superior compacta adaptada a 2 columnas móvil -->
            <div class="px-2.5 sm:px-4 py-1.5 sm:py-2.5 flex items-center justify-between gap-1 border-b border-tech bg-gallery/70 text-[10px] sm:text-[11px] font-semibold">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-carbon truncate">${item.category}</span>
                ${item.fit ? `<span class="hidden sm:inline-flex fit-pill-badge shrink-0">${item.fit}</span>` : ""}
              </div>
              <span class="text-graphite font-medium truncate max-w-[50%]">${item.brand}</span>
            </div>

            <!-- Foto Aspect-[4/5] estilo Nike / Zara con soporte táctil de 2ª foto -->
            <div
              class="product-card-media aspect-[4/5] cursor-pointer"
              data-cursor="card"
              data-open-qv="${item.id}"
              ${hasHoverImg ? 'data-has-second-img="1"' : ""}
            >
              <img
                src="${item.image}"
                alt="${item.name}"
                loading="lazy"
                class="product-card-img"
              />
              ${
                hasHoverImg
                  ? `<img src="${item.imageHover}" alt="${item.name} vista alterna" loading="lazy" class="product-card-img--hover" />`
                  : ""
              }

              ${
                hasHoverImg
                  ? `
                    <button
                      type="button"
                      data-card-swap-btn="${item.id}"
                      aria-label="Cambiar foto de ${item.name}"
                      class="absolute top-2 left-2 z-10 min-h-[28px] px-2 py-0.5 rounded-full bg-obsidian/75 backdrop-blur-xs text-white font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 active:scale-95 transition-transform"
                    >
                      <span>⇄</span>
                      <span data-swap-step>1/2</span>
                    </button>
                    <div class="absolute bottom-2 left-2.5 z-10 flex items-center gap-1 pointer-events-none">
                      <span data-swap-dot class="h-1.5 w-3.5 rounded-full bg-white transition-all"></span>
                      <span data-swap-dot class="h-1.5 w-1.5 rounded-full bg-white/45 transition-all"></span>
                    </div>
                  `
                  : ""
              }

              <div class="absolute bottom-2 right-2 z-10 pointer-events-none">
                <span class="drop-tab-badge shadow-xs">${item.itemCode}</span>
              </div>
            </div>

            <!-- Cuerpo compacto y legible desde 360px -->
            <div class="p-2.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-3.5 bg-studio min-w-0">
              <div class="min-w-0">
                <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-2">
                  <div class="min-w-0">
                    <h3
                      class="font-display font-bold text-xs sm:text-base lg:text-lg text-carbon leading-snug cursor-pointer hover:text-signal transition-colors line-clamp-2 sm:line-clamp-1"
                      data-open-qv="${item.id}"
                    >
                      ${item.name}
                    </h3>
                    <p class="text-[10.5px] sm:text-xs text-graphite mt-0.5 truncate">${item.colorway}</p>
                  </div>

                  <div class="flex items-baseline gap-1 sm:block sm:text-right shrink-0 pt-0.5 sm:pt-0">
                    <span class="font-display font-extrabold text-sm sm:text-lg text-signal">${STORE.checkout.currencySymbol}${item.price}</span>
                    <span class="font-mono text-[9px] text-graphite sm:block">${STORE.checkout.currency}</span>
                  </div>
                </div>

                <!-- Swatches de Color + SKU técnico opcional -->
                <div class="mt-2 flex items-center justify-between gap-1.5">
                  <div class="flex items-center gap-1" aria-label="Colores disponibles">
                    ${swatchesHtml}
                  </div>
                  <span class="card-bp-only font-mono text-[9px] text-graphite truncate">${item.sku}</span>
                </div>

                <div class="hidden sm:flex mt-2.5 pt-2.5 border-t border-tech items-center justify-between gap-2 text-[11px] text-graphite">
                  <span class="font-semibold shrink-0">${item.category === "Calzado" ? "EUR:" : "Tallas:"}</span>
                  <span class="font-mono text-carbon truncate">${sizesText}</span>
                </div>
              </div>

              <button
                type="button"
                data-open-qv="${item.id}"
                class="w-full btn-sweep btn-sweep--signal h-9 sm:h-10 px-2.5 sm:px-4 text-[11px] sm:text-xs font-bold"
              >
                <span>Elegir Talla</span>
                <span class="btn-arrow">→</span>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    attachCardTouchPhotoSwap(grid);

    grid.querySelectorAll("[data-open-qv]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-card-swap-btn]")) return;
        const mediaParent = el.closest(".product-card-media");
        if (mediaParent && mediaParent.dataset.justSwiped === "1") return;
        const preselectedSize = state.filters.size !== "Todas" ? state.filters.size : null;
        openQuickView(el.dataset.openQv, preselectedSize);
      });
    });

    attachCard3DTilt(grid);
    observeNewElements(grid);
  }

  function applyCategoryFilterAndScroll(targetCat) {
    state.filters.category = targetCat;
    state.filters.size = "Todas";
    renderFilterControls();
    renderCatalogGrid();
    const catSec = document.getElementById("catalogo");
    if (catSec) catSec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initCatalogAndBento() {
    renderFilterControls();
    renderCatalogGrid();

    const catalogInput = document.getElementById("catalog-search-input");
    const navInput = document.getElementById("nav-quick-search");
    const mobileInput = document.getElementById("mobile-nav-search");
    const mobileQuickBar = document.getElementById("mobile-quick-search-bar");
    const mobileQuickInput = document.getElementById("mobile-quick-search-input");
    const mobileQuickGo = document.getElementById("mobile-quick-search-go");
    const mobileQuickClose = document.getElementById("mobile-quick-search-close");
    const clearBtn = document.getElementById("clear-search-btn");
    const resetBtn = document.getElementById("reset-filters-btn");
    const emptyResetBtn = document.getElementById("empty-reset-btn");
    const mobileSearchTrigger = document.getElementById("mobile-search-trigger");

    function syncSearch(value, scrollIfOutside = false) {
      state.filters.search = value;
      [catalogInput, navInput, mobileInput, mobileQuickInput].forEach((inp) => {
        if (inp && inp.value !== value) inp.value = value;
      });
      updateResetButtonVisibility();
      renderCatalogGrid();
      if (scrollIfOutside && value.trim().length === 1) {
        const catSec = document.getElementById("catalogo");
        if (catSec) catSec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    if (catalogInput) catalogInput.addEventListener("input", (e) => syncSearch(e.target.value, false));
    if (navInput) {
      navInput.addEventListener("input", (e) => syncSearch(e.target.value, true));
      navInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const catSec = document.getElementById("catalogo");
          if (catSec) catSec.scrollIntoView({ behavior: "smooth" });
        }
      });
    }
    if (mobileInput) {
      mobileInput.addEventListener("input", (e) => syncSearch(e.target.value, false));
      mobileInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          closeMobileNavDrawer();
          const catSec = document.getElementById("catalogo");
          if (catSec) catSec.scrollIntoView({ behavior: "smooth" });
        }
      });
    }
    if (mobileQuickInput) {
      mobileQuickInput.addEventListener("input", (e) => syncSearch(e.target.value, false));
      mobileQuickInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          if (mobileQuickBar) mobileQuickBar.classList.add("hidden");
          const catSec = document.getElementById("catalogo");
          if (catSec) catSec.scrollIntoView({ behavior: "smooth" });
        }
      });
    }
    if (mobileQuickGo) {
      mobileQuickGo.addEventListener("click", () => {
        if (mobileQuickBar) mobileQuickBar.classList.add("hidden");
        const catSec = document.getElementById("catalogo");
        if (catSec) catSec.scrollIntoView({ behavior: "smooth" });
      });
    }
    if (mobileQuickClose) {
      mobileQuickClose.addEventListener("click", () => {
        if (mobileQuickBar) mobileQuickBar.classList.add("hidden");
        if (mobileSearchTrigger) mobileSearchTrigger.setAttribute("aria-expanded", "false");
      });
    }

    if (clearBtn) clearBtn.addEventListener("click", () => syncSearch("", false));
    if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

    if (mobileSearchTrigger) {
      mobileSearchTrigger.addEventListener("click", () => {
        if (!mobileQuickBar) return;
        const willOpen = mobileQuickBar.classList.contains("hidden");
        mobileQuickBar.classList.toggle("hidden", !willOpen);
        mobileSearchTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (willOpen && mobileQuickInput) {
          setTimeout(() => mobileQuickInput.focus(), 60);
        }
      });
    }

    document.querySelectorAll("[data-bento-filter]").forEach((btn) => {
      btn.addEventListener("click", () => applyCategoryFilterAndScroll(btn.dataset.bentoFilter));
    });

    document.querySelectorAll("[data-footer-cat], [data-hero-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyCategoryFilterAndScroll(btn.dataset.footerCat || btn.dataset.heroCat || "Todas");
      });
    });

    document.querySelectorAll("[data-drawer-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeMobileNavDrawer();
        applyCategoryFilterAndScroll(btn.dataset.drawerCat || "Todas");
      });
    });
  }

  /* ========================================================================
     7. SECCIÓN INTERACTIVA "COMPLETA EL OUTFIT" (SHOP THE LOOK)
     ======================================================================== */
  function resolveOutfitProduct(hotspot, idx) {
    return (
      PRODUCTS.find((p) => String(p.id) === String(hotspot.productId)) ||
      FALLBACK_PRODUCTS.find((p) => String(p.id) === String(hotspot.productId)) ||
      PRODUCTS[idx % Math.max(1, PRODUCTS.length)]
    );
  }

  function renderOutfitSection() {
    const pinsLayer = document.getElementById("outfit-pins-layer");
    const popover = document.getElementById("outfit-floating-popover");
    const sidebarList = document.getElementById("outfit-sidebar-list");
    const titleEl = document.getElementById("outfit-section-title");
    const subEl = document.getElementById("outfit-section-subtitle");
    const totalBadge = document.getElementById("outfit-total-badge");

    if (!pinsLayer || !popover || !sidebarList) return;

    if (titleEl && STORE.outfit.title) titleEl.textContent = STORE.outfit.title;
    if (subEl && STORE.outfit.subtitle) subEl.textContent = STORE.outfit.subtitle;

    const hotspots = Array.isArray(STORE.outfit.hotspots) ? STORE.outfit.hotspots : [];
    const items = hotspots
      .map((hs, idx) => ({ hotspot: hs, product: resolveOutfitProduct(hs, idx), idx }))
      .filter((entry) => Boolean(entry.product));

    if (totalBadge) totalBadge.textContent = `${items.length} Piezas`;
    if (items.length === 0) return;

    const activeIdx = Math.min(state.outfit.activePinIndex, items.length - 1);
    const activeEntry = items[activeIdx];
    const activeProd = activeEntry.product;

    if (
      !state.outfit.selectedSize ||
      !(activeProd.sizes || []).some((s) => String(s) === String(state.outfit.selectedSize))
    ) {
      state.outfit.selectedSize = String((activeProd.sizes || [])[0] || "Talla Única");
    }

    // 1. Pines Pulsantes (+)
    pinsLayer.innerHTML = items
      .map(
        ({ hotspot, idx }) => `
        <button
          type="button"
          data-outfit-pin="${idx}"
          style="left: ${hotspot.x}%; top: ${hotspot.y}%;"
          class="outfit-pin ${idx === activeIdx ? "is-active" : ""}"
          aria-label="Ver ${hotspot.label}"
          title="${hotspot.label}"
        >
          +
        </button>
      `
      )
      .join("");

    // 2. Mini-Tarjeta Flotante con Selección Directa de Talla
    const sizePills = (activeProd.sizes || [])
      .slice(0, 6)
      .map((sz) => {
        const sel = String(state.outfit.selectedSize) === String(sz);
        return `
          <button
            type="button"
            data-outfit-size="${sz}"
            class="min-h-[32px] min-w-[32px] px-2.5 py-1 rounded-md border font-mono text-[11px] font-bold transition-colors ${
              sel
                ? "bg-signal text-white border-signal"
                : "bg-gallery text-carbon border-tech hover:border-signal"
            }"
          >
            ${sz}
          </button>
        `;
      })
      .join("");

    popover.innerHTML = `
      <div class="flex items-start gap-3">
        <img
          src="${activeProd.image}"
          alt="${activeProd.name}"
          class="w-14 h-14 sm:w-16 sm:h-16 radius-inner object-cover border border-tech shrink-0 cursor-pointer"
          data-outfit-open-qv="${activeProd.id}"
        />
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-mono font-bold uppercase text-secondary truncate">${activeEntry.hotspot.label || activeProd.category}</span>
            <span class="font-display font-extrabold text-sm text-signal shrink-0">${STORE.checkout.currencySymbol}${activeProd.price}</span>
          </div>
          <h4 class="font-display font-bold text-sm text-carbon truncate">${activeProd.name}</h4>
          <span class="fit-pill-badge mt-1">${activeProd.fit || activeProd.category}</span>
        </div>
      </div>

      <div class="mt-2.5 pt-2.5 border-t border-tech space-y-2">
        <div class="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar">
          <span class="text-[10px] font-bold text-graphite mr-0.5 shrink-0">Talla:</span>
          ${sizePills}
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            id="outfit-quick-add-btn"
            class="flex-1 btn-sweep btn-sweep--signal min-h-[38px] h-9 px-3 text-xs font-bold"
          >
            <span>+ Agregar a la Bolsa</span>
          </button>
          <button
            type="button"
            data-outfit-open-qv="${activeProd.id}"
            class="min-h-[38px] h-9 px-3.5 radius-btn border border-tech hover:border-carbon bg-gallery text-xs font-semibold text-carbon"
          >
            Ficha
          </button>
        </div>
      </div>
    `;

    // 3. Lista Lateral Sincronizada
    sidebarList.innerHTML = items
      .map(({ hotspot, product, idx }) => {
        const isCurrent = idx === activeIdx;
        return `
          <div
            data-outfit-row="${idx}"
            class="p-3 radius-inner border cursor-pointer flex items-center justify-between gap-3 transition-all ${
              isCurrent
                ? "bg-studio border-signal shadow-sm"
                : "bg-studio/60 border-tech hover:border-secondary"
            }"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-6 h-6 rounded-full flex items-center justify-center font-mono text-[11px] font-bold shrink-0 ${
                isCurrent ? "bg-signal text-white" : "bg-gallery text-graphite border border-tech"
              }">
                ${idx + 1}
              </span>
              <img src="${product.image}" alt="${product.name}" class="w-12 h-12 radius-inner object-cover border border-tech shrink-0" />
              <div class="min-w-0">
                <span class="text-[10px] font-mono uppercase text-graphite block truncate">${hotspot.label || product.category} • ${product.fit}</span>
                <h4 class="font-display font-bold text-sm text-carbon truncate">${product.name}</h4>
              </div>
            </div>
            <div class="text-right shrink-0">
              <span class="font-display font-extrabold text-sm text-signal block">${STORE.checkout.currencySymbol}${product.price}</span>
              <span class="text-[10px] font-semibold text-secondary">Elegir →</span>
            </div>
          </div>
        `;
      })
      .join("");

    pinsLayer.querySelectorAll("[data-outfit-pin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.outfit.activePinIndex = Number(btn.dataset.outfitPin);
        state.outfit.selectedSize = null;
        renderOutfitSection();
      });
    });

    sidebarList.querySelectorAll("[data-outfit-row]").forEach((row) => {
      row.addEventListener("click", () => {
        state.outfit.activePinIndex = Number(row.dataset.outfitRow);
        state.outfit.selectedSize = null;
        renderOutfitSection();
      });
    });

    popover.querySelectorAll("[data-outfit-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.outfit.selectedSize = btn.dataset.outfitSize;
        renderOutfitSection();
      });
    });

    const quickAddBtn = document.getElementById("outfit-quick-add-btn");
    if (quickAddBtn) {
      quickAddBtn.addEventListener("click", () => {
        const chosenColor =
          activeProd.colors && activeProd.colors[0] ? activeProd.colors[0].name : activeProd.colorway;
        addToCart(activeProd, state.outfit.selectedSize, chosenColor);
      });
    }

    popover.querySelectorAll("[data-outfit-open-qv]").forEach((el) => {
      el.addEventListener("click", () => {
        openQuickView(el.dataset.outfitOpenQv, state.outfit.selectedSize);
      });
    });
  }

  /* ========================================================================
     8. QUICK-VIEW BOTTOM SHEET (92VH MÓVIL + SWIPE/TAP 2 FOTOS + STICKY CTA)
     ======================================================================== */
  function buildBlueprintAnnotationsSVG(annotations) {
    if (!annotations || !annotations.length) return "";
    return annotations
      .map((ann) => {
        const points = `${ann.dotX},${ann.dotY} ${ann.elbowX},${ann.elbowY} ${ann.endX},${ann.elbowY}`;
        const isRightText = ann.align === "left-out";
        const textAnchor = isRightText ? "start" : "end";
        const textX = isRightText ? ann.endX + 6 : ann.endX - 6;
        return `
          <g>
            <polyline points="${points}" class="bp-leader-polyline" />
            <circle cx="${ann.dotX}" cy="${ann.dotY}" r="5" class="bp-anchor-ring" />
            <circle cx="${ann.dotX}" cy="${ann.dotY}" r="2.3" class="bp-anchor-dot" />
            <text x="${textX}" y="${ann.elbowY - 3}" text-anchor="${textAnchor}" fill="var(--text-main)" font-family="JetBrains Mono, monospace" font-size="8.4" font-weight="700">${ann.title} //</text>
            <text x="${textX}" y="${ann.elbowY + 8}" text-anchor="${textAnchor}" fill="var(--text-muted)" font-family="JetBrains Mono, monospace" font-size="7.9">${ann.detail}</text>
          </g>
        `;
      })
      .join("");
  }

  function getSizeUniverseForProduct(product) {
    const prodSizes = (product.sizes || []).map((s) => String(s).trim()).filter(Boolean);
    const allNumericStandard =
      prodSizes.length > 0 && prodSizes.every((s) => FOOTWEAR_SIZES.includes(s));

    if (product.category === "Calzado" && allNumericStandard) {
      return {
        universe: FOOTWEAR_SIZES,
        colsClass: "grid-cols-4 sm:grid-cols-7",
        hint: "Elige talla EUR (38–44)",
        guideLabel: "Guía de centímetros"
      };
    }

    const allApparel =
      prodSizes.length > 0 && prodSizes.every((s) => APPAREL_SIZES.includes(s.toUpperCase()));
    if (product.category === "Ropa" || allApparel) {
      const universe = [...CORE_APPAREL_SIZES];
      if (prodSizes.includes("XS") && !universe.includes("XS")) universe.unshift("XS");
      if (prodSizes.includes("XXL") && !universe.includes("XXL")) universe.push("XXL");
      return {
        universe,
        colsClass: universe.length > 4 ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-4",
        hint: `Corte ${product.fit || "Regular"} • Elige talla`,
        guideLabel: "Medidas de prenda (cm)"
      };
    }

    return {
      universe: prodSizes.length > 0 ? prodSizes : ["Talla Única"],
      colsClass: prodSizes.length === 1 ? "grid-cols-1" : "grid-cols-3",
      hint: product.fit || "Ajuste Universal",
      guideLabel: "Detalle de ajuste"
    };
  }

  function renderSizeGuideContent(product) {
    const box = document.getElementById("qv-size-guide-box");
    if (!box) return;

    if (product.category === "Calzado") {
      const rows = Object.values(SIZE_CHART)
        .map(
          (r) =>
            `<tr class="border-t border-tech"><td class="py-1 font-bold">${r.eur}</td><td class="py-1">${r.us}</td><td class="py-1 text-right font-mono">${r.cm} cm</td></tr>`
        )
        .join("");
      box.innerHTML = `
        <div class="font-semibold text-carbon mb-1.5">Equivalencia Calzado (${product.fit || "True to Size"}):</div>
        <table class="w-full text-left font-mono text-[10.5px]">
          <thead><tr class="text-graphite"><th>EUR</th><th>US</th><th class="text-right">Plantilla</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else if (product.category === "Ropa") {
      const sizesToShow = (product.sizes || []).filter((s) => GARMENT_GUIDE[s.toUpperCase()]);
      const keys = sizesToShow.length ? sizesToShow : ["S", "M", "L", "XL"];
      const rows = keys
        .map((k) => {
          const g = GARMENT_GUIDE[k.toUpperCase()];
          return `<tr class="border-t border-tech"><td class="py-1 font-bold">${k}</td><td class="py-1">${g.chest}</td><td class="py-1">${g.length}</td><td class="py-1 text-right">${g.fitNote}</td></tr>`;
        })
        .join("");
      box.innerHTML = `
        <div class="font-semibold text-carbon mb-1.5">Medidas de Prenda • Corte <span class="text-secondary">${product.fit || "Streetwear"}</span>:</div>
        <table class="w-full text-left font-mono text-[10.5px]">
          <thead><tr class="text-graphite"><th>Talla</th><th>Pecho</th><th>Largo</th><th class="text-right">Altura ref.</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else {
      box.innerHTML = `
        <p class="text-graphite leading-relaxed">
          <strong>${product.fit || "Ajuste Universal"}:</strong> pieza diseñada con sistema regulable adaptable a cualquier medida estándar.
        </p>
      `;
    }
  }

  function setQuickViewPhotoIndex(idx) {
    const product = state.quickView.product;
    if (!product) return;
    const photos = [product.image];
    if (product.imageHover && product.imageHover !== product.image) {
      photos.push(product.imageHover);
    }
    const safeIdx = ((idx % photos.length) + photos.length) % photos.length;
    state.quickView.photoIndex = safeIdx;

    const imgEl = document.getElementById("qv-shoe-image");
    if (imgEl) {
      delete imgEl.dataset.fallbackTried;
      imgEl.src = photos[safeIdx];
    }

    const stepLbl = document.getElementById("qv-photo-step-label");
    if (stepLbl) {
      stepLbl.textContent = `${safeIdx + 1} / ${photos.length}`;
    }

    const thumbsWrap = document.getElementById("qv-photo-thumbs");
    if (thumbsWrap) {
      thumbsWrap.querySelectorAll("[data-qv-photo-idx]").forEach((btn) => {
        const active = Number(btn.dataset.qvPhotoIdx) === safeIdx;
        btn.classList.toggle("border-signal", active);
        btn.classList.toggle("bg-studio", active);
        btn.classList.toggle("border-tech", !active);
        btn.classList.toggle("bg-studio/60", !active);
      });
    }
  }

  function openQuickView(productId, preselectedSize = null) {
    const product =
      PRODUCTS.find((p) => String(p.id) === String(productId)) ||
      FALLBACK_PRODUCTS.find((p) => String(p.id) === String(productId));
    if (!product) return;

    const modal = document.getElementById("quickview-modal");
    if (!modal) return;

    const bpAllowed = STORE.features.enableBlueprintOverlay !== false;
    const prodSizes = (product.sizes || []).map(String);

    let initialSize = null;
    if (preselectedSize && prodSizes.includes(String(preselectedSize))) {
      initialSize = String(preselectedSize);
    } else if (prodSizes.length === 1) {
      initialSize = prodSizes[0];
    }

    const firstColor =
      product.colors && product.colors.length > 0 ? product.colors[0].name : product.colorway;

    state.quickView.product = product;
    state.quickView.selectedSize = initialSize;
    state.quickView.selectedColor = firstColor;
    state.quickView.photoIndex = 0;
    state.quickView.guideOpen = false;
    state.quickView.blueprintVisible = bpAllowed;

    const guideBox = document.getElementById("qv-size-guide-box");
    if (guideBox) guideBox.classList.add("hidden");

    const canvas = document.getElementById("qv-blueprint-canvas");
    const toggleBtn = document.getElementById("qv-toggle-blueprint");
    if (canvas) canvas.classList.toggle("blueprint-muted", !bpAllowed);
    if (toggleBtn && bpAllowed) toggleBtn.textContent = "Overlay: ON";

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt("qv-top-code", `${product.category.toUpperCase()} • ${product.itemCode}`);
    setTxt("qv-bp-series", `${STORE.brand.seriesLabel} • ${product.itemCode}`);
    setTxt("qv-bp-drop-tab", product.itemCode);
    setTxt("qv-bp-size-range", (product.sizes || []).join(" · "));

    setTxt("qv-spec-model", product.name.toUpperCase());
    setTxt("qv-spec-sku", product.sku);
    setTxt("qv-spec-material", product.material);
    setTxt("qv-spec-outsole", product.outsole);
    setTxt("qv-spec-origin", product.fit || product.origin);
    setTxt("qv-spec-status", product.status);

    const imgEl = document.getElementById("qv-shoe-image");
    if (imgEl) {
      delete imgEl.dataset.fallbackTried;
      imgEl.src = product.image;
      imgEl.alt = product.name;
    }

    const hasSecondPhoto = Boolean(product.imageHover && product.imageHover !== product.image);
    const swipeHint = document.getElementById("qv-photo-swipe-hint");
    if (swipeHint) {
      swipeHint.classList.toggle("hidden", !hasSecondPhoto);
      swipeHint.classList.toggle("inline-flex", hasSecondPhoto);
      setTxt("qv-photo-step-label", "1 / 2");
    }

    // Miniaturas Front / Back si el producto tiene segunda foto
    const thumbsWrap = document.getElementById("qv-photo-thumbs");
    if (thumbsWrap) {
      if (hasSecondPhoto) {
        thumbsWrap.classList.remove("hidden");
        thumbsWrap.innerHTML = [
          { src: product.image, label: "Vista 1" },
          { src: product.imageHover, label: "Vista 2" }
        ]
          .map(
            (ph, i) => `
            <button
              type="button"
              data-qv-photo-idx="${i}"
              class="min-h-[44px] flex items-center gap-2 px-3 py-1.5 radius-inner border ${
                i === 0 ? "border-signal bg-studio" : "border-tech bg-studio/60"
              } text-xs font-semibold text-carbon transition-colors"
            >
              <img src="${ph.src}" alt="${ph.label}" class="w-7 h-7 rounded object-cover" />
              <span>${ph.label}</span>
            </button>
          `
          )
          .join("");

        thumbsWrap.querySelectorAll("[data-qv-photo-idx]").forEach((btn) => {
          btn.addEventListener("click", () => {
            setQuickViewPhotoIndex(Number(btn.dataset.qvPhotoIdx));
          });
        });
      } else {
        thumbsWrap.classList.add("hidden");
        thumbsWrap.innerHTML = "";
      }
    }

    const svgEl = document.getElementById("qv-annotations-svg");
    if (svgEl) svgEl.innerHTML = buildBlueprintAnnotationsSVG(product.annotations);

    setTxt("qv-brand-cat", `${product.brand} • ${product.category}`);
    setTxt("qv-fit-badge", product.fit || "True to Size");
    setTxt("qv-product-title", product.name);
    setTxt("qv-product-colorway", `${product.colorway} • SKU: ${product.sku}`);
    setTxt("qv-product-price", `${STORE.checkout.currencySymbol}${product.price}`);
    setTxt("qv-product-desc", product.description);

    // Renderizar Color Swatches interactivos (>= 40px para toque cómodo)
    const colorsList = document.getElementById("qv-colors-list");
    const colorNameEl = document.getElementById("qv-selected-color-name");
    if (colorNameEl) colorNameEl.textContent = firstColor;
    if (colorsList) {
      const swatches =
        product.colors && product.colors.length
          ? product.colors
          : [{ name: firstColor, hex: "#111111" }];
      colorsList.innerHTML = swatches
        .map(
          (c, i) => `
          <button
            type="button"
            data-qv-color="${c.name}"
            class="min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
              i === 0
                ? "border-signal bg-gallery text-carbon font-semibold"
                : "border-tech bg-studio text-graphite hover:border-carbon"
            }"
          >
            <span class="w-4 h-4 rounded-full border border-black/20 shrink-0" style="background-color: ${c.hex};"></span>
            <span>${c.name}</span>
          </button>
        `
        )
        .join("");

      colorsList.querySelectorAll("[data-qv-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.quickView.selectedColor = btn.dataset.qvColor;
          if (colorNameEl) colorNameEl.textContent = btn.dataset.qvColor;
          colorsList.querySelectorAll("[data-qv-color]").forEach((b) => {
            const active = b === btn;
            b.className = `min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-all ${
              active
                ? "border-signal bg-gallery text-carbon font-semibold"
                : "border-tech bg-studio text-graphite hover:border-carbon"
            }`;
          });
        });
      });
    }

    renderSizeGuideContent(product);
    renderQuickViewSizes(product);

    const errEl = document.getElementById("qv-size-error");
    if (errEl) errEl.classList.add("hidden");

    const scrollBody = document.getElementById("qv-scroll-body");
    if (scrollBody) scrollBody.scrollTop = 0;

    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    refreshIcons();
  }

  function renderQuickViewSizes(product) {
    const sizesGrid = document.getElementById("qv-sizes-grid");
    const convEl = document.getElementById("qv-size-conversion");
    const guideBtnLbl = document.getElementById("qv-guide-btn-label");
    const errEl = document.getElementById("qv-size-error");
    if (!sizesGrid) return;

    const { universe, colsClass, hint, guideLabel } = getSizeUniverseForProduct(product);
    sizesGrid.className = `grid ${colsClass} gap-2`;
    if (guideBtnLbl) guideBtnLbl.textContent = guideLabel;

    if (state.quickView.selectedSize && convEl) {
      convEl.textContent = formatSizeEquiv(state.quickView.selectedSize, product);
    } else if (convEl) {
      convEl.textContent = hint;
    }

    sizesGrid.innerHTML = universe
      .map((sz) => {
        const available = (product.sizes || []).some((s) => String(s) === String(sz));
        const selected = String(state.quickView.selectedSize) === String(sz);
        const us = SIZE_CHART[sz] ? SIZE_CHART[sz].us : "";

        if (!available) {
          return `
            <button
              type="button"
              disabled
              class="min-h-[46px] min-w-[44px] h-12 radius-inner border border-tech/70 bg-studio/40 text-graphite/40 font-mono text-xs flex flex-col items-center justify-center line-through cursor-not-allowed"
            >
              <span>${sz}</span>
              <span class="text-[9px]">AGOT.</span>
            </button>
          `;
        }

        return `
          <button
            type="button"
            data-qv-size="${sz}"
            class="size-pill min-h-[46px] min-w-[44px] h-12 px-2.5 border border-tech bg-studio hover:border-signal flex flex-col items-center justify-center ${
              selected ? "is-selected" : "text-carbon"
            }"
          >
            <span class="font-display font-bold text-sm leading-none">${sz}</span>
            ${us ? `<span class="font-mono text-[9px] opacity-80 mt-0.5">US ${us}</span>` : ""}
          </button>
        `;
      })
      .join("");

    sizesGrid.querySelectorAll("[data-qv-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sz = btn.dataset.qvSize;
        state.quickView.selectedSize = sz;
        sizesGrid.querySelectorAll("[data-qv-size]").forEach((b) => {
          b.classList.toggle("is-selected", b.dataset.qvSize === sz);
        });
        if (convEl) convEl.textContent = formatSizeEquiv(sz, product);
        if (errEl) errEl.classList.add("hidden");
      });
    });
  }

  function closeQuickView() {
    const modal = document.getElementById("quickview-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    const cartDrawer = document.getElementById("cart-drawer");
    const navDrawer = document.getElementById("mobile-nav-drawer");
    if (
      (!cartDrawer || !cartDrawer.classList.contains("is-open")) &&
      (!navDrawer || !navDrawer.classList.contains("is-open"))
    ) {
      document.body.style.overflow = "";
    }
  }

  function initQuickView() {
    const modal = document.getElementById("quickview-modal");
    const sheetHeader = document.getElementById("qv-sheet-header");
    const photoFrame = document.getElementById("qv-photo-frame");
    const closeBtn = document.getElementById("qv-close-btn");
    const toggleBpBtn = document.getElementById("qv-toggle-blueprint");
    const bpCanvas = document.getElementById("qv-blueprint-canvas");
    const toggleGuideBtn = document.getElementById("qv-toggle-guide-btn");
    const guideBox = document.getElementById("qv-size-guide-box");
    const addBtn = document.getElementById("qv-add-to-cart-btn");
    const directWaBtn = document.getElementById("qv-direct-wa-btn");
    const sizeWrapper = document.getElementById("qv-size-wrapper");
    const sizeError = document.getElementById("qv-size-error");

    if (closeBtn) closeBtn.addEventListener("click", closeQuickView);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeQuickView();
      });
    }

    // Deslizar hacia abajo en la cabecera del Bottom Sheet para cerrar en móvil
    if (sheetHeader) {
      let headerStartY = 0;
      sheetHeader.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches && e.touches[0]) headerStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      sheetHeader.addEventListener(
        "touchend",
        (e) => {
          if (!e.changedTouches || !e.changedTouches[0]) return;
          const dy = e.changedTouches[0].clientY - headerStartY;
          if (dy > 52) closeQuickView();
        },
        { passive: true }
      );
    }

    // Toque directo o deslizamiento (touch swipe) en la foto del modal cuando tiene 2ª foto
    if (photoFrame) {
      let pStartX = 0;
      let pStartY = 0;
      let swipedPhoto = false;

      photoFrame.addEventListener(
        "touchstart",
        (e) => {
          if (!e.touches || !e.touches[0]) return;
          pStartX = e.touches[0].clientX;
          pStartY = e.touches[0].clientY;
          swipedPhoto = false;
        },
        { passive: true }
      );

      photoFrame.addEventListener(
        "touchend",
        (e) => {
          const prod = state.quickView.product;
          if (!prod || !prod.imageHover || prod.imageHover === prod.image) return;
          if (!e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - pStartX;
          const dy = e.changedTouches[0].clientY - pStartY;
          if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) {
            swipedPhoto = true;
            setQuickViewPhotoIndex(state.quickView.photoIndex + (dx < 0 ? 1 : -1));
          }
        },
        { passive: true }
      );

      photoFrame.addEventListener("click", () => {
        if (swipedPhoto) {
          swipedPhoto = false;
          return;
        }
        const prod = state.quickView.product;
        if (!prod || !prod.imageHover || prod.imageHover === prod.image) return;
        setQuickViewPhotoIndex(state.quickView.photoIndex + 1);
      });
    }

    if (toggleBpBtn && bpCanvas) {
      toggleBpBtn.addEventListener("click", () => {
        state.quickView.blueprintVisible = !state.quickView.blueprintVisible;
        const on = state.quickView.blueprintVisible;
        bpCanvas.classList.toggle("blueprint-muted", !on);
        toggleBpBtn.textContent = on ? "Overlay: ON" : "Overlay: OFF";
      });
    }

    if (toggleGuideBtn && guideBox) {
      toggleGuideBtn.addEventListener("click", () => {
        state.quickView.guideOpen = !state.quickView.guideOpen;
        guideBox.classList.toggle("hidden", !state.quickView.guideOpen);
      });
    }

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        if (!state.quickView.product) return;
        if (!state.quickView.selectedSize) {
          triggerSizeWarning(sizeWrapper, sizeError);
          return;
        }
        addToCart(
          state.quickView.product,
          state.quickView.selectedSize,
          state.quickView.selectedColor
        );
        closeQuickView();
      });
    }

    if (directWaBtn) {
      directWaBtn.addEventListener("click", () => {
        if (!state.quickView.product) return;
        if (!state.quickView.selectedSize) {
          triggerSizeWarning(sizeWrapper, sizeError);
          return;
        }
        const p = state.quickView.product;
        const sz = state.quickView.selectedSize;
        const col = state.quickView.selectedColor || p.colorway;
        const sym = STORE.checkout.currencySymbol;
        const cur = STORE.checkout.currency;
        const msg = [
          `*${STORE.brand.fullName || STORE.brand.name} — PEDIDO DIRECTO*`,
          `────────────────────────`,
          `• *Producto:* ${p.name}`,
          `• *Categoría:* ${p.category} (${p.fit || "Original"})`,
          `• *Color:* ${col}`,
          `• *Talla:* ${formatSizeShortBadge(sz)}`,
          `• *SKU:* ${p.sku}`,
          `• *Precio:* ${sym}${p.price} ${cur}`,
          `────────────────────────`,
          `¡Hola equipo ${STORE.brand.name}! Quiero consultar disponibilidad para comprar esta pieza.`
        ].join("\n");

        window.open(
          `https://wa.me/${getSanitizedWhatsAppNumber()}?text=${encodeURIComponent(msg)}`,
          "_blank",
          "noopener,noreferrer"
        );
      });
    }
  }

  /* ========================================================================
     9. VISOR ESPECIALIZADO 360° (SWIPE + TOQUE DIRECTO) & DROP SEMANAL
     ======================================================================== */
  function normalizeAngle(deg) {
    return ((deg % 360) + 360) % 360;
  }
  function shortestAngleDiff(fromDeg, toDeg) {
    return ((toDeg - fromDeg + 540) % 360) - 180;
  }

  function renderVisorHotspotsAndConnector() {
    const layer = document.getElementById("visor-hotspots-layer");
    const svgConn = document.getElementById("visor-connector-svg");
    if (!layer || !svgConn || !VISOR_DATA) return;

    const frameData = VISOR_DATA.frames[state.visor.currentFrame];
    const hotspots = frameData.hotspots || [];
    const activeIdx = state.visor.selectedHotspotIndex;

    let floatingHtml = "";
    let svgLineHtml = "";

    if (activeIdx !== null && hotspots[activeIdx]) {
      const hs = hotspots[activeIdx];
      const tagX = Math.max(22, Math.min(78, hs.x + (hs.dx || 12)));
      const tagY = Math.max(20, Math.min(82, hs.y + (hs.dy || -15)));
      const midX = hs.x + (tagX - hs.x) * 0.55;

      svgLineHtml = `
        <polyline points="${hs.x},${hs.y} ${midX.toFixed(1)},${tagY} ${tagX},${tagY}" fill="none" stroke="var(--accent-primary)" stroke-width="0.4" stroke-dasharray="0.9 0.7" />
        <circle cx="${tagX}" cy="${tagY}" r="0.7" fill="var(--accent-primary)" />
      `;
      floatingHtml = `
        <div class="visor-floating-tag" style="left: ${tagX}%; top: ${tagY}%;">
          <span class="block font-mono text-[8px] tracking-wider text-accent-dark font-bold uppercase">${hs.tag}</span>
          <span class="block font-display text-[11px] sm:text-xs font-bold text-white">${hs.title}</span>
        </div>
      `;
    }

    svgConn.innerHTML = svgLineHtml;
    layer.innerHTML =
      hotspots
        .map(
          (hs, idx) => `
          <button type="button" class="visor-hotspot ${idx === activeIdx ? "is-selected" : ""}" style="left: ${hs.x}%; top: ${hs.y}%;" data-hotspot-idx="${idx}" aria-label="${hs.title}">
            ${idx + 1}
          </button>
        `
        )
        .join("") + floatingHtml;

    layer.querySelectorAll("[data-hotspot-idx]").forEach((btn) => {
      const activate = (e) => {
        e.stopPropagation();
        state.visor.selectedHotspotIndex = Number(btn.dataset.hotspotIdx);
        state.visor.lastManualInteraction = Date.now();
        renderVisorHotspotsAndConnector();
      };
      btn.addEventListener("click", activate);
      if (IS_FINE_POINTER) btn.addEventListener("mouseenter", activate);
    });
  }

  function applyVisorDiscreteFrame(frameIdx, spinDirection = 0) {
    if (!VISOR_DATA) return;
    const total = VISOR_DATA.frames.length;
    const safeIdx = ((frameIdx % total) + total) % total;
    if (safeIdx === state.visor.currentFrame) return;

    state.visor.currentFrame = safeIdx;
    state.visor.selectedHotspotIndex = 0;

    const frameData = VISOR_DATA.frames[safeIdx];
    const shiftPx = spinDirection >= 0 ? 14 : -14;

    document.querySelectorAll(".visor-frame-img").forEach((img, idx) => {
      if (idx === safeIdx) {
        img.style.setProperty("--spin-offset", `${shiftPx}px`);
        img.classList.add("is-active");
      } else {
        img.classList.remove("is-active");
      }
    });

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setTxt("visor-counter-text", frameData.code);
    setTxt("visor-angle-name", frameData.dialLabel);
    setTxt("visor-station-code", frameData.code);
    setTxt("visor-station-label", frameData.dialLabel);

    document.querySelectorAll("[data-visor-thumb]").forEach((btn) => {
      const active = Number(btn.dataset.visorThumb) === safeIdx;
      btn.classList.toggle("border-signal", active);
      btn.classList.toggle("border-tech", !active);
      btn.classList.toggle("opacity-70", !active);
    });

    renderVisorHotspotsAndConnector();
  }

  function initVisorEspecializado() {
    if (!VISOR_DATA) return;
    const stage = document.getElementById("visor-drag-stage");
    const rig3d = document.getElementById("visor-3d-rig");
    const floorShadow = document.getElementById("visor-floor-shadow");
    const dialArc = document.getElementById("visor-dial-arc");
    const dialNeedle = document.getElementById("visor-dial-needle");
    const prevBtn = document.getElementById("visor-prev-btn");
    const nextBtn = document.getElementById("visor-next-btn");
    const bpToggleBtn = document.getElementById("visor-blueprint-toggle");
    const bpTop = document.getElementById("visor-bp-overlay-top");
    const bpBottom = document.getElementById("visor-bp-overlay-bottom");
    const sizesGrid = document.getElementById("visor-sizes-grid");
    const sizeEquiv = document.getElementById("visor-size-equiv");
    const sizeBox = document.getElementById("visor-size-box");
    const sizeAlert = document.getElementById("visor-size-alert");
    const addCartBtn = document.getElementById("visor-add-cart-btn");
    const openBpModalBtn = document.getElementById("visor-open-blueprint-btn");

    renderVisorHotspotsAndConnector();

    function snapToStation(stationIndex) {
      const total = VISOR_DATA.frames.length;
      const safeIdx = ((stationIndex % total) + total) % total;
      state.visor.lastManualInteraction = Date.now();
      state.visor.velocity = 0;
      state.visor.targetSnapAngle = safeIdx * 90;
    }

    if (prevBtn) prevBtn.addEventListener("click", () => snapToStation(state.visor.currentFrame - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => snapToStation(state.visor.currentFrame + 1));
    document.querySelectorAll("[data-visor-thumb]").forEach((btn) => {
      btn.addEventListener("click", () => snapToStation(Number(btn.dataset.visorThumb)));
    });

    if (bpToggleBtn) {
      bpToggleBtn.addEventListener("click", () => {
        state.visor.blueprintVisible = !state.visor.blueprintVisible;
        const on = state.visor.blueprintVisible;
        bpToggleBtn.textContent = on ? "HUD: ON" : "HUD: OFF";
        if (bpTop) bpTop.style.opacity = on ? "1" : "0";
        if (bpBottom) bpBottom.style.opacity = on ? "1" : "0";
      });
    }

    if (stage) {
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let startFrameOnDown = 0;

      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".visor-hotspot") || e.target.closest("button")) return;
        state.visor.isDragging = true;
        state.visor.targetSnapAngle = null;
        state.visor.velocity = 0;
        state.visor.lastManualInteraction = Date.now();
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        startFrameOnDown = state.visor.currentFrame;
        if (stage.setPointerCapture) {
          try {
            stage.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
      });

      stage.addEventListener("pointermove", (e) => {
        if (IS_FINE_POINTER && e.pointerType !== "touch") {
          const rect = stage.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          state.visor.hoverTiltY = Math.max(-1, Math.min(1, nx)) * 5.5;
          state.visor.hoverTiltX = Math.max(-1, Math.min(1, -ny)) * 3.8;
        } else {
          state.visor.hoverTiltX = 0;
          state.visor.hoverTiltY = 0;
        }
        if (!state.visor.isDragging) return;
        const deltaX = e.clientX - lastX;
        lastX = e.clientX;
        state.visor.lastManualInteraction = Date.now();
        const degDelta = deltaX * 0.85;
        state.visor.angle = normalizeAngle(state.visor.angle + degDelta);
        state.visor.velocity = state.visor.velocity * 0.35 + degDelta * 0.65;
      });

      const releaseDrag = (e) => {
        if (!state.visor.isDragging) return;
        state.visor.isDragging = false;
        if (!e || typeof e.clientX !== "number") return;

        const totalDx = e.clientX - startX;
        const totalDy = e.clientY - startY;

        // 1. Toque directo (tap): avanza o retrocede de ángulo sin necesidad de arrastrar
        if (Math.abs(totalDx) < 9 && Math.abs(totalDy) < 9) {
          const rect = stage.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / Math.max(rect.width, 1);
          const stepDir = relX < 0.34 ? -1 : 1;
          snapToStation(state.visor.currentFrame + stepDir);
          return;
        }

        // 2. Swipe táctil corto/rápido: garantiza cambio limpio al siguiente ángulo
        if (
          Math.abs(totalDx) >= 22 &&
          Math.abs(totalDx) > Math.abs(totalDy) &&
          state.visor.currentFrame === startFrameOnDown
        ) {
          const swipeDir = totalDx < 0 ? 1 : -1;
          snapToStation(startFrameOnDown + swipeDir);
        }
      };

      stage.addEventListener("pointerup", releaseDrag);
      stage.addEventListener("pointercancel", () => {
        state.visor.isDragging = false;
      });
      stage.addEventListener("pointerleave", () => {
        state.visor.hoverTiltX = 0;
        state.visor.hoverTiltY = 0;
      });
    }

    function tickVisor() {
      const v = state.visor;
      if (!v.isDragging) {
        if (v.targetSnapAngle !== null) {
          const diff = shortestAngleDiff(v.angle, v.targetSnapAngle);
          if (Math.abs(diff) < 0.35) {
            v.angle = normalizeAngle(v.targetSnapAngle);
            v.targetSnapAngle = null;
          } else {
            v.angle = normalizeAngle(v.angle + diff * 0.17);
          }
        } else if (Math.abs(v.velocity) > 0.08) {
          v.angle = normalizeAngle(v.angle + v.velocity);
          v.velocity *= 0.92;
        } else {
          v.velocity = 0;
          const nearest = Math.round(v.angle / 90) * 90;
          const diff = shortestAngleDiff(v.angle, nearest);
          v.angle =
            Math.abs(diff) > 0.15 ? normalizeAngle(v.angle + diff * 0.1) : normalizeAngle(nearest);
        }
      }

      const stationIdx = Math.round(v.angle / 90) % 4;
      if (stationIdx !== v.currentFrame) applyVisorDiscreteFrame(stationIdx, v.velocity);

      const intraOffset = shortestAngleDiff(v.currentFrame * 90, v.angle);
      const desiredTiltY = IS_FINE_POINTER ? v.hoverTiltY + intraOffset * 0.15 : 0;
      const desiredTiltX = IS_FINE_POINTER ? v.hoverTiltX : 0;
      v.curTiltY += (desiredTiltY - v.curTiltY) * 0.16;
      v.curTiltX += (desiredTiltX - v.curTiltX) * 0.16;

      if (rig3d) {
        rig3d.style.transform = IS_FINE_POINTER
          ? `rotateX(${v.curTiltX.toFixed(2)}deg) rotateY(${v.curTiltY.toFixed(2)}deg)`
          : "none";
      }
      if (floorShadow) {
        floorShadow.style.transform = IS_FINE_POINTER
          ? `translate3d(${(-v.curTiltY * 1.8).toFixed(1)}px, 0, 0)`
          : "none";
      }
      if (dialNeedle) dialNeedle.setAttribute("transform", `rotate(${v.angle.toFixed(1)} 60 60)`);
      if (dialArc) {
        const offset = 314.16 * (1 - Math.max(0.25, (v.currentFrame + 1) / 4));
        dialArc.setAttribute("stroke-dashoffset", offset.toFixed(2));
      }
      requestAnimationFrame(tickVisor);
    }
    requestAnimationFrame(tickVisor);

    if (sizesGrid) {
      sizesGrid.innerHTML = FOOTWEAR_SIZES.map(
        (sz) =>
          `<button type="button" data-visor-size="${sz}" class="size-pill min-h-[44px] h-11 border border-tech bg-gallery hover:border-signal font-display text-xs font-bold text-carbon">${sz}</button>`
      ).join("");
      sizesGrid.querySelectorAll("[data-visor-size]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sz = btn.dataset.visorSize;
          state.visor.selectedSize = sz;
          sizesGrid.querySelectorAll(".size-pill").forEach((b) => {
            b.classList.toggle("is-selected", b.dataset.visorSize === sz);
          });
          if (sizeEquiv) sizeEquiv.textContent = formatSizeEquiv(sz);
          if (sizeAlert) sizeAlert.classList.add("hidden");
        });
      });
    }

    if (addCartBtn) {
      addCartBtn.addEventListener("click", () => {
        if (!state.visor.selectedSize) {
          triggerSizeWarning(sizeBox, sizeAlert);
          return;
        }
        const prod =
          PRODUCTS.find((p) => String(p.id) === String(VISOR_DATA.productId)) ||
          FALLBACK_PRODUCTS.find((p) => String(p.id) === String(VISOR_DATA.productId)) ||
          PRODUCTS[0];
        if (prod) addToCart(prod, state.visor.selectedSize);
      });
    }

    if (openBpModalBtn) {
      openBpModalBtn.addEventListener("click", () => {
        openQuickView(VISOR_DATA.productId, state.visor.selectedSize);
      });
    }
  }

  function initWeeklyDrop() {
    if (!DROP_DATA) return;
    const sizesList = document.getElementById("drop-sizes-list");
    const sizeEquiv = document.getElementById("drop-size-equiv");
    const sizeContainer = document.getElementById("drop-size-container");
    const sizeAlert = document.getElementById("drop-size-alert");
    const addBtn = document.getElementById("drop-add-cart-btn");
    const inspectBtn = document.getElementById("drop-inspect-bp-btn");

    if (sizesList) {
      sizesList.innerHTML = DROP_DATA.sizes
        .map(
          (sz) =>
            `<button type="button" data-drop-size="${sz}" class="size-pill size-pill--dark w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/25 hover:border-white font-display text-xs font-bold text-white flex items-center justify-center">${sz}</button>`
        )
        .join("");
      sizesList.querySelectorAll("[data-drop-size]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sz = btn.dataset.dropSize;
          state.drop.selectedSize = sz;
          sizesList.querySelectorAll("[data-drop-size]").forEach((b) => {
            b.classList.toggle("is-selected", b.dataset.dropSize === sz);
          });
          if (sizeEquiv) sizeEquiv.textContent = formatSizeEquiv(sz);
          if (sizeAlert) sizeAlert.classList.add("hidden");
        });
      });
    }

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        if (!state.drop.selectedSize) {
          triggerSizeWarning(sizeContainer, sizeAlert);
          return;
        }
        const dropProd =
          PRODUCTS.find((p) => String(p.id) === String(DROP_DATA.productId)) ||
          FALLBACK_PRODUCTS.find((p) => String(p.id) === String(DROP_DATA.productId)) ||
          PRODUCTS[0];
        if (dropProd) addToCart(dropProd, state.drop.selectedSize);
      });
    }

    if (inspectBtn) {
      inspectBtn.addEventListener("click", () =>
        openQuickView(DROP_DATA.productId, state.drop.selectedSize)
      );
    }

    const deadline = Date.now() + ((2 * 24 + 14) * 3600 + 38 * 60 + 45) * 1000;
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");

    function tickCountdown() {
      const diff = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      if (dEl) dEl.textContent = String(Math.floor(diff / 86400)).padStart(2, "0");
      if (hEl) hEl.textContent = String(Math.floor((diff % 86400) / 3600)).padStart(2, "0");
      if (mEl) mEl.textContent = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      if (sEl) sEl.textContent = String(diff % 60).padStart(2, "0");
    }
    tickCountdown();
    setInterval(tickCountdown, 1000);
  }

  /* ========================================================================
     10. BOLSA LATERAL FULL-SCREEN EN MÓVIL & CHECKOUT POR WHATSAPP
     ======================================================================== */
  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) state.cart = parsed;
      }
    } catch (_) {
      state.cart = [];
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch (_) {}
  }

  function addToCart(product, selectedSize, selectedColor = null) {
    if (!product || !selectedSize) return;
    const sizeStr = String(selectedSize).trim();
    const colorStr =
      selectedColor ||
      (product.colors && product.colors[0] ? product.colors[0].name : product.colorway);
    const key = `${product.id}-${sizeStr}-${colorStr}`;
    const existing = state.cart.find((item) => item.key === key);

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        productId: product.id,
        itemCode: product.itemCode,
        category: product.category || "Moda",
        fit: product.fit || "",
        name: product.name,
        colorway: colorStr,
        sku: product.sku,
        price: product.price,
        image: product.image,
        size: sizeStr,
        sizeDisplay: formatSizeShortBadge(sizeStr),
        qty: 1
      });
    }

    saveCartToStorage();
    renderCartUI(true);
    showToast(`${product.name} (${formatSizeShortBadge(sizeStr)}) añadido a tu bolsa.`);
    openCartDrawer();
  }

  function updateCartItemQty(key, delta) {
    const idx = state.cart.findIndex((item) => item.key === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    saveCartToStorage();
    renderCartUI(false);
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter((item) => item.key !== key);
    saveCartToStorage();
    renderCartUI(false);
  }

  function getSelectedShippingInfo() {
    const selectedRadio = document.querySelector('input[name="vertice-shipping"]:checked');
    if (selectedRadio) {
      return {
        label: selectedRadio.value,
        cost: Number(selectedRadio.dataset.shippingCost) || 0
      };
    }
    const fallbackOpt = (STORE.checkout.deliveryOptions || [])[0];
    return {
      label: fallbackOpt ? fallbackOpt.label : "Coordinar entrega",
      cost: fallbackOpt ? Number(fallbackOpt.cost) || 0 : 0
    };
  }

  function renderCartUI(animateBadge = false) {
    const badge = document.getElementById("cart-count-badge");
    const drawerTag = document.getElementById("drawer-count-tag");
    const container = document.getElementById("cart-items-container");
    const totalEl = document.getElementById("cart-total-usd");
    const checkoutBtn = document.getElementById("checkout-whatsapp-btn");

    const sym = STORE.checkout.currencySymbol;
    const cur = STORE.checkout.currency;
    const totalItems = state.cart.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const shippingCost = state.cart.length > 0 ? getSelectedShippingInfo().cost : 0;
    const totalAmount = subtotal + shippingCost;

    if (badge) {
      badge.textContent = String(totalItems);
      if (animateBadge) {
        badge.classList.remove("badge-pop");
        void badge.offsetWidth;
        badge.classList.add("badge-pop");
      }
    }
    if (drawerTag) drawerTag.textContent = `[${totalItems}]`;
    if (totalEl) totalEl.textContent = `${sym}${totalAmount}`;
    if (checkoutBtn) {
      checkoutBtn.disabled = state.cart.length === 0;
      checkoutBtn.classList.toggle("opacity-50", state.cart.length === 0);
      checkoutBtn.classList.toggle("pointer-events-none", state.cart.length === 0);
    }

    if (!container) return;

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="h-full min-h-[220px] flex flex-col items-center justify-center text-center px-4 radius-card border border-dashed border-tech bg-gallery">
          <span class="text-xs font-bold uppercase tracking-wider text-graphite mb-2">Bolsa vacía</span>
          <p class="font-display font-bold text-lg text-carbon mb-1">Aún no has elegido piezas</p>
          <p class="text-xs text-graphite mb-5 max-w-xs">Explora nuestro catálogo de calzado, streetwear y accesorios.</p>
          <a href="#catalogo" id="empty-cart-explore-btn" class="btn-sweep btn-sweep--signal min-h-[44px] h-11 px-5 text-xs font-semibold">
            <span>Explorar Colección</span>
            <span class="btn-arrow">→</span>
          </a>
        </div>
      `;
      const exploreBtn = document.getElementById("empty-cart-explore-btn");
      if (exploreBtn) exploreBtn.addEventListener("click", closeCartDrawer);
      return;
    }

    container.innerHTML = state.cart
      .map((item) => {
        const displaySize = item.sizeDisplay || formatSizeShortBadge(item.size);
        return `
        <div class="radius-inner bg-gallery border border-tech p-3 flex gap-3 items-center">
          <div class="w-20 h-24 radius-inner bg-studio border border-tech shrink-0 overflow-hidden">
            <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[10px] font-bold uppercase tracking-wider text-signal truncate">${item.category} • ${item.itemCode}</span>
              <button
                type="button"
                data-cart-remove="${item.key}"
                aria-label="Eliminar ${item.name}"
                class="w-7 h-7 -mr-1 -mt-1 rounded-full flex items-center justify-center text-graphite hover:text-signal hover:bg-studio text-xs shrink-0"
              >
                ✕
              </button>
            </div>
            <h4 class="font-display font-bold text-sm text-carbon truncate">${item.name}</h4>
            <p class="text-[11px] text-graphite truncate">Color: ${item.colorway}</p>
            <div class="mt-1 inline-block px-2 py-0.5 rounded bg-studio border border-tech font-mono text-[10px] text-carbon">
              Talla: <strong>${displaySize}</strong>
            </div>
            <div class="mt-2.5 flex items-center justify-between gap-2">
              <!-- Controles -/+ grandes cómodos para el dedo -->
              <div class="inline-flex items-center border border-tech bg-studio rounded-full overflow-hidden">
                <button
                  type="button"
                  data-cart-dec="${item.key}"
                  aria-label="Disminuir cantidad"
                  class="w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center text-sm font-bold hover:bg-signal hover:text-white active:bg-signal active:text-white transition-colors"
                >
                  −
                </button>
                <span class="w-8 text-center font-mono text-xs font-bold text-carbon">${item.qty}</span>
                <button
                  type="button"
                  data-cart-inc="${item.key}"
                  aria-label="Aumentar cantidad"
                  class="w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center text-sm font-bold hover:bg-signal hover:text-white active:bg-signal active:text-white transition-colors"
                >
                  +
                </button>
              </div>
              <span class="font-display font-extrabold text-sm sm:text-base text-signal shrink-0">
                ${sym}${item.price * item.qty} <span class="font-mono text-[10px] font-normal text-graphite">${cur}</span>
              </span>
            </div>
          </div>
        </div>
      `;
      })
      .join("");

    container.querySelectorAll("[data-cart-dec]").forEach((btn) => {
      btn.addEventListener("click", () => updateCartItemQty(btn.dataset.cartDec, -1));
    });
    container.querySelectorAll("[data-cart-inc]").forEach((btn) => {
      btn.addEventListener("click", () => updateCartItemQty(btn.dataset.cartInc, 1));
    });
    container.querySelectorAll("[data-cart-remove]").forEach((btn) => {
      btn.addEventListener("click", () => removeCartItem(btn.dataset.cartRemove));
    });
  }

  function openCartDrawer() {
    closeMobileNavDrawer();
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    if (drawer) drawer.classList.add("is-open");
    if (backdrop) backdrop.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeCartDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    if (drawer) drawer.classList.remove("is-open");
    if (backdrop) backdrop.classList.remove("is-open");
    const qvModal = document.getElementById("quickview-modal");
    const navDrawer = document.getElementById("mobile-nav-drawer");
    if (
      (!qvModal || !qvModal.classList.contains("is-open")) &&
      (!navDrawer || !navDrawer.classList.contains("is-open"))
    ) {
      document.body.style.overflow = "";
    }
  }

  function checkoutViaWhatsApp() {
    if (state.cart.length === 0) return;

    const sym = STORE.checkout.currencySymbol;
    const cur = STORE.checkout.currency;
    const shippingInfo = getSelectedShippingInfo();
    const noteEl = document.getElementById("cart-customer-note");
    const customerNote = noteEl ? noteEl.value.trim() : "";

    const subtotal = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const grandTotal = subtotal + shippingInfo.cost;
    const totalUnits = state.cart.reduce((acc, item) => acc + item.qty, 0);

    const itemLines = state.cart.map((item, i) => {
      const displaySize = item.sizeDisplay || formatSizeShortBadge(item.size);
      return (
        `${i + 1}. *${item.name}*\n` +
        `   • Categoría: ${item.category} | Color: ${item.colorway}\n` +
        `   • Talla: *${displaySize}* | Cant: ${item.qty} | Subtotal: *${sym}${item.price * item.qty} ${cur}*`
      );
    });

    const shipSuffix = shippingInfo.cost > 0 ? ` (+${sym}${shippingInfo.cost} ${cur})` : "";

    const messageParts = [
      `*${STORE.brand.fullName || STORE.brand.name} — NUEVO PEDIDO ONLINE*`,
      STORE.brand.location,
      STORE.checkout.messageHeader ? `\n${STORE.checkout.messageHeader}` : null,
      `────────────────────────────────`,
      ...itemLines,
      `────────────────────────────────`,
      `• *Total de piezas:* ${totalUnits}`,
      `• *Entrega:* ${shippingInfo.label}${shipSuffix}`,
      customerNote ? `• *Cliente / Destino:* ${customerNote}` : null,
      `• *TOTAL A PAGAR:* *${sym}${grandTotal} ${cur}*`,
      `────────────────────────────────`,
      `¡Hola equipo ${STORE.brand.name}! Quiero confirmar mi pedido y coordinar el pago.`
    ].filter(Boolean);

    window.open(
      `https://wa.me/${getSanitizedWhatsAppNumber()}?text=${encodeURIComponent(messageParts.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function initCart() {
    const shippingGroup = document.getElementById("shipping-options-group");
    if (shippingGroup) {
      const opts = Array.isArray(STORE.checkout.deliveryOptions)
        ? STORE.checkout.deliveryOptions
        : [];
      shippingGroup.innerHTML = opts
        .map(
          (opt, idx) => `
          <label class="flex items-start gap-2.5 p-2.5 sm:p-3 radius-inner border ${
            idx === 0 ? "border-signal bg-studio" : "border-tech bg-studio/60"
          } cursor-pointer text-xs transition-colors">
            <input type="radio" name="vertice-shipping" value="${opt.label}" data-shipping-cost="${Number(opt.cost) || 0}" ${idx === 0 ? "checked" : ""} class="mt-0.5 w-4 h-4 shrink-0" style="accent-color: var(--accent-primary);" />
            <span class="leading-tight min-w-0">
              <strong class="block font-semibold text-carbon truncate">${opt.label}</strong>
              <span class="text-[11px] text-graphite block truncate">${opt.detail || "Entrega coordinada"}</span>
            </span>
          </label>
        `
        )
        .join("");

      shippingGroup.querySelectorAll('input[name="vertice-shipping"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          shippingGroup.querySelectorAll("label").forEach((lbl) => {
            const checked = lbl.querySelector("input").checked;
            lbl.classList.toggle("border-signal", checked);
            lbl.classList.toggle("border-tech", !checked);
          });
          renderCartUI(false);
        });
      });
    }

    loadCartFromStorage();
    renderCartUI(false);

    const openBtn = document.getElementById("open-cart-btn");
    const drawerBagBtn = document.getElementById("drawer-open-bag-btn");
    const closeBtn = document.getElementById("close-cart-btn");
    const backdrop = document.getElementById("cart-backdrop");
    const checkoutBtn = document.getElementById("checkout-whatsapp-btn");

    if (openBtn) openBtn.addEventListener("click", openCartDrawer);
    if (drawerBagBtn) drawerBagBtn.addEventListener("click", openCartDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);
    if (backdrop) backdrop.addEventListener("click", closeCartDrawer);
    if (checkoutBtn) checkoutBtn.addEventListener("click", checkoutViaWhatsApp);
  }

  /* ========================================================================
     11. SCROLL MAESTRO, CAJÓN LATERAL MÓVIL & ARRANQUE
     ======================================================================== */
  function openMobileNavDrawer() {
    const drawer = document.getElementById("mobile-nav-drawer");
    const backdrop = document.getElementById("mobile-nav-backdrop");
    const menuBtn = document.getElementById("mobile-menu-btn");
    if (drawer) drawer.classList.add("is-open");
    if (backdrop) backdrop.classList.add("is-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMobileNavDrawer() {
    const drawer = document.getElementById("mobile-nav-drawer");
    const backdrop = document.getElementById("mobile-nav-backdrop");
    const menuBtn = document.getElementById("mobile-menu-btn");
    if (drawer) drawer.classList.remove("is-open");
    if (backdrop) backdrop.classList.remove("is-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    const qvModal = document.getElementById("quickview-modal");
    const cartDrawer = document.getElementById("cart-drawer");
    if (
      (!qvModal || !qvModal.classList.contains("is-open")) &&
      (!cartDrawer || !cartDrawer.classList.contains("is-open"))
    ) {
      document.body.style.overflow = "";
    }
  }

  function initMasterScrollAndNav() {
    const progressEl = document.getElementById("scroll-progress");
    const navbar = document.getElementById("main-navbar");
    const visorWord = document.getElementById("visor-parallax-word");
    const visorSection = document.getElementById("visor-especializado");

    window.addEventListener(
      "scroll",
      () => {
        const scrollY = window.scrollY || window.pageYOffset;
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        if (progressEl) {
          progressEl.style.transform = `scaleX(${Math.min(Math.max(scrollY / maxScroll, 0), 1).toFixed(4)})`;
        }
        if (navbar) navbar.classList.toggle("is-scrolled", scrollY > 24);
        if (visorSection && visorWord) {
          const rect = visorSection.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            const p = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
            visorWord.style.transform = `translate3d(${((0.5 - p) * 110).toFixed(1)}px, 0, 0)`;
          }
        }
      },
      { passive: true }
    );

    const menuBtn = document.getElementById("mobile-menu-btn");
    const closeMenuBtn = document.getElementById("close-mobile-menu-btn");
    const navBackdrop = document.getElementById("mobile-nav-backdrop");
    const navDrawer = document.getElementById("mobile-nav-drawer");

    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        if (navDrawer && navDrawer.classList.contains("is-open")) {
          closeMobileNavDrawer();
        } else {
          openMobileNavDrawer();
        }
      });
    }
    if (closeMenuBtn) closeMenuBtn.addEventListener("click", closeMobileNavDrawer);
    if (navBackdrop) navBackdrop.addEventListener("click", closeMobileNavDrawer);

    if (navDrawer) {
      navDrawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => closeMobileNavDrawer());
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeQuickView();
        closeCartDrawer();
        closeMobileNavDrawer();
      }
    });

    window.addEventListener("storage", (e) => {
      if (e.key === SAAS_STORAGE_KEY && !IS_IN_PREVIEW) {
        window.location.reload();
      }
    });
  }

  /* ========================================================================
     12. PUENTE EN TIEMPO REAL CON EL PANEL ADMIN (POSTMESSAGE SIN RECARGA)
     ======================================================================== */
  async function applyLiveConfigFromAdmin(incoming) {
    if (!incoming || typeof incoming !== "object") return;

    if (incoming.brand) Object.assign(STORE.brand, incoming.brand);
    if (incoming.theme) {
      Object.assign(STORE.theme, incoming.theme);
      STORE.theme.accentPrimary =
        incoming.theme.accentPrimary || incoming.theme.accent || STORE.theme.accentPrimary;
      STORE.theme.accent = STORE.theme.accentPrimary;
      STORE.theme.accentHover = darkenHexColor(STORE.theme.accentPrimary);
    }
    if (incoming.layout) {
      if (incoming.layout.navbarStyle !== undefined)
        STORE.layout.navbarStyle = incoming.layout.navbarStyle;
      if (incoming.layout.borderRadius !== undefined)
        STORE.layout.borderRadius = incoming.layout.borderRadius;
      if (incoming.layout.catalogColumns !== undefined)
        STORE.layout.catalogColumns = incoming.layout.catalogColumns;
      if (incoming.layout.cardStyle !== undefined)
        STORE.layout.cardStyle = incoming.layout.cardStyle;
      if (Array.isArray(incoming.layout.sectionOrder))
        STORE.layout.sectionOrder = [...incoming.layout.sectionOrder];
      if (incoming.layout.sectionsEnabled) {
        STORE.layout.sectionsEnabled = Object.assign(
          {},
          STORE.layout.sectionsEnabled,
          incoming.layout.sectionsEnabled
        );
      }
    }
    if (incoming.checkout) Object.assign(STORE.checkout, incoming.checkout);
    if (incoming.features) Object.assign(STORE.features, incoming.features);
    if (incoming.media) {
      const nextBento = incoming.media.bento
        ? Object.assign({}, STORE.media.bento, incoming.media.bento)
        : STORE.media.bento;
      Object.assign(STORE.media, incoming.media);
      STORE.media.bento = nextBento;
    }
    if (incoming.widgets) {
      ["ticker", "rotatingSeal", "techGrid", "marquee", "floatingWhatsapp"].forEach((k) => {
        if (incoming.widgets[k]) {
          STORE.widgets[k] = Object.assign({}, STORE.widgets[k], incoming.widgets[k]);
        }
      });
    }
    if (incoming.animations) Object.assign(STORE.animations, incoming.animations);
    if (incoming.outfit) Object.assign(STORE.outfit, incoming.outfit);

    let shouldReloadCatalog = false;
    if (incoming.catalog) {
      const prevSig = JSON.stringify({
        source: STORE.catalog.source,
        url: STORE.catalog.googleSheetCsvUrl,
        prods: STORE.catalog.products
      });
      Object.assign(STORE.catalog, incoming.catalog);
      const nextSig = JSON.stringify({
        source: STORE.catalog.source,
        url: STORE.catalog.googleSheetCsvUrl,
        prods: STORE.catalog.products
      });
      shouldReloadCatalog = prevSig !== nextSig;
    }

    STORE.brand.fullName = [STORE.brand.name, STORE.brand.subtitle].filter(Boolean).join(" ").trim();

    applyStoreThemeAndLayout();
    applySectionsOrderAndVisibility();
    applyWidgetsBrandAndMedia();

    if (shouldReloadCatalog) {
      await loadCatalog();
      renderFilterControls();
    }
    renderCatalogGrid();
    renderOutfitSection();
    renderCartUI(false);
    refreshIcons();
  }

  function initLiveAdminPreviewBridge() {
    if (IS_IN_PREVIEW && document.body) {
      document.body.classList.add("in-preview-mode");
    }

    window.addEventListener("message", (event) => {
      const data = event.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "VERTICE_LIVE_CONFIG_UPDATE" && data.config) {
        applyLiveConfigFromAdmin(data.config);
      } else if (data.type === "VERTICE_PLAY_PRELOADER") {
        initPreloader(data.mode || "minimal-bar");
      } else if (data.type === "VERTICE_SCROLL_TO_SECTION" && data.sectionId) {
        const target =
          document.querySelector(`[data-section-id="${data.sectionId}"]`) ||
          document.getElementById(data.sectionId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });

    if (IS_IN_PREVIEW && window.parent && window.parent !== window) {
      try {
        window.parent.postMessage({ type: "VERTICE_PREVIEW_READY" }, "*");
      } catch (_) {}
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (IS_IN_PREVIEW && document.body) {
      document.body.classList.add("in-preview-mode");
    }
    applyStoreThemeAndLayout();
    applySectionsOrderAndVisibility();
    applyWidgetsBrandAndMedia();
    installImageExtensionFallback();
    refreshIcons();
    initPreloader();
    initRevealObserver();
    initCustomCursorAndMagnetic();
    await loadCatalog();
    initCatalogAndBento();
    renderOutfitSection();
    if (STORE.layout.sectionsEnabled.visor !== false && STORE.features.enableSpecializedViewer !== false) {
      initVisorEspecializado();
    }
    initQuickView();
    if (STORE.layout.sectionsEnabled.drop !== false && STORE.features.enableWeeklyDrop !== false) {
      initWeeklyDrop();
    }
    initCart();
    initMasterScrollAndNav();
    initLiveAdminPreviewBridge();
  });
})();
