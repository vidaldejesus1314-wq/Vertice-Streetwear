/* ==========================================================================
   WHITE-LABEL SAAS STREETWEAR ENGINE — INTERACTIVE ENGINE (60FPS VANILLA JS)
   Impulsado 100% por STORE_CONFIG (config.js) • Hero Video • Visor • Blueprint • Cart
   ========================================================================== */

(function () {
  "use strict";

  const RAW_STORE_CONFIG =
    window.STORE_CONFIG || (typeof STORE_CONFIG !== "undefined" ? STORE_CONFIG : {});
  const LEGACY_CONFIG = window.VERTICE_CONFIG || {};

  /* Normalización segura de STORE_CONFIG con valores por defecto */
  const STORE = {
    brand: Object.assign(
      {
        name: "VÉRTICE",
        subtitle: "STREETWEAR",
        fullName: "VÉRTICE STREETWEAR",
        tagline: "EL ARCHIVO URBANO DEFINITIVO",
        location: LEGACY_CONFIG.location || "Acarigua-Araure, Portuguesa, Venezuela",
        coordinates: LEGACY_CONFIG.coordinates || "10.5562° N, 69.2135° W",
        seriesLabel: LEGACY_CONFIG.series || "SERIES 01",
        badgeText: "VÉRTICE ARCHIVE • 100% VERIFIED • ACARIGUA-ARAURE •",
        instagram: LEGACY_CONFIG.instagramHandle || "@verticestreetwear",
        schedule: LEGACY_CONFIG.hours || "Lun–Sáb • 9:00 AM – 7:00 PM"
      },
      RAW_STORE_CONFIG.brand || {}
    ),
    theme: Object.assign(
      {
        bgMain: "#E9E9E7",
        bgSection: "#E1E1DE",
        bgCard: "#D9D9D5",
        borderTech: "#C8C8C3",
        textMain: "#111111",
        textMuted: "#52525B",
        bgDark: "#0A0A0A",
        accent: "#FF4500",
        accentHover: "#E03D00"
      },
      RAW_STORE_CONFIG.theme || {}
    ),
    checkout: Object.assign(
      {
        whatsappNumber: LEGACY_CONFIG.whatsappNumber || "584120000000",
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
      RAW_STORE_CONFIG.checkout || {}
    ),
    features: Object.assign(
      {
        enablePreloader: true,
        enableCustomCursor: true,
        enableBlueprintOverlay: true,
        enableSpecializedViewer: true,
        enableWeeklyDrop: true,
        enableVaultSection: true
      },
      RAW_STORE_CONFIG.features || {}
    ),
    media: Object.assign(
      {
        heroVideo: "Fotos/video-hero-vomero.mp4",
        heroPoster: "Fotos/visor-01-side.jpg",
        dropVideo: "Fotos/video-drop-jordan.mp4",
        dropPoster: "Fotos/drop-banner-jordan.jpg",
        lookbookVideo: "Fotos/video-street-lookbook.mp4",
        aboutVault: "Fotos/about-vault.jpg",
        packaging: "Fotos/packaging-delivery.jpg",
        lookbook: "Fotos/lookbook-urban.jpg"
      },
      RAW_STORE_CONFIG.media || {}
    ),
    catalog: Object.assign(
      {
        googleSheetCsvUrl: ""
      },
      RAW_STORE_CONFIG.catalog || {}
    )
  };

  if (!STORE.brand.fullName) {
    STORE.brand.fullName = [STORE.brand.name, STORE.brand.subtitle].filter(Boolean).join(" ").trim();
  }

  const SIZE_CHART = RAW_STORE_CONFIG.sizeChart ||
    LEGACY_CONFIG.sizeChart || {
      38: { eur: 38, us: "6", cm: "24.0" },
      39: { eur: 39, us: "6.5", cm: "24.5" },
      40: { eur: 40, us: "7.5", cm: "25.5" },
      41: { eur: 41, us: "8", cm: "26.0" },
      42: { eur: 42, us: "9", cm: "27.0" },
      43: { eur: 43, us: "10", cm: "27.5" },
      44: { eur: 44, us: "11", cm: "28.0" }
    };

  const VISOR_DATA = window.VISOR_DATA || window.VISOR_360_DATA;
  const DROP_DATA = window.WEEKLY_DROP_DATA;
  const FALLBACK_PRODUCTS = Array.isArray(window.CATALOG_PRODUCTS) ? window.CATALOG_PRODUCTS : [];
  let PRODUCTS = FALLBACK_PRODUCTS;
  const ALL_SIZES = [38, 39, 40, 41, 42, 43, 44];

  const BRAND_SLUG =
    (STORE.brand.name || "store")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "store";
  const CART_STORAGE_KEY =
    BRAND_SLUG === "vertice" ? "vertice_archive_cart_v1" : `${BRAND_SLUG}_archive_cart_v1`;
  const IS_FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ========================================================================
     0A. INYECCIÓN DINÁMICA DE TEMA, MARCA, MEDIOS Y FEATURES (MARCA BLANCA)
     ======================================================================== */
  function colorToRgbChannels(colorValue) {
    if (!colorValue || typeof colorValue !== "string") return null;
    const trimmed = colorValue.trim();
    const hexMatch = trimmed.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
    if (hexMatch) {
      let hex = hexMatch[1];
      if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      }
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `${r} ${g} ${b}`;
    }
    const rgbMatch = trimmed.match(/rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)/i);
    if (rgbMatch) {
      return `${rgbMatch[1]} ${rgbMatch[2]} ${rgbMatch[3]}`;
    }
    return null;
  }

  function applyStoreTheme() {
    const rootStyle = document.documentElement.style;
    const t = STORE.theme;
    const themeMap = [
      ["--bg-main", t.bgMain],
      ["--bg-section", t.bgSection],
      ["--bg-card", t.bgCard],
      ["--border-tech", t.borderTech],
      ["--text-main", t.textMain],
      ["--text-muted", t.textMuted],
      ["--bg-dark", t.bgDark],
      ["--accent", t.accent],
      ["--accent-hover", t.accentHover]
    ];

    themeMap.forEach(([cssVar, val]) => {
      if (val) {
        rootStyle.setProperty(cssVar, val);
        const rgb = colorToRgbChannels(val);
        if (rgb) {
          rootStyle.setProperty(`${cssVar}-rgb`, rgb);
        }
      }
    });

    const faviconEl = document.getElementById("dynamic-favicon");
    if (faviconEl && t.textMain && t.bgMain && t.accent) {
      const cDark = encodeURIComponent(t.textMain);
      const cLight = encodeURIComponent(t.bgMain);
      const cAccent = encodeURIComponent(t.accent);
      faviconEl.href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='${cDark}'/%3E%3Cpath d='M14 16L32 50L50 16' fill='none' stroke='${cLight}' stroke-width='5.5' stroke-linecap='square'/%3E%3Cpath d='M24 16L32 32L40 16' fill='none' stroke='${cAccent}' stroke-width='4.5' stroke-linecap='square'/%3E%3Ccircle cx='32' cy='51' r='3.2' fill='${cAccent}'/%3E%3C/svg%3E`;
    }
  }

  function parseLocationParts(locationStr) {
    const raw = String(locationStr || "").trim();
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const cityRaw = parts[0] || raw || " Sede Principal";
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
      paraguay: "PY",
      bolivia: "BO",
      "costa rica": "CR",
      "republica dominicana": "DO",
      "república dominicana": "DO",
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

  const LOC_INFO = parseLocationParts(STORE.brand.location);

  function getSanitizedWhatsAppNumber() {
    return String(STORE.checkout.whatsappNumber || "").replace(/[^0-9]/g, "");
  }

  function applyStoreBrandAndMedia() {
    const b = STORE.brand;
    const c = STORE.checkout;
    const m = STORE.media;

    /* <title> y meta description */
    document.title = [b.fullName, b.tagline ? `— ${b.tagline}` : "", LOC_INFO.cityRaw ? `| ${LOC_INFO.cityRaw}` : ""]
      .filter(Boolean)
      .join(" ");

    const metaDesc = document.getElementById("meta-description");
    if (metaDesc) {
      metaDesc.setAttribute("content", `${b.fullName} — ${b.tagline}. ${b.location}.`);
    }

    const preloader = document.getElementById("preloader");
    if (preloader) preloader.setAttribute("aria-label", `Cargando archivo ${b.name}`);

    const cartDrawer = document.getElementById("cart-drawer");
    if (cartDrawer) cartDrawer.setAttribute("aria-label", `Bolsa de compras ${b.name}`);

    const subtitleWithDot = b.subtitle
      ? b.subtitle.endsWith(".")
        ? b.subtitle
        : `${b.subtitle}.`
      : "";

    const textBindings = {
      "brand-name": b.name,
      "brand-fullname": b.fullName,
      "brand-subtitle-dot": subtitleWithDot,
      "hero-tagline": b.tagline,
      "brand-sys-header": `${b.name} // ARCHIVE SYS`,
      "fullname-archive": `${b.fullName} // ARCHIVE`,
      "brand-visor-header": `${b.name} // VISOR ESPECIALIZADO`,
      "series-label": b.seriesLabel,
      "series-edition": `${b.seriesLabel} // ARCHIVE EDITION`,
      "catalog-series-vault": `// ${b.seriesLabel} • VERIFIED VAULT`,
      coordinates: b.coordinates,
      "coords-city": `${b.coordinates} // ${LOC_INFO.cityUpper}`,
      "coords-region-country": `${b.coordinates} // ${LOC_INFO.regionCountryUpper}`,
      "city-country": LOC_INFO.cityCountryUpper,
      "region-short": LOC_INFO.regionUpper,
      "region-country": LOC_INFO.regionCountryUpper,
      "location-full": b.location,
      schedule: b.schedule,
      "badge-text": b.badgeText,
      "drop-vault-city": `6 PARES EN BÓVEDA • ${LOC_INFO.cityUpper}`,
      "vault-city-tag": `03 // ${LOC_INFO.cityUpper.replace(/-/g, " — ")}`,
      "currency-code": c.currency
    };

    Object.entries(textBindings).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      document.querySelectorAll(`[data-cfg="${key}"]`).forEach((el) => {
        el.textContent = String(value);
      });
    });

    /* Precios fijos de secciones destacadas con símbolo de moneda dinámico */
    const visorPriceEl = document.getElementById("visor-price-val");
    if (visorPriceEl && VISOR_DATA) {
      visorPriceEl.textContent = `${c.currencySymbol}${VISOR_DATA.price}`;
    }
    const dropPriceEl = document.getElementById("drop-price-val");
    if (dropPriceEl && DROP_DATA) {
      dropPriceEl.textContent = `${c.currencySymbol}${DROP_DATA.price}`;
    }

    /* Footer: inicial, biografía, Instagram, copyright y línea de envíos */
    const initialEl = document.getElementById("footer-brand-initial");
    if (initialEl) {
      initialEl.textContent = (b.name || "S").trim().charAt(0).toUpperCase();
    }

    const bioEl = document.getElementById("footer-brand-bio");
    if (bioEl) {
      const countryDest = LOC_INFO.countryRaw
        ? LOC_INFO.countryRaw.toLowerCase() === "venezuela"
          ? "toda Venezuela"
          : LOC_INFO.countryRaw
        : "todo el país";
      bioEl.textContent = `Archivo especializado en calzado urbano 100% verificado desde ${LOC_INFO.cityRaw} hacia ${countryDest}.`;
    }

    const igLink = document.getElementById("footer-ig-link");
    if (igLink) {
      if (b.instagram) {
        const rawIg = String(b.instagram).trim();
        const cleanHandle = rawIg
          .replace(/^@/, "")
          .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
          .replace(/\/$/, "");
        const displayIg = rawIg.startsWith("http") ? `@${cleanHandle}` : rawIg.startsWith("@") ? rawIg : `@${rawIg}`;
        igLink.textContent = displayIg.toUpperCase();
        igLink.href = rawIg.startsWith("http") ? rawIg : `https://instagram.com/${cleanHandle}`;
      } else {
        igLink.style.display = "none";
      }
    }

    const copyEl = document.getElementById("footer-copyright");
    if (copyEl) {
      copyEl.textContent = `© ${new Date().getFullYear()} ${b.fullName} — TODOS LOS DERECHOS RESERVADOS`;
    }

    const shipLineEl = document.getElementById("footer-shipping-line");
    if (shipLineEl) {
      const opts = Array.isArray(c.deliveryOptions) ? c.deliveryOptions : [];
      const hasZoomMrw = opts.some((o) => /zoom|mrw/i.test(o.label || ""));
      if (LOC_INFO.countryRaw.toLowerCase() === "venezuela" && hasZoomMrw) {
        shipLineEl.textContent = `${LOC_INFO.cityUpper} • ENVÍOS ZOOM / MRW A TODA VENEZUELA`;
      } else if (opts.length > 0) {
        shipLineEl.textContent = `${LOC_INFO.cityUpper} • ${opts
          .map((o) => String(o.label || "").toUpperCase())
          .join(" • ")}`;
      } else {
        shipLineEl.textContent = `${LOC_INFO.cityUpper} • ${b.location.toUpperCase()}`;
      }
    }

    /* Enlaces de WhatsApp en Footer y Botón Flotante Concierge */
    const waNumber = getSanitizedWhatsAppNumber();
    const defaultGreeting = encodeURIComponent(
      `Hola equipo ${b.fullName} (${LOC_INFO.cityRaw}), quisiera atención personalizada sobre su catálogo verificado.`
    );
    ["footer-wa-link", "floating-wa-btn"].forEach((id) => {
      const link = document.getElementById(id);
      if (link) {
        link.href = `https://wa.me/${waNumber}?text=${defaultGreeting}`;
      }
    });

    /* Rutas dinámicas de medios desde STORE_CONFIG.media */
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
    if (aboutImg) {
      if (m.aboutVault) aboutImg.src = m.aboutVault;
      aboutImg.alt = `Inspección UV en La Bóveda ${b.name}`;
    }

    const lookbookImg = document.getElementById("vault-lookbook-img");
    if (lookbookImg) {
      if (m.lookbook) lookbookImg.src = m.lookbook;
      lookbookImg.alt = `Lookbook Urbano ${b.name}`;
    }

    const packagingImg = document.getElementById("vault-packaging-img");
    if (packagingImg) {
      if (m.packaging) packagingImg.src = m.packaging;
      packagingImg.alt = `Empaque Collector Box ${b.name}`;
    }

    const heroThumb = document.getElementById("hero-vault-thumb");
    if (heroThumb) {
      if (m.heroThumb) heroThumb.src = m.heroThumb;
      heroThumb.alt = `Espacio Bóveda ${b.name}`;
    }
  }

  function applyFeatureFlags() {
    const f = STORE.features;

    /* 1. Secciones modulares contratables por cliente */
    ["enableSpecializedViewer", "enableWeeklyDrop", "enableVaultSection"].forEach((flagName) => {
      if (f[flagName] === false) {
        document.querySelectorAll(`[data-feature="${flagName}"]`).forEach((el) => {
          el.style.display = "none";
          el.setAttribute("aria-hidden", "true");
        });
      }
    });

    if (f.enableSpecializedViewer === false) {
      const heroScrollLink = document.getElementById("hero-bottom-scroll-link");
      const heroScrollLabel = document.getElementById("hero-bottom-scroll-label");
      if (heroScrollLink) heroScrollLink.setAttribute("href", "#catalogo");
      if (heroScrollLabel) heroScrollLabel.textContent = "EXPLORAR CATÁLOGO";
    }

    /* 2. Preloader desactivable */
    if (f.enablePreloader === false) {
      const preloader = document.getElementById("preloader");
      if (preloader) {
        preloader.classList.add("is-done");
        preloader.style.display = "none";
      }
      document.body.classList.add("site-loaded");
    }

    /* 3. Cursor personalizado desactivable */
    if (f.enableCustomCursor === false) {
      const dot = document.getElementById("cursor-dot");
      const ring = document.getElementById("cursor-ring");
      if (dot) dot.style.display = "none";
      if (ring) ring.style.display = "none";
      document.body.classList.remove("custom-cursor-ready");
    }

    /* 4. Overlay técnico Blueprint desactivable */
    if (f.enableBlueprintOverlay === false) {
      state.visor.blueprintVisible = false;
      state.quickView.blueprintVisible = false;

      const visorBpToggle = document.getElementById("visor-blueprint-toggle");
      const visorBpTop = document.getElementById("visor-bp-overlay-top");
      const visorOpenBpBtn = document.getElementById("visor-open-blueprint-btn");
      const dropInspectBpBtn = document.getElementById("drop-inspect-bp-btn");
      const qvToggleBp = document.getElementById("qv-toggle-blueprint");
      const qvCanvas = document.getElementById("qv-blueprint-canvas");
      const qvSubtitle = document.getElementById("qv-top-subtitle");

      if (visorBpToggle) visorBpToggle.style.display = "none";
      if (visorBpTop) visorBpTop.style.opacity = "0";
      if (visorOpenBpBtn) {
        visorOpenBpBtn.textContent = `Ver Ficha [${VISOR_DATA ? VISOR_DATA.code : "#020"}]`;
      }
      if (dropInspectBpBtn) dropInspectBpBtn.textContent = "Ver Ficha";
      if (qvToggleBp) qvToggleBp.style.display = "none";
      if (qvCanvas) qvCanvas.classList.add("blueprint-muted");
      if (qvSubtitle) qvSubtitle.textContent = "// FICHA TÉCNICA & TALLA";
    }
  }

  /* Inyectar colores inmediatamente antes del primer repintado */
  applyStoreTheme();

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

  /* ========================================================================
     0. UTILIDADES & FALLBACK AUTOMÁTICO DE EXTENSIÓN (.jpg <-> .jpeg)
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

  function formatSizeEquiv(eur) {
    const info = SIZE_CHART[eur];
    if (!info) return `EUR ${eur}`;
    return `EUR ${info.eur} // US ${info.us} // ${info.cm} CM`;
  }

  /* ========================================================================
     1. PRELOADER ARQUITECTÓNICO DE CORTINA DIVIDIDA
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
    const duration = 1050;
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
        }, 960);
      }, 120);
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
    setTimeout(completePreloader, 2300);
  }

  /* ========================================================================
     2. CURSOR PERSONALIZADO ANIMADO + EFECTO MAGNÉTICO (SOLO DESKTOP)
     ======================================================================== */
  function initCustomCursor() {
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
        label.textContent = "MULTI-ÁNGULO";
      } else if (mode === "card") {
        ring.classList.add("is-card");
        dot.classList.add("is-hidden");
        label.textContent = "VER PAR";
      } else if (mode === "interactive") {
        ring.classList.add("is-interactive");
        label.textContent = "";
      } else {
        label.textContent = "";
      }
    }

    function updateCursorContext(target) {
      if (!target || !target.closest) return;

      if (target.closest(".visor-hotspot")) {
        setRingMode("interactive");
        return;
      }

      if (target.closest('[data-cursor="visor"]')) {
        setRingMode("visor");
        return;
      }

      if (target.closest('[data-cursor="card"]')) {
        setRingMode("card");
        return;
      }

      if (target.closest("a, button, input, select, label, [role='button']")) {
        setRingMode("interactive");
        return;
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

    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate3d(${(relX * 0.14).toFixed(2)}px, ${(relY * 0.18).toFixed(2)}px, 0)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "translate3d(0, 0, 0)";
      });
    });
  }

  /* ========================================================================
     3. HERO MÓDULO VIDEO BLUEPRINT — PARALLAX SUAVE & COORDENADAS
     ======================================================================== */
  function initHeroParallax() {
    if (!IS_FINE_POINTER) return;

    const heroSection = document.getElementById("hero-section");
    const rig = document.getElementById("hero-3d-rig");
    const liveCoords = document.getElementById("hero-live-coords");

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

        if (liveCoords) {
          const px = String(Math.round(e.clientX)).padStart(4, "0");
          const py = String(Math.round(e.clientY)).padStart(4, "0");
          liveCoords.textContent = `${STORE.brand.coordinates} // X:${px} Y:${py}`;
        }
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
        const rotY = (curX * 3.6).toFixed(2);
        const rotX = (-curY * 2.8).toFixed(2);
        rig.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      }

      requestAnimationFrame(tickHero);
    }

    requestAnimationFrame(tickHero);
  }

  /* ========================================================================
     4. MOTOR DE SCROLL MAESTRO, SEPARADORES SVG & REVEALS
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
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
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
    const telemetryPct = document.getElementById("scroll-telemetry-pct");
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
      if (telemetryPct) {
        telemetryPct.textContent = String(Math.round(ratio * 100)).padStart(2, "0") + "%";
      }
      if (navbar) {
        navbar.classList.toggle("is-scrolled", scrollY > 28);
      }

      /* Parallax tipografía VOMERO 5 + transición multi-ángulo suave al hacer scroll en Desktop */
      if (visorSection && STORE.features.enableSpecializedViewer !== false) {
        const rect = visorSection.getBoundingClientRect();
        const viewH = window.innerHeight;

        if (rect.bottom > 0 && rect.top < viewH) {
          const sectionProgress = Math.min(
            Math.max((viewH - rect.top) / (viewH + rect.height), 0),
            1
          );

          if (visorWord) {
            const shiftX = (0.5 - sectionProgress) * 125;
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
     5. VISOR ESPECIALIZADO // ZOOM VOMERO 5 (MULTI-ÁNGULO + DIAL + HOTSPOTS)
     ======================================================================== */
  function renderVisorHotspotsAndConnector() {
    const layer = document.getElementById("visor-hotspots-layer");
    const svgConn = document.getElementById("visor-connector-svg");
    if (!layer || !svgConn) return;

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
          <span class="block font-mono text-[8px] tracking-[0.16em] text-signal font-bold uppercase">${hs.tag}</span>
          <span class="block font-display text-[11px] sm:text-xs font-bold text-gallery tracking-tight">${hs.title}</span>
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
        const idx = Number(btn.dataset.hotspotIdx);
        state.visor.selectedHotspotIndex = idx;
        state.visor.lastManualInteraction = Date.now();
        renderVisorHotspotsAndConnector();
      };
      btn.addEventListener("click", activate);
      if (IS_FINE_POINTER) {
        btn.addEventListener("mouseenter", activate);
      }
    });
  }

  function applyVisorDiscreteFrame(frameIdx, spinDirection = 0) {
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
      btn.classList.toggle("border-carbon", active);
      btn.classList.toggle("border-tech", !active);
      btn.classList.toggle("opacity-70", !active);
    });

    renderVisorHotspotsAndConnector();
  }

  function initVisorEspecializado() {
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

    if (prevBtn) {
      prevBtn.addEventListener("click", () => snapToStation(state.visor.currentFrame - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => snapToStation(state.visor.currentFrame + 1));
    }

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

    /* Arrastre horizontal multi-ángulo con inercia suave + inclinación 3D */
    if (stage) {
      let lastX = 0;

      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".visor-hotspot") || e.target.closest("button")) {
          return;
        }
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
        state.visor.hoverTiltY = Math.max(-1, Math.min(1, nx)) * 6.5;
        state.visor.hoverTiltX = Math.max(-1, Math.min(1, -ny)) * 4.5;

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
        } else {
          if (Math.abs(v.velocity) > 0.08) {
            v.angle = normalizeAngle(v.angle + v.velocity);
            v.velocity *= 0.92;
          } else {
            v.velocity = 0;
            const nearest = Math.round(v.angle / 90) * 90;
            const diff = shortestAngleDiff(v.angle, nearest);
            if (Math.abs(diff) > 0.15) {
              v.angle = normalizeAngle(v.angle + diff * 0.1);
            } else {
              v.angle = normalizeAngle(nearest);
            }
          }
        }
      }

      const stationIdx = Math.round(v.angle / 90) % 4;
      if (stationIdx !== v.currentFrame) {
        applyVisorDiscreteFrame(stationIdx, v.velocity);
      }

      const stationCenter = v.currentFrame * 90;
      const intraOffset = shortestAngleDiff(stationCenter, v.angle);
      const desiredTiltY = v.hoverTiltY + intraOffset * 0.15 + Math.max(-7, Math.min(7, v.velocity * 0.35));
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

      // Actualizar aguja y cuadrante activo del dial gráfico SVG (01/04..04/04)
      if (dialNeedle) {
        dialNeedle.setAttribute("transform", `rotate(${v.angle.toFixed(1)} 60 60)`);
      }
      if (dialArc) {
        const progress = Math.max(0.25, ((v.currentFrame + 1) / 4));
        const offset = CIRCUMFERENCE * (1 - progress);
        dialArc.setAttribute("stroke-dashoffset", offset.toFixed(2));
      }

      requestAnimationFrame(tickVisorPhysics);
    }

    requestAnimationFrame(tickVisorPhysics);

    // Selector directo de tallas EUR 38-44
    if (sizesGrid) {
      sizesGrid.innerHTML = ALL_SIZES.map(
        (sz) => `
          <button
            type="button"
            data-visor-size="${sz}"
            class="size-pill h-9 rounded-lg border border-tech bg-gallery hover:border-carbon font-display text-xs font-semibold text-carbon"
          >
            ${sz}
          </button>
        `
      ).join("");

      sizesGrid.querySelectorAll("[data-visor-size]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sz = Number(btn.dataset.visorSize);
          state.visor.selectedSize = sz;
          sizesGrid.querySelectorAll(".size-pill").forEach((b) => {
            b.classList.toggle("is-selected", Number(b.dataset.visorSize) === sz);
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
          PRODUCTS[19] ||
          FALLBACK_PRODUCTS[19];
        addToCart(vomeroProduct, state.visor.selectedSize);
      });
    }

      if (openBpModalBtn) {
      openBpModalBtn.addEventListener("click", () => {
        const vomeroProduct = PRODUCTS.find((p) => String(p.id) === String(VISOR_DATA.productId));
        if (vomeroProduct) {
          openQuickView(vomeroProduct.id, state.visor.selectedSize);
        }
      });
    }
  }

  /* ========================================================================
     5B. CARGA DINÁMICA DE CATÁLOGO DESDE GOOGLE SHEETS CSV (CON FALLBACK LOCAL)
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
      } else {
        if (ch === '"') {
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

  function buildProductFromCsvRow(row, index) {
    const rawId = row.id !== undefined && row.id !== "" ? row.id : index + 1;
    const numId = Number(rawId);
    const id = Number.isFinite(numId) && numId > 0 ? numId : rawId;

    const fallbackMatch =
      FALLBACK_PRODUCTS.find((p) => String(p.id) === String(id)) ||
      (row.sku ? FALLBACK_PRODUCTS.find((p) => p.sku === row.sku) : null) ||
      null;

    const paddedNum = String(typeof id === "number" ? id : index + 1).padStart(3, "0");
    const itemCode = row.itemCode || row.item_code || (fallbackMatch && fallbackMatch.itemCode) || `#${paddedNum}`;
    const dropCode = row.dropCode || row.drop_code || (fallbackMatch && fallbackMatch.dropCode) || `DROP // ${itemCode}`;

    const parsedPrice = Number(String(row.price || "0").replace(/[^0-9.-]+/g, ""));
    const price = Number.isFinite(parsedPrice) ? parsedPrice : 0;

    const sizes = String(row.sizes || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const silhouette =
      row.silhouette || (fallbackMatch && fallbackMatch.silhouette) || "terrace";
    const anchorsMap =
      typeof SILHOUETTE_ANCHORS !== "undefined" ? SILHOUETTE_ANCHORS : null;
    const anchors =
      (anchorsMap && (anchorsMap[silhouette] || anchorsMap.terrace)) || [];

    const material = row.material || (fallbackMatch && fallbackMatch.material) || "VERIFICADO EN BÓVEDA";
    const outsole = row.outsole || (fallbackMatch && fallbackMatch.outsole) || "SUELA DE ARCHIVO";
    const origin = row.origin || (fallbackMatch && fallbackMatch.origin) || `${STORE.brand.seriesLabel} // ARCHIVE`;
    const status = row.status || (fallbackMatch && fallbackMatch.status) || "EN BÓVEDA // 100% VERIFICADO";

    let annotations = fallbackMatch && Array.isArray(fallbackMatch.annotations) ? fallbackMatch.annotations : null;
    if (!annotations || annotations.length === 0) {
      const defaultPairs = [
        ["UPPER", material],
        ["SILUETA", (row.category || "ARCHIVE").toUpperCase()],
        ["ORIGEN", origin],
        ["OUTSOLE", outsole]
      ];
      annotations = anchors.map((anchor, idx) => ({
        ...anchor,
        title: defaultPairs[idx] ? defaultPairs[idx][0] : `SPEC 0${idx + 1}`,
        detail: defaultPairs[idx] ? defaultPairs[idx][1] : status
      }));
    }

    return {
      id,
      itemCode,
      dropCode,
      name: row.name || (fallbackMatch && fallbackMatch.name) || `Modelo ${itemCode}`,
      colorway: row.colorway || (fallbackMatch && fallbackMatch.colorway) || "",
      brand: row.brand || (fallbackMatch && fallbackMatch.brand) || "",
      category: row.category || (fallbackMatch && fallbackMatch.category) || "",
      silhouette,
      price,
      image: row.image || (fallbackMatch && fallbackMatch.image) || "Fotos/shoe-01.jpg",
      sku: row.sku || (fallbackMatch && fallbackMatch.sku) || "",
      material,
      outsole,
      origin,
      status,
      sizes,
      description: row.description || (fallbackMatch && fallbackMatch.description) || "",
      annotations
    };
  }

  async function loadCatalog() {
    const csvUrl =
      STORE.catalog && typeof STORE.catalog.googleSheetCsvUrl === "string"
        ? STORE.catalog.googleSheetCsvUrl.trim()
        : "";

    if (!csvUrl) {
      console.warn("[Catálogo] googleSheetCsvUrl está vacío. Usando respaldo local (data.js).");
      PRODUCTS = FALLBACK_PRODUCTS;
      return PRODUCTS;
    }

    try {
      const response = await fetch(csvUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} al consultar Google Sheet CSV`);
      }

      const csvText = await response.text();
      const rows = parseCSVText(csvText);

      const activeProducts = rows
        .filter((row) => String(row.active || "").trim().toUpperCase() === "TRUE")
        .map((row, idx) => buildProductFromCsvRow(row, idx));

      if (activeProducts.length === 0) {
        throw new Error("El CSV no contiene productos activos (active === TRUE).");
      }

      PRODUCTS = activeProducts;
      return PRODUCTS;
    } catch (err) {
      console.warn("[Catálogo] No se pudo cargar Google Sheet CSV; usando respaldo local (data.js).", err);
      PRODUCTS = FALLBACK_PRODUCTS;
      return PRODUCTS;
    }
  }

  /* ========================================================================
     6. CATÁLOGO DE LOS 25 PARES CON RELIEVE 3D TILT + FILTROS EN VIVO
     ======================================================================== */
  const DEFAULT_BRANDS_ORDER = ["Nike", "Jordan", "Adidas", "New Balance", "Puma", "ASICS", "Vans"];
  const DEFAULT_CATEGORIES_ORDER = [
    "Terrace & Low-Profile",
    "Court & High-Top",
    "Techwear & Y2K",
    "Skate & Chunky"
  ];

  function getDynamicFilterLists() {
    const brandSet = new Set(PRODUCTS.map((p) => p.brand).filter(Boolean));
    const orderedBrands = [
      ...DEFAULT_BRANDS_ORDER.filter((b) => brandSet.has(b)),
      ...[...brandSet].filter((b) => !DEFAULT_BRANDS_ORDER.includes(b))
    ];

    const catSet = new Set(PRODUCTS.map((p) => p.category).filter(Boolean));
    const orderedCats = [
      ...DEFAULT_CATEGORIES_ORDER.filter((c) => catSet.has(c)),
      ...[...catSet].filter((c) => !DEFAULT_CATEGORIES_ORDER.includes(c))
    ];

    const sizeSet = new Set();
    PRODUCTS.forEach((p) => {
      (p.sizes || []).forEach((s) => sizeSet.add(String(s).trim()));
    });
    const orderedSizes = (sizeSet.size > 0 ? [...sizeSet] : ALL_SIZES.map(String)).sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      return a.localeCompare(b);
    });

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
    const { brands: BRANDS_LIST, categories: CATEGORIES_LIST, sizes: SIZES_FILTER_LIST } = getDynamicFilterLists();

    if (brandContainer) {
      const pillsHtml = BRANDS_LIST.map((brand) => {
        const active = state.filters.brand === brand;
        return `
          <button
            type="button"
            data-filter-brand="${brand}"
            class="px-3 py-1.5 rounded-full border font-mono text-[10.5px] uppercase tracking-[0.13em] shrink-0 transition-colors ${
              active
                ? "bg-carbon text-white border-carbon"
                : "bg-concrete text-carbon border-tech hover:border-carbon"
            }"
          >
            ${brand}
          </button>
        `;
      }).join("");
      brandContainer.innerHTML = `<span class="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mr-1 shrink-0">Marca:</span>${pillsHtml}`;

      brandContainer.querySelectorAll("[data-filter-brand]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filters.brand = btn.dataset.filterBrand;
          renderFilterControls();
          renderCatalogGrid();
        });
      });
    }

    if (catContainer) {
      const pillsHtml = CATEGORIES_LIST.map((cat) => {
        const active = state.filters.category === cat;
        return `
          <button
            type="button"
            data-filter-cat="${cat}"
            class="px-3 py-1.5 rounded-full border font-mono text-[10.5px] uppercase tracking-[0.12em] shrink-0 transition-colors ${
              active
                ? "bg-carbon text-white border-carbon"
                : "bg-concrete text-carbon border-tech hover:border-carbon"
            }"
          >
            ${cat}
          </button>
        `;
      }).join("");
      catContainer.innerHTML = `<span class="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mr-1 shrink-0">Colección:</span>${pillsHtml}`;

      catContainer.querySelectorAll("[data-filter-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filters.category = btn.dataset.filterCat;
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
            class="h-8 px-2.5 rounded-full border font-mono text-[10.5px] font-semibold transition-colors ${
              active
                ? "bg-signal text-white border-signal"
                : "bg-concrete text-carbon border-tech hover:border-carbon"
            }"
          >
            ${sz}
          </button>
        `;
      }).join("");
      sizeContainer.innerHTML = `<span class="font-mono text-[10px] uppercase tracking-[0.18em] text-graphite mr-1">Talla:</span>${pillsHtml}`;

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
      if (state.filters.category !== "Todas" && item.category !== state.filters.category) return false;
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
          item.itemCode,
          item.sku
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

        const rotY = (nx * 6.5).toFixed(2);
        const rotX = (-ny * 5.5).toFixed(2);

        card.style.transform = `perspective(950px) rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(0, -5px, 0)`;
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
        const delayMs = (idx % 4) * 50;
        const sizesText = item.sizes.join(" · ");
        return `
          <article
            class="product-card reveal-up flex flex-col justify-between"
            style="transition-delay: ${delayMs}ms;"
            data-product-id="${item.id}"
          >
            <div class="product-card-glare" aria-hidden="true"></div>

            <span class="reg-mark reg-mark--tl">+</span>
            <span class="reg-mark reg-mark--tr">+</span>
            <span class="reg-mark reg-mark--bl">+</span>
            <span class="reg-mark reg-mark--br">+</span>

            <div class="px-4 pt-3.5 pb-2 flex items-center justify-between border-b border-tech bg-concrete/80 font-mono text-[10px] tracking-[0.13em] uppercase">
              <span class="text-carbon font-semibold">${STORE.brand.seriesLabel} // ${item.itemCode}</span>
              <span class="text-graphite">${item.brand}</span>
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

              <div class="card-hover-coords absolute top-2.5 left-3 z-10 bg-gallery/90 backdrop-blur-sm border border-tech px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] text-carbon">
                ${STORE.brand.coordinates}
              </div>

              <div class="absolute bottom-2.5 right-2.5 z-10">
                <span class="drop-tab-badge">${item.dropCode}</span>
              </div>
            </div>

            <div class="p-4 flex-1 flex flex-col justify-between space-y-4 bg-concrete">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-graphite">
                      ${item.category}
                    </span>
                    <h3
                      class="font-display font-bold text-base sm:text-lg text-carbon leading-snug mt-0.5 cursor-pointer hover:text-signal transition-colors"
                      data-open-qv="${item.id}"
                    >
                      ${item.name}
                    </h3>
                    <p class="font-mono text-[11px] text-graphite mt-0.5">${item.colorway}</p>
                  </div>

                  <div class="text-right shrink-0">
                    <span class="font-display font-bold text-lg text-carbon">${STORE.checkout.currencySymbol}${item.price}</span>
                    <span class="block font-mono text-[9px] text-graphite">${STORE.checkout.currency}</span>
                  </div>
                </div>

                <div class="mt-3 pt-2.5 border-t border-tech flex items-center justify-between font-mono text-[10px] text-graphite">
                  <span>EUR:</span>
                  <span class="text-carbon tracking-tight">${sizesText}</span>
                </div>
              </div>

              <button
                type="button"
                data-open-qv="${item.id}"
                class="w-full btn-sweep btn-sweep--carbon rounded-full h-10 px-4 text-[11px] font-mono font-semibold uppercase tracking-[0.15em]"
              >
                <span>Seleccionar Talla</span>
                <span class="btn-arrow">→</span>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-open-qv]").forEach((el) => {
      el.addEventListener("click", () => {
        const productId = Number(el.dataset.openQv);
        const preselectedSize =
          state.filters.size !== "Todas" ? Number(state.filters.size) : null;
        openQuickView(productId, preselectedSize);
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

    document.querySelectorAll("[data-footer-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filters.category = btn.dataset.footerCat;
        renderFilterControls();
        renderCatalogGrid();
        const catSec = document.getElementById("catalogo");
        if (catSec) catSec.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  /* ========================================================================
     7. QUICK-VIEW MODAL CON SISTEMA BLUEPRINT COMPLETO (INTACTO)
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

  function openQuickView(productId, preselectedSize = null) {
    const product = PRODUCTS.find((p) => String(p.id) === String(productId));
    if (!product) return;

    const modal = document.getElementById("quickview-modal");
    if (!modal) return;

    const bpAllowed = STORE.features.enableBlueprintOverlay !== false;

    state.quickView.product = product;
    state.quickView.selectedSize =
      preselectedSize && (product.sizes || []).some((s) => String(s) === String(preselectedSize))
        ? Number(preselectedSize) || preselectedSize
        : null;
    state.quickView.blueprintVisible = bpAllowed;

    const canvas = document.getElementById("qv-blueprint-canvas");
    const toggleBtn = document.getElementById("qv-toggle-blueprint");
    if (canvas) canvas.classList.toggle("blueprint-muted", !bpAllowed);
    if (toggleBtn && bpAllowed) toggleBtn.textContent = "Plano Blueprint: ON";

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt("qv-top-code", `ARCHIVE // ITEM ${product.itemCode}`);
    setTxt("qv-bp-series", `${STORE.brand.seriesLabel} // ITEM ${product.itemCode}`);
    setTxt("qv-bp-drop-tab", product.dropCode);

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

    setTxt("qv-brand-cat", `${product.brand} // ${product.category}`);
    setTxt("qv-product-title", product.name);
    setTxt("qv-product-colorway", `${product.colorway} — SKU: ${product.sku}`);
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

    if (state.quickView.selectedSize && convEl) {
      convEl.textContent = formatSizeEquiv(state.quickView.selectedSize);
    } else if (convEl) {
      convEl.textContent = "Elige EUR (38–44)";
    }

    sizesGrid.innerHTML = ALL_SIZES.map((sz) => {
      const available = (product.sizes || []).some((s) => String(s) === String(sz));
      const selected = String(state.quickView.selectedSize) === String(sz);
      const us = SIZE_CHART[sz] ? SIZE_CHART[sz].us : "";

      if (!available) {
        return `
          <button
            type="button"
            disabled
            class="h-12 rounded-lg border border-tech/60 bg-studio/50 text-graphite/45 font-mono text-xs flex flex-col items-center justify-center line-through cursor-not-allowed"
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
          class="size-pill h-12 rounded-lg border border-tech bg-gallery hover:border-carbon flex flex-col items-center justify-center ${
            selected ? "is-selected" : "text-carbon"
          }"
        >
          <span class="font-display font-bold text-sm leading-none">${sz}</span>
          <span class="font-mono text-[9px] opacity-75 mt-0.5">US ${us}</span>
        </button>
      `;
    }).join("");

    sizesGrid.querySelectorAll("[data-qv-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sz = Number(btn.dataset.qvSize);
        state.quickView.selectedSize = sz;
        sizesGrid.querySelectorAll("[data-qv-size]").forEach((b) => {
          b.classList.toggle("is-selected", Number(b.dataset.qvSize) === sz);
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
        toggleBpBtn.textContent = on ? "Plano Blueprint: ON" : "Plano Blueprint: OFF";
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
        const info = SIZE_CHART[sz];
        const sym = STORE.checkout.currencySymbol;
        const cur = STORE.checkout.currency;
        const msg = [
          `*${STORE.brand.fullName} — CONSULTA DIRECTA DE ARCHIVO*`,
          `────────────────────────`,
          `• *Modelo:* ${p.name} (${p.colorway})`,
          `• *Código:* ${STORE.brand.seriesLabel} // ${p.itemCode}`,
          `• *SKU:* ${p.sku}`,
          `• *Talla seleccionada:* EUR ${sz} (US ${info ? info.us : ""} / ${info ? info.cm : ""} cm)`,
          `• *Precio:* ${sym}${p.price} ${cur}`,
          `────────────────────────`,
          `Hola equipo ${STORE.brand.name}, deseo asegurar este par verificado.`
        ].join("\n");

        const url = `https://wa.me/${getSanitizedWhatsAppNumber()}?text=${encodeURIComponent(msg)}`;
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }
  }

  /* ========================================================================
     8. DROP DE LA SEMANA — CONTADOR EN VIVO & TALLAS CIRCULARES (INTACTO)
     ======================================================================== */
  function initWeeklyDrop() {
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
            class="size-pill size-pill--dark w-11 h-11 rounded-full border border-white/25 hover:border-signal font-display text-xs font-bold text-white flex items-center justify-center"
          >
            ${sz}
          </button>
        `
        )
        .join("");

      sizesList.querySelectorAll("[data-drop-size]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sz = Number(btn.dataset.dropSize);
          state.drop.selectedSize = sz;
          sizesList.querySelectorAll("[data-drop-size]").forEach((b) => {
            b.classList.toggle("is-selected", Number(b.dataset.dropSize) === sz);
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
        const jordanProduct =
          PRODUCTS.find((p) => String(p.id) === String(DROP_DATA.productId)) ||
          FALLBACK_PRODUCTS.find((p) => String(p.id) === String(DROP_DATA.productId)) ||
          PRODUCTS[7] ||
          FALLBACK_PRODUCTS[7];
        addToCart(jordanProduct, state.drop.selectedSize);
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
     9. CARRITO LATERAL CON LOCALSTORAGE & CHECKOUT POR WHATSAPP (INTACTO)
     ======================================================================== */
  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          state.cart = parsed;
        }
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

  function addToCart(product, sizeEur) {
    if (!product || !sizeEur) return;
    const key = `${product.id}-${sizeEur}`;
    const existing = state.cart.find((item) => item.key === key);

    if (existing) {
      existing.qty += 1;
    } else {
      const sizeInfo = SIZE_CHART[sizeEur] || { eur: sizeEur, us: "-", cm: "-" };
      state.cart.push({
        key,
        productId: product.id,
        itemCode: product.itemCode,
        name: product.name,
        colorway: product.colorway,
        sku: product.sku,
        price: product.price,
        image: product.image,
        sizeEur: sizeEur,
        sizeUs: sizeInfo.us,
        qty: 1
      });
    }

    saveCartToStorage();
    renderCartUI(true);
    showToast(`${product.name} (EUR ${sizeEur}) añadido a la bolsa.`);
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
        <div class="h-full min-h-[250px] flex flex-col items-center justify-center text-center px-4 border border-dashed border-tech bg-concrete/70">
          <span class="font-mono text-[10px] uppercase tracking-[0.2em] text-graphite mb-2">// BOLSA VACÍA</span>
          <p class="font-display font-semibold text-lg text-carbon mb-1">Ningún par en bolsa</p>
          <p class="text-xs text-graphite mb-5 max-w-xs">
            Selecciona una silueta verificada y elige tu talla EUR.
          </p>
          <a
            href="#catalogo"
            id="empty-cart-explore-btn"
            class="btn-sweep btn-sweep--carbon rounded-full h-10 px-5 text-[11px] font-mono uppercase tracking-[0.15em]"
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
      .map(
        (item) => `
        <div class="bg-concrete border border-tech p-3 flex gap-3.5 items-center relative">
          <div class="w-20 h-20 bg-studio border border-tech shrink-0 overflow-hidden">
            <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" />
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <span class="font-mono text-[9.5px] uppercase tracking-[0.14em] text-signal font-semibold">
                ITEM ${item.itemCode}
              </span>
              <button
                type="button"
                data-cart-remove="${item.key}"
                aria-label="Eliminar par"
                class="text-graphite hover:text-signal font-mono text-xs leading-none"
              >
                ✕
              </button>
            </div>

            <h4 class="font-display font-bold text-sm text-carbon truncate">${item.name}</h4>
            <p class="font-mono text-[10.5px] text-graphite truncate">${item.colorway}</p>
            <div class="mt-1 inline-block px-2 py-0.5 bg-studio font-mono text-[10px] text-carbon">
              TALLA: <strong>EUR ${item.sizeEur}</strong> (US ${item.sizeUs})
            </div>

            <div class="mt-2.5 flex items-center justify-between">
              <div class="inline-flex items-center border border-tech bg-gallery rounded-full overflow-hidden">
                <button
                  type="button"
                  data-cart-dec="${item.key}"
                  aria-label="Disminuir cantidad"
                  class="w-7 h-7 flex items-center justify-center font-mono text-xs hover:bg-carbon hover:text-white transition-colors"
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
                  class="w-7 h-7 flex items-center justify-center font-mono text-xs hover:bg-carbon hover:text-white transition-colors"
                >
                  +
                </button>
              </div>

              <span class="font-display font-bold text-sm text-carbon">
                ${sym}${item.price * item.qty} <span class="font-mono text-[10px] font-normal text-graphite">${cur}</span>
              </span>
            </div>
          </div>
        </div>
      `
      )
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
    const totalPairs = state.cart.reduce((acc, item) => acc + item.qty, 0);

    const itemLines = state.cart.map(
      (item, i) =>
        `${i + 1}. *${item.name}* (${item.colorway})\n` +
        `   • Código: ${item.itemCode} | SKU: ${item.sku}\n` +
        `   • Talla: *EUR ${item.sizeEur}* (US ${item.sizeUs}) | Cant: ${item.qty} | Subtotal: *${sym}${
          item.price * item.qty
        } ${cur}*`
    );

    const shippingSuffix =
      shippingInfo.cost > 0 ? ` (+${sym}${shippingInfo.cost} ${cur})` : "";

    const messageParts = [
      `*${STORE.brand.fullName} — ORDEN DE ARCHIVO*`,
      `${STORE.brand.location} // 100% Verified`,
      STORE.checkout.messageHeader ? `\n${STORE.checkout.messageHeader}` : null,
      `────────────────────────────────`,
      ...itemLines,
      `────────────────────────────────`,
      `• *Pares solicitados:* ${totalPairs}`,
      `• *Modalidad de entrega:* ${shippingInfo.label}${shippingSuffix}`,
      customerNote ? `• *Cliente / Destino:* ${customerNote}` : null,
      `• *TOTAL VERIFICADO:* *${sym}${grandTotal} ${cur}*`,
      `────────────────────────────────`,
      `Hola equipo ${STORE.brand.name}, deseo confirmar disponibilidad inmediata y coordinar el pago de mi pedido.`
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
          <label class="flex items-start gap-2.5 p-2.5 border ${
            isFirst ? "border-carbon bg-studio" : "border-tech hover:border-carbon bg-gallery"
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
              <strong class="block font-mono text-[11px] uppercase text-carbon">${opt.label}</strong>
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
            lbl.classList.toggle("border-carbon", checked);
            lbl.classList.toggle("bg-studio", checked);
            lbl.classList.toggle("border-tech", !checked);
            lbl.classList.toggle("bg-gallery", !checked);
          });
          renderCartUI(false);
        });
      });
    }
  }

  /* ========================================================================
     10. NAVEGACIÓN MÓVIL & TECLA ESCAPE GLOBAL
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
  }

  /* ========================================================================
     ARRANQUE DE LA APLICACIÓN (PLANTILLA SAAS MARCA BLANCA)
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
