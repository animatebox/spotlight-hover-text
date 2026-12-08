/**
 * AnimateBox.dev — Spotlight Hover Text (HTML/JS)
 * https://animatebox.dev
 *
 * Flashlight text: dim base + bright overlay revealed by a cursor-following
 * radial mask. Zero deps — CSS mask + pointer listeners.
 *
 * © AnimateBox.dev — free / licensed use per product terms.
 */

const DEFAULTS = {
  /** Headline copy shown on both layers */
  text: "Not everything is meant to be seen at once. Hover to reveal.",
  /** Bright (revealed) text color */
  brightColor: "#f3f1ec",
  /** Dim (resting) text color — near-invisible on dark canvas */
  dimColor: "rgba(243, 241, 236, 0.14)",
  /** Spotlight radius in CSS px when open */
  maskSize: 160,
  /**
   * Solid core of the radial mask, 10–100.
   * Lower = softer falloff; 100 = hard disc.
   */
  intensity: 10,
  /** Open / close duration in ms */
  duration: 300,
  /** CSS easing for mask radius */
  easing: "ease-in-out",
  fontFamily: '"DM Sans", "Avenir Next", "Segoe UI", sans-serif',
  fontSize: 80,
  fontWeight: 600,
  fontStyle: "normal",
  textAlign: "center",
  letterSpacing: "0em",
  lineHeight: 1,
};

/**
 * @param {unknown} v
 * @param {number} fallback
 */
function toNum(v, fallback) {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const m = parseFloat(v);
    if (Number.isFinite(m)) return m;
  }
  return fallback;
}

/**
 * Clamp intensity to the solid-core % range used by the radial mask.
 * @param {unknown} v
 */
function clampIntensity(v) {
  return Math.max(10, Math.min(100, toNum(v, 10)));
}

/**
 * Ease-in-out cubic for radius animation.
 * @param {number} t 0–1
 */
function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * @param {HTMLElement} root
 * @param {typeof DEFAULTS} opts
 */
function applyTheme(root, opts) {
  root.style.setProperty("--ab-sht-bright", opts.brightColor);
  root.style.setProperty("--ab-sht-dim", opts.dimColor);
  root.style.setProperty("--ab-sht-font", opts.fontFamily);
  root.style.setProperty("--ab-sht-size", `${toNum(opts.fontSize, 80)}px`);
  root.style.setProperty("--ab-sht-weight", String(opts.fontWeight));
  root.style.setProperty("--ab-sht-style", opts.fontStyle);
  root.style.setProperty("--ab-sht-align", opts.textAlign);
  root.style.setProperty("--ab-sht-tracking", String(opts.letterSpacing));
  root.style.setProperty("--ab-sht-leading", String(opts.lineHeight));
}

/**
 * @param {HTMLElement | string} target
 * @param {Partial<typeof DEFAULTS>} options
 * @returns {{
 *   destroy: () => void;
 *   setOptions: (next: object) => void;
 *   setPointer: (x: number, y: number) => void;
 *   openSpotlight: () => void;
 *   closeSpotlight: () => void;
 * }}
 */
