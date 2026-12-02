const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

function setProgress() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const value = max > 0 ? window.scrollY / max : 0;
  doc.style.setProperty("--scroll-progress", String(Math.min(Math.max(value, 0), 1)));
}

function setNavScrolled() {
  const nav = document.querySelector(".nav");
  if (!nav) return;
  nav.classList.toggle("is-scrolled", window.scrollY > 12);
}

function nearViewport(el: Element) {
  const rect = el.getBoundingClientRect();
  const view = window.innerHeight || document.documentElement.clientHeight;
  return rect.top < view * 0.94 && rect.bottom > 40;
}

function revealOnScroll() {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
  if (!nodes.length) return;

  if (reduce.matches || !("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-in"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
  );

  for (const node of nodes) {
    if (nearViewport(node)) {
      node.classList.add("is-in");
    } else {
      observer.observe(node);
    }
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function rangeProgress(el: HTMLElement) {
  const span = el.offsetHeight - window.innerHeight;
  if (span <= 0) return 1;
  return clamp(-el.getBoundingClientRect().top / span, 0, 1);
}

/**
 * Project tunnel. Scroll owns which project is on screen.
 * Raise `lock` to hold a project longer before the camera flies.
 * Raise `hold` to spend more scroll distance on each project.
 * `rings` is how many corridor frames are drawn.
 */
const tunnelControl = {
  lock: 0.72,
  hold: "100vh",
  rings: 16,
};

function traceGate(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, radius);
  else ctx.rect(x, y, w, h);
}

function drawTunnel(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  vanishX: number,
  vanishY: number,
  flight: number,
  drift: number,
) {
  ctx.clearRect(0, 0, width, height);

  ctx.beginPath();
  for (let i = -6; i <= 6; i++) {
    ctx.moveTo(vanishX, vanishY);
    ctx.lineTo(vanishX + i * width * 0.18, height * 1.08);
  }
  for (let i = -4; i <= 4; i++) {
    ctx.moveTo(vanishX, vanishY);
    ctx.lineTo(i < 0 ? -40 : width + 40, vanishY + i * height * 0.2);
  }
  ctx.strokeStyle = "rgba(237, 237, 240, 0.075)";
  ctx.lineWidth = 1;
  ctx.stroke();

  const rings = tunnelControl.rings;
  for (let i = rings; i >= 0; i--) {
    const depth = (i / rings + flight * 0.62 + drift) % 1;
    const eased = depth * depth;
    const gateW = width * (0.05 + eased * 0.92);
    const gateH = height * (0.05 + eased * 0.92);
    const alpha = 0.05 + depth * 0.42;
    const accent = i % 5 === 0;
    ctx.strokeStyle = accent ? `rgba(255, 90, 31, ${alpha})` : `rgba(237, 237, 240, ${alpha * 0.6})`;
    ctx.lineWidth = depth > 0.86 ? 1.6 : 1;
    traceGate(ctx, vanishX - gateW / 2, vanishY - gateH / 2, gateW, gateH, Math.min(18, 3 + depth * 16));
    ctx.stroke();
  }
}

function mountTunnel() {
  const root = document.querySelector<HTMLElement>("[data-tunnel]");
  const pin = root?.querySelector<HTMLElement>(".tunnel__pin");
  const canvas = root?.querySelector<HTMLCanvasElement>("[data-tunnel-canvas]");
  if (!root || !pin || !canvas || reduce.matches) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  root.style.setProperty("--tunnel-hold", tunnelControl.hold);
  const slides = Array.from(root.querySelectorAll<HTMLElement>("[data-tunnel-slide]"));
  const shots = Array.from(root.querySelectorAll<HTMLElement>("[data-tunnel-shot]"));
  const ticks = Array.from(root.querySelectorAll<HTMLElement>(".tunnel__ticks span"));
  const indexEl = root.querySelector<HTMLElement>("[data-tunnel-index]");
  const still = root.querySelector<HTMLElement>(".tunnel__still");
  const count = Math.max(slides.length, 1);
  let drift = 0;

  const paint = () => {
    const progress = rangeProgress(root);
    const scaled = progress * count;
    const index = Math.min(count - 1, Math.floor(scaled));
    const local = scaled - index;
    const flight = index === count - 1 ? 0 : clamp((local - tunnelControl.lock) / (1 - tunnelControl.lock), 0, 1);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = pin.clientWidth;
    const height = pin.clientHeight;
    const nextW = Math.max(1, Math.floor(width * dpr));
    const nextH = Math.max(1, Math.floor(height * dpr));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pinRect = pin.getBoundingClientRect();
    const stillRect = still?.getBoundingClientRect();
    const vanishX = stillRect ? stillRect.left - pinRect.left + stillRect.width / 2 : width * 0.68;
    const vanishY = stillRect ? stillRect.top - pinRect.top + stillRect.height / 2 : height * 0.42;
    drawTunnel(ctx, width, height, vanishX, vanishY, flight, drift);

    const handoff = flight > 0.46 ? Math.min(count - 1, index + 1) : index;
    if (indexEl) indexEl.textContent = String(handoff + 1).padStart(2, "0");

    const fade = (value: number, from: number, to: number) => {
      if (value <= from) return 1;
      if (value >= to) return 0;
      return 1 - (value - from) / (to - from);
    };

    slides.forEach((slide, i) => {
      const current = i === index;
      const upcoming = i === index + 1;
      let opacity = 0;
      let y = 14;
      if (current) {
        opacity = fade(flight, 0.34, 0.48);
        y = (1 - opacity) * -16;
      } else if (upcoming) {
        opacity = 1 - fade(flight, 0.5, 0.66);
        y = (1 - opacity) * 16;
      }
      slide.style.opacity = String(opacity);
      slide.style.transform = `translate3d(0, ${y}px, 0)`;
      const readable = opacity > 0.6;
      slide.toggleAttribute("inert", !readable);
      slide.setAttribute("aria-hidden", readable ? "false" : "true");
    });

    shots.forEach((shot, i) => {
      const current = i === index;
      const upcoming = i === index + 1;
      const opacity = current ? fade(flight, 0.3, 0.62) : upcoming ? 1 - fade(flight, 0.38, 0.7) : 0;
      const scale = current ? 1 + flight * 0.18 : upcoming ? 0.9 + Math.max(flight - 0.3, 0) * 0.14 : 0.9;
      shot.style.opacity = String(opacity);
      shot.style.transform = `scale(${scale})`;
      shot.style.visibility = opacity > 0.01 ? "visible" : "hidden";
    });

    ticks.forEach((tick, i) => tick.classList.toggle("is-on", i === handoff));
  };

  const loop = (time: number) => {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const rect = root.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    drift = (time / 1000) * 0.035;
    paint();
  };

  paint();
  requestAnimationFrame(loop);
  window.addEventListener("resize", paint, { passive: true });
}

function updateHeroMeter() {
  const hero = document.querySelector<HTMLElement>("[data-hero-scrub]");
  if (!hero) return;
  const progress = reduce.matches ? 1 : rangeProgress(hero);
  hero.style.setProperty("--hero-p", (0.16 + progress * 0.56).toFixed(3));
}

function bindMailLinks() {
  const links = document.querySelectorAll<HTMLAnchorElement>("[data-u][data-h]");
  for (const link of links) {
    const address = () => {
      const user = (link.dataset.u ?? "").split("").reverse().join("");
      const host = (link.dataset.h ?? "").split("").reverse().join("");
      return `${user}@${host}`;
    };
    const arm = () => {
      link.href = `mailto:${address()}`;
    };
    link.addEventListener("pointerdown", arm);
    link.addEventListener("focus", arm);
    link.addEventListener("click", (event) => {
      if (link.href.startsWith("mailto:")) return;
      event.preventDefault();
      arm();
      window.location.href = link.href;
    });
  }
}

function signalField() {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-signal]");
  if (!canvas || reduce.matches) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const draw = (time: number) => {
    requestAnimationFrame(draw);
    const parent = canvas.parentElement;
    if (!parent || document.hidden) return;
    const rect = parent.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight + 80) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = parent.clientWidth;
    const height = parent.clientHeight;
    const nextW = Math.max(1, Math.floor(width * dpr));
    const nextH = Math.max(1, Math.floor(height * dpr));
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const t = time / 1000;

    ctx.beginPath();
    ctx.strokeStyle = "rgba(255, 90, 31, 0.45)";
    ctx.lineWidth = 1;
    const base = height * 0.5;
    for (let x = 0; x <= width; x += 12) {
      const y = base + Math.sin(x * 0.008 + t * 0.5) * 10;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  requestAnimationFrame(draw);
}

function onScroll() {
  setProgress();
  setNavScrolled();
  updateHeroMeter();
}

function init() {
  document.documentElement.classList.add("js-ready");
  onScroll();
  revealOnScroll();
  bindMailLinks();
  signalField();
  mountTunnel();

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
    },
    { passive: true },
  );

  window.addEventListener("resize", setProgress, { passive: true });
  reduce.addEventListener("change", () => {
    if (reduce.matches) {
      document.querySelectorAll(".reveal").forEach((node) => node.classList.add("is-in"));
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
