/* ==========================================================================
   VÉRTICE SAAS MARCA BLANCA — PANEL ADMIN ULTRA INTUITIVO (admin.js)
   4 Pestañas Directas: Marca y Color • Productos • Textos y Categorías • Sheets
   Vista Previa en Vivo en Teléfono Limpio • Guardado Instantáneo
   ========================================================================== */

(function () {
  "use strict";

  const SAAS_STORAGE_KEY = "VERTICE_SAAS_CONFIG";
  const SAMPLE_SHEET_URL =
    (window.STORE_CONFIG &&
      window.STORE_CONFIG.catalog &&
      window.STORE_CONFIG.catalog.sampleGoogleSheetCsvUrl) ||
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRY-2OjC98pBpCHggTND3MV_NcDdTFQfJS8rXVne0wPySClHJ2s8QdA5eDNRWYjT77LOACopyJ2fQwL/pub?output=csv";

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

  const SIZE_CHIPS_BY_CATEGORY = {
    Calzado: ["38", "39", "40", "41", "42", "43", "44"],
    Ropa: ["XS", "S", "M", "L", "XL", "XXL"],
    Accesorios: ["Única", "S/M", "L/XL"]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getHexLuminance(hexValue) {
    const clean = String(hexValue || "#111111").trim().replace(/^#/, "");
    const full =
      clean.length === 3
        ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
        : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return 0;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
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
        "sneakers",
        "calzado"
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
          ? ["Única"]
          : ["38", "39", "40", "41", "42", "43", "44"];
    }

    const parsedDiscount =
      item.discountPercent !== undefined
        ? Number(item.discountPercent)
        : item.discount !== undefined
        ? Number(item.discount)
        : 0;

    return {
      id: item.id !== undefined && item.id !== "" ? item.id : Date.now() + idx,
      itemCode: item.itemCode || `#${padded}`,
      name: String(item.name || `Producto #${padded}`).trim(),
      brand: String(item.brand || "Colección").trim(),
      category,
      subCategory: String(item.subCategory || "").trim(),
      colorway: String(item.colorway || "Original").trim(),
      price: Math.max(0, Number(String(item.price ?? 0).replace(/[^0-9.-]+/g, "")) || 0),
      discountPercent: Math.max(0, Math.min(90, Math.round(parsedDiscount || 0))),
      rating: String(item.rating || "5.0"),
      sizes,
      colors:
        Array.isArray(item.colors) && item.colors.length
          ? item.colors
          : [{ name: item.colorway || "Original", hex: "#111111" }],
      image: String(item.image || "Fotos/shoe-01.jpg").trim(),
      imageHover: String(item.imageHover || "").trim(),
      sku: String(item.sku || `SKU-${padded}`).trim(),
      description: String(item.description || "").trim(),
      isNewDrop: item.isNewDrop !== undefined ? Boolean(item.isNewDrop) : false,
      active:
        item.active === undefined
          ? true
          : item.active === true || String(item.active).trim().toUpperCase() !== "FALSE"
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
          subtitle: "",
          fullName: "VÉRTICE",
          tagline: "Nueva colección disponible con envío rápido y pedido directo por WhatsApp.",
          logoUrl: "",
          faviconUrl: "",
          location: "Caracas, Venezuela",
          instagram: "@vertice.studio",
          schedule: "Lun–Sáb • 9:00 AM – 7:00 PM"
        },
        base.brand,
        saved && saved.brand
      ),
      theme: merge(
        {
          surfaceMode: "white",
          bgMain: "#FFFFFF",
          bgCard: "#F5F5F7",
          textMain: "#111111",
          textMuted: "#767676",
          accentPrimary: "#111111",
          accent: "#111111"
        },
        base.theme,
        saved && saved.theme
      ),
      uiTexts: merge(
        {
          searchPlaceholder: "Buscar calzado, ropa, accesorios...",
          newArrivalsTitle: "Nuevos Ingresos",
          bestSellersTitle: "Más Vendidos",
          seeAllLabel: "Ver todo",
          categoryPills: [...DEFAULT_PILLS]
        },
        base.uiTexts,
        saved && saved.uiTexts
      ),
      checkout: merge(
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
          messageHeader: "¡Hola! Quiero confirmar disponibilidad para el siguiente pedido:"
        },
        base.checkout,
        saved && saved.checkout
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

    // Normalizar color activo y modo de superficie limpio (#FFFFFF vs #F5F5F7)
    cfg.theme.accentPrimary = cfg.theme.accentPrimary || cfg.theme.accent || "#111111";
    cfg.theme.accent = cfg.theme.accentPrimary;

    const isSoft =
      cfg.theme.surfaceMode === "soft" ||
      String(cfg.theme.bgMain || "").toUpperCase() === "#F5F5F7";
    cfg.theme.surfaceMode = isSoft ? "soft" : "white";
    cfg.theme.bgMain = isSoft ? "#F5F5F7" : "#FFFFFF";
    cfg.theme.bgCard = isSoft ? "#FFFFFF" : "#F5F5F7";
    cfg.theme.textMain = "#111111";
    cfg.theme.textMuted = "#767676";

    if (!Array.isArray(cfg.uiTexts.categoryPills) || !cfg.uiTexts.categoryPills.length) {
      cfg.uiTexts.categoryPills = [...DEFAULT_PILLS];
    }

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
    config: buildInitialConfig()
  };

  /* ========================================================================
     1. SINCRONIZACIÓN EN VIVO CON LA VISTA PREVIA Y LOCALSTORAGE
     ======================================================================== */
  function syncAdminAccentVariables() {
    const primary = editor.config.theme.accentPrimary || "#111111";
    const contrast = getHexLuminance(primary) > 0.72 ? "#111111" : "#FFFFFF";
    document.documentElement.style.setProperty("--admin-accent", primary);
    document.documentElement.style.setProperty("--admin-contrast", contrast);

    editor.config.brand.fullName = editor.config.brand.name || "TIENDA";
    editor.config.theme.accent = primary;
  }

  function pushLivePreview() {
    syncAdminAccentVariables();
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
      } catch (_) {}
    }
  }

  let savedPillTimer = null;
  function saveConfig(showFeedback = false) {
    syncAdminAccentVariables();
    pushLivePreview();
    try {
      localStorage.setItem(SAAS_STORAGE_KEY, JSON.stringify(editor.config));
      if (showFeedback) {
        const pill = document.getElementById("saved-status-pill");
        if (pill) {
          pill.classList.remove("hidden");
          pill.classList.add("inline-flex");
          clearTimeout(savedPillTimer);
          savedPillTimer = setTimeout(() => {
            pill.classList.add("hidden");
            pill.classList.remove("inline-flex");
          }, 2400);
        }
        showToast("Cambios guardados en tu tienda");
      }
      return true;
    } catch (_) {
      showToast("La imagen subida es muy pesada. Prueba con una más ligera.");
      return false;
    }
  }

  function notifyChange() {
    saveConfig(false);
  }

  let toastTimer = null;
  function showToast(msg) {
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
    }, 2400);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function fileToOptimizedDataUrl(file, maxSide = 680, quality = 0.84) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("Sin archivo"));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Error de lectura"));
      reader.onload = () => {
        const dataUrl = reader.result;
        if (file.type === "image/svg+xml" || file.size < 100 * 1024) {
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
          resolve(
            canvas.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", quality)
          );
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ========================================================================
     2. NAVEGACIÓN DE 4 PESTAÑAS + INTERRUPTOR MÓVIL + TELÉFONO EN VIVO
     ======================================================================== */
  function switchAdminTab(tabKey) {
    editor.activeTab = tabKey;
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.adminTab === tabKey);
    });
    ["marca", "productos", "textos", "sheets"].forEach((key) => {
      const panel = document.getElementById(`tab-panel-${key}`);
      if (panel) panel.classList.toggle("hidden", key !== tabKey);
    });
  }

  function switchMobileView(mode) {
    const cleanMode = mode === "preview" ? "preview" : "edit";
    editor.mobileView = cleanMode;
    document.body.setAttribute("data-mobile-view", cleanMode);
    document.querySelectorAll("[data-mobile-switch]").forEach((btn) => {
      const active = btn.dataset.mobileSwitch === cleanMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (cleanMode === "preview") {
      pushLivePreview();
    }
  }

  function initTabsAndPreviewFrame() {
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchAdminTab(btn.dataset.adminTab));
    });

    document.querySelectorAll("[data-mobile-switch]").forEach((btn) => {
      btn.addEventListener("click", () => switchMobileView(btn.dataset.mobileSwitch));
    });

    const phoneBtn = document.getElementById("btn-preview-phone");
    const wideBtn = document.getElementById("btn-preview-wide");
    const shell = document.getElementById("phone-frame-shell");
    const speaker = document.getElementById("phone-top-speaker");
    const frame = document.getElementById("live-store-iframe");

    if (phoneBtn && wideBtn && shell) {
      phoneBtn.addEventListener("click", () => {
        shell.classList.remove("is-desktop-wide");
        if (speaker) speaker.classList.remove("lg:hidden");
        phoneBtn.className =
          "px-3 py-1 rounded-full bg-[#111111] text-white font-semibold transition-colors";
        wideBtn.className =
          "px-3 py-1 rounded-full text-[#767676] hover:text-[#111111] font-medium transition-colors";
      });

      wideBtn.addEventListener("click", () => {
        shell.classList.add("is-desktop-wide");
        if (speaker) speaker.classList.add("lg:hidden");
        wideBtn.className =
          "px-3 py-1 rounded-full bg-[#111111] text-white font-semibold transition-colors";
        phoneBtn.className =
          "px-3 py-1 rounded-full text-[#767676] hover:text-[#111111] font-medium transition-colors";
      });
    }

    if (frame) {
      frame.addEventListener("load", pushLivePreview);
    }

    window.addEventListener("message", (e) => {
      if (e.data && e.data.type === "VERTICE_PREVIEW_READY") {
        pushLivePreview();
      }
    });
  }

  /* ========================================================================
     3. PESTAÑA 1: MARCA Y COLOR
     ======================================================================== */
  function refreshLogoPreview() {
    const url = String(editor.config.brand.logoUrl || "").trim();
    const img = document.getElementById("logo-preview-img");
    const empty = document.getElementById("logo-preview-empty");
    const clearBtn = document.getElementById("btn-clear-logo");

    if (url) {
      if (img) {
        img.src = url;
        img.classList.remove("hidden");
      }
      if (empty) empty.classList.add("hidden");
      if (clearBtn) clearBtn.classList.remove("hidden");
    } else {
      if (img) img.classList.add("hidden");
      if (empty) empty.classList.remove("hidden");
      if (clearBtn) clearBtn.classList.add("hidden");
    }
  }

  function refreshColorAndSurfaceUI() {
    const hex = String(editor.config.theme.accentPrimary || "#111111").toUpperCase();
    const picker = document.getElementById("inp-accent-color");
    const box = document.getElementById("accent-color-preview-box");
    const lbl = document.getElementById("accent-color-hex-label");

    if (picker) picker.value = hex;
    if (box) box.style.backgroundColor = hex;
    if (lbl) lbl.textContent = hex;

    const mode = editor.config.theme.surfaceMode === "soft" ? "soft" : "white";
    document.querySelectorAll("[data-surface-choice]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.surfaceChoice === mode);
    });
  }

  function initTabMarcaYColor() {
    const b = editor.config.brand;
    const c = editor.config.checkout;

    const nameInp = document.getElementById("inp-brand-name");
    const logoUrlInp = document.getElementById("inp-logo-url");
    const logoFileInp = document.getElementById("inp-logo-file");
    const clearLogoBtn = document.getElementById("btn-clear-logo");
    const waInp = document.getElementById("inp-whatsapp");
    const curSel = document.getElementById("inp-currency");
    const colorInp = document.getElementById("inp-accent-color");

    if (nameInp) {
      nameInp.value = b.name || "";
      nameInp.addEventListener("input", () => {
        b.name = nameInp.value;
        b.subtitle = "";
        notifyChange();
      });
    }

    if (logoUrlInp) {
      logoUrlInp.value = b.logoUrl && !b.logoUrl.startsWith("data:") ? b.logoUrl : "";
      logoUrlInp.addEventListener("input", () => {
        b.logoUrl = logoUrlInp.value.trim();
        refreshLogoPreview();
        notifyChange();
      });
    }

    if (logoFileInp) {
      logoFileInp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const dataUrl = await fileToOptimizedDataUrl(file, 360, 0.86);
        b.logoUrl = dataUrl;
        if (logoUrlInp) logoUrlInp.value = "";
        refreshLogoPreview();
        notifyChange();
        showToast("Logo actualizado");
      });
    }

    if (clearLogoBtn) {
      clearLogoBtn.addEventListener("click", () => {
        b.logoUrl = "";
        if (logoUrlInp) logoUrlInp.value = "";
        refreshLogoPreview();
        notifyChange();
      });
    }

    if (waInp) {
      waInp.value = c.whatsappNumber || "";
      waInp.addEventListener("input", () => {
        c.whatsappNumber = waInp.value.replace(/[^0-9]/g, "");
        notifyChange();
      });
    }

    if (curSel) {
      const curKey = `${c.currency}|${c.currencySymbol}`;
      if ([...curSel.options].some((o) => o.value === curKey)) {
        curSel.value = curKey;
      }
      curSel.addEventListener("change", () => {
        const [code, sym] = curSel.value.split("|");
        c.currency = code;
        c.currencySymbol = sym;
        renderAdminProductsList();
        notifyChange();
      });
    }

    const applyAccentColor = (hexVal) => {
      const clean = String(hexVal || "#111111").toUpperCase();
      editor.config.theme.accentPrimary = clean;
      editor.config.theme.accent = clean;
      refreshColorAndSurfaceUI();
      notifyChange();
    };

    if (colorInp) {
      colorInp.addEventListener("input", () => applyAccentColor(colorInp.value));
    }

    document.querySelectorAll("[data-quick-color]").forEach((btn) => {
      btn.addEventListener("click", () => applyAccentColor(btn.dataset.quickColor));
    });

    document.querySelectorAll("[data-surface-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const choice = btn.dataset.surfaceChoice === "soft" ? "soft" : "white";
        editor.config.theme.surfaceMode = choice;
        editor.config.theme.bgMain = choice === "soft" ? "#F5F5F7" : "#FFFFFF";
        editor.config.theme.bgCard = choice === "soft" ? "#FFFFFF" : "#F5F5F7";
        refreshColorAndSurfaceUI();
        notifyChange();
      });
    });

    refreshLogoPreview();
    refreshColorAndSurfaceUI();
  }

  /* ========================================================================
     4. PESTAÑA 2: PRODUCTOS + MODAL SIMPLE DE CREACIÓN / EDICIÓN
     ======================================================================== */
  function renderAdminProductsList() {
    const wrap = document.getElementById("admin-products-list");
    const countBadge = document.getElementById("tab-products-count");
    if (!wrap) return;

    const products = editor.config.catalog.products || [];
    const activeCount = products.filter((p) => p.active !== false).length;
    if (countBadge) countBadge.textContent = String(activeCount);

    const sym = editor.config.checkout.currencySymbol || "$";
    const q = editor.prodSearch.trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (!q) return true;
      return `${p.name} ${p.category} ${p.brand}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      wrap.innerHTML = `
        <div class="p-8 rounded-2xl bg-[#F5F5F7] text-center text-xs text-[#767676]">
          No hay productos que coincidan con tu búsqueda.
        </div>
      `;
      return;
    }

    const catHuman = { Calzado: "Zapatos", Ropa: "Ropa", Accesorios: "Accesorios" };

    wrap.innerHTML = filtered
      .map((p) => {
        const isVisible = p.active !== false;
        const discTag =
          p.discountPercent > 0
            ? `<span class="text-[10.5px] font-bold text-[#767676]">• ${p.discountPercent}% OFF</span>`
            : "";

        return `
          <div class="p-3 rounded-2xl bg-[#F5F5F7] flex items-center justify-between gap-3 ${
            isVisible ? "" : "opacity-55"
          }">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 rounded-xl bg-white overflow-hidden shrink-0 flex items-center justify-center border border-[#EBEBEF]">
                <img
                  src="${escapeHtml(p.image)}"
                  alt="${escapeHtml(p.name)}"
                  class="w-full h-full object-cover"
                  onerror="this.src='Fotos/shoe-01.jpg'"
                />
              </div>

              <div class="min-w-0">
                <h3 class="text-xs sm:text-[13.5px] font-semibold text-[#111111] truncate">
                  ${escapeHtml(p.name)}
                </h3>
                <div class="flex items-center gap-1.5 text-[11.5px] text-[#767676] mt-0.5 flex-wrap">
                  <span>${escapeHtml(catHuman[p.category] || p.category)}</span>
                  <span>•</span>
                  <strong class="text-[#111111] font-extrabold">${sym}${p.price}</strong>
                  ${discTag}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <!-- Switch Visible / Oculto -->
              <label
                class="inline-flex items-center gap-1.5 cursor-pointer select-none"
                title="${isVisible ? "Visible en la tienda" : "Oculto en la tienda"}"
              >
                <span class="hidden sm:inline text-[11px] font-medium text-[#767676]">
                  ${isVisible ? "Visible" : "Oculto"}
                </span>
                <span class="relative inline-block w-10 h-[22px]">
                  <input
                    type="checkbox"
                    data-toggle-prod="${escapeHtml(p.id)}"
                    class="clean-switch-input sr-only"
                    ${isVisible ? "checked" : ""}
                  />
                  <span class="clean-switch-track block w-10 h-[22px] rounded-full bg-[#D8D8DC] p-[2px] transition-colors">
                    <span class="clean-switch-thumb block w-[18px] h-[18px] rounded-full bg-white transition-transform"></span>
                  </span>
                </span>
              </label>

              <button
                type="button"
                data-edit-prod="${escapeHtml(p.id)}"
                class="h-8 px-3 rounded-full bg-white border border-[#E5E5E5] hover:border-[#111111] text-[11.5px] font-semibold text-[#111111] transition-colors"
              >
                Editar
              </button>

              <button
                type="button"
                data-delete-prod="${escapeHtml(p.id)}"
                aria-label="Eliminar ${escapeHtml(p.name)}"
                class="w-8 h-8 rounded-full hover:bg-white flex items-center justify-center text-[#767676] hover:text-[#111111] transition-colors"
              >
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-toggle-prod]").forEach((chk) => {
      chk.addEventListener("change", () => {
        const item = products.find((p) => String(p.id) === String(chk.dataset.toggleProd));
        if (!item) return;
        item.active = chk.checked;
        editor.config.catalog.source = "local";
        renderAdminProductsList();
        refreshSheetsSourceButtons();
        notifyChange();
      });
    });

    wrap.querySelectorAll("[data-edit-prod]").forEach((btn) => {
      btn.addEventListener("click", () => openProductModal(btn.dataset.editProd));
    });

    wrap.querySelectorAll("[data-delete-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = products.find((p) => String(p.id) === String(btn.dataset.deleteProd));
        if (!item) return;
        if (window.confirm(`¿Eliminar "${item.name}"?`)) {
          editor.config.catalog.products = products.filter(
            (p) => String(p.id) !== String(item.id)
          );
          editor.config.catalog.source = "local";
          renderAdminProductsList();
          refreshSheetsSourceButtons();
          notifyChange();
          showToast("Producto eliminado");
        }
      });
    });

    refreshIcons();
  }

  function renderModalSizeChips(category) {
    const chipsWrap = document.getElementById("modal-size-chips");
    const sizesInp = document.getElementById("modal-prod-sizes");
    if (!chipsWrap || !sizesInp) return;

    const currentSizes = sizesInp.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const options = SIZE_CHIPS_BY_CATEGORY[category] || SIZE_CHIPS_BY_CATEGORY.Calzado;

    chipsWrap.innerHTML = options
      .map((sz) => {
        const active = currentSizes.includes(sz);
        return `
          <button
            type="button"
            data-modal-size-chip="${escapeHtml(sz)}"
            class="h-8 px-3 rounded-full text-xs font-semibold border transition-colors ${
              active
                ? "bg-[#111111] text-white border-[#111111]"
                : "bg-white text-[#767676] border-[#E5E5E5] hover:border-[#111111]"
            }"
          >
            ${escapeHtml(sz)}
          </button>
        `;
      })
      .join("");

    chipsWrap.querySelectorAll("[data-modal-size-chip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sz = btn.dataset.modalSizeChip;
        let arr = sizesInp.value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        arr = arr.includes(sz) ? arr.filter((x) => x !== sz) : [...arr, sz];
        sizesInp.value = arr.join(", ");
        renderModalSizeChips(category);
      });
    });
  }

  function setModalCategory(category, applyDefaultSizes = false) {
    const catInp = document.getElementById("modal-prod-category");
    const sizesInp = document.getElementById("modal-prod-sizes");
    if (catInp) catInp.value = category;

    document.querySelectorAll("[data-modal-cat]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.modalCat === category);
    });

    if (applyDefaultSizes && sizesInp) {
      sizesInp.value =
        category === "Ropa"
          ? "S, M, L, XL"
          : category === "Accesorios"
          ? "Única"
          : "38, 39, 40, 41, 42, 43, 44";
    }
    renderModalSizeChips(category);
  }

  function openProductModal(editId = null) {
    const modal = document.getElementById("product-modal");
    const list = editor.config.catalog.products || [];
    const existing = editId !== null ? list.find((p) => String(p.id) === String(editId)) : null;

    document.getElementById("modal-prod-id").value = existing ? existing.id : "";
    document.getElementById("modal-prod-name").value = existing ? existing.name : "";
    document.getElementById("modal-prod-price").value = existing ? existing.price : "";
    document.getElementById("modal-prod-discount").value =
      existing && existing.discountPercent > 0 ? existing.discountPercent : "";

    const imgPath = existing ? existing.image : "Fotos/shoe-01.jpg";
    document.getElementById("modal-prod-image").value = imgPath.startsWith("data:") ? "" : imgPath;
    document.getElementById("modal-prod-image").dataset.currentSrc = imgPath;
    document.getElementById("modal-prod-thumb").src = imgPath;

    const sizesStr = existing
      ? (existing.sizes || []).join(", ")
      : "38, 39, 40, 41, 42, 43, 44";
    document.getElementById("modal-prod-sizes").value = sizesStr;

    const cat = existing ? existing.category : "Calzado";
    setModalCategory(cat, false);

    document.getElementById("product-modal-title").textContent = existing
      ? "Editar Producto"
      : "Nuevo Producto";

    if (modal) {
      modal.classList.remove("hidden");
      modal.classList.add("flex");
    }
  }

  function closeProductModal() {
    const modal = document.getElementById("product-modal");
    if (modal) {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }
  }

  function initTabProductos() {
    const newBtn = document.getElementById("btn-new-product");
    const searchInp = document.getElementById("inp-admin-prod-search");
    const closeBtn = document.getElementById("btn-close-modal");
    const cancelBtn = document.getElementById("btn-cancel-modal");
    const modal = document.getElementById("product-modal");
    const fileInp = document.getElementById("modal-prod-file");
    const imgUrlInp = document.getElementById("modal-prod-image");
    const sizesInp = document.getElementById("modal-prod-sizes");
    const form = document.getElementById("product-form");

    if (newBtn) newBtn.addEventListener("click", () => openProductModal(null));
    if (closeBtn) closeBtn.addEventListener("click", closeProductModal);
    if (cancelBtn) cancelBtn.addEventListener("click", closeProductModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeProductModal();
      });
    }

    if (searchInp) {
      searchInp.addEventListener("input", () => {
        editor.prodSearch = searchInp.value;
        renderAdminProductsList();
      });
    }

    document.querySelectorAll("[data-modal-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.modalCat;
        const isNew = !document.getElementById("modal-prod-id").value;
        setModalCategory(cat, true);
        if (isNew && imgUrlInp) {
          const defImg =
            cat === "Ropa"
              ? "Fotos/lookbook-urban.jpg"
              : cat === "Accesorios"
              ? "Fotos/packaging-delivery.jpg"
              : "Fotos/shoe-01.jpg";
          imgUrlInp.value = defImg;
          imgUrlInp.dataset.currentSrc = defImg;
          document.getElementById("modal-prod-thumb").src = defImg;
        }
      });
    });

    if (sizesInp) {
      sizesInp.addEventListener("input", () => {
        renderModalSizeChips(document.getElementById("modal-prod-category").value);
      });
    }

    if (imgUrlInp) {
      imgUrlInp.addEventListener("input", () => {
        const v = imgUrlInp.value.trim();
        if (v) {
          imgUrlInp.dataset.currentSrc = v;
          document.getElementById("modal-prod-thumb").src = v;
        }
      });
    }

    if (fileInp) {
      fileInp.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const dataUrl = await fileToOptimizedDataUrl(file, 680, 0.85);
        if (imgUrlInp) {
          imgUrlInp.value = "";
          imgUrlInp.dataset.currentSrc = dataUrl;
        }
        document.getElementById("modal-prod-thumb").src = dataUrl;
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const list = editor.config.catalog.products;
        const existingId = document.getElementById("modal-prod-id").value;
        const idx = existingId
          ? list.findIndex((p) => String(p.id) === String(existingId))
          : -1;
        const prev = idx >= 0 ? list[idx] : null;

        const chosenImage =
          (imgUrlInp && imgUrlInp.value.trim()) ||
          (imgUrlInp && imgUrlInp.dataset.currentSrc) ||
          "Fotos/shoe-01.jpg";

        const productRecord = sanitizeProduct(
          Object.assign({}, prev || {}, {
            id: prev ? prev.id : Date.now(),
            name: document.getElementById("modal-prod-name").value.trim(),
            brand: prev ? prev.brand : editor.config.brand.name || "Colección",
            category: document.getElementById("modal-prod-category").value,
            sizes: document
              .getElementById("modal-prod-sizes")
              .value.split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            price: Number(document.getElementById("modal-prod-price").value) || 0,
            discountPercent: Number(document.getElementById("modal-prod-discount").value) || 0,
            image: chosenImage,
            isNewDrop: prev ? prev.isNewDrop : true,
            active: prev ? prev.active : true
          }),
          idx >= 0 ? idx : list.length
        );

        if (idx >= 0) {
          list[idx] = productRecord;
        } else {
          list.unshift(productRecord);
        }

        editor.config.catalog.source = "local";
        renderAdminProductsList();
        refreshSheetsSourceButtons();
        closeProductModal();
        notifyChange();
        showToast(idx >= 0 ? "Producto actualizado" : "Producto agregado");
      });
    }

    renderAdminProductsList();
  }

  /* ========================================================================
     5. PESTAÑA 3: TEXTOS Y CATEGORÍAS
     ======================================================================== */
  function renderCategoryPillsEditor() {
    const wrap = document.getElementById("admin-pills-list");
    if (!wrap) return;

    const pills = editor.config.uiTexts.categoryPills || [];
    wrap.innerHTML = pills
      .map((pill, idx) => {
        const isFirstAll = idx === 0 && pill.toLowerCase() === "todos";
        return `
          <span class="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white border border-[#E5E5E5] text-xs font-medium text-[#111111]">
            <span>${escapeHtml(pill)}</span>
            ${
              isFirstAll
                ? ""
                : `<button type="button" data-remove-pill="${idx}" aria-label="Quitar ${escapeHtml(
                    pill
                  )}" class="text-[#767676] hover:text-[#111111] ml-0.5">✕</button>`
            }
          </span>
        `;
      })
      .join("");

    wrap.querySelectorAll("[data-remove-pill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.removePill);
        editor.config.uiTexts.categoryPills.splice(idx, 1);
        renderCategoryPillsEditor();
        notifyChange();
      });
    });
  }

  function initTabTextosYCategorias() {
    const ui = editor.config.uiTexts;
    const b = editor.config.brand;

    const newPillInp = document.getElementById("inp-new-pill");
    const addPillBtn = document.getElementById("btn-add-pill");
    const restorePillsBtn = document.getElementById("btn-restore-pills");
    const titleNewInp = document.getElementById("inp-title-new");
    const titleBestInp = document.getElementById("inp-title-best");
    const taglineInp = document.getElementById("inp-tagline");

    const addPillFromInput = () => {
      if (!newPillInp) return;
      const val = newPillInp.value.trim();
      if (!val) return;
      const exists = (ui.categoryPills || []).some(
        (p) => p.toLowerCase() === val.toLowerCase()
      );
      if (!exists) {
        ui.categoryPills.push(val);
        renderCategoryPillsEditor();
        notifyChange();
      }
      newPillInp.value = "";
    };

    if (addPillBtn) addPillBtn.addEventListener("click", addPillFromInput);
    if (newPillInp) {
      newPillInp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addPillFromInput();
        }
      });
    }

    if (restorePillsBtn) {
      restorePillsBtn.addEventListener("click", () => {
        ui.categoryPills = [...DEFAULT_PILLS];
        renderCategoryPillsEditor();
        notifyChange();
        showToast("Categorías restauradas");
      });
    }

    if (titleNewInp) {
      titleNewInp.value = ui.newArrivalsTitle || "Nuevos Ingresos";
      titleNewInp.addEventListener("input", () => {
        ui.newArrivalsTitle = titleNewInp.value;
        notifyChange();
      });
    }

    if (titleBestInp) {
      titleBestInp.value = ui.bestSellersTitle || "Más Vendidos";
      titleBestInp.addEventListener("input", () => {
        ui.bestSellersTitle = titleBestInp.value;
        notifyChange();
      });
    }

    if (taglineInp) {
      taglineInp.value = b.tagline || "";
      taglineInp.addEventListener("input", () => {
        b.tagline = taglineInp.value;
        notifyChange();
      });
    }

    renderCategoryPillsEditor();
  }

  /* ========================================================================
     6. PESTAÑA 4: CONECTAR GOOGLE SHEETS
     ======================================================================== */
  function parseCSVRows(rawText) {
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

  function refreshSheetsSourceButtons() {
    const manualBtn = document.getElementById("btn-use-manual-list");
    const statusBox = document.getElementById("sheets-status-box");
    const isSheets = editor.config.catalog.source === "sheets";

    if (manualBtn) {
      manualBtn.classList.toggle("hidden", !isSheets);
    }

    if (statusBox && isSheets && editor.config.catalog.googleSheetCsvUrl) {
      statusBox.classList.remove("hidden");
      if (!statusBox.innerHTML.trim()) {
        statusBox.innerHTML = `<p class="font-semibold text-[#111111]">Conectado a Google Sheets en vivo.</p>`;
      }
    }
  }

  function initTabGoogleSheets() {
    const urlInp = document.getElementById("inp-sheets-url");
    const syncBtn = document.getElementById("btn-sync-sheets");
    const sampleBtn = document.getElementById("btn-load-sample-sheet");
    const manualBtn = document.getElementById("btn-use-manual-list");
    const statusBox = document.getElementById("sheets-status-box");

    if (urlInp) {
      urlInp.value = editor.config.catalog.googleSheetCsvUrl || "";
      urlInp.addEventListener("input", () => {
        editor.config.catalog.googleSheetCsvUrl = urlInp.value.trim();
        notifyChange();
      });
    }

    async function connectAndSyncSheet() {
      const url = urlInp ? urlInp.value.trim() : "";
      if (!statusBox) return;

      if (!url) {
        statusBox.classList.remove("hidden");
        statusBox.innerHTML = `<p class="text-[#767676]">Pega primero el enlace CSV publicado de tu hoja de Google Sheets.</p>`;
        return;
      }

      statusBox.classList.remove("hidden");
      statusBox.innerHTML = `<p class="text-[#767676]">Conectando con Google Sheets...</p>`;

      try {
        const resp = await fetch(url, { cache: "no-store" });
        if (!resp.ok) throw new Error("No disponible");
        const rows = parseCSVRows(await resp.text());
        if (!rows.length) throw new Error("Hoja vacía");

        const activeRows = rows.filter(
          (r) => String(r.active || "TRUE").trim().toUpperCase() !== "FALSE"
        );

        editor.config.catalog.googleSheetCsvUrl = url;
        editor.config.catalog.source = "sheets";
        refreshSheetsSourceButtons();
        notifyChange();

        statusBox.innerHTML = `
          <p class="font-semibold text-[#111111]">
            Conectado: ${activeRows.length} productos activos sincronizados en vivo.
          </p>
          <button
            type="button"
            id="btn-import-sheet-to-local"
            class="mt-1 h-8 px-3.5 rounded-full bg-white border border-[#E5E5E5] hover:border-[#111111] text-[11.5px] font-semibold text-[#111111]"
          >
            Copiar también a mi lista editable
          </button>
        `;

        const importBtn = document.getElementById("btn-import-sheet-to-local");
        if (importBtn) {
          importBtn.addEventListener("click", () => {
            editor.config.catalog.products = rows.map(sanitizeProduct);
            renderAdminProductsList();
            notifyChange();
            showToast("Productos copiados a tu lista");
          });
        }

        showToast("Google Sheets conectado en vivo");
      } catch (_) {
        statusBox.innerHTML = `
          <p class="text-[#111111] font-semibold">No pudimos leer ese enlace.</p>
          <p class="text-[#767676]">
            En Google Sheets abre Archivo → Compartir → Publicar en la web → Formato CSV y pega ese enlace aquí.
          </p>
        `;
      }
    }

    if (syncBtn) syncBtn.addEventListener("click", connectAndSyncSheet);

    if (sampleBtn && urlInp) {
      sampleBtn.addEventListener("click", () => {
        urlInp.value = SAMPLE_SHEET_URL;
        editor.config.catalog.googleSheetCsvUrl = SAMPLE_SHEET_URL;
        connectAndSyncSheet();
      });
    }

    if (manualBtn) {
      manualBtn.addEventListener("click", () => {
        editor.config.catalog.source = "local";
        if (statusBox) {
          statusBox.innerHTML = `<p class="text-[#767676]">Usando la lista visual de la pestaña Productos.</p>`;
        }
        refreshSheetsSourceButtons();
        notifyChange();
        showToast("Usando lista manual");
      });
    }

    refreshSheetsSourceButtons();
  }

  /* ========================================================================
     7. ACCIONES GLOBALES: GUARDAR Y VER TIENDA / DESCARGAR / RESTAURAR
     ======================================================================== */
  function downloadConfigBackup() {
    syncAdminAccentVariables();
    const content = [
      "// config.js — Configuración Marca Blanca Minimalista (VÉRTICE)",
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
    showToast("Archivo config.js descargado");
  }

  function initGlobalActions() {
    const saveOnlyBtn = document.getElementById("btn-save-only");
    const saveAndViewBtn = document.getElementById("btn-save-and-view");
    const downloadBtn = document.getElementById("btn-download-config");
    const resetBtn = document.getElementById("btn-reset-defaults");

    if (saveOnlyBtn) {
      saveOnlyBtn.addEventListener("click", () => saveConfig(true));
    }

    if (saveAndViewBtn) {
      saveAndViewBtn.addEventListener("click", () => {
        if (saveConfig(true)) {
          window.location.href = "index.html";
        }
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        saveConfig(false);
        downloadConfigBackup();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (window.confirm("¿Restaurar el diseño y los productos iniciales?")) {
          localStorage.removeItem(SAAS_STORAGE_KEY);
          window.location.reload();
        }
      });
    }
  }

  /* ========================================================================
     8. ARRANQUE DEL PANEL ADMIN
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    syncAdminAccentVariables();
    initTabsAndPreviewFrame();
    initTabMarcaYColor();
    initTabProductos();
    initTabTextosYCategorias();
    initTabGoogleSheets();
    initGlobalActions();
    refreshIcons();
  });
})();
