/* ==========================================================================
   VÉRTICE SAAS MARCA BLANCA — MULTI-CATEGORY FASHION ENGINE (VANILLA JS)
   Lectura en tiempo real desde localStorage (VERTICE_SAAS_CONFIG) + config.js
   Soporte: Calzado (38–44) • Ropa (S, M, L, XL) • Accesorios (Talla Única)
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
      console.warn("[VÉRTICE SaaS] No se pudo leer VERTICE_SAAS_CONFIG de localStorage:", err);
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
    // Si el color es muy oscuro (ej. Negro #111111), aclaramos ligeramente en hover
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (lum < 0.12) {
      const nr = Math.min(255, r + 38);
      const ng = Math.min(255, g + 38);
      const nb = Math.min(255, b + 38);
      return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    }
    const nr = Math.max(0, Math.round(r * (1 - factor)));
    const ng = Math.max(0, Math.round(g * (1 - factor)));
    const nb = Math.max(0, Math.round(b * (1 - factor)));
    return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }

  /* Construcción unificada de configuración: localStorage (VERTICE_SAAS_CONFIG) > config.js > defaults */
  const STORE = {
    brand: mergeSection(
      {
        name: "VÉRTICE",
        subtitle: "STUDIO",
        fullName: "",
        tagline: "CALZADO, ROPA Y ACCESORIOS • EDICIÓN CURADA",
        heroDescription:
          "Piezas seleccionadas de calzado, indumentaria y accesorios con disponibilidad inmediata y atención directa por WhatsApp.",
        logoUrl: "",
        location: LEGACY_CONFIG.location || "Caracas, Distrito Capital, Venezuela",
        coordinates: LEGACY_CONFIG.coordinates || "10.4806° N, 66.9036° W",
        seriesLabel: "COLECCIÓN 01",
        badgeText: "CATÁLOGO VERIFICADO • CALZADO • ROPA • ACCESORIOS •",
        instagram: "@vertice.studio",
        schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
      },
      FILE_CONFIG.brand,
      SAVED_CONFIG && SAVED_CONFIG.brand
    ),
    theme: mergeSection(
      {
        bgMain: "#F8F9FA",
        bgSection: "#FFFFFF",
        bgCard: "#FFFFFF",
        borderTech: "#E2E8F0",
        textMain: "#111111",
        textMuted: "#64748B",
        bgDark: "#0A0A0A",
        accent: "#FF4500",
        accentHover: ""
      },
      FILE_CONFIG.theme,
      SAVED_CONFIG && SAVED_CONFIG.theme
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
            label: "Envío Nacional (Zoom / MRW)",
            detail: "Empaque protegido a todo el país",
            cost: 0
          }
        ],
        messageHeader: "¡Hola! Quiero confirmar el siguiente pedido:"
      },
      FILE_CONFIG.checkout,
      SAVED_CONFIG && SAVED_CONFIG.checkout
    ),
    features: mergeSection(
      {
        enablePreloader: false,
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
      FILE_CONFIG.media,
      SAVED_CONFIG && SAVED_CONFIG.media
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

  /* Asegurar que accentHover coincida con el accent seleccionado en el Admin */
  if (
    !STORE.theme.accentHover ||
    (SAVED_CONFIG &&
      SAVED_CONFIG.theme &&
      SAVED_CONFIG.theme.accent &&
      !SAVED_CONFIG.theme.accentHover)
  ) {
    STORE.theme.accentHover = darkenHexColor(STORE.theme.accent);
  }

  /* Normalizar fullName si el cliente cambió el nombre en el Admin */
  if (
    !STORE.brand.fullName ||
    (SAVED_CONFIG &&
      SAVED_CONFIG.brand &&
      SAVED_CONFIG.brand.name &&
      !SAVED_CONFIG.brand.fullName)
  ) {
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
    BRAND_SLUG === "vertice" ? "vertice_saas_cart_v2" : `${BRAND_SLUG}_saas_cart_v2`;
  const IS_FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ========================================================================
     0A. MOTOR DE TEMA NEUTRO + COLOR ACTIVO (--accent)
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

  function applyStoreTheme() {
    const rootStyle = document.documentElement.style;
    const t = STORE.theme;
    const accentHover = t.accentHover || darkenHexColor(t.accent);

    const themeMap = [
      ["--bg-main", t.bgMain],
      ["--bg-section", t.bgSection],
      ["--bg-card", t.bgCard],
      ["--border-tech", t.borderTech],
      ["--text-main", t.textMain],
      ["--text-muted", t.textMuted],
      ["--bg-dark", t.bgDark],
      ["--accent", t.accent],
      ["--accent-hover", accentHover]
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

    // Garantizar legibilidad en bloques oscuros (#0A0A0A) cuando el cliente elige Negro (#111111) como color activo
    const accentTuple = colorToRgbTuple(t.accent);
    if (accentTuple) {
      const lum = (0.299 * accentTuple[0] + 0.587 * accentTuple[1] + 0.114 * accentTuple[2]) / 255;
      rootStyle.setProperty("--accent-on-dark", lum < 0.18 ? "#FFFFFF" : t.accent);
    }

    const faviconEl = document.getElementById("dynamic-favicon");
    if (faviconEl && t.accent) {
      const cAccent = encodeURIComponent(t.accent);
      const favColor =
        accentTuple &&
        (0.299 * accentTuple[0] + 0.587 * accentTuple[1] + 0.114 * accentTuple[2]) / 255 < 0.18
          ? "%23FFFFFF"
          : cAccent;
      faviconEl.href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23111111'/%3E%3Cpath d='M14 16L32 50L50 16' fill='none' stroke='%23FFFFFF' stroke-width='5.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='32' cy='51' r='4' fill='${favColor}'/%3E%3C/svg%3E`;
    }
  }

  function parseLocationParts(locationStr) {
    const raw = String(locationStr || "").trim();
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cityRaw = parts[0] || raw || "Tienda Online";
    const regionRaw = parts[1] || cityRaw;
    const countryRaw = parts[2] || (parts.length === 2 ? parts[1] : "");

    const countryIsoMap = {
      venezuela: "VE",
      colombia: "CO",
      mexico: "MX",
      méxico: "MX",
      argentina: "AR",
      chile: "CL",
      peru: "PE",
      perú: "PE",
      espana: "ES",
      españa: "ES",
      panama: "PA",
      panamá: "PA",
      ecuador: "EC",
      uruguay: "UY",
      "estados unidos": "US",
      usa: "US"
    };

    const countryKey = countryRaw.toLowerCase();
    const countryCode = countryKey
      ? countryIsoMap[countryKey] || countryRaw.slice(0, 2).toUpperCase()
      : "";

    const cityUpper = cityRaw.toUpperCase();
    const regionUpper = regionRaw.toUpperCase();
    const cityCountryUpper = countryCode ? `${cityUpper}, ${countryCode}` : cityUpper;
    const regionCountryUpper =
      countryCode && regionUpper !== countryCode ? `${regionUpper}, ${countryCode}` : regionUpper;

    return {
      cityRaw,
      regionRaw,
      countryRaw,
      countryCode,
      cityUpper,
      regionUpper,
      cityCountryUpper,
      regionCountryUpper
    };
  }

  let LOC_INFO = parseLocationParts(STORE.brand.location);

  function getSanitizedWhatsAppNumber() {
    return String(STORE.checkout.whatsappNumber || "").replace(/[^0-9]/g, "");
  }

  function applyDynamicLogo() {
    const logoUrl = String(STORE.brand.logoUrl || "").trim();
    const navLogo = document.getElementById("navbar-brand-logo");
    const navSvg = document.getElementById("navbar-brand-svg");
    const footerLogo = document.getElementById("footer-brand-logo");
    const footerInitial = document.getElementById("footer-brand-initial");

    if (logoUrl) {
      if (navLogo) {
        navLogo.src = logoUrl;
        navLogo.alt = `Logo ${STORE.brand.name}`;
        navLogo.classList.remove("hidden");
      }
      if (navSvg) navSvg.classList.add("hidden");

      if (footerLogo) {
        footerLogo.src = logoUrl;
        footerLogo.alt = `Logo ${STORE.brand.name}`;
        footerLogo.classList.remove("hidden");
      }
      if (footerInitial) footerInitial.classList.add("hidden");
    } else {
      if (navLogo) navLogo.classList.add("hidden");
      if (navSvg) navSvg.classList.remove("hidden");
      if (footerLogo) footerLogo.classList.add("hidden");
      if (footerInitial) footerInitial.classList.remove("hidden");
    }
  }

  function applyStoreBrandAndMedia() {
    const b = STORE.brand;
    const c = STORE.checkout;
    const m = STORE.media;
    LOC_INFO = parseLocationParts(b.location);

    document.title = [b.fullName || b.name, b.tagline ? `— ${b.tagline}` : ""]
      .filter(Boolean)
      .join(" ");

    const metaDesc = document.getElementById("meta-description");
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        `${b.fullName || b.name} — ${b.tagline}. ${b.heroDescription || ""}`.trim()
      );
    }

    applyDynamicLogo();

    const subtitleClean = b.subtitle
      ? b.subtitle.endsWith(".")
        ? b.subtitle
        : `${b.subtitle}.`
      : "";

    const textBindings = {
      "brand-name": b.name,
      "brand-fullname": b.fullName || b.name,
      "brand-subtitle-dot": subtitleClean,
      "hero-tagline": b.tagline,
      "hero-description":
        b.heroDescription ||
        "Piezas seleccionadas de calzado, indumentaria y accesorios con disponibilidad inmediata y atención directa por WhatsApp.",
      "brand-sys-header": `${b.name} // ONLINE`,
      "fullname-archive": `${b.fullName || b.name} • SHOWCASE`,
      "brand-visor-header": `${b.name} // VISOR ESPECIALIZADO`,
      "series-label": b.seriesLabel,
      "series-edition": `${b.seriesLabel} • CATÁLOGO EN VIVO`,
      "catalog-series-vault": `${b.seriesLabel} • CALZADO, ROPA Y ACCESORIOS`,
      coordinates: b.coordinates,
      "coords-city": `${b.coordinates} // ${LOC_INFO.cityUpper}`,
      "coords-region-country": `${b.coordinates} // ${LOC_INFO.regionCountryUpper}`,
      "city-country": LOC_INFO.cityCountryUpper,
      "region-short": LOC_INFO.cityUpper,
      "region-country": LOC_INFO.regionCountryUpper,
      "location-full": b.location,
      schedule: b.schedule,
      "badge-text": b.badgeText,
      "drop-vault-city": `UNIDADES LIMITADAS • ${LOC_INFO.cityUpper}`,
      "vault-city-tag": `03 • ${LOC_INFO.cityUpper}`,
      "currency-code": c.currency
    };

    Object.entries(textBindings).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      document.querySelectorAll(`[data-cfg="${key}"]`).forEach((el) => {
        el.textContent = String(value);
      });
    });

    const visorPriceEl = document.getElementById("visor-price-val");
    if (visorPriceEl && VISOR_DATA) {
      visorPriceEl.textContent = `${c.currencySymbol}${VISOR_DATA.price}`;
    }
    const dropPriceEl = document.getElementById("drop-price-val");
    if (dropPriceEl && DROP_DATA) {
      dropPriceEl.textContent = `${c.currencySymbol}${DROP_DATA.price}`;
    }

    const initialEl = document.getElementById("footer-brand-initial");
    if (initialEl) {
      initialEl.textContent = (b.name || "V").trim().charAt(0).toUpperCase();
    }

    const bioEl = document.getElementById("footer-brand-bio");
    if (bioEl) {
      bioEl.textContent = `${b.fullName || b.name}: tienda online de calzado, ropa y accesorios con atención personalizada por WhatsApp.`;
    }

    const igLink = document.getElementById("footer-ig-link");
    if (igLink) {
      if (b.instagram) {
        const rawIg = String(b.instagram).trim();
        const cleanHandle = rawIg
          .replace(/^@/, "")
          .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
          .replace(/\/$/, "");
        const displayIg = rawIg.startsWith("http")
          ? `@${cleanHandle}`
          : rawIg.startsWith("@")
          ? rawIg
          : `@${rawIg}`;
        igLink.textContent = displayIg;
        igLink.href = rawIg.startsWith("http") ? rawIg : `https://instagram.com/${cleanHandle}`;
        igLink.style.display = "";
      } else {
        igLink.style.display = "none";
      }
    }

    const copyEl = document.getElementById("footer-copyright");
    if (copyEl) {
      copyEl.textContent = `© ${new Date().getFullYear()} ${b.fullName || b.name} — Todos los derechos reservados`;
    }

    const shipLineEl = document.getElementById("footer-shipping-line");
    if (shipLineEl) {
      const opts = Array.isArray(c.deliveryOptions) ? c.deliveryOptions : [];
      if (opts.length > 0) {
        shipLineEl.textContent = opts.map((o) => o.label).join(" • ");
      }
    }

    const waNumber = getSanitizedWhatsAppNumber();
    const defaultGreeting = encodeURIComponent(
      `¡Hola equipo ${b.name}! Quisiera consultar disponibilidad en su catálogo.`
    );
    ["footer-wa-link", "floating-wa-btn"].forEach((id) => {
      const link = document.getElementById(id);
      if (link) {
        link.href = `https://wa.me/${waNumber}?text=${defaultGreeting}`;
      }
    });

    const heroVideo = document.getElementById("hero-video-el");
    if (heroVideo) {
      if (m.heroVideo && heroVideo.getAttribute("src") !== m.heroVideo) heroVideo.src = m.heroVideo;
      if (m.heroPoster) heroVideo.poster = m.heroPoster;
    }

    const dropVideo = document.getElementById("drop-video-el");
    if (dropVideo) {
      if (m.dropVideo && dropVideo.getAttribute("src") !== m.dropVideo) dropVideo.src = m.dropVideo;
      if (m.dropPoster) dropVideo.poster = m.dropPoster;
    }

    const lookbookVideo = document.getElementById("vault-lookbook-video");
    if (lookbookVideo) {
      if (m.lookbookVideo && lookbookVideo.getAttribute("src") !== m.lookbookVideo) {
        lookbookVideo.src = m.lookbookVideo;
      }
      if (m.lookbook) lookbookVideo.poster = m.lookbook;
    }

    const aboutImg = document.getElementById("vault-about-img");
    if (aboutImg && m.aboutVault) aboutImg.src = m.aboutVault;

    const lookbookImg = document.getElementById("vault-lookbook-img");
    if (lookbookImg && m.lookbook) lookbookImg.src = m.lookbook;

    const packagingImg = document.getElementById("vault-packaging-img");
    if (packagingImg && m.packaging) packagingImg.src = m.packaging;

    const heroThumb = document.getElementById("hero-vault-thumb");
    if (heroThumb && m.heroThumb) heroThumb.src = m.heroThumb;
  }

  function applyFeatureFlags() {
    const f = STORE.features;

    ["enableSpecializedViewer", "enableWeeklyDrop", "enableVaultSection"].forEach((flagName) => {
      document.querySelectorAll(`[data-feature="${flagName}"]`).forEach((el) => {
        if (f[flagName] === false) {
          el.style.display = "none";
          el.setAttribute("aria-hidden", "true");
        } else {
          el.style.display = "";
          el.removeAttribute("aria-hidden");
        }
      });
    });

    if (f.enablePreloader === false) {
      const preloader = document.getElementById("preloader");
      if (preloader) {
        preloader.classList.add("is-done");
        preloader.style.display = "none";
      }
      document.body.classList.add("site-loaded");
    }

    if (f.enableCustomCursor === false) {
      const dot = document.getElementById("cursor-dot");
      const ring = document.getElementById("cursor-ring");
      if (dot) dot.style.display = "none";
      if (ring) ring.style.display = "none";
      document.body.classList.remove("custom-cursor-ready");
    }

    if (f.enableBlueprintOverlay === false) {
      state.visor.blueprintVisible = false;
      state.quickView.blueprintVisible = false;

      document.querySelectorAll("[data-blueprint-layer]").forEach((el) => {
        el.style.display = "none";
      });

      const visorBpToggle = document.getElementById("visor-blueprint-toggle");
      const visorBpTop = document.getElementById("visor-bp-overlay-top");
      const qvToggleBp = document.getElementById("qv-toggle-blueprint");
      const qvCanvas = document.getElementById("qv-blueprint-canvas");

      if (visorBpToggle) visorBpToggle.style.display = "none";
      if (visorBpTop) visorBpTop.style.opacity = "0";
      if (qvToggleBp) qvToggleBp.style.display = "none";
      if (qvCanvas) qvCanvas.classList.add("blueprint-muted");
    }
  }

  /* Estado centralizado */
  const state = {
    filters: {
      search: "",
      brand: "Todas",
      category: "Todas",
      size: "Todas"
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
      blueprintVisible: STORE.features.enableBlueprintOverlay !== false
    },
    cart: []
  };

  /* Inyectar colores antes del primer repintado */
  applyStoreTheme();

  /* ========================================================================
     0B. UTILIDADES & FORMATEO MULTI-TALLA (38-44, S-XL, TALLA ÚNICA)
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

  function normalizeAngle(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function shortestAngleDiff(fromDeg, toDeg) {
    return ((toDeg - fromDeg + 540) % 360) - 180;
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
      setTimeout(() => containerEl.classList.remove("shake-warning"), 650);
    }
    if (alertEl) {
      alertEl.classList.remove("hidden");
    }
  }

  function normalizeSizeToken(rawSize) {
    const str = String(rawSize || "").trim();
    if (!str) return "";
    const lower = str.toLowerCase();
    if (
      lower === "unica" ||
      lower === "única" ||
      lower === "talla unica" ||
      lower === "talla única" ||
      lower === "one size" ||
      lower === "u"
    ) {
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
      const isNumA = Number.isFinite(na);
      const isNumB = Number.isFinite(nb);

      if (isNumA && isNumB) return na - nb;
      if (isNumA && !isNumB) return -1;
      if (!isNumA && isNumB) return 1;

      const ra = apparelRank[sa.toUpperCase()] || 0;
      const rb = apparelRank[sb.toUpperCase()] || 0;
      if (ra && rb) return ra - rb;
      if (ra && !rb) return -1;
      if (!ra && rb) return 1;

      if (sa === "Talla Única" && sb !== "Talla Única") return 1;
      if (sb === "Talla Única" && sa !== "Talla Única") return -1;

      return sa.localeCompare(sb);
    });
  }

  function formatSizeEquiv(sizeVal) {
    const key = String(sizeVal).trim();
    const info = SIZE_CHART[key];
    if (info) {
      return `EUR ${info.eur} • US ${info.us} • ${info.cm} cm`;
    }
    if (key === "Talla Única") {
      return "Ajuste Universal";
    }
    if (APPAREL_SIZES.includes(key.toUpperCase())) {
      return `Talla ${key.toUpperCase()} Internacional`;
    }
    return `Talla ${key}`;
  }

  function formatSizeShortBadge(sizeVal) {
    const key = String(sizeVal).trim();
    const info = SIZE_CHART[key];
    if (info) {
      return `EUR ${info.eur} (US ${info.us})`;
    }
    return key;
  }

  function normalizeCategoryName(rawCategory, sizes) {
    const cat = String(rawCategory || "").trim();
    const lower = cat.toLowerCase();

    if (lower === "calzado" || lower === "zapatos" || lower === "sneakers") {
      return "Calzado";
    }
    if (
      lower === "ropa" ||
      lower === "indumentaria" ||
      lower === "apparel" ||
      lower.includes("hoodie") ||
      lower.includes("franela") ||
      lower.includes("camisa")
    ) {
      return "Ropa";
    }
    if (
      lower === "accesorios" ||
      lower === "accesorio" ||
      lower === "accessories" ||
      lower.includes("gorra") ||
      lower.includes("bolso")
    ) {
      return "Accesorios";
    }

    // Mapear sub-colecciones clásicas de calzado a "Calzado"
    const legacySneakerCats = [
      "terrace & low-profile",
      "court & high-top",
      "techwear & y2k",
      "skate & chunky"
    ];
    if (legacySneakerCats.includes(lower)) {
      return "Calzado";
    }

    // Inferir por tipo de talla si la categoría vino vacía
    if (!cat && Array.isArray(sizes) && sizes.length > 0) {
      if (sizes.some((s) => Number.isFinite(Number(s)))) return "Calzado";
      if (sizes.some((s) => APPAREL_SIZES.includes(String(s).toUpperCase()))) return "Ropa";
      if (sizes.includes("Talla Única")) return "Accesorios";
    }

    return cat || "Calzado";
  }

  /* ========================================================================
     1. PRELOADER OPCIONAL
     ======================================================================== */
  function initPreloader() {
    if (STORE.features.enablePreloader === false) {
      document.body.classList.add("site-loaded");
      return;
    }

    const preloader = document.getElementById("preloader");
    const counterEl = document.getElementById("preloader-counter");
    const barEl = document.getElementById("preloader-bar");
    if (!preloader) {
      document.body.classList.add("site-loaded");
      return;
    }

    let finished = false;
    const duration = 900;
    const startTime = performance.now();

    function completePreloader() {
      if (finished) return;
      finished = true;
      if (counterEl) counterEl.textContent = "100%";
      if (barEl) barEl.style.transform = "scaleX(1)";

      setTimeout(() => {
        preloader.classList.add("is-splitting");
        document.body.classList.add("site-loaded");
        setTimeout(() => {
          preloader.classList.add("is-done");
        }, 920);
      }, 100);
    }

    function step(now) {
      if (finished) return;
      const elapsed = now - startTime;
      const raw = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - raw, 3);
      const pct = Math.round(eased * 100);

      if (counterEl) counterEl.textContent = String(pct).padStart(2, "0") + "%";
      if (barEl) barEl.style.transform = `scaleX(${eased.toFixed(4)})`;

      if (raw < 1) {
        requestAnimationFrame(step);
      } else {
        completePreloader();
      }
    }

    requestAnimationFrame(step);
    setTimeout(completePreloader, 2100);
  }

  /* ========================================================================
     2. CURSOR PERSONALIZADO OPCIONAL + BOTONES MAGNÉTICOS
     ======================================================================== */
  function initCustomCursor() {
    if (IS_FINE_POINTER) {
      document.querySelectorAll("[data-magnetic]").forEach((el) => {
        el.addEventListener("mousemove", (e) => {
          const rect = el.getBoundingClientRect();
          const relX = e.clientX - (rect.left + rect.width / 2);
          const relY = e.clientY - (rect.top + rect.height / 2);
          el.style.transform = `translate3d(${(relX * 0.12).toFixed(2)}px, ${(relY * 0.16).toFixed(2)}px, 0)`;
        });
        el.addEventListener("mouseleave", () => {
          el.style.transform = "translate3d(0, 0, 0)";
        });
      });
    }

    if (!IS_FINE_POINTER || STORE.features.enableCustomCursor === false) return;

    const dot = document.getElementById("cursor-dot");
    const ring = document.getElementById("cursor-ring");
    const label = document.getElementById("cursor-label");
    if (!dot || !ring || !label) return;

    document.body.classList.add("custom-cursor-ready");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;

    window.addEventListener(
      "pointermove",
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!visible) {
          visible = true;
          dotX = ringX = mouseX;
          dotY = ringY = mouseY;
        }
        updateCursorContext(e.target);
      },
      { passive: true }
    );

    function setRingMode(mode) {
      ring.classList.remove("is-interactive", "is-card", "is-visor");
      dot.classList.remove("is-hidden");

      if (mode === "visor") {
        ring.classList.add("is-visor");
        dot.classList.add("is-hidden");
        label.textContent = "ROTAR";
      } else if (mode === "card") {
        ring.classList.add("is-card");
        dot.classList.add("is-hidden");
        label.textContent = "VER";
      } else if (mode === "interactive") {
        ring.classList.add("is-interactive");
        label.textContent = "";
      } else {
        label.textContent = "";
      }
    }

    function updateCursorContext(target) {
      if (!target || !target.closest) return;
      if (target.closest(".visor-hotspot")) return setRingMode("interactive");
      if (target.closest('[data-cursor="visor"]')) return setRingMode("visor");
      if (target.closest('[data-cursor="card"]')) return setRingMode("card");
      if (target.closest("a, button, input, select, label, [role='button']")) {
        return setRingMode("interactive");
      }
      setRingMode("default");
    }

    function renderCursor() {
      dotX += (mouseX - dotX) * 0.68;
      dotY += (mouseY - dotY) * 0.68;
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;

      dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0)`;
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;

      requestAnimationFrame(renderCursor);
    }

    requestAnimationFrame(renderCursor);
  }

  /* ========================================================================
     3. HERO PARALLAX SUTIL
     ======================================================================== */
  function initHeroParallax() {
    if (!IS_FINE_POINTER) return;

    const heroSection = document.getElementById("hero-section");
    const rig = document.getElementById("hero-3d-rig");
    if (!heroSection || !rig) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    heroSection.addEventListener(
      "pointermove",
      (e) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        targetX = Math.max(-1, Math.min(1, nx));
        targetY = Math.max(-1, Math.min(1, ny));
      },
      { passive: true }
    );

    heroSection.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
    });

    function tickHero() {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      if (Math.abs(curX) > 0.001 || Math.abs(curY) > 0.001) {
        const rotY = (curX * 2.8).toFixed(2);
        const rotX = (-curY * 2.2).toFixed(2);
        rig.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }

      requestAnimationFrame(tickHero);
    }

    requestAnimationFrame(tickHero);
  }

  /* ========================================================================
     4. MOTOR DE SCROLL & REVEALS
     ======================================================================== */
  let revealObserver = null;

  function initRevealObserver() {
    if (!("IntersectionObserver" in window)) {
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
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    document.querySelectorAll(".reveal-up, .reveal-mask").forEach((el) => {
      revealObserver.observe(el);
    });
  }

  function observeNewElements(container) {
    if (!container) return;
    const targets = container.querySelectorAll(".reveal-up");
    if (!revealObserver) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    targets.forEach((el) => revealObserver.observe(el));
  }

  function initMasterScroll() {
    const progressEl = document.getElementById("scroll-progress");
    const navbar = document.getElementById("main-navbar");
    const visorSection = document.getElementById("visor-especializado");
    const visorWord = document.getElementById("visor-parallax-word");

    let ticking = false;

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(scrollY / maxScroll, 0), 1);

      if (progressEl) {
        progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (navbar) {
        navbar.classList.toggle("is-scrolled", scrollY > 24);
      }

      if (visorSection && STORE.features.enableSpecializedViewer !== false) {
        const rect = visorSection.getBoundingClientRect();
        const viewH = window.innerHeight;

        if (rect.bottom > 0 && rect.top < viewH) {
          const sectionProgress = Math.min(
            Math.max((viewH - rect.top) / (viewH + rect.height), 0),
            1
          );

          if (visorWord) {
            const shiftX = (0.5 - sectionProgress) * 110;
            visorWord.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;
          }

          const now = Date.now();
          if (
            window.innerWidth >= 1024 &&
            !state.visor.isDragging &&
            now - state.visor.lastManualInteraction > 2800
          ) {
            const norm = Math.min(Math.max((sectionProgress - 0.2) / 0.6, 0), 0.999);
            const scrollAngle = norm * 270;
            state.visor.targetSnapAngle = Math.round(scrollAngle / 90) * 90;
          }
        }
      }

      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateOnScroll();
  }

  /* ========================================================================
     5. VISOR ESPECIALIZADO MULTI-ÁNGULO
     ======================================================================== */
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
      const tagX = Math.max(18, Math.min(82, hs.x + (hs.dx || 12)));
      const tagY = Math.max(18, Math.min(84, hs.y + (hs.dy || -15)));
      const midX = hs.x + (tagX - hs.x) * 0.55;

      svgLineHtml = `
        <polyline
          points="${hs.x},${hs.y} ${midX.toFixed(1)},${tagY} ${tagX},${tagY}"
          fill="none"
          stroke="var(--accent)"
          stroke-width="0.38"
          stroke-dasharray="0.9 0.7"
        />
        <circle cx="${tagX}" cy="${tagY}" r="0.7" fill="var(--accent)" />
      `;

      floatingHtml = `
        <div class="visor-floating-tag" style="left: ${tagX}%; top: ${tagY}%;">
          <span class="block font-mono text-[8px] tracking-wider text-accent-dark font-bold uppercase">${hs.tag}</span>
          <span class="block font-display text-[11px] sm:text-xs font-bold text-white tracking-tight">${hs.title}</span>
        </div>
      `;
    }

    svgConn.innerHTML = svgLineHtml;

    const buttonsHtml = hotspots
      .map(
        (hs, idx) => `
        <button
          type="button"
          class="visor-hotspot ${idx === activeIdx ? "is-selected" : ""}"
          style="left: ${hs.x}%; top: ${hs.y}%;"
          data-hotspot-idx="${idx}"
          aria-label="${hs.title}"
        >
          ${idx + 1}
        </button>
      `
      )
      .join("");

    layer.innerHTML = buttonsHtml + floatingHtml;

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

    const counterText = document.getElementById("visor-counter-text");
    const angleName = document.getElementById("visor-angle-name");
    const stationCode = document.getElementById("visor-station-code");
    const stationLabel = document.getElementById("visor-station-label");

    if (counterText) counterText.textContent = frameData.code;
    if (angleName) angleName.textContent = frameData.dialLabel;
    if (stationCode) stationCode.textContent = frameData.code;
    if (stationLabel) stationLabel.textContent = frameData.dialLabel;

    document.querySelectorAll("[data-visor-thumb]").forEach((btn) => {
      const idx = Number(btn.dataset.visorThumb);
      const active = idx === safeIdx;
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
      let lastX = 0;

      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".visor-hotspot") || e.target.closest("button")) return;
        state.visor.isDragging = true;
        state.visor.targetSnapAngle = null;
        state.visor.velocity = 0;
        state.visor.lastManualInteraction = Date.now();
        lastX = e.clientX;
        if (stage.setPointerCapture) {
          try {
            stage.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
      });

      stage.addEventListener("pointermove", (e) => {
        const rect = stage.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        state.visor.hoverTiltY = Math.max(-1, Math.min(1, nx)) * 6;
        state.visor.hoverTiltX = Math.max(-1, Math.min(1, -ny)) * 4;

        if (!state.visor.isDragging) return;

        const deltaX = e.clientX - lastX;
        lastX = e.clientX;
        state.visor.lastManualInteraction = Date.now();

        const degDelta = deltaX * 0.72;
        state.visor.angle = normalizeAngle(state.visor.angle + degDelta);
        state.visor.velocity = state.visor.velocity * 0.35 + degDelta * 0.65;
      });

      const releaseDrag = () => {
        if (!state.visor.isDragging) return;
        state.visor.isDragging = false;
        state.visor.lastManualInteraction = Date.now();
      };

      stage.addEventListener("pointerup", releaseDrag);
      stage.addEventListener("pointercancel", releaseDrag);
      stage.addEventListener("pointerleave", () => {
        state.visor.hoverTiltX = 0;
        state.visor.hoverTiltY = 0;
      });
    }

    const CIRCUMFERENCE = 314.16;

    function tickVisorPhysics() {
      const v = state.visor;

      if (!v.isDragging) {
        if (v.targetSnapAngle !== null) {
          const diff = shortestAngleDiff(v.angle, v.targetSnapAngle);
          if (Math.abs(diff) < 0.35) {
            v.angle = normalizeAngle(v.targetSnapAngle);
            v.targetSnapAngle = null;
          } else {
            v.angle = normalizeAngle(v.angle + diff * 0.15);
          }
        } else if (Math.abs(v.velocity) > 0.08) {
          v.angle = normalizeAngle(v.angle + v.velocity);
          v.velocity *= 0.92;
        } else {
          v.velocity = 0;
          const nearest = Math.round(v.angle / 90) * 90;
          const diff = shortestAngleDiff(v.angle, nearest);
          v.angle =
            Math.abs(diff) > 0.15
              ? normalizeAngle(v.angle + diff * 0.1)
              : normalizeAngle(nearest);
        }
      }

      const stationIdx = Math.round(v.angle / 90) % 4;
      if (stationIdx !== v.currentFrame) {
        applyVisorDiscreteFrame(stationIdx, v.velocity);
      }

      const stationCenter = v.currentFrame * 90;
      const intraOffset = shortestAngleDiff(stationCenter, v.angle);
      const desiredTiltY =
        v.hoverTiltY + intraOffset * 0.15 + Math.max(-7, Math.min(7, v.velocity * 0.35));
      const desiredTiltX = v.hoverTiltX;

      v.curTiltY += (desiredTiltY - v.curTiltY) * 0.16;
      v.curTiltX += (desiredTiltX - v.curTiltX) * 0.16;

      if (rig3d) {
        rig3d.style.transform = `rotateX(${v.curTiltX.toFixed(2)}deg) rotateY(${v.curTiltY.toFixed(2)}deg)`;
      }
      if (floorShadow) {
        const shX = (-v.curTiltY * 2.0).toFixed(1);
        const shY = (v.curTiltX * 0.8).toFixed(1);
        const shScale = (1 + Math.abs(v.curTiltY) * 0.008).toFixed(3);
        floorShadow.style.transform = `translate3d(${shX}px, ${shY}px, 0) scaleX(${shScale})`;
      }

      if (dialNeedle) {
        dialNeedle.setAttribute("transform", `rotate(${v.angle.toFixed(1)} 60 60)`);
      }
      if (dialArc) {
        const progress = Math.max(0.25, (v.currentFrame + 1) / 4);
        const offset = CIRCUMFERENCE * (1 - progress);
        dialArc.setAttribute("stroke-dashoffset", offset.toFixed(2));
      }

      requestAnimationFrame(tickVisorPhysics);
    }

    requestAnimationFrame(tickVisorPhysics);

    if (sizesGrid) {
      sizesGrid.innerHTML = FOOTWEAR_SIZES.map(
        (sz) => `
          <button
            type="button"
            data-visor-size="${sz}"
            class="size-pill h-9 rounded-xl border border-tech bg-white hover:border-signal font-display text-xs font-semibold text-carbon"
          >
            ${sz}
          </button>
        `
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
        const vomeroProduct =
          PRODUCTS.find((p) => String(p.id) === String(VISOR_DATA.productId)) ||
          FALLBACK_PRODUCTS.find((p) => String(p.id) === String(VISOR_DATA.productId)) ||
          PRODUCTS[0];
        if (vomeroProduct) {
          addToCart(vomeroProduct, state.visor.selectedSize);
        }
      });
    }

    if (openBpModalBtn) {
      openBpModalBtn.addEventListener("click", () => {
        const vomeroProduct =
          PRODUCTS.find((p) => String(p.id) === String(VISOR_DATA.productId)) ||
          FALLBACK_PRODUCTS.find((p) => String(p.id) === String(VISOR_DATA.productId));
        if (vomeroProduct) {
          openQuickView(vomeroProduct.id, state.visor.selectedSize);
        }
      });
    }
  }

  /* ========================================================================
     5B. CARGA DE CATÁLOGO (ADMIN LOCALSTORAGE / GOOGLE SHEETS CSV / DATA.JS)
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
    } else if (rawItem.sizes !== undefined && rawItem.sizes !== null) {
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

    const subCategory =
      rawItem.subCategory ||
      (rawItem.category && rawItem.category !== category ? rawItem.category : "") ||
      (fallbackMatch && fallbackMatch.subCategory) ||
      category;

    const dropCode =
      rawItem.dropCode ||
      rawItem.drop_code ||
      (fallbackMatch && fallbackMatch.dropCode) ||
      `${category.toUpperCase()} • ${itemCode}`;

    const silhouette =
      rawItem.silhouette || (fallbackMatch && fallbackMatch.silhouette) || "terrace";
    const anchorsMap =
      typeof SILHOUETTE_ANCHORS !== "undefined" ? SILHOUETTE_ANCHORS : null;
    const anchors =
      (anchorsMap && (anchorsMap[silhouette] || anchorsMap.terrace)) || [];

    const material =
      rawItem.material || (fallbackMatch && fallbackMatch.material) || "CALIDAD PREMIUM";
    const outsole =
      rawItem.outsole || (fallbackMatch && fallbackMatch.outsole) || "ACABADO ORIGINAL";
    const origin =
      rawItem.origin ||
      (fallbackMatch && fallbackMatch.origin) ||
      `${STORE.brand.seriesLabel} // ${category.toUpperCase()}`;
    const status =
      rawItem.status || (fallbackMatch && fallbackMatch.status) || "DISPONIBLE // STOCK ACTIVO";

    let annotations =
      rawItem.annotations && Array.isArray(rawItem.annotations) && rawItem.annotations.length
        ? rawItem.annotations
        : fallbackMatch && Array.isArray(fallbackMatch.annotations)
        ? fallbackMatch.annotations
        : null;

    if (!annotations || annotations.length === 0) {
      const defaultPairs = [
        ["MATERIAL", material],
        ["CATEGORÍA", category.toUpperCase()],
        ["COLECCIÓN", origin],
        ["ACABADO", outsole]
      ];
      annotations = anchors.map((anchor, idx) => ({
        ...anchor,
        title: defaultPairs[idx] ? defaultPairs[idx][0] : `DETALLE 0${idx + 1}`,
        detail: defaultPairs[idx] ? defaultPairs[idx][1] : status
      }));
    }

    return {
      id,
      itemCode,
      dropCode,
      name: rawItem.name || (fallbackMatch && fallbackMatch.name) || `Producto ${itemCode}`,
      colorway: rawItem.colorway || (fallbackMatch && fallbackMatch.colorway) || "Edición Estándar",
      brand: rawItem.brand || (fallbackMatch && fallbackMatch.brand) || STORE.brand.name,
      category,
      subCategory,
      silhouette,
      price,
      image: rawItem.image || (fallbackMatch && fallbackMatch.image) || "Fotos/shoe-01.jpg",
      sku: rawItem.sku || (fallbackMatch && fallbackMatch.sku) || `SKU-${paddedNum}`,
      material,
      outsole,
      origin,
      status,
      sizes: sizesArray,
      active:
        rawItem.active === undefined
          ? true
          : rawItem.active === true || String(rawItem.active).trim().toUpperCase() === "TRUE",
      description:
        rawItem.description ||
        (fallbackMatch && fallbackMatch.description) ||
        `${rawItem.name || "Producto"} disponible con entrega rápida y confirmación directa por WhatsApp.`,
      annotations
    };
  }

  function updateTotalCountBadges() {
    document.querySelectorAll('[data-cfg="catalog-total-count"]').forEach((el) => {
      el.textContent = String(PRODUCTS.length);
    });
  }

  async function loadCatalog() {
    const catCfg = STORE.catalog || {};
    const csvUrl =
      typeof catCfg.googleSheetCsvUrl === "string" ? catCfg.googleSheetCsvUrl.trim() : "";
    const hasCustomProducts = Array.isArray(catCfg.products) && catCfg.products.length > 0;
    const preferSheets = catCfg.source === "sheets" && Boolean(csvUrl);

    if (preferSheets || (!hasCustomProducts && csvUrl)) {
      try {
        const response = await fetch(csvUrl, { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} al consultar Google Sheet CSV`);
        }
        const csvText = await response.text();
        const rows = parseCSVText(csvText);
        const activeProducts = rows
          .filter((row) => String(row.active || "TRUE").trim().toUpperCase() === "TRUE")
          .map((row, idx) => normalizeProductRecord(row, idx));

        if (activeProducts.length > 0) {
          PRODUCTS = activeProducts;
          updateTotalCountBadges();
          return PRODUCTS;
        }
      } catch (err) {
        console.warn("[Catálogo] Error al consultar Google Sheets CSV; usando catálogo local.", err);
      }
    }

    if (hasCustomProducts) {
      PRODUCTS = catCfg.products
        .map((item, idx) => normalizeProductRecord(item, idx))
        .filter((item) => item.active !== false);
      updateTotalCountBadges();
      return PRODUCTS;
    }

    PRODUCTS = FALLBACK_PRODUCTS.map((item, idx) => normalizeProductRecord(item, idx)).filter(
      (item) => item.active !== false
    );
    updateTotalCountBadges();
    return PRODUCTS;
  }

  /* ========================================================================
     6. CATÁLOGO MULTI-CATEGORÍA + FILTROS INTELIGENTES DE TALLA
     ======================================================================== */
  const FASHION_CATEGORIES_ORDER = ["Calzado", "Ropa", "Accesorios"];
  const DEFAULT_BRANDS_ORDER = [
    "Nike",
    "Jordan",
    "Adidas",
    "New Balance",
    "Essentials Studio",
    "Vértice Goods",
    "Puma",
    "ASICS",
    "Vans"
  ];

  function getDynamicFilterLists() {
    const catSet = new Set(PRODUCTS.map((p) => p.category).filter(Boolean));
    const orderedCats = [
      ...FASHION_CATEGORIES_ORDER.filter((c) => catSet.has(c)),
      ...[...catSet].filter((c) => !FASHION_CATEGORIES_ORDER.includes(c))
    ];

    const productsForBrandAndSize =
      state.filters.category === "Todas"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === state.filters.category);

    const brandSet = new Set(productsForBrandAndSize.map((p) => p.brand).filter(Boolean));
    const orderedBrands = [
      ...DEFAULT_BRANDS_ORDER.filter((b) => brandSet.has(b)),
      ...[...brandSet].filter((b) => !DEFAULT_BRANDS_ORDER.includes(b))
    ];

    const sizeSet = new Set();
    productsForBrandAndSize.forEach((p) => {
      (p.sizes || []).forEach((s) => sizeSet.add(String(s).trim()));
    });
    const orderedSizes = sortFashionSizes([...sizeSet]);

    return {
      brands: ["Todas", ...orderedBrands],
      categories: ["Todas", ...orderedCats],
      sizes: ["Todas", ...orderedSizes]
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

    // Si la marca o talla activa ya no existe dentro de la categoría elegida, reiniciar ese subfiltro
    if (state.filters.brand !== "Todas" && !BRANDS_LIST.includes(state.filters.brand)) {
      state.filters.brand = "Todas";
    }
    if (state.filters.size !== "Todas" && !SIZES_FILTER_LIST.includes(String(state.filters.size))) {
      state.filters.size = "Todas";
    }

    if (catContainer) {
      const catIcons = {
        Todas: "layers",
        Calzado: "footprints",
        Ropa: "shirt",
        Accesorios: "watch"
      };
      const pillsHtml = CATEGORIES_LIST.map((cat) => {
        const active = state.filters.category === cat;
        const count =
          cat === "Todas"
            ? PRODUCTS.length
            : PRODUCTS.filter((p) => p.category === cat).length;
        const iconName = catIcons[cat] || "tag";
        return `
          <button
            type="button"
            data-filter-cat="${cat}"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold shrink-0 transition-all ${
              active
                ? "bg-signal text-white border-signal shadow-sm"
                : "bg-white text-carbon border-tech hover:border-signal"
            }"
          >
            <i data-lucide="${iconName}" class="w-3.5 h-3.5"></i>
            <span>${cat}</span>
            <span class="text-[10px] font-mono ${active ? "text-white/85" : "text-graphite"}">(${count})</span>
          </button>
        `;
      }).join("");
      catContainer.innerHTML = `<span class="text-[11px] font-bold uppercase tracking-wider text-graphite mr-1 shrink-0">Categoría:</span>${pillsHtml}`;

      catContainer.querySelectorAll("[data-filter-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filters.category = btn.dataset.filterCat;
          renderFilterControls();
          renderCatalogGrid();
        });
      });
    }

    if (brandContainer) {
      const pillsHtml = BRANDS_LIST.map((brand) => {
        const active = state.filters.brand === brand;
        return `
          <button
            type="button"
            data-filter-brand="${brand}"
            class="px-3 py-1.5 rounded-full border text-xs font-medium shrink-0 transition-colors ${
              active
                ? "bg-carbon text-white border-carbon"
                : "bg-white text-carbon border-tech hover:border-signal"
            }"
          >
            ${brand}
          </button>
        `;
      }).join("");
      brandContainer.innerHTML = `<span class="text-[11px] font-bold uppercase tracking-wider text-graphite mr-1 shrink-0">Marca:</span>${pillsHtml}`;

      brandContainer.querySelectorAll("[data-filter-brand]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filters.brand = btn.dataset.filterBrand;
          renderFilterControls();
          renderCatalogGrid();
        });
      });
    }

    if (sizeContainer) {
      const pillsHtml = SIZES_FILTER_LIST.map((sz) => {
        const active = String(state.filters.size) === sz;
        return `
          <button
            type="button"
            data-filter-size="${sz}"
            class="h-8 px-3 rounded-full border text-xs font-semibold shrink-0 transition-colors ${
              active
                ? "bg-signal text-white border-signal shadow-xs"
                : "bg-white text-carbon border-tech hover:border-signal"
            }"
          >
            ${sz}
          </button>
        `;
      }).join("");
      sizeContainer.innerHTML = `<span class="text-[11px] font-bold uppercase tracking-wider text-graphite mr-1 shrink-0">Talla:</span>${pillsHtml}`;

      sizeContainer.querySelectorAll("[data-filter-size]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filters.size = btn.dataset.filterSize;
          renderFilterControls();
          renderCatalogGrid();
        });
      });
    }

    refreshIcons();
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
    state.filters = {
      search: "",
      brand: "Todas",
      category: "Todas",
      size: "Todas"
    };
    ["catalog-search-input", "nav-quick-search", "mobile-nav-search"].forEach((id) => {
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
      if (state.filters.category !== "Todas" && item.category !== state.filters.category)
        return false;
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
          item.subCategory,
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
    if (!IS_FINE_POINTER || !grid) return;

    grid.querySelectorAll(".product-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const nx = (x / rect.width) * 2 - 1;
        const ny = (y / rect.height) * 2 - 1;

        const rotY = (nx * 4.5).toFixed(2);
        const rotX = (-ny * 4.0).toFixed(2);

        card.style.transform = `perspective(950px) rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(0, -4px, 0)`;
        card.style.setProperty("--glare-x", `${((x / rect.width) * 100).toFixed(1)}%`);
        card.style.setProperty("--glare-y", `${((y / rect.height) * 100).toFixed(1)}%`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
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
        const delayMs = (idx % 4) * 40;
        const sizesText = (item.sizes || []).join(" · ");
        return `
          <article
            class="product-card reveal-up flex flex-col justify-between"
            style="transition-delay: ${delayMs}ms;"
            data-product-id="${item.id}"
          >
            <div class="product-card-glare" aria-hidden="true"></div>

            <div class="px-4 py-2.5 flex items-center justify-between border-b border-tech bg-gallery/70 text-[11px] font-semibold">
              <span class="text-carbon">${item.category}</span>
              <span class="text-graphite font-medium">${item.brand}</span>
            </div>

            <div
              class="product-card-media cursor-pointer"
              data-cursor="card"
              data-open-qv="${item.id}"
            >
              <img
                src="${item.image}"
                alt="${item.name} — ${item.colorway}"
                loading="lazy"
                class="product-card-img"
              />

              <div class="absolute bottom-2.5 right-2.5 z-10">
                <span class="drop-tab-badge shadow-xs">${item.itemCode}</span>
              </div>
            </div>

            <div class="p-4 flex-1 flex flex-col justify-between space-y-4 bg-white">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <h3
                      class="font-display font-bold text-base sm:text-lg text-carbon leading-snug cursor-pointer hover:text-signal transition-colors truncate"
                      data-open-qv="${item.id}"
                    >
                      ${item.name}
                    </h3>
                    <p class="text-xs text-graphite mt-0.5 truncate">${item.colorway}</p>
                  </div>

                  <div class="text-right shrink-0">
                    <span class="font-display font-extrabold text-lg text-signal">${STORE.checkout.currencySymbol}${item.price}</span>
                    <span class="block font-mono text-[9px] text-graphite">${STORE.checkout.currency}</span>
                  </div>
                </div>

                <div class="mt-3 pt-2.5 border-t border-tech flex items-center justify-between gap-2 text-[11px] text-graphite">
                  <span class="font-semibold shrink-0">Tallas:</span>
                  <span class="font-mono text-carbon truncate">${sizesText}</span>
                </div>
              </div>

              <button
                type="button"
                data-open-qv="${item.id}"
                class="w-full btn-sweep btn-sweep--signal rounded-full h-10 px-4 text-xs font-semibold"
              >
                <span>Elegir Talla</span>
                <span class="btn-arrow">→</span>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-open-qv]").forEach((el) => {
      el.addEventListener("click", () => {
        const rawId = el.dataset.openQv;
        const preselectedSize = state.filters.size !== "Todas" ? state.filters.size : null;
        openQuickView(rawId, preselectedSize);
      });
    });

    attachCard3DTilt(grid);
    observeNewElements(grid);
  }

  function initCatalog() {
    renderFilterControls();
    renderCatalogGrid();

    const catalogInput = document.getElementById("catalog-search-input");
    const navInput = document.getElementById("nav-quick-search");
    const mobileInput = document.getElementById("mobile-nav-search");
    const clearBtn = document.getElementById("clear-search-btn");
    const resetBtn = document.getElementById("reset-filters-btn");
    const emptyResetBtn = document.getElementById("empty-reset-btn");
    const mobileSearchTrigger = document.getElementById("mobile-search-trigger");

    function syncSearch(value, scrollIfOutside = false) {
      state.filters.search = value;
      [catalogInput, navInput, mobileInput].forEach((inp) => {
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
    if (mobileInput) mobileInput.addEventListener("input", (e) => syncSearch(e.target.value, true));
    if (clearBtn) clearBtn.addEventListener("click", () => syncSearch("", false));
    if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

    if (mobileSearchTrigger) {
      mobileSearchTrigger.addEventListener("click", () => {
        const catSec = document.getElementById("catalogo");
        if (catSec) catSec.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => catalogInput && catalogInput.focus(), 450);
      });
    }

    document.querySelectorAll("[data-footer-cat], [data-hero-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetCat = btn.dataset.footerCat || btn.dataset.heroCat || "Todas";
        state.filters.category = targetCat;
        state.filters.size = "Todas";
        renderFilterControls();
        renderCatalogGrid();
        const catSec = document.getElementById("catalogo");
        if (catSec) catSec.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  /* ========================================================================
     7. QUICK-VIEW MODAL ADAPTATIVO (CALZADO 38-44 / ROPA S-XL / ACCESORIOS)
     ======================================================================== */
  function buildBlueprintAnnotationsSVG(annotations) {
    if (!annotations || !annotations.length) return "";

    return annotations
      .map((ann) => {
        const points = `${ann.dotX},${ann.dotY} ${ann.elbowX},${ann.elbowY} ${ann.endX},${ann.elbowY}`;
        const isRightText = ann.align === "left-out";
        const textAnchor = isRightText ? "start" : "end";
        const textX = isRightText ? ann.endX + 6 : ann.endX - 6;
        const textY1 = ann.elbowY - 3;
        const textY2 = ann.elbowY + 8;

        return `
          <g class="bp-callout-group">
            <polyline points="${points}" class="bp-leader-polyline" />
            <circle cx="${ann.dotX}" cy="${ann.dotY}" r="5" class="bp-anchor-ring" />
            <circle cx="${ann.dotX}" cy="${ann.dotY}" r="2.3" class="bp-anchor-dot" />
            <text
              x="${textX}"
              y="${textY1}"
              text-anchor="${textAnchor}"
              fill="var(--text-main)"
              font-family="JetBrains Mono, monospace"
              font-size="8.4"
              font-weight="700"
              letter-spacing="0.4"
            >${ann.title} //</text>
            <text
              x="${textX}"
              y="${textY2}"
              text-anchor="${textAnchor}"
              fill="var(--text-muted)"
              font-family="JetBrains Mono, monospace"
              font-size="7.9"
              font-weight="500"
              letter-spacing="0.35"
            >${ann.detail}</text>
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
      return { universe: FOOTWEAR_SIZES, colsClass: "grid-cols-4 sm:grid-cols-7", hint: "Elige EUR (38–44)" };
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
        hint: "Tallas S – XL"
      };
    }

    if (prodSizes.length === 1 && prodSizes[0] === "Talla Única") {
      return { universe: ["Talla Única"], colsClass: "grid-cols-1", hint: "Ajuste Universal" };
    }

    return {
      universe: prodSizes.length > 0 ? prodSizes : ["Talla Única"],
      colsClass: prodSizes.length <= 3 ? "grid-cols-3" : "grid-cols-4",
      hint: "Selecciona talla"
    };
  }

  function openQuickView(productId, preselectedSize = null) {
    const product = PRODUCTS.find((p) => String(p.id) === String(productId));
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

    state.quickView.product = product;
    state.quickView.selectedSize = initialSize;
    state.quickView.blueprintVisible = bpAllowed;

    const canvas = document.getElementById("qv-blueprint-canvas");
    const toggleBtn = document.getElementById("qv-toggle-blueprint");
    if (canvas) canvas.classList.toggle("blueprint-muted", !bpAllowed);
    if (toggleBtn && bpAllowed) toggleBtn.textContent = "Overlay Técnico: ON";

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
    setTxt("qv-spec-origin", product.origin);
    setTxt("qv-spec-status", product.status);

    const imgEl = document.getElementById("qv-shoe-image");
    if (imgEl) {
      delete imgEl.dataset.fallbackTried;
      imgEl.src = product.image;
      imgEl.alt = `${product.name} — ${product.colorway}`;
    }

    const svgEl = document.getElementById("qv-annotations-svg");
    if (svgEl) {
      svgEl.innerHTML = buildBlueprintAnnotationsSVG(product.annotations);
    }

    setTxt("qv-brand-cat", `${product.brand} • ${product.category}`);
    setTxt("qv-product-title", product.name);
    setTxt("qv-product-colorway", `${product.colorway} • SKU: ${product.sku}`);
    setTxt("qv-product-price", `${STORE.checkout.currencySymbol}${product.price}`);
    setTxt("qv-product-desc", product.description);

    const mobileSpecs = document.getElementById("qv-mobile-specs");
    if (mobileSpecs) {
      mobileSpecs.innerHTML = (product.annotations || [])
        .map(
          (a) =>
            `<div class="flex items-baseline justify-between gap-2"><span class="font-bold text-carbon">• ${a.title}</span><span class="text-graphite text-right">${a.detail}</span></div>`
        )
        .join("");
    }

    renderQuickViewSizes(product);

    const errEl = document.getElementById("qv-size-error");
    if (errEl) errEl.classList.add("hidden");

    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function renderQuickViewSizes(product) {
    const sizesGrid = document.getElementById("qv-sizes-grid");
    const convEl = document.getElementById("qv-size-conversion");
    const errEl = document.getElementById("qv-size-error");
    if (!sizesGrid) return;

    const { universe, colsClass, hint } = getSizeUniverseForProduct(product);
    sizesGrid.className = `grid ${colsClass} gap-2`;

    if (state.quickView.selectedSize && convEl) {
      convEl.textContent = formatSizeEquiv(state.quickView.selectedSize);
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
              class="h-12 rounded-xl border border-tech/70 bg-white/50 text-graphite/40 font-mono text-xs flex flex-col items-center justify-center line-through cursor-not-allowed"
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
            class="size-pill h-12 px-3 rounded-xl border border-tech bg-white hover:border-signal flex flex-col items-center justify-center ${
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
        if (convEl) convEl.textContent = formatSizeEquiv(sz);
        if (errEl) errEl.classList.add("hidden");
      });
    });
  }

  function closeQuickView() {
    const modal = document.getElementById("quickview-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function initQuickView() {
    const modal = document.getElementById("quickview-modal");
    const closeBtn = document.getElementById("qv-close-btn");
    const toggleBpBtn = document.getElementById("qv-toggle-blueprint");
    const bpCanvas = document.getElementById("qv-blueprint-canvas");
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

    if (toggleBpBtn && bpCanvas) {
      toggleBpBtn.addEventListener("click", () => {
        state.quickView.blueprintVisible = !state.quickView.blueprintVisible;
        const on = state.quickView.blueprintVisible;
        bpCanvas.classList.toggle("blueprint-muted", !on);
        toggleBpBtn.textContent = on ? "Overlay Técnico: ON" : "Overlay Técnico: OFF";
      });
    }

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        if (!state.quickView.product) return;
        if (!state.quickView.selectedSize) {
          triggerSizeWarning(sizeWrapper, sizeError);
          return;
        }
        addToCart(state.quickView.product, state.quickView.selectedSize);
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
        const sym = STORE.checkout.currencySymbol;
        const cur = STORE.checkout.currency;
        const msg = [
          `*${STORE.brand.fullName || STORE.brand.name} — PEDIDO DIRECTO*`,
          `────────────────────────`,
          `• *Producto:* ${p.name} (${p.colorway})`,
          `• *Categoría:* ${p.category} | *Código:* ${p.itemCode}`,
          `• *SKU:* ${p.sku}`,
          `• *Talla:* ${formatSizeShortBadge(sz)}`,
          `• *Precio:* ${sym}${p.price} ${cur}`,
          `────────────────────────`,
          `¡Hola equipo ${STORE.brand.name}! Quiero consultar disponibilidad para comprar este producto.`
        ].join("\n");

        const url = `https://wa.me/${getSanitizedWhatsAppNumber()}?text=${encodeURIComponent(msg)}`;
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }
  }

  /* ========================================================================
     8. DROP DE LA SEMANA
     ======================================================================== */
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
          (sz) => `
          <button
            type="button"
            data-drop-size="${sz}"
            class="size-pill size-pill--dark w-11 h-11 rounded-full border border-white/25 hover:border-white font-display text-xs font-bold text-white flex items-center justify-center"
          >
            ${sz}
          </button>
        `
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
        if (dropProd) {
          addToCart(dropProd, state.drop.selectedSize);
        }
      });
    }

    if (inspectBtn) {
      inspectBtn.addEventListener("click", () => {
        openQuickView(DROP_DATA.productId, state.drop.selectedSize);
      });
    }

    const SESSION_KEY = "vertice_drop_deadline_v1";
    let deadline = Number(sessionStorage.getItem(SESSION_KEY));
    const minFuture = Date.now() + 3600 * 1000;
    if (!deadline || deadline < minFuture) {
      deadline = Date.now() + ((2 * 24 + 14) * 3600 + 38 * 60 + 45) * 1000;
      try {
        sessionStorage.setItem(SESSION_KEY, String(deadline));
      } catch (_) {}
    }

    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");

    function tickCountdown() {
      const diff = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      const days = Math.floor(diff / 86400);
      const hours = Math.floor((diff % 86400) / 3600);
      const mins = Math.floor((diff % 3600) / 60);
      const secs = diff % 60;

      if (dEl) dEl.textContent = String(days).padStart(2, "0");
      if (hEl) hEl.textContent = String(hours).padStart(2, "0");
      if (mEl) mEl.textContent = String(mins).padStart(2, "0");
      if (sEl) sEl.textContent = String(secs).padStart(2, "0");
    }

    tickCountdown();
    setInterval(tickCountdown, 1000);
  }

  /* ========================================================================
     9. BOLSA LATERAL CON LOCALSTORAGE & CHECKOUT POR WHATSAPP
     ======================================================================== */
  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.cart = parsed;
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

  function addToCart(product, selectedSize) {
    if (!product || !selectedSize) return;
    const sizeStr = String(selectedSize).trim();
    const key = `${product.id}-${sizeStr}`;
    const existing = state.cart.find((item) => item.key === key);

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        productId: product.id,
        itemCode: product.itemCode,
        category: product.category || "Moda",
        name: product.name,
        colorway: product.colorway,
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
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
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
    const itemsSubtotal = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const shippingCost = state.cart.length > 0 ? getSelectedShippingInfo().cost : 0;
    const totalAmount = itemsSubtotal + shippingCost;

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
        <div class="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-4 rounded-2xl border border-dashed border-tech bg-gallery">
          <span class="text-xs font-bold uppercase tracking-wider text-graphite mb-2">Bolsa vacía</span>
          <p class="font-display font-bold text-lg text-carbon mb-1">Aún no has agregado productos</p>
          <p class="text-xs text-graphite mb-5 max-w-xs">
            Explora nuestro catálogo de calzado, ropa y accesorios y elige tu talla.
          </p>
          <a
            href="#catalogo"
            id="empty-cart-explore-btn"
            class="btn-sweep btn-sweep--signal rounded-full h-10 px-5 text-xs font-semibold"
          >
            <span>Explorar Catálogo</span>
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
        const displaySize = item.sizeDisplay || formatSizeShortBadge(item.size || item.sizeEur);
        return `
        <div class="rounded-2xl bg-gallery border border-tech p-3 flex gap-3.5 items-center relative">
          <div class="w-20 h-20 rounded-xl bg-white border border-tech shrink-0 overflow-hidden">
            <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" />
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[10px] font-bold uppercase tracking-wider text-signal">
                ${item.category || "ITEM"} • ${item.itemCode}
              </span>
              <button
                type="button"
                data-cart-remove="${item.key}"
                aria-label="Eliminar artículo"
                class="text-graphite hover:text-signal text-xs leading-none"
              >
                ✕
              </button>
            </div>

            <h4 class="font-display font-bold text-sm text-carbon truncate">${item.name}</h4>
            <p class="text-[11px] text-graphite truncate">${item.colorway}</p>
            <div class="mt-1 inline-block px-2 py-0.5 rounded-md bg-white border border-tech font-mono text-[10px] text-carbon">
              Talla: <strong>${displaySize}</strong>
            </div>

            <div class="mt-2.5 flex items-center justify-between">
              <div class="inline-flex items-center border border-tech bg-white rounded-full overflow-hidden">
                <button
                  type="button"
                  data-cart-dec="${item.key}"
                  aria-label="Disminuir cantidad"
                  class="w-7 h-7 flex items-center justify-center text-xs hover:bg-signal hover:text-white transition-colors"
                >
                  −
                </button>
                <span class="w-7 text-center font-mono text-xs font-semibold text-carbon">
                  ${item.qty}
                </span>
                <button
                  type="button"
                  data-cart-inc="${item.key}"
                  aria-label="Aumentar cantidad"
                  class="w-7 h-7 flex items-center justify-center text-xs hover:bg-signal hover:text-white transition-colors"
                >
                  +
                </button>
              </div>

              <span class="font-display font-extrabold text-sm text-signal">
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
    if (!qvModal || !qvModal.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  function checkoutViaWhatsApp() {
    if (state.cart.length === 0) return;

    const sym = STORE.checkout.currencySymbol;
    const cur = STORE.checkout.currency;
    const shippingInfo = getSelectedShippingInfo();
    const customerNoteEl = document.getElementById("cart-customer-note");
    const customerNote = customerNoteEl ? customerNoteEl.value.trim() : "";

    const itemsSubtotal = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const grandTotal = itemsSubtotal + shippingInfo.cost;
    const totalUnits = state.cart.reduce((acc, item) => acc + item.qty, 0);

    const itemLines = state.cart.map((item, i) => {
      const displaySize = item.sizeDisplay || formatSizeShortBadge(item.size || item.sizeEur);
      return (
        `${i + 1}. *${item.name}* (${item.colorway})\n` +
        `   • Categoría: ${item.category || "Moda"} | SKU: ${item.sku}\n` +
        `   • Talla: *${displaySize}* | Cant: ${item.qty} | Subtotal: *${sym}${
          item.price * item.qty
        } ${cur}*`
      );
    });

    const shippingSuffix =
      shippingInfo.cost > 0 ? ` (+${sym}${shippingInfo.cost} ${cur})` : "";

    const messageParts = [
      `*${STORE.brand.fullName || STORE.brand.name} — NUEVO PEDIDO ONLINE*`,
      STORE.brand.location,
      STORE.checkout.messageHeader ? `\n${STORE.checkout.messageHeader}` : null,
      `────────────────────────────────`,
      ...itemLines,
      `────────────────────────────────`,
      `• *Artículos solicitados:* ${totalUnits}`,
      `• *Método de entrega:* ${shippingInfo.label}${shippingSuffix}`,
      customerNote ? `• *Cliente / Destino:* ${customerNote}` : null,
      `• *TOTAL A PAGAR:* *${sym}${grandTotal} ${cur}*`,
      `────────────────────────────────`,
      `¡Hola equipo ${STORE.brand.name}! Deseo confirmar disponibilidad y coordinar el pago de mi pedido.`
    ].filter(Boolean);

    const waUrl = `https://wa.me/${getSanitizedWhatsAppNumber()}?text=${encodeURIComponent(
      messageParts.join("\n")
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  function renderDeliveryOptions(shippingGroup) {
    if (!shippingGroup) return;
    const opts = Array.isArray(STORE.checkout.deliveryOptions)
      ? STORE.checkout.deliveryOptions
      : [];
    if (opts.length === 0) return;

    const sym = STORE.checkout.currencySymbol;
    const cur = STORE.checkout.currency;

    shippingGroup.innerHTML = opts
      .map((opt, idx) => {
        const isFirst = idx === 0;
        const cost = Number(opt.cost) || 0;
        const detailText =
          opt.detail ||
          (cost > 0 ? `Costo de envío: +${sym}${cost} ${cur}` : "Entrega coordinada • Gratis");
        return `
          <label class="flex items-start gap-2.5 p-3 rounded-xl border ${
            isFirst ? "border-signal bg-white shadow-xs" : "border-tech hover:border-signal bg-white/60"
          } cursor-pointer text-xs transition-colors">
            <input
              type="radio"
              name="vertice-shipping"
              value="${opt.label}"
              data-shipping-cost="${cost}"
              ${isFirst ? "checked" : ""}
              class="mt-0.5"
              style="accent-color: var(--accent);"
            />
            <span class="leading-tight">
              <strong class="block font-semibold text-carbon">${opt.label}</strong>
              <span class="text-[11px] text-graphite">${detailText}</span>
            </span>
          </label>
        `;
      })
      .join("");
  }

  function initCart() {
    const shippingGroup = document.getElementById("shipping-options-group");
    renderDeliveryOptions(shippingGroup);

    loadCartFromStorage();
    renderCartUI(false);

    const openBtn = document.getElementById("open-cart-btn");
    const closeBtn = document.getElementById("close-cart-btn");
    const backdrop = document.getElementById("cart-backdrop");
    const checkoutBtn = document.getElementById("checkout-whatsapp-btn");

    if (openBtn) openBtn.addEventListener("click", openCartDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);
    if (backdrop) backdrop.addEventListener("click", closeCartDrawer);
    if (checkoutBtn) checkoutBtn.addEventListener("click", checkoutViaWhatsApp);

    if (shippingGroup) {
      shippingGroup.querySelectorAll('input[name="vertice-shipping"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          shippingGroup.querySelectorAll("label").forEach((lbl) => {
            const checked = lbl.querySelector("input").checked;
            lbl.classList.toggle("border-signal", checked);
            lbl.classList.toggle("bg-white", checked);
            lbl.classList.toggle("shadow-xs", checked);
            lbl.classList.toggle("border-tech", !checked);
            lbl.classList.toggle("bg-white/60", !checked);
          });
          renderCartUI(false);
        });
      });
    }
  }

  /* ========================================================================
     10. NAVEGACIÓN MÓVIL, ESCAPE & SINCRONIZACIÓN EN VIVO CON ADMIN
     ======================================================================== */
  function initMobileNavAndShortcuts() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const menuPanel = document.getElementById("mobile-menu-panel");

    if (menuBtn && menuPanel) {
      menuBtn.addEventListener("click", () => {
        const isHidden = menuPanel.classList.contains("hidden");
        menuPanel.classList.toggle("hidden", !isHidden);
        menuBtn.setAttribute("aria-expanded", String(isHidden));
      });

      menuPanel.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          menuPanel.classList.add("hidden");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeQuickView();
        closeCartDrawer();
      }
    });

    // Si el usuario guarda cambios desde admin.html en otra pestaña, refrescar automáticamente
    window.addEventListener("storage", (e) => {
      if (e.key === SAAS_STORAGE_KEY) {
        window.location.reload();
      }
    });
  }

  /* ========================================================================
     ARRANQUE DE LA TIENDA MARCA BLANCA
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", async () => {
    applyStoreTheme();
    applyStoreBrandAndMedia();
    applyFeatureFlags();
    installImageExtensionFallback();
    refreshIcons();
    initPreloader();
    initRevealObserver();
    initCustomCursor();
    initHeroParallax();
    await loadCatalog();
    if (STORE.features.enableSpecializedViewer !== false) {
      initVisorEspecializado();
    }
    initCatalog();
    initQuickView();
    if (STORE.features.enableWeeklyDrop !== false) {
      initWeeklyDrop();
    }
    initCart();
    initMobileNavAndShortcuts();
    initMasterScroll();
  });
})();