function createSpotlightHoverText(target, options = {}) {
  const root =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!root) throw new Error("createSpotlightHoverText: root element not found");

  const opts = { ...DEFAULTS, ...options };
  let destroyed = false;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const interactive = !reducedMotion;

  root.classList.add("ab-spotlight-hover-text");
  root.dataset.animatebox = "spotlight-hover-text";
  root.dataset.abBrand = "AnimateBox.dev";
  root.dataset.reduced = reducedMotion ? "true" : "false";
  root.dataset.interactive = interactive ? "true" : "false";

  const content = document.createElement("div");
  content.className = "ab-spotlight-hover-text__content";

  const dimLayer = document.createElement("div");
  dimLayer.className =
    "ab-spotlight-hover-text__layer ab-spotlight-hover-text__dim";

  const brightLayer = document.createElement("div");
  brightLayer.className =
    "ab-spotlight-hover-text__layer ab-spotlight-hover-text__bright";
  brightLayer.setAttribute("aria-hidden", "true");

  content.appendChild(dimLayer);
  content.appendChild(brightLayer);
  root.replaceChildren(content);

  /** Mask state in content-local CSS px */
  let maskX = 0;
  let maskY = 0;
  let maskRadius = 0;
  let targetRadius = 0;
  /** @type {number} */
  let animFrom = 0;
  /** @type {number} */
  let animTo = 0;
  /** @type {number} */
  let animStart = 0;
  /** @type {number} */
  let animDur = toNum(opts.duration, 300);
  let animating = false;
  /** @type {number} */
  let rafId = 0;

  function paintMask() {
    // Resting: hide bright layer entirely → only dim type shows.
    if (maskRadius <= 0.5) {
      brightLayer.style.opacity = "0";
      brightLayer.style.webkitMaskImage = "none";
      brightLayer.style.maskImage = "none";
      return;
    }

    const core = clampIntensity(opts.intensity);
    // Soft torch: opaque core → fade to transparent. Reveals bright type
    // only inside the circle; dim base remains everywhere else.
    const mask = `radial-gradient(${maskRadius}px circle at ${maskX}px ${maskY}px, #000 ${core}%, transparent 100%)`;
    brightLayer.style.opacity = "1";
    brightLayer.style.webkitMaskImage = mask;
    brightLayer.style.maskImage = mask;
  }

  function tickAnim(now) {
    if (destroyed) return;
    if (!animating) {
      rafId = 0;
      return;
    }
    const t = animDur <= 0 ? 1 : Math.min(1, (now - animStart) / animDur);
    const eased = easeInOut(t);
    maskRadius = animFrom + (animTo - animFrom) * eased;
    paintMask();
    if (t < 1) {
      rafId = requestAnimationFrame(tickAnim);
    } else {
      animating = false;
      maskRadius = animTo;
      paintMask();
      rafId = 0;
    }
  }

  /**
   * Animate mask radius toward `to`.
   * @param {number} to
   */
  function animateRadius(to) {
    targetRadius = to;
    animFrom = maskRadius;
    animTo = to;
    animDur = toNum(opts.duration, 300);
    animStart = performance.now();
    animating = true;
    if (!rafId) rafId = requestAnimationFrame(tickAnim);
  }

  function syncCopy() {
    const label = String(opts.text ?? "");
    dimLayer.textContent = label;
    brightLayer.textContent = label;
    root.setAttribute("aria-label", label);
  }

  function rebuild() {
    applyTheme(root, opts);
    syncCopy();
    animDur = toNum(opts.duration, 300);

    if (reducedMotion) {
      // Static open spotlight centered on the content.
      const w = content.clientWidth || 720;
      const h = content.clientHeight || 240;
      maskX = w / 2;
      maskY = h / 2;
      maskRadius = toNum(opts.maskSize, 150);
      targetRadius = maskRadius;
      paintMask();
      return;
    }

    paintMask();
  }

  /**
   * @param {PointerEvent} e
   */
  function onMove(e) {
    const rect = content.getBoundingClientRect();
    maskX = e.clientX - rect.left;
    maskY = e.clientY - rect.top;
    paintMask();
  }

  function onEnter() {
    animateRadius(toNum(opts.maskSize, 150));
  }

  function onLeave() {
    animateRadius(0);
  }

  /**
   * Drive pointer from outside (demo / record). Coords are CSS px relative to content.
   * @param {number} x
   * @param {number} y
   */
  function setPointer(x, y) {
    maskX = x;
    maskY = y;
    paintMask();
  }

  function openSpotlight() {
    animateRadius(toNum(opts.maskSize, 150));
  }

  function closeSpotlight() {
    animateRadius(0);
  }

  if (interactive) {
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
  }

  rebuild();

  return {
    setOptions(next = {}) {
      Object.assign(opts, next);
      rebuild();
      if (interactive && targetRadius > 0) {
        // Keep open spotlight at the new size if already hovering / scripted open.
        animateRadius(toNum(opts.maskSize, 150));
      }
    },
    setPointer,
    openSpotlight,
    closeSpotlight,
    destroy() {
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (interactive) {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointerleave", onLeave);
      }
      root.replaceChildren();
      root.classList.remove("ab-spotlight-hover-text");
      root.removeAttribute("aria-label");
      root.style.removeProperty("--ab-sht-bright");
      root.style.removeProperty("--ab-sht-dim");
      root.style.removeProperty("--ab-sht-font");
      root.style.removeProperty("--ab-sht-size");
      root.style.removeProperty("--ab-sht-weight");
      root.style.removeProperty("--ab-sht-style");
      root.style.removeProperty("--ab-sht-align");
      root.style.removeProperty("--ab-sht-tracking");
      root.style.removeProperty("--ab-sht-leading");
      delete root.dataset.animatebox;
      delete root.dataset.abBrand;
      delete root.dataset.reduced;
      delete root.dataset.interactive;
    },
  };
}

globalThis.createSpotlightHoverText = createSpotlightHoverText;
