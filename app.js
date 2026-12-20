/* ==========================================================================
   VÉRTICE SAAS MARCA BLANCA — MINIMAL LUXURY STOREFRONT ENGINE (app.js)
   Catálogo Minimalista • Vista de Producto Estilo App • Rueda de Tallas
   Favoritos • Bolsa 100% Conectada a WhatsApp • Sincronización Google Sheets
   Puente en Tiempo Real con Panel Admin (postMessage)
   ========================================================================== */

(function () {
  "use strict";

  const SAAS_STORAGE_KEY = "VERTICE_SAAS_CONFIG";
  const FAVORITES_STORAGE_KEY = "VERTICE_FAVORITES_V1";

  function readJsonStorage(key, fallbackVal) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallbackVal;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallbackVal;
    } catch (_) {
      return fallbackVal;
    }
  }

  const FILE_CONFIG =
    window.STORE_CONFIG || (typeof STORE_CONFIG !== "undefined" ? STORE_CONFIG : {});
  const SAVED_CONFIG = readJsonStorage(SAAS_STORAGE_KEY, null);
  const LEGACY_CONFIG = window.VERTICE_CONFIG || {};

  function mergeSection(defaults, fileSec, savedSec) {
    return Object.assign({}, defaults, fileSec || {}, savedSec || {});
  }

  const DEFAULT_PILLS = [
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
  ];

  /* Configuración unificada de la tienda */
  const STORE = {
    brand: mergeSection(
      {
        name: "VÉRTICE",
        subtitle: "",
        fullName: "VÉRTICE",
        tagline: "Nueva colección disponible con envío rápido y pedido directo por WhatsApp.",
        logoUrl: "",
        faviconUrl: "",
        location: LEGACY_CONFIG.location || "Caracas, Venezuela",
        instagram: "@vertice.studio",
        schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
      },
      FILE_CONFIG.brand,
      SAVED_CONFIG && SAVED_CONFIG.brand
    ),
    theme: mergeSection(
      {
        surfaceMode: "white",
        bgMain: "#FFFFFF",
        bgCard: "#F5F5F7",
        textMain: "#111111",
        textMuted: "#767676",
        accentPrimary: "#111111",
        accent: "#111111"
      },
      FILE_CONFIG.theme,
      SAVED_CONFIG && SAVED_CONFIG.theme
    ),
    uiTexts: mergeSection(
      {
        searchPlaceholder: "Buscar calzado, ropa, accesorios...",
        newArrivalsTitle: "Nuevos Ingresos",
        bestSellersTitle: "Más Vendidos",
        seeAllLabel: "Ver todo",
        categoryPills: DEFAULT_PILLS
      },
      FILE_CONFIG.uiTexts,
      SAVED_CONFIG && SAVED_CONFIG.uiTexts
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
        messageHeader: "¡Hola! Quiero confirmar disponibilidad para el siguiente pedido:"
      },
      FILE_CONFIG.checkout,
      SAVED_CONFIG && SAVED_CONFIG.checkout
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
  const CORE_APPAREL_SIZES = ["S", "M", "L", "XL"];
  const ACCESSORY_SIZES = ["Talla Única"];

  /* Descuentos sutiles por defecto para productos destacados si no vienen definidos */
  const DEFAULT_DISCOUNTS_BY_ID = {
    1: 12,
    5: 10,
    7: 14,
    8: 14,
    10: 15,
    12: 12,
    17: 15,
    20: 14,
    22: 10,
    26: 15,
    28: 10
  };

  const DEFAULT_RATINGS_BY_ID = {
    17: "5.0",
    5: "5.0",
    10: "5.0",
    12: "4.9",
    1: "5.0",
    8: "5.0",
    20: "5.0",
    26: "4.9",
    28: "5.0"
  };

  const VISOR_FRAMES_FOR_20 = [
    "Fotos/visor-01-side.jpg",
    "Fotos/visor-02-front.jpg",
    "Fotos/visor-03-rear.jpg",
    "Fotos/visor-04-top.jpg"
  ];

  const FALLBACK_PRODUCTS = Array.isArray(window.CATALOG_PRODUCTS) ? window.CATALOG_PRODUCTS : [];
  let PRODUCTS = [];

  const IS_IN_PREVIEW =
    window.self !== window.top ||
    new URLSearchParams(window.location.search).get("preview") === "1";

  function getCartStorageKey() {
    const slug =
      (STORE.brand.name || "store")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "") || "store";
    return slug === "vertice" ? "vertice_studio_cart_v3" : `${slug}_studio_cart_v3`;
  }

  const state = {
    activeNav: "home",          // "home" | "explore" | "favorites"
    activePill: "Todos",
    searchQuery: "",
    favorites: new Set(),
    detail: {
      product: null,
      views: [],
      viewIndex: 0,
      selectedSize: null,
      selectedColor: "",
      qty: 1
    },
    cart: []
  };

  /* ========================================================================
     1. TEMA MARCA BLANCA MINIMALISTA (CERO DEGRADADOS, 1 COLOR ACTIVO)
     ======================================================================== */
  function hexToRgbTuple(hexValue) {
    if (!hexValue || typeof hexValue !== "string") return [17, 17, 17];
    const clean = hexValue.trim().replace(/^#/, "");
    const full =
      clean.length === 3
        ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
        : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return [17, 17, 17];
    return [
      parseInt(full.slice(0, 2), 16),
      parseInt(full.slice(2, 4), 16),
      parseInt(full.slice(4, 6), 16)
    ];
  }

  function applyMinimalTheme() {
    const root = document.documentElement.style;
    const t = STORE.theme || {};

    const primary = String(t.accentPrimary || t.accent || "#111111").trim();
    const [r, g, b] = hexToRgbTuple(primary);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const contrastInk = luminance > 0.72 ? "#111111" : "#FFFFFF";

    // Determinar modo de fondo: Blanco Puro (#FFFFFF) vs Gris Muy Suave (#F5F5F7)
    const isSoftBg =
      t.surfaceMode === "soft" ||
      String(t.bgMain || "").toUpperCase() === "#F5F5F7";

    const bgMain = isSoftBg ? "#F5F5F7" : "#FFFFFF";
    const bgCard = isSoftBg ? "#FFFFFF" : "#F5F5F7";

    root.setProperty("--bg-main", bgMain);
    root.setProperty("--bg-card", bgCard);
    root.setProperty("--bg-surface", "#F5F5F7");
    root.setProperty("--bg-elevated", "#FFFFFF");
    root.setProperty("--text-main", "#111111");
    root.setProperty("--text-muted", "#767676");
    root.setProperty("--border-hairline", "#E5E5E5");
    root.setProperty("--accent-primary", primary);
    root.setProperty("--accent-primary-rgb", `${r} ${g} ${b}`);
    root.setProperty("--accent-contrast", contrastInk);

    if (document.body) {
      document.body.setAttribute("data-surface-mode", isSoftBg ? "soft" : "white");
    }

    // Actualizar Favicon dinámico limpio con el color activo
    const faviconEl = document.getElementById("dynamic-favicon");
    if (faviconEl) {
      const customFav = String(STORE.brand.faviconUrl || "").trim();
      if (customFav) {
        faviconEl.removeAttribute("type");
        faviconEl.href = customFav;
      } else {
        faviconEl.type = "image/svg+xml";
        const encBg = encodeURIComponent(primary);
        const encStroke = encodeURIComponent(contrastInk);
        faviconEl.href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='18' fill='${encBg}'/%3E%3Cpath d='M18 20L32 46L46 20' fill='none' stroke='${encStroke}' stroke-width='5.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E`;
      }
    }
  }

  function applyBrandAndTexts() {
    const b = STORE.brand || {};
    const ui = STORE.uiTexts || {};
    const c = STORE.checkout || {};

    const displayName = [b.name, b.subtitle].filter(Boolean).join(" ").trim() || "TIENDA";
    STORE.brand.fullName = displayName;

    document.title = `${displayName} — Tienda Oficial`;

    const metaDesc = document.getElementById("meta-description");
    if (metaDesc) {
      metaDesc.setAttribute("content", `${displayName} — ${b.tagline || "Catálogo online"}`);
    }

    // Logo vs Marca tipográfica limpia
    const logoUrl = String(b.logoUrl || "").trim();
    const logoImg = document.getElementById("navbar-brand-logo");
    const defaultWrap = document.getElementById("navbar-brand-default");
    const brandNameEl = document.getElementById("navbar-brand-name");

    if (brandNameEl) brandNameEl.textContent = b.name || displayName;

    if (logoUrl) {
      if (logoImg) {
        logoImg.src = logoUrl;
        logoImg.alt = displayName;
        logoImg.classList.remove("hidden");
      }
      if (defaultWrap) defaultWrap.classList.add("hidden");
    } else {
      if (logoImg) logoImg.classList.add("hidden");
      if (defaultWrap) defaultWrap.classList.remove("hidden");
    }

    // Textos editables de secciones y buscador
    const searchInp = document.getElementById("main-search-input");
    if (searchInp) {
      searchInp.placeholder = ui.searchPlaceholder || "Buscar calzado, ropa, accesorios...";
    }

    const newTitleEl = document.getElementById("title-new-arrivals");
    if (newTitleEl) newTitleEl.textContent = ui.newArrivalsTitle || "Nuevos Ingresos";

    const bestTitleEl = document.getElementById("title-best-sellers");
    if (bestTitleEl) bestTitleEl.textContent = ui.bestSellersTitle || "Más Vendidos";

    const seeAllLabel = ui.seeAllLabel || "Ver todo";
    const seeNewBtn = document.getElementById("see-all-new-btn");
    const seeBestBtn = document.getElementById("see-all-best-btn");
    if (seeNewBtn) seeNewBtn.textContent = seeAllLabel;
    if (seeBestBtn) seeBestBtn.textContent = seeAllLabel;

    // Novedades & Footer
    const newsTagline = document.getElementById("news-store-tagline");
    if (newsTagline) {
      newsTagline.textContent =
        b.tagline || "Nueva colección disponible con envío rápido y pedido directo por WhatsApp.";
    }

    const footerBrand = document.getElementById("footer-brand-copy");
    if (footerBrand) footerBrand.textContent = displayName;

    const footerLoc = document.getElementById("footer-location");
    if (footerLoc) footerLoc.textContent = b.location || "Envíos a todo el país";

    const waClean = getSanitizedWhatsAppNumber();
    const footerWa = document.getElementById("footer-wa-link");
    if (footerWa) {
      footerWa.href = `https://wa.me/${waClean}`;
    }

    const footerIg = document.getElementById("footer-ig-link");
    if (footerIg) {
      const igClean = String(b.instagram || "").trim().replace(/^@/, "");
      if (igClean) {
        footerIg.href = `https://instagram.com/${igClean}`;
        footerIg.classList.remove("hidden");
      } else {
        footerIg.classList.add("hidden");
      }
    }

    const curEl = document.getElementById("cart-currency-code");
    if (curEl) curEl.textContent = c.currency || "USD";
  }

  /* ========================================================================
     2. UTILIDADES DE IMÁGENES, TALLAS Y PRECIOS
     ======================================================================== */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function installImageFallback() {
    document.addEventListener(
      "error",
      (e) => {
        const el = e.target;
        if (!el || el.tagName !== "IMG" || el.dataset.fallbackTried) return;
        const src = el.getAttribute("src") || "";
        if (/\.jpg$/i.test(src)) {
          el.dataset.fallbackTried = "1";
          el.src = src.replace(/\.jpg$/i, ".jpeg");
        } else if (/\.jpeg$/i.test(src)) {
          el.dataset.fallbackTried = "1";
          el.src = src.replace(/\.jpeg$/i, ".jpg");
        } else {
          el.dataset.fallbackTried = "1";
          el.src = "Fotos/shoe-01.jpg";
        }
      },
      true
    );
  }

  function isStudioCutoutPhoto(src) {
    const clean = String(src || "").toLowerCase();
    return clean.includes("fotos/shoe-") || clean.includes("fotos/visor-");
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMoney(amount) {
    const sym = STORE.checkout.currencySymbol || "$";
    const num = Number(amount) || 0;
    const formatted = Number.isInteger(num)
      ? num.toLocaleString("es-ES")
      : num.toFixed(2);
    return `${sym}${formatted}`;
  }

  function normalizeSizeToken(val) {
    const s = String(val ?? "").trim();
    if (!s) return "";
    const upper = s.toUpperCase();
    if (["XS", "S", "M", "L", "XL", "XXL", "S/M", "L/XL"].includes(upper)) return upper;
    if (upper === "UNICA" || upper === "ÚNICA" || upper === "TALLA UNICA" || upper === "TALLA ÚNICA") {
      return "Única";
    }
    return s;
  }

  function sortFashionSizes(sizesArr) {
    const orderMap = { XS: 1, S: 2, "S/M": 3, M: 4, L: 5, "L/XL": 6, XL: 7, XXL: 8, "Única": 9, "Talla Única": 9 };
    return [...sizesArr].sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      const oa = orderMap[a] || 99;
      const ob = orderMap[b] || 99;
      return oa - ob;
    });
  }

  function normalizeCategoryName(rawCat, sizesArray) {
    const raw = String(rawCat || "").trim();
    const low = raw.toLowerCase();
    if (["ropa", "streetwear", "apparel", "hoodies", "franelas"].includes(low)) return "Ropa";
    if (["accesorios", "accesorio", "accessories", "gorras", "bolsos"].includes(low)) return "Accesorios";
    if (
      [
        "calzado",
        "zapatos",
        "zapato",
        "sneakers",
        "terrace & low-profile",
        "court & high-top",
        "techwear & y2k",
        "skate & chunky"
      ].includes(low)
    ) {
      return "Calzado";
    }
    if (sizesArray && sizesArray.some((s) => ["XS", "S", "M", "L", "XL", "XXL"].includes(s))) {
      return "Ropa";
    }
    return raw || "Calzado";
  }

  function getHumanSubcategory(product) {
    const catMap = { Calzado: "Zapatos", Ropa: "Ropa", Accesorios: "Accesorios" };
    const base = catMap[product.category] || product.category || "Colección";
    const sub = String(product.subCategory || "").trim();
    if (sub && sub.toLowerCase() !== base.toLowerCase() && sub !== "Edición Verificada") {
      return `${base} • ${sub}`;
    }
    return `${base} • ${product.brand || STORE.brand.name}`;
  }

  function formatWheelSizeLabel(sizeStr) {
    const s = String(sizeStr).trim();
    if (/^\d+(\.\d+)?$/.test(s)) return `${s} EUR`;
    if (s.toLowerCase() === "talla única") return "Única";
    return s;
  }

  function formatSizeDetailCaption(sizeStr, product) {
    const s = String(sizeStr).trim();
    if (SIZE_CHART[s]) {
      return `Talla • US ${SIZE_CHART[s].us} (${SIZE_CHART[s].cm} cm)`;
    }
    if (product && product.fit) {
      return `Talla • ${product.fit}`;
    }
    return "Talla seleccionada";
  }

  /* ========================================================================
     3. CARGA DE CATÁLOGO Y SINCRONIZACIÓN CON GOOGLE SHEETS CSV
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
        typeof c === "object" && c
          ? { name: c.name || "Color", hex: c.hex || "#111111" }
          : { name: String(c), hex: "#111111" }
      );
    }
    if (typeof rawColors === "string" && rawColors.trim()) {
      return rawColors
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((token) => {
          if (token.includes(":")) {
            const [n, h] = token.split(":").map((s) => s.trim());
            return { name: n || "Color", hex: h || "#111111" };
          }
          return { name: token, hex: "#111111" };
        });
    }
    if (fallbackMatch && Array.isArray(fallbackMatch.colors) && fallbackMatch.colors.length > 0) {
      return fallbackMatch.colors;
    }
    return [{ name: colorwayStr || "Original", hex: "#111111" }];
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

    const rawOriginalCat = rawItem.category || (fallbackMatch && fallbackMatch.category) || "";
    const category = normalizeCategoryName(rawOriginalCat, sizesArray);

    if (sizesArray.length === 0) {
      if (category === "Ropa") sizesArray = [...CORE_APPAREL_SIZES];
      else if (category === "Accesorios") sizesArray = [...ACCESSORY_SIZES];
      else sizesArray = [...FOOTWEAR_SIZES];
    }
    sizesArray = sortFashionSizes([...new Set(sizesArray)]);

    const colorway =
      rawItem.colorway || (fallbackMatch && fallbackMatch.colorway) || "Original";
    const subCategory =
      rawItem.subCategory ||
      (fallbackMatch && fallbackMatch.subCategory) ||
      (["Calzado", "Ropa", "Accesorios"].includes(rawOriginalCat) ? "" : rawOriginalCat);

    const image =
      rawItem.image || (fallbackMatch && fallbackMatch.image) || "Fotos/shoe-01.jpg";
    const imageHover =
      rawItem.imageHover !== undefined
        ? String(rawItem.imageHover || "").trim()
        : (fallbackMatch && fallbackMatch.imageHover) || "";

    const colors = parseColorsField(rawItem.colors, fallbackMatch, colorway);

    const rawDiscount =
      rawItem.discountPercent !== undefined
        ? rawItem.discountPercent
        : rawItem.discount !== undefined
        ? rawItem.discount
        : DEFAULT_DISCOUNTS_BY_ID[id] || 0;
    const discountPercent = Math.max(0, Math.min(90, Math.round(Number(rawDiscount) || 0)));

    const rating =
      rawItem.rating || DEFAULT_RATINGS_BY_ID[id] || (Number(id) % 2 === 0 ? "5.0" : "4.9");

    return {
      id,
      itemCode,
      name: rawItem.name || (fallbackMatch && fallbackMatch.name) || `Producto ${itemCode}`,
      colorway,
      brand: rawItem.brand || (fallbackMatch && fallbackMatch.brand) || STORE.brand.name,
      category,
      subCategory,
      fit:
        rawItem.fit ||
        (fallbackMatch && fallbackMatch.fit) ||
        (category === "Calzado" ? "True to Size" : category === "Ropa" ? "Regular" : "Universal"),
      price,
      discountPercent,
      rating: String(rating),
      image,
      imageHover,
      colors,
      sku: rawItem.sku || (fallbackMatch && fallbackMatch.sku) || `SKU-${paddedNum}`,
      sizes: sizesArray,
      isNewDrop:
        rawItem.isNewDrop !== undefined
          ? rawItem.isNewDrop === true || String(rawItem.isNewDrop).toUpperCase() === "TRUE"
          : Boolean(fallbackMatch && fallbackMatch.isNewDrop),
      active:
        rawItem.active === undefined
          ? true
          : rawItem.active === true || String(rawItem.active).trim().toUpperCase() === "TRUE",
      description:
        rawItem.description ||
        (fallbackMatch && fallbackMatch.description) ||
        ""
    };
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
          .filter((row) => String(row.active || "TRUE").trim().toUpperCase() !== "FALSE")
          .map((row, idx) => normalizeProductRecord(row, idx));
        if (activeProducts.length > 0) {
          PRODUCTS = activeProducts;
          return PRODUCTS;
        }
      } catch (err) {
        console.warn("[Catálogo] Usando respaldo local tras fallo de Google Sheets:", err);
      }
    }

    if (hasCustomProducts) {
      PRODUCTS = catCfg.products
        .map((item, idx) => normalizeProductRecord(item, idx))
        .filter((item) => item.active !== false);
      return PRODUCTS;
    }

    PRODUCTS = FALLBACK_PRODUCTS.map((item, idx) => normalizeProductRecord(item, idx)).filter(
      (item) => item.active !== false
    );
    return PRODUCTS;
  }

  /* ========================================================================
     4. FAVORITOS (PERSISTENTES EN LOCALSTORAGE)
     ======================================================================== */
  function loadFavorites() {
    const arr = readJsonStorage(FAVORITES_STORAGE_KEY, []);
    if (Array.isArray(arr)) {
      state.favorites = new Set(arr.map((id) => String(id)));
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...state.favorites]));
    } catch (_) {}
  }

  function isProductFavorited(productId) {
    return state.favorites.has(String(productId));
  }

  function toggleFavorite(productId) {
    const key = String(productId);
    const prod = PRODUCTS.find((p) => String(p.id) === key);
    if (state.favorites.has(key)) {
      state.favorites.delete(key);
      showToast("Eliminado de favoritos");
    } else {
      state.favorites.add(key);
      showToast(prod ? `${prod.name} guardado en favoritos` : "Guardado en favoritos");
    }
    saveFavorites();
    syncFavoritesBadgesAndButtons();
    if (state.activeNav === "favorites") {
      renderMainViews();
    }
  }

  function syncFavoritesBadgesAndButtons() {
    const count = state.favorites.size;
    const mobDot = document.getElementById("mobile-fav-dot");
    const deskCount = document.getElementById("desktop-fav-count");

    if (mobDot) mobDot.classList.toggle("hidden", count === 0);
    if (deskCount) {
      deskCount.textContent = String(count);
      deskCount.classList.toggle("hidden", count === 0);
    }

    document.querySelectorAll("[data-fav-id]").forEach((btn) => {
      const fav = isProductFavorited(btn.dataset.favId);
      btn.classList.toggle("is-favorited", fav);
      btn.setAttribute("aria-pressed", fav ? "true" : "false");
    });

    const qvFavBtn = document.getElementById("qv-fav-btn");
    if (qvFavBtn && state.detail.product) {
      qvFavBtn.classList.toggle("is-favorited", isProductFavorited(state.detail.product.id));
    }
  }

  /* ========================================================================
     5. RENDERIZADO DE PÍLDORAS, "NEW ARRIVALS", "BEST SELLERS" Y EXPLORAR
     ======================================================================== */
  function getConfiguredPills() {
    const raw = STORE.uiTexts && STORE.uiTexts.categoryPills;
    let list = [];
    if (Array.isArray(raw)) {
      list = raw.map((s) => String(s).trim()).filter(Boolean);
    } else if (typeof raw === "string") {
      list = raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (!list.length) list = [...DEFAULT_PILLS];
    if (!list.some((p) => ["todos", "todas", "all"].includes(p.toLowerCase()))) {
      list.unshift("Todos");
    }
    return list;
  }

  function isAllPill(pill) {
    return ["todos", "todas", "all"].includes(String(pill || "").trim().toLowerCase());
  }

  function filterProductsByPillAndSearch(pill, query) {
    let list = [...PRODUCTS];

    if (state.activeNav === "favorites") {
      list = list.filter((p) => isProductFavorited(p.id));
    }

    if (pill && !isAllPill(pill)) {
      const low = pill.trim().toLowerCase();
      if (["nuevos", "nuevo", "new", "drops", "nuevos ingresos"].includes(low)) {
        const drops = list.filter((p) => p.isNewDrop);
        list = drops.length > 0 ? drops : list.slice(0, 10);
      } else if (["zapatos", "calzado", "sneakers", "shoes"].includes(low)) {
        list = list.filter((p) => p.category === "Calzado");
      } else if (["ropa", "streetwear", "prendas"].includes(low)) {
        list = list.filter((p) => p.category === "Ropa");
      } else if (["accesorios", "accesorio"].includes(low)) {
        list = list.filter((p) => p.category === "Accesorios");
      } else {
        list = list.filter((p) => {
          const hay = `${p.brand} ${p.category} ${p.subCategory} ${p.name}`.toLowerCase();
          return hay.includes(low);
        });
      }
    }

    const q = String(query || "").trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const sizesTxt = (p.sizes || []).join(" ");
        const hay = `${p.name} ${p.brand} ${p.category} ${p.subCategory} ${p.colorway} ${sizesTxt}`.toLowerCase();
        return hay.includes(q);
      });
    }

    return list;
  }

  function renderCategoryPills() {
    const bar = document.getElementById("category-pills-bar");
    if (!bar) return;

    const pills = getConfiguredPills();
    if (!pills.includes(state.activePill)) {
      state.activePill = pills[0] || "Todos";
    }

    bar.innerHTML = pills
      .map((pill) => {
        const active =
          state.activeNav !== "favorites" &&
          String(state.activePill).toLowerCase() === pill.toLowerCase();
        return `
          <button
            type="button"
            data-cat-pill="${escapeHtml(pill)}"
            class="cat-pill ${active ? "is-active" : ""}"
          >
            ${escapeHtml(pill)}
          </button>
        `;
      })
      .join("");

    bar.querySelectorAll("[data-cat-pill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.dataset.catPill;
        state.activePill = chosen;
        if (isAllPill(chosen) && !state.searchQuery.trim()) {
          state.activeNav = "home";
        } else {
          state.activeNav = "explore";
        }
        renderCategoryPills();
        renderMainViews();
        syncNavHighlights();
      });
    });
  }

  function buildNewArrivalCardHTML(product, isCarouselItem) {
    const cutoutClass = isStudioCutoutPhoto(product.image) ? "is-studio-cutout" : "";
    const colorCount = Array.isArray(product.colors) ? product.colors.length : 1;
    const colorHint = colorCount > 1 ? `+${colorCount} Colores` : "";
    const discountHtml =
      product.discountPercent > 0
        ? `<span class="text-[11px] font-bold ink-accent">${product.discountPercent}% OFF</span>`
        : "";
    const widthClasses = isCarouselItem
      ? "w-[74vw] max-w-[275px] md:w-auto md:max-w-none shrink-0 snap-start"
      : "w-full";

    return `
      <article
        data-open-product="${escapeHtml(product.id)}"
        class="arrival-card ${widthClasses}"
      >
        <div>
          <div class="arrival-photo-stage mb-3.5">
            <img
              src="${escapeHtml(product.image)}"
              alt="${escapeHtml(product.name)}"
              loading="lazy"
              class="product-media-img ${cutoutClass}"
            />
          </div>

          <div class="flex items-baseline justify-between gap-2">
            <h3 class="text-[14.5px] sm:text-[15px] font-semibold text-[#111111] truncate">
              ${escapeHtml(product.name)}
            </h3>
            ${
              colorHint
                ? `<span class="text-[11px] font-medium ink-accent shrink-0">${colorHint}</span>`
                : ""
            }
          </div>

          <p class="text-xs text-[#767676] truncate mt-0.5">
            ${escapeHtml(getHumanSubcategory(product))}
          </p>
        </div>

        <div class="mt-3.5 flex items-center justify-between gap-2">
          <div class="flex items-baseline gap-2 flex-wrap">
            <span class="text-[15px] sm:text-base font-extrabold text-[#111111] tabular-nums">
              ${formatMoney(product.price)}
            </span>
            ${discountHtml}
          </div>

          <button
            type="button"
            aria-label="Ver ${escapeHtml(product.name)}"
            class="circle-arrow-btn"
          >
            <i data-lucide="arrow-right" class="w-4 h-4" stroke-width="2"></i>
          </button>
        </div>
      </article>
    `;
  }

  function buildBestSellerCardHTML(product) {
    const cutoutClass = isStudioCutoutPhoto(product.image) ? "is-studio-cutout" : "";
    const favClass = isProductFavorited(product.id) ? "is-favorited" : "";
    const discountHtml =
      product.discountPercent > 0
        ? `<span class="text-[11px] font-bold ink-accent">${product.discountPercent}% OFF</span>`
        : "";

    return `
      <article
        data-open-product="${escapeHtml(product.id)}"
        class="bestseller-card"
      >
        <div class="bestseller-photo-stage">
          <img
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.name)}"
            loading="lazy"
            class="product-media-img ${cutoutClass}"
          />
        </div>

        <div class="flex-1 min-w-0">
          <h3 class="text-[14.5px] sm:text-[15px] font-semibold text-[#111111] truncate">
            ${escapeHtml(product.name)}
          </h3>
          <p class="text-xs text-[#767676] truncate mt-0.5">
            ${escapeHtml(getHumanSubcategory(product))}
          </p>

          <div class="mt-1.5 flex items-center gap-1.5 text-[11.5px]">
            <span class="font-semibold text-[#767676]">${escapeHtml(product.rating || "5.0")}</span>
            <span class="ink-accent tracking-tight text-[11px]" aria-label="5 estrellas">★★★★★</span>
          </div>

          <div class="mt-2 flex items-baseline gap-2 flex-wrap">
            <span class="text-[15px] font-extrabold text-[#111111] tabular-nums">
              ${formatMoney(product.price)}
            </span>
            ${discountHtml}
          </div>
        </div>

        <div class="flex flex-col items-end justify-between self-stretch shrink-0 py-0.5">
          <button
            type="button"
            data-fav-id="${escapeHtml(product.id)}"
            aria-label="Guardar ${escapeHtml(product.name)} en favoritos"
            class="fav-heart-btn ${favClass}"
          >
            <i data-lucide="heart" class="w-[17px] h-[17px]" stroke-width="1.9"></i>
          </button>

          <button
            type="button"
            aria-label="Ver ${escapeHtml(product.name)}"
            class="circle-arrow-btn"
          >
            <i data-lucide="arrow-right" class="w-4 h-4" stroke-width="2"></i>
          </button>
        </div>
      </article>
    `;
  }

  function getCuratedNewArrivals() {
    if (!PRODUCTS.length) return [];
    const preferredOrder = [8, 20, 7, 26, 3, 22, 27, 29];
    const flaggedNew = PRODUCTS.filter((p) => p.isNewDrop);

    // Combinar productos nuevos creados en Admin primero, luego el orden curado
    const customNew = flaggedNew.filter((p) => !preferredOrder.includes(Number(p.id)));
    const curated = preferredOrder
      .map((id) => PRODUCTS.find((p) => Number(p.id) === id))
      .filter(Boolean);

    const combined = [...customNew, ...curated];
    PRODUCTS.forEach((p) => {
      if (combined.length < 8 && !combined.includes(p)) {
        combined.push(p);
      }
    });
    return combined.slice(0, 8);
  }

  function getCuratedBestSellers() {
    if (!PRODUCTS.length) return [];
    const preferredOrder = [17, 5, 10, 12, 1, 28, 15, 30];
    const curated = preferredOrder
      .map((id) => PRODUCTS.find((p) => Number(p.id) === id))
      .filter(Boolean);

    PRODUCTS.forEach((p) => {
      if (curated.length < 8 && !curated.includes(p)) {
        curated.push(p);
      }
    });
    return curated.slice(0, 8);
  }

  function bindProductCardEvents(scopeEl) {
    if (!scopeEl) return;

    scopeEl.querySelectorAll("[data-fav-id]").forEach((favBtn) => {
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.favId);
      });
    });

    scopeEl.querySelectorAll("[data-open-product]").forEach((card) => {
      card.addEventListener("click", () => {
        openProductDetail(card.dataset.openProduct);
      });
    });
  }

  function renderHomeSections() {
    const rail = document.getElementById("new-arrivals-rail");
    const bestList = document.getElementById("best-sellers-list");

    if (rail) {
      const arrivals = getCuratedNewArrivals();
      rail.innerHTML = arrivals.map((p) => buildNewArrivalCardHTML(p, true)).join("");
      bindProductCardEvents(rail);
    }

    if (bestList) {
      const best = getCuratedBestSellers();
      bestList.innerHTML = best.map((p) => buildBestSellerCardHTML(p)).join("");
      bindProductCardEvents(bestList);
    }

    renderNewsDrawerList();
  }

  function renderNewsDrawerList() {
    const wrap = document.getElementById("news-items-list");
    if (!wrap) return;
    const arrivals = getCuratedNewArrivals().slice(0, 5);
    wrap.innerHTML = arrivals
      .map((p) => {
        const cutout = isStudioCutoutPhoto(p.image) ? "is-studio-cutout" : "";
        return `
          <button
            type="button"
            data-news-open="${escapeHtml(p.id)}"
            class="w-full p-3 rounded-2xl bg-[#F5F5F7] hover:bg-[#EFEFF2] flex items-center gap-3 text-left transition-colors"
          >
            <div class="w-14 h-14 rounded-xl bg-white overflow-hidden shrink-0 flex items-center justify-center">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="product-media-img ${cutout}" />
            </div>
            <div class="flex-1 min-w-0">
              <span class="block text-xs font-bold text-[#111111] truncate">${escapeHtml(p.name)}</span>
              <span class="block text-[11px] text-[#767676] truncate">${escapeHtml(getHumanSubcategory(p))}</span>
              <span class="block text-xs font-extrabold text-[#111111] mt-0.5">${formatMoney(p.price)}</span>
            </div>
            <span class="circle-arrow-btn">
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </span>
          </button>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-news-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeNewsDrawer();
        openProductDetail(btn.dataset.newsOpen);
      });
    });
  }

  function renderMainViews() {
    const homeView = document.getElementById("home-discovery-view");
    const filteredView = document.getElementById("filtered-catalog-view");
    const filteredGrid = document.getElementById("filtered-catalog-grid");
    const emptyState = document.getElementById("filtered-empty-state");
    const titleEl = document.getElementById("filtered-view-title");
    const countEl = document.getElementById("filtered-view-count");
    const emptyTitle = document.getElementById("filtered-empty-title");
    const emptyDesc = document.getElementById("filtered-empty-desc");

    const hasSearch = Boolean(state.searchQuery.trim());
    const hasCategoryFilter = !isAllPill(state.activePill);
    const showHome =
      state.activeNav === "home" && !hasSearch && !hasCategoryFilter;

    if (showHome) {
      if (homeView) homeView.classList.remove("hidden");
      if (filteredView) filteredView.classList.add("hidden");
      renderHomeSections();
      refreshIcons();
      return;
    }

    if (homeView) homeView.classList.add("hidden");
    if (filteredView) filteredView.classList.remove("hidden");

    const results = filterProductsByPillAndSearch(state.activePill, state.searchQuery);

    if (titleEl) {
      if (state.activeNav === "favorites") {
        titleEl.textContent = "Tus Favoritos";
      } else if (hasSearch) {
        titleEl.textContent = `Resultados para "${state.searchQuery.trim()}"`;
      } else if (hasCategoryFilter) {
        titleEl.textContent = state.activePill;
      } else {
        titleEl.textContent = "Colección Completa";
      }
    }

    if (countEl) {
      countEl.textContent =
        results.length === 1 ? "1 producto" : `${results.length} productos`;
    }

    if (!results.length) {
      if (filteredGrid) filteredGrid.innerHTML = "";
      if (emptyState) emptyState.classList.remove("hidden");
      if (state.activeNav === "favorites") {
        if (emptyTitle) emptyTitle.textContent = "Aún no tienes favoritos";
        if (emptyDesc) {
          emptyDesc.textContent =
            "Toca el corazón (♡) en cualquier producto para guardarlo en tu lista.";
        }
      } else {
        if (emptyTitle) emptyTitle.textContent = "No encontramos productos";
        if (emptyDesc) {
          emptyDesc.textContent =
            "Prueba con otra palabra o explora todas las categorías disponibles.";
        }
      }
    } else {
      if (emptyState) emptyState.classList.add("hidden");
      if (filteredGrid) {
        filteredGrid.innerHTML = results
          .map((p) => buildNewArrivalCardHTML(p, false))
          .join("");
        bindProductCardEvents(filteredGrid);
      }
    }

    refreshIcons();
  }

  function syncNavHighlights() {
    document.querySelectorAll("[data-tab-nav]").forEach((btn) => {
      const key = btn.dataset.tabNav;
      if (key === "bag") return;
      btn.classList.toggle("is-active", key === state.activeNav);
    });

    document.querySelectorAll("[data-desktop-nav]").forEach((btn) => {
      const isAct = btn.dataset.desktopNav === state.activeNav;
      btn.classList.toggle("text-[#111111]", isAct);
      btn.classList.toggle("font-semibold", isAct);
      btn.classList.toggle("text-[#767676]", !isAct);
    });
  }

  function navigateToView(viewKey, pillOverride = null) {
    if (viewKey === "bag") {
      openCartDrawer();
      return;
    }

    state.activeNav = viewKey;
    if (viewKey === "home") {
      state.activePill = getConfiguredPills()[0] || "Todos";
      state.searchQuery = "";
      const inp = document.getElementById("main-search-input");
      const clearBtn = document.getElementById("clear-search-btn");
      if (inp) inp.value = "";
      if (clearBtn) {
        clearBtn.classList.add("hidden");
        clearBtn.classList.remove("inline-flex");
      }
    } else if (viewKey === "explore") {
      state.activePill = pillOverride || "Todos";
    } else if (viewKey === "favorites") {
      state.activePill = "Todos";
    }

    renderCategoryPills();
    renderMainViews();
    syncNavHighlights();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ========================================================================
     6. VISTA DE DETALLE DE PRODUCTO (MINIATURAS VERTICALES + RUEDA DE TALLAS)
     ======================================================================== */
  function buildProductDetailViews(product) {
    const views = [];

    // Caso especial producto #20 con 4 fotografías multi-ángulo reales
    if (Number(product.id) === 20) {
      const labels = ["Vista Lateral", "Vista Frontal", "Vista Trasera", "Vista Superior"];
      VISOR_FRAMES_FOR_20.forEach((src, i) => {
        views.push({
          src,
          angleClass: "angle-tilt-1",
          caption: `${labels[i]} (${i + 1}/4)`,
          colorName: product.colorway,
          linkedProduct: product
        });
      });
      return views;
    }

    // 1. Vista principal del producto
    views.push({
      src: product.image,
      angleClass: "angle-tilt-0",
      caption: "Vista Principal • Toca para rotar",
      colorName: product.colorway,
      linkedProduct: product
    });

    // 2. Segunda foto si existe
    if (product.imageHover && product.imageHover !== product.image) {
      views.push({
        src: product.imageHover,
        angleClass: "angle-tilt-1",
        caption: "Vista Alternativa (2)",
        colorName: product.colorway,
        linkedProduct: product
      });
    }

    // 3. Variantes hermanas del mismo modelo (ej. Air Jordan 1, Samba OG, Jordan 4, Speedcat)
    const siblings = PRODUCTS.filter(
      (p) =>
        String(p.id) !== String(product.id) &&
        p.name.toLowerCase() === product.name.toLowerCase()
    );
    siblings.slice(0, 2).forEach((sib) => {
      views.push({
        src: sib.image,
        angleClass: "angle-tilt-0",
        caption: `Color: ${sib.colorway}`,
        colorName: sib.colorway,
        linkedProduct: sib
      });
    });

    // 4. Completar con ángulos limpios de inspección para tener siempre miniaturas verticales interactivas
    const extraAngles = [
      { cls: "angle-tilt-1", label: "Perfil Horizontal" },
      { cls: "angle-tilt-2", label: "Detalle Cercano" },
      { cls: "angle-tilt-3", label: "Ángulo Dinámico" }
    ];
    let idx = 0;
    while (views.length < 4 && idx < extraAngles.length) {
      views.push({
        src: product.image,
        angleClass: extraAngles[idx].cls,
        caption: extraAngles[idx].label,
        colorName: product.colorway,
        linkedProduct: product
      });
      idx++;
    }

    return views.slice(0, 4);
  }

  function openProductDetail(productId) {
    const product = PRODUCTS.find((p) => String(p.id) === String(productId));
    if (!product) return;

    const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ["Única"];
    const middleIdx = Math.floor((sizes.length - 1) / 2);

    state.detail.product = product;
    state.detail.views = buildProductDetailViews(product);
    state.detail.viewIndex = 0;
    state.detail.selectedSize = sizes[middleIdx] || sizes[0];
    state.detail.selectedColor = product.colorway || "Original";
    state.detail.qty = 1;

    hydrateProductDetailUI();

    const backdrop = document.getElementById("product-detail-backdrop");
    const sheet = document.getElementById("product-detail-sheet");
    if (backdrop) backdrop.classList.add("is-open");
    if (sheet) sheet.classList.add("is-open");
    document.body.style.overflow = "hidden";

    // Centrar la talla activa en la rueda horizontal tras abrir
    requestAnimationFrame(() => {
      centerSelectedSizeInWheel(false);
    });
  }

  function closeProductDetail() {
    const backdrop = document.getElementById("product-detail-backdrop");
    const sheet = document.getElementById("product-detail-sheet");
    if (backdrop) backdrop.classList.remove("is-open");
    if (sheet) sheet.classList.remove("is-open");

    const cartDrawer = document.getElementById("cart-drawer");
    const newsDrawer = document.getElementById("news-drawer");
    if (
      (!cartDrawer || !cartDrawer.classList.contains("is-open")) &&
      (!newsDrawer || !newsDrawer.classList.contains("is-open"))
    ) {
      document.body.style.overflow = "";
    }
  }

  function hydrateProductDetailUI() {
    const product = state.detail.product;
    if (!product) return;

    const catEl = document.getElementById("qv-category-label");
    const titleEl = document.getElementById("qv-product-title");
    const colorEl = document.getElementById("qv-color-label");
    const watermarkEl = document.getElementById("qv-watermark");
    const favBtn = document.getElementById("qv-fav-btn");
    const qtyEl = document.getElementById("qv-qty-value");

    if (catEl) catEl.textContent = getHumanSubcategory(product);
    if (titleEl) titleEl.textContent = product.name;
    if (colorEl) colorEl.textContent = state.detail.selectedColor || product.colorway;
    if (watermarkEl) {
      const wmWord = String(product.brand || STORE.brand.name || "STUDIO")
        .split(" ")[0]
        .toUpperCase();
      watermarkEl.textContent = wmWord;
    }
    if (favBtn) {
      favBtn.classList.toggle("is-favorited", isProductFavorited(product.id));
    }
    if (qtyEl) qtyEl.textContent = String(state.detail.qty);

    renderDetailVerticalThumbs();
    applyDetailActiveView();
    renderDetailSizeWheel();
    updateDetailPriceZone();
    refreshIcons();
  }

  function renderDetailVerticalThumbs() {
    const wrap = document.getElementById("qv-vertical-thumbs");
    if (!wrap) return;

    wrap.innerHTML = state.detail.views
      .map((v, idx) => {
        const active = idx === state.detail.viewIndex ? "is-active" : "";
        const cutout = isStudioCutoutPhoto(v.src) ? "is-studio-cutout" : "";
        return `
          <button
            type="button"
            data-detail-view="${idx}"
            aria-label="${escapeHtml(v.caption)}"
            class="detail-thumb-btn ${active}"
          >
            <img src="${escapeHtml(v.src)}" alt="${escapeHtml(v.caption)}" class="${cutout}" />
          </button>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-detail-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setDetailViewIndex(Number(btn.dataset.detailView));
      });
    });
  }

  function setDetailViewIndex(nextIdx) {
    const total = state.detail.views.length;
    if (!total) return;
    const safeIdx = ((nextIdx % total) + total) % total;
    state.detail.viewIndex = safeIdx;

    const viewObj = state.detail.views[safeIdx];
    if (viewObj && viewObj.linkedProduct && String(viewObj.linkedProduct.id) !== String(state.detail.product.id)) {
      // Si la miniatura corresponde a otro colorway real del mismo modelo, actualiza precio y color
      const prevSize = state.detail.selectedSize;
      state.detail.product = viewObj.linkedProduct;
      state.detail.selectedColor = viewObj.linkedProduct.colorway;
      if (
        Array.isArray(state.detail.product.sizes) &&
        !state.detail.product.sizes.includes(prevSize)
      ) {
        state.detail.selectedSize = state.detail.product.sizes[0];
      }
      renderDetailSizeWheel();
      updateDetailPriceZone();
      const favBtn = document.getElementById("qv-fav-btn");
      if (favBtn) favBtn.classList.toggle("is-favorited", isProductFavorited(state.detail.product.id));
    } else if (viewObj && viewObj.colorName) {
      state.detail.selectedColor = viewObj.colorName;
    }

    const colorEl = document.getElementById("qv-color-label");
    if (colorEl) colorEl.textContent = state.detail.selectedColor;

    document.querySelectorAll("[data-detail-view]").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.detailView) === safeIdx);
    });

    applyDetailActiveView();
  }

  function applyDetailActiveView() {
    const img = document.getElementById("qv-main-image");
    const captionEl = document.getElementById("qv-angle-caption");
    const view = state.detail.views[state.detail.viewIndex];
    if (!img || !view) return;

    delete img.dataset.fallbackTried;
    img.src = view.src;
    img.alt = state.detail.product ? state.detail.product.name : "Producto";

    const cutout = isStudioCutoutPhoto(view.src) ? "is-studio-cutout" : "";
    img.className = `detail-main-img ${cutout} ${view.angleClass || "angle-tilt-0"}`.trim();

    if (captionEl) {
      captionEl.textContent = view.caption || "Vista 360° • Toca para rotar";
    }
  }

  function renderDetailSizeWheel() {
    const wheel = document.getElementById("qv-size-wheel");
    const caption = document.getElementById("qv-size-caption");
    const product = state.detail.product;
    if (!wheel || !product) return;

    const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ["Única"];
    const activeIdx = Math.max(
      0,
      sizes.findIndex((s) => String(s) === String(state.detail.selectedSize))
    );

    wheel.innerHTML = sizes
      .map((sz, idx) => {
        const dist = Math.abs(idx - activeIdx);
        const cls =
          idx === activeIdx
            ? "is-selected"
            : dist === 1
            ? "is-near"
            : "";
        return `
          <button
            type="button"
            role="radio"
            aria-checked="${idx === activeIdx ? "true" : "false"}"
            data-wheel-size="${escapeHtml(sz)}"
            class="size-wheel-item ${cls}"
          >
            <span>${escapeHtml(formatWheelSizeLabel(sz))}</span>
          </button>
        `;
      })
      .join("");

    if (caption) {
      caption.textContent = formatSizeDetailCaption(state.detail.selectedSize, product);
    }

    wheel.querySelectorAll("[data-wheel-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.detail.selectedSize = btn.dataset.wheelSize;
        renderDetailSizeWheel();
        centerSelectedSizeInWheel(true);
      });
    });
  }

  function centerSelectedSizeInWheel(smooth = true) {
    const wheel = document.getElementById("qv-size-wheel");
    if (!wheel) return;
    const activeBtn = wheel.querySelector(".size-wheel-item.is-selected");
    if (!activeBtn) return;

    const targetLeft =
      activeBtn.offsetLeft - wheel.clientWidth / 2 + activeBtn.offsetWidth / 2;
    wheel.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: smooth ? "smooth" : "auto"
    });
  }

  function updateDetailPriceZone() {
    const product = state.detail.product;
    if (!product) return;
    const priceEl = document.getElementById("qv-total-price");
    const discEl = document.getElementById("qv-discount-badge");
    const qtyEl = document.getElementById("qv-qty-value");

    if (qtyEl) qtyEl.textContent = String(state.detail.qty);
    if (priceEl) priceEl.textContent = formatMoney(product.price * state.detail.qty);
    if (discEl) {
      if (product.discountPercent > 0) {
        discEl.textContent = `${product.discountPercent}% OFF`;
        discEl.classList.remove("hidden");
      } else {
        discEl.classList.add("hidden");
      }
    }
  }

  function initProductDetailInteractions() {
    const backBtn = document.getElementById("qv-back-btn");
    const backdrop = document.getElementById("product-detail-backdrop");
    const favBtn = document.getElementById("qv-fav-btn");
    const bagBtn = document.getElementById("qv-bag-btn");
    const angleBtn = document.getElementById("qv-angle-btn");
    const stageTouch = document.getElementById("qv-stage-touch");
    const qtyMinus = document.getElementById("qv-qty-minus");
    const qtyPlus = document.getElementById("qv-qty-plus");
    const addBagBtn = document.getElementById("qv-add-bag-btn");

    if (backBtn) backBtn.addEventListener("click", closeProductDetail);
    if (backdrop) backdrop.addEventListener("click", closeProductDetail);

    if (favBtn) {
      favBtn.addEventListener("click", () => {
        if (!state.detail.product) return;
        toggleFavorite(state.detail.product.id);
      });
    }

    if (bagBtn) {
      bagBtn.addEventListener("click", () => {
        closeProductDetail();
        openCartDrawer();
      });
    }

    if (angleBtn) {
      angleBtn.addEventListener("click", () => {
        setDetailViewIndex(state.detail.viewIndex + 1);
      });
    }

    // Gesto swipe / tap sobre el producto flotante para cambiar de vista
    if (stageTouch) {
      let startX = 0;
      let startY = 0;
      let swiped = false;

      stageTouch.addEventListener(
        "touchstart",
        (e) => {
          if (!e.touches || !e.touches[0]) return;
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          swiped = false;
        },
        { passive: true }
      );

      stageTouch.addEventListener(
        "touchend",
        (e) => {
          if (!e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) {
            swiped = true;
            setDetailViewIndex(state.detail.viewIndex + (dx < 0 ? 1 : -1));
          }
        },
        { passive: true }
      );

      stageTouch.addEventListener("click", () => {
        if (swiped) {
          swiped = false;
          return;
        }
        setDetailViewIndex(state.detail.viewIndex + 1);
      });
    }

    if (qtyMinus) {
      qtyMinus.addEventListener("click", () => {
        state.detail.qty = Math.max(1, state.detail.qty - 1);
        updateDetailPriceZone();
      });
    }

    if (qtyPlus) {
      qtyPlus.addEventListener("click", () => {
        state.detail.qty = Math.min(20, state.detail.qty + 1);
        updateDetailPriceZone();
      });
    }

    if (addBagBtn) {
      // Soportar tanto toque directo como deslizamiento hacia abajo sobre la cápsula vertical
      let ctaStartY = null;
      addBagBtn.addEventListener(
        "touchstart",
        (e) => {
          if (e.touches && e.touches[0]) ctaStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      addBagBtn.addEventListener(
        "touchend",
        (e) => {
          if (ctaStartY !== null && e.changedTouches && e.changedTouches[0]) {
            const dy = e.changedTouches[0].clientY - ctaStartY;
            ctaStartY = null;
            if (dy > 20) {
              triggerDetailAddToBag();
            }
          }
        },
        { passive: true }
      );
      addBagBtn.addEventListener("click", triggerDetailAddToBag);
    }
  }

  function triggerDetailAddToBag() {
    if (!state.detail.product) return;
    const prod = state.detail.product;
    const size =
      state.detail.selectedSize ||
      (prod.sizes && prod.sizes[0]) ||
      "Única";
    addToCart(prod, size, state.detail.selectedColor || prod.colorway, state.detail.qty);
    closeProductDetail();
  }

  /* ========================================================================
     7. BOLSA DE COMPRAS Y CHECKOUT 100% CONECTADO A WHATSAPP
     ======================================================================== */
  function getSanitizedWhatsAppNumber() {
    return String(STORE.checkout.whatsappNumber || "").replace(/[^0-9]/g, "");
  }

  function loadCartFromStorage() {
    const saved = readJsonStorage(getCartStorageKey(), []);
    state.cart = Array.isArray(saved) ? saved : [];
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(getCartStorageKey(), JSON.stringify(state.cart));
    } catch (_) {}
  }

  function addToCart(product, selectedSize, selectedColor = null, quantity = 1) {
    if (!product || !selectedSize) return;
    const sizeStr = String(selectedSize).trim();
    const colorStr = selectedColor || product.colorway || "Original";
    const addQty = Math.max(1, Number(quantity) || 1);
    const key = `${product.id}-${sizeStr}-${colorStr}`;

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += addQty;
    } else {
      state.cart.push({
        key,
        productId: product.id,
        itemCode: product.itemCode || "",
        category: product.category || "Colección",
        name: product.name,
        colorway: colorStr,
        sku: product.sku || "",
        price: product.price,
        image: product.image,
        size: sizeStr,
        sizeDisplay: formatWheelSizeLabel(sizeStr),
        qty: addQty
      });
    }

    saveCartToStorage();
    renderCartUI(true);
    showToast(`${product.name} (${formatWheelSizeLabel(sizeStr)}) agregado`);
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

  function renderShippingOptions() {
    const shippingGroup = document.getElementById("shipping-options-group");
    if (!shippingGroup) return;

    const opts = Array.isArray(STORE.checkout.deliveryOptions)
      ? STORE.checkout.deliveryOptions
      : [];

    shippingGroup.innerHTML = opts
      .map(
        (opt, idx) => `
        <label class="flex items-start gap-2.5 p-3 rounded-2xl border ${
          idx === 0 ? "border-[#111111] bg-[#F5F5F7]" : "border-[#EFEFEF] bg-white"
        } cursor-pointer text-xs transition-colors">
          <input
            type="radio"
            name="vertice-shipping"
            value="${escapeHtml(opt.label)}"
            data-shipping-cost="${Number(opt.cost) || 0}"
            ${idx === 0 ? "checked" : ""}
            class="mt-0.5 w-3.5 h-3.5 shrink-0"
            style="accent-color: var(--accent-primary);"
          />
          <span class="leading-tight min-w-0">
            <strong class="block font-semibold text-[#111111] truncate">${escapeHtml(opt.label)}</strong>
            <span class="text-[11px] text-[#767676] block truncate">${escapeHtml(opt.detail || "Entrega coordinada")}</span>
          </span>
        </label>
      `
      )
      .join("");

    shippingGroup.querySelectorAll('input[name="vertice-shipping"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        shippingGroup.querySelectorAll("label").forEach((lbl) => {
          const checked = lbl.querySelector("input").checked;
          lbl.classList.toggle("border-[#111111]", checked);
          lbl.classList.toggle("bg-[#F5F5F7]", checked);
          lbl.classList.toggle("border-[#EFEFEF]", !checked);
          lbl.classList.toggle("bg-white", !checked);
        });
        renderCartUI(false);
      });
    });
  }

  function renderCartUI(animateBadge = false) {
    const badge = document.getElementById("cart-count-badge");
    const qvBadge = document.getElementById("qv-bag-count");
    const mobileBagDot = document.getElementById("mobile-bag-dot");
    const drawerTag = document.getElementById("drawer-count-tag");
    const container = document.getElementById("cart-items-container");
    const totalEl = document.getElementById("cart-total-usd");
    const checkoutBtn = document.getElementById("checkout-whatsapp-btn");

    const totalItems = state.cart.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const shippingCost = state.cart.length > 0 ? getSelectedShippingInfo().cost : 0;
    const totalAmount = subtotal + shippingCost;

    [badge, qvBadge].forEach((el) => {
      if (!el) return;
      el.textContent = String(totalItems);
      if (animateBadge) {
        el.classList.remove("badge-pop");
        void el.offsetWidth;
        el.classList.add("badge-pop");
      }
    });

    if (mobileBagDot) mobileBagDot.classList.toggle("hidden", totalItems === 0);
    if (drawerTag) drawerTag.textContent = `(${totalItems})`;
    if (totalEl) totalEl.textContent = formatMoney(totalAmount);

    if (checkoutBtn) {
      checkoutBtn.disabled = state.cart.length === 0;
      checkoutBtn.classList.toggle("opacity-40", state.cart.length === 0);
      checkoutBtn.classList.toggle("pointer-events-none", state.cart.length === 0);
    }

    if (!container) return;

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="h-full min-h-[220px] flex flex-col items-center justify-center text-center px-6 rounded-[28px] bg-[#F5F5F7]">
          <p class="text-sm font-bold text-[#111111] mb-1">Tu bolsa está vacía</p>
          <p class="text-xs text-[#767676] mb-5 max-w-[230px]">
            Explora la colección, elige tu talla y agrega tus productos favoritos.
          </p>
          <button
            type="button"
            id="empty-cart-continue-btn"
            class="h-10 px-5 rounded-full bg-accent text-xs font-semibold"
          >
            Explorar productos
          </button>
        </div>
      `;
      const contBtn = document.getElementById("empty-cart-continue-btn");
      if (contBtn) contBtn.addEventListener("click", closeCartDrawer);
      return;
    }

    container.innerHTML = state.cart
      .map((item) => {
        const displaySize = item.sizeDisplay || formatWheelSizeLabel(item.size);
        const cutout = isStudioCutoutPhoto(item.image) ? "is-studio-cutout" : "";
        return `
          <div class="rounded-2xl bg-[#F5F5F7] p-3 flex gap-3 items-center">
            <div class="w-20 h-20 rounded-xl bg-white shrink-0 overflow-hidden flex items-center justify-center">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="product-media-img ${cutout}" />
            </div>

            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <h4 class="font-semibold text-[13.5px] text-[#111111] truncate">${escapeHtml(item.name)}</h4>
                <button
                  type="button"
                  data-cart-remove="${escapeHtml(item.key)}"
                  aria-label="Quitar ${escapeHtml(item.name)}"
                  class="w-6 h-6 -mr-1 -mt-0.5 rounded-full flex items-center justify-center text-[#767676] hover:text-[#111111] text-xs shrink-0"
                >
                  ✕
                </button>
              </div>

              <p class="text-[11px] text-[#767676] truncate">
                ${escapeHtml(displaySize)} • ${escapeHtml(item.colorway)}
              </p>

              <div class="mt-2.5 flex items-center justify-between gap-2">
                <div class="h-8 px-1.5 rounded-full bg-white border border-[#E5E5E5] inline-flex items-center gap-2">
                  <button
                    type="button"
                    data-cart-dec="${escapeHtml(item.key)}"
                    aria-label="Restar"
                    class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#111111] hover:bg-[#F5F5F7]"
                  >
                    −
                  </button>
                  <span class="min-w-[14px] text-center text-xs font-bold text-[#111111] tabular-nums">${item.qty}</span>
                  <button
                    type="button"
                    data-cart-inc="${escapeHtml(item.key)}"
                    aria-label="Sumar"
                    class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-[#111111] hover:bg-[#F5F5F7]"
                  >
                    +
                  </button>
                </div>

                <span class="font-extrabold text-sm text-[#111111] tabular-nums shrink-0">
                  ${formatMoney(item.price * item.qty)}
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

  function checkoutViaWhatsApp() {
    if (state.cart.length === 0) return;

    const sym = STORE.checkout.currencySymbol || "$";
    const cur = STORE.checkout.currency || "USD";
    const shippingInfo = getSelectedShippingInfo();
    const noteEl = document.getElementById("cart-customer-note");
    const customerNote = noteEl ? noteEl.value.trim() : "";

    const subtotal = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const grandTotal = subtotal + shippingInfo.cost;
    const totalUnits = state.cart.reduce((acc, item) => acc + item.qty, 0);

    const itemLines = state.cart.map((item, i) => {
      const displaySize = item.sizeDisplay || formatWheelSizeLabel(item.size);
      return (
        `${i + 1}. *${item.name}*\n` +
        `   • Talla: *${displaySize}* | Color: ${item.colorway}\n` +
        `   • Cant: ${item.qty} | Subtotal: *${sym}${item.price * item.qty} ${cur}*`
      );
    });

    const shipSuffix = shippingInfo.cost > 0 ? ` (+${sym}${shippingInfo.cost} ${cur})` : "";
    const storeTitle = STORE.brand.fullName || STORE.brand.name || "Tienda Online";

    const messageParts = [
      `*${storeTitle} — NUEVO PEDIDO*`,
      STORE.brand.location || null,
      STORE.checkout.messageHeader ? `\n${STORE.checkout.messageHeader}` : null,
      `────────────────────────`,
      ...itemLines,
      `────────────────────────`,
      `• *Artículos:* ${totalUnits}`,
      `• *Entrega:* ${shippingInfo.label}${shipSuffix}`,
      customerNote ? `• *Cliente / Ciudad:* ${customerNote}` : null,
      `• *TOTAL:* *${sym}${grandTotal} ${cur}*`,
      `────────────────────────`,
      `¡Hola! Quiero confirmar mi pedido y coordinar el pago.`
    ].filter(Boolean);

    window.open(
      `https://wa.me/${getSanitizedWhatsAppNumber()}?text=${encodeURIComponent(messageParts.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  /* ========================================================================
     8. CAJONES LATERALES (BOLSA Y NOVEDADES), BUSCADOR Y TOAST
     ======================================================================== */
  function openCartDrawer() {
    closeNewsDrawer();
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
    const detailSheet = document.getElementById("product-detail-sheet");
    if (!detailSheet || !detailSheet.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  function openNewsDrawer() {
    closeCartDrawer();
    const drawer = document.getElementById("news-drawer");
    const backdrop = document.getElementById("news-backdrop");
    const dot = document.getElementById("news-unread-dot");
    if (drawer) drawer.classList.add("is-open");
    if (backdrop) backdrop.classList.add("is-open");
    if (dot) dot.classList.add("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeNewsDrawer() {
    const drawer = document.getElementById("news-drawer");
    const backdrop = document.getElementById("news-backdrop");
    if (drawer) drawer.classList.remove("is-open");
    if (backdrop) backdrop.classList.remove("is-open");
    const detailSheet = document.getElementById("product-detail-sheet");
    if (!detailSheet || !detailSheet.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast-notification");
    const textEl = document.getElementById("toast-message");
    if (!toast || !textEl) return;
    textEl.textContent = message;
    toast.classList.remove("opacity-0", "translate-y-2");
    toast.classList.add("opacity-100", "translate-y-0");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("opacity-0", "translate-y-2");
      toast.classList.remove("opacity-100", "translate-y-0");
    }, 2200);
  }

  function initGlobalEvents() {
    const header = document.getElementById("app-header");
    window.addEventListener(
      "scroll",
      () => {
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
      },
      { passive: true }
    );

    // Logo / Inicio
    const homeBtn = document.getElementById("brand-home-btn");
    if (homeBtn) homeBtn.addEventListener("click", () => navigateToView("home"));

    // Buscador tipo cápsula
    const searchInp = document.getElementById("main-search-input");
    const clearSearchBtn = document.getElementById("clear-search-btn");
    const exploreShortcut = document.getElementById("explore-shortcut-btn");

    if (searchInp) {
      searchInp.addEventListener("input", () => {
        state.searchQuery = searchInp.value;
        const hasText = Boolean(state.searchQuery.trim());
        if (clearSearchBtn) {
          clearSearchBtn.classList.toggle("hidden", !hasText);
          clearSearchBtn.classList.toggle("inline-flex", hasText);
        }
        if (hasText && state.activeNav === "home") {
          state.activeNav = "explore";
        } else if (!hasText && isAllPill(state.activePill)) {
          state.activeNav = "home";
        }
        renderMainViews();
        syncNavHighlights();
      });
    }

    if (clearSearchBtn && searchInp) {
      clearSearchBtn.addEventListener("click", () => {
        searchInp.value = "";
        state.searchQuery = "";
        clearSearchBtn.classList.add("hidden");
        clearSearchBtn.classList.remove("inline-flex");
        if (isAllPill(state.activePill)) state.activeNav = "home";
        renderMainViews();
        syncNavHighlights();
        searchInp.focus();
      });
    }

    if (exploreShortcut) {
      exploreShortcut.addEventListener("click", () => navigateToView("explore", "Todos"));
    }

    // Enlaces "Ver todo"
    const seeNewBtn = document.getElementById("see-all-new-btn");
    const seeBestBtn = document.getElementById("see-all-best-btn");
    if (seeNewBtn) {
      seeNewBtn.addEventListener("click", () => {
        const pills = getConfiguredPills();
        const newPill =
          pills.find((p) => ["nuevos", "nuevo", "new"].includes(p.toLowerCase())) || "Todos";
        navigateToView("explore", newPill);
      });
    }
    if (seeBestBtn) {
      seeBestBtn.addEventListener("click", () => navigateToView("explore", "Todos"));
    }

    // Botones de retorno desde vista filtrada
    const backHomeBtn = document.getElementById("back-to-home-btn");
    const resetFilterBtn = document.getElementById("reset-filter-btn");
    const emptyActionBtn = document.getElementById("empty-action-btn");
    if (backHomeBtn) backHomeBtn.addEventListener("click", () => navigateToView("home"));
    if (resetFilterBtn) resetFilterBtn.addEventListener("click", () => navigateToView("home"));
    if (emptyActionBtn) {
      emptyActionBtn.addEventListener("click", () => navigateToView("explore", "Todos"));
    }

    // Bottom Tab Bar móvil & Navegación escritorio
    document.querySelectorAll("[data-tab-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigateToView(btn.dataset.tabNav));
    });
    document.querySelectorAll("[data-desktop-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigateToView(btn.dataset.desktopNav));
    });

    // Campana de Novedades y Bolsa de Compras
    const openNewsBtn = document.getElementById("open-news-btn");
    const closeNewsBtn = document.getElementById("close-news-btn");
    const newsBackdrop = document.getElementById("news-backdrop");
    if (openNewsBtn) openNewsBtn.addEventListener("click", openNewsDrawer);
    if (closeNewsBtn) closeNewsBtn.addEventListener("click", closeNewsDrawer);
    if (newsBackdrop) newsBackdrop.addEventListener("click", closeNewsDrawer);

    const openCartBtn = document.getElementById("open-cart-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");
    const cartBackdrop = document.getElementById("cart-backdrop");
    const checkoutBtn = document.getElementById("checkout-whatsapp-btn");
    if (openCartBtn) openCartBtn.addEventListener("click", openCartDrawer);
    if (closeCartBtn) closeCartBtn.addEventListener("click", closeCartDrawer);
    if (cartBackdrop) cartBackdrop.addEventListener("click", closeCartDrawer);
    if (checkoutBtn) checkoutBtn.addEventListener("click", checkoutViaWhatsApp);

    // Cerrar con Escape
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProductDetail();
        closeCartDrawer();
        closeNewsDrawer();
      }
    });

    // Recarga automática en pestañas externas cuando el Admin guarda
    window.addEventListener("storage", (e) => {
      if (e.key === SAAS_STORAGE_KEY && !IS_IN_PREVIEW) {
        window.location.reload();
      }
    });
  }

  /* ========================================================================
     9. PUENTE EN VIVO CON EL PANEL ADMIN (ACTUALIZACIÓN INSTANTÁNEA)
     ======================================================================== */
  async function applyLiveConfigFromAdmin(incoming) {
    if (!incoming || typeof incoming !== "object") return;

    if (incoming.brand) Object.assign(STORE.brand, incoming.brand);
    if (incoming.theme) Object.assign(STORE.theme, incoming.theme);
    if (incoming.uiTexts) Object.assign(STORE.uiTexts, incoming.uiTexts);
    if (incoming.checkout) Object.assign(STORE.checkout, incoming.checkout);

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

    applyMinimalTheme();
    applyBrandAndTexts();

    if (shouldReloadCatalog) {
      await loadCatalog();
    }

    renderShippingOptions();
    renderCategoryPills();
    renderMainViews();
    renderCartUI(false);
    syncFavoritesBadgesAndButtons();
    refreshIcons();
  }

  function initLivePreviewBridge() {
    if (IS_IN_PREVIEW && document.body) {
      document.body.classList.add("in-preview-mode");
    }

    window.addEventListener("message", (event) => {
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "VERTICE_LIVE_CONFIG_UPDATE" && data.config) {
        applyLiveConfigFromAdmin(data.config);
      }
    });

    if (IS_IN_PREVIEW && window.parent && window.parent !== window) {
      try {
        window.parent.postMessage({ type: "VERTICE_PREVIEW_READY" }, "*");
      } catch (_) {}
    }
  }

  /* ========================================================================
     10. INICIALIZACIÓN
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", async () => {
    installImageFallback();
    applyMinimalTheme();
    applyBrandAndTexts();
    loadFavorites();
    loadCartFromStorage();

    await loadCatalog();

    renderShippingOptions();
    renderCategoryPills();
    renderMainViews();
    renderCartUI(false);
    syncFavoritesBadgesAndButtons();
    initProductDetailInteractions();
    initGlobalEvents();
    initLivePreviewBridge();
    refreshIcons();
  });
})();
