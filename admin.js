/* ==========================================================================
   VÉRTICE — EDITOR VISUAL MOBILE-FIRST EN VIVO PARA DUEÑOS DE TIENDA (admin.js)
   Interruptor Móvil [Editar Tienda | Vista Previa] • Barra Inferior Fija
   Animaciones con Prueba al Tocar (Tap) • Tipografía Propia • Google Sheets
   ========================================================================== */

(function () {
  "use strict";

  const SAAS_STORAGE_KEY = "VERTICE_SAAS_CONFIG";
  const SAMPLE_SHEET_URL =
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

  const SECTION_HUMAN_NAMES = {
    bento: { title: "Cuadrícula de Categorías", desc: "Bloques grandes para Zapatos, Ropa y Accesorios" },
    visor: { title: "Visor del Producto Estrella", desc: "Muestra tu producto destacado desde 4 ángulos" },
    catalog: { title: "Catálogo", desc: "Todos tus productos con buscador y filtros por talla" },
    drop: { title: "Lanzamiento de la Semana", desc: "Espacio especial oscuro con cuenta regresiva" },
    outfit: { title: "Arma el Outfit", desc: "Foto de look completo con botones (+) para comprar cada prenda" },
    vault: { title: "Envíos / Tienda", desc: "Galería de confianza, entregas rápidas y empaques" }
  };

  const FIT_BY_TYPE = {
    Calzado: ["Calce Normal", "Horma Amplia", "Horma Ajustada"],
    Ropa: ["Oversize", "Boxy Fit", "Corte Regular", "Corte Relajado"],
    Accesorios: ["Ajustable", "Talla Única Universal"]
  };

  const SIZE_CHIPS_BY_TYPE = {
    Calzado: ["38", "39", "40", "41", "42", "43", "44"],
    Ropa: ["XS", "S", "M", "L", "XL", "XXL"],
    Accesorios: ["Talla Única", "S/M", "L/XL"]
  };

  const IS_FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function darkenHexColor(hexValue, factor = 0.14) {
    if (!hexValue || typeof hexValue !== "string") return "#E03D00";
    const clean = hexValue.trim().replace(/^#/, "");
    let full =
      clean.length === 3 ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2] : clean;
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

  function sanitizeProduct(item, idx) {
    const padded = String(idx + 1).padStart(3, "0");
    let category = String(item.category || "Calzado").trim();
    const low = category.toLowerCase();
    if (
      [
        "terrace & low-profile",
        "court & high-top",
        "techwear & y2k",
        "skate & chunky",
        "zapatos",
        "zapato",
        "sneakers"
      ].includes(low)
    ) {
      category = "Calzado";
    } else if (low === "ropa" || low === "streetwear") {
      category = "Ropa";
    } else if (low === "accesorios" || low === "accesorio") {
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
    if (!sizes.length) {
      sizes =
        category === "Ropa"
          ? ["S", "M", "L", "XL"]
          : category === "Accesorios"
          ? ["Talla Única"]
          : ["38", "39", "40", "41", "42", "43", "44"];
    }

    const colors =
      Array.isArray(item.colors) && item.colors.length
        ? item.colors.map((c) => ({ name: c.name || "Color", hex: c.hex || "#111111" }))
        : [{ name: item.colorway || "Original", hex: "#111111" }];

    return {
      id: item.id !== undefined && item.id !== "" ? item.id : Date.now() + idx,
      itemCode: item.itemCode || `#${padded}`,
      name: String(item.name || `Producto #${padded}`).trim(),
      brand: String(item.brand || "Mi Marca").trim(),
      category,
      fit:
        item.fit ||
        (category === "Calzado" ? "Calce Normal" : category === "Ropa" ? "Oversize" : "Ajustable"),
      colorway: String(item.colorway || "Original").trim(),
      price: Number(item.price) || 0,
      sizes,
      colors,
      image: String(item.image || "Fotos/shoe-01.jpg").trim(),
      imageHover: String(item.imageHover || "").trim(),
      sku: String(item.sku || `COD-${padded}`).trim(),
      description: String(item.description || "").trim(),
      isNewDrop: Boolean(item.isNewDrop),
      active:
        item.active === undefined
          ? true
          : item.active === true || String(item.active).trim().toUpperCase() === "TRUE"
    };
  }

  function buildInitialConfig() {
    const base = window.STORE_CONFIG ? deepClone(window.STORE_CONFIG) : {};
    const fallbackProducts = Array.isArray(window.CATALOG_PRODUCTS)
      ? window.CATALOG_PRODUCTS.map(sanitizeProduct)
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
          tagline: "CALZADO, ROPA Y ACCESORIOS • NUEVA COLECCIÓN",
          heroDescription:
            "Encuentra tus próximos zapatos, prendas urbanas y accesorios favoritos con envío rápido y atención directa por WhatsApp.",
          logoUrl: "",
          faviconUrl: "",
          location: "Caracas, Venezuela",
          coordinates: "10.4806° N, 66.9036° W",
          seriesLabel: "COLECCIÓN 01",
          badgeText: "VÉRTICE STUDIO • 100% ORIGINAL • ZAPATOS Y ROPA •",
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
          fontPreset: "apple",
          googleFontName: "",
          customFontName: "",
          customFontDataUrl: ""
        },
        base.theme,
        saved && saved.theme
      ),
      layout: merge(
        {
          navbarStyle: "capsule",
          borderRadius: 12,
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
            { id: "national", label: "Envío Nacional Asegurado (Zoom / MRW)", detail: "Empaque de doble protección a todo el país", cost: 0 }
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
            text: "ENVÍOS SEGUROS A TODO EL PAÍS • NUEVOS LANZAMIENTOS CADA VIERNES • PEDIDOS DIRECTOS A WHATSAPP"
          },
          base.widgets && base.widgets.ticker,
          saved && saved.widgets && saved.widgets.ticker
        ),
        rotatingSeal: merge(
          {
            enabled: true,
            text: "VÉRTICE STUDIO • 100% ORIGINAL • ZAPATOS Y ROPA •",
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
            text: "CALZADO (38–44) • ROPA URBANA (XS–XXL) • ACCESORIOS • NIKE • AIR JORDAN • ADIDAS • NEW BALANCE • VÉRTICE ESSENTIALS"
          },
          base.widgets && base.widgets.marquee,
          saved && saved.widgets && saved.widgets.marquee
        ),
        floatingWhatsapp: merge(
          {
            enabled: true,
            position: "right",
            welcomeMessage: "¡Hola! Vi tu tienda online y quiero consultar por un producto."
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
          title: "Arma el Outfit",
          subtitle: "Toca cada botón (+) sobre la foto para ver las prendas del look, elegir tu talla y agregarlas a tu bolsa.",
          hotspots: [
            { id: "pin-1", x: 51, y: 18, label: "Gorra", productId: 29 },
            { id: "pin-2", x: 47, y: 42, label: "Hoodie Oversize", productId: 26 },
            { id: "pin-3", x: 53, y: 67, label: "Cargo Pants", productId: 27 },
            { id: "pin-4", x: 46, y: 88, label: "Zapatos", productId: 20 }
          ]
        },
        base.outfit,
        saved && saved.outfit
      ),
      catalog: merge(
        {
          source: "local",
          googleSheetCsvUrl: "",
          sampleGoogleSheetCsvUrl: SAMPLE_SHEET_URL,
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

    const requiredOrder = ["bento", "catalog", "outfit", "visor", "drop", "vault"];
    const cleanOrder = (cfg.layout.sectionOrder || []).filter((s) => requiredOrder.includes(s));
    requiredOrder.forEach((s) => {
      if (!cleanOrder.includes(s)) cleanOrder.push(s);
    });
    cfg.layout.sectionOrder = cleanOrder;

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

    cfg.theme.accentPrimary = cfg.theme.accentPrimary || cfg.theme.accent || "#FF4500";
    cfg.theme.accent = cfg.theme.accentPrimary;

    cfg.catalog.products =
      Array.isArray(cfg.catalog.products) && cfg.catalog.products.length > 0
        ? cfg.catalog.products.map(sanitizeProduct)
        : fallbackProducts;

    return cfg;
  }

  const editor = {
    activeTab: "marca",
    mobileView: "edit",
    prodSearch: "",
    prodCatFilter: "Todas",
    modalColors: [],
    config: buildInitialConfig()
  };

  /* ========================================================================
     SINCRONIZACIÓN EN TIEMPO REAL CON LA VISTA PREVIA (IFRAME + LOCALSTORAGE)
     ======================================================================== */
  function syncDerivedFields() {
    const cfg = editor.config;
    cfg.brand.fullName = [cfg.brand.name, cfg.brand.subtitle].filter(Boolean).join(" ").trim();
    cfg.theme.accent = cfg.theme.accentPrimary;
    cfg.theme.accentHover = darkenHexColor(cfg.theme.accentPrimary);

    cfg.features.enableSpecializedViewer = cfg.layout.sectionsEnabled.visor !== false;
    cfg.features.enableWeeklyDrop = cfg.layout.sectionsEnabled.drop !== false;
    cfg.features.enableVaultSection = cfg.layout.sectionsEnabled.vault !== false;
    cfg.features.enablePreloader = cfg.animations.preloader !== "disabled";

    document.documentElement.style.setProperty("--panel-primary", cfg.theme.accentPrimary);
    document.documentElement.style.setProperty("--panel-secondary", cfg.theme.accentSecondary);
  }

  function pushLivePreview() {
    syncDerivedFields();
    const frame = document.getElementById("live-store-iframe");
    if (frame && frame.contentWindow) {
      try {
        frame.contentWindow.postMessage(
          {
            type: "VERTICE_LIVE_CONFIG_UPDATE",
            config: editor.config
          },
          "*"
        );
      } catch (err) {
        console.warn("[Vista previa] Aviso de envío:", err);
      }
    }
  }

  function saveConfigNow(showGreenConfirmation = false) {
    syncDerivedFields();
    pushLivePreview();
    try {
      localStorage.setItem(SAAS_STORAGE_KEY, JSON.stringify(editor.config));
      if (showGreenConfirmation) {
        const badge = document.getElementById("saved-green-badge");
        if (badge) {
          badge.classList.remove("hidden");
          badge.classList.add("inline-flex");
          setTimeout(() => {
            badge.classList.add("hidden");
            badge.classList.remove("inline-flex");
          }, 3200);
        }
        showToast("¡Listo! Tu tienda se actualizó");
      }
      return true;
    } catch (err) {
      showToast("Alguna foto o letra es muy pesada. Prueba con un archivo más liviano o un enlace.");
      return false;
    }
  }

  function notifyLiveChange() {
    saveConfigNow(false);
  }

  function scrollPreviewTo(sectionId) {
    const frame = document.getElementById("live-store-iframe");
    if (frame && frame.contentWindow) {
      try {
        frame.contentWindow.postMessage({ type: "VERTICE_SCROLL_TO_SECTION", sectionId }, "*");
      } catch (_) {}
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("editor-toast");
    const txt = document.getElementById("editor-toast-msg");
    if (!toast || !txt) return;
    txt.textContent = msg;
    toast.classList.remove("opacity-0", "translate-y-2");
    toast.classList.add("opacity-100", "translate-y-0");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("opacity-0", "translate-y-2");
      toast.classList.remove("opacity-100", "translate-y-0");
    }, 2600);
  }

  function fileToOptimizedImage(file, maxSide = 720, quality = 0.84) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("Archivo vacío"));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer"));
      reader.onload = () => {
        const dataUrl = reader.result;
        if (file.type === "image/svg+xml" || file.size < 110 * 1024) {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(dataUrl);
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
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  /* ========================================================================
     NAVEGACIÓN DE 5 SECCIONES + INTERRUPTOR MÓVIL [EDITAR TIENDA | VISTA PREVIA]
     ======================================================================== */
  function switchTab(tabKey) {
    editor.activeTab = tabKey;
    document.querySelectorAll("[data-editor-tab]").forEach((btn) => {
      const isAct = btn.dataset.editorTab === tabKey;
      btn.classList.toggle("is-active", isAct);
      if (isAct && typeof btn.scrollIntoView === "function") {
        btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
    ["marca", "diseno", "fotos", "efectos", "productos"].forEach((key) => {
      const panel = document.getElementById(`panel-${key}`);
      if (panel) panel.classList.toggle("hidden", key !== tabKey);
    });
    if (tabKey === "fotos") renderSimpleOutfitPins();
    if (tabKey === "productos") scrollPreviewTo("catalog");
  }

  function switchMobileAdminView(viewMode) {
    const mode = viewMode === "preview" ? "preview" : "edit";
    editor.mobileView = mode;
    document.body.setAttribute("data-mobile-admin-view", mode);

    document.querySelectorAll("[data-mobile-view-switch]").forEach((btn) => {
      const isAct = btn.dataset.mobileViewSwitch === mode;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });

    if (mode === "preview") {
      pushLivePreview();
    }
  }

  function initPreviewToolbar() {
    const shell = document.getElementById("preview-shell");
    const btnDesk = document.getElementById("btn-view-desktop");
    const btnMob = document.getElementById("btn-view-mobile");
    const btnRefresh = document.getElementById("btn-refresh-preview");
    const frame = document.getElementById("live-store-iframe");

    document.querySelectorAll("[data-mobile-view-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchMobileAdminView(btn.dataset.mobileViewSwitch);
      });
    });

    if (btnDesk && btnMob && shell) {
      btnDesk.addEventListener("click", () => {
        shell.classList.remove("is-mobile");
        btnDesk.className = "px-3 py-1 rounded-full bg-[#0F1115] text-white transition-all";
        btnMob.className = "px-3 py-1 rounded-full text-slate-600 hover:text-[#0F1115] transition-all";
      });
      btnMob.addEventListener("click", () => {
        shell.classList.add("is-mobile");
        btnMob.className = "px-3 py-1 rounded-full bg-[#0F1115] text-white transition-all";
        btnDesk.className = "px-3 py-1 rounded-full text-slate-600 hover:text-[#0F1115] transition-all";
      });
    }

    if (btnRefresh && frame) {
      btnRefresh.addEventListener("click", () => {
        saveConfigNow(false);
        frame.src = `index.html?preview=1&t=${Date.now()}`;
      });
    }

    if (frame) {
      frame.addEventListener("load", () => {
        pushLivePreview();
      });
    }

    window.addEventListener("message", (event) => {
      if (event.data && event.data.type === "VERTICE_PREVIEW_READY") {
        pushLivePreview();
      }
    });
  }

  /* ========================================================================
     SECCIÓN 1: MI MARCA Y COLORES
     ======================================================================== */
  function hydrateSection1() {
    const b = editor.config.brand;
    const t = editor.config.theme;
    const c = editor.config.checkout;

    document.getElementById("inp-brand-name").value = b.name || "";
    document.getElementById("inp-brand-subtitle").value = b.subtitle || "";
    document.getElementById("inp-brand-tagline").value = b.tagline || "";
    document.getElementById("inp-hero-desc").value = b.heroDescription || "";
    document.getElementById("inp-whatsapp").value = c.whatsappNumber || "";
    document.getElementById("inp-instagram").value = b.instagram || "";
    document.getElementById("inp-location").value = b.location || "";

    const curSel = document.getElementById("inp-currency-select");
    const curVal = `${c.currency}|${c.currencySymbol}`;
    if ([...curSel.options].some((o) => o.value === curVal)) curSel.value = curVal;

    document.getElementById("inp-primary-picker").value = t.accentPrimary;
    document.getElementById("inp-secondary-picker").value = t.accentSecondary;
    document.getElementById("inp-bg-main-picker").value = t.bgMain;
    document.getElementById("inp-bg-card-picker").value = t.bgCard;

    document.querySelectorAll("[data-theme-preset]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.themePreset === t.preset);
    });
  }

  function bindSection1() {
    const bindTxt = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        fn(el.value);
        notifyLiveChange();
      });
    };

    bindTxt("inp-brand-name", (v) => (editor.config.brand.name = v));
    bindTxt("inp-brand-subtitle", (v) => (editor.config.brand.subtitle = v));
    bindTxt("inp-brand-tagline", (v) => (editor.config.brand.tagline = v));
    bindTxt("inp-hero-desc", (v) => (editor.config.brand.heroDescription = v));
    bindTxt("inp-whatsapp", (v) => (editor.config.checkout.whatsappNumber = v.replace(/[^0-9]/g, "")));
    bindTxt("inp-instagram", (v) => (editor.config.brand.instagram = v.trim()));
    bindTxt("inp-location", (v) => (editor.config.brand.location = v));

    document.getElementById("inp-currency-select").addEventListener("change", (e) => {
      const [code, sym] = e.target.value.split("|");
      editor.config.checkout.currency = code;
      editor.config.checkout.currencySymbol = sym;
      notifyLiveChange();
      renderProductsList();
    });

    // Estilos listos en 1 clic
    document.querySelectorAll("[data-theme-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.themePreset;
        const p = THEME_PRESETS[key];
        if (!p) return;
        Object.assign(editor.config.theme, p, { preset: key });
        hydrateSection1();
        notifyLiveChange();
      });
    });

    const setPrimary = (hex) => {
      editor.config.theme.accentPrimary = hex.toUpperCase();
      document.getElementById("inp-primary-picker").value = editor.config.theme.accentPrimary;
      notifyLiveChange();
    };
    const setSecondary = (hex) => {
      editor.config.theme.accentSecondary = hex.toUpperCase();
      document.getElementById("inp-secondary-picker").value = editor.config.theme.accentSecondary;
      notifyLiveChange();
    };

    document.getElementById("inp-primary-picker").addEventListener("input", (e) => setPrimary(e.target.value));
    document.querySelectorAll("[data-quick-primary]").forEach((b) => {
      b.addEventListener("click", () => setPrimary(b.dataset.quickPrimary));
    });

    document.getElementById("inp-secondary-picker").addEventListener("input", (e) => setSecondary(e.target.value));
    document.querySelectorAll("[data-quick-secondary]").forEach((b) => {
      b.addEventListener("click", () => setSecondary(b.dataset.quickSecondary));
    });

    document.getElementById("inp-bg-main-picker").addEventListener("input", (e) => {
      const val = e.target.value.toUpperCase();
      editor.config.theme.bgMain = val;
      editor.config.theme.bgSection = val;
      editor.config.theme.preset = "custom";
      const isDark = getHexLuminance(val) < 0.32;
      editor.config.theme.textMain = isDark ? "#F8FAFC" : "#0F1115";
      editor.config.theme.textMuted = isDark ? "#94A3B8" : "#5E6573";
      editor.config.theme.borderTech = isDark ? "#2A2F3D" : "#E2E5EC";
      document.querySelectorAll("[data-theme-preset]").forEach((b) => b.classList.remove("is-selected"));
      notifyLiveChange();
    });

    document.getElementById("inp-bg-card-picker").addEventListener("input", (e) => {
      editor.config.theme.bgCard = e.target.value.toUpperCase();
      editor.config.theme.preset = "custom";
      document.querySelectorAll("[data-theme-preset]").forEach((b) => b.classList.remove("is-selected"));
      notifyLiveChange();
    });
  }

  /* ========================================================================
     SECCIÓN 2: LETRAS (TIPOGRAFÍA PROPIA / GOOGLE FONTS) Y DISEÑO
     ======================================================================== */
  function renderSectionsManager() {
    const wrap = document.getElementById("sections-order-list");
    if (!wrap) return;
    const order = editor.config.layout.sectionOrder;
    const enabled = editor.config.layout.sectionsEnabled;

    wrap.innerHTML = order
      .map((secId, idx) => {
        const info = SECTION_HUMAN_NAMES[secId] || { title: secId, desc: "" };
        const isOn = enabled[secId] !== false;
        return `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="flex flex-col gap-1 shrink-0">
                <button type="button" data-move-sec="${secId}" data-dir="-1" ${idx === 0 ? "disabled" : ""} class="w-8 h-7 rounded-lg bg-white border border-slate-200 text-xs font-bold hover:border-slate-900 active:bg-slate-100 disabled:opacity-30" title="Subir">↑</button>
                <button type="button" data-move-sec="${secId}" data-dir="1" ${idx === order.length - 1 ? "disabled" : ""} class="w-8 h-7 rounded-lg bg-white border border-slate-200 text-xs font-bold hover:border-slate-900 active:bg-slate-100 disabled:opacity-30" title="Bajar">↓</button>
              </div>
              <div class="min-w-0">
                <span class="text-xs font-bold block truncate ${isOn ? "text-[#0F1115]" : "text-slate-400 line-through"}">${info.title}</span>
                <span class="text-[11px] text-slate-500 block truncate">${info.desc}</span>
              </div>
            </div>
            <label class="relative inline-block w-11 h-6 cursor-pointer shrink-0">
              <input type="checkbox" data-toggle-sec="${secId}" class="sw-input sr-only" ${isOn ? "checked" : ""} />
              <span class="sw-track block w-11 h-6 rounded-full bg-slate-200 p-0.5 transition-colors"><span class="sw-thumb block w-5 h-5 rounded-full bg-white shadow-xs transition-transform"></span></span>
            </label>
          </div>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-move-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.moveSec;
        const dir = Number(btn.dataset.dir);
        const i = order.indexOf(id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= order.length) return;
        [order[i], order[j]] = [order[j], order[i]];
        renderSectionsManager();
        notifyLiveChange();
      });
    });

    wrap.querySelectorAll("[data-toggle-sec]").forEach((chk) => {
      chk.addEventListener("change", () => {
        enabled[chk.dataset.toggleSec] = chk.checked;
        renderSectionsManager();
        notifyLiveChange();
      });
    });
  }

  function hydrateAndBindSection2() {
    const t = editor.config.theme;
    const l = editor.config.layout;

    function refreshSection2UI() {
      document.querySelectorAll("[data-font-preset]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.fontPreset === t.fontPreset);
      });
      document.querySelectorAll("[data-radius-choice]").forEach((b) => {
        b.classList.toggle("is-selected", Number(b.dataset.radiusChoice) === Number(l.borderRadius));
      });
      document.querySelectorAll("[data-menu-choice]").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.menuChoice === l.navbarStyle);
      });
      document.querySelectorAll("[data-cols-choice]").forEach((b) => {
        b.classList.toggle("is-selected", Number(b.dataset.colsChoice) === Number(l.catalogColumns));
      });
      document.getElementById("inp-google-font-name").value = t.googleFontName || "";
      document.getElementById("sw-sec-ticker").checked = l.sectionsEnabled.ticker !== false;

      const statusEl = document.getElementById("lbl-custom-font-status");
      if (t.fontPreset === "custom" && t.customFontName) {
        statusEl.textContent = `✓ Usando tu letra: ${t.customFontName}`;
        statusEl.classList.remove("hidden");
      } else if (t.fontPreset === "google" && t.googleFontName) {
        statusEl.textContent = `✓ Usando Google Font: ${t.googleFontName}`;
        statusEl.classList.remove("hidden");
      } else {
        statusEl.classList.add("hidden");
      }
    }

    refreshSection2UI();
    renderSectionsManager();

    document.querySelectorAll("[data-font-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        t.fontPreset = btn.dataset.fontPreset;
        refreshSection2UI();
        notifyLiveChange();
      });
    });

    // Subir tipografía propia (.ttf, .otf, .woff2) con FontFace API
    document.getElementById("inp-custom-font-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const dataUrl = reader.result;
          if (typeof FontFace !== "undefined") {
            const testFace = new FontFace("VerticeCustomFontCheck", `url(${dataUrl})`);
            await testFace.load();
          }
          t.fontPreset = "custom";
          t.customFontName = file.name.replace(/\.[^.]+$/, "");
          t.customFontDataUrl = dataUrl;
          refreshSection2UI();
          notifyLiveChange();
          showToast(`¡Tu letra "${t.customFontName}" ya está activa!`);
        } catch (err) {
          showToast("No pudimos leer ese archivo de letra. Prueba con .ttf, .otf o .woff2.");
        }
      };
      reader.readAsDataURL(file);
    });

    // Aplicar fuente por nombre de Google Fonts
    document.getElementById("btn-apply-google-font").addEventListener("click", () => {
      const name = document.getElementById("inp-google-font-name").value.trim();
      if (!name) {
        showToast("Escribe primero el nombre de una fuente (ej. Montserrat o Poppins).");
        return;
      }
      t.fontPreset = "google";
      t.googleFontName = name;
      refreshSection2UI();
      notifyLiveChange();
      showToast(`Letra "${name}" aplicada en vivo.`);
    });

    document.querySelectorAll("[data-radius-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        l.borderRadius = Number(btn.dataset.radiusChoice);
        refreshSection2UI();
        notifyLiveChange();
      });
    });

    document.querySelectorAll("[data-menu-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        l.navbarStyle = btn.dataset.menuChoice;
        refreshSection2UI();
        notifyLiveChange();
      });
    });

    document.querySelectorAll("[data-cols-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        l.catalogColumns = Number(btn.dataset.colsChoice);
        refreshSection2UI();
        notifyLiveChange();
      });
    });

    document.getElementById("sw-sec-ticker").addEventListener("change", (e) => {
      l.sectionsEnabled.ticker = e.target.checked;
      editor.config.widgets.ticker.enabled = e.target.checked;
      document.getElementById("sw-decor-ticker").checked = e.target.checked;
      notifyLiveChange();
    });
  }

  /* ========================================================================
     SECCIÓN 3: FOTOS Y VIDEOS CON MINIATURAS EN VIVO
     ======================================================================== */
  function refreshMediaThumbnails() {
    const b = editor.config.brand;
    const m = editor.config.media;

    const logoThumb = document.getElementById("thumb-logo");
    const logoEmpty = document.getElementById("thumb-logo-empty");
    if (b.logoUrl) {
      logoThumb.src = b.logoUrl;
      logoThumb.classList.remove("hidden");
      logoEmpty.classList.add("hidden");
    } else {
      logoThumb.classList.add("hidden");
      logoEmpty.classList.remove("hidden");
    }

    const setSrc = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.src = val;
    };
    setSrc("thumb-hero", m.heroImage || m.heroPoster);
    setSrc("thumb-drop", m.dropPoster);
    setSrc("thumb-cat-calzado", m.bento.calzadoImg);
    setSrc("thumb-cat-ropa", m.bento.ropaImg);
    setSrc("thumb-cat-accesorios", m.bento.accesoriosImg);
    setSrc("thumb-outfit", m.outfitImage);

    document.querySelectorAll("[data-hero-mode]").forEach((btn) => {
      const on = btn.dataset.heroMode === m.heroType;
      btn.className = `px-3 py-1.5 rounded-md ${on ? "bg-[#0F1115] text-white" : "text-slate-600"}`;
    });
    document.querySelectorAll("[data-drop-mode]").forEach((btn) => {
      const on = btn.dataset.dropMode === m.dropType;
      btn.className = `px-3 py-1.5 rounded-md ${on ? "bg-[#0F1115] text-white" : "text-slate-600"}`;
    });
  }

  function renderSimpleOutfitPins() {
    const wrap = document.getElementById("outfit-pins-simple-list");
    if (!wrap) return;
    const pins = editor.config.outfit.hotspots || [];
    const prods = editor.config.catalog.products || [];

    wrap.innerHTML = pins
      .map((pin, i) => {
        const opts = prods
          .map(
            (p) =>
              `<option value="${p.id}" ${String(p.id) === String(pin.productId) ? "selected" : ""}>${p.name} (${editor.config.checkout.currencySymbol}${p.price})</option>`
          )
          .join("");
        return `
          <div class="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 text-xs">
            <div class="flex items-center gap-2 shrink-0">
              <span class="w-5 h-5 rounded-full bg-[#0F1115] text-white font-bold text-[10px] flex items-center justify-center shrink-0">+</span>
              <span class="sm:w-24 font-bold text-slate-700 truncate">${pin.label}</span>
            </div>
            <select data-simple-pin="${i}" class="w-full sm:flex-1 h-10 sm:h-9 px-2.5 rounded-xl bg-white border border-slate-200 text-base sm:text-xs">${opts}</select>
          </div>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-simple-pin]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const idx = Number(sel.dataset.simplePin);
        pins[idx].productId = Number(sel.value) || sel.value;
        notifyLiveChange();
      });
    });
  }

  function hydrateAndBindSection3() {
    const b = editor.config.brand;
    const m = editor.config.media;

    document.getElementById("inp-media-logo").value = b.logoUrl || "";
    document.getElementById("inp-media-hero-img").value = m.heroImage || "";
    document.getElementById("inp-media-hero-vid").value = m.heroVideo || "";
    document.getElementById("inp-media-drop-img").value = m.dropPoster || "";
    document.getElementById("inp-media-drop-vid").value = m.dropVideo || "";
    document.getElementById("inp-bento-calzado").value = m.bento.calzadoImg || "";
    document.getElementById("inp-bento-ropa").value = m.bento.ropaImg || "";
    document.getElementById("inp-bento-accesorios").value = m.bento.accesoriosImg || "";
    document.getElementById("inp-media-outfit").value = m.outfitImage || "";

    refreshMediaThumbnails();
    renderSimpleOutfitPins();

    const bindField = (id, setter) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        setter(el.value.trim());
        refreshMediaThumbnails();
        notifyLiveChange();
      });
    };

    bindField("inp-media-logo", (v) => (b.logoUrl = v));
    bindField("inp-media-hero-img", (v) => {
      m.heroImage = v;
      m.heroPoster = v;
    });
    bindField("inp-media-hero-vid", (v) => (m.heroVideo = v));
    bindField("inp-media-drop-img", (v) => (m.dropPoster = v));
    bindField("inp-media-drop-vid", (v) => (m.dropVideo = v));
    bindField("inp-bento-calzado", (v) => (m.bento.calzadoImg = v));
    bindField("inp-bento-ropa", (v) => (m.bento.ropaImg = v));
    bindField("inp-bento-accesorios", (v) => (m.bento.accesoriosImg = v));
    bindField("inp-media-outfit", (v) => (m.outfitImage = v));

    document.getElementById("btn-remove-logo").addEventListener("click", () => {
      b.logoUrl = "";
      document.getElementById("inp-media-logo").value = "";
      refreshMediaThumbnails();
      notifyLiveChange();
    });

    document.querySelectorAll("[data-hero-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        m.heroType = btn.dataset.heroMode;
        refreshMediaThumbnails();
        notifyLiveChange();
      });
    });

    document.querySelectorAll("[data-drop-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        m.dropType = btn.dataset.dropMode;
        refreshMediaThumbnails();
        notifyLiveChange();
      });
    });

    // Subida de archivos locales con miniatura al instante
    const uploadMap = {
      logo: { inp: "inp-media-logo", max: 360, set: (v) => (b.logoUrl = v) },
      heroImage: {
        inp: "inp-media-hero-img",
        max: 960,
        set: (v) => {
          m.heroImage = v;
          m.heroPoster = v;
          m.heroType = "image";
        }
      },
      dropPoster: {
        inp: "inp-media-drop-img",
        max: 900,
        set: (v) => {
          m.dropPoster = v;
          m.dropType = "image";
        }
      },
      bentoCalzado: { inp: "inp-bento-calzado", max: 720, set: (v) => (m.bento.calzadoImg = v) },
      bentoRopa: { inp: "inp-bento-ropa", max: 720, set: (v) => (m.bento.ropaImg = v) },
      bentoAccesorios: { inp: "inp-bento-accesorios", max: 720, set: (v) => (m.bento.accesoriosImg = v) },
      outfitImage: { inp: "inp-media-outfit", max: 900, set: (v) => (m.outfitImage = v) }
    };

    document.querySelectorAll("[data-media-upload]").forEach((fileInp) => {
      fileInp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        const cfg = uploadMap[fileInp.dataset.mediaUpload];
        if (!file || !cfg) return;
        const dataUrl = await fileToOptimizedImage(file, cfg.max, 0.84);
        cfg.set(dataUrl);
        document.getElementById(cfg.inp).value = dataUrl;
        refreshMediaThumbnails();
        notifyLiveChange();
        showToast("¡Foto actualizada en la vista previa!");
      });
    });
  }

  /* ========================================================================
     SECCIÓN 4: EFECTOS Y ANIMACIONES CON PRUEBA AL TOCAR (CLICK / TAP)
     ======================================================================== */
  function playTapDemoClass(el, className, durationMs) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    clearTimeout(el._tapTimer);
    el._tapTimer = setTimeout(() => {
      el.classList.remove(className);
    }, durationMs);
  }

  function hydrateAndBindSection4() {
    const a = editor.config.animations;
    const w = editor.config.widgets;
    const f = editor.config.features;

    function syncSection4UI() {
      document.querySelectorAll("[data-card-effect]").forEach((el) => {
        el.classList.toggle("is-selected", el.dataset.cardEffect === a.cardHover);
      });
      document.querySelectorAll("[data-btn-effect-wrap]").forEach((el) => {
        el.classList.toggle("is-selected", el.dataset.btnEffectWrap === a.buttonStyle);
      });
      document.querySelectorAll("[data-loader-choice]").forEach((el) => {
        el.classList.toggle("is-selected", el.dataset.loaderChoice === a.preloader);
      });
    }

    syncSection4UI();

    // 1. Mini-tarjetas de prueba de producto: animación al tocar (tap) + selección en vivo
    document.querySelectorAll("[data-card-effect]").forEach((card) => {
      card.addEventListener("click", () => {
        a.cardHover = card.dataset.cardEffect;
        syncSection4UI();
        playTapDemoClass(card, "is-tap-playing", 1050);
        notifyLiveChange();
        scrollPreviewTo("catalog");
      });
    });

    // Efecto 3D con mouse solo cuando hay puntero fino
    const demo3d = document.querySelector(".demo-hover-card--3d");
    if (demo3d && IS_FINE_POINTER) {
      demo3d.addEventListener("mousemove", (e) => {
        const r = demo3d.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        demo3d.style.transform = `perspective(500px) rotateX(${(-ny * 9).toFixed(1)}deg) rotateY(${(nx * 10).toFixed(1)}deg)`;
      });
      demo3d.addEventListener("mouseleave", () => {
        demo3d.style.transform = "";
      });
    }

    // 2. Mini botones de prueba de compra: animación al tocar (tap) + selección en vivo
    document.querySelectorAll("[data-btn-effect-wrap]").forEach((wrap) => {
      wrap.addEventListener("click", () => {
        a.buttonStyle = wrap.dataset.btnEffectWrap;
        syncSection4UI();
        playTapDemoClass(wrap, "is-tap-playing", 850);
        notifyLiveChange();
      });
    });

    const magBtn = document.getElementById("demo-magnetic-btn");
    if (magBtn && IS_FINE_POINTER) {
      magBtn.addEventListener("mousemove", (e) => {
        const r = magBtn.getBoundingClientRect();
        const rx = e.clientX - (r.left + r.width / 2);
        const ry = e.clientY - (r.top + r.height / 2);
        magBtn.style.transform = `translate(${(rx * 0.25).toFixed(1)}px, ${(ry * 0.3).toFixed(1)}px)`;
      });
      magBtn.addEventListener("mouseleave", () => {
        magBtn.style.transform = "";
      });
    }

    // 3. Tarjetas de Pantalla de Bienvenida: tocar la tarjeta o el botón reproduce la animación
    function triggerLoaderDemo(card, mode) {
      a.preloader = mode;
      syncSection4UI();
      notifyLiveChange();

      const stage = card ? card.querySelector(".mini-loader-stage") : null;
      if (stage) {
        playTapDemoClass(stage, "is-playing", 1400);
      }

      const frame = document.getElementById("live-store-iframe");
      if (frame && frame.contentWindow && mode !== "disabled") {
        frame.contentWindow.postMessage({ type: "VERTICE_PLAY_PRELOADER", mode }, "*");
      }
    }

    document.querySelectorAll("[data-loader-choice]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-play-loader]")) return;
        triggerLoaderDemo(card, card.dataset.loaderChoice);
      });
    });

    document.querySelectorAll("[data-play-loader]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const card = btn.closest("[data-loader-choice]");
        triggerLoaderDemo(card, btn.dataset.playLoader);
      });
    });

    // 4. Elementos Decorativos
    const swSeal = document.getElementById("sw-decor-seal");
    const inpSeal = document.getElementById("inp-decor-seal-text");
    swSeal.checked = w.rotatingSeal.enabled !== false;
    inpSeal.value = w.rotatingSeal.text || "";
    swSeal.addEventListener("change", () => {
      w.rotatingSeal.enabled = swSeal.checked;
      notifyLiveChange();
    });
    inpSeal.addEventListener("input", () => {
      w.rotatingSeal.text = inpSeal.value;
      notifyLiveChange();
    });

    const swGrid = document.getElementById("sw-decor-grid");
    const inpGridOp = document.getElementById("inp-decor-grid-opacity");
    swGrid.checked = w.techGrid.enabled !== false;
    inpGridOp.value = w.techGrid.opacity || 0.04;
    swGrid.addEventListener("change", () => {
      w.techGrid.enabled = swGrid.checked;
      notifyLiveChange();
    });
    inpGridOp.addEventListener("input", () => {
      w.techGrid.opacity = Number(inpGridOp.value);
      notifyLiveChange();
    });

    const swTicker = document.getElementById("sw-decor-ticker");
    const inpTicker = document.getElementById("inp-decor-ticker-text");
    swTicker.checked = w.ticker.enabled !== false;
    inpTicker.value = w.ticker.text || "";
    swTicker.addEventListener("change", () => {
      w.ticker.enabled = swTicker.checked;
      editor.config.layout.sectionsEnabled.ticker = swTicker.checked;
      document.getElementById("sw-sec-ticker").checked = swTicker.checked;
      notifyLiveChange();
    });
    inpTicker.addEventListener("input", () => {
      w.ticker.text = inpTicker.value;
      notifyLiveChange();
    });

    const swLabels = document.getElementById("sw-decor-labels");
    swLabels.checked = f.enableBlueprintOverlay !== false;
    swLabels.addEventListener("change", () => {
      f.enableBlueprintOverlay = swLabels.checked;
      notifyLiveChange();
    });

    const swWa = document.getElementById("sw-decor-wa");
    const selWaPos = document.getElementById("inp-decor-wa-pos");
    const inpWaMsg = document.getElementById("inp-decor-wa-msg");
    swWa.checked = w.floatingWhatsapp.enabled !== false;
    selWaPos.value = w.floatingWhatsapp.position || "right";
    inpWaMsg.value = w.floatingWhatsapp.welcomeMessage || "";

    swWa.addEventListener("change", () => {
      w.floatingWhatsapp.enabled = swWa.checked;
      notifyLiveChange();
    });
    selWaPos.addEventListener("change", () => {
      w.floatingWhatsapp.position = selWaPos.value;
      notifyLiveChange();
    });
    inpWaMsg.addEventListener("input", () => {
      w.floatingWhatsapp.welcomeMessage = inpWaMsg.value;
      notifyLiveChange();
    });
  }

  /* ========================================================================
     SECCIÓN 5: MIS PRODUCTOS + CONECTAR CON GOOGLE SHEETS
     ======================================================================== */
  function parseTableText(rawText) {
    const text = String(rawText || "").replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\r" && next === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
    if (field.length || row.length) {
      row.push(field);
      rows.push(row);
    }
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim());
    return rows.slice(1).reduce((acc, vals) => {
      if (vals.length === 1 && vals[0].trim() === "") return acc;
      const obj = {};
      headers.forEach((h, idx) => {
        if (h) obj[h] = vals[idx] !== undefined ? vals[idx].trim() : "";
      });
      acc.push(obj);
      return acc;
    }, []);
  }

  function renderProductsList() {
    const wrap = document.getElementById("products-cards-list");
    const totalBadge = document.getElementById("badge-products-total");
    if (!wrap) return;

    const list = editor.config.catalog.products || [];
    const visibleCount = list.filter((p) => p.active !== false).length;
    if (totalBadge) totalBadge.textContent = String(visibleCount);

    const sym = editor.config.checkout.currencySymbol || "$";
    const q = editor.prodSearch.trim().toLowerCase();
    const catF = editor.prodCatFilter;

    const filtered = list.filter((p) => {
      if (catF !== "Todas" && p.category !== catF) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.colorway}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      wrap.innerHTML = `<div class="p-6 text-center rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">No hay productos en esta vista.</div>`;
      return;
    }

    const catHuman = { Calzado: "Zapato", Ropa: "Ropa", Accesorios: "Accesorio" };

    wrap.innerHTML = filtered
      .map((p) => {
        const isVisible = p.active !== false;
        const dots = (p.colors || [])
          .slice(0, 4)
          .map(
            (c) =>
              `<span class="inline-block w-3 h-3 rounded-full border border-black/20" style="background:${c.hex};"></span>`
          )
          .join("");
        return `
          <div class="p-3 rounded-2xl border border-slate-200 bg-white flex flex-col min-[430px]:flex-row min-[430px]:items-center justify-between gap-2.5 ${isVisible ? "" : "opacity-55 bg-slate-50"}">
            <div class="flex items-center gap-3 min-w-0">
              <img src="${p.image}" alt="${p.name}" class="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0" onerror="this.src='Fotos/shoe-01.jpg'" />
              <div class="min-w-0">
                <div class="font-bold text-xs sm:text-sm text-[#0F1115] truncate">${p.name}</div>
                <div class="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                  <span>${catHuman[p.category] || p.category}</span>
                  <span>•</span>
                  <strong class="text-[#0F1115]">${sym}${p.price}</strong>
                  <span class="inline-flex gap-0.5 ml-1">${dots}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-1.5 shrink-0 pt-2 min-[430px]:pt-0 border-t min-[430px]:border-t-0 border-slate-100">
              <button
                type="button"
                data-toggle-vis="${p.id}"
                class="min-h-[34px] px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  isVisible
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-500 border-slate-200"
                }"
              >
                ${isVisible ? "Visible" : "Oculto"}
              </button>
              <button type="button" data-edit-item="${p.id}" class="min-h-[34px] px-3 py-1 rounded-lg border border-slate-200 hover:border-slate-900 text-xs font-semibold">Editar</button>
              <button type="button" data-del-item="${p.id}" class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600" title="Eliminar">✕</button>
            </div>
          </div>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-toggle-vis]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = list.find((p) => String(p.id) === String(btn.dataset.toggleVis));
        if (!item) return;
        item.active = !item.active;
        editor.config.catalog.source = "local";
        refreshSourceSwitches();
        renderProductsList();
        notifyLiveChange();
      });
    });

    wrap.querySelectorAll("[data-edit-item]").forEach((btn) => {
      btn.addEventListener("click", () => openProductModal(btn.dataset.editItem));
    });

    wrap.querySelectorAll("[data-del-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = list.find((p) => String(p.id) === String(btn.dataset.delItem));
        if (!item) return;
        if (window.confirm(`¿Quieres quitar "${item.name}" de tu tienda?`)) {
          editor.config.catalog.products = list.filter((p) => String(p.id) !== String(item.id));
          editor.config.catalog.source = "local";
          refreshSourceSwitches();
          renderProductsList();
          notifyLiveChange();
          showToast("Producto eliminado.");
        }
      });
    });
  }

  function refreshSourceSwitches() {
    const src = editor.config.catalog.source || "local";
    document.querySelectorAll("[data-source-switch]").forEach((btn) => {
      const on = btn.dataset.sourceSwitch === src;
      btn.className = `px-3 py-1.5 rounded-md ${on ? "bg-[#0F1115] text-white" : "text-slate-600"}`;
    });
  }

  /* Modal Guiado de Producto */
  function syncModalForProductType(type, currentFit = null, applyDefaultSizes = false) {
    document.getElementById("prod-category").value = type;
    document.querySelectorAll("[data-pick-type]").forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.pickType === type);
    });

    const fitSel = document.getElementById("prod-fit");
    const opts = FIT_BY_TYPE[type] || FIT_BY_TYPE.Calzado;
    fitSel.innerHTML = opts.map((f) => `<option value="${f}">${f}</option>`).join("");
    if (currentFit && opts.includes(currentFit)) fitSel.value = currentFit;

    const sizesInp = document.getElementById("prod-sizes");
    if (applyDefaultSizes) {
      sizesInp.value =
        type === "Calzado"
          ? "38, 39, 40, 41, 42, 43, 44"
          : type === "Ropa"
          ? "S, M, L, XL"
          : "Talla Única";
    }
    renderModalChips(type);
  }

  function renderModalChips(type) {
    const wrap = document.getElementById("prod-size-chips");
    const inp = document.getElementById("prod-sizes");
    const activeSet = inp.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const list = SIZE_CHIPS_BY_TYPE[type] || SIZE_CHIPS_BY_TYPE.Calzado;

    wrap.innerHTML = list
      .map((sz) => {
        const on = activeSet.includes(sz);
        return `<button type="button" data-sz-chip="${sz}" class="min-h-[38px] min-w-[40px] px-3 py-1.5 rounded-lg border text-xs font-bold ${on ? "bg-[#0F1115] text-white border-[#0F1115]" : "bg-white text-slate-600 border-slate-200"}">${sz}</button>`;
      })
      .join("");

    wrap.querySelectorAll("[data-sz-chip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sz = btn.dataset.szChip;
        let arr = inp.value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        arr = arr.includes(sz) ? arr.filter((x) => x !== sz) : [...arr, sz];
        inp.value = arr.join(", ");
        renderModalChips(type);
      });
    });
  }

  function renderModalColors() {
    const wrap = document.getElementById("prod-swatches-wrap");
    wrap.innerHTML = editor.modalColors
      .map(
        (c, i) => `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold">
          <span class="w-3.5 h-3.5 rounded-full border border-black/20" style="background:${c.hex};"></span>
          <span>${c.name}</span>
          <button type="button" data-rm-col="${i}" class="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-rose-600">✕</button>
        </span>
      `
      )
      .join("");

    wrap.querySelectorAll("[data-rm-col]").forEach((btn) => {
      btn.addEventListener("click", () => {
        editor.modalColors.splice(Number(btn.dataset.rmCol), 1);
        renderModalColors();
      });
    });
  }

  function openProductModal(editId = null) {
    const modal = document.getElementById("product-modal");
    const list = editor.config.catalog.products || [];
    const existing = editId !== null ? list.find((p) => String(p.id) === String(editId)) : null;

    document.getElementById("prod-id").value = existing ? existing.id : "";
    document.getElementById("prod-name").value = existing ? existing.name : "";
    document.getElementById("prod-brand").value =
      existing ? existing.brand : editor.config.brand.name || "Mi Marca";
    document.getElementById("prod-price").value = existing ? existing.price : "";
    document.getElementById("prod-colorway").value = existing ? existing.colorway : "";
    document.getElementById("prod-sizes").value = existing
      ? (existing.sizes || []).join(", ")
      : "38, 39, 40, 41, 42, 43, 44";
    document.getElementById("prod-image").value = existing ? existing.image : "Fotos/shoe-01.jpg";
    document.getElementById("prod-image-hover").value = existing ? existing.imageHover || "" : "";
    document.getElementById("prod-desc").value = existing ? existing.description : "";

    const activeChk = document.getElementById("prod-active");
    activeChk.checked = existing ? existing.active !== false : true;
    document.getElementById("lbl-modal-visible").textContent = activeChk.checked
      ? "Visible para tus clientes"
      : "Oculto temporalmente";

    document.getElementById("modal-thumb-1").src =
      document.getElementById("prod-image").value || "Fotos/shoe-01.jpg";
    const hImg = document.getElementById("prod-image-hover").value;
    const t2 = document.getElementById("modal-thumb-2");
    t2.src = hImg || "Fotos/hero-streetwear.jpg";
    t2.classList.toggle("opacity-60", !hImg);

    editor.modalColors =
      existing && Array.isArray(existing.colors) && existing.colors.length
        ? deepClone(existing.colors)
        : [{ name: "Negro", hex: "#111111" }];
    renderModalColors();

    const type = existing ? existing.category : "Calzado";
    syncModalForProductType(type, existing ? existing.fit : null, !existing);

    document.getElementById("product-modal-title").textContent = existing
      ? `Editar: ${existing.name}`
      : "Agregar Producto Nuevo";

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeProductModal() {
    const modal = document.getElementById("product-modal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  function hydrateAndBindSection5() {
    // Sub-pestañas Lista / Google Sheets
    document.querySelectorAll("[data-prod-subtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.prodSubtab;
        document.querySelectorAll("[data-prod-subtab]").forEach((b) => {
          const on = b === btn;
          b.className = on
            ? "prod-subtab-btn min-h-[38px] py-2 rounded-lg bg-white text-[#0F1115] shadow-2xs text-xs font-bold"
            : "prod-subtab-btn min-h-[38px] py-2 rounded-lg text-slate-600 text-xs font-bold";
        });
        document.getElementById("subpanel-lista").classList.toggle("hidden", key !== "lista");
        document.getElementById("subpanel-sheets").classList.toggle("hidden", key !== "sheets");
      });
    });

    document.getElementById("btn-add-new-product").addEventListener("click", () => openProductModal(null));
    document.getElementById("close-product-modal").addEventListener("click", closeProductModal);
    document.getElementById("cancel-product-modal").addEventListener("click", closeProductModal);

    document.getElementById("inp-prod-search").addEventListener("input", (e) => {
      editor.prodSearch = e.target.value;
      renderProductsList();
    });

    document.querySelectorAll("[data-prod-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        editor.prodCatFilter = btn.dataset.prodCat;
        document.querySelectorAll("[data-prod-cat]").forEach((b) => {
          b.className =
            b === btn
              ? "min-h-[34px] px-3.5 py-1.5 rounded-full bg-[#0F1115] text-white text-xs font-bold shrink-0"
              : "min-h-[34px] px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold shrink-0";
        });
        renderProductsList();
      });
    });

    // Modal handlers
    document.querySelectorAll("[data-pick-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.pickType;
        const isNew = !document.getElementById("prod-id").value;
        syncModalForProductType(type, null, true);
        if (isNew) {
          const defaultImg =
            type === "Ropa"
              ? "Fotos/lookbook-urban.jpg"
              : type === "Accesorios"
              ? "Fotos/packaging-delivery.jpg"
              : "Fotos/shoe-01.jpg";
          document.getElementById("prod-image").value = defaultImg;
          document.getElementById("modal-thumb-1").src = defaultImg;
        }
      });
    });

    document.getElementById("prod-sizes").addEventListener("input", () => {
      renderModalChips(document.getElementById("prod-category").value);
    });

    document.getElementById("prod-active").addEventListener("change", (e) => {
      document.getElementById("lbl-modal-visible").textContent = e.target.checked
        ? "Visible para tus clientes"
        : "Oculto temporalmente";
    });

    document.getElementById("prod-image").addEventListener("input", (e) => {
      if (e.target.value.trim()) document.getElementById("modal-thumb-1").src = e.target.value.trim();
    });

    document.getElementById("prod-image-hover").addEventListener("input", (e) => {
      const v = e.target.value.trim();
      const t2 = document.getElementById("modal-thumb-2");
      if (v) t2.src = v;
      t2.classList.toggle("opacity-60", !v);
    });

    document.getElementById("prod-file-1").addEventListener("change", async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const url = await fileToOptimizedImage(f, 640, 0.84);
      document.getElementById("prod-image").value = url;
      document.getElementById("modal-thumb-1").src = url;
    });

    document.getElementById("prod-file-2").addEventListener("change", async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const url = await fileToOptimizedImage(f, 640, 0.84);
      document.getElementById("prod-image-hover").value = url;
      const t2 = document.getElementById("modal-thumb-2");
      t2.src = url;
      t2.classList.remove("opacity-60");
    });

    document.getElementById("btn-add-swatch").addEventListener("click", () => {
      const nameInp = document.getElementById("inp-swatch-name");
      const hexInp = document.getElementById("inp-swatch-hex");
      editor.modalColors.push({
        name: nameInp.value.trim() || "Color",
        hex: hexInp.value.toUpperCase()
      });
      nameInp.value = "";
      renderModalColors();
    });

    document.getElementById("product-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const list = editor.config.catalog.products;
      const existingId = document.getElementById("prod-id").value;
      const idx = existingId ? list.findIndex((p) => String(p.id) === String(existingId)) : list.length;
      const padded = String((idx >= 0 ? idx : list.length) + 1).padStart(3, "0");

      const rec = sanitizeProduct(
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
          colors: editor.modalColors.length
            ? deepClone(editor.modalColors)
            : [{ name: "Original", hex: "#111111" }],
          image: document.getElementById("prod-image").value || "Fotos/shoe-01.jpg",
          imageHover: document.getElementById("prod-image-hover").value || "",
          description: document.getElementById("prod-desc").value,
          isNewDrop: true,
          active: document.getElementById("prod-active").checked
        },
        idx >= 0 ? idx : list.length
      );

      if (existingId && idx >= 0) list[idx] = rec;
      else list.unshift(rec);

      editor.config.catalog.source = "local";
      refreshSourceSwitches();
      renderProductsList();
      closeProductModal();
      notifyLiveChange();
      scrollPreviewTo("catalog");
      showToast(existingId ? "¡Producto actualizado!" : "¡Producto agregado a tu tienda!");
    });

    // Sub-pestaña Google Sheets
    const sheetsInp = document.getElementById("inp-sheets-link");
    sheetsInp.value = editor.config.catalog.googleSheetCsvUrl || "";
    sheetsInp.addEventListener("input", () => {
      editor.config.catalog.googleSheetCsvUrl = sheetsInp.value.trim();
      notifyLiveChange();
    });

    refreshSourceSwitches();

    document.querySelectorAll("[data-source-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        editor.config.catalog.source = btn.dataset.sourceSwitch;
        refreshSourceSwitches();
        notifyLiveChange();
      });
    });

    document.getElementById("btn-sample-sheets").addEventListener("click", () => {
      sheetsInp.value = SAMPLE_SHEET_URL;
      editor.config.catalog.googleSheetCsvUrl = SAMPLE_SHEET_URL;
      notifyLiveChange();
      showToast("Enlace de ejemplo cargado. Toca 'Probar Conexión'.");
    });

    document.getElementById("btn-test-sheets").addEventListener("click", async () => {
      const box = document.getElementById("sheets-feedback-box");
      const url = sheetsInp.value.trim();
      if (!url) {
        box.className = "p-3.5 rounded-xl border text-xs bg-amber-50 border-amber-200 text-amber-800";
        box.textContent = "Pega primero el enlace de tu hoja de Google Sheets.";
        box.classList.remove("hidden");
        return;
      }

      box.className = "p-3.5 rounded-xl border text-xs bg-slate-50 border-slate-200 text-slate-600";
      box.textContent = "Conectando con tu hoja de Google Sheets...";
      box.classList.remove("hidden");

      try {
        const resp = await fetch(url, { cache: "no-store" });
        if (!resp.ok) throw new Error("No disponible");
        const rows = parseTableText(await resp.text());
        if (!rows.length) throw new Error("Sin productos encontrados");

        const activeCount = rows.filter((r) => String(r.active || "TRUE").toUpperCase() === "TRUE").length;
        box.className =
          "p-3.5 rounded-xl border text-xs bg-emerald-50 border-emerald-200 text-emerald-900 space-y-2";
        box.innerHTML = `
          <div><strong>¡Conexión exitosa!</strong> Encontramos <strong>${activeCount}</strong> productos listos para mostrar.</div>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="btn-use-sheets-live" class="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white font-bold">Usar esta hoja ahora</button>
            <button type="button" id="btn-copy-sheets-list" class="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-white border border-emerald-300 font-bold">Traer a mi lista manual</button>
          </div>
        `;

        document.getElementById("btn-use-sheets-live").addEventListener("click", () => {
          editor.config.catalog.source = "sheets";
          refreshSourceSwitches();
          notifyLiveChange();
          showToast("¡Tu tienda ya está conectada a Google Sheets!");
        });

        document.getElementById("btn-copy-sheets-list").addEventListener("click", () => {
          editor.config.catalog.products = rows.map(sanitizeProduct);
          editor.config.catalog.source = "local";
          refreshSourceSwitches();
          renderProductsList();
          notifyLiveChange();
          showToast("¡Productos copiados a tu lista manual!");
        });
      } catch (_) {
        box.className = "p-3.5 rounded-xl border text-xs bg-rose-50 border-rose-200 text-rose-800";
        box.textContent =
          "No pudimos leer esa hoja. Revisa que esté publicada en la web desde Archivo → Compartir → Publicar en la web.";
      }
    });

    renderProductsList();
  }

  /* ========================================================================
     ACCIONES DE GUARDADO, APERTURA Y DESCARGA (ESCRITORIO + BARRA MÓVIL FIJA)
     ======================================================================== */
  function downloadConfigFile() {
    syncDerivedFields();
    const content = [
      "// config.js — Archivo de configuración de tu tienda (VÉRTICE by Smachina)",
      `const STORE_CONFIG = ${JSON.stringify(editor.config, null, 2)};`,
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
    showToast("¡Archivo config.js descargado!");
  }

  function resetToOriginalDesign() {
    if (window.confirm("¿Seguro que deseas volver al diseño y catálogo original?")) {
      localStorage.removeItem(SAAS_STORAGE_KEY);
      window.location.reload();
    }
  }

  function bindTopAndBottomActions() {
    document.querySelectorAll("[data-editor-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.editorTab));
    });

    const onClick = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", fn);
    };

    // Botones Escritorio
    onClick("btn-save-changes", () => saveConfigNow(true));
    onClick("btn-open-fullscreen", () => saveConfigNow(false));
    onClick("btn-download-config", () => {
      saveConfigNow(false);
      downloadConfigFile();
    });
    onClick("btn-reset-original", resetToOriginalDesign);

    // Botones Fijos Móvil (< 1024px)
    onClick("btn-save-changes-mobile", () => saveConfigNow(true));
    onClick("btn-open-fullscreen-mobile", () => saveConfigNow(false));
    onClick("btn-download-config-mobile", () => {
      saveConfigNow(false);
      downloadConfigFile();
    });
    onClick("btn-reset-original-mobile", resetToOriginalDesign);
  }

  document.addEventListener("DOMContentLoaded", () => {
    refreshIcons();
    syncDerivedFields();
    initPreviewToolbar();
    hydrateSection1();
    bindSection1();
    hydrateAndBindSection2();
    hydrateAndBindSection3();
    hydrateAndBindSection4();
    hydrateAndBindSection5();
    bindTopAndBottomActions();
  });
})();
