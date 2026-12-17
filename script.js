// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile menu
const nav = document.querySelector(".nav");
const toggle = document.querySelector(".menu-toggle");
if (toggle) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".nav-links a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", false);
    })
  );
}

// Scroll reveal
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  io.observe(el);
});

// Animated counters
const counters = document.querySelectorAll("[data-count]");
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = +el.dataset.count;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min((t - start) / 1200, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    countIO.unobserve(el);
  });
});
counters.forEach((c) => countIO.observe(c));

// Cursor glow + service card spotlight
const glow = document.querySelector(".cursor-glow");
window.addEventListener("pointermove", (e) => {
  if (glow) {
    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";
  }
});
document.querySelectorAll(".service-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

// Selected work: cards flip up as they enter, then sink back as the next card stacks on top
const stackCards = [...document.querySelectorAll(".stack-card")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (stackCards.length && !reduceMotion) {
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const progress = (card) => {
    // 0 = card just entering at bottom of viewport, 1 = card pinned at its sticky top
    const top = card.getBoundingClientRect().top;
    const stickyTop = parseFloat(getComputedStyle(card).top);
    const vh = window.innerHeight;
    return clamp((vh - top) / (vh - stickyTop), 0, 1);
  };
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let ticking = false;
  const update = () => {
    const p = stackCards.map(progress);
    stackCards.forEach((card, i) => {
      const inner = card.firstElementChild;
      const enter = ease(p[i]);
      const covered = i < stackCards.length - 1 ? ease(p[i + 1]) : 0;
      const rotate = (1 - enter) * 38;           // flip up from tilted-back
      const lift = (1 - enter) * 80;
      const scale = 1 - covered * 0.08;           // sink back when the next card arrives
      const dim = 1 - covered * 0.45;
      inner.style.transform = `translateY(${lift}px) rotateX(${rotate}deg) scale(${scale})`;
      inner.style.filter = covered > 0.01 ? `brightness(${dim})` : "";
    });
    ticking = false;
  };
  const onScroll = () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

// Work filters
document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    document.querySelectorAll(".work-card").forEach((card) => {
      card.classList.toggle("hidden", f !== "all" && card.dataset.cat !== f);
    });
  });
});
