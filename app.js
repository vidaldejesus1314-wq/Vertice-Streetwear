/* ==========================================================================
   VÉRTICE STREETWEAR — INTERACTIVE ENGINE (60FPS VANILLA JS)
   Hero Video Blueprint • Visor Especializado Multi-Ángulo • Catálogo 3D • Cart
   ========================================================================== */

(function () {
  "use strict";

  const CONFIG = window.VERTICE_CONFIG;
  const VISOR_DATA = window.VISOR_DATA || window.VISOR_360_DATA;
  const DROP_DATA = window.WEEKLY_DROP_DATA;
  const PRODUCTS = window.CATALOG_PRODUCTS || [];
  const ALL_SIZES = [38, 39, 40, 41, 42, 43, 44];
  const CART_STORAGE_KEY = "vertice_archive_cart_v1";
  const IS_FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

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
      blueprintVisible: true,
      lastManualInteraction: 0
    },
    drop: {
      selectedSize: null
    },
    quickView: {
      product: null,
      selectedSize: null,
      blueprintVisible: true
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
    const info = CONFIG.sizeChart[eur];
    if (!info) return `EUR ${eur}`;
    return `EUR ${info.eur} // US ${info.us} // ${info.cm} CM`;
  }

  /* ========================================================================
     1. PRELOADER ARQUITECTÓNICO DE CORTINA DIVIDIDA
     ======================================================================== */
  function initPreloader() {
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
    if (!IS_FINE_POINTER) return;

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
          liveCoords.textContent = `10.5562° N, 69.2135° W // X:${px} Y:${py}`;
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
      if (visorSection) {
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
          stroke="#FF4500"
          stroke-width="0.38"
          stroke-dasharray="0.9 0.7"
        />
        <circle cx="${tagX}" cy="${tagY}" r="0.7" fill="#FF4500" />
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
        const vomeroProduct = PRODUCTS.find((p) => p.id === VISOR_DATA.productId) || PRODUCTS[19];
        addToCart(vomeroProduct, state.visor.selectedSize);
      });
    }

    if (openBpModalBtn) {
      openBpModalBtn.addEventListener("click", () => {
        const vomeroProduct = PRODUCTS.find((p) => p.id === VISOR_DATA.productId);
        if (vomeroProduct) {
          openQuickView(vomeroProduct.id, state.visor.selectedSize);
        }
      });
    }
  }

  /* ========================================================================
     6. CATÁLOGO DE LOS 25 PARES CON RELIEVE 3D TILT + FILTROS EN VIVO
     ======================================================================== */
  const BRANDS_LIST = ["Todas", "Nike", "Jordan", "Adidas", "New Balance", "Puma", "ASICS", "Vans"];
  const CATEGORIES_LIST = [
    "Todas",
    "Terrace & Low-Profile",
    "Court & High-Top",
    "Techwear & Y2K",
    "Skate & Chunky"
  ];
  const SIZES_FILTER_LIST = ["Todas", ...ALL_SIZES.map(String)];

  function renderFilterControls() {
    const brandContainer = document.getElementById("brand-filters");
    const catContainer = document.getElementById("category-filters");
    const sizeContainer = document.getElementById("size-filters");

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
        const targetSize = Number(state.filters.size);
        if (!item.sizes.includes(targetSize)) return false;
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
              <span class="text-carbon font-semibold">SERIES 01 // ${item.itemCode}</span>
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
                10.5562° N, 69.2135° W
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
                    <span class="font-display font-bold text-lg text-carbon">$${item.price}</span>
                    <span class="block font-mono text-[9px] text-graphite">USD</span>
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
              fill="#111111"
              font-family="JetBrains Mono, monospace"
              font-size="8.4"
              font-weight="700"
              letter-spacing="0.4"
            >${ann.title} //</text>
            <text
              x="${textX}"
              y="${textY2}"
              text-anchor="${textAnchor}"
              fill="#4E4E56"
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
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const modal = document.getElementById("quickview-modal");
    if (!modal) return;

    state.quickView.product = product;
    state.quickView.selectedSize =
      preselectedSize && product.sizes.includes(preselectedSize) ? preselectedSize : null;
    state.quickView.blueprintVisible = true;

    const canvas = document.getElementById("qv-blueprint-canvas");
    const toggleBtn = document.getElementById("qv-toggle-blueprint");
    if (canvas) canvas.classList.remove("blueprint-muted");
    if (toggleBtn) toggleBtn.textContent = "Plano Blueprint: ON";

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt("qv-top-code", `ARCHIVE // ITEM ${product.itemCode}`);
    setTxt("qv-bp-series", `SERIES 01 // ITEM ${product.itemCode}`);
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
    setTxt("qv-product-price", `$${product.price}`);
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
      const available = product.sizes.includes(sz);
      const selected = state.quickView.selectedSize === sz;
      const us = CONFIG.sizeChart[sz] ? CONFIG.sizeChart[sz].us : "";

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
        const info = CONFIG.sizeChart[sz];
        const msg = [
          `*VÉRTICE STREETWEAR — CONSULTA DIRECTA DE ARCHIVO*`,
          `────────────────────────`,
          `• *Modelo:* ${p.name} (${p.colorway})`,
          `• *Código:* SERIES 01 // ${p.itemCode}`,
          `• *SKU:* ${p.sku}`,
          `• *Talla seleccionada:* EUR ${sz} (US ${info ? info.us : ""} / ${info ? info.cm : ""} cm)`,
          `• *Precio:* $${p.price} USD`,
          `────────────────────────`,
          `Hola equipo VÉRTICE, deseo asegurar este par verificado.`
        ].join("\n");

        const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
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
        const jordanProduct = PRODUCTS.find((p) => p.id === DROP_DATA.productId) || PRODUCTS[7];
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
      const sizeInfo = CONFIG.sizeChart[sizeEur] || { eur: sizeEur, us: "-", cm: "-" };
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

  function renderCartUI(animateBadge = false) {
    const badge = document.getElementById("cart-count-badge");
    const drawerTag = document.getElementById("drawer-count-tag");
    const container = document.getElementById("cart-items-container");
    const totalEl = document.getElementById("cart-total-usd");
    const checkoutBtn = document.getElementById("checkout-whatsapp-btn");

    const totalItems = state.cart.reduce((acc, item) => acc + item.qty, 0);
    const totalUsd = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);

    if (badge) {
      badge.textContent = String(totalItems);
      if (animateBadge) {
        badge.classList.remove("badge-pop");
        void badge.offsetWidth;
        badge.classList.add("badge-pop");
      }
    }
    if (drawerTag) drawerTag.textContent = `[${totalItems}]`;
    if (totalEl) totalEl.textContent = `$${totalUsd}`;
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
                $${item.price * item.qty} <span class="font-mono text-[10px] font-normal text-graphite">USD</span>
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

    const selectedRadio = document.querySelector('input[name="vertice-shipping"]:checked');
    const shippingMethod = selectedRadio
      ? selectedRadio.value
      : "Delivery Express Acarigua-Araure";
    const customerNoteEl = document.getElementById("cart-customer-note");
    const customerNote = customerNoteEl ? customerNoteEl.value.trim() : "";

    const totalUsd = state.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const totalPairs = state.cart.reduce((acc, item) => acc + item.qty, 0);

    const itemLines = state.cart.map(
      (item, i) =>
        `${i + 1}. *${item.name}* (${item.colorway})\n` +
        `   • Código: ${item.itemCode} | SKU: ${item.sku}\n` +
        `   • Talla: *EUR ${item.sizeEur}* (US ${item.sizeUs}) | Cant: ${item.qty} | Subtotal: *$${
          item.price * item.qty
        } USD*`
    );

    const messageParts = [
      `*VÉRTICE STREETWEAR — ORDEN DE ARCHIVO*`,
      `Acarigua-Araure, Portuguesa // 100% Verified`,
      `────────────────────────────────`,
      ...itemLines,
      `────────────────────────────────`,
      `• *Pares solicitados:* ${totalPairs}`,
      `• *Modalidad de entrega:* ${shippingMethod}`,
      customerNote ? `• *Cliente / Destino:* ${customerNote}` : null,
      `• *TOTAL VERIFICADO:* *$${totalUsd} USD*`,
      `────────────────────────────────`,
      `Hola equipo VÉRTICE, deseo confirmar disponibilidad inmediata y coordinar el pago de mi pedido.`
    ].filter(Boolean);

    const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(
      messageParts.join("\n")
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  function initCart() {
    loadCartFromStorage();
    renderCartUI(false);

    const openBtn = document.getElementById("open-cart-btn");
    const closeBtn = document.getElementById("close-cart-btn");
    const backdrop = document.getElementById("cart-backdrop");
    const checkoutBtn = document.getElementById("checkout-whatsapp-btn");
    const shippingGroup = document.getElementById("shipping-options-group");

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
        });
      });
    }

    const defaultGreeting = encodeURIComponent(
      "Hola equipo VÉRTICE STREETWEAR (Acarigua-Araure), quisiera atención personalizada sobre su catálogo verificado."
    );
    ["footer-wa-link", "floating-wa-btn"].forEach((id) => {
      const link = document.getElementById(id);
      if (link) {
        link.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${defaultGreeting}`;
      }
    });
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
     ARRANQUE DE LA APLICACIÓN VÉRTICE
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    installImageExtensionFallback();
    refreshIcons();
    initPreloader();
    initRevealObserver();
    initCustomCursor();
    initHeroParallax();
    initVisorEspecializado();
    initCatalog();
    initQuickView();
    initWeeklyDrop();
    initCart();
    initMobileNavAndShortcuts();
    initMasterScroll();
  });
})();
