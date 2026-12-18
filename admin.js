/* ==========================================================================
   VÉRTICE SAAS MARCA BLANCA — NO-CODE VISUAL ADMIN CONTROLLER (admin.js)
   Sincronización en tiempo real con localStorage (VERTICE_SAAS_CONFIG)
   y exportación directa de config.js listo para producción en Vercel.
   ========================================================================== */

(function () {
  "use strict";

  const SAAS_STORAGE_KEY = "VERTICE_SAAS_CONFIG";
  const DEFAULT_SAMPLE_SHEET_URL =
    (window.STORE_CONFIG &&
      window.STORE_CONFIG.catalog &&
      window.STORE_CONFIG.catalog.sampleGoogleSheetCsvUrl) ||
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRY-2OjC98pBpCHggTND3MV_NcDdTFQfJS8rXVne0wPySClHJ2s8QdA5eDNRWYjT77LOACopyJ2fQwL/pub?output=csv";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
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

  function sanitizeCatalogProductForAdmin(item, idx) {
    const padded = String(idx + 1).padStart(3, "0");
    let category = String(item.category || "Calzado").trim();
    const lowerCat = category.toLowerCase();
    if (
      [
        "terrace & low-profile",
        "court & high-top",
        "techwear & y2k",
        "skate & chunky",
        "zapatos",
        "sneakers"
      ].includes(lowerCat)
    ) {
      category = "Calzado";
    } else if (lowerCat === "ropa") {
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

    return {
      id: item.id !== undefined && item.id !== "" ? item.id : Date.now() + idx,
      itemCode: item.itemCode || `#${padded}`,
      name: String(item.name || `Producto #${padded}`).trim(),
      brand: String(item.brand || "Marca").trim(),
      category,
      colorway: String(item.colorway || "Estándar").trim(),
      price: Number(item.price) || 0,
      sizes,
      image: String(item.image || "Fotos/shoe-01.jpg").trim(),
      sku: String(item.sku || `SKU-${padded}`).trim(),
      description: String(item.description || "").trim(),
      active:
        item.active === undefined
          ? true
          : item.active === true || String(item.active).trim().toUpperCase() === "TRUE"
    };
  }

  function buildInitialAdminConfig() {
    const baseFileCfg = window.STORE_CONFIG ? deepClone(window.STORE_CONFIG) : {};
    const fallbackProducts = Array.isArray(window.CATALOG_PRODUCTS)
      ? window.CATALOG_PRODUCTS.map(sanitizeCatalogProductForAdmin)
      : [];

    let saved = null;
    try {
      const raw = localStorage.getItem(SAAS_STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (err) {
      console.warn("[Admin] Error al leer VERTICE_SAAS_CONFIG:", err);
    }

    const mergedBrand = Object.assign(
      {
        name: "VÉRTICE",
        subtitle: "STUDIO",
        fullName: "VÉRTICE STUDIO",
        tagline: "CALZADO, ROPA Y ACCESORIOS • EDICIÓN CURADA",
        heroDescription:
          "Piezas seleccionadas de calzado, indumentaria y accesorios con disponibilidad inmediata y atención directa por WhatsApp.",
        logoUrl: "",
        location: "Caracas, Distrito Capital, Venezuela",
        coordinates: "10.4806° N, 66.9036° W",
        seriesLabel: "COLECCIÓN 01",
        badgeText: "CATÁLOGO VERIFICADO • CALZADO • ROPA • ACCESORIOS •",
        instagram: "@vertice.studio",
        schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
      },
      baseFileCfg.brand || {},
      (saved && saved.brand) || {}
    );

    const mergedTheme = Object.assign(
      {
        bgMain: "#F8F9FA",
        bgSection: "#FFFFFF",
        bgCard: "#FFFFFF",
        borderTech: "#E2E8F0",
        textMain: "#111111",
        textMuted: "#64748B",
        bgDark: "#0A0A0A",
        accent: "#FF4500",
        accentHover: "#E03D00"
      },
      baseFileCfg.theme || {},
      (saved && saved.theme) || {}
    );

    const mergedCheckout = Object.assign(
      {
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
      baseFileCfg.checkout || {},
      (saved && saved.checkout) || {}
    );

    const mergedFeatures = Object.assign(
      {
        enablePreloader: false,
        enableCustomCursor: false,
        enableBlueprintOverlay: true,
        enableSpecializedViewer: true,
        enableWeeklyDrop: true,
        enableVaultSection: true
      },
      baseFileCfg.features || {},
      (saved && saved.features) || {}
    );

    const mergedMedia = Object.assign(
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
      baseFileCfg.media || {},
      (saved && saved.media) || {}
    );

    const rawCatalog = Object.assign(
      {
        source: "local",
        googleSheetCsvUrl: "",
        sampleGoogleSheetCsvUrl: DEFAULT_SAMPLE_SHEET_URL,
        products: null
      },
      baseFileCfg.catalog || {},
      (saved && saved.catalog) || {}
    );

    const productsList =
      Array.isArray(rawCatalog.products) && rawCatalog.products.length > 0
        ? rawCatalog.products.map(sanitizeCatalogProductForAdmin)
        : fallbackProducts;

    return {
      brand: mergedBrand,
      theme: mergedTheme,
      checkout: mergedCheckout,
      features: mergedFeatures,
      media: mergedMedia,
      catalog: {
        source: rawCatalog.source === "sheets" ? "sheets" : "local",
        googleSheetCsvUrl: String(rawCatalog.googleSheetCsvUrl || "").trim(),
        sampleGoogleSheetCsvUrl: DEFAULT_SAMPLE_SHEET_URL,
        products: productsList
      }
    };
  }

  const adminState = {
    activeTab: "brand",
    productSearch: "",
    productCategoryFilter: "Todas",
    config: buildInitialAdminConfig()
  };

  /* ========================================================================
     UTILIDADES VISUALES & COMPRESIÓN DE IMAGEN BASE64 PARA LOCALSTORAGE
     ======================================================================== */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  let toastTimeout = null;
  function showAdminToast(message) {
    const toast = document.getElementById("admin-toast");
    const msg = document.getElementById("admin-toast-msg");
    if (!toast || !msg) return;

    msg.textContent = message;
    toast.classList.remove("opacity-0", "translate-y-2");
    toast.classList.add("opacity-100", "translate-y-0");

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add("opacity-0", "translate-y-2");
      toast.classList.remove("opacity-100", "translate-y-0");
    }, 2600);
  }

  function fileToOptimizedDataUrl(file, maxSide = 640, quality = 0.84) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("Archivo vacío"));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
      reader.onload = () => {
        const dataUrl = reader.result;
        // Si es SVG o muy liviana (< 120 KB), usar directo sin recodificar
        if (file.type === "image/svg+xml" || file.size < 120 * 1024) {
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
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const outMime = file.type === "image/png" ? "image/png" : "image/jpeg";
          resolve(canvas.toDataURL(outMime, quality));
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function persistConfigToLocalStorage(silent = false) {
    const cfg = adminState.config;
    cfg.brand.fullName = [cfg.brand.name, cfg.brand.subtitle].filter(Boolean).join(" ").trim();
    cfg.theme.accentHover = darkenHexColor(cfg.theme.accent);

    try {
      localStorage.setItem(SAAS_STORAGE_KEY, JSON.stringify(cfg));
      if (!silent) {
        showAdminToast("Cambios guardados en tiempo real.");
      }
      return true;
    } catch (err) {
      console.error("[Admin] Error al guardar en localStorage:", err);
      showAdminToast("Imagen demasiado pesada para localStorage. Usa una URL o foto más liviana.");
      return false;
    }
  }

  /* ========================================================================
     NAVEGACIÓN DE PESTAÑAS (SIDEBAR)
     ======================================================================== */
  const TAB_META = {
    brand: {
      title: "Identidad y Marca",
      subtitle: "Personaliza nombre, logo, color activo, WhatsApp y módulos de tu tienda."
    },
    products: {
      title: "Gestor de Productos",
      subtitle: "Administra zapatos, ropa y accesorios sin código o conecta Google Sheets."
    },
    guide: {
      title: "Guía Rápida / Tutorial",
      subtitle: "Aprende a configurar colores, catálogo y WhatsApp en menos de 3 minutos."
    }
  };

  function switchTab(tabKey) {
    adminState.activeTab = tabKey;

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.adminTab === tabKey);
    });

    ["brand", "products", "guide"].forEach((key) => {
      const panel = document.getElementById(`tab-panel-${key}`);
      if (panel) {
        panel.classList.toggle("hidden", key !== tabKey);
      }
    });

    const meta = TAB_META[tabKey] || TAB_META.brand;
    const titleEl = document.getElementById("topbar-tab-title");
    const subEl = document.getElementById("topbar-tab-subtitle");
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.subtitle;
  }

  /* ========================================================================
     PESTAÑA 1: IDENTIDAD, COLOR ACTIVO, MÓDULOS Y VISTA PREVIA EN VIVO
     ======================================================================== */
  function applyAdminAccentUI(hexColor) {
    const cleanHex = /^#[0-9a-fA-F]{6}$/.test(hexColor) ? hexColor.toUpperCase() : "#FF4500";
    adminState.config.theme.accent = cleanHex;
    adminState.config.theme.accentHover = darkenHexColor(cleanHex);

    document.documentElement.style.setProperty("--admin-accent", cleanHex);

    const picker = document.getElementById("inp-accent-picker");
    const hexInp = document.getElementById("inp-accent-hex");
    const badge = document.getElementById("preview-hex-badge");

    if (picker && picker.value.toUpperCase() !== cleanHex) picker.value = cleanHex;
    if (hexInp && hexInp.value.toUpperCase() !== cleanHex) hexInp.value = cleanHex;
    if (badge) badge.textContent = cleanHex;

    document.querySelectorAll("[data-color-preset]").forEach((btn) => {
      const preset = String(btn.dataset.colorPreset || "").toUpperCase();
      btn.classList.toggle("is-selected", preset === cleanHex);
    });
  }

  function updateLivePreview() {
    const b = adminState.config.brand;
    const c = adminState.config.checkout;
    const f = adminState.config.features;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    const nameVal = b.name || "MI TIENDA";
    const subVal = b.subtitle ? (b.subtitle.endsWith(".") ? b.subtitle : `${b.subtitle}.`) : "";

    setTxt("prev-brand-name", nameVal);
    setTxt("prev-hero-name", nameVal);
    setTxt("prev-hero-sub", subVal);
    setTxt("prev-tagline", b.tagline || "CALZADO, ROPA Y ACCESORIOS");
    setTxt(
      "prev-hero-desc",
      b.heroDescription || "Catálogo online con pedidos directos a tu WhatsApp."
    );
    setTxt("prev-wa-display", `WA: ${c.whatsappNumber || "Sin número"}`);

    const logoImg = document.getElementById("prev-logo-img");
    const monogram = document.getElementById("prev-logo-monogram");
    if (b.logoUrl && b.logoUrl.trim()) {
      if (logoImg) {
        logoImg.src = b.logoUrl.trim();
        logoImg.classList.remove("hidden");
      }
      if (monogram) monogram.classList.add("hidden");
    } else {
      if (logoImg) logoImg.classList.add("hidden");
      if (monogram) {
        monogram.textContent = nameVal.trim().charAt(0).toUpperCase() || "V";
        monogram.classList.remove("hidden");
      }
    }

    const pillsWrap = document.getElementById("prev-modules-pills");
    if (pillsWrap) {
      const modules = [
        ["Visor", f.enableSpecializedViewer !== false],
        ["Drop", f.enableWeeklyDrop !== false],
        ["Overlay", f.enableBlueprintOverlay !== false]
      ];
      pillsWrap.innerHTML = modules
        .map(
          ([label, on]) => `
          <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
            on
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-100 text-slate-400 border-slate-200 line-through"
          }">
            ${label}: ${on ? "ON" : "OFF"}
          </span>
        `
        )
        .join("");
    }
  }

  function hydrateBrandTabInputs() {
    const b = adminState.config.brand;
    const c = adminState.config.checkout;
    const f = adminState.config.features;

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val ?? "";
    };

    setVal("inp-brand-name", b.name);
    setVal("inp-brand-subtitle", b.subtitle);
    setVal("inp-brand-tagline", b.tagline);
    setVal("inp-hero-desc", b.heroDescription);
    setVal("inp-whatsapp", c.whatsappNumber);
    setVal("inp-location", b.location);
    setVal("inp-instagram", b.instagram);
    setVal("inp-schedule", b.schedule);
    setVal("inp-logo-url", b.logoUrl);

    const setCheck = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.checked = val !== false;
    };

    setCheck("sw-specialized-viewer", f.enableSpecializedViewer);
    setCheck("sw-weekly-drop", f.enableWeeklyDrop);
    setCheck("sw-blueprint-overlay", f.enableBlueprintOverlay);
    setCheck("sw-vault-section", f.enableVaultSection);

    applyAdminAccentUI(adminState.config.theme.accent || "#FF4500");
    updateLivePreview();
  }

  function bindBrandTabEvents() {
    const bindInput = (id, setter) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        setter(el.value);
        updateLivePreview();
      });
    };

    bindInput("inp-brand-name", (v) => {
      adminState.config.brand.name = v.trim();
    });
    bindInput("inp-brand-subtitle", (v) => {
      adminState.config.brand.subtitle = v.trim();
    });
    bindInput("inp-brand-tagline", (v) => {
      adminState.config.brand.tagline = v.trim();
    });
    bindInput("inp-hero-desc", (v) => {
      adminState.config.brand.heroDescription = v.trim();
    });
    bindInput("inp-whatsapp", (v) => {
      adminState.config.checkout.whatsappNumber = v.replace(/[^0-9]/g, "");
    });
    bindInput("inp-location", (v) => {
      adminState.config.brand.location = v.trim();
    });
    bindInput("inp-instagram", (v) => {
      adminState.config.brand.instagram = v.trim();
    });
    bindInput("inp-schedule", (v) => {
      adminState.config.brand.schedule = v.trim();
    });
    bindInput("inp-logo-url", (v) => {
      adminState.config.brand.logoUrl = v.trim();
    });

    const logoFileInp = document.getElementById("inp-logo-file");
    if (logoFileInp) {
      logoFileInp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await fileToOptimizedDataUrl(file, 360, 0.88);
          adminState.config.brand.logoUrl = dataUrl;
          const urlInp = document.getElementById("inp-logo-url");
          if (urlInp) urlInp.value = dataUrl;
          updateLivePreview();
          showAdminToast("Logo cargado correctamente.");
        } catch (_) {
          showAdminToast("No se pudo cargar la imagen del logo.");
        }
      });
    }

    const clearLogoBtn = document.getElementById("clear-logo-btn");
    if (clearLogoBtn) {
      clearLogoBtn.addEventListener("click", () => {
        adminState.config.brand.logoUrl = "";
        const urlInp = document.getElementById("inp-logo-url");
        if (urlInp) urlInp.value = "";
        updateLivePreview();
      });
    }

    document.querySelectorAll("[data-color-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyAdminAccentUI(btn.dataset.colorPreset);
        updateLivePreview();
      });
    });

    const picker = document.getElementById("inp-accent-picker");
    if (picker) {
      picker.addEventListener("input", () => {
        applyAdminAccentUI(picker.value);
        updateLivePreview();
      });
    }

    const hexInp = document.getElementById("inp-accent-hex");
    if (hexInp) {
      hexInp.addEventListener("input", () => {
        let val = hexInp.value.trim();
        if (val && !val.startsWith("#")) val = `#${val}`;
        if (/^#[0-9a-fA-F]{6}$/.test(val)) {
          applyAdminAccentUI(val);
          updateLivePreview();
        }
      });
    }

    const bindSwitch = (id, featureKey) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        adminState.config.features[featureKey] = Boolean(el.checked);
        updateLivePreview();
      });
    };

    bindSwitch("sw-specialized-viewer", "enableSpecializedViewer");
    bindSwitch("sw-weekly-drop", "enableWeeklyDrop");
    bindSwitch("sw-blueprint-overlay", "enableBlueprintOverlay");
    bindSwitch("sw-vault-section", "enableVaultSection");
  }

  /* ========================================================================
     PESTAÑA 2: GESTOR DE PRODUCTOS + CONEXIÓN GOOGLE SHEETS CSV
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

  function updateCatalogSourcePills() {
    const src = adminState.config.catalog.source || "local";
    document.querySelectorAll("[data-catalog-source]").forEach((btn) => {
      const active = btn.dataset.catalogSource === src;
      btn.classList.toggle("bg-[#111111]", active);
      btn.classList.toggle("text-white", active);
      btn.classList.toggle("text-slate-600", !active);
    });
  }

  function updateProductsCountBadge() {
    const badge = document.getElementById("sidebar-products-badge");
    if (!badge) return;
    const list = adminState.config.catalog.products || [];
    const activeCount = list.filter((p) => p.active !== false).length;
    badge.textContent = `${activeCount}/${list.length}`;
  }

  function renderProductsTable() {
    const tbody = document.getElementById("admin-products-tbody");
    if (!tbody) return;

    updateProductsCountBadge();

    const list = adminState.config.catalog.products || [];
    const q = adminState.productSearch.trim().toLowerCase();
    const catFilter = adminState.productCategoryFilter;

    const filtered = list.filter((p) => {
      if (catFilter !== "Todas" && p.category !== catFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.sku} ${p.colorway}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="py-12 text-center text-xs text-slate-500">
            No hay productos que coincidan con este filtro. Haz clic en <strong>"Agregar Producto"</strong> para crear uno nuevo.
          </td>
        </tr>
      `;
      return;
    }

    const catBadgeStyles = {
      Calzado: "bg-blue-50 text-blue-700 border-blue-200",
      Ropa: "bg-purple-50 text-purple-700 border-purple-200",
      Accesorios: "bg-amber-50 text-amber-700 border-amber-200"
    };

    tbody.innerHTML = filtered
      .map((prod) => {
        const isOn = prod.active !== false;
        const badgeCls =
          catBadgeStyles[prod.category] || "bg-slate-100 text-slate-700 border-slate-200";
        const sizesBadges = (prod.sizes || [])
          .map(
            (s) =>
              `<span class="inline-block px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[10px] text-slate-700">${s}</span>`
          )
          .join(" ");

        return `
          <tr class="hover:bg-slate-50/70 transition-colors ${isOn ? "" : "opacity-55"}">
            <td class="py-3 px-4">
              <div class="flex items-center gap-3">
                <img
                  src="${prod.image}"
                  alt="${prod.name}"
                  class="w-11 h-11 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
                  onerror="this.src='Fotos/shoe-01.jpg'"
                />
                <div class="min-w-0">
                  <div class="font-bold text-sm text-[#111111] truncate max-w-[220px]">${prod.name}</div>
                  <div class="text-xs text-slate-500 truncate max-w-[220px]">${prod.colorway} • <span class="font-mono text-[11px]">${prod.sku}</span></div>
                </div>
              </div>
            </td>

            <td class="py-3 px-4">
              <span class="inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${badgeCls}">
                ${prod.category}
              </span>
              <div class="text-xs text-slate-500 font-medium mt-0.5">${prod.brand}</div>
            </td>

            <td class="py-3 px-4">
              <div class="flex flex-wrap gap-1 max-w-[220px]">${sizesBadges}</div>
            </td>

            <td class="py-3 px-4 font-bold text-sm text-[#111111] whitespace-nowrap">
              $${prod.price} <span class="text-[10px] font-mono font-normal text-slate-400">USD</span>
            </td>

            <td class="py-3 px-4 text-center">
              <button
                type="button"
                data-toggle-active="${prod.id}"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[11px] font-bold transition-colors ${
                  isOn
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                    : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                }"
              >
                <span class="w-1.5 h-1.5 rounded-full ${isOn ? "bg-emerald-500" : "bg-slate-400"}"></span>
                <span>${isOn ? "TRUE" : "FALSE"}</span>
              </button>
            </td>

            <td class="py-3 px-4 text-right whitespace-nowrap">
              <div class="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  data-edit-prod="${prod.id}"
                  class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#111111] bg-white text-xs font-semibold text-slate-700 hover:text-[#111111] transition-colors"
                >
                  Editar
                </button>
                <button
                  type="button"
                  data-delete-prod="${prod.id}"
                  class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors"
                >
                  Eliminar
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-toggle-active]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleActive;
        const target = adminState.config.catalog.products.find((p) => String(p.id) === String(id));
        if (!target) return;
        target.active = !target.active;
        // Al editar en tabla, asegurar modo local para que el cliente vea su cambio inmediato
        adminState.config.catalog.source = "local";
        updateCatalogSourcePills();
        persistConfigToLocalStorage(true);
        renderProductsTable();
        showAdminToast(
          `${target.name}: ${target.active ? "Activado (TRUE)" : "Desactivado (FALSE)"}`
        );
      });
    });

    tbody.querySelectorAll("[data-edit-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openProductModal(btn.dataset.editProd);
      });
    });

    tbody.querySelectorAll("[data-delete-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteProd;
        const target = adminState.config.catalog.products.find((p) => String(p.id) === String(id));
        if (!target) return;
        if (window.confirm(`¿Deseas eliminar "${target.name}" del catálogo?`)) {
          adminState.config.catalog.products = adminState.config.catalog.products.filter(
            (p) => String(p.id) !== String(id)
          );
          adminState.config.catalog.source = "local";
          updateCatalogSourcePills();
          persistConfigToLocalStorage(true);
          renderProductsTable();
          showAdminToast("Producto eliminado.");
        }
      });
    });
  }

  /* Modal Agregar / Editar Producto */
  function openProductModal(editId = null) {
    const modal = document.getElementById("product-modal");
    const title = document.getElementById("product-modal-title");
    if (!modal) return;

    const list = adminState.config.catalog.products || [];
    const existing =
      editId !== null ? list.find((p) => String(p.id) === String(editId)) : null;

    document.getElementById("prod-id").value = existing ? existing.id : "";
    document.getElementById("prod-name").value = existing ? existing.name : "";
    document.getElementById("prod-brand").value = existing
      ? existing.brand
      : adminState.config.brand.name || "Marca";
    document.getElementById("prod-category").value = existing ? existing.category : "Calzado";
    document.getElementById("prod-price").value = existing ? existing.price : "";
    document.getElementById("prod-colorway").value = existing ? existing.colorway : "";
    document.getElementById("prod-sizes").value = existing
      ? (existing.sizes || []).join(", ")
      : "38, 39, 40, 41, 42, 43, 44";
    document.getElementById("prod-image").value = existing ? existing.image : "Fotos/shoe-01.jpg";
    document.getElementById("prod-sku").value = existing ? existing.sku : "";
    document.getElementById("prod-desc").value = existing ? existing.description : "";
    document.getElementById("prod-active").checked = existing ? existing.active !== false : true;

    if (title) {
      title.textContent = existing ? `Editar: ${existing.name}` : "Agregar Nuevo Producto";
    }

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeProductModal() {
    const modal = document.getElementById("product-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  function bindProductsTabEvents() {
    const sheetInp = document.getElementById("inp-sheet-csv-url");
    if (sheetInp) {
      sheetInp.value = adminState.config.catalog.googleSheetCsvUrl || "";
      sheetInp.addEventListener("input", () => {
        adminState.config.catalog.googleSheetCsvUrl = sheetInp.value.trim();
      });
    }

    updateCatalogSourcePills();

    document.querySelectorAll("[data-catalog-source]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextSource = btn.dataset.catalogSource;
        if (nextSource === "sheets" && !adminState.config.catalog.googleSheetCsvUrl) {
          showAdminToast("Pega primero un enlace CSV de Google Sheets o usa el de ejemplo.");
        }
        adminState.config.catalog.source = nextSource;
        updateCatalogSourcePills();
      });
    });

    const sampleBtn = document.getElementById("load-sample-sheet-btn");
    if (sampleBtn && sheetInp) {
      sampleBtn.addEventListener("click", () => {
        sheetInp.value = DEFAULT_SAMPLE_SHEET_URL;
        adminState.config.catalog.googleSheetCsvUrl = DEFAULT_SAMPLE_SHEET_URL;
        showAdminToast("URL CSV de ejemplo cargada. Pulsa 'Probar conexión'.");
      });
    }

    const testSheetBtn = document.getElementById("test-sheet-btn");
    const feedbackBox = document.getElementById("sheet-test-feedback");

    if (testSheetBtn && feedbackBox) {
      testSheetBtn.addEventListener("click", async () => {
        const url = (sheetInp ? sheetInp.value : "").trim();
        if (!url) {
          feedbackBox.className =
            "rounded-xl p-3.5 text-xs border bg-amber-50 border-amber-200 text-amber-800";
          feedbackBox.textContent =
            "Por favor pega primero el enlace CSV publicado de tu Google Sheet.";
          feedbackBox.classList.remove("hidden");
          return;
        }

        feedbackBox.className =
          "rounded-xl p-3.5 text-xs border bg-slate-50 border-slate-200 text-slate-600";
        feedbackBox.textContent = "Consultando hoja de Google Sheets en tiempo real...";
        feedbackBox.classList.remove("hidden");

        try {
          const resp = await fetch(url, { cache: "no-store" });
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const text = await resp.text();
          const rows = parseCSVText(text);
          if (rows.length === 0) {
            throw new Error("El archivo CSV está vacío o no tiene formato válido.");
          }
          const activeRows = rows.filter(
            (r) => String(r.active || "TRUE").trim().toUpperCase() === "TRUE"
          );

          feedbackBox.className =
            "rounded-xl p-3.5 text-xs border bg-emerald-50 border-emerald-200 text-emerald-900 flex flex-wrap items-center justify-between gap-3";
          feedbackBox.innerHTML = `
            <div>
              <strong>✓ Conexión exitosa con Google Sheets:</strong> se detectaron <strong>${rows.length}</strong> filas totales y <strong>${activeRows.length}</strong> productos activos (<code class="font-mono">TRUE</code>).
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                id="use-live-sheet-now-btn"
                class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors"
              >
                Activar Google Sheets Live
              </button>
              <button
                type="button"
                id="import-sheet-to-table-btn"
                class="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 font-semibold transition-colors"
              >
                Importar a mi tabla
              </button>
            </div>
          `;

          const liveBtn = document.getElementById("use-live-sheet-now-btn");
          if (liveBtn) {
            liveBtn.addEventListener("click", () => {
              adminState.config.catalog.source = "sheets";
              adminState.config.catalog.googleSheetCsvUrl = url;
              updateCatalogSourcePills();
              persistConfigToLocalStorage(true);
              showAdminToast("Modo Google Sheets Live activado.");
            });
          }

          const importBtn = document.getElementById("import-sheet-to-table-btn");
          if (importBtn) {
            importBtn.addEventListener("click", () => {
              adminState.config.catalog.products = rows.map(sanitizeCatalogProductForAdmin);
              adminState.config.catalog.source = "local";
              updateCatalogSourcePills();
              renderProductsTable();
              persistConfigToLocalStorage(true);
              showAdminToast(`${rows.length} productos importados a la tabla visual.`);
            });
          }
        } catch (err) {
          feedbackBox.className =
            "rounded-xl p-3.5 text-xs border bg-rose-50 border-rose-200 text-rose-800";
          feedbackBox.textContent = `No se pudo conectar al CSV (${err.message}). Verifica que el enlace provenga de "Publicar en la web → CSV".`;
        }
      });
    }

    const searchInp = document.getElementById("admin-product-search");
    if (searchInp) {
      searchInp.addEventListener("input", () => {
        adminState.productSearch = searchInp.value;
        renderProductsTable();
      });
    }

    const catPillsWrap = document.getElementById("admin-cat-pills");
    if (catPillsWrap) {
      catPillsWrap.querySelectorAll("[data-admin-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          adminState.productCategoryFilter = btn.dataset.adminCat;
          catPillsWrap.querySelectorAll("[data-admin-cat]").forEach((b) => {
            const active = b.dataset.adminCat === adminState.productCategoryFilter;
            b.className = active
              ? "px-3 py-1.5 rounded-full bg-[#111111] text-white text-xs font-semibold"
              : "px-3 py-1.5 rounded-full bg-[#F8F9FA] text-slate-600 hover:text-[#111111] border border-slate-200 text-xs font-semibold";
          });
          renderProductsTable();
        });
      });
    }

    const newProdBtn = document.getElementById("open-new-product-btn");
    if (newProdBtn) newProdBtn.addEventListener("click", () => openProductModal(null));

    const closeModalBtn = document.getElementById("close-product-modal-btn");
    const cancelModalBtn = document.getElementById("cancel-product-modal-btn");
    const modal = document.getElementById("product-modal");

    if (closeModalBtn) closeModalBtn.addEventListener("click", closeProductModal);
    if (cancelModalBtn) cancelModalBtn.addEventListener("click", closeProductModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeProductModal();
      });
    }

    // Cambiar categoría sugiere automáticamente las tallas del nicho si es producto nuevo
    const prodCategorySel = document.getElementById("prod-category");
    const prodSizesInp = document.getElementById("prod-sizes");
    if (prodCategorySel && prodSizesInp) {
      prodCategorySel.addEventListener("change", () => {
        const isEditing = Boolean(document.getElementById("prod-id").value);
        if (isEditing) return;
        const cat = prodCategorySel.value;
        if (cat === "Calzado") {
          prodSizesInp.value = "38, 39, 40, 41, 42, 43, 44";
          document.getElementById("prod-image").value = "Fotos/shoe-01.jpg";
        } else if (cat === "Ropa") {
          prodSizesInp.value = "S, M, L, XL";
          document.getElementById("prod-image").value = "Fotos/lookbook-urban.jpg";
        } else if (cat === "Accesorios") {
          prodSizesInp.value = "Talla Única";
          document.getElementById("prod-image").value = "Fotos/about-vault.jpg";
        }
      });
    }

    document.querySelectorAll("[data-size-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (prodSizesInp) prodSizesInp.value = btn.dataset.sizePreset;
      });
    });

    const prodFileInp = document.getElementById("prod-image-file");
    if (prodFileInp) {
      prodFileInp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await fileToOptimizedDataUrl(file, 640, 0.82);
          document.getElementById("prod-image").value = dataUrl;
          showAdminToast("Foto del producto procesada.");
        } catch (_) {
          showAdminToast("Error al procesar la imagen.");
        }
      });
    }

    const form = document.getElementById("product-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const existingId = document.getElementById("prod-id").value;
        const list = adminState.config.catalog.products;

        const nextIdx = existingId
          ? list.findIndex((p) => String(p.id) === String(existingId))
          : list.length;
        const padded = String((nextIdx >= 0 ? nextIdx : list.length) + 1).padStart(3, "0");

        const rawSizes = document
          .getElementById("prod-sizes")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        const record = sanitizeCatalogProductForAdmin(
          {
            id: existingId ? (Number(existingId) || existingId) : Date.now(),
            itemCode:
              existingId && nextIdx >= 0 ? list[nextIdx].itemCode : `#${padded}`,
            name: document.getElementById("prod-name").value,
            brand: document.getElementById("prod-brand").value,
            category: document.getElementById("prod-category").value,
            price: Number(document.getElementById("prod-price").value) || 0,
            colorway: document.getElementById("prod-colorway").value || "Estándar",
            sizes: rawSizes,
            image: document.getElementById("prod-image").value || "Fotos/shoe-01.jpg",
            sku: document.getElementById("prod-sku").value || `SKU-${padded}`,
            description: document.getElementById("prod-desc").value,
            active: document.getElementById("prod-active").checked
          },
          nextIdx >= 0 ? nextIdx : list.length
        );

        if (existingId && nextIdx >= 0) {
          list[nextIdx] = record;
        } else {
          list.unshift(record);
        }

        adminState.config.catalog.source = "local";
        updateCatalogSourcePills();
        persistConfigToLocalStorage(true);
        renderProductsTable();
        closeProductModal();
        showAdminToast(existingId ? "Producto actualizado." : "Nuevo producto agregado.");
      });
    }
  }

  /* ========================================================================
     BOTONES DE ACCIÓN GLOBALES (GUARDAR / VER TIENDA / EXPORTAR CONFIG.JS)
     ======================================================================== */
  function exportConfigJsFile() {
    const cfg = deepClone(adminState.config);
    cfg.brand.fullName = [cfg.brand.name, cfg.brand.subtitle].filter(Boolean).join(" ").trim();
    cfg.theme.accentHover = darkenHexColor(cfg.theme.accent);

    const fileContent = [
      "// config.js — Exportado desde VÉRTICE SaaS Panel Admin (Smachina)",
      `// Generado el: ${new Date().toISOString()}`,
      `const STORE_CONFIG = ${JSON.stringify(cfg, null, 2)};`,
      "",
      "window.STORE_CONFIG = STORE_CONFIG;",
      ""
    ].join("\n");

    const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "config.js";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showAdminToast("Archivo config.js descargado y listo para Vercel.");
  }

  function bindGlobalActions() {
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.adminTab));
    });

    const saveOnlyBtn = document.getElementById("save-only-btn");
    if (saveOnlyBtn) {
      saveOnlyBtn.addEventListener("click", () => {
        persistConfigToLocalStorage(false);
      });
    }

    const saveAndViewBtn = document.getElementById("save-and-view-btn");
    if (saveAndViewBtn) {
      saveAndViewBtn.addEventListener("click", () => {
        const ok = persistConfigToLocalStorage(true);
        if (ok) {
          window.location.href = "index.html";
        }
      });
    }

    const exportBtn = document.getElementById("export-config-btn");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        persistConfigToLocalStorage(true);
        exportConfigJsFile();
      });
    }

    const resetBtn = document.getElementById("reset-defaults-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (
          window.confirm(
            "¿Deseas restaurar la tienda a la configuración original de demostración?"
          )
        ) {
          localStorage.removeItem(SAAS_STORAGE_KEY);
          window.location.reload();
        }
      });
    }
  }

  /* ========================================================================
     INICIALIZACIÓN DEL PANEL ADMIN
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    refreshIcons();
    hydrateBrandTabInputs();
    bindBrandTabEvents();
    bindProductsTabEvents();
    renderProductsTable();
    bindGlobalActions();
  });
})();
