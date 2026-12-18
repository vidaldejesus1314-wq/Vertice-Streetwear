/* ==========================================================================
   VÉRTICE SAAS MARCA BLANCA STUDIO — 6-TAB NO-CODE BUILDER (admin.js)
   Control Total: Identidad & Paleta Dual • Layout & Orden de Secciones •
   Multimedia • Widgets • Animaciones con Playground • Catálogo Inteligente
   ========================================================================== */

(function () {
  "use strict";

  const SAAS_STORAGE_KEY = "VERTICE_SAAS_CONFIG";
  const DEFAULT_SAMPLE_SHEET_URL =
    (window.STORE_CONFIG &&
      window.STORE_CONFIG.catalog &&
      window.STORE_CONFIG.catalog.sampleGoogleSheetCsvUrl) ||
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRY-2OjC98pBpCHggTND3MV_NcDdTFQfJS8rXVne0wPySClHJ2s8QdA5eDNRWYjT77LOACopyJ2fQwL/pub?output=csv";

  const THEME_PRESETS = {
    gallery: {
      bgMain: "#F6F7F9",
      bgSection: "#FFFFFF",
      bgCard: "#FFFFFF",
      borderTech: "#E2E5EC",
      textMain: "#0F1115",
      textMuted: "#5E6573",
      bgDark: "#0A0A0C"
    },
    architectural: {
      bgMain: "#E9E9E7",
      bgSection: "#E1E1DE",
      bgCard: "#F4F4F2",
      borderTech: "#C8C8C3",
      textMain: "#111111",
      textMuted: "#52525B",
      bgDark: "#0A0A0A"
    },
    obsidian: {
      bgMain: "#0D0E12",
      bgSection: "#13151C",
      bgCard: "#181B24",
      borderTech: "#2A2F3D",
      textMain: "#F8FAFC",
      textMuted: "#94A3B8",
      bgDark: "#07080A"
    },
    cream: {
      bgMain: "#F5F0E6",
      bgSection: "#FCF9F2",
      bgCard: "#FFFFFF",
      borderTech: "#E2D9C8",
      textMain: "#1C1917",
      textMuted: "#6B635B",
      bgDark: "#141210"
    }
  };

  const SECTION_LABELS = {
    bento: { title: "Bento Grid de Categorías", desc: "Bloques clicables de Calzado, Ropa, Accesorios y Drops" },
    catalog: { title: "Catálogo Principal", desc: "Grilla completa con filtros, tallas y swatches" },
    outfit: { title: "Completa el Outfit (Shop the Look)", desc: "Foto editorial con pines (+) interactivos" },
    visor: { title: "Visor Especializado 360°", desc: "Escenario multi-ángulo de 4 vistas con hotspots" },
    drop: { title: "Drop de la Semana", desc: "Lanzamiento de alto contraste con cuenta regresiva" },
    vault: { title: "Bóveda, Lookbook & Envíos", desc: "Mosaico de garantías, video urbano y logística" }
  };

  const FIT_OPTIONS_BY_TYPE = {
    Calzado: ["True to Size", "Horma Amplia", "Horma Ajustada"],
    Ropa: ["Oversize", "Boxy Fit", "Regular", "Relaxed"],
    Accesorios: ["Ajustable", "Ajuste Universal", "Talla Estándar"]
  };

  const SIZE_CHIPS_BY_TYPE = {
    Calzado: ["38", "39", "40", "41", "42", "43", "44"],
    Ropa: ["XS", "S", "M", "L", "XL", "XXL"],
    Accesorios: ["Talla Única", "S/M", "L/XL"]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function darkenHexColor(hexValue, factor = 0.14) {
    if (!hexValue || typeof hexValue !== "string") return "#E03D00";
    const clean = hexValue.trim().replace(/^#/, "");
    let full = clean.length === 3 ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2] : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return hexValue;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (lum < 0.12) {
      return `#${[Math.min(255, r + 40), Math.min(255, g + 40), Math.min(255, b + 40)]
        .map((v) => v.toString(16).padStart(2, "0"))
        .join("")}`;
    }
    return `#${[
      Math.max(0, Math.round(r * (1 - factor))),
      Math.max(0, Math.round(g * (1 - factor))),
      Math.max(0, Math.round(b * (1 - factor)))
    ]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")}`;
  }

  function getHexLuminance(hex) {
    const clean = String(hex || "#FFFFFF").replace(/^#/, "");
    if (clean.length !== 6) return 1;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  function sanitizeProductForStudio(item, idx) {
    const padded = String(idx + 1).padStart(3, "0");
    let category = String(item.category || "Calzado").trim();
    const lowerCat = category.toLowerCase();
    if (
      ["terrace & low-profile", "court & high-top", "techwear & y2k", "skate & chunky", "zapatos", "sneakers"].includes(
        lowerCat
      )
    ) {
      category = "Calzado";
    } else if (lowerCat === "ropa" || lowerCat === "streetwear") {
      category = "Ropa";
    } else if (lowerCat === "accesorios" || lowerCat === "accesorio") {
      category = "Accesorios";
    }

    let sizes = [];
    if (Array.isArray(item.sizes)) {
      sizes = item.sizes.map((s) => String(s).trim()).filter(Boolean);
    } else if (item.sizes) {
      sizes = String(item.sizes)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (sizes.length === 0) {
      sizes =
        category === "Ropa"
          ? ["S", "M", "L", "XL"]
          : category === "Accesorios"
          ? ["Talla Única"]
          : ["38", "39", "40", "41", "42", "43", "44"];
    }

    const colors =
      Array.isArray(item.colors) && item.colors.length > 0
        ? item.colors.map((c) => ({ name: c.name || "Color", hex: c.hex || "#111111" }))
        : [{ name: item.colorway || "Original", hex: "#111111" }];

    return {
      id: item.id !== undefined && item.id !== "" ? item.id : Date.now() + idx,
      itemCode: item.itemCode || `#${padded}`,
      name: String(item.name || `Producto #${padded}`).trim(),
      brand: String(item.brand || "Vértice").trim(),
      category,
      fit:
        item.fit ||
        (category === "Calzado" ? "True to Size" : category === "Ropa" ? "Oversize" : "Ajustable"),
      colorway: String(item.colorway || "Original").trim(),
      price: Number(item.price) || 0,
      sizes,
      colors,
      image: String(item.image || "Fotos/shoe-01.jpg").trim(),
      imageHover: String(item.imageHover || "").trim(),
      sku: String(item.sku || `SKU-${padded}`).trim(),
      description: String(item.description || "").trim(),
      isNewDrop: Boolean(item.isNewDrop),
      active:
        item.active === undefined
          ? true
          : item.active === true || String(item.active).trim().toUpperCase() === "TRUE"
    };
  }

  function buildInitialStudioState() {
    const base = window.STORE_CONFIG ? deepClone(window.STORE_CONFIG) : {};
    const fallbackProducts = Array.isArray(window.CATALOG_PRODUCTS)
      ? window.CATALOG_PRODUCTS.map(sanitizeProductForStudio)
      : [];

    let saved = null;
    try {
      const raw = localStorage.getItem(SAAS_STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {}

    const merge = (def, a, b) => Object.assign({}, def, a || {}, b || {});

    const cfg = {
      brand: merge(
        {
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
        base.brand,
        saved && saved.brand
      ),
      theme: merge(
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
          accentHover: "#E03D00",
          fontPreset: "streetwear"
        },
        base.theme,
        saved && saved.theme
      ),
      layout: merge(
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
        base.layout,
        saved && saved.layout
      ),
      checkout: merge(
        {
          whatsappNumber: "584120000000",
          currency: "USD",
          currencySymbol: "$",
          deliveryOptions: [
            { id: "local", label: "Delivery Express Local", detail: "Entrega rápida el mismo día • Gratis", cost: 0 },
            { id: "national", label: "Envío Nacional Asegurado (Zoom / MRW)", detail: "Doble protección a todo el país", cost: 0 }
          ],
          messageHeader: "¡Hola! Quiero confirmar disponibilidad para el siguiente pedido:"
        },
        base.checkout,
        saved && saved.checkout
      ),
      features: merge(
        {
          enablePreloader: true,
          enableCustomCursor: false,
          enableBlueprintOverlay: true,
          enableSpecializedViewer: true,
          enableWeeklyDrop: true,
          enableVaultSection: true
        },
        base.features,
        saved && saved.features
      ),
      media: merge(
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
        base.media,
        saved && saved.media
      ),
      widgets: {
        ticker: merge(
          {
            enabled: true,
            text: "ENVÍOS SEGUROS A TODO EL PAÍS • NUEVOS DROPS DE CALZADO Y STREETWEAR CADA VIERNES • ATENCIÓN INMEDIATA POR WHATSAPP"
          },
          base.widgets && base.widgets.ticker,
          saved && saved.widgets && saved.widgets.ticker
        ),
        rotatingSeal: merge(
          {
            enabled: true,
            text: "VÉRTICE STUDIO • 100% VERIFIED • CALZADO & STREETWEAR •",
            placement: "both"
          },
          base.widgets && base.widgets.rotatingSeal,
          saved && saved.widgets && saved.widgets.rotatingSeal
        ),
        techGrid: merge(
          { enabled: true, opacity: 0.04 },
          base.widgets && base.widgets.techGrid,
          saved && saved.widgets && saved.widgets.techGrid
        ),
        marquee: merge(
          {
            enabled: true,
            text: "CALZADO (38–44 EUR) • STREETWEAR (XS–XXL) • ACCESORIOS • NIKE • AIR JORDAN • ADIDAS ORIGINALS • NEW BALANCE • VÉRTICE ESSENTIALS"
          },
          base.widgets && base.widgets.marquee,
          saved && saved.widgets && saved.widgets.marquee
        ),
        floatingWhatsapp: merge(
          {
            enabled: true,
            position: "right",
            welcomeMessage: "¡Hola! Vi su tienda online y quisiera atención personalizada."
          },
          base.widgets && base.widgets.floatingWhatsapp,
          saved && saved.widgets && saved.widgets.floatingWhatsapp
        )
      },
      animations: merge(
        {
          cardHover: "tilt-3d",
          buttonStyle: "fill-sweep",
          scrollReveal: "slide-up",
          preloader: "minimal-bar",
          customCursor: "native"
        },
        base.animations,
        saved && saved.animations
      ),
      outfit: merge(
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
        base.outfit,
        saved && saved.outfit
      ),
      catalog: merge(
        {
          source: "local",
          googleSheetCsvUrl: "",
          sampleGoogleSheetCsvUrl: DEFAULT_SAMPLE_SHEET_URL,
          products: null
        },
        base.catalog,
        saved && saved.catalog
      )
    };

    cfg.layout.sectionsEnabled = merge(
      { ticker: true, bento: true, visor: true, catalog: true, drop: true, outfit: true, vault: true },
      base.layout && base.layout.sectionsEnabled,
      saved && saved.layout && saved.layout.sectionsEnabled
    );

    // Garantizar que las 6 secciones reordenables estén presentes
    const allSecs = ["bento", "catalog", "outfit", "visor", "drop", "vault"];
    const validOrder = (cfg.layout.sectionOrder || []).filter((s) => allSecs.includes(s));
    allSecs.forEach((s) => {
      if (!validOrder.includes(s)) validOrder.push(s);
    });
    cfg.layout.sectionOrder = validOrder;

    cfg.media.bento = merge(
      {
        calzadoImg: "Fotos/shoe-20.jpg",
        ropaImg: "Fotos/lookbook-urban.jpg",
        accesoriosImg: "Fotos/packaging-delivery.jpg",
        dropsImg: "Fotos/drop-banner-jordan.jpg"
      },
      base.media && base.media.bento,
      saved && saved.media && saved.media.bento
    );

    if (!Array.isArray(cfg.media.visorFrames) || cfg.media.visorFrames.length < 4) {
      cfg.media.visorFrames = [
        "Fotos/visor-01-side.jpg",
        "Fotos/visor-02-front.jpg",
        "Fotos/visor-03-rear.jpg",
        "Fotos/visor-04-top.jpg"
      ];
    }

    cfg.theme.accentPrimary = cfg.theme.accentPrimary || cfg.theme.accent || "#FF4500";
    cfg.theme.accent = cfg.theme.accentPrimary;

    cfg.catalog.products =
      Array.isArray(cfg.catalog.products) && cfg.catalog.products.length > 0
        ? cfg.catalog.products.map(sanitizeProductForStudio)
        : fallbackProducts;

    return cfg;
  }

  const studio = {
    activeTab: "identity",
    productSearch: "",
    productCatFilter: "Todas",
    modalSwatches: [],
    config: buildInitialStudioState()
  };

  /* ========================================================================
     UTILIDADES, SUBIDA DE IMÁGENES BASE64 Y PERSISTENCIA
     ======================================================================== */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  let toastTimer = null;
  function showStudioToast(msg) {
    const toast = document.getElementById("admin-toast");
    const txt = document.getElementById("admin-toast-msg");
    if (!toast || !txt) return;
    txt.textContent = msg;
    toast.classList.remove("opacity-0", "translate-y-2");
    toast.classList.add("opacity-100", "translate-y-0");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("opacity-0", "translate-y-2");
      toast.classList.remove("opacity-100", "translate-y-0");
    }, 2500);
  }

  function fileToOptimizedDataUrl(file, maxSide = 680, quality = 0.84) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("Sin archivo"));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Error lectura"));
      reader.onload = () => {
        const rawUrl = reader.result;
        if (file.type === "image/svg+xml" || file.size < 110 * 1024) {
          resolve(rawUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(rawUrl);
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) {
              h = Math.round((h * maxSide) / w);
              w = maxSide;
            } else {
              w = Math.round((w * maxSide) / h);
              h = maxSide;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", quality));
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function syncLegacyFeatureFlags() {
    const cfg = studio.config;
    cfg.brand.fullName = [cfg.brand.name, cfg.brand.subtitle].filter(Boolean).join(" ").trim();
    cfg.theme.accent = cfg.theme.accentPrimary;
    cfg.theme.accentHover = darkenHexColor(cfg.theme.accentPrimary);

    cfg.features.enableSpecializedViewer = cfg.layout.sectionsEnabled.visor !== false;
    cfg.features.enableWeeklyDrop = cfg.layout.sectionsEnabled.drop !== false;
    cfg.features.enableVaultSection = cfg.layout.sectionsEnabled.vault !== false;
    cfg.features.enablePreloader = cfg.animations.preloader !== "disabled";
    cfg.features.enableCustomCursor = cfg.animations.customCursor !== "native";
  }

  function saveToLocalStorage(silent = true) {
    syncLegacyFeatureFlags();
    try {
      localStorage.setItem(SAAS_STORAGE_KEY, JSON.stringify(studio.config));
      if (!silent) showStudioToast("Configuración guardada en tiempo real.");
      return true;
    } catch (err) {
      console.error("[Studio] Quota error:", err);
      showStudioToast("Imagen muy pesada para almacenamiento local. Usa URL o imagen más liviana.");
      return false;
    }
  }

  /* ========================================================================
     NAVEGACIÓN DE LAS 6 PESTAÑAS DEL STUDIO
     ======================================================================== */
  const TAB_TITLES = {
    identity: ["1. Identidad & Temas", "Configura marca, moneda, paleta dual, presets de tema y tipografía editorial."],
    layout: ["2. Estructura y Layout", "Elige estilo de navbar, radio de esquinas, columnas, tarjetas y orden de secciones."],
    media: ["3. Multimedia (Fotos y Videos)", "Personaliza videos/imágenes del Hero, Bento Grid, Visor 360°, Drop y pines de Outfit."],
    widgets: ["4. Elementos Gráficos & Widgets", "Controla el ticker superior, sello circular SVG, retícula, marquee y WhatsApp flotante."],
    animations: ["5. Animaciones, Hovers & Preloader", "Prueba en vivo efectos hover, estilos de botón CTA, reveals, preloader y cursor."],
    catalog: ["6. Catálogo Inteligente + Google Sheets", "Gestiona zapatos, ropa y accesorios con fit, swatches, 2ª foto hover o CSV en vivo."]
  };

  function switchStudioTab(tabKey) {
    studio.activeTab = tabKey;
    document.querySelectorAll("[data-studio-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.studioTab === tabKey);
    });

    Object.keys(TAB_TITLES).forEach((key) => {
      const panel = document.getElementById(`studio-panel-${key}`);
      if (panel) panel.classList.toggle("hidden", key !== tabKey);
    });

    const [title, sub] = TAB_TITLES[tabKey] || TAB_TITLES.identity;
    document.getElementById("topbar-tab-title").textContent = title;
    document.getElementById("topbar-tab-subtitle").textContent = sub;

    if (tabKey === "media") renderOutfitPinsEditor();
  }

  /* ========================================================================
     PESTAÑA 1: IDENTIDAD, PALETA DUAL, PRESETS Y VISTA PREVIA EN VIVO
     ======================================================================== */
  function updateAdminBrandVars() {
    const p = studio.config.theme.accentPrimary || "#FF4500";
    const s = studio.config.theme.accentSecondary || "#2563EB";
    document.documentElement.style.setProperty("--admin-primary", p);
    document.documentElement.style.setProperty("--admin-secondary", s);
  }

  function renderIdentityLivePreview() {
    updateAdminBrandVars();
    const b = studio.config.brand;
    const t = studio.config.theme;
    const l = studio.config.layout;
    const c = studio.config.checkout;

    const stage = document.getElementById("live-preview-stage");
    const navBox = document.getElementById("prev-navbar-box");
    const cardBox = document.getElementById("prev-card-box");
    const ctaBtn = document.getElementById("prev-cta-btn");
    const bagPill = document.getElementById("prev-bag-pill");
    const fitPill = document.getElementById("prev-fit-pill");
    const priceEl = document.getElementById("prev-price");
    const curEl = document.getElementById("prev-currency");
    const heroHeading = document.getElementById("prev-hero-heading");

    if (!stage) return;

    const radius = Number(l.borderRadius ?? 16);
    stage.style.backgroundColor = t.bgMain;
    stage.style.borderColor = t.borderTech;
    stage.style.color = t.textMain;

    const fontMap = {
      apple: "'Inter', sans-serif",
      streetwear: "'Space Grotesk', sans-serif",
      luxury: "'Playfair Display', serif",
      urban: "'Syne', sans-serif"
    };
    if (heroHeading) heroHeading.style.fontFamily = fontMap[t.fontPreset] || fontMap.streetwear;

    if (navBox) {
      navBox.style.backgroundColor = l.navbarStyle === "minimal" ? "transparent" : t.bgSection;
      navBox.style.borderColor = l.navbarStyle === "minimal" ? "transparent" : t.borderTech;
      navBox.style.borderRadius = l.navbarStyle === "capsule" ? "9999px" : l.navbarStyle === "full" ? "0px" : `${radius}px`;
    }

    if (cardBox) {
      cardBox.style.backgroundColor = t.bgCard;
      cardBox.style.borderColor = l.cardStyle === "floating" ? "transparent" : t.borderTech;
      cardBox.style.borderRadius = `${radius}px`;
      cardBox.style.boxShadow = l.cardStyle === "floating" ? "0 14px 30px -12px rgba(0,0,0,0.18)" : "none";
    }

    const grad = `linear-gradient(135deg, ${t.accentPrimary}, ${t.accentSecondary})`;
    if (bagPill) bagPill.style.background = grad;
    if (ctaBtn) {
      ctaBtn.style.backgroundColor = t.accentPrimary;
      ctaBtn.style.borderRadius = radius === 0 ? "0px" : radius >= 20 ? "9999px" : `${radius}px`;
    }
    if (fitPill) {
      fitPill.style.color = t.accentSecondary;
      fitPill.style.border = `1px solid ${t.accentSecondary}`;
    }
    if (priceEl) {
      priceEl.style.color = t.accentPrimary;
      priceEl.textContent = `${c.currencySymbol}78`;
    }
    if (curEl) curEl.textContent = c.currency;

    const nameVal = b.name || "MI TIENDA";
    const subVal = b.subtitle ? (b.subtitle.endsWith(".") ? b.subtitle : `${b.subtitle}.`) : "";
    document.getElementById("prev-brand-name").textContent = nameVal;
    document.getElementById("prev-hero-name").textContent = nameVal;
    const subEl = document.getElementById("prev-hero-sub");
    subEl.textContent = ` ${subVal}`;
    subEl.style.color = t.accentPrimary;

    document.getElementById("prev-tagline").textContent = b.tagline || "NUEVA COLECCIÓN";
    document.getElementById("prev-hero-desc").textContent = b.heroDescription || "";

    const logoImg = document.getElementById("prev-logo-img");
    const logoBadge = document.getElementById("prev-logo-badge");
    if (b.logoUrl && b.logoUrl.trim()) {
      logoImg.src = b.logoUrl.trim();
      logoImg.classList.remove("hidden");
      logoBadge.classList.add("hidden");
    } else {
      logoImg.classList.add("hidden");
      logoBadge.classList.remove("hidden");
      logoBadge.style.background = grad;
      logoBadge.textContent = nameVal.trim().charAt(0).toUpperCase() || "V";
    }
  }

  function hydrateTab1() {
    const b = studio.config.brand;
    const t = studio.config.theme;
    const c = studio.config.checkout;

    document.getElementById("inp-brand-name").value = b.name || "";
    document.getElementById("inp-brand-subtitle").value = b.subtitle || "";
    document.getElementById("inp-brand-tagline").value = b.tagline || "";
    document.getElementById("inp-hero-desc").value = b.heroDescription || "";
    document.getElementById("inp-whatsapp").value = c.whatsappNumber || "";
    document.getElementById("inp-instagram").value = b.instagram || "";
    document.getElementById("inp-location").value = b.location || "";
    document.getElementById("inp-logo-url").value = b.logoUrl || "";
    document.getElementById("inp-favicon-url").value = b.faviconUrl || "";

    const curSelect = document.getElementById("inp-currency-select");
    const curVal = `${c.currency}|${c.currencySymbol}`;
    if ([...curSelect.options].some((o) => o.value === curVal)) {
      curSelect.value = curVal;
    }

    document.getElementById("inp-primary-picker").value = t.accentPrimary;
    document.getElementById("inp-primary-hex").value = t.accentPrimary;
    document.getElementById("inp-secondary-picker").value = t.accentSecondary;
    document.getElementById("inp-secondary-hex").value = t.accentSecondary;

    document.getElementById("inp-bg-main-picker").value = t.bgMain;
    document.getElementById("lbl-bg-main-hex").textContent = t.bgMain.toUpperCase();
    document.getElementById("inp-bg-card-picker").value = t.bgCard;
    document.getElementById("lbl-bg-card-hex").textContent = t.bgCard.toUpperCase();

    document.querySelectorAll("[data-theme-preset]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.themePreset === t.preset);
    });
    document.querySelectorAll("[data-font-preset]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.fontPreset === t.fontPreset);
    });

    renderIdentityLivePreview();
  }

  function bindTab1Events() {
    const bindTxt = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        fn(el.value);
        saveToLocalStorage(true);
        renderIdentityLivePreview();
      });
    };

    bindTxt("inp-brand-name", (v) => (studio.config.brand.name = v.trim()));
    bindTxt("inp-brand-subtitle", (v) => (studio.config.brand.subtitle = v.trim()));
    bindTxt("inp-brand-tagline", (v) => (studio.config.brand.tagline = v.trim()));
    bindTxt("inp-hero-desc", (v) => (studio.config.brand.heroDescription = v.trim()));
    bindTxt("inp-whatsapp", (v) => (studio.config.checkout.whatsappNumber = v.replace(/[^0-9]/g, "")));
    bindTxt("inp-instagram", (v) => (studio.config.brand.instagram = v.trim()));
    bindTxt("inp-location", (v) => (studio.config.brand.location = v.trim()));
    bindTxt("inp-logo-url", (v) => (studio.config.brand.logoUrl = v.trim()));
    bindTxt("inp-favicon-url", (v) => (studio.config.brand.faviconUrl = v.trim()));

    document.getElementById("inp-currency-select").addEventListener("change", (e) => {
      const [code, sym] = e.target.value.split("|");
      studio.config.checkout.currency = code;
      studio.config.checkout.currencySymbol = sym;
      saveToLocalStorage(true);
      renderIdentityLivePreview();
      renderProductsTable();
    });

    document.getElementById("inp-logo-file").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const url = await fileToOptimizedDataUrl(file, 360, 0.88);
      studio.config.brand.logoUrl = url;
      document.getElementById("inp-logo-url").value = url;
      saveToLocalStorage(true);
      renderIdentityLivePreview();
      showStudioToast("Logo cargado.");
    });

    document.getElementById("clear-logo-btn").addEventListener("click", () => {
      studio.config.brand.logoUrl = "";
      document.getElementById("inp-logo-url").value = "";
      saveToLocalStorage(true);
      renderIdentityLivePreview();
    });

    document.getElementById("inp-favicon-file").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const url = await fileToOptimizedDataUrl(file, 128, 0.9);
      studio.config.brand.faviconUrl = url;
      document.getElementById("inp-favicon-url").value = url;
      saveToLocalStorage(true);
      showStudioToast("Favicon personalizado cargado.");
    });

    const setPrimary = (hex) => {
      const clean = hex.toUpperCase();
      studio.config.theme.accentPrimary = clean;
      document.getElementById("inp-primary-picker").value = clean;
      document.getElementById("inp-primary-hex").value = clean;
      saveToLocalStorage(true);
      renderIdentityLivePreview();
    };

    const setSecondary = (hex) => {
      const clean = hex.toUpperCase();
      studio.config.theme.accentSecondary = clean;
      document.getElementById("inp-secondary-picker").value = clean;
      document.getElementById("inp-secondary-hex").value = clean;
      saveToLocalStorage(true);
      renderIdentityLivePreview();
    };

    document.getElementById("inp-primary-picker").addEventListener("input", (e) => setPrimary(e.target.value));
    document.getElementById("inp-primary-hex").addEventListener("input", (e) => {
      const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
      if (/^#[0-9a-fA-F]{6}$/.test(v)) setPrimary(v);
    });
    document.querySelectorAll("[data-quick-primary]").forEach((btn) => {
      btn.addEventListener("click", () => setPrimary(btn.dataset.quickPrimary));
    });

    document.getElementById("inp-secondary-picker").addEventListener("input", (e) => setSecondary(e.target.value));
    document.getElementById("inp-secondary-hex").addEventListener("input", (e) => {
      const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
      if (/^#[0-9a-fA-F]{6}$/.test(v)) setSecondary(v);
    });
    document.querySelectorAll("[data-quick-secondary]").forEach((btn) => {
      btn.addEventListener("click", () => setSecondary(btn.dataset.quickSecondary));
    });

    // Presets de Tema
    document.querySelectorAll("[data-theme-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.themePreset;
        const presetVals = THEME_PRESETS[key];
        if (!presetVals) return;
        Object.assign(studio.config.theme, presetVals, { preset: key });
        hydrateTab1();
        saveToLocalStorage(true);
      });
    });

    // Pickers libres de Fondo y Tarjetas
    document.getElementById("inp-bg-main-picker").addEventListener("input", (e) => {
      const val = e.target.value.toUpperCase();
      studio.config.theme.bgMain = val;
      studio.config.theme.bgSection = val;
      studio.config.theme.preset = "custom";
      const isDark = getHexLuminance(val) < 0.32;
      studio.config.theme.textMain = isDark ? "#F8FAFC" : "#0F1115";
      studio.config.theme.textMuted = isDark ? "#94A3B8" : "#5E6573";
      studio.config.theme.borderTech = isDark ? "#2A2F3D" : "#E2E5EC";
      document.getElementById("lbl-bg-main-hex").textContent = val;
      document.querySelectorAll("[data-theme-preset]").forEach((b) => b.classList.remove("is-selected"));
      saveToLocalStorage(true);
      renderIdentityLivePreview();
    });

    document.getElementById("inp-bg-card-picker").addEventListener("input", (e) => {
      const val = e.target.value.toUpperCase();
      studio.config.theme.bgCard = val;
      studio.config.theme.preset = "custom";
      document.getElementById("lbl-bg-card-hex").textContent = val;
      document.querySelectorAll("[data-theme-preset]").forEach((b) => b.classList.remove("is-selected"));
      saveToLocalStorage(true);
      renderIdentityLivePreview();
    });

    // Tipografía
    document.querySelectorAll("[data-font-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studio.config.theme.fontPreset = btn.dataset.fontPreset;
        document.querySelectorAll("[data-font-preset]").forEach((b) => {
          b.classList.toggle("is-selected", b === btn);
        });
        saveToLocalStorage(true);
        renderIdentityLivePreview();
      });
    });
  }

  /* ========================================================================
     PESTAÑA 2: ESTRUCTURA, LAYOUT Y GESTOR DE SECCIONES (ORDEN ↑ / ↓)
     ======================================================================== */
  function renderSectionsOrderManager() {
    const listWrap = document.getElementById("sections-order-list");
    if (!listWrap) return;

    const order = studio.config.layout.sectionOrder;
    const enabled = studio.config.layout.sectionsEnabled;

    listWrap.innerHTML = order
      .map((secId, idx) => {
        const info = SECTION_LABELS[secId] || { title: secId, desc: "" };
        const isOn = enabled[secId] !== false;
        return `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="flex flex-col gap-0.5">
                <button
                  type="button"
                  data-sec-move="${secId}"
                  data-dir="-1"
                  ${idx === 0 ? "disabled" : ""}
                  class="w-6 h-5 rounded bg-white border border-slate-200 text-[10px] font-bold hover:border-slate-900 disabled:opacity-30"
                  title="Subir sección"
                >↑</button>
                <button
                  type="button"
                  data-sec-move="${secId}"
                  data-dir="1"
                  ${idx === order.length - 1 ? "disabled" : ""}
                  class="w-6 h-5 rounded bg-white border border-slate-200 text-[10px] font-bold hover:border-slate-900 disabled:opacity-30"
                  title="Bajar sección"
                >↓</button>
              </div>
              <div class="min-w-0">
                <span class="text-xs font-bold block truncate ${isOn ? "text-[#0F1115]" : "text-slate-400 line-through"}">
                  ${idx + 1}. ${info.title}
                </span>
                <span class="text-[11px] text-slate-500 block truncate">${info.desc}</span>
              </div>
            </div>

            <label class="relative inline-block w-11 h-6 shrink-0 cursor-pointer">
              <input type="checkbox" data-sec-toggle="${secId}" class="toggle-checkbox sr-only" ${isOn ? "checked" : ""} />
              <span class="toggle-track block w-11 h-6 rounded-full bg-slate-200 p-0.5 transition-colors">
                <span class="toggle-thumb block w-5 h-5 rounded-full bg-white shadow-xs transition-transform"></span>
              </span>
            </label>
          </div>
        `;
      })
      .join("");

    listWrap.querySelectorAll("[data-sec-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const secId = btn.dataset.secMove;
        const dir = Number(btn.dataset.dir);
        const idx = order.indexOf(secId);
        const nextIdx = idx + dir;
        if (idx < 0 || nextIdx < 0 || nextIdx >= order.length) return;
        const temp = order[idx];
        order[idx] = order[nextIdx];
        order[nextIdx] = temp;
        saveToLocalStorage(true);
        renderSectionsOrderManager();
      });
    });

    listWrap.querySelectorAll("[data-sec-toggle]").forEach((chk) => {
      chk.addEventListener("change", () => {
        enabled[chk.dataset.secToggle] = chk.checked;
        saveToLocalStorage(true);
        renderSectionsOrderManager();
      });
    });
  }

  function hydrateAndBindTab2() {
    const l = studio.config.layout;

    const refreshTab2Selections = () => {
      document.querySelectorAll("[data-navbar-choice]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.navbarChoice === l.navbarStyle);
      });
      document.querySelectorAll("[data-radius-preset]").forEach((b) => {
        b.classList.toggle("is-selected", Number(b.dataset.radiusPreset) === Number(l.borderRadius));
      });
      document.querySelectorAll("[data-cols-choice]").forEach((b) => {
        b.classList.toggle("is-selected", Number(b.dataset.colsChoice) === Number(l.catalogColumns));
      });
      document.querySelectorAll("[data-cardstyle-choice]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.cardstyleChoice === l.cardStyle);
      });
      document.getElementById("inp-radius-slider").value = l.borderRadius;
      document.getElementById("lbl-radius-val").textContent = `${l.borderRadius}px`;
      document.getElementById("sw-sec-ticker").checked = l.sectionsEnabled.ticker !== false;
    };

    refreshTab2Selections();
    renderSectionsOrderManager();

    document.querySelectorAll("[data-navbar-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        l.navbarStyle = btn.dataset.navbarChoice;
        refreshTab2Selections();
        renderIdentityLivePreview();
        saveToLocalStorage(true);
      });
    });

    document.querySelectorAll("[data-radius-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        l.borderRadius = Number(btn.dataset.radiusPreset);
        refreshTab2Selections();
        renderIdentityLivePreview();
        saveToLocalStorage(true);
      });
    });

    document.getElementById("inp-radius-slider").addEventListener("input", (e) => {
      l.borderRadius = Number(e.target.value);
      refreshTab2Selections();
      renderIdentityLivePreview();
      saveToLocalStorage(true);
    });

    document.querySelectorAll("[data-cols-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        l.catalogColumns = Number(btn.dataset.colsChoice);
        refreshTab2Selections();
        saveToLocalStorage(true);
      });
    });

    document.querySelectorAll("[data-cardstyle-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        l.cardStyle = btn.dataset.cardstyleChoice;
        refreshTab2Selections();
        renderIdentityLivePreview();
        saveToLocalStorage(true);
      });
    });

    document.getElementById("sw-sec-ticker").addEventListener("change", (e) => {
      l.sectionsEnabled.ticker = e.target.checked;
      studio.config.widgets.ticker.enabled = e.target.checked;
      document.getElementById("sw-widget-ticker").checked = e.target.checked;
      saveToLocalStorage(true);
    });
  }

  /* ========================================================================
     PESTAÑA 3: MULTIMEDIA & EDITOR DE PINES DE "COMPLETA EL OUTFIT"
     ======================================================================== */
  function renderOutfitPinsEditor() {
    const container = document.getElementById("admin-outfit-pins-editor");
    if (!container) return;

    const prods = studio.config.catalog.products || [];
    const pins = studio.config.outfit.hotspots || [];

    container.innerHTML = pins
      .map((pin, idx) => {
        const opts = prods
          .map(
            (p) =>
              `<option value="${p.id}" ${String(p.id) === String(pin.productId) ? "selected" : ""}>${p.itemCode} — ${p.name} ($${p.price})</option>`
          )
          .join("");

        return `
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
            <input
              type="text"
              data-pin-label="${idx}"
              value="${pin.label || ""}"
              placeholder="Etiqueta"
              class="sm:col-span-3 h-8 px-2.5 rounded-lg bg-white border border-slate-200 font-semibold"
            />
            <select
              data-pin-prod="${idx}"
              class="sm:col-span-5 h-8 px-2 rounded-lg bg-white border border-slate-200 text-[11px]"
            >
              ${opts}
            </select>
            <div class="sm:col-span-4 flex items-center gap-1.5 font-mono text-[11px]">
              <span>X%</span>
              <input type="number" min="5" max="95" data-pin-x="${idx}" value="${pin.x}" class="w-14 h-8 px-1.5 rounded-lg bg-white border border-slate-200 text-center" />
              <span>Y%</span>
              <input type="number" min="5" max="95" data-pin-y="${idx}" value="${pin.y}" class="w-14 h-8 px-1.5 rounded-lg bg-white border border-slate-200 text-center" />
            </div>
          </div>
        `;
      })
      .join("");

    container.querySelectorAll("[data-pin-label]").forEach((inp) => {
      inp.addEventListener("input", () => {
        pins[Number(inp.dataset.pinLabel)].label = inp.value;
        saveToLocalStorage(true);
      });
    });
    container.querySelectorAll("[data-pin-prod]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const val = sel.value;
        pins[Number(sel.dataset.pinProd)].productId = Number(val) || val;
        saveToLocalStorage(true);
      });
    });
    container.querySelectorAll("[data-pin-x]").forEach((inp) => {
      inp.addEventListener("input", () => {
        pins[Number(inp.dataset.pinX)].x = Math.max(5, Math.min(95, Number(inp.value) || 50));
        saveToLocalStorage(true);
      });
    });
    container.querySelectorAll("[data-pin-y]").forEach((inp) => {
      inp.addEventListener("input", () => {
        pins[Number(inp.dataset.pinY)].y = Math.max(5, Math.min(95, Number(inp.value) || 50));
        saveToLocalStorage(true);
      });
    });
  }

  function hydrateAndBindTab3() {
    const m = studio.config.media;

    const refreshTypeToggles = () => {
      document.querySelectorAll("[data-hero-type]").forEach((b) => {
        const on = b.dataset.heroType === m.heroType;
        b.className = `px-3.5 py-1.5 rounded-lg ${on ? "bg-[#0F1115] text-white" : "text-slate-600"}`;
      });
      document.querySelectorAll("[data-drop-type]").forEach((b) => {
        const on = b.dataset.dropType === m.dropType;
        b.className = `px-3.5 py-1.5 rounded-lg ${on ? "bg-[#0F1115] text-white" : "text-slate-600"}`;
      });
    };

    refreshTypeToggles();

    document.querySelectorAll("[data-hero-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        m.heroType = btn.dataset.heroType;
        refreshTypeToggles();
        saveToLocalStorage(true);
      });
    });

    document.querySelectorAll("[data-drop-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        m.dropType = btn.dataset.dropType;
        refreshTypeToggles();
        saveToLocalStorage(true);
      });
    });

    const bindMediaField = (id, getter, setter) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = getter() || "";
      el.addEventListener("input", () => {
        setter(el.value.trim());
        saveToLocalStorage(true);
      });
    };

    bindMediaField("inp-media-hero-video", () => m.heroVideo, (v) => (m.heroVideo = v));
    bindMediaField("inp-media-hero-image", () => m.heroImage, (v) => {
      m.heroImage = v;
      m.heroPoster = v;
    });
    bindMediaField("inp-media-drop-video", () => m.dropVideo, (v) => (m.dropVideo = v));
    bindMediaField("inp-media-drop-poster", () => m.dropPoster, (v) => (m.dropPoster = v));

    bindMediaField("inp-bento-calzado", () => m.bento.calzadoImg, (v) => (m.bento.calzadoImg = v));
    bindMediaField("inp-bento-ropa", () => m.bento.ropaImg, (v) => (m.bento.ropaImg = v));
    bindMediaField("inp-bento-accesorios", () => m.bento.accesoriosImg, (v) => (m.bento.accesoriosImg = v));
    bindMediaField("inp-bento-drops", () => m.bento.dropsImg, (v) => (m.bento.dropsImg = v));

    [0, 1, 2, 3].forEach((idx) => {
      bindMediaField(
        `inp-visor-${idx}`,
        () => m.visorFrames[idx],
        (v) => {
          m.visorFrames[idx] = v;
        }
      );
    });

    bindMediaField("inp-outfit-image", () => m.outfitImage, (v) => (m.outfitImage = v));

    // Subidores universales Base64 para campos multimedia
    document.querySelectorAll(".media-file-uploader").forEach((fileInp) => {
      fileInp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const targetId = fileInp.dataset.uploadTarget;
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;
        const dataUrl = await fileToOptimizedDataUrl(file, 720, 0.82);
        targetEl.value = dataUrl;
        targetEl.dispatchEvent(new Event("input"));
        showStudioToast("Imagen multimedia cargada.");
      });
    });

    renderOutfitPinsEditor();
  }

  /* ========================================================================
     PESTAÑA 4: ELEMENTOS GRÁFICOS & WIDGETS
     ======================================================================== */
  function hydrateAndBindTab4() {
    const w = studio.config.widgets;
    const f = studio.config.features;

    const swTicker = document.getElementById("sw-widget-ticker");
    const inpTicker = document.getElementById("inp-widget-ticker-text");
    swTicker.checked = w.ticker.enabled !== false;
    inpTicker.value = w.ticker.text || "";

    swTicker.addEventListener("change", () => {
      w.ticker.enabled = swTicker.checked;
      studio.config.layout.sectionsEnabled.ticker = swTicker.checked;
      document.getElementById("sw-sec-ticker").checked = swTicker.checked;
      saveToLocalStorage(true);
    });
    inpTicker.addEventListener("input", () => {
      w.ticker.text = inpTicker.value;
      saveToLocalStorage(true);
    });

    const swMarquee = document.getElementById("sw-widget-marquee");
    const inpMarquee = document.getElementById("inp-widget-marquee-text");
    swMarquee.checked = w.marquee.enabled !== false;
    inpMarquee.value = w.marquee.text || "";
    swMarquee.addEventListener("change", () => {
      w.marquee.enabled = swMarquee.checked;
      saveToLocalStorage(true);
    });
    inpMarquee.addEventListener("input", () => {
      w.marquee.text = inpMarquee.value;
      saveToLocalStorage(true);
    });

    const swGrid = document.getElementById("sw-widget-grid");
    const inpGridOp = document.getElementById("inp-widget-grid-opacity");
    const lblGridOp = document.getElementById("lbl-grid-opacity");
    swGrid.checked = w.techGrid.enabled !== false;
    inpGridOp.value = w.techGrid.opacity || 0.04;
    lblGridOp.textContent = `${Math.round((w.techGrid.opacity || 0.04) * 100)}%`;

    swGrid.addEventListener("change", () => {
      w.techGrid.enabled = swGrid.checked;
      saveToLocalStorage(true);
    });
    inpGridOp.addEventListener("input", () => {
      w.techGrid.opacity = Number(inpGridOp.value);
      lblGridOp.textContent = `${Math.round(w.techGrid.opacity * 100)}%`;
      saveToLocalStorage(true);
    });

    const swSeal = document.getElementById("sw-widget-seal");
    const inpSealTxt = document.getElementById("inp-widget-seal-text");
    const selSealPlace = document.getElementById("inp-widget-seal-place");
    swSeal.checked = w.rotatingSeal.enabled !== false;
    inpSealTxt.value = w.rotatingSeal.text || "";
    selSealPlace.value = w.rotatingSeal.placement || "both";

    swSeal.addEventListener("change", () => {
      w.rotatingSeal.enabled = swSeal.checked;
      saveToLocalStorage(true);
    });
    inpSealTxt.addEventListener("input", () => {
      w.rotatingSeal.text = inpSealTxt.value;
      saveToLocalStorage(true);
    });
    selSealPlace.addEventListener("change", () => {
      w.rotatingSeal.placement = selSealPlace.value;
      saveToLocalStorage(true);
    });

    const swWa = document.getElementById("sw-widget-wa");
    const selWaPos = document.getElementById("inp-widget-wa-pos");
    const inpWaMsg = document.getElementById("inp-widget-wa-msg");
    swWa.checked = w.floatingWhatsapp.enabled !== false;
    selWaPos.value = w.floatingWhatsapp.position || "right";
    inpWaMsg.value = w.floatingWhatsapp.welcomeMessage || "";

    swWa.addEventListener("change", () => {
      w.floatingWhatsapp.enabled = swWa.checked;
      saveToLocalStorage(true);
    });
    selWaPos.addEventListener("change", () => {
      w.floatingWhatsapp.position = selWaPos.value;
      saveToLocalStorage(true);
    });
    inpWaMsg.addEventListener("input", () => {
      w.floatingWhatsapp.welcomeMessage = inpWaMsg.value;
      saveToLocalStorage(true);
    });

    const swBp = document.getElementById("sw-blueprint-overlay");
    swBp.checked = f.enableBlueprintOverlay !== false;
    swBp.addEventListener("change", () => {
      f.enableBlueprintOverlay = swBp.checked;
      saveToLocalStorage(true);
    });
  }

  /* ========================================================================
     PESTAÑA 5: ANIMACIONES, HOVERS Y MINI-PLAYGROUND INTERACTIVO
     ======================================================================== */
  function hydrateAndBindTab5() {
    const a = studio.config.animations;
    const pgCard = document.getElementById("pg-demo-card");
    const pgBtn = document.getElementById("pg-demo-btn");
    const pgSummary = document.getElementById("pg-status-summary");

    function syncAnimUI() {
      document.querySelectorAll("[data-anim-hover]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.animHover === a.cardHover);
      });
      document.querySelectorAll("[data-anim-btn]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.animBtn === a.buttonStyle);
      });
      document.querySelectorAll("[data-anim-reveal]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.animReveal === a.scrollReveal);
      });
      document.querySelectorAll("[data-anim-preloader]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.animPreloader === a.preloader);
      });
      document.querySelectorAll("[data-anim-cursor]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.animCursor === a.customCursor);
      });

      if (pgCard) {
        pgCard.dataset.hover = a.cardHover;
        pgCard.style.transform = "";
      }
      if (pgBtn) {
        pgBtn.dataset.btn = a.buttonStyle;
        pgBtn.style.transform = "";
      }
      if (pgSummary) {
        pgSummary.textContent = `Hover: ${a.cardHover} • CTA: ${a.buttonStyle} • Preloader: ${a.preloader}`;
      }
    }

    syncAnimUI();

    const bindGroup = (attr, prop) => {
      document.querySelectorAll(`[${attr}]`).forEach((btn) => {
        btn.addEventListener("click", () => {
          a[prop] = btn.getAttribute(attr);
          syncAnimUI();
          saveToLocalStorage(true);
        });
      });
    };

    bindGroup("data-anim-hover", "cardHover");
    bindGroup("data-anim-btn", "buttonStyle");
    bindGroup("data-anim-reveal", "scrollReveal");
    bindGroup("data-anim-preloader", "preloader");
    bindGroup("data-anim-cursor", "customCursor");

    // Efecto 3D real y botón magnético dentro del Laboratorio Interactivo
    if (pgCard) {
      pgCard.addEventListener("mousemove", (e) => {
        if (a.cardHover !== "tilt-3d") return;
        const rect = pgCard.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pgCard.style.transform = `perspective(700px) rotateX(${(-ny * 7).toFixed(2)}deg) rotateY(${(nx * 8).toFixed(2)}deg)`;
      });
      pgCard.addEventListener("mouseleave", () => {
        pgCard.style.transform = "";
      });
    }

    if (pgBtn) {
      pgBtn.addEventListener("mousemove", (e) => {
        if (a.buttonStyle !== "magnetic") return;
        const rect = pgBtn.getBoundingClientRect();
        const rx = e.clientX - (rect.left + rect.width / 2);
        const ry = e.clientY - (rect.top + rect.height / 2);
        pgBtn.style.transform = `translate(${(rx * 0.22).toFixed(1)}px, ${(ry * 0.28).toFixed(1)}px)`;
      });
      pgBtn.addEventListener("mouseleave", () => {
        pgBtn.style.transform = "";
      });
    }
  }

  /* ========================================================================
     PESTAÑA 6: CATÁLOGO INTELIGENTE + GOOGLE SHEETS CSV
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
    return rows.slice(1).reduce((acc, values) => {
      if (values.length === 1 && values[0].trim() === "") return acc;
      const obj = {};
      headers.forEach((h, idx) => {
        if (h) obj[h] = values[idx] !== undefined ? values[idx].trim() : "";
      });
      acc.push(obj);
      return acc;
    }, []);
  }

  function updateCatalogSourceButtons() {
    const src = studio.config.catalog.source || "local";
    document.querySelectorAll("[data-catalog-source]").forEach((btn) => {
      const active = btn.dataset.catalogSource === src;
      btn.className = `px-3.5 py-1.5 rounded-full transition-colors ${
        active ? "bg-[#0F1115] text-white" : "text-slate-600 hover:text-slate-900"
      }`;
    });
  }

  function renderProductsTable() {
    const tbody = document.getElementById("admin-products-tbody");
    const badge = document.getElementById("sidebar-products-badge");
    if (!tbody) return;

    const list = studio.config.catalog.products || [];
    const activeTotal = list.filter((p) => p.active !== false).length;
    if (badge) badge.textContent = `${activeTotal}/${list.length}`;

    const sym = studio.config.checkout.currencySymbol || "$";
    const cur = studio.config.checkout.currency || "USD";
    const q = studio.productSearch.trim().toLowerCase();
    const catF = studio.productCatFilter;

    const filtered = list.filter((p) => {
      if (catF !== "Todas" && p.category !== catF) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.fit} ${p.sku} ${p.colorway}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-xs text-slate-500">Sin productos en este filtro.</td></tr>`;
      return;
    }

    const catStyles = {
      Calzado: "bg-blue-50 text-blue-700 border-blue-200",
      Ropa: "bg-purple-50 text-purple-700 border-purple-200",
      Accesorios: "bg-amber-50 text-amber-700 border-amber-200"
    };

    tbody.innerHTML = filtered
      .map((prod) => {
        const isOn = prod.active !== false;
        const has2nd = Boolean(prod.imageHover && prod.imageHover !== prod.image);
        const swatches = (prod.colors || [])
          .slice(0, 4)
          .map(
            (c) =>
              `<span class="inline-block w-3.5 h-3.5 rounded-full border border-black/20" style="background-color: ${c.hex};" title="${c.name}"></span>`
          )
          .join("");
        const sizesHtml = (prod.sizes || [])
          .map((s) => `<span class="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[10px] text-slate-700">${s}</span>`)
          .join(" ");

        return `
          <tr class="hover:bg-slate-50/70 transition-colors ${isOn ? "" : "opacity-50"}">
            <td class="py-3 px-4">
              <div class="flex items-center gap-3">
                <div class="relative shrink-0">
                  <img src="${prod.image}" alt="${prod.name}" class="w-11 h-11 rounded-xl object-cover border border-slate-200" onerror="this.src='Fotos/shoe-01.jpg'" />
                  ${has2nd ? `<span class="absolute -bottom-1 -right-1 px-1 rounded bg-[#0F1115] text-white font-mono text-[8px]">2x</span>` : ""}
                </div>
                <div class="min-w-0">
                  <div class="font-bold text-sm text-[#0F1115] truncate max-w-[210px]">${prod.name}</div>
                  <div class="text-xs text-slate-500 truncate max-w-[210px]">${prod.brand} • <span class="font-mono text-[10.5px]">${prod.sku}</span></div>
                </div>
              </div>
            </td>

            <td class="py-3 px-4">
              <span class="inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${catStyles[prod.category] || "bg-slate-100"}">${prod.category}</span>
              <div class="text-[11px] font-semibold text-slate-500 mt-0.5">${prod.fit || ""}</div>
            </td>

            <td class="py-3 px-4">
              <div class="flex items-center gap-1 mb-1">${swatches}</div>
              <div class="flex flex-wrap gap-1 max-w-[210px]">${sizesHtml}</div>
            </td>

            <td class="py-3 px-4 font-extrabold text-sm whitespace-nowrap">
              ${sym}${prod.price} <span class="text-[10px] font-mono font-normal text-slate-400">${cur}</span>
            </td>

            <td class="py-3 px-4 text-center">
              <button
                type="button"
                data-toggle-prod="${prod.id}"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[10.5px] font-bold ${
                  isOn ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"
                }"
              >
                <span class="w-1.5 h-1.5 rounded-full ${isOn ? "bg-emerald-500" : "bg-slate-400"}"></span>
                ${isOn ? "TRUE" : "FALSE"}
              </button>
            </td>

            <td class="py-3 px-4 text-right whitespace-nowrap">
              <button type="button" data-edit-prod="${prod.id}" class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-900 text-xs font-semibold mr-1">Editar</button>
              <button type="button" data-del-prod="${prod.id}" class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-rose-300 hover:text-rose-600 text-xs font-semibold text-slate-500">Eliminar</button>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-toggle-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = list.find((p) => String(p.id) === String(btn.dataset.toggleProd));
        if (!target) return;
        target.active = !target.active;
        studio.config.catalog.source = "local";
        updateCatalogSourceButtons();
        saveToLocalStorage(true);
        renderProductsTable();
      });
    });

    tbody.querySelectorAll("[data-edit-prod]").forEach((btn) => {
      btn.addEventListener("click", () => openSmartProductModal(btn.dataset.editProd));
    });

    tbody.querySelectorAll("[data-del-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = list.find((p) => String(p.id) === String(btn.dataset.delProd));
        if (!target) return;
        if (window.confirm(`¿Eliminar "${target.name}"?`)) {
          studio.config.catalog.products = list.filter((p) => String(p.id) !== String(target.id));
          studio.config.catalog.source = "local";
          updateCatalogSourceButtons();
          saveToLocalStorage(true);
          renderProductsTable();
          showStudioToast("Producto eliminado.");
        }
      });
    });
  }

  /* Formulario Inteligente de Producto */
  function syncModalSmartFieldsForType(type, currentFit = null, resetSizes = false) {
    document.getElementById("prod-category").value = type;
    document.querySelectorAll("[data-prod-type]").forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.prodType === type);
    });

    // Actualizar opciones de Fit según tipo
    const fitSelect = document.getElementById("prod-fit");
    const fitOpts = FIT_OPTIONS_BY_TYPE[type] || FIT_OPTIONS_BY_TYPE.Calzado;
    fitSelect.innerHTML = fitOpts.map((f) => `<option value="${f}">${f}</option>`).join("");
    if (currentFit && fitOpts.includes(currentFit)) {
      fitSelect.value = currentFit;
    }

    const sizesInp = document.getElementById("prod-sizes");
    if (resetSizes) {
      sizesInp.value =
        type === "Calzado"
          ? "38, 39, 40, 41, 42, 43, 44"
          : type === "Ropa"
          ? "S, M, L, XL"
          : "Talla Única";
    }

    renderModalSizeChips(type);
  }

  function renderModalSizeChips(type) {
    const chipsWrap = document.getElementById("prod-size-chips");
    const sizesInp = document.getElementById("prod-sizes");
    if (!chipsWrap || !sizesInp) return;

    const currentTokens = sizesInp.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const universe = SIZE_CHIPS_BY_TYPE[type] || SIZE_CHIPS_BY_TYPE.Calzado;

    chipsWrap.innerHTML = universe
      .map((sz) => {
        const active = currentTokens.includes(sz);
        return `
          <button
            type="button"
            data-modal-size-chip="${sz}"
            class="px-2.5 py-1 rounded-lg border font-mono text-xs font-bold transition-colors ${
              active ? "bg-[#0F1115] text-white border-[#0F1115]" : "bg-white text-slate-600 border-slate-200"
            }"
          >
            ${sz}
          </button>
        `;
      })
      .join("");

    chipsWrap.querySelectorAll("[data-modal-size-chip]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const sz = chip.dataset.modalSizeChip;
        let tokens = sizesInp.value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (tokens.includes(sz)) {
          tokens = tokens.filter((t) => t !== sz);
        } else {
          tokens.push(sz);
        }
        sizesInp.value = tokens.join(", ");
        renderModalSizeChips(type);
      });
    });
  }

  function renderModalSwatches() {
    const wrap = document.getElementById("prod-swatches-list");
    if (!wrap) return;

    wrap.innerHTML = studio.modalSwatches
      .map(
        (sw, i) => `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium">
          <span class="w-3.5 h-3.5 rounded-full border border-black/20" style="background-color: ${sw.hex};"></span>
          <span>${sw.name}</span>
          <button type="button" data-rm-swatch="${i}" class="text-slate-400 hover:text-rose-600 ml-0.5">✕</button>
        </span>
      `
      )
      .join("");

    wrap.querySelectorAll("[data-rm-swatch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studio.modalSwatches.splice(Number(btn.dataset.rmSwatch), 1);
        renderModalSwatches();
      });
    });
  }

  function openSmartProductModal(editId = null) {
    const modal = document.getElementById("product-modal");
    const list = studio.config.catalog.products || [];
    const existing = editId !== null ? list.find((p) => String(p.id) === String(editId)) : null;

    document.getElementById("prod-id").value = existing ? existing.id : "";
    document.getElementById("prod-name").value = existing ? existing.name : "";
    document.getElementById("prod-brand").value = existing ? existing.brand : studio.config.brand.name || "Vértice";
    document.getElementById("prod-price").value = existing ? existing.price : "";
    document.getElementById("prod-colorway").value = existing ? existing.colorway : "";
    document.getElementById("prod-sizes").value = existing
      ? (existing.sizes || []).join(", ")
      : "38, 39, 40, 41, 42, 43, 44";
    document.getElementById("prod-image").value = existing ? existing.image : "Fotos/shoe-01.jpg";
    document.getElementById("prod-image-hover").value = existing ? existing.imageHover || "" : "";
    document.getElementById("prod-sku").value = existing ? existing.sku : "";
    document.getElementById("prod-desc").value = existing ? existing.description : "";
    document.getElementById("prod-new-drop").checked = existing ? Boolean(existing.isNewDrop) : true;
    document.getElementById("prod-active").checked = existing ? existing.active !== false : true;

    studio.modalSwatches = existing && Array.isArray(existing.colors) && existing.colors.length
      ? deepClone(existing.colors)
      : [{ name: "Negro", hex: "#111111" }];

    renderModalSwatches();

    const type = existing ? existing.category : "Calzado";
    syncModalSmartFieldsForType(type, existing ? existing.fit : null, !existing);

    document.getElementById("product-modal-title").textContent = existing
      ? `Editar: ${existing.name}`
      : "Agregar Producto Inteligente";

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeSmartProductModal() {
    const modal = document.getElementById("product-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  function hydrateAndBindTab6() {
    const sheetInp = document.getElementById("inp-sheet-csv-url");
    sheetInp.value = studio.config.catalog.googleSheetCsvUrl || "";
    sheetInp.addEventListener("input", () => {
      studio.config.catalog.googleSheetCsvUrl = sheetInp.value.trim();
      saveToLocalStorage(true);
    });

    updateCatalogSourceButtons();

    document.querySelectorAll("[data-catalog-source]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studio.config.catalog.source = btn.dataset.catalogSource;
        updateCatalogSourceButtons();
        saveToLocalStorage(true);
      });
    });

    document.getElementById("load-sample-sheet-btn").addEventListener("click", () => {
      sheetInp.value = DEFAULT_SAMPLE_SHEET_URL;
      studio.config.catalog.googleSheetCsvUrl = DEFAULT_SAMPLE_SHEET_URL;
      saveToLocalStorage(true);
      showStudioToast("URL CSV de ejemplo cargada.");
    });

    document.getElementById("test-sheet-btn").addEventListener("click", async () => {
      const feedback = document.getElementById("sheet-test-feedback");
      const url = sheetInp.value.trim();
      if (!url) {
        feedback.className = "rounded-xl p-3.5 text-xs border bg-amber-50 border-amber-200 text-amber-800";
        feedback.textContent = "Pega primero el enlace CSV publicado de Google Sheets.";
        feedback.classList.remove("hidden");
        return;
      }

      feedback.className = "rounded-xl p-3.5 text-xs border bg-slate-50 border-slate-200 text-slate-600";
      feedback.textContent = "Probando conexión con Google Sheets...";
      feedback.classList.remove("hidden");

      try {
        const resp = await fetch(url, { cache: "no-store" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const rows = parseCSVText(await resp.text());
        if (!rows.length) throw new Error("CSV sin filas válidas");
        const activeRows = rows.filter((r) => String(r.active || "TRUE").trim().toUpperCase() === "TRUE");

        feedback.className =
          "rounded-xl p-3.5 text-xs border bg-emerald-50 border-emerald-200 text-emerald-900 flex flex-wrap items-center justify-between gap-3";
        feedback.innerHTML = `
          <div><strong>✓ Conexión verificada:</strong> ${rows.length} filas totales (${activeRows.length} activas).</div>
          <div class="flex gap-2">
            <button type="button" id="act-live-sheets-btn" class="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold">Usar Sheets Live</button>
            <button type="button" id="imp-sheets-local-btn" class="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 font-semibold">Importar a Tabla</button>
          </div>
        `;

        document.getElementById("act-live-sheets-btn").addEventListener("click", () => {
          studio.config.catalog.source = "sheets";
          updateCatalogSourceButtons();
          saveToLocalStorage(true);
          showStudioToast("Modo Google Sheets Live activado.");
        });

        document.getElementById("imp-sheets-local-btn").addEventListener("click", () => {
          studio.config.catalog.products = rows.map(sanitizeProductForStudio);
          studio.config.catalog.source = "local";
          updateCatalogSourceButtons();
          renderProductsTable();
          saveToLocalStorage(true);
          showStudioToast(`${rows.length} productos importados.`);
        });
      } catch (err) {
        feedback.className = "rounded-xl p-3.5 text-xs border bg-rose-50 border-rose-200 text-rose-800";
        feedback.textContent = `No se pudo conectar (${err.message}). Se usará el respaldo local automáticamente.`;
      }
    });

    document.getElementById("admin-product-search").addEventListener("input", (e) => {
      studio.productSearch = e.target.value;
      renderProductsTable();
    });

    document.querySelectorAll("[data-admin-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studio.productCatFilter = btn.dataset.adminCat;
        document.querySelectorAll("[data-admin-cat]").forEach((b) => {
          const on = b === btn;
          b.className = on
            ? "px-3 py-1.5 rounded-full bg-[#0F1115] text-white text-xs font-semibold"
            : "px-3 py-1.5 rounded-full bg-slate-50 text-slate-600 border border-slate-200 text-xs font-semibold";
        });
        renderProductsTable();
      });
    });

    document.getElementById("open-new-product-btn").addEventListener("click", () => openSmartProductModal(null));
    document.getElementById("close-product-modal-btn").addEventListener("click", closeSmartProductModal);
    document.getElementById("cancel-product-modal-btn").addEventListener("click", closeSmartProductModal);

    // Cambio de tipo de producto dentro del modal
    document.querySelectorAll("[data-prod-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextType = btn.dataset.prodType;
        const isNew = !document.getElementById("prod-id").value;
        syncModalSmartFieldsForType(nextType, null, true);
        if (isNew) {
          document.getElementById("prod-image").value =
            nextType === "Ropa"
              ? "Fotos/lookbook-urban.jpg"
              : nextType === "Accesorios"
              ? "Fotos/packaging-delivery.jpg"
              : "Fotos/shoe-01.jpg";
        }
      });
    });

    document.getElementById("prod-sizes").addEventListener("input", () => {
      renderModalSizeChips(document.getElementById("prod-category").value);
    });

    document.getElementById("add-swatch-btn").addEventListener("click", () => {
      const nameInp = document.getElementById("new-swatch-name");
      const hexInp = document.getElementById("new-swatch-hex");
      studio.modalSwatches.push({
        name: nameInp.value.trim() || hexInp.value.toUpperCase(),
        hex: hexInp.value.toUpperCase()
      });
      nameInp.value = "";
      renderModalSwatches();
    });

    document.getElementById("prod-image-file").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      document.getElementById("prod-image").value = await fileToOptimizedDataUrl(file, 640, 0.82);
      showStudioToast("Foto principal cargada.");
    });

    document.getElementById("prod-image-hover-file").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      document.getElementById("prod-image-hover").value = await fileToOptimizedDataUrl(file, 640, 0.82);
      showStudioToast("2ª foto hover cargada.");
    });

    document.getElementById("product-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const list = studio.config.catalog.products;
      const existingId = document.getElementById("prod-id").value;
      const idx = existingId ? list.findIndex((p) => String(p.id) === String(existingId)) : list.length;
      const padded = String((idx >= 0 ? idx : list.length) + 1).padStart(3, "0");

      const record = sanitizeProductForStudio(
        {
          id: existingId ? Number(existingId) || existingId : Date.now(),
          itemCode: existingId && idx >= 0 ? list[idx].itemCode : `#${padded}`,
          name: document.getElementById("prod-name").value,
          brand: document.getElementById("prod-brand").value,
          category: document.getElementById("prod-category").value,
          fit: document.getElementById("prod-fit").value,
          price: Number(document.getElementById("prod-price").value) || 0,
          colorway: document.getElementById("prod-colorway").value || "Original",
          sizes: document
            .getElementById("prod-sizes")
            .value.split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          colors: studio.modalSwatches.length ? deepClone(studio.modalSwatches) : [{ name: "Original", hex: "#111111" }],
          image: document.getElementById("prod-image").value || "Fotos/shoe-01.jpg",
          imageHover: document.getElementById("prod-image-hover").value || "",
          sku: document.getElementById("prod-sku").value || `SKU-${padded}`,
          description: document.getElementById("prod-desc").value,
          isNewDrop: document.getElementById("prod-new-drop").checked,
          active: document.getElementById("prod-active").checked
        },
        idx >= 0 ? idx : list.length
      );

      if (existingId && idx >= 0) list[idx] = record;
      else list.unshift(record);

      studio.config.catalog.source = "local";
      updateCatalogSourceButtons();
      saveToLocalStorage(true);
      renderProductsTable();
      closeSmartProductModal();
      showStudioToast(existingId ? "Producto actualizado." : "Producto creado.");
    });

    renderProductsTable();
  }

  /* ========================================================================
     ACCIONES DEL HEADER: GUARDAR Y VER TIENDA / EXPORTAR CONFIG.JS / RESTAURAR
     ======================================================================== */
  function exportProductionConfigJs() {
    syncLegacyFeatureFlags();
    const content = [
      "// config.js — Exportado desde VÉRTICE Admin Studio (Smachina)",
      `// Fecha: ${new Date().toISOString()}`,
      `const STORE_CONFIG = ${JSON.stringify(studio.config, null, 2)};`,
      "",
      "window.STORE_CONFIG = STORE_CONFIG;",
      ""
    ].join("\n");

    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showStudioToast("config.js exportado y listo para subir a Vercel.");
  }

  function bindHeaderAndTabNavigation() {
    document.querySelectorAll("[data-studio-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchStudioTab(btn.dataset.studioTab));
    });

    document.getElementById("save-and-view-btn").addEventListener("click", () => {
      if (saveToLocalStorage(true)) {
        window.location.href = "index.html";
      }
    });

    document.getElementById("export-config-btn").addEventListener("click", () => {
      saveToLocalStorage(true);
      exportProductionConfigJs();
    });

    document.getElementById("reset-defaults-btn").addEventListener("click", () => {
      if (window.confirm("¿Restaurar toda la configuración y el catálogo a los valores por defecto de fábrica?")) {
        localStorage.removeItem(SAAS_STORAGE_KEY);
        window.location.reload();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    refreshIcons();
    hydrateTab1();
    bindTab1Events();
    hydrateAndBindTab2();
    hydrateAndBindTab3();
    hydrateAndBindTab4();
    hydrateAndBindTab5();
    hydrateAndBindTab6();
    bindHeaderAndTabNavigation();
  });
})();
